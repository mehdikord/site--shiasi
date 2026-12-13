import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogGrid } from "@/components/blog/blog-grid";
import { PageHero } from "@/components/shared/page-hero";
import { getArticleCategories, getArticles } from "@/lib/server/queries/articles";

export const metadata: Metadata = {
  title: "مقالات",
  description: "مقالات تخصصی روانشناسی درباره‌ی اضطراب، روابط، خواب، ذهن‌آگاهی، فرزندپروری و رشد فردی.",
  alternates: { canonical: "/blog" },
};

async function Grid() {
  const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()]);
  return <BlogGrid articles={articles} categories={categories} />;
}

function GridSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={`h-[420px] animate-pulse rounded-[1.75rem] bg-white ring-1 ring-sage-100 ${i === 0 ? "lg:col-span-2" : ""}`} />
      ))}
    </div>
  );
}

export default function BlogPage() {
  return (
    <>
      <PageHero
        title="مقالات و خواندنی‌های روانشناسی"
        description="نوشته‌هایی علمی و ساده برای فهم بهتر ذهن، احساسات و روابط؛ از دل تجربه‌ی بالینی."
        image="/images/flowers-field.jpg"
        eyebrow="بلاگ"
        crumbs={[{ label: "مقالات" }]}
      />
      <section className="py-14 md:py-20">
        <div className="container-x">
          <Suspense fallback={<GridSkeleton />}>
            <Grid />
          </Suspense>
        </div>
      </section>
    </>
  );
}
