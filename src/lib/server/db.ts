import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "./env";

function createClient() {
  const e = env();
  const adapter = new PrismaMariaDb({
    host: e.DB_HOST,
    port: e.DB_PORT,
    user: e.DB_USERNAME,
    password: e.DB_PASSWORD,
    database: e.DB_DATABASE,
    connectionLimit: 10,
    // MySQL 8+/9 uses caching_sha2_password; allow the RSA key exchange on non-TLS local sockets.
    allowPublicKeyRetrieval: true,
    timezone: "Z",
  });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

/** Shared Prisma client (one pool per process, survives HMR in development). */
export const db: PrismaClient = globalForPrisma.__prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.__prisma = db;
