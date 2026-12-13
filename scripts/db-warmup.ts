/**
 * Warm-up: completes the first successful login for the app user so
 * `next build` prerendering does not fail on a cold database.
 *
 * Equivalent to the connectivity half of `npm run db:check`; kept as a
 * separate, minimal step for the deploy script. Run once on the server
 * after `npm ci`, before `npm run build`:
 *
 *   npm run db:check      # preferred: prints the real cause on failure
 *   npm run db:warmup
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
    console.error("[db:warmup] DATABASE_URL is not set in .env");
    process.exit(1);
  }
  if (!user || !database) {
    console.error("[db:warmup] DB_USERNAME and DB_DATABASE must be set in .env");
    process.exit(1);
  }

  const db = new PrismaClient();
  try {
    const rows = await db.$queryRaw<{ ok: number | bigint }[]>`SELECT 1 AS ok`;
    const ok = Number(rows[0]?.ok ?? 0) === 1;
    console.log(
      ok
        ? `[db:warmup] OK — first login completed for user "${user}" on ${host}:${port}/${database}`
        : "[db:warmup] Query returned an unexpected result"
    );
    if (!ok) process.exitCode = 1;
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(`[db:warmup] FAILED code=${e.code ?? "?"}: ${e.message ?? "unknown error"}`);
    console.error("[db:warmup] Run `npm run db:check` for the detailed cause and fix hint.");
    process.exitCode = 1;
  } finally {
    await db.$disconnect().catch(() => undefined);
  }
}

void main();
