import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/data/pagination";
import { pageOf, str, type SP } from "@/components/admin/data/query";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TaxonomyManager } from "@/components/admin/taxonomy/taxonomy-manager";
import { TourButton } from "@/components/admin/tour/tour-button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { deleteCourseCategoryAction, saveCourseCategoryAction } from "./actions";

export const metadata: Metadata = { title: "دسته‌بندی دوره‌ها" };

const PAGE_SIZE = 25;

export default function CourseCategoriesPage({ searchParams }: PageProps<"/admins/course-categories">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="course-categories-header"
        title="دسته‌بندی دوره‌ها"
        description="دسته‌بندی‌ها برای فیلتر دوره‌ها در صفحه‌ی آموزش استفاده می‌شوند."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/courses", label: "دوره‌ها" }, { label: "دسته‌بندی‌ها" }]}
        actions={<TourButton tour="course-categories" />}
      />
      <Panel tour="course-categories-panel">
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
  const page = pageOf(sp);
  const where = q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }] } : {};

  const [total, items] = await Promise.all([
    db.courseCategory.count({ where }),
    db.courseCategory.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { courses: true } } },
    }),
  ]);

  const rows = items.map((c) => ({
    id: Number(c.id),
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    seoTitle: c.seoTitle,
    seoDescription: c.seoDescription,
    count: c._count.courses,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return (
    <>
        <TaxonomyManager
          rows={rows}
          searching={!!q}
          publicPrefix="/courses?category="
          icon="folder"
          features={{ description: true, sortOrder: true, active: true, seo: true }}
          labels={{
            singular: "دسته‌بندی",
            countUnit: "دوره",
            emptyTitle: "هنوز دسته‌بندی‌ای ثبت نشده",
            emptyDescription: "برای ساختاردهی دوره‌ها، اولین دسته‌بندی را بسازید.",
          }}
          saveAction={saveCourseCategoryAction}
          deleteAction={deleteCourseCategoryAction}
          footer={<Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/course-categories" params={{ q }} />}
        />
    </>
  );
}
