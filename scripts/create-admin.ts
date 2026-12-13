/**
 * Creates an administrator, or updates the one with the same phone number.
 *
 *   npm run admin:create -- --name "مدیر سایت" --phone 09121234567 --password "a-strong-password"
 *
 * Updating an existing admin resets its password, re-activates it, clears any
 * lockout and signs out all of its sessions.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import { normalizeIranMobile } from "../src/lib/phone";

const ARGON = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

function arg(name: string): string | undefined {
  const args = process.argv.slice(2);
  const i = args.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (i < 0) return undefined;
  const a = args[i];
  return a.includes("=") ? a.slice(a.indexOf("=") + 1) : args[i + 1];
}

function fail(message: string): never {
  console.error(`✗ ${message}`);
  console.error('  Usage: npm run admin:create -- --name "Name" --phone 09xxxxxxxxx --password "secret"');
  process.exit(1);
}

async function main() {
  const name = arg("name")?.trim();
  const phone = normalizeIranMobile(arg("phone") ?? "");
  const password = arg("password") ?? "";

  if (!name || name.length < 2 || name.length > 100) fail("--name is required (2–100 characters).");
  if (!phone) fail("--phone must be a valid Iranian mobile number (09xxxxxxxxx).");
  if (password.length < 8 || password.length > 128) fail("--password must be 8–128 characters.");

  const db = new PrismaClient({
    adapter: new PrismaMariaDb({
      host: process.env.DB_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USERNAME ?? "root",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_DATABASE ?? "shiasi",
      allowPublicKeyRetrieval: true,
      timezone: "Z", // TIMESTAMP columns hold UTC (same as src/lib/server/db.ts)
    }),
  });

  try {
    const hashed = await hash(password, ARGON);
    const existing = await db.admin.findUnique({ where: { phone } });
    if (existing) {
      await db.$transaction([
        db.admin.update({
          where: { id: existing.id },
          data: { name, password: hashed, isActive: true, failedLoginAttempts: 0, lockedUntil: null },
        }),
        db.adminSession.deleteMany({ where: { adminId: existing.id } }),
      ]);
      console.log(`✓ Admin ${phone} updated (password reset, sessions revoked).`);
    } else {
      await db.admin.create({ data: { name, phone, password: hashed } });
      console.log(`✓ Admin ${phone} created.`);
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
