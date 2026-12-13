import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, PhoneCall } from "lucide-react";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ShareButtons } from "@/components/blog/share-buttons";
import { ArticleCard } from "@/components/shared/article-card";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { getArticle, getArticles } from "@/lib/server/queries/articles";
import { getFeaturedCourses } from "@/lib/server/queries/courses";
import { getSettings } from "@/lib/server/settings";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(decodeURIComponent(slug));
  if (!article) return { title: "مقاله پیدا نشد", robots: { index: false } };
  const url = `/blog/${article.slug}`;
  return {
    title: article.seo.title,
    description: article.seo.description,
    keywords: article.seo.keywords ?? article.tags.map((t) => t.name).join("، ") ?? undefined,
    alternates: { canonical: article.seo.canonical ?? url },
    robots: article.seo.noindex ? { index: false, follow: true } : undefined,
    authors: [{ name: article.author }],
    openGraph: {
      type: "article",
      url,
      title: article.seo.title,
      description: article.seo.description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      tags: article.tags.map((t) => t.name),
      images: article.seo.ogImage ? [article.seo.ogImage] : undefined,
    },
    twitter: { card: "summary_large_image", title: article.seo.title, description: article.seo.description },
  };
}

export default function ArticlePage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ArticleDetail params={props.params} />
    </Suspense>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-x pt-24 md:pt-28">
      <div className="h-[380px] animate-pulse rounded-[2.5rem] bg-sage-100 md:h-[460px]" />
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-6 animate-pulse rounded-full bg-sage-100" style={{ width: `${90 - i * 9}%` }} />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-[2rem] bg-sage-100" />
      </div>
    </div>
  );
}

async function ArticleDetail({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const [article, articles, [promo], settings] = await Promise.all([getArticle(decodeURIComponent(slug)), getArticles(), getFeaturedCourses(1), getSettings()]);
  if (!article) notFound();

  const others = articles.filter((a) => a.slug !== article.slug);
  const related = [...others.filter((a) => a.categorySlug === article.categorySlug), ...others.filter((a) => a.categorySlug !== article.categorySlug)].slice(
    0,
    3,
  );
  const toc = article.toc.filter((t) => t.level === 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.seo.description,
    image: article.image,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: settings.general.siteName },
    keywords: article.tags.map((t) => t.name).join(", "),
    inLanguage: "fa-IR",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingProgress targetId="article-body" />
      <PageHero
        title={article.title}
        description={article.excerpt}
        image={article.image}
        eyebrow={article.category}
        crumbs={[
          { href: "/blog", label: "مقالات" },
          { href: `/blog?category=${encodeURIComponent(article.categorySlug)}`, label: article.category },
        ]}
      />

      <section className="py-12 md:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_300px]">
          <article id="article-body" className="min-w-0">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-sage-100 pb-6">
              <div className="flex items-center gap-3">
                <div className="relative size-12 overflow-hidden rounded-full ring-2 ring-sage-100">
                  <Image src="/images/doctor-2.jpg" alt={article.author} fill sizes="48px" className="object-cover object-top" />
                </div>
                <div>
                  <p className="text-sm font-bold text-sage-950">{article.author}</p>
                  <p className="flex items-center gap-3 text-xs text-sage-900/55">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3.5" />
                      {article.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" />
                      {article.readTime} مطالعه
                    </span>
                  </p>
                </div>
              </div>
              <ShareButtons title={article.title} />
            </div>

            {/* Sanitized on save (allow-listed tags/attributes) — see lib/server/sanitize.ts */}
            <div className="rich-content max-w-3xl" dangerouslySetInnerHTML={{ __html: article.html }} />

            {article.tags.length > 0 && (
              <div className="mt-10 flex max-w-3xl flex-wrap items-center gap-2">
                {article.tags.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/blog?tag=${encodeURIComponent(t.slug)}`}
                    className="rounded-full bg-lavender-100/70 px-3 py-1.5 text-xs font-medium text-lavender-700 transition hover:bg-lavender-100"
                  >
                    #{t.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-12 max-w-3xl rounded-[2rem] bg-gradient-to-br from-sage-100 via-sand-100 to-lavender-100 p-7 md:p-9">
              <h3 className="text-xl font-black text-sage-950">نیاز به گفت‌وگو دارید؟</h3>
              <p className="mt-2 leading-8 text-sage-900/70">
                اگر این موضوع درباره‌ی شما یا عزیزانتان صدق می‌کند، یک تماس کوتاه و رایگان می‌تواند اولین قدم باشد.
              </p>
              <Button asChild className="mt-5 h-12 rounded-full bg-sage-700 px-6 hover:bg-sage-800">
                <Link href="/contact#free-consultation">
                  <PhoneCall className="size-4" />
                  درخواست مشاوره‌ی رایگان
                </Link>
              </Button>
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-5">
              {toc.length > 0 && (
                <div className="rounded-[1.75rem] bg-white p-6 ring-1 ring-sage-100">
                  <h3 className="text-sm font-bold text-sage-950">در این مقاله</h3>
                  <ol className="mt-4 flex flex-col gap-3 text-sm text-sage-900/65">
                    {toc.map((t, i) => (
                      <li key={t.id} className="flex gap-2">
                        <span className="text-sage-400">{(i + 1).toLocaleString("fa-IR")}.</span>
                        <a href={`#${t.id}`} className="transition hover:text-sage-900">
                          {t.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {promo && (
                <div className="relative isolate overflow-hidden rounded-[1.75rem] p-6 text-white">
                  <Image src={promo.image} alt="" fill sizes="300px" className="-z-10 object-cover" />
                  <div className="absolute inset-0 -z-10 bg-sage-950/70" />
                  <p className="text-lg leading-8 font-bold">{promo.title}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-white/75">{promo.subtitle}</p>
                  <Link href={`/courses/${encodeURIComponent(promo.slug)}`} className="mt-4 inline-block text-sm font-semibold text-sage-200 hover:underline">
                    مشاهده‌ی دوره ←
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-sand-100/70 py-16 md:py-24">
          <div className="container-x">
            <h2 className="text-2xl font-black text-sage-950 md:text-3xl">مقالات مرتبط</h2>
            <Reveal stagger={0.1} className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
