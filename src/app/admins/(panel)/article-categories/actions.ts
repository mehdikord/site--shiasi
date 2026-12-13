"use server";

import type { TaxonomyInput } from "@/components/admin/taxonomy/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { resolveSlug, taxonomySchema } from "@/lib/server/taxonomy";

export async function saveArticleCategoryAction(input: TaxonomyInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = taxonomySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, name, description, sortOrder, seoTitle, seoDescription } = parsed.data;
    const recordId = id ? BigInt(id) : undefined;
    const notSelf = recordId ? { NOT: { id: recordId } } : {};

    const slug = await resolveSlug(parsed.data.slug, name, async (s) => !!(await db.articleCategory.findFirst({ where: { slug: s, ...notSelf }, select: { id: true } })));
    if (await db.articleCategory.findFirst({ where: { slug, ...notSelf }, select: { id: true } }))
      return { ok: false, error: "این نامک قبلاً استفاده شده است.", fieldErrors: { slug: "این نامک تکراری است." } };

    const data = { name, slug, description: description ?? null, sortOrder: sortOrder ?? 0, seoTitle: seoTitle ?? null, seoDescription: seoDescription ?? null };
    if (recordId) await db.articleCategory.update({ where: { id: recordId }, data });
    else await db.articleCategory.create({ data });

    invalidate(TAGS.articles);
    return { ok: true, message: recordId ? "دسته‌بندی به‌روزرسانی شد." : "دسته‌بندی ایجاد شد." };
  });
}

export async function deleteArticleCategoryAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    if ((await db.article.count({ where: { categoryId: id } })) > 0)
      throw new UserFacingError("این دسته‌بندی مقاله دارد. ابتدا مقالات را به دسته‌ی دیگری منتقل کنید.");
    await db.articleCategory.delete({ where: { id } });
    invalidate(TAGS.articles);
    return { ok: true, message: "دسته‌بندی حذف شد." };
  });
}
