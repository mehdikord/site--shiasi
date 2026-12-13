"use server";

import type { TaxonomyInput } from "@/components/admin/taxonomy/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { resolveSlug, taxonomySchema } from "@/lib/server/taxonomy";

export async function saveCourseCategoryAction(input: TaxonomyInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = taxonomySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, name, description, sortOrder, isActive, seoTitle, seoDescription } = parsed.data;
    const recordId = id ? BigInt(id) : undefined;

    const slug = await resolveSlug(parsed.data.slug, name, async (s) =>
      !!(await db.courseCategory.findFirst({ where: { slug: s, ...(recordId ? { NOT: { id: recordId } } : {}) }, select: { id: true } }))
    );
    const clash = await db.courseCategory.findFirst({ where: { slug, ...(recordId ? { NOT: { id: recordId } } : {}) }, select: { id: true } });
    if (clash) return { ok: false, error: "این نامک قبلاً استفاده شده است.", fieldErrors: { slug: "این نامک تکراری است." } };

    const data = {
      name,
      slug,
      description: description ?? null,
      sortOrder: sortOrder ?? 0,
      isActive: isActive ?? true,
      seoTitle: seoTitle ?? null,
      seoDescription: seoDescription ?? null,
    };
    if (recordId) await db.courseCategory.update({ where: { id: recordId }, data });
    else await db.courseCategory.create({ data });

    invalidate(TAGS.courses);
    return { ok: true, message: recordId ? "دسته‌بندی به‌روزرسانی شد." : "دسته‌بندی ایجاد شد." };
  });
}

export async function deleteCourseCategoryAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const used = await db.course.count({ where: { categoryId: id } });
    if (used > 0) throw new UserFacingError("این دسته‌بندی دوره دارد. ابتدا دوره‌ها را به دسته‌ی دیگری منتقل کنید یا آن را غیرفعال کنید.");
    await db.courseCategory.delete({ where: { id } });
    invalidate(TAGS.courses);
    return { ok: true, message: "دسته‌بندی حذف شد." };
  });
}
