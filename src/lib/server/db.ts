import "server-only";
import * as mariadb from "mariadb";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "./env";

/**
 * Shared Prisma client (one pool per process, survives HMR in development).
 *
 * Why this file looks the way it does — the production failure it prevents:
 *
 *   Prisma error P2039 / driver 45028:
 *     "pool failed to retrieve a connection from pool (active=0 idle=0 limit=10)"
 *
 * 45028 (ER_GET_CONNECTION_TIMEOUT) is only the *wrapper*. The mariadb driver
 * throws it when no connection could be acquired within `acquireTimeout`,
 * and the real cause (Access denied 1045, ECONNREFUSED, or the RSA exchange
 * that `caching_sha2_password` needs on a fresh account) is buried in the
 * error's `cause`, which Prisma does not print. Two things follow:
 *
 *  1. We hand the adapter a pool *we* created (`mariadb.createPool`) so we can
 *     listen to its `error` events and log the real cause. Passing raw config
 *     to PrismaMariaDb is equivalent for queries — the adapter just creates
 *     the same pool internally — this only adds observability.
 *
 *  2. Pool sizing must survive a cold server: MySQL may still be starting
 *     (or restarting) during `next build` prerendering, when many queries run
 *     in parallel. So: generous `acquireTimeout`/`connectTimeout`, and a low
 *     `minimumIdle` so boot does not try to pre-open the whole pool.
 */
function createClient() {
  const e = env();

  const pool = mariadb.createPool({
    host: e.DB_HOST,
    port: e.DB_PORT,
    user: e.DB_USERNAME,
    password: e.DB_PASSWORD,
    database: e.DB_DATABASE,
    connectionLimit: 10,
    // How long a query may wait for a free connection before the driver
    // gives up with 45028. Default is only 10s — too tight for a cold
    // server / concurrent build-time prerendering.
    acquireTimeout: 30_000,
    // Do not pre-open the whole pool at boot; 1 warm connection is enough
    // to prove reachability without blocking startup on a down database.
    minimumIdle: 1,
    // MySQL 8+/9 uses caching_sha2_password; the very first login for a
    // fresh account must complete an RSA key exchange, which the driver
    // only performs over a secure connection unless told to retrieve the
    // server key. For a local (127.0.0.1) database this is the standard
    // fix for 45028 / P2039 on a brand-new server.
    allowPublicKeyRetrieval: true,
    // Give a cold/slow server a chance to come up instead of timing out
    // the pool bootstrap (driver default is only 1s).
    connectTimeout: 10_000,
    timezone: "Z",
  });

  // Surface the *real* connection failure (Access denied / ECONNREFUSED /
  // RSA key) in the server log. Without this listener the failure is
  // swallowed into Prisma's generic 45028 message and is undebuggable.
  // (The driver's Pool type does not declare an "error" overload even though
  // the runtime pool is an EventEmitter that emits it — hence the cast.)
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
    const detail =
      cause?.sqlMessage ?? cause?.message ?? err.sqlMessage ?? err.message ?? "unknown connection error";
    console.error(
      `[db] pool connection error (errno=${cause?.errno ?? err.errno ?? "?"} code=${
        cause?.code ?? err.code ?? "?"
      }): ${detail}`
    );
  });

  const adapter = new PrismaMariaDb(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

export const db: PrismaClient = globalForPrisma.__prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.__prisma = db;
