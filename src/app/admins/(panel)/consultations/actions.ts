"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { adminAction, invalid, invalidate, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { optionalText } from "@/lib/validation";

const updateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["pending", "contacted", "closed"]),
  adminNote: optionalText(5000),
});

export async function updateConsultationAction(input: z.input<typeof updateSchema>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = updateSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, status, adminNote } = parsed.data;
    await db.consultationRequest.update({ where: { id: BigInt(id) }, data: { status, adminNote } });
    invalidate();
    return { ok: true, message: "درخواست به‌روزرسانی شد." };
  });
}

export async function setConsultationStatusAction(rawId: number, status: "pending" | "contacted" | "closed"): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = z.enum(["pending", "contacted", "closed"]).safeParse(status);
    if (!parsed.success) return { ok: false, error: "وضعیت نامعتبر است." };
    await db.consultationRequest.update({ where: { id: parseId(rawId) }, data: { status: parsed.data } });
    invalidate();
    return { ok: true, message: "وضعیت تغییر کرد." };
  });
}

export async function deleteConsultationAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    await db.consultationRequest.delete({ where: { id: parseId(rawId) } });
    invalidate();
    return { ok: true, message: "درخواست حذف شد." };
  });
}
