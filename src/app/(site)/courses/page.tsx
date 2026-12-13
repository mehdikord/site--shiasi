import { Suspense } from "react";
import type { Metadata } from "next";
import { Award, Infinity as InfinityIcon, MonitorPlay } from "lucide-react";
import { CoursesExplorer } from "@/components/courses/courses-explorer";
import { PageHero } from "@/components/shared/page-hero";
import { getCourseCategories, getCourses } from "@/lib/server/queries/courses";

export const metadata: Metadata = {
  title: "دوره‌های تخصصی",
  description: "دوره‌های تخصصی روانشناسی و روان‌درمانی دکتر یاسمن شیاسی؛ CBT، طرحواره‌درمانی، ACT، زوج‌درمانی و ...",
};

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-[440px] animate-pulse rounded-[1.75rem] bg-white ring-1 ring-sage-100" />
      ))}
    </div>
  );
}

async function Explorer() {
  const [courses, categories] = await Promise.all([getCourses(), getCourseCategories()]);
  return <CoursesExplorer courses={courses} categories={categories} />;
}

export default function CoursesPage() {
  return (
    <>
      <PageHero
        title="دوره‌های تخصصی روانشناسی و روان‌درمانی"
        description="آموزش‌هایی عمیق، علمی و کاربردی؛ برای درمانگرانی که می‌خواهند حرفه‌ای‌تر شوند و همه‌ی کسانی که به خودشناسی علاقه دارند."
        image="/images/course-library.jpg"
        eyebrow="آکادمی drshiasi"
        crumbs={[{ label: "دوره‌ها" }]}
      >
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { icon: MonitorPlay, t: "ویدیویی و آنلاین زنده" },
            { icon: Award, t: "گواهی پایان دوره" },
            { icon: InfinityIcon, t: "دسترسی دائمی" },
          ].map((x) => (
            <span key={x.t} className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur">
              <x.icon className="size-3.5" />
              {x.t}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="py-14 md:py-20">
        <div className="container-x">
          <Suspense fallback={<GridSkeleton />}>
            <Explorer />
          </Suspense>
        </div>
      </section>
    </>
  );
}
