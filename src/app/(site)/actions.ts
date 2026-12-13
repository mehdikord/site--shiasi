"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { normalizeIranMobile } from "@/lib/phone";
import { zodFieldErrors } from "@/lib/server/action";
import { bookingDateValue, getBookingAvailability } from "@/lib/server/booking-availability";
import { db } from "@/lib/server/db";
import { rateLimit } from "@/lib/server/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/server/request";

/*
 * Public form actions. Server Actions already reject cross-origin posts;
 * on top of that: strict validation, a honeypot field, per-IP and per-phone
 * rate limits, and server-side re-checking of everything the client sends.
 */

const name = z
  .string({ error: "نام را وارد کنید." })
  .transform((v) => v.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim())
  .pipe(z.string().min(3, "لطفاً نام و نام خانوادگی را وارد کنید.").max(100, "نام خیلی طولانی است."));
const phone = z
  .string({ error: "شماره موبایل را وارد کنید." })
  .transform((v, ctx) => {
    const n = normalizeIranMobile(v);
    if (!n) ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)." });
    return n ?? "";
  });
const honeypot = z.string().max(200).optional();

const TOO_MANY = "تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.";
const FAILED = "ثبت درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید یا تماس بگیرید.";

const consultationSchema = z.object({ name, phone, service: z.string().max(191).optional(), website: honeypot });

export async function submitConsultationAction(input: z.input<typeof consultationSchema>): Promise<ActionResult> {
  try {
    const parsed = consultationSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "لطفاً اطلاعات فرم را بررسی کنید.", fieldErrors: zodFieldErrors(parsed.error) };
    const d = parsed.data;
    // Bots fill hidden fields: pretend success, store nothing.
    if (d.website) return { ok: true };

    const ip = await getClientIp();
    if (!rateLimit(`consult:ip:${ip}`, 5, 10 * 60_000).ok || !rateLimit(`consult:phone:${d.phone}`, 3, 60 * 60_000).ok) return { ok: false, error: TOO_MANY };

    const service = d.service ? await db.service.findFirst({ where: { slug: d.service, isActive: true }, select: { id: true } }) : null;
    const recent = await db.consultationRequest.findFirst({
      where: { phone: d.phone, status: "pending", createdAt: { gt: new Date(Date.now() - 24 * 3600_000) } },
      select: { id: true },
    });
    if (recent) return { ok: true, message: "درخواست قبلی شما ثبت شده است؛ به‌زودی با شما تماس می‌گیریم." };

    await db.consultationRequest.create({
      data: { name: d.name, phone: d.phone, serviceId: service?.id ?? null, ipAddress: ip.slice(0, 45), userAgent: await getUserAgent() },
    });
    return { ok: true, message: "درخواست شما ثبت شد." };
  } catch (e) {
    console.error("[consultation]", e);
    return { ok: false, error: FAILED };
  }
}

const bookingSchema = z.object({
  name,
  phone,
  mode: z.enum(["in_person", "online"], { error: "نوع جلسه را انتخاب کنید." }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "روز را انتخاب کنید."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "ساعت را انتخاب کنید."),
  website: honeypot,
});

export async function submitBookingAction(input: z.input<typeof bookingSchema>): Promise<ActionResult> {
  try {
    const parsed = bookingSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "لطفاً اطلاعات نوبت را بررسی کنید.", fieldErrors: zodFieldErrors(parsed.error) };
    const d = parsed.data;
    if (d.website) return { ok: true };

    const ip = await getClientIp();
    if (!rateLimit(`booking:ip:${ip}`, 5, 10 * 60_000).ok || !rateLimit(`booking:phone:${d.phone}`, 4, 60 * 60_000).ok) return { ok: false, error: TOO_MANY };

    // Re-check against the live schedule: open day, configured slot, still free.
    const availability = await getBookingAvailability();
    if (!availability.enabled) return { ok: false, error: "رزرو آنلاین نوبت در حال حاضر غیرفعال است. لطفاً تماس بگیرید." };
    const day = availability.days.find((x) => x.key === d.date);
    const slot = day?.slots.find((s) => s.time === d.time);
    if (!day || !slot) return { ok: false, error: "این زمان قابل رزرو نیست. لطفاً روز و ساعت دیگری انتخاب کنید." };
    if (slot.taken) return { ok: false, error: "این ساعت همین حالا رزرو شد. لطفاً ساعت دیگری انتخاب کنید.", fieldErrors: { time: "taken" } };

    const bookingDate = bookingDateValue(d.date);
    const open = await db.booking.count({ where: { phone: d.phone, status: { in: ["pending", "confirmed"] }, bookingDate: { in: availability.days.map((x) => bookingDateValue(x.key)) } } });
    if (open >= 2) return { ok: false, error: "برای این شماره نوبت فعال ثبت شده است. برای تغییر نوبت با مرکز تماس بگیرید." };

    const created = await db.booking.create({
      data: { name: d.name, phone: d.phone, mode: d.mode, bookingDate, bookingTime: d.time, ipAddress: ip.slice(0, 45), userAgent: await getUserAgent() },
      select: { id: true },
    });
    // Guard against two simultaneous requests for the same slot: the earliest wins.
    const holders = await db.booking.findMany({
      where: { bookingDate, bookingTime: d.time, status: { in: ["pending", "confirmed"] } },
      orderBy: { id: "asc" },
      select: { id: true },
    });
    if (holders[0]?.id !== created.id) {
      await db.booking.delete({ where: { id: created.id } });
      return { ok: false, error: "این ساعت همین حالا رزرو شد. لطفاً ساعت دیگری انتخاب کنید.", fieldErrors: { time: "taken" } };
    }
    return { ok: true, message: "نوبت شما ثبت شد." };
  } catch (e) {
    console.error("[booking]", e);
    return { ok: false, error: FAILED };
  }
}
