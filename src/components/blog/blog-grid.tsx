"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Newspaper, X } from "lucide-react";
import { ArticleCard } from "@/components/shared/article-card";
import type { ArticleSummary } from "@/lib/public-types";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export function BlogGrid({ articles, categories }: { articles: ArticleSummary[]; categories: { slug: string; label: string; count: number }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = categories.some((c) => c.slug === params.get("category")) ? params.get("category")! : "all";
  const tagSlug = params.get("tag");

  const list = useMemo(() => {
    const filtered = articles.filter((a) => (category === "all" || a.categorySlug === category) && (!tagSlug || a.tags.some((t) => t.slug === tagSlug)));
    // Featured articles lead the grid.
    return [...filtered.filter((a) => a.featured), ...filtered.filter((a) => !a.featured)];
  }, [articles, category, tagSlug]);
  const tagName = tagSlug ? articles.flatMap((a) => a.tags).find((t) => t.slug === tagSlug)?.name : null;
  const [featured, ...rest] = list;

  const go = (slug: string) => router.replace(slug === "all" ? pathname : `${pathname}?category=${encodeURIComponent(slug)}`, { scroll: false });

  return (
    <div className="flex flex-col gap-10">
      <div data-lenis-prevent className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {[{ slug: "all", label: "همه", count: articles.length }, ...categories].map((c) => (
          <button
            key={c.slug}
            onClick={() => go(c.slug)}
            aria-pressed={category === c.slug}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300",
              category === c.slug ? "border-sage-700 bg-sage-700 text-white" : "border-sage-200 bg-white text-sage-800 hover:border-sage-400"
            )}
          >
            {c.label}
            <span className={cn("grid min-w-6 place-items-center rounded-full px-1.5 text-[11px]", category === c.slug ? "bg-white/20" : "bg-sage-100 text-sage-700")}>{toFa(c.count)}</span>
          </button>
        ))}
      </div>

      {tagName && (
        <div className="flex items-center gap-3 text-sm text-sage-900/70">
          مقالات با برچسب
          <span className="rounded-full bg-lavender-100 px-3 py-1 font-semibold text-lavender-700">#{tagName}</span>
          <Link href={pathname} scroll={false} className="flex items-center gap-1 text-sage-700 hover:underline">
            <X className="size-3.5" /> حذف فیلتر
          </Link>
        </div>
      )}

      {featured ? (
        <div key={`${category}-${tagSlug}`} className="animate-in fade-in slide-in-from-bottom-4 grid gap-6 duration-500 lg:grid-cols-3">
          <ArticleCard article={featured} size="lg" className="lg:col-span-2" />
          {rest.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-[2rem] bg-white py-20 text-center ring-1 ring-sage-100">
          <Newspaper className="size-10 text-sage-300" />
          <p className="font-bold text-sage-950">هنوز مقاله‌ای در این بخش منتشر نشده است</p>
        </div>
      )}
    </div>
  );
}
