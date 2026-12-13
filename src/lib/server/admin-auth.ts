import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, ADMIN_LOGIN_PATH } from "@/lib/auth-constants";
import { normalizeIranMobile } from "@/lib/phone";
import { hashToken, randomToken } from "./crypto";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";
import { rateLimit, resetRateLimit } from "./rate-limit";
import { isProduction } from "./env";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const REMEMBER_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const TOUCH_INTERVAL_MS = 5 * 60 * 1000;

export type AdminIdentity = { id: number; name: string; phone: string; sessionId: number };

type LoginInput = { phone: string; password: string; remember: boolean; ip: string; userAgent: string | null };
type LoginResult = { ok: true } | { ok: false; error: string; retryAfter?: number };

const GENERIC_ERROR = "شماره موبایل یا رمز عبور اشتباه است.";

export async function loginAdmin(input: LoginInput): Promise<LoginResult> {
  const phone = normalizeIranMobile(input.phone);

  const ipLimit = rateLimit(`admin-login:ip:${input.ip}`, 10, 10 * 60 * 1000);
  if (!ipLimit.ok) {
    return { ok: false, error: "تعداد تلاش‌های ورود بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.", retryAfter: ipLimit.retryAfter };
  }
  if (!phone || input.password.length < 1 || input.password.length > 128) {
    await verifyPassword(null, input.password); // constant-ish timing
    return { ok: false, error: GENERIC_ERROR };
  }

  const admin = await db.admin.findUnique({ where: { phone } });

  if (admin?.lockedUntil && admin.lockedUntil > new Date()) {
    const retryAfter = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 1000);
    return { ok: false, error: "به دلیل تلاش‌های ناموفق متعدد، حساب موقتاً قفل شده است.", retryAfter };
  }

  const valid = await verifyPassword(admin?.password, input.password);

  if (!admin || !valid || !admin.isActive) {
    if (admin) {
      const attempts = admin.failedLoginAttempts + 1;
      await db.admin.update({
        where: { id: admin.id },
        data: {
          failedLoginAttempts: attempts >= MAX_FAILED_ATTEMPTS ? 0 : attempts,
          lockedUntil: attempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MS) : null,
        },
      });
    }
    return { ok: false, error: admin && valid && !admin.isActive ? "این حساب غیرفعال شده است." : GENERIC_ERROR };
  }

  resetRateLimit(`admin-login:ip:${input.ip}`);

  const token = randomToken(32);
  const ttl = input.remember ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl);

  await db.$transaction([
    db.admin.update({
      where: { id: admin.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date(), lastLoginIp: input.ip },
    }),
    db.adminSession.create({
      data: { adminId: admin.id, tokenHash: hashToken(token), ipAddress: input.ip, userAgent: input.userAgent, expiresAt },
    }),
    // Housekeeping: drop this admin's expired sessions.
    db.adminSession.deleteMany({ where: { adminId: admin.id, expiresAt: { lt: new Date() } } }),
  ]);

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: input.remember ? expiresAt : undefined,
    priority: "high",
  });

  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(ADMIN_COOKIE);
}

/** Resolves the signed-in admin for the current request (memoized per request). */
export const getAdmin = cache(async (): Promise<AdminIdentity | null> => {
  await connection(); // always evaluated per request
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const session = await db.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { admin: { select: { id: true, name: true, phone: true, isActive: true } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.admin.isActive) return null;

  if (Date.now() - session.lastActivityAt.getTime() > TOUCH_INTERVAL_MS) {
    await db.adminSession.update({ where: { id: session.id }, data: { lastActivityAt: new Date() } }).catch(() => {});
  }

  return { id: Number(session.admin.id), name: session.admin.name, phone: session.admin.phone, sessionId: Number(session.id) };
});

/** For pages/layouts: redirects to the login page when not authenticated. */
export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getAdmin();
  if (!admin) redirect(ADMIN_LOGIN_PATH);
  return admin;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("UNAUTHORIZED");
  }
}

/** For Server Actions / Route Handlers: throws instead of redirecting. */
export async function assertAdmin(): Promise<AdminIdentity> {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}

export { hashPassword };
