/**
 * Database connectivity check.
 *
 * Answers, with the *real* driver error, the question Prisma's P2039 / 45028
 * ("pool failed to retrieve a connection from pool (active=0 idle=0)")
 * leaves open: can this process reach MySQL with the configured credentials,
 * and if not, why?
 *
 * Run on the server after `npm ci`, before `npm run build`:
 *   npm run db:check
 *
 * Exit code 0 = connected and a query succeeded.
 * Exit code 1 = failed; the printed cause names the fix:
 *   - errno 1045 "Access denied"        -> DB_USERNAME/DB_PASSWORD wrong, or
 *                                          the user has no grant for this host
 *   - ECONNREFUSED / ETIMEDOUT          -> MySQL not listening on DB_HOST:DB_PORT
 *   - ER_CANNOT_RETRIEVE_RSA_KEY        -> fresh caching_sha2_password account;
 *                                          this script enables RSA retrieval, so
 *                                          if you still see this, run it on the
 *                                          same host the app runs on
 *   - errno 1049 "Unknown database"     -> DB_DATABASE does not exist
 *
 * Reads the same DB_* variables as the app (see src/lib/server/env.ts).
 * No password material is printed.
 */
import "dotenv/config";
import mariadb from "mariadb";

async function main(): Promise<void> {
  const host = process.env.DB_HOST ?? "127.0.0.1";
  const port = Number(process.env.DB_PORT ?? 3306);
  const user = process.env.DB_USERNAME ?? "";
  const password = process.env.DB_PASSWORD ?? "";
  const database = process.env.DB_DATABASE ?? "";

  if (!user || !database) {
    console.error("[db:check] DB_USERNAME and DB_DATABASE must be set in .env");
    process.exit(1);
  }

  console.log(`[db:check] connecting as "${user}" to ${host}:${port}/${database} ...`);

  const pool = mariadb.createPool({
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 1,
    acquireTimeout: 30_000,
    allowPublicKeyRetrieval: true,
    connectTimeout: 10_000,
  });

  // Surface the underlying cause of any pool bootstrap failure.
  // (Cast for the reason documented in src/lib/server/db.ts.)
  const poolEmitter = pool as unknown as {
    on: (event: "error", cb: (err: unknown) => void) => void;
  };
  poolEmitter.on("error", (rawErr) => {
    const err = rawErr as {
      errno?: number;
      code?: string;
      sqlMessage?: string;
      message?: string;
      cause?: { errno?: number; code?: string; sqlMessage?: string; message?: string };
    };
    const cause = err.cause;
    console.error(
      `[db:check] pool error: ${cause?.sqlMessage ?? cause?.message ?? err.sqlMessage ?? err.message ?? "?"}` +
        ` (errno=${cause?.errno ?? err.errno ?? "?"} code=${cause?.code ?? err.code ?? "?"})`
    );
  });

  function hintFor(e: { errno?: number; code?: string; sqlMessage?: string; message?: string }): string {
    const msg = e.sqlMessage ?? e.message ?? "";
    if (e.errno === 1045 || msg.includes("Access denied")) {
      return (
        "Hint: credentials rejected. Verify DB_USERNAME/DB_PASSWORD in .env match the " +
        "MySQL account, and that the account may connect from this host (e.g. 'user'@'127.0.0.1' or 'user'@'localhost')."
      );
    }
    if (e.code === "ECONNREFUSED" || e.code === "ETIMEDOUT" || e.code === "ENOTFOUND") {
      return `Hint: nothing is listening at ${host}:${port}. Start MySQL/MariaDB, or fix DB_HOST/DB_PORT.`;
    }
    if (msg.includes("RSA public key")) {
      return (
        "Hint: caching_sha2_password RSA exchange failed. This script already sets " +
        "allowPublicKeyRetrieval=true; if the app still fails, the app pool is not using " +
        "the same options — check src/lib/server/db.ts on the server."
      );
    }
    if (e.errno === 1049 || msg.includes("Unknown database")) {
      return `Hint: database "${database}" does not exist on ${host}:${port}.`;
    }
    return "Hint: check DB_HOST/DB_PORT/DB_USERNAME/DB_PASSWORD/DB_DATABASE in .env.";
  }

  try {
    const versionRows = await pool.query("SELECT VERSION() AS v");
    const version = Array.isArray(versionRows) ? String(versionRows[0]?.v ?? "") : "";
    const rows = await pool.query("SELECT 1 AS ok");
    // The mariadb driver returns BIGINT columns as `bigint` (1n), not number.
    const ok = Array.isArray(rows) && Number(rows[0]?.ok ?? 0) === 1;
    console.log(
      `[db:check] OK — connected to MySQL ${version || "?"} as "${user}" on ${host}:${port}/${database}` +
        (ok ? "" : " (unexpected result set)")
    );
    if (!ok) process.exitCode = 1;
  } catch (err) {
    const e = err as { code?: string; errno?: number; sqlMessage?: string; message?: string };
    console.error(
      `[db:check] FAILED code=${e.code ?? "?"} errno=${e.errno ?? "?"}: ${e.sqlMessage ?? e.message ?? "unknown error"}`
    );
    console.error(`[db:check] ${hintFor(e)}`);
    process.exitCode = 1;
  } finally {
    await pool.end().catch(() => undefined);
  }
}

void main();
