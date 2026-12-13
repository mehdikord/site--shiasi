"use server";

import { z } from "zod";
import type { CourseInput } from "@/components/admin/courses/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { deleteCourseVideos } from "@/lib/server/course-video-service";
import { db } from "@/lib/server/db";
import { assertMediaKind } from "@/lib/server/media-refs";
import { sanitizeRichText } from "@/lib/server/sanitize";
import { resolveSlug } from "@/lib/server/taxonomy";
import { optionalId, optionalText, optionalUrl, slug, stringList, text } from "@/lib/validation";

const price = z.coerce.number({ error: "قیمت را وارد کنید." }).int("قیمت باید عدد صحیح باشد.").min(0, "قیمت نامعتبر است.").max(4_000_000_000, "قیمت خیلی بزرگ است.");

const schema = z
  .object({
    id: z.number().int().positive().optional(),
    categoryId: z.number({ error: "دسته‌بندی را انتخاب کنید." }).int().positive("دسته‌بندی را انتخاب کنید."),
    title: text(255, "عنوان"),
    slug: slug(),
    slugAuto: z.boolean(),
    shortDescription: text(500, "توضیح کوتاه"),
    description: z.string().max(2_000_000, "محتوا بیش از حد طولانی است."),
    coverId: optionalId(),
    previewVideoId: optionalId(),
    price,
    salePrice: price.nullable(),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    format: z.enum(["video", "live_online", "in_person"]),
    outcomes: stringList(30, 300),
    audience: stringList(30, 300),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    publishedAt: z.iso.datetime({ offset: true }).nullable(),
    seoTitle: optionalText(255),
    seoDescription: optionalText(500),
    seoKeywords: optionalText(500),
    canonicalUrl: optionalUrl(),
    ogImageId: optionalId(),
    noindex: z.boolean(),
  })
  .refine((d) => d.salePrice === null || d.salePrice < d.price, { path: ["salePrice"], message: "قیمت با تخفیف باید کمتر از قیمت اصلی باشد." });

export async function saveCourseAction(input: CourseInput): Promise<ActionResult<{ id: number }>> {
  return adminAction(async () => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const d = parsed.data;
    const recordId = d.id ? BigInt(d.id) : undefined;
    const notSelf = recordId ? { NOT: { id: recordId } } : {};

    if (!(await db.courseCategory.findUnique({ where: { id: BigInt(d.categoryId) }, select: { id: true } })))
      return { ok: false, error: "دسته‌بندی انتخاب‌شده وجود ندارد.", fieldErrors: { categoryId: "دسته‌بندی نامعتبر است." } };
    await assertMediaKind(d.coverId, "image");
    await assertMediaKind(d.previewVideoId, "video");
    await assertMediaKind(d.ogImageId, "image");

    const slugValue = await resolveSlug(d.slugAuto ? "" : d.slug, d.title, async (s) => !!(await db.course.findFirst({ where: { slug: s, ...notSelf }, select: { id: true } })));
    if (!slugValue) return { ok: false, error: "نامک را وارد کنید.", fieldErrors: { slug: "نامک الزامی است." } };
    if (await db.course.findFirst({ where: { slug: slugValue, ...notSelf }, select: { id: true } }))
      return { ok: false, error: "این نامک قبلاً برای دوره‌ی دیگری استفاده شده است.", fieldErrors: { slug: "نامک تکراری است." } };

    const rich = sanitizeRichText(d.description);
    let publishedAt = d.publishedAt ? new Date(d.publishedAt) : null;
    if (d.isActive && !publishedAt) publishedAt = new Date();

    const data = {
      categoryId: BigInt(d.categoryId),
      title: d.title,
      slug: slugValue,
      shortDescription: d.shortDescription,
      description: rich.html,
      coverId: d.coverId ? BigInt(d.coverId) : null,
      previewVideoId: d.previewVideoId ? BigInt(d.previewVideoId) : null,
      price: d.price,
      salePrice: d.salePrice,
      level: d.level,
      format: d.format,
      outcomes: d.outcomes,
      audience: d.audience,
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      publishedAt,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      seoKeywords: d.seoKeywords,
      canonicalUrl: d.canonicalUrl,
      ogImageId: d.ogImageId ? BigInt(d.ogImageId) : null,
      noindex: d.noindex,
    };

    const saved = recordId ? await db.course.update({ where: { id: recordId }, data, select: { id: true } }) : await db.course.create({ data, select: { id: true } });
    invalidate(TAGS.courses);
    return { ok: true, message: recordId ? "تغییرات دوره ذخیره شد." : "دوره ایجاد شد. حالا سرفصل‌ها و ویدیوها را اضافه کنید.", data: { id: Number(saved.id) } };
  });
}

export async function toggleCourseAction(rawId: number, field: "isActive" | "isFeatured", value: boolean): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    if (field !== "isActive" && field !== "isFeatured") throw new UserFacingError("درخواست نامعتبر است.");
    const course = await db.course.findUniqueOrThrow({ where: { id }, select: { publishedAt: true } });
    await db.course.update({
      where: { id },
      data: { [field]: !!value, ...(field === "isActive" && value && !course.publishedAt ? { publishedAt: new Date() } : {}) },
    });
    invalidate(TAGS.courses);
    return { ok: true, message: field === "isActive" ? (value ? "دوره فعال شد." : "دوره غیرفعال شد.") : value ? "به دوره‌های ویژه اضافه شد." : "از دوره‌های ویژه خارج شد." };
  });
}

export async function deleteCourseAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const [orders, enrollments] = await Promise.all([db.order.count({ where: { courseId: id } }), db.enrollment.count({ where: { courseId: id } })]);
    if (orders > 0 || enrollments > 0)
      throw new UserFacingError("این دوره خریدار یا سفارش دارد و قابل حذف نیست. به‌جای حذف، آن را غیرفعال کنید.");
    await deleteCourseVideos({ courseId: id });
    await db.course.delete({ where: { id } });
    invalidate(TAGS.courses);
    return { ok: true, message: "دوره و ویدیوهای آن حذف شدند." };
  });
}
