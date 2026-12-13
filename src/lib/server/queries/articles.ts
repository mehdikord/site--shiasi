import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { TAGS } from "@/lib/cache-tags";
import { toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { mediaUrl } from "@/lib/media";
import type { ArticleDetail, ArticleSummary } from "@/lib/public-types";
import { db } from "../db";
import { renderRichText } from "../rich-render";

export const FALLBACK_ARTICLE_IMAGE = "/images/anxiety.jpg";

export const visibleArticle = (): Prisma.ArticleWhereInput => ({ status: "published", publishedAt: { lte: new Date() } });

const summarySelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  authorName: true,
  readingMinutes: true,
  isFeatured: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
  cover: { select: { path: true } },
  tags: { select: { tag: { select: { name: true, slug: true } } }, orderBy: { id: "asc" } },
} satisfies Prisma.ArticleSelect;

function toSummary(a: Prisma.ArticleGetPayload<{ select: typeof summarySelect }>): ArticleSummary {
  const published = a.publishedAt ?? new Date(0);
  return {
    id: Number(a.id),
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category.name,
    categorySlug: a.category.slug,
    image: a.cover ? mediaUrl(a.cover.path) : FALLBACK_ARTICLE_IMAGE,
    date: formatJalali(published),
    publishedAt: published.toISOString(),
    readTime: `${toFa(Math.max(1, a.readingMinutes))} دقیقه`,
    author: a.authorName,
    featured: a.isFeatured,
    tags: a.tags.map((t) => t.tag),
  };
}

export async function getArticles(): Promise<ArticleSummary[]> {
  "use cache";
  cacheTag(TAGS.articles, TAGS.media);
  cacheLife("hours");
  const rows = await db.article.findMany({ where: visibleArticle(), orderBy: [{ publishedAt: "desc" }, { id: "desc" }], select: summarySelect });
  return rows.map(toSummary);
}

export async function getArticleCategories(): Promise<{ slug: string; label: string; count: number }[]> {
  "use cache";
  cacheTag(TAGS.articles);
  cacheLife("hours");
  const rows = await db.articleCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { slug: true, name: true, _count: { select: { articles: { where: visibleArticle() } } } },
  });
  return rows.filter((c) => c._count.articles > 0).map((c) => ({ slug: c.slug, label: c.name, count: c._count.articles }));
}

export async function getArticleSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheTag(TAGS.articles);
  cacheLife("hours");
  const rows = await db.article.findMany({ where: { ...visibleArticle(), noindex: false }, select: { slug: true, updatedAt: true } });
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt.toISOString() }));
}

export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  "use cache";
  cacheTag(TAGS.articles, TAGS.media, `article:${slug}`);
  cacheLife("hours");
  if (!slug || slug.length > 191) return null;
  const a = await db.article.findFirst({
    where: { slug, ...visibleArticle() },
    select: { ...summarySelect, content: true, updatedAt: true, seoTitle: true, seoDescription: true, seoKeywords: true, canonicalUrl: true, noindex: true, ogImage: { select: { path: true } } },
  });
  if (!a) return null;
  const rich = await renderRichText(a.content);
  const summary = toSummary(a);
  return {
    ...summary,
    html: rich.html,
    toc: rich.toc,
    updatedAt: a.updatedAt.toISOString(),
    seo: {
      title: a.seoTitle || a.title,
      description: a.seoDescription || a.excerpt,
      keywords: a.seoKeywords,
      canonical: a.canonicalUrl,
      ogImage: a.ogImage ? mediaUrl(a.ogImage.path) : summary.image,
      noindex: a.noindex,
    },
  };
}
