import type { Metadata } from "next";
import { BlogGrid } from "@/components/blog/blog-grid";
import { PageHero } from "@/components/shared/page-hero";
import { articles } from "@/lib/data/articles";

export const metadata: Metadata = {
  title: "مقالات",
  description: "مقالات تخصصی روانشناسی درباره‌ی اضطراب، روابط، خواب، ذهن‌آگاهی، فرزندپروری و رشد فردی.",
};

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
          <BlogGrid articles={articles} />
        </div>
      </section>
    </>
  );
}
