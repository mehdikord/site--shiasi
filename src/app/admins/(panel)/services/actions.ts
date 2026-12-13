"use server";

import { z } from "zod";
import type { ServiceInput } from "@/components/admin/services/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { assertMediaKind } from "@/lib/server/media-refs";
import { resolveSlug } from "@/lib/server/taxonomy";
import { optionalId, optionalText, slug, sortOrder, stringList, text } from "@/lib/validation";

const ICONS = ["brain", "user", "heart", "home", "video", "graduation", "users", "baby"] as const;

const schema = z
  .object({
    id: z.number().int().positive().optional(),
    title: text(150, "عنوان"),
    slug: slug(),
    slugAuto: z.boolean(),
    shortDescription: text(500, "توضیح کوتاه"),
    description: text(20000, "توضیحات"),
    imageId: optionalId(),
    icon: z.enum(ICONS, { error: "آیکن نامعتبر است." }),
    features: stringList(20, 200),
    duration: optionalText(50),
    inPerson: z.boolean(),
    online: z.boolean(),
    ctaTarget: z.enum(["booking", "courses"]),
    sortOrder: sortOrder(),
    isActive: z.boolean(),
  })
  .refine((d) => d.inPerson || d.online || d.ctaTarget === "courses", {
    path: ["online"],
    message: "حداقل یکی از روش‌های حضوری یا آنلاین را فعال کنید.",
  });

export async function saveServiceAction(input: ServiceInput): Promise<ActionResult<{ id: number }>> {
  return adminAction(async () => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const d = parsed.data;
    const recordId = d.id ? BigInt(d.id) : undefined;
    const notSelf = recordId ? { NOT: { id: recordId } } : {};

    await assertMediaKind(d.imageId, "image");

    const slugValue = await resolveSlug(d.slugAuto ? "" : d.slug, d.title, async (s) => !!(await db.service.findFirst({ where: { slug: s, ...notSelf }, select: { id: true } })));
    if (!slugValue) return { ok: false, error: "نامک را وارد کنید.", fieldErrors: { slug: "نامک الزامی است." } };
    if (await db.service.findFirst({ where: { slug: slugValue, ...notSelf }, select: { id: true } }))
      return { ok: false, error: "این نامک قبلاً استفاده شده است.", fieldErrors: { slug: "نامک تکراری است." } };

    const data = {
      title: d.title,
      slug: slugValue,
      shortDescription: d.shortDescription,
      description: d.description,
      imageId: d.imageId ? BigInt(d.imageId) : null,
      icon: d.icon,
      features: d.features,
      duration: d.duration,
      inPerson: d.inPerson,
      online: d.online,
      ctaTarget: d.ctaTarget,
      sortOrder: d.sortOrder,
      isActive: d.isActive,
    };
    const saved = recordId
      ? await db.service.update({ where: { id: recordId }, data, select: { id: true } })
      : await db.service.create({ data, select: { id: true } });
    invalidate(TAGS.services);
    return { ok: true, message: recordId ? "تغییرات خدمت ذخیره شد." : "خدمت ایجاد شد.", data: { id: Number(saved.id) } };
  });
}

export async function toggleServiceAction(rawId: number, value: boolean): Promise<ActionResult> {
  return adminAction(async () => {
    await db.service.update({ where: { id: parseId(rawId) }, data: { isActive: !!value } });
    invalidate(TAGS.services);
    return { ok: true, message: value ? "خدمت فعال شد." : "خدمت غیرفعال شد." };
  });
}

export async function deleteServiceAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const used = await db.consultationRequest.count({ where: { serviceId: id } });
    // Consultation requests keep their history (service_id is set to null).
    await db.service.delete({ where: { id } });
    invalidate(TAGS.services);
    return { ok: true, message: used > 0 ? `خدمت حذف شد؛ ${used.toLocaleString("fa-IR")} درخواست مشاوره‌ی مرتبط بدون خدمت باقی ماند.` : "خدمت حذف شد." };
  });
}
