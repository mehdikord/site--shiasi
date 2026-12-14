import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, CalendarClock, GraduationCap, HardDrive, Images, Newspaper, PhoneIncoming, Plus } from "lucide-react";
import { PageHeader, Panel, PanelHeader } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { formatBytes, formatNumber, toFa } from "@/lib/format";
import { formatJalali, formatRelative, formatWeekday } from "@/lib/jalali";
import { bookingModeLabel, bookingStatusMeta } from "@/lib/labels";

export const metadata: Metadata = { title: "داشبورد" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const today = new Date(new Date().toISOString().slice(0, 10));

  const [courses, activeCourses, articles, publishedArticles, pendingConsults, pendingBookings, mediaAgg, recentConsults, upcoming] =
    await Promise.all([
      db.course.count(),
      db.course.count({ where: { isActive: true } }),
      db.article.count(),
      db.article.count({ where: { status: "published" } }),
      db.consultationRequest.count({ where: { status: "pending" } }),
      db.booking.count({ where: { status: "pending" } }),
      db.media.aggregate({ _count: true, _sum: { size: true } }),
      db.consultationRequest.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { service: { select: { title: true } } } }),
      db.booking.findMany({
        where: { bookingDate: { gte: today }, status: { in: ["pending", "confirmed"] } },
        orderBy: [{ bookingDate: "asc" }, { bookingTime: "asc" }],
        take: 6,
      }),
    ]);

  const cards = [
    { label: "دوره‌ها", value: courses, sub: `${toFa(activeCourses)} دوره فعال`, icon: GraduationCap, href: "/admins/courses", tone: "from-sage-100 to-sage-50 text-sage-700" },
    { label: "مقالات", value: articles, sub: `${toFa(publishedArticles)} منتشر شده`, icon: Newspaper, href: "/admins/articles", tone: "from-lavender-100 to-lavender-100/40 text-lavender-700" },
    { label: "درخواست مشاوره‌ی جدید", value: pendingConsults, sub: "در انتظار تماس", icon: PhoneIncoming, href: "/admins/consultations?status=pending", tone: "from-amber-100 to-amber-50 text-amber-700" },
    { label: "نوبت‌های در انتظار تأیید", value: pendingBookings, sub: "نیاز به بررسی", icon: CalendarClock, href: "/admins/bookings?status=pending", tone: "from-sky-100 to-sky-50 text-sky-700" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        tour="dashboard-header"
        title={`سلام، ${admin.name} 👋`}
        description={`امروز ${formatWeekday(new Date())}، ${formatJalali(new Date())} — خلاصه‌ی وضعیت سایت را اینجا می‌بینید.`}
        actions={
          <>
            <TourButton tour="dashboard" />
            <Button asChild variant="outline" className="h-10 rounded-xl">
              <Link href="/admins/articles/new">
                <Plus className="size-4" />
                مقاله‌ی جدید
              </Link>
            </Button>
            <Button asChild className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Link href="/admins/courses/new">
                <Plus className="size-4" />
                دوره‌ی جدید
              </Link>
            </Button>
          </>
        }
      />

      <div data-tour="dashboard-cards" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group">
            <Panel className="flex h-full items-start justify-between gap-3 p-5 transition group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_-28px_rgba(30,70,64,0.5)]">
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] text-sage-900/60">{c.label}</span>
                <span className="text-3xl font-black tracking-tight text-sage-950">{formatNumber(c.value)}</span>
                <span className="text-xs text-sage-900/45">{c.sub}</span>
              </div>
              <span className={`grid size-11 place-items-center rounded-xl bg-gradient-to-br ${c.tone}`}>
                <c.icon className="size-5" strokeWidth={1.8} />
              </span>
            </Panel>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Panel tour="dashboard-recent-consults">
          <PanelHeader
            title="آخرین درخواست‌های مشاوره"
            actions={
              <Link href="/admins/consultations" className="flex items-center gap-1 text-xs font-semibold text-sage-700 hover:underline">
                همه
                <ArrowUpLeft className="size-3.5" />
              </Link>
            }
          />
          {recentConsults.length ? (
            <ul className="divide-y divide-sage-900/[0.05]">
              {recentConsults.map((r) => (
                <li key={String(r.id)} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-semibold text-sage-950">{r.name}</span>
                    <span className="text-xs text-sage-900/50">
                      <span dir="ltr">{r.phone}</span>
                      {r.service && ` · ${r.service.title}`}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge tone={r.status === "pending" ? "amber" : r.status === "contacted" ? "blue" : "gray"}>
                      {r.status === "pending" ? "در انتظار" : r.status === "contacted" ? "تماس گرفته شد" : "بسته شده"}
                    </StatusBadge>
                    <span className="text-[11px] text-sage-900/40">{formatRelative(r.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={PhoneIncoming} title="هنوز درخواستی ثبت نشده" description="درخواست‌های فرم مشاوره‌ی رایگان سایت اینجا نمایش داده می‌شوند." />
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel tour="dashboard-upcoming-bookings">
            <PanelHeader
              title="نوبت‌های پیش‌رو"
              actions={
                <Link href="/admins/bookings" className="flex items-center gap-1 text-xs font-semibold text-sage-700 hover:underline">
                  همه
                  <ArrowUpLeft className="size-3.5" />
                </Link>
              }
            />
            {upcoming.length ? (
              <ul className="divide-y divide-sage-900/[0.05]">
                {upcoming.map((b) => {
                  const meta = bookingStatusMeta[b.status];
                  return (
                    <li key={String(b.id)} className="flex items-center gap-3 px-5 py-3">
                      <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-sage-50 py-1.5 ring-1 ring-sage-900/[0.05]">
                        <span className="text-[10px] text-sage-900/50">{formatWeekday(b.bookingDate)}</span>
                        <span className="text-sm font-black text-sage-900">{toFa(b.bookingTime)}</span>
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-semibold text-sage-950">{b.name}</span>
                        <span className="text-xs text-sage-900/50">
                          {formatJalali(b.bookingDate)} · {bookingModeLabel[b.mode]}
                        </span>
                      </div>
                      <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState icon={CalendarClock} title="نوبت پیش‌رویی وجود ندارد" />
            )}
          </Panel>

          <Link href="/admins/media">
            <Panel tour="dashboard-media-card" className="flex items-center gap-4 p-5 transition hover:shadow-[0_18px_40px_-28px_rgba(30,70,64,0.5)]">
              <span className="grid size-11 place-items-center rounded-xl bg-sage-900 text-sage-100">
                <Images className="size-5" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-bold text-sage-950">کتابخانه‌ی رسانه</span>
                <span className="flex items-center gap-1.5 text-xs text-sage-900/50">
                  <HardDrive className="size-3.5" />
                  {toFa(mediaAgg._count)} فایل · {formatBytes(Number(mediaAgg._sum.size ?? 0))}
                </span>
              </div>
              <ArrowUpLeft className="size-4 text-sage-500" />
            </Panel>
          </Link>
        </div>
      </div>
    </div>
  );
}
