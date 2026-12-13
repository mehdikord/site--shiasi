import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { USER_COOKIE } from "@/lib/auth-constants";
import { hashToken, randomToken } from "./crypto";
import { db } from "./db";
import { isProduction } from "./env";

/**
 * Minimal website-user session infrastructure (DB-backed, httpOnly cookie).
 * The user-facing login/profile UI is intentionally deferred to a later phase;
 * this module is what purchases and secure downloads build on.
 */

const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;
const TOUCH_INTERVAL_MS = 10 * 60 * 1000;

export type UserIdentity = { id: number; name: string | null; phone: string; sessionId: number };

export async function createUserSession(userId: bigint, ip: string, userAgent: string | null) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.userSession.create({ data: { userId, tokenHash: hashToken(token), ipAddress: ip.slice(0, 45), userAgent: userAgent?.slice(0, 500) ?? null, expiresAt } });
  (await cookies()).set(USER_COOKIE, token, { httpOnly: true, secure: isProduction, sameSite: "lax", path: "/", expires: expiresAt });
}

export const getCurrentUser = cache(async (): Promise<UserIdentity | null> => {
  await connection();
  const token = (await cookies()).get(USER_COOKIE)?.value;
  if (!token || token.length > 128) return null;
  const session = await db.userSession.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: { select: { id: true, name: true, phone: true, isActive: true } } } });
  if (!session || session.expiresAt.getTime() < Date.now() || !session.user.isActive) return null;
  if (Date.now() - session.lastActivityAt.getTime() > TOUCH_INTERVAL_MS) {
    await db.userSession.update({ where: { id: session.id }, data: { lastActivityAt: new Date() } }).catch(() => {});
  }
  return { id: Number(session.user.id), name: session.user.name, phone: session.user.phone, sessionId: Number(session.id) };
});

export async function destroyUserSession() {
  const store = await cookies();
  const token = store.get(USER_COOKIE)?.value;
  if (token) await db.userSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(USER_COOKIE);
}
