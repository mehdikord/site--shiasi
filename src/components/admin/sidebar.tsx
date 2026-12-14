"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { adminNav, type NavBadgeKey } from "@/components/admin/nav";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SidebarNav({ badges, onNavigate }: { badges?: Partial<Record<NavBadgeKey, number>>; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  return (
    <nav aria-label="منوی پنل مدیریت" className="flex flex-col gap-6">
      {adminNav.map((group, gi) => {
        const tourGroupId = group.tourId;
        return (
        <div key={gi} data-tour={tourGroupId} className="flex flex-col gap-1">
          {group.label && <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide text-sage-200/45">{group.label}</p>}
          {group.items.map((item) => {
            const active = isActive(item.href, item.exact);
            const count = item.badge ? badges?.[item.badge] : undefined;
            return (
              <Link
                key={item.href}
                data-tour={item.tourId}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium transition-colors duration-200",
                  active ? "bg-white/[0.09] text-white" : "text-sage-100/70 hover:bg-white/[0.05] hover:text-white"
                )}
              >
                {active && <span className="absolute inset-y-2 -start-3 w-1 rounded-e-full bg-sage-300" aria-hidden="true" />}
                <item.icon className={cn("size-[18px] shrink-0", active ? "text-sage-200" : "text-sage-200/60 group-hover:text-sage-200")} strokeWidth={1.8} />
                <span className="flex-1 truncate">{item.label}</span>
                {count ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lavender-500 px-1.5 text-[11px] font-bold text-white">
                    {toFa(count > 99 ? "99+" : count)}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
        );
      })}
    </nav>
  );
}

export function SidebarBrand() {
  return (
    <Link href="/admins" data-tour="sidebar-brand" className="flex items-center gap-3 px-3">
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-sage-300 to-sage-500 font-display text-lg font-semibold text-sage-950 italic shadow-[0_8px_24px_-8px_rgba(160,210,190,0.6)]">
        S
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-black text-white">drshiasi</span>
        <span className="text-[11px] text-sage-200/55">پنل مدیریت</span>
      </span>
    </Link>
  );
}

export function SidebarFooter() {
  return (
    <a
      href="/"
      data-tour="sidebar-footer"
      target="_blank"
      rel="noopener"
      className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2.5 text-xs text-sage-100/70 transition hover:border-white/20 hover:text-white"
    >
      مشاهده‌ی وب‌سایت
      <ExternalLink className="size-3.5" />
    </a>
  );
}
