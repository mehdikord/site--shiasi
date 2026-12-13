import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarChart3, BookOpen, Check, Clock, LayoutGrid, ListVideo, PlayCircle, Target } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { CourseCard } from "@/components/shared/course-card";
import { Reveal } from "@/components/shared/reveal";
import { PurchaseCard } from "@/components/courses/purchase-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toFa } from "@/lib/format";
import { getCourse, getCourses } from "@/lib/server/queries/courses";
import { getSettings } from "@/lib/server/settings";

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(decodeURIComponent(slug));
  if (!course) return { title: "دوره پیدا نشد", robots: { index: false } };
  const url = `/courses/${course.slug}`;
  return {
    title: course.seo.title,
    description: course.seo.description,
    keywords: course.seo.keywords ?? undefined,
    alternates: { canonical: course.seo.canonical ?? url },
    robots: course.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      url,
      title: course.seo.title,
      description: course.seo.description,
      images: course.seo.ogImage ? [course.seo.ogImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: course.seo.title,
      description: course.seo.description,
    },
  };
}

export default function CourseDetailPage(props: PageProps<"/courses/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CourseDetail params={props.params} />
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

async function CourseDetail({ params }: { params: PageProps<"/courses/[slug]">["params"] }) {
  const { slug } = await params;
  const [course, courses, settings] = await Promise.all([getCourse(decodeURIComponent(slug)), getCourses(), getSettings()]);
  if (!course) notFound();

  const related = courses.filter((c) => c.slug !== course.slug && c.category === course.category).slice(0, 3);
  const fill = courses.filter((c) => c.slug !== course.slug && !related.includes(c)).slice(0, 3 - related.length);

  const meta = [
    { icon: BarChart3, label: "سطح", value: course.level },
    {
      icon: Clock,
      label: "مدت",
      value: course.hours ? `${toFa(course.hours)} ساعت` : "—",
    },
    {
      icon: ListVideo,
      label: "جلسات",
      value: `${toFa(course.lessonsCount)} جلسه`,
    },
    { icon: LayoutGrid, label: "برگزاری", value: course.format },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.seo.description,
    image: course.image,
    provider: { "@type": "Person", name: course.instructor },
    offers: {
      "@type": "Offer",
      price: course.salePrice ?? course.price,
      priceCurrency: "IRR",
      availability: "https://schema.org/InStock",
      category: course.price === 0 ? "Free" : "Paid",
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: course.format === "حضوری" ? "onsite" : "online",
      instructor: { "@type": "Person", name: course.instructor },
    },
    inLanguage: "fa-IR",
    publisher: { "@type": "Organization", name: settings.general.siteName },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
        }}
      />
      <PageHero
        title={course.title}
        description={course.subtitle}
        image={course.image}
        eyebrow={course.categoryLabel}
        crumbs={[{ href: "/courses", label: "دوره‌ها" }, { label: course.title }]}
      />

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="flex min-w-0 flex-col gap-10">
            <Reveal stagger={0.08} className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {meta.map((m) => (
                <div key={m.label} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-sage-100">
                  <span className="grid size-10 place-items-center rounded-xl bg-sage-100 text-sage-700">
                    <m.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs text-sage-900/50">{m.label}</p>
                    <p className="text-sm font-bold text-sage-950">{m.value}</p>
                  </div>
                </div>
              ))}
            </Reveal>

            <Reveal className="flex flex-col gap-4">
              <h2 className="text-2xl font-black text-sage-950">درباره‌ی این دوره</h2>
              {/* Sanitized on save (allow-listed tags/attributes) — see lib/server/sanitize.ts */}
              <div className="rich-content" dangerouslySetInnerHTML={{ __html: course.descriptionHtml }} />
            </Reveal>

            {course.outcomes.length > 0 && (
              <Reveal className="rounded-[2rem] bg-sage-50 p-6 md:p-8">
                <h2 className="flex items-center gap-2 text-xl font-black text-sage-950">
                  <Target className="size-5 text-sage-600" />
                  در این دوره یاد می‌گیرید
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {course.outcomes.map((o, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-7 text-sage-900">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-sage-600 text-white">
                        <Check className="size-3" />
                      </span>
                      {o}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {course.syllabus.length > 0 && (
              <Reveal className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-2xl font-black text-sage-950">
                    <BookOpen className="size-6 text-sage-600" />
                    سرفصل‌های دوره
                  </h2>
                  <span className="text-sm text-sage-900/55">
                    {toFa(course.syllabus.length)} فصل · {toFa(course.syllabus.reduce((n, s) => n + s.lessons.length, 0))} درس
                  </span>
                </div>
                <Accordion type="multiple" defaultValue={["s0"]} className="flex flex-col gap-3">
                  {course.syllabus.map((sec, i) => (
                    <AccordionItem key={`${i}-${sec.title}`} value={`s${i}`} className="overflow-hidden rounded-2xl border-0 bg-white ring-1 ring-sage-100">
                      <AccordionTrigger className="px-5 py-4 hover:no-underline">
                        <span className="flex items-center gap-3 text-right">
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lavender-100 text-sm font-bold text-lavender-700">
                            {toFa(i + 1)}
                          </span>
                          <span className="text-base font-bold text-sage-950">{sec.title}</span>
                          <span className="text-xs font-normal text-sage-900/45">{toFa(sec.lessons.length)} درس</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="px-5 pb-4">
                        <ul className="flex flex-col divide-y divide-sage-100">
                          {sec.lessons.map((l, j) => (
                            <li key={`${j}-${l.title}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                              <span className="flex items-center gap-2.5 text-sage-900">
                                <PlayCircle className="size-4 text-sage-500" />
                                {l.title}
                              </span>
                              <span className="shrink-0 text-xs text-sage-900/50">{l.duration}</span>
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </Reveal>
            )}

            {course.audience.length > 0 && (
              <Reveal className="flex flex-col gap-4">
                <h2 className="text-xl font-black text-sage-950">این دوره مناسب چه کسانی است؟</h2>
                <div className="flex flex-wrap gap-2">
                  {course.audience.map((a, i) => (
                    <span key={i} className="rounded-full border border-sage-200 bg-white px-4 py-2 text-sm text-sage-800">
                      {a}
                    </span>
                  ))}
                </div>
              </Reveal>
            )}

            <Reveal className="flex flex-col items-center gap-6 rounded-[2rem] bg-white p-6 ring-1 ring-sage-100 sm:flex-row md:p-8">
              <div className="relative size-28 shrink-0 overflow-hidden rounded-[1.75rem]">
                <Image src="/images/doctor-2.jpg" alt={course.instructor} fill sizes="112px" className="object-cover object-top" />
              </div>
              <div className="flex flex-col gap-2 text-center sm:text-right">
                <span className="text-xs font-semibold text-sage-500">مدرس دوره</span>
                <h3 className="text-xl font-black text-sage-950">{course.instructor}</h3>
                <p className="text-sm leading-7 text-sage-900/65">{course.instructorBio}</p>
                <Link href="/about" className="text-sm font-semibold text-sage-700 hover:underline">
                  مشاهده‌ی رزومه‌ی کامل
                </Link>
              </div>
            </Reveal>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <PurchaseCard course={course} />
          </aside>
        </div>
      </section>

      <section className="bg-sand-100/70 py-16 md:py-24">
        <div className="container-x">
          <h2 className="text-2xl font-black text-sage-950 md:text-3xl">دوره‌های مرتبط</h2>
          <Reveal stagger={0.1} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...related, ...fill].map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
