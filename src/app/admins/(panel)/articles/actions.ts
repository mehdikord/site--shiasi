"use server";

import { z } from "zod";
import type { ArticleInput } from "@/components/admin/articles/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { assertMediaKind } from "@/lib/server/media-refs";
import { sanitizeRichText } from "@/lib/server/sanitize";
import { resolveSlug } from "@/lib/server/taxonomy";
import { slugify } from "@/lib/slug";
import { optionalId, optionalText, optionalUrl, slug, text } from "@/lib/validation";

const schema = z.object({
  id: z.number().int().positive().optional(),
  categoryId: z.number({ error: "دسته‌بندی را انتخاب کنید." }).int().positive("دسته‌بندی را انتخاب کنید."),
  title: text(255, "عنوان"),
  slug: slug(),
  slugAuto: z.boolean(),
  excerpt: text(600, "خلاصه"),
  content: z.string().max(4_000_000, "محتوا بیش از حد طولانی است."),
  coverId: optionalId(),
  authorName: text(100, "نام نویسنده"),
  tags: z.array(z.string().trim().min(1).max(100)).max(15, "حداکثر ۱۵ برچسب"),
  status: z.enum(["draft", "published"]),
  isFeatured: z.boolean(),
  publishedAt: z.iso.datetime({ offset: true }).nullable(),
  seoTitle: optionalText(255),
  seoDescription: optionalText(500),
  seoKeywords: optionalText(500),
  canonicalUrl: optionalUrl(),
  ogImageId: optionalId(),
  noindex: z.boolean(),
});

async function tagIds(names: string[]): Promise<bigint[]> {
  const ids: bigint[] = [];
  for (const name of [...new Set(names.map((n) => n.trim()))]) {
    const s = slugify(name, 170);
    if (!s) continue;
    const tag = (await db.tag.findFirst({ where: { OR: [{ name }, { slug: s }] }, select: { id: true } })) ?? (await db.tag.create({ data: { name, slug: s }, select: { id: true } }));
    ids.push(tag.id);
  }
  return ids;
}

export async function saveArticleAction(input: ArticleInput): Promise<ActionResult<{ id: number }>> {
  return adminAction(async () => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const d = parsed.data;
    const recordId = d.id ? BigInt(d.id) : undefined;
    const notSelf = recordId ? { NOT: { id: recordId } } : {};

    if (!(await db.articleCategory.findUnique({ where: { id: BigInt(d.categoryId) }, select: { id: true } })))
      return { ok: false, error: "دسته‌بندی انتخاب‌شده وجود ندارد.", fieldErrors: { categoryId: "دسته‌بندی نامعتبر است." } };
    await assertMediaKind(d.coverId, "image");
    await assertMediaKind(d.ogImageId, "image");

    const slugValue = await resolveSlug(d.slugAuto ? "" : d.slug, d.title, async (s) => !!(await db.article.findFirst({ where: { slug: s, ...notSelf }, select: { id: true } })));
    if (!slugValue) return { ok: false, error: "نامک را وارد کنید.", fieldErrors: { slug: "نامک الزامی است." } };
    if (await db.article.findFirst({ where: { slug: slugValue, ...notSelf }, select: { id: true } }))
      return { ok: false, error: "این نامک قبلاً برای مقاله‌ی دیگری استفاده شده است.", fieldErrors: { slug: "نامک تکراری است." } };

    const rich = sanitizeRichText(d.content);
    if (d.status === "published" && rich.text.trim().length < 20)
      return { ok: false, error: "برای انتشار، متن مقاله را کامل کنید.", fieldErrors: { content: "متن مقاله خیلی کوتاه است." } };
    let publishedAt = d.publishedAt ? new Date(d.publishedAt) : null;
    if (d.status === "published" && !publishedAt) publishedAt = new Date();

    const data = {
      categoryId: BigInt(d.categoryId),
      title: d.title,
      slug: slugValue,
      excerpt: d.excerpt,
      content: rich.html,
      readingMinutes: Math.min(600, rich.readingMinutes),
      coverId: d.coverId ? BigInt(d.coverId) : null,
      authorName: d.authorName,
      status: d.status,
      isFeatured: d.isFeatured,
      publishedAt,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      seoKeywords: d.seoKeywords,
      canonicalUrl: d.canonicalUrl,
      ogImageId: d.ogImageId ? BigInt(d.ogImageId) : null,
      noindex: d.noindex,
    };
    const ids = await tagIds(d.tags);

    const saved = await db.$transaction(async (tx) => {
      const a = recordId ? await tx.article.update({ where: { id: recordId }, data, select: { id: true } }) : await tx.article.create({ data, select: { id: true } });
      await tx.articleTag.deleteMany({ where: { articleId: a.id, tagId: { notIn: ids } } });
      const existing = new Set((await tx.articleTag.findMany({ where: { articleId: a.id }, select: { tagId: true } })).map((t) => t.tagId));
      const add = ids.filter((t) => !existing.has(t));
      if (add.length) await tx.articleTag.createMany({ data: add.map((tagId) => ({ articleId: a.id, tagId })) });
      return a;
    });

    invalidate(TAGS.articles);
    return { ok: true, message: recordId ? "مقاله ذخیره شد." : "مقاله ایجاد شد.", data: { id: Number(saved.id) } };
  });
}

export async function setArticleStatusAction(rawId: number, status: "draft" | "published"): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const s = z.enum(["draft", "published"]).parse(status);
    const a = await db.article.findUniqueOrThrow({ where: { id }, select: { publishedAt: true } });
    await db.article.update({ where: { id }, data: { status: s, ...(s === "published" && !a.publishedAt ? { publishedAt: new Date() } : {}) } });
    invalidate(TAGS.articles);
    return { ok: true, message: s === "published" ? "مقاله منتشر شد." : "مقاله به پیش‌نویس برگشت." };
  });
}

export async function toggleArticleFeaturedAction(rawId: number, value: boolean): Promise<ActionResult> {
  return adminAction(async () => {
    await db.article.update({ where: { id: parseId(rawId) }, data: { isFeatured: !!value } });
    invalidate(TAGS.articles);
    return { ok: true, message: value ? "به مقالات ویژه اضافه شد." : "از ویژه‌ها خارج شد." };
  });
}

export async function deleteArticleAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    await db.article.delete({ where: { id: parseId(rawId) } });
    invalidate(TAGS.articles);
    return { ok: true, message: "مقاله حذف شد." };
  });
}
