import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { oneOf, type SP } from "@/components/admin/data/query";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { RESUME_CONFIG, RESUME_KINDS, type ResumeKind, type ResumeRow } from "@/components/admin/resume/config";
import { ResumeManager } from "@/components/admin/resume/resume-manager";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { cn } from "@/lib/utils";
import { deleteResumeItemAction, saveResumeItemAction } from "./actions";

export const metadata: Metadata = { title: "رزومه و افتخارات" };

const order = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

async function loadRows(kind: ResumeKind): Promise<{ rows: ResumeRow[]; counts: Record<ResumeKind, number> }> {
  const [education, experience, credentials, honors, stats] = await Promise.all([
    db.education.count(),
    db.experience.count(),
    db.credential.count(),
    db.honor.count(),
    db.siteStat.count(),
  ]);
  const counts = { education, experience, credentials, honors, stats };

  let rows: ResumeRow[];
  switch (kind) {
    case "education":
      rows = (await db.education.findMany({ orderBy: order })).map((r) => ({ id: Number(r.id), values: { title: r.title, place: r.place, year: r.year, sortOrder: r.sortOrder } }));
      break;
    case "experience":
      rows = (await db.experience.findMany({ orderBy: order })).map((r) => ({ id: Number(r.id), values: { title: r.title, period: r.period, description: r.description, sortOrder: r.sortOrder } }));
      break;
    case "credentials":
      rows = (await db.credential.findMany({ orderBy: order })).map((r) => ({ id: Number(r.id), values: { title: r.title, detail: r.detail, icon: r.icon, sortOrder: r.sortOrder } }));
      break;
    case "honors":
      rows = (await db.honor.findMany({ orderBy: order })).map((r) => ({ id: Number(r.id), values: { title: r.title, year: r.year, sortOrder: r.sortOrder } }));
      break;
    case "stats":
      rows = (await db.siteStat.findMany({ orderBy: order })).map((r) => ({ id: Number(r.id), values: { label: r.label, value: r.value, suffix: r.suffix, sortOrder: r.sortOrder } }));
      break;
  }
  return { rows, counts };
}

export default function ResumePage({ searchParams }: PageProps<"/admins/resume">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="resume-header"
        title="رزومه و افتخارات"
        description="تحصیلات، سوابق، مجوزها، افتخارات و آمارهایی که در صفحه‌ی «درباره‌ی من» و صفحه‌ی اصلی نمایش داده می‌شوند."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "رزومه و افتخارات" }]}
        actions={<TourButton tour="resume" />}
      />
      <Suspense
        fallback={
          <>
            <Skeleton className="h-11 w-full max-w-2xl rounded-xl" />
            <Panel>
              <TableSkeleton toolbar={false} />
            </Panel>
          </>
        }
      >
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const kind = oneOf(await searchParams, "tab", RESUME_KINDS) ?? "education";
  const { rows, counts } = await loadRows(kind);

  return (
    <>
      <nav data-tour="resume-tabs" className="flex w-full gap-1 overflow-x-auto rounded-xl bg-sage-900/[0.04] p-1 [scrollbar-width:none] sm:w-fit" aria-label="بخش‌های رزومه">
        {RESUME_KINDS.map((k) => (
          <Link
            key={k}
            href={k === "education" ? "/admins/resume" : `/admins/resume?tab=${k}`}
            scroll={false}
            aria-current={k === kind ? "page" : undefined}
            className={cn(
              "flex h-9 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition",
              k === kind ? "bg-white text-sage-950 shadow-sm ring-1 ring-sage-900/[0.06]" : "text-sage-900/60 hover:text-sage-950"
            )}
          >
            {RESUME_CONFIG[k].tab}
            <span className="rounded-full bg-sage-900/[0.06] px-1.5 text-[11px] tabular-nums">{counts[k].toLocaleString("fa-IR")}</span>
          </Link>
        ))}
      </nav>
      <Panel tour="resume-panel">
        <ResumeManager key={kind} kind={kind} rows={rows} saveAction={saveResumeItemAction} deleteAction={deleteResumeItemAction} />
      </Panel>
    </>
  );
}
