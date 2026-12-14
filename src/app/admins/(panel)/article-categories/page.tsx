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
import { deleteArticleCategoryAction, saveArticleCategoryAction } from "./actions";

export const metadata: Metadata = { title: "دسته‌بندی مقالات" };

const PAGE_SIZE = 25;

export default function ArticleCategoriesPage({ searchParams }: PageProps<"/admins/article-categories">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="article-categories-header"
        title="دسته‌بندی مقالات"
        description="موضوعات اصلی بلاگ؛ هر مقاله در یک دسته‌بندی قرار می‌گیرد."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/articles", label: "مقالات" }, { label: "دسته‌بندی‌ها" }]}
        actions={<TourButton tour="article-categories" />}
      />
      <Panel tour="article-categories-panel">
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
    db.articleCategory.count({ where }),
    db.articleCategory.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { articles: true } } },
    }),
  ]);

  const rows = items.map((c) => ({
    id: Number(c.id),
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: true,
    seoTitle: c.seoTitle,
    seoDescription: c.seoDescription,
    count: c._count.articles,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return (
    <>
        <TaxonomyManager
          rows={rows}
          searching={!!q}
          publicPrefix="/blog?category="
          icon="shapes"
          features={{ description: true, sortOrder: true, seo: true }}
          labels={{
            singular: "دسته‌بندی",
            countUnit: "مقاله",
            emptyTitle: "هنوز دسته‌بندی‌ای ثبت نشده",
            emptyDescription: "پیش از نوشتن مقاله، دسته‌بندی‌های بلاگ را بسازید.",
          }}
          saveAction={saveArticleCategoryAction}
          deleteAction={deleteArticleCategoryAction}
          footer={<Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/article-categories" params={{ q }} />}
        />
    </>
  );
}
