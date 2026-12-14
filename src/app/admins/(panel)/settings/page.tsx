import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarCog, Download, Globe2, Phone, Search, Share2, UserRound, type LucideIcon } from "lucide-react";
import { oneOf, type SP } from "@/components/admin/data/query";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings/settings-form";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { readSettingsUncached } from "@/lib/server/settings";
import type { SettingsGroup } from "@/lib/settings-schema";
import { cn } from "@/lib/utils";
import { saveSettingsAction } from "./actions";

export const metadata: Metadata = { title: "تنظیمات سایت" };

const TABS: { key: SettingsGroup; label: string; description: string; icon: LucideIcon }[] = [
  { key: "general", label: "عمومی", description: "نام، شعار و معرفی سایت", icon: Globe2 },
  { key: "contact", label: "اطلاعات تماس", description: "تلفن، آدرس و ساعات کاری", icon: Phone },
  { key: "socials", label: "شبکه‌های اجتماعی", description: "لینک صفحات اجتماعی", icon: Share2 },
  { key: "about", label: "درباره‌ی من", description: "زندگی‌نامه و رویکردها", icon: UserRound },
  { key: "seo", label: "سئو", description: "قالب عنوان و کلمات کلیدی", icon: Search },
  { key: "downloads", label: "دانلود دوره‌ها", description: "اعتبار و امنیت لینک‌ها", icon: Download },
  { key: "booking", label: "رزرو نوبت", description: "ساعت‌ها و روزهای کاری", icon: CalendarCog },
];
const KEYS = TABS.map((t) => t.key);

export default function SettingsPage({ searchParams }: PageProps<"/admins/settings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="settings-header"
        title="تنظیمات سایت"
        description="اطلاعات عمومی، راه‌های ارتباطی و تنظیمات امنیتی دانلود و رزرو نوبت."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "تنظیمات" }]}
        actions={<TourButton tour="settings" />}
      />
      <Suspense
        fallback={
          <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-[560px] rounded-2xl" />
          </div>
        }
      >
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const tab = oneOf(await searchParams, "tab", KEYS) ?? "general";
  const settings = await readSettingsUncached();
  const current = TABS.find((t) => t.key === tab)!;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <nav data-tour="settings-tabs" aria-label="بخش‌های تنظیمات" className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-2 ring-1 ring-sage-900/[0.07] [scrollbar-width:none] lg:sticky lg:top-24 lg:flex-col">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Link
              key={t.key}
              data-tour={`settings-tab-${t.key}`}
              href={t.key === "general" ? "/admins/settings" : `/admins/settings?tab=${t.key}`}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 transition",
                active ? "bg-sage-800 text-white" : "text-sage-900/70 hover:bg-sage-50 hover:text-sage-950"
              )}
            >
              <t.icon className={cn("size-[18px] shrink-0", active ? "text-white" : "text-sage-500")} strokeWidth={1.8} />
              <span className="flex flex-col">
                <span className="text-sm font-semibold whitespace-nowrap">{t.label}</span>
                <span className={cn("hidden text-[11px] lg:block", active ? "text-white/65" : "text-sage-900/45")}>{t.description}</span>
              </span>
            </Link>
          );
        })}
      </nav>
      <Panel tour="settings-panel">
        <div className="border-b border-sage-900/[0.06] px-5 py-4 md:px-6">
          <h2 className="text-base font-bold text-sage-950">{current.label}</h2>
          <p className="mt-0.5 text-xs text-sage-900/55">{current.description}</p>
        </div>
        <SettingsForm key={tab} group={tab} initial={settings[tab]} saveAction={saveSettingsAction} />
      </Panel>
    </div>
  );
}
