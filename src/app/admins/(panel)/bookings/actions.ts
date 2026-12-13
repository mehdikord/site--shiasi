"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { tehranDateKey } from "@/lib/jalali";
import { normalizeIranMobile } from "@/lib/phone";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { optionalText, text } from "@/lib/validation";

const STATUS = z.enum(["pending", "confirmed", "cancelled", "completed"]);

const bookingSchema = z.object({
  id: z.number().int().positive().optional(),
  name: text(100, "نام"),
  phone: z.string().max(30).transform((v, ctx) => {
    const n = normalizeIranMobile(v);
    if (!n) ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست." });
    return n ?? "";
  }),
  mode: z.enum(["in_person", "online"], { error: "نوع جلسه را انتخاب کنید." }),
  date: z.iso.datetime({ offset: true, error: "تاریخ را انتخاب کنید." }),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "ساعت را انتخاب کنید."),
  status: STATUS,
  adminNote: optionalText(5000),
});

/** Converts the picker's ISO instant to the Tehran calendar day stored in the DATE column. */
const toDay = (iso: string) => new Date(`${tehranDateKey(new Date(iso))}T00:00:00.000Z`);

export async function saveBookingAction(input: z.input<typeof bookingSchema>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = bookingSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, name, phone, mode, date, time, status, adminNote } = parsed.data;
    const bookingDate = toDay(date);

    if (status === "pending" || status === "confirmed") {
      const clash = await db.booking.findFirst({
        where: { bookingDate, bookingTime: time, status: { in: ["pending", "confirmed"] }, ...(id ? { NOT: { id: BigInt(id) } } : {}) },
        select: { name: true },
      });
      if (clash) return { ok: false, error: `این زمان قبلاً برای «${clash.name}» رزرو شده است.`, fieldErrors: { time: "این ساعت رزرو شده است." } };
    }

    const data = { name, phone, mode, bookingDate, bookingTime: time, status, adminNote };
    if (id) await db.booking.update({ where: { id: BigInt(id) }, data });
    else await db.booking.create({ data });
    invalidate();
    return { ok: true, message: id ? "نوبت به‌روزرسانی شد." : "نوبت ثبت شد." };
  });
}

export async function setBookingStatusAction(rawId: number, status: z.infer<typeof STATUS>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = STATUS.safeParse(status);
    if (!parsed.success) throw new UserFacingError("وضعیت نامعتبر است.");
    const id = parseId(rawId);
    if (parsed.data === "pending" || parsed.data === "confirmed") {
      const b = await db.booking.findUniqueOrThrow({ where: { id }, select: { bookingDate: true, bookingTime: true } });
      const clash = await db.booking.findFirst({
        where: { bookingDate: b.bookingDate, bookingTime: b.bookingTime, status: { in: ["pending", "confirmed"] }, NOT: { id } },
        select: { id: true },
      });
      if (clash) throw new UserFacingError("نوبت دیگری در همین زمان فعال است.");
    }
    await db.booking.update({ where: { id }, data: { status: parsed.data } });
    invalidate();
    const labels = { pending: "در انتظار", confirmed: "تأیید شد", cancelled: "لغو شد", completed: "برگزار شد" } as const;
    return { ok: true, message: `وضعیت نوبت: ${labels[parsed.data]}` };
  });
}

export async function deleteBookingAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    await db.booking.delete({ where: { id: parseId(rawId) } });
    invalidate();
    return { ok: true, message: "نوبت حذف شد." };
  });
}
