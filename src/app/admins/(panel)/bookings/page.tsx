import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarClock, Search } from "lucide-react";
import { BookingDateFilter } from "@/components/admin/bookings/booking-date-filter";
import { BookingsManager } from "@/components/admin/bookings/bookings-manager";
import { FilterTabs } from "@/components/admin/data/filter-tabs";
import { Pagination } from "@/components/admin/data/pagination";
import { oneOf, pageOf, str, type SP } from "@/components/admin/data/query";
import { SearchInput } from "@/components/admin/data/search-input";
import { TableSkeleton } from "@/components/admin/data/table-skeleton";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader, Panel } from "@/components/admin/page-header";
import type { Prisma } from "@prisma/client";
import { tehranDateKey } from "@/lib/jalali";
import { bookingStatusMeta } from "@/lib/labels";
import { toLatinDigits } from "@/lib/phone";
import { TourButton } from "@/components/admin/tour/tour-button";
import { requireAdmin } from "@/lib/server/admin-auth";
import { db } from "@/lib/server/db";
import { readSettingsUncached } from "@/lib/server/settings";
import {
  deleteBookingAction,
  saveBookingAction,
  setBookingStatusAction,
} from "./actions";

export const metadata: Metadata = { title: "نوبت‌ها" };

const PAGE_SIZE = 20;
const STATUSES = [
  "all",
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;
const WHENS = ["upcoming", "today", "past", "any"] as const;
const whenLabel = {
  upcoming: "پیش رو",
  today: "امروز",
  past: "گذشته",
  any: "همه‌ی تاریخ‌ها",
} as const;

export default function BookingsPage({
  searchParams,
}: PageProps<"/admins/bookings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="bookings-header"
        title="نوبت‌ها"
        description="نوبت‌های جلسات حضوری و آنلاین. نوبت‌های جدید را تأیید کنید و پس از برگزاری، وضعیت را به‌روز نگه دارید."
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "نوبت‌ها" }]}
        actions={<TourButton tour="bookings" />}
      />
      <Panel tour="bookings-panel">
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
  const dateRaw = str(sp, "date");
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) && !Number.isNaN(Date.parse(dateRaw))
      ? dateRaw
      : null;
  const when = date ? "any" : (oneOf(sp, "when", WHENS) ?? "upcoming");
  const page = pageOf(sp);

  const todayKey = tehranDateKey(new Date());
  const today = new Date(`${todayKey}T00:00:00.000Z`);
  const qDigits = toLatinDigits(q).replace(/\D/g, "");

  const dateWhere: Prisma.BookingWhereInput = date
    ? { bookingDate: new Date(`${date}T00:00:00.000Z`) }
    : when === "upcoming"
      ? { bookingDate: { gte: today } }
      : when === "today"
        ? { bookingDate: today }
        : when === "past"
          ? { bookingDate: { lt: today } }
          : {};
  const base: Prisma.BookingWhereInput = {
    ...dateWhere,
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            ...(qDigits.length >= 3 ? [{ phone: { contains: qDigits } }] : []),
          ],
        }
      : {}),
  };
  const where: Prisma.BookingWhereInput = {
    ...base,
    ...(status !== "all" ? { status } : {}),
  };
  const ascending = when === "upcoming" || when === "today" || !!date;

  const [total, grouped, items, settings] = await Promise.all([
    db.booking.count({ where }),
    db.booking.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
    db.booking.findMany({
      where,
      orderBy: ascending
        ? [{ bookingDate: "asc" }, { bookingTime: "asc" }]
        : [{ bookingDate: "desc" }, { bookingTime: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    readSettingsUncached(),
  ]);

  const countOf = (s: string) =>
    grouped.find((g) => g.status === s)?._count._all ?? 0;
  const allCount = grouped.reduce((n, g) => n + g._count._all, 0);
  const rows = items.map((b) => {
    const day = b.bookingDate.toISOString().slice(0, 10);
    return {
      id: Number(b.id),
      name: b.name,
      phone: b.phone,
      mode: b.mode,
      day,
      time: b.bookingTime,
      status: b.status,
      adminNote: b.adminNote,
      createdAt: b.createdAt.toISOString(),
      isPast: day < todayKey,
      isToday: day === todayKey,
    };
  });
  const params = {
    q,
    status: status === "all" ? undefined : status,
    when: date || when === "upcoming" ? undefined : when,
    date: date ?? undefined,
  };
  const filtered = q || status !== "all" || date || when !== "any";

  return (
    <>
      <BookingsManager
        rows={rows}
        slots={settings.booking.slots}
        saveAction={saveBookingAction}
        statusAction={setBookingStatusAction}
        deleteAction={deleteBookingAction}
        createLabel="ثبت نوبت"
        toolbar={
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
              {!date && (
                <FilterTabs
                  tour="bookings-when-filter"
                  basePath="/admins/bookings"
                  param="when"
                  value={when === "upcoming" ? "all" : when}
                  params={params}
                  options={WHENS.map((w) => ({
                    value: w === "upcoming" ? "all" : w,
                    label: whenLabel[w],
                  }))}
                />
              )}
              <div data-tour="bookings-date-filter">
                <BookingDateFilter value={date} />
              </div>
              <SearchInput tour="bookings-search" placeholder="نام یا شماره..." className="sm:w-56" />
            </div>
            <div className="w-fit max-w-full">
              <FilterTabs
                tour="bookings-status-filter"
                basePath="/admins/bookings"
                param="status"
                value={status}
                params={params}
                options={STATUSES.map((s) => ({
                  value: s,
                  label: s === "all" ? "همه" : bookingStatusMeta[s].label,
                  count: s === "all" ? allCount : countOf(s),
                }))}
              />
            </div>
          </div>
        }
        empty={
          filtered ? (
            <EmptyState
              icon={Search}
              title={
                when === "upcoming" && !q && status === "all"
                  ? "نوبت پیش رویی وجود ندارد"
                  : "نوبتی پیدا نشد"
              }
              description="فیلترها را تغییر دهید یا یک نوبت جدید ثبت کنید."
            />
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="هنوز نوبتی ثبت نشده"
              description="نوبت‌هایی که مراجعان از سایت رزرو می‌کنند اینجا نمایش داده می‌شوند."
            />
          )
        }
      />
      <Pagination
        page={page}
        pageCount={Math.ceil(total / PAGE_SIZE)}
        total={total}
        basePath="/admins/bookings"
        params={params}
      />
    </>
  );
}
