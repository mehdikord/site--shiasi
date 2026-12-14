import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminsManager } from "@/components/admin/admins/admins-manager";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { deleteAdminAction, revokeSessionsAction, saveAdminAction, unlockAdminAction } from "./actions";

export const metadata: Metadata = { title: "مدیران" };

export default function AdminsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="admins-header"
        title="مدیران"
        description="افرادی که به پنل مدیریت دسترسی دارند. پس از ۵ تلاش ناموفق، ورود به حساب به مدت ۱۵ دقیقه قفل می‌شود."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "مدیران" }]}
        actions={<TourButton tour="admins" />}
      />
      <Panel tour="admins-panel">
        <Suspense fallback={<TableSkeleton rows={3} />}>
          <Content />
        </Suspense>
      </Panel>
    </div>
  );
}

async function Content() {
  const me = await requireAdmin();
  const now = new Date();
  const admins = await db.admin.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      phone: true,
      isActive: true,
      lockedUntil: true,
      lastLoginAt: true,
      lastLoginIp: true,
      createdAt: true,
      _count: { select: { sessions: { where: { expiresAt: { gt: now } } } } },
    },
  });
  const rows = admins.map((a) => ({
    id: Number(a.id),
    name: a.name,
    phone: a.phone,
    isActive: a.isActive,
    isSelf: Number(a.id) === me.id,
    lockedUntil: a.lockedUntil && a.lockedUntil > now ? a.lockedUntil.toISOString() : null,
    lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
    lastLoginIp: a.lastLoginIp,
    sessions: a._count.sessions,
    createdAt: a.createdAt.toISOString(),
  }));
  return <AdminsManager rows={rows} saveAction={saveAdminAction} deleteAction={deleteAdminAction} unlockAction={unlockAdminAction} revokeAction={revokeSessionsAction} />;
}
