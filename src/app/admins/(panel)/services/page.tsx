import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HeartHandshake, Plus, Search } from "lucide-react";
import { FilterTabs } from "@/components/admin/data/filter-tabs";
import { oneOf, str, type SP } from "@/components/admin/data/query";
import { SearchInput } from "@/components/admin/data/search-input";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { ServicesTable } from "@/components/admin/services/services-table";
import { Button } from "@/components/ui/button";
import type { Prisma } from "@prisma/client";
import { toFa } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { deleteServiceAction, toggleServiceAction } from "./actions";

export const metadata: Metadata = { title: "خدمات" };

const STATUSES = ["all", "active", "inactive"] as const;

export default function ServicesPage({ searchParams }: PageProps<"/admins/services">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="services-header"
        title="خدمات"
        description="خدمات مشاوره و درمانی که در صفحه‌ی اصلی و صفحه‌ی خدمات نمایش داده می‌شوند."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "خدمات" }]}
        actions={
          <>
            <TourButton tour="services" />
            <Button asChild data-tour="services-create" className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Link href="/admins/services/new">
                <Plus className="size-4" /> خدمت جدید
              </Link>
            </Button>
          </>
        }
      />
      <Panel tour="services-panel">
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

  const base: Prisma.ServiceWhereInput = q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] } : {};
  const statusWhere: Record<(typeof STATUSES)[number], Prisma.ServiceWhereInput> = { all: {}, active: { isActive: true }, inactive: { isActive: false } };

  const [counts, items] = await Promise.all([
    Promise.all(STATUSES.map((s) => db.service.count({ where: { ...base, ...statusWhere[s] } }))),
    db.service.findMany({
      where: { ...base, ...statusWhere[status] },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 200,
      select: { id: true, title: true, slug: true, icon: true, inPerson: true, online: true, sortOrder: true, isActive: true, updatedAt: true, image: { select: { path: true } } },
    }),
  ]);

  const rows = items.map((s) => ({
    id: Number(s.id),
    title: s.title,
    slug: s.slug,
    imageUrl: s.image ? mediaUrl(s.image.path) : null,
    icon: s.icon,
    inPerson: s.inPerson,
    online: s.online,
    sortOrder: s.sortOrder,
    isActive: s.isActive,
    updatedAt: s.updatedAt.toISOString(),
  }));
  const labels = { all: "همه", active: "فعال", inactive: "غیرفعال" };
  const params = { q, status: status === "all" ? undefined : status };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs tour="services-status-filter" basePath="/admins/services" param="status" value={status} params={params} options={STATUSES.map((s, i) => ({ value: s, label: labels[s], count: counts[i] }))} />
        <SearchInput tour="services-search" placeholder="جست‌وجوی خدمت..." />
      </div>
      {rows.length === 0 ? (
        q || status !== "all" ? (
          <EmptyState icon={Search} title="خدمتی پیدا نشد" description="فیلتر یا عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <EmptyState
            icon={HeartHandshake}
            title="هنوز خدمتی ثبت نشده"
            description="خدماتی را که ارائه می‌دهید اضافه کنید تا در سایت نمایش داده شوند."
            action={
              <Button asChild className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Link href="/admins/services/new">
                  <Plus className="size-4" /> خدمت جدید
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <>
          <ServicesTable rows={rows} toggleAction={toggleServiceAction} deleteAction={deleteServiceAction} />
          <p className="border-t border-sage-900/[0.06] px-5 py-4 text-xs text-sage-900/50">{toFa(rows.length)} مورد</p>
        </>
      )}
    </>
  );
}
