import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExternalLink, FileText, ListVideo } from "lucide-react";
import { CourseForm } from "@/components/admin/courses/course-form";
import { CurriculumBuilder } from "@/components/admin/courses/curriculum-builder";
import type { SP } from "@/components/admin/data/query";
import { str } from "@/components/admin/data/query";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { cn } from "@/lib/utils";
import { saveCourseAction } from "../actions";
import { loadCategories, loadCourse, loadCurriculum } from "../data";
import {
  deleteChapterAction,
  deleteLessonAction,
  removeLessonVideoAction,
  reorderCurriculumAction,
  saveChapterAction,
  saveLessonAction,
} from "./curriculum-actions";

export const metadata: Metadata = { title: "ویرایش دوره" };

function parseCourseId(raw: string) {
  return /^\d{1,18}$/.test(raw) && raw !== "0" ? BigInt(raw) : null;
}

export default function EditCoursePage({ params, searchParams }: PageProps<"/admins/courses/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense
        fallback={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 w-40 rounded-full" />
            <Skeleton className="h-8 w-72 rounded-xl" />
            <Skeleton className="mt-2 h-11 w-80 rounded-xl" />
          </div>
        }
      >
        <Header params={params} searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-[640px] rounded-2xl" />}>
        <Content params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Header({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  await requireAdmin();
  const id = parseCourseId((await params).id);
  if (!id) notFound();
  const tab = str(await searchParams, "tab") === "curriculum" ? "curriculum" : "info";
  const course = await db.course.findUnique({
    where: { id },
    select: { title: true, slug: true, isActive: true, _count: { select: { chapters: true } } },
  });
  if (!course) notFound();
  const lessons = await db.courseLesson.count({ where: { chapter: { courseId: id } } });

  const tabs = [
    { key: "info", label: "اطلاعات دوره", icon: FileText, href: `/admins/courses/${id}` },
    { key: "curriculum", label: "سرفصل‌ها و ویدیوها", icon: ListVideo, href: `/admins/courses/${id}?tab=curriculum`, count: lessons },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={course.title}
        crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/courses", label: "دوره‌ها" }, { label: "ویرایش" }]}
        actions={
          <>
            <StatusBadge tone={course.isActive ? "green" : "gray"}>{course.isActive ? "منتشر شده" : "پیش‌نویس"}</StatusBadge>
            {course.isActive && (
              <a
                href={`/courses/${encodeURIComponent(course.slug)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-sage-700 ring-1 ring-sage-900/10 transition hover:bg-white"
              >
                <ExternalLink className="size-4" /> مشاهده در سایت
              </a>
            )}
          </>
        }
      />
      <nav className="flex w-fit gap-1 rounded-xl bg-sage-900/[0.04] p-1" aria-label="بخش‌های دوره">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            scroll={false}
            aria-current={tab === t.key ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium transition",
              tab === t.key ? "bg-white text-sage-950 shadow-sm ring-1 ring-sage-900/[0.06]" : "text-sage-900/60 hover:text-sage-950"
            )}
          >
            <t.icon className="size-4" />
            {t.label}
            {t.count !== undefined && <span className="rounded-full bg-sage-900/[0.06] px-1.5 text-[11px] tabular-nums">{t.count.toLocaleString("fa-IR")}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}

async function Content({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  await requireAdmin();
  const id = parseCourseId((await params).id);
  if (!id) notFound();
  const tab = str(await searchParams, "tab") === "curriculum" ? "curriculum" : "info";

  if (tab === "curriculum") {
    if (!(await db.course.findUnique({ where: { id }, select: { id: true } }))) notFound();
    const chapters = await loadCurriculum(id);
    return (
      <CurriculumBuilder
        courseId={Number(id)}
        chapters={chapters}
        actions={{
          saveChapter: saveChapterAction,
          deleteChapter: deleteChapterAction,
          saveLesson: saveLessonAction,
          deleteLesson: deleteLessonAction,
          removeLessonVideo: removeLessonVideoAction,
          reorder: reorderCurriculumAction,
        }}
      />
    );
  }

  const [course, categories] = await Promise.all([loadCourse(id), loadCategories()]);
  if (!course) notFound();
  return <CourseForm key={course.id} initial={course} categories={categories} saveAction={saveCourseAction} />;
}
