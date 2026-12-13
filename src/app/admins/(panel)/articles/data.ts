import "server-only";
import type { ArticleFormValues } from "@/components/admin/articles/types";
import type { MediaValue } from "@/components/admin/media/media-picker";
import type { Media } from "@/generated/prisma/client";
import { db } from "@/lib/server/db";
import { toMediaItem } from "@/lib/server/media-service";
import { getSettings } from "@/lib/server/settings";

function mediaValue(m: Media | null): MediaValue {
  if (!m) return null;
  const { id, url, kind, fileName, extension, alt, size, width, height } = toMediaItem(m);
  return { id, url, kind, fileName, extension, alt, size, width, height };
}

export async function emptyArticle(): Promise<ArticleFormValues> {
  const settings = await getSettings().catch(() => null);
  return {
    categoryId: null,
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover: null,
    authorName: settings?.general.instructorName ?? "",
    tags: [],
    status: "draft",
    isFeatured: false,
    publishedAt: null,
    seoTitle: "",
    seoDescription: "",
    seoKeywords: "",
    canonicalUrl: "",
    ogImage: null,
    noindex: false,
  };
}

export async function loadArticleOptions() {
  const [categories, tags] = await Promise.all([
    db.articleCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
    db.tag.findMany({ orderBy: { name: "asc" }, select: { name: true }, take: 500 }),
  ]);
  return { categories: categories.map((c) => ({ id: Number(c.id), name: c.name })), tagSuggestions: tags.map((t) => t.name) };
}

export async function loadArticle(id: bigint): Promise<ArticleFormValues | null> {
  const a = await db.article.findUnique({ where: { id }, include: { cover: true, ogImage: true, tags: { include: { tag: true }, orderBy: { id: "asc" } } } });
  if (!a) return null;
  return {
    id: Number(a.id),
    categoryId: Number(a.categoryId),
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    content: a.content,
    cover: mediaValue(a.cover),
    authorName: a.authorName,
    tags: a.tags.map((t) => t.tag.name),
    status: a.status,
    isFeatured: a.isFeatured,
    publishedAt: a.publishedAt?.toISOString() ?? null,
    seoTitle: a.seoTitle ?? "",
    seoDescription: a.seoDescription ?? "",
    seoKeywords: a.seoKeywords ?? "",
    canonicalUrl: a.canonicalUrl ?? "",
    ogImage: mediaValue(a.ogImage),
    noindex: a.noindex,
  };
}
