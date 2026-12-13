import "server-only";
import { PrismaClient } from "@prisma/client";
import { env } from "./env";

/**
 * Shared Prisma client (one pool per process, survives HMR in development).
 *
 * Prisma 6 classic client: it connects via `DATABASE_URL` (schema.prisma
 * `datasource.db.url = env("DATABASE_URL")`), using its own built-in MySQL
 * connector — no driver adapter. This is the same setup that runs the other
 * production project on this server, and it avoids the Prisma 7 / mariadb
 * adapter failure (45028 / P2039 "pool failed to retrieve a connection").
 *
 * Connection settings live entirely in `DATABASE_URL` (see .env.example):
 * raw-vs-encoded password rules and the `allowPublicKeyRetrieval=true`
 * query param for a fresh `caching_sha2_password` account are documented
 * there and in DEPLOYMENT.md. `env()` is still called here so missing
 * variables fail fast with a readable message instead of a cryptic
 * Prisma/connector error at first query.
 */
function createClient() {
  env();
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

export const db: PrismaClient = globalForPrisma.__prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.__prisma = db;
