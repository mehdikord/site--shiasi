"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { normalizeIranMobile } from "@/lib/phone";
import { adminAction, invalid } from "@/lib/server/action";
import { logoutAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { hashPassword, verifyPassword } from "@/lib/server/password";

export async function logoutAction() {
  await logoutAdmin();
  redirect("/admins/login");
}

const profileSchema = z
  .object({
    name: z.string().trim().min(2, "نام حداقل ۲ کاراکتر").max(100),
    phone: z.string().trim().refine((v) => !!normalizeIranMobile(v), "شماره موبایل معتبر نیست"),
    currentPassword: z.string().max(128),
    newPassword: z.union([z.literal(""), z.string().min(8, "رمز جدید حداقل ۸ کاراکتر").max(128)]),
  })
  .refine((d) => !d.newPassword || d.currentPassword.length > 0, { path: ["currentPassword"], message: "برای تغییر رمز، رمز فعلی را وارد کنید" });

export async function updateProfileAction(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  return adminAction(async (me) => {
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { name, newPassword, currentPassword } = parsed.data;
    const phone = normalizeIranMobile(parsed.data.phone)!;
    const admin = await db.admin.findUniqueOrThrow({ where: { id: BigInt(me.id) } });

    const sensitive = !!newPassword || phone !== admin.phone;
    if (sensitive && !(await verifyPassword(admin.password, currentPassword))) {
      return { ok: false, error: "رمز فعلی اشتباه است.", fieldErrors: { currentPassword: "رمز فعلی اشتباه است" } };
    }

    await db.$transaction(async (tx) => {
      await tx.admin.update({
        where: { id: admin.id },
        data: { name, phone, ...(newPassword ? { password: await hashPassword(newPassword) } : {}) },
      });
      // Changing the password signs out every other session.
      if (newPassword) await tx.adminSession.deleteMany({ where: { adminId: admin.id, id: { not: BigInt(me.sessionId) } } });
    });
    return { ok: true, message: "حساب کاربری به‌روزرسانی شد." };
  });
}
