import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { ArticleCard } from "@/components/shared/article-card";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getArticles } from "@/lib/server/queries/articles";

export async function ArticlesSection() {
  const articles = await getArticles();
  if (articles.length === 0) return null;
  // Featured article first (if any), then the newest ones.
  const featured = articles.find((a) => a.featured) ?? articles[0];
  const rest = articles.filter((a) => a.id !== featured.id);
  return (
    <section id="articles" className="relative bg-sand-100/70 py-24 md:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="مقالات و بلاگ"
            title={
              <>
                خواندنی‌هایی برای <span className="text-sage-600">ذهن آرام</span>
              </>
            }
            description="مقالات تخصصی و کاربردی درباره‌ی سلامت روان، روابط و رشد فردی."
          />
          <Link href="/blog" className="group flex shrink-0 items-center gap-1.5 text-sm font-semibold text-sage-700">
            همه‌ی مقالات
            <ArrowUpLeft className="size-4 transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>

        <Reveal stagger={0.12} className="mt-14 grid gap-6 lg:grid-cols-3">
          <ArticleCard article={featured} size="lg" className="lg:col-span-1 lg:row-span-1" />
          {rest.slice(0, 2).map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
