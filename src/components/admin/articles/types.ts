import type { MediaValue } from "@/components/admin/media/media-picker";

export type ArticleFormValues = {
  id?: number;
  categoryId: number | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: MediaValue;
  authorName: string;
  tags: string[];
  status: "draft" | "published";
  isFeatured: boolean;
  publishedAt: string | null;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogImage: MediaValue;
  noindex: boolean;
};

export type ArticleInput = Omit<ArticleFormValues, "cover" | "ogImage"> & {
  coverId: number | null;
  ogImageId: number | null;
  slugAuto: boolean;
};
