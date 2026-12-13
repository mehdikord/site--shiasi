import { Suspense } from "react";
import { SidebarBrand, SidebarFooter, SidebarNav } from "@/components/admin/sidebar";
import { MobileNav } from "@/components/admin/mobile-nav";
import { UserMenu } from "@/components/admin/user-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdmin, requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";

async function getBadges() {
  const admin = await getAdmin();
  if (!admin) return {};
  const [consultations, bookings] = await Promise.all([
    db.consultationRequest.count({ where: { status: "pending" } }),
    db.booking.count({ where: { status: "pending" } }),
  ]);
  return { consultations, bookings };
}

async function DesktopNav() {
  return <SidebarNav badges={await getBadges()} />;
}

async function MobileNavWithBadges() {
  return <MobileNav badges={await getBadges()} />;
}

async function TopUser() {
  const admin = await requireAdmin();
  return <UserMenu name={admin.name} phone={admin.phone} />;
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

function ContentSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-56 rounded-xl" />
      <Skeleton className="h-[420px] w-full rounded-2xl" />
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admins">) {
  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-[264px] shrink-0 flex-col gap-7 overflow-y-auto bg-sage-950 px-4 py-6 lg:flex">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(60%_60%_at_70%_0%,oklch(0.55_0.06_170/0.35),transparent)]" />
        <div className="relative">
          <SidebarBrand />
        </div>
        <div className="relative flex-1">
          <Suspense fallback={<SidebarNav />}>
            <DesktopNav />
          </Suspense>
        </div>
        <div className="relative">
          <SidebarFooter />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-sage-900/[0.06] bg-[oklch(0.982_0.006_85)]/85 px-4 backdrop-blur-md md:px-8">
          <Suspense fallback={<MobileNav />}>
            <MobileNavWithBadges />
          </Suspense>
          <div className="flex-1" />
          <Suspense fallback={<Skeleton className="h-10 w-40 rounded-xl" />}>
            <TopUser />
          </Suspense>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-8 md:py-8">
          <Suspense fallback={<ContentSkeleton />}>
            <Gate>{children}</Gate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
