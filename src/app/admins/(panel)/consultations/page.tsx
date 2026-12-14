import type { Metadata } from "next";
import { Suspense } from "react";
import { PhoneIncoming, Search } from "lucide-react";
import { ConsultationsInbox } from "@/components/admin/consultations/consultations-inbox";
import { FilterTabs } from "@/components/admin/data/filter-tabs";
import { Pagination } from "@/components/admin/data/pagination";
import { oneOf, pageOf, str, type SP } from "@/components/admin/data/query";
import { SearchInput } from "@/components/admin/data/search-input";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader, Panel } from "@/components/admin/page-header";
import type { Prisma } from "@prisma/client";
import { formatRelative } from "@/lib/jalali";
import { consultationStatusMeta } from "@/lib/labels";
import { toLatinDigits } from "@/lib/phone";
import { TourButton } from "@/components/admin/tour/tour-button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { deleteConsultationAction, setConsultationStatusAction, updateConsultationAction } from "./actions";

export const metadata: Metadata = { title: "درخواست‌های مشاوره" };

const PAGE_SIZE = 20;
const STATUSES = ["all", "pending", "contacted", "closed"] as const;

export default function ConsultationsPage({ searchParams }: PageProps<"/admins/consultations">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="consultations-header"
        title="درخواست‌های مشاوره"
        description="درخواست‌های تماس ثبت‌شده از فرم‌های سایت. پس از تماس با مراجع، وضعیت را به‌روز کنید تا هیچ درخواستی بی‌پاسخ نماند."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "درخواست‌های مشاوره" }]}
        actions={<TourButton tour="consultations" />}
      />
      <Panel tour="consultations-panel">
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
  const page = pageOf(sp);

  const qDigits = toLatinDigits(q).replace(/\D/g, "");
  const base: Prisma.ConsultationRequestWhereInput = q
    ? { OR: [{ name: { contains: q } }, ...(qDigits.length >= 3 ? [{ phone: { contains: qDigits } }] : [])] }
    : {};
  const where: Prisma.ConsultationRequestWhereInput = { ...base, ...(status !== "all" ? { status } : {}) };

  const [total, grouped, items] = await Promise.all([
    db.consultationRequest.count({ where }),
    db.consultationRequest.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
    db.consultationRequest.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { service: { select: { title: true } } },
    }),
  ]);

  const countOf = (s: string) => grouped.find((g) => g.status === s)?._count._all ?? 0;
  const allCount = grouped.reduce((n, g) => n + g._count._all, 0);
  const rows = items.map((c) => ({
    id: Number(c.id),
    name: c.name,
    phone: c.phone,
    service: c.service?.title ?? null,
    status: c.status,
    adminNote: c.adminNote,
    ipAddress: c.ipAddress,
    userAgent: c.userAgent,
    createdAt: c.createdAt.toISOString(),
    relative: formatRelative(c.createdAt),
  }));
  const params = { q, status: status === "all" ? undefined : status };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          tour="consultations-status-filter"
          basePath="/admins/consultations"
          param="status"
          value={status}
          params={params}
          options={STATUSES.map((s) => ({ value: s, label: s === "all" ? "همه" : consultationStatusMeta[s].label, count: s === "all" ? allCount : countOf(s) }))}
        />
        <SearchInput tour="consultations-search" placeholder="جست‌وجوی نام یا شماره..." />
      </div>
      {rows.length === 0 ? (
        q || status !== "all" ? (
          <EmptyState icon={Search} title="درخواستی پیدا نشد" description="فیلتر یا عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <EmptyState icon={PhoneIncoming} title="هنوز درخواستی ثبت نشده" description="درخواست‌های مشاوره‌ای که مراجعان از سایت ثبت می‌کنند اینجا نمایش داده می‌شوند." />
        )
      ) : (
        <ConsultationsInbox rows={rows} updateAction={updateConsultationAction} statusAction={setConsultationStatusAction} deleteAction={deleteConsultationAction} />
      )}
      <Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} basePath="/admins/consultations" params={params} />
    </>
  );
}
