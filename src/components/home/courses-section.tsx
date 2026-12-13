import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { CourseCard } from "@/components/shared/course-card";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { getCourseCategories, getFeaturedCourses } from "@/lib/server/queries/courses";

export async function CoursesSection() {
  const [popular, courseCategories] = await Promise.all([getFeaturedCourses(4), getCourseCategories()]);
  if (popular.length === 0) return null;

  return (
    <section id="courses" className="relative py-24 md:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="دوره‌های تخصصی"
            title={
              <>
                پرطرفدارترین <span className="text-sage-600">دوره‌های</span> آموزشی
              </>
            }
            description="دوره‌های تخصصی روانشناسی و روان‌درمانی، برای درمانگران حرفه‌ای و همه‌ی کسانی که می‌خواهند خود را عمیق‌تر بشناسند."
          />
          <Reveal className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
            {courseCategories.map((c) => (
              <Link
                key={c.slug}
                href={`/courses?category=${c.slug}`}
                className="rounded-full border border-sage-200 bg-white/70 px-4 py-2 text-sm text-sage-800 transition hover:border-sage-500 hover:bg-sage-50"
              >
                {c.label}
              </Link>
            ))}
          </Reveal>
        </div>

        <Reveal stagger={0.1} className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
        </Reveal>

        <div className="mt-12 flex justify-center">
          <Button asChild variant="outline" className="h-12 rounded-full border-sage-300 px-7 text-sage-800 hover:bg-sage-50">
            <Link href="/courses">
              مشاهده‌ی همه دوره‌ها
              <ArrowUpLeft className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
