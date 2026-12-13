/**
 * Warm-up: completes the first `caching_sha2_password` login for the app user
 * so `next build` prerendering does not fail with Prisma error 45028 /
 * P2039 ("pool failed to retrieve a connection from pool (active=0 idle=0)").
 *
 * Equivalent to the connectivity half of `npm run db:check`; kept as a
 * separate, minimal step for the deploy script. Run once on the server
 * after `npm ci`, before `npm run build`:
 *
 *   npm run db:check      # preferred: prints the real cause on failure
 *   npx tsx scripts/db-warmup.ts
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
    console.error("[db-warmup] DB_USERNAME and DB_DATABASE must be set in .env");
    process.exit(1);
  }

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

  try {
    const rows = await pool.query("SELECT 1 AS ok");
    // The mariadb driver returns BIGINT columns as `bigint` (1n), not number.
    const ok = Array.isArray(rows) && Number(rows[0]?.ok ?? 0) === 1;
    console.log(
      ok
        ? `[db-warmup] OK — first login completed for user "${user}" on ${host}:${port}/${database}`
        : "[db-warmup] Query returned an unexpected result"
    );
    if (!ok) process.exitCode = 1;
  } catch (err) {
    const e = err as { code?: string; errno?: number; sqlMessage?: string; message?: string };
    console.error(
      `[db-warmup] FAILED code=${e.code ?? "?"} errno=${e.errno ?? "?"}: ${e.sqlMessage ?? e.message ?? "unknown error"}`
    );
    console.error("[db-warmup] Run `npm run db:check` for the detailed cause and fix hint.");
    process.exitCode = 1;
  } finally {
    await pool.end().catch(() => undefined);
  }
}

void main();
