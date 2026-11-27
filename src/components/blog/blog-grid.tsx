"use client";

import { useState } from "react";
import { ArticleCard } from "@/components/shared/article-card";
import type { Article } from "@/lib/data/articles";
import { cn } from "@/lib/utils";

export function BlogGrid({ articles }: { articles: Article[] }) {
  const categories = ["همه", ...Array.from(new Set(articles.map((a) => a.category)))];
  const [active, setActive] = useState("همه");
  const list = active === "همه" ? articles : articles.filter((a) => a.category === active);
  const [featured, ...rest] = list;

  return (
    <div className="flex flex-col gap-10">
      <div data-lenis-prevent className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300",
              active === c ? "border-sage-700 bg-sage-700 text-white" : "border-sage-200 bg-white text-sage-800 hover:border-sage-400"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {featured && (
        <div key={active} className="animate-in fade-in slide-in-from-bottom-4 grid gap-6 duration-500 lg:grid-cols-3">
          <ArticleCard article={featured} size="lg" className="lg:col-span-2" />
          {rest.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}
