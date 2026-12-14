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
import { deleteTagAction, saveTagAction } from "./actions";

export const metadata: Metadata = { title: "برچسب‌ها" };

const PAGE_SIZE = 30;

export default function TagsPage({ searchParams }: PageProps<"/admins/tags">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="tags-header"
        title="برچسب‌ها"
        description="برچسب‌ها مقالات مرتبط را به هم وصل می‌کنند. هنگام نوشتن مقاله هم می‌توانید برچسب جدید بسازید."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/articles", label: "مقالات" }, { label: "برچسب‌ها" }]}
        actions={<TourButton tour="tags" />}
      />
      <Panel tour="tags-panel">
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
    db.tag.count({ where }),
    db.tag.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { articles: true } } },
    }),
  ]);

  const rows = items.map((t) => ({
    id: Number(t.id),
    name: t.name,
    slug: t.slug,
    description: null,
    sortOrder: 0,
    isActive: true,
    seoTitle: null,
    seoDescription: null,
    count: t._count.articles,
    updatedAt: t.updatedAt.toISOString(),
  }));

  return (
    <>
        <TaxonomyManager
          rows={rows}
          searching={!!q}
          publicPrefix="/blog?tag="
          icon="tags"
          features={{}}
          labels={{
            singular: "برچسب",
            countUnit: "مقاله",
            emptyTitle: "هنوز برچسبی ثبت نشده",
            emptyDescription: "برچسب‌ها را اینجا یا هنگام نوشتن مقاله بسازید.",
          }}
          saveAction={saveTagAction}
          deleteAction={deleteTagAction}
          footer={<Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/tags" params={{ q }} />}
        />
    </>
  );
}
