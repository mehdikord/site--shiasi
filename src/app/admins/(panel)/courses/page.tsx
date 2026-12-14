import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GraduationCap, Plus, Search } from "lucide-react";
import { CoursesTable } from "@/components/admin/courses/courses-table";
import { FilterTabs } from "@/components/admin/data/filter-tabs";
import { Pagination } from "@/components/admin/data/pagination";
import { oneOf, pageOf, str, type SP } from "@/components/admin/data/query";
import { SearchInput } from "@/components/admin/data/search-input";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Button } from "@/components/ui/button";
import type { Prisma } from "@prisma/client";
import { mediaUrl } from "@/lib/media";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { deleteCourseAction, toggleCourseAction } from "./actions";

export const metadata: Metadata = { title: "دوره‌ها" };

const PAGE_SIZE = 15;

const isFuture = (d: Date | null) => !!d && d.getTime() > Date.now();
const STATUSES = ["all", "active", "draft", "featured"] as const;

export default function CoursesPage({ searchParams }: PageProps<"/admins/courses">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="courses-header"
        title="دوره‌ها"
        description="دوره‌های آموزشی، قیمت‌ها، سرفصل‌ها و ویدیوهای محافظت‌شده را مدیریت کنید."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "دوره‌ها" }]}
        actions={
          <>
            <TourButton tour="courses" />
            <Button asChild data-tour="courses-create" className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Link href="/admins/courses/new">
                <Plus className="size-4" /> دوره‌ی جدید
              </Link>
            </Button>
          </>
        }
      />
      <Panel tour="courses-panel">
        <Suspense fallback={<TableSkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </Panel>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = str(sp, "q");
  const status = oneOf(sp, "status", STATUSES) ?? "all";
  const categoryRaw = str(sp, "category");
  const categoryId = /^\d{1,18}$/.test(categoryRaw) ? BigInt(categoryRaw) : undefined;
  const page = pageOf(sp);

  const base: Prisma.CourseWhereInput = {
    ...(q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] } : {}),
    ...(categoryId ? { categoryId } : {}),
  };
  const statusWhere: Record<(typeof STATUSES)[number], Prisma.CourseWhereInput> = {
    all: {},
    active: { isActive: true },
    draft: { isActive: false },
    featured: { isFeatured: true },
  };
  const where = { ...base, ...statusWhere[status] };

  const [total, counts, items, categories] = await Promise.all([
    db.course.count({ where }),
    Promise.all(STATUSES.map((s) => db.course.count({ where: { ...base, ...statusWhere[s] } }))),
    db.course.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        salePrice: true,
        format: true,
        isActive: true,
        isFeatured: true,
        publishedAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        cover: { select: { path: true } },
        chapters: { select: { lessons: { select: { durationSeconds: true, videoId: true } } } },
      },
    }),
    db.courseCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
  ]);

  const rows = items.map((c) => {
    const lessons = c.chapters.flatMap((ch) => ch.lessons);
    return {
      id: Number(c.id),
      title: c.title,
      slug: c.slug,
      category: c.category.name,
      coverUrl: c.cover ? mediaUrl(c.cover.path) : null,
      price: c.price,
      salePrice: c.salePrice,
      format: c.format,
      lessons: lessons.length,
      videos: lessons.filter((l) => l.videoId).length,
      seconds: lessons.reduce((n, l) => n + l.durationSeconds, 0),
      isActive: c.isActive,
      isFeatured: c.isFeatured,
      publishedAt: c.publishedAt?.toISOString() ?? null,
      scheduled: isFuture(c.publishedAt),
      updatedAt: c.updatedAt.toISOString(),
    };
  });

  const params = { q, status: status === "all" ? undefined : status, category: categoryId ? categoryRaw : undefined };
  const labels: Record<(typeof STATUSES)[number], string> = { all: "همه", active: "منتشر شده", draft: "پیش‌نویس", featured: "ویژه" };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs tour="courses-status-filter" basePath="/admins/courses" param="status" value={status} params={params} options={STATUSES.map((s, i) => ({ value: s, label: labels[s], count: counts[i] }))} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {categories.length > 1 && (
            <FilterTabs
              tour="courses-category-filter"
              basePath="/admins/courses"
              param="category"
              value={categoryId ? categoryRaw : "all"}
              params={params}
              options={[{ value: "all", label: "همه‌ی دسته‌ها" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
            />
          )}
          <SearchInput tour="courses-search" placeholder="جست‌وجوی دوره..." />
        </div>
      </div>
      {rows.length === 0 ? (
        q || status !== "all" || categoryId ? (
          <EmptyState icon={Search} title="دوره‌ای با این مشخصات پیدا نشد" description="فیلترها یا عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="هنوز دوره‌ای ساخته نشده"
            description="اولین دوره را بسازید؛ سپس سرفصل‌ها و ویدیوهای آن را اضافه کنید."
            action={
              <Button asChild className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Link href="/admins/courses/new">
                  <Plus className="size-4" /> دوره‌ی جدید
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <CoursesTable rows={rows} toggleAction={toggleCourseAction} deleteAction={deleteCourseAction} />
      )}
      <Pagination tour="courses-pagination" page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/courses" params={params} />
    </>
  );
}
