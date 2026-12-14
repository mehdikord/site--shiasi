import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseForm } from "@/components/admin/courses/course-form";
import { PageHeader } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { saveCourseAction } from "../actions";
import { emptyCourse, loadCategories } from "../data";

export const metadata: Metadata = { title: "دوره‌ی جدید" };

export default function NewCoursePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="courses-header"
        title="دوره‌ی جدید"
        description="ابتدا اطلاعات دوره را ذخیره کنید؛ سپس در مرحله‌ی بعد فصل‌ها، جلسه‌ها و ویدیوها را اضافه می‌کنید."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/courses", label: "دوره‌ها" }, { label: "دوره‌ی جدید" }]}
        actions={<TourButton tour="courses" />}
      />
      <Suspense fallback={<FormSkeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  await requireAdmin();
  const categories = await loadCategories();
  return <CourseForm initial={emptyCourse()} categories={categories} saveAction={saveCourseAction} />;
}

function FormSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Skeleton className="h-[640px] rounded-2xl" />
      <Skeleton className="h-[420px] rounded-2xl" />
    </div>
  );
}
