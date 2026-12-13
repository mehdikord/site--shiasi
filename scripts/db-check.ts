/**
 * Database connectivity check.
 *
 * Answers, with the *real* connector error, the question a Prisma connection
 * failure leaves open: can this process reach MySQL with the configured
 * credentials, and if not, why?
 *
 * Run on the server after `npm ci`, before `npm run build`:
 *   npm run db:check
 *
 * Exit code 0 = connected and a query succeeded.
 * Exit code 1 = failed; the printed cause names the fix:
 *   - P1000 "Authentication failed"     -> DB credentials wrong, or the user
 *                                          has no grant for this host. Fix
 *                                          DATABASE_URL (password URL-encoded)
 *                                          to match DB_USERNAME/DB_PASSWORD,
 *                                          and ensure the MySQL grant covers
 *                                          127.0.0.1 as used in DB_HOST.
 *   - P1001 "Can't reach database"      -> MySQL not listening on DB_HOST:DB_PORT
 *   - P1003 "Database does not exist"   -> DB_DATABASE does not exist
 *
 * Uses the app's own path (Prisma 6 classic client via DATABASE_URL,
 * see prisma/schema.prisma). No password material is printed.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

async function main(): Promise<void> {
  const host = process.env.DB_HOST ?? "127.0.0.1";
  const port = Number(process.env.DB_PORT ?? 3306);
  const user = process.env.DB_USERNAME ?? "";
  const database = process.env.DB_DATABASE ?? "";

  if (!process.env.DATABASE_URL) {
    console.error(
      "[db:check] DATABASE_URL is not set in .env — the Prisma 6 client connects via DATABASE_URL (see prisma/schema.prisma)."
    );
    process.exit(1);
  }
  if (!user || !database) {
    console.error("[db:check] DB_USERNAME and DB_DATABASE must be set in .env");
    process.exit(1);
  }

  console.log(`[db:check] connecting as "${user}" to ${host}:${port}/${database} ...`);

  const db = new PrismaClient();
  try {
    const rows = await db.$queryRaw<{ v: string }[]>`SELECT VERSION() AS v`;
    const version = rows[0]?.v ?? "?";
    const one = await db.$queryRaw<{ ok: number | bigint }[]>`SELECT 1 AS ok`;
    const ok = Number(one[0]?.ok ?? 0) === 1;
    console.log(
      `[db:check] OK — connected to MySQL ${version} as "${user}" on ${host}:${port}/${database}` +
        (ok ? "" : " (unexpected result set)")
    );
    if (!ok) process.exitCode = 1;
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(`[db:check] FAILED code=${e.code ?? "?"}: ${e.message ?? "unknown error"}`);
    const msg = e.message ?? "";
    if (e.code === "P1000" || msg.includes("Authentication failed")) {
      console.error(
        "[db:check] Hint: credentials rejected. DATABASE_URL's password must be URL-encoded and match DB_PASSWORD (raw). Also confirm the MySQL grant covers 127.0.0.1."
      );
    } else if (e.code === "P1001" || msg.includes("reach")) {
      console.error(
        `[db:check] Hint: nothing is listening at ${host}:${port}. Start MySQL/MariaDB, or fix DB_HOST/DB_PORT in .env.`
      );
    } else if (e.code === "P1003" || msg.includes("does not exist")) {
      console.error(`[db:check] Hint: database "${database}" does not exist on ${host}:${port}.`);
    } else {
      console.error("[db:check] Hint: check DATABASE_URL and DB_* in .env (see .env.example).");
    }
    process.exitCode = 1;
  } finally {
    await db.$disconnect().catch(() => undefined);
  }
}

void main();
