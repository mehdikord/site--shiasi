"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { normalizeIranMobile } from "@/lib/phone";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { hashPassword } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { text } from "@/lib/validation";

const schema = z.object({
  id: z.number().int().positive().optional(),
  name: text(100, "نام"),
  phone: z.string().max(30).transform((v, ctx) => {
    const n = normalizeIranMobile(v);
    if (!n) ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست." });
    return n ?? "";
  }),
  password: z.string().max(128, "رمز عبور حداکثر ۱۲۸ کاراکتر است."),
  isActive: z.boolean(),
});

export async function saveAdminAction(input: z.input<typeof schema>): Promise<ActionResult> {
  return adminAction(async (me) => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, name, phone, password, isActive } = parsed.data;
    const isSelf = id === me.id;

    if (!id && password.length < 8) return { ok: false, error: "رمز عبور الزامی است.", fieldErrors: { password: "رمز عبور باید حداقل ۸ کاراکتر باشد." } };
    if (id && password && password.length < 8) return { ok: false, error: "رمز عبور کوتاه است.", fieldErrors: { password: "رمز عبور باید حداقل ۸ کاراکتر باشد." } };
    if (isSelf && !isActive) return { ok: false, error: "نمی‌توانید حساب خودتان را غیرفعال کنید.", fieldErrors: { isActive: "حساب خودتان را نمی‌توانید غیرفعال کنید." } };

    const clash = await db.admin.findFirst({ where: { phone, ...(id ? { NOT: { id: BigInt(id) } } : {}) }, select: { id: true } });
    if (clash) return { ok: false, error: "این شماره برای مدیر دیگری ثبت شده است.", fieldErrors: { phone: "شماره تکراری است." } };

    const hashed = password ? await hashPassword(password) : undefined;

    if (id) {
      const adminId = BigInt(id);
      const current = await db.admin.findUniqueOrThrow({ where: { id: adminId }, select: { phone: true, isActive: true } });
      const revoke = !!hashed || !isActive || current.phone !== phone;
      await db.$transaction([
        db.admin.update({ where: { id: adminId }, data: { name, phone, isActive, ...(hashed ? { password: hashed, failedLoginAttempts: 0, lockedUntil: null } : {}) } }),
        // Credential changes or deactivation sign the admin out everywhere (except this very session when editing yourself).
        ...(revoke ? [db.adminSession.deleteMany({ where: { adminId, ...(isSelf ? { NOT: { id: BigInt(me.sessionId) } } : {}) } })] : []),
      ]);
    } else {
      await db.admin.create({ data: { name, phone, isActive, password: hashed! } });
    }
    invalidate();
    return { ok: true, message: id ? "اطلاعات مدیر به‌روزرسانی شد." : "مدیر جدید اضافه شد." };
  });
}

export async function deleteAdminAction(rawId: number): Promise<ActionResult> {
  return adminAction(async (me) => {
    const id = parseId(rawId);
    if (Number(id) === me.id) throw new UserFacingError("نمی‌توانید حساب خودتان را حذف کنید.");
    if ((await db.admin.count({ where: { isActive: true, NOT: { id } } })) === 0) throw new UserFacingError("حداقل یک مدیر فعال باید باقی بماند.");
    // Content created by this admin keeps working: uploaded_by columns are nullable (SET NULL).
    await db.$transaction([db.adminSession.deleteMany({ where: { adminId: id } }), db.admin.delete({ where: { id } })]);
    invalidate();
    return { ok: true, message: "مدیر حذف شد." };
  });
}

export async function unlockAdminAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    await db.admin.update({ where: { id: parseId(rawId) }, data: { failedLoginAttempts: 0, lockedUntil: null } });
    invalidate();
    return { ok: true, message: "قفل حساب برداشته شد." };
  });
}

export async function revokeSessionsAction(rawId: number): Promise<ActionResult> {
  return adminAction(async (me) => {
    const id = parseId(rawId);
    const { count } = await db.adminSession.deleteMany({ where: { adminId: id, ...(Number(id) === me.id ? { NOT: { id: BigInt(me.sessionId) } } : {}) } });
    invalidate();
    return { ok: true, message: count ? `${count.toLocaleString("fa-IR")} نشست خاتمه یافت.` : "نشست فعال دیگری وجود نداشت." };
  });
}
