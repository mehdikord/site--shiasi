"use server";

import { z } from "zod";
import type { TestimonialInput } from "@/components/admin/testimonials/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { assertMediaKind } from "@/lib/server/media-refs";
import { optionalId, optionalText, sortOrder, text } from "@/lib/validation";

const schema = z.object({
  id: z.number().int().positive().optional(),
  name: text(100, "نام"),
  role: optionalText(150),
  avatarId: optionalId(),
  content: text(3000, "متن نظر"),
  rating: z.coerce.number().int().min(1, "امتیاز را انتخاب کنید.").max(5),
  sortOrder: sortOrder(),
  isActive: z.boolean(),
});

export async function saveTestimonialAction(input: TestimonialInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, avatarId, ...rest } = parsed.data;
    await assertMediaKind(avatarId, "image");
    const data = { ...rest, avatarId: avatarId ? BigInt(avatarId) : null };
    if (id) await db.testimonial.update({ where: { id: BigInt(id) }, data });
    else await db.testimonial.create({ data });
    invalidate(TAGS.testimonials);
    return { ok: true, message: id ? "نظر ویرایش شد." : "نظر اضافه شد." };
  });
}

export async function toggleTestimonialAction(rawId: number, value: boolean): Promise<ActionResult> {
  return adminAction(async () => {
    await db.testimonial.update({ where: { id: parseId(rawId) }, data: { isActive: !!value } });
    invalidate(TAGS.testimonials);
    return { ok: true, message: value ? "نظر در سایت نمایش داده می‌شود." : "نظر از سایت پنهان شد." };
  });
}

export async function deleteTestimonialAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    await db.testimonial.delete({ where: { id: parseId(rawId) } });
    invalidate(TAGS.testimonials);
    return { ok: true, message: "نظر حذف شد." };
  });
}
