import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Newspaper, Plus, Search } from "lucide-react";
import { ArticlesTable } from "@/components/admin/articles/articles-table";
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
import { deleteArticleAction, setArticleStatusAction, toggleArticleFeaturedAction } from "./actions";

export const metadata: Metadata = { title: "مقالات" };

const PAGE_SIZE = 15;

const isFuture = (d: Date | null) => !!d && d.getTime() > Date.now();
const STATUSES = ["all", "published", "draft", "featured"] as const;

export default function ArticlesPage({ searchParams }: PageProps<"/admins/articles">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="articles-header"
        title="مقالات"
        description="مقالات بلاگ را بنویسید، زمان‌بندی کنید و منتشر کنید."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "مقالات" }]}
        actions={
          <>
            <TourButton tour="articles" />
            <Button asChild data-tour="articles-create" className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Link href="/admins/articles/new">
                <Plus className="size-4" /> مقاله‌ی جدید
              </Link>
            </Button>
          </>
        }
      />
      <Panel tour="articles-panel">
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

  const base: Prisma.ArticleWhereInput = {
    ...(q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }, { tags: { some: { tag: { name: { contains: q } } } } }] } : {}),
    ...(categoryId ? { categoryId } : {}),
  };
  const statusWhere: Record<(typeof STATUSES)[number], Prisma.ArticleWhereInput> = {
    all: {},
    published: { status: "published" },
    draft: { status: "draft" },
    featured: { isFeatured: true },
  };
  const where = { ...base, ...statusWhere[status] };

  const [total, counts, items, categories] = await Promise.all([
    db.article.count({ where }),
    Promise.all(STATUSES.map((s) => db.article.count({ where: { ...base, ...statusWhere[s] } }))),
    db.article.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        slug: true,
        authorName: true,
        readingMinutes: true,
        status: true,
        isFeatured: true,
        publishedAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        cover: { select: { path: true } },
        tags: { select: { tag: { select: { name: true } } } },
      },
    }),
    db.articleCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
  ]);

  const rows = items.map((a) => ({
    id: Number(a.id),
    title: a.title,
    slug: a.slug,
    category: a.category.name,
    coverUrl: a.cover ? mediaUrl(a.cover.path) : null,
    authorName: a.authorName,
    readingMinutes: a.readingMinutes,
    tags: a.tags.map((t) => t.tag.name),
    status: a.status,
    scheduled: isFuture(a.publishedAt),
    isFeatured: a.isFeatured,
    publishedAt: a.publishedAt?.toISOString() ?? null,
    updatedAt: a.updatedAt.toISOString(),
  }));

  const params = { q, status: status === "all" ? undefined : status, category: categoryId ? categoryRaw : undefined };
  const labels: Record<(typeof STATUSES)[number], string> = { all: "همه", published: "منتشر شده", draft: "پیش‌نویس", featured: "ویژه" };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs tour="articles-status-filter" basePath="/admins/articles" param="status" value={status} params={params} options={STATUSES.map((s, i) => ({ value: s, label: labels[s], count: counts[i] }))} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {categories.length > 1 && (
            <FilterTabs
              tour="articles-category-filter"
              basePath="/admins/articles"
              param="category"
              value={categoryId ? categoryRaw : "all"}
              params={params}
              options={[{ value: "all", label: "همه‌ی دسته‌ها" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
            />
          )}
          <SearchInput tour="articles-search" placeholder="جست‌وجوی عنوان یا برچسب..." />
        </div>
      </div>
      {rows.length === 0 ? (
        q || status !== "all" || categoryId ? (
          <EmptyState icon={Search} title="مقاله‌ای پیدا نشد" description="فیلترها یا عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <EmptyState
            icon={Newspaper}
            title="هنوز مقاله‌ای ننوشته‌اید"
            description="اولین مقاله‌ی بلاگ را بنویسید."
            action={
              <Button asChild className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Link href="/admins/articles/new">
                  <Plus className="size-4" /> مقاله‌ی جدید
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <ArticlesTable rows={rows} statusAction={setArticleStatusAction} featuredAction={toggleArticleFeaturedAction} deleteAction={deleteArticleAction} />
      )}
      <Pagination tour="articles-pagination" page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/articles" params={params} />
    </>
  );
}
