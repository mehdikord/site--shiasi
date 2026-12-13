import "server-only";
import { refresh, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import type { ActionFail, ActionResult, FieldErrors } from "@/lib/action";
import { Prisma } from "@/generated/prisma/client";
import { assertAdmin, UnauthorizedError, type AdminIdentity } from "./admin-auth";

export class UserFacingError extends Error {}

/** Maps zod issues to { field: firstMessage }. */
export function zodFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

export function invalid(error: z.ZodError): ActionFail {
  return { ok: false, error: "لطفاً خطاهای فرم را برطرف کنید.", fieldErrors: zodFieldErrors(error) };
}

function friendlyError(e: unknown): string {
  if (e instanceof UnauthorizedError) return "نشست شما منقضی شده است. لطفاً دوباره وارد شوید.";
  if (e instanceof UserFacingError) return e.message;
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return "مقدار وارد‌شده (مثلاً نامک یا شماره) تکراری است.";
    if (e.code === "P2003") return "این مورد در بخش‌های دیگر استفاده شده و قابل حذف نیست.";
    if (e.code === "P2025") return "مورد درخواستی پیدا نشد.";
  }
  return "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.";
}

/** Authenticated wrapper for every admin Server Action. */
export async function adminAction<T = undefined>(
  fn: (admin: AdminIdentity) => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    const admin = await assertAdmin();
    return await fn(admin);
  } catch (e) {
    unstable_rethrow(e);
    if (!(e instanceof UnauthorizedError) && !(e instanceof UserFacingError)) console.error("[admin-action]", e);
    return { ok: false, error: friendlyError(e) };
  }
}

/** Parses a positive integer id coming from the client. */
export function parseId(value: unknown): bigint {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isSafeInteger(n) || n <= 0) throw new UserFacingError("شناسه نامعتبر است.");
  return BigInt(n);
}

/** After an admin write: expire public cache tags and refresh the current admin view. */
export function invalidate(...tags: string[]) {
  for (const t of tags) updateTag(t);
  refresh();
}
