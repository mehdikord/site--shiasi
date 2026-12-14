import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/data/pagination";
import { pageOf, str, type SP } from "@/components/admin/data/query";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TestimonialsManager } from "@/components/admin/testimonials/testimonials-manager";
import { TourButton } from "@/components/admin/tour/tour-button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { toMediaItem } from "@/lib/server/media-service";
import { deleteTestimonialAction, saveTestimonialAction, toggleTestimonialAction } from "./actions";

export const metadata: Metadata = { title: "نظرات مراجعان" };

const PAGE_SIZE = 25;

export default function TestimonialsPage({ searchParams }: PageProps<"/admins/testimonials">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="testimonials-header"
        title="نظرات مراجعان"
        description="تجربه‌ی مراجعان و دانشجویان که در صفحه‌ی اصلی نمایش داده می‌شود."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "نظرات مراجعان" }]}
        actions={<TourButton tour="testimonials" />}
      />
      <Panel tour="testimonials-panel">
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
  const where = q ? { OR: [{ name: { contains: q } }, { role: { contains: q } }, { content: { contains: q } }] } : {};

  const [total, items] = await Promise.all([
    db.testimonial.count({ where }),
    db.testimonial.findMany({ where, orderBy: [{ sortOrder: "asc" }, { id: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, include: { avatar: true } }),
  ]);

  const rows = items.map((t) => {
    const a = t.avatar ? toMediaItem(t.avatar) : null;
    return {
      id: Number(t.id),
      name: t.name,
      role: t.role,
      avatar: a ? { id: a.id, url: a.url, kind: a.kind, fileName: a.fileName, extension: a.extension, alt: a.alt, size: a.size, width: a.width, height: a.height } : null,
      content: t.content,
      rating: t.rating,
      sortOrder: t.sortOrder,
      isActive: t.isActive,
      updatedAt: t.updatedAt.toISOString(),
    };
  });

  return (
    <>
      <TestimonialsManager rows={rows} searching={!!q} saveAction={saveTestimonialAction} toggleAction={toggleTestimonialAction} deleteAction={deleteTestimonialAction} />
      <Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/testimonials" params={{ q }} />
    </>
  );
}
