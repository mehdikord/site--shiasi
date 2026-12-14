"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, GraduationCap, ListVideo, Star } from "lucide-react";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { formatDurationWords, formatNumber, toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { courseFormatLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export type CourseRow = {
  id: number;
  title: string;
  slug: string;
  category: string;
  coverUrl: string | null;
  price: number;
  salePrice: number | null;
  format: keyof typeof courseFormatLabel;
  lessons: number;
  videos: number;
  seconds: number;
  isActive: boolean;
  isFeatured: boolean;
  publishedAt: string | null;
  scheduled: boolean;
  updatedAt: string;
};

export function CoursesTable({
  rows,
  toggleAction,
  deleteAction,
}: {
  rows: CourseRow[];
  toggleAction: (id: number, field: "isActive" | "isFeatured", value: boolean) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
}) {
  const toggle = useAction(toggleAction);
  const del = useAction(deleteAction);

  return (
    <DataTable tour="courses-table" className="min-w-[900px]">
      <thead>
        <tr>
          <Th>دوره</Th>
          <Th>قیمت (تومان)</Th>
          <Th>محتوا</Th>
          <Th className="text-center">ویژه</Th>
          <Th>وضعیت</Th>
          <Th>آخرین تغییر</Th>
          <Th className="w-28">
            <span className="sr-only">عملیات</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <Tr key={r.id}>
            <Td tour={i === 0 ? "courses-row-title" : undefined}>
              <div className="flex items-center gap-3">
                <Link href={`/admins/courses/${r.id}`} className="relative block h-12 w-[76px] shrink-0 overflow-hidden rounded-lg bg-sage-100 ring-1 ring-sage-900/[0.06]">
                  {r.coverUrl ? (
                    <Image src={r.coverUrl} alt="" fill sizes="76px" className="object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-sage-400">
                      <GraduationCap className="size-5" />
                    </span>
                  )}
                </Link>
                <div className="min-w-0">
                  <Link href={`/admins/courses/${r.id}`} className="line-clamp-1 font-semibold text-sage-950 hover:text-sage-700">
                    {r.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-sage-900/50">
                    {r.category} · {courseFormatLabel[r.format]}
                  </p>
                </div>
              </div>
            </Td>
            <Td tour={i === 0 ? "courses-row-price" : undefined} className="whitespace-nowrap">
              {r.price === 0 ? (
                <StatusBadge tone="blue" dot={false}>
                  رایگان
                </StatusBadge>
              ) : r.salePrice != null && r.salePrice < r.price ? (
                <div className="flex flex-col">
                  <span className="font-semibold text-sage-950 tabular-nums">{formatNumber(r.salePrice)}</span>
                  <span className="text-xs text-sage-900/40 tabular-nums line-through">{formatNumber(r.price)}</span>
                </div>
              ) : (
                <span className="font-semibold text-sage-950 tabular-nums">{formatNumber(r.price)}</span>
              )}
            </Td>
            <Td tour={i === 0 ? "courses-row-content" : undefined} className="whitespace-nowrap">
              <Link href={`/admins/courses/${r.id}?tab=curriculum`} className="group inline-flex flex-col text-xs text-sage-900/60 hover:text-sage-900">
                <span className="flex items-center gap-1 font-semibold text-sage-900">
                  <ListVideo className="size-3.5 text-sage-500" />
                  {toFa(r.lessons)} جلسه
                </span>
                <span className={cn(r.lessons > 0 && r.videos < r.lessons && "text-amber-600")}>
                  {r.lessons ? `${toFa(r.videos)} ویدیو` : "بدون سرفصل"}
                  {r.seconds ? ` · ${formatDurationWords(r.seconds)}` : ""}
                </span>
              </Link>
            </Td>
            <Td tour={i === 0 ? "courses-row-featured" : undefined} className="text-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={toggle.pending}
                    onClick={() => toggle.run(r.id, "isFeatured", !r.isFeatured)}
                    aria-pressed={r.isFeatured}
                    aria-label="دوره‌ی ویژه"
                    className={cn("inline-grid size-8 place-items-center rounded-lg transition hover:bg-amber-50", r.isFeatured ? "text-amber-500" : "text-sage-900/20 hover:text-amber-400")}
                  >
                    <Star className={cn("size-[18px]", r.isFeatured && "fill-current")} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{r.isFeatured ? "خروج از ویژه‌ها" : "افزودن به ویژه‌ها"}</TooltipContent>
              </Tooltip>
            </Td>
            <Td tour={i === 0 ? "courses-row-status" : undefined}>
              <div className="flex items-center gap-2.5">
                <Switch
                  checked={r.isActive}
                  disabled={toggle.pending}
                  onCheckedChange={(v) => toggle.run(r.id, "isActive", v)}
                  aria-label={r.isActive ? "غیرفعال کردن" : "فعال کردن"}
                  className="data-checked:bg-sage-600"
                />
                {r.isActive ? (
                  r.scheduled ? (
                    <StatusBadge tone="violet">زمان‌بندی: {formatJalali(r.publishedAt)}</StatusBadge>
                  ) : (
                    <StatusBadge tone="green">منتشر شده</StatusBadge>
                  )
                ) : (
                  <StatusBadge tone="gray">پیش‌نویس</StatusBadge>
                )}
              </div>
            </Td>
            <Td tour={i === 0 ? "courses-row-updated" : undefined} className="text-xs whitespace-nowrap text-sage-900/55">{formatJalali(r.updatedAt)}</Td>
            <Td tour={i === 0 ? "courses-row-actions" : undefined}>
              <RowActions
                editHref={`/admins/courses/${r.id}`}
                onDelete={async () => (await del.run(r.id)).ok}
                deleteDescription={`دوره‌ی «${r.title}» همراه با همه‌ی فصل‌ها، جلسه‌ها و ویدیوهای خصوصی‌اش برای همیشه حذف می‌شود. اگر دوره خریدار دارد، فقط می‌توانید آن را غیرفعال کنید.`}
              >
                {r.isActive && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={`/courses/${encodeURIComponent(r.slug)}`} target="_blank" rel="noreferrer" aria-label="مشاهده در سایت" className="grid size-8 place-items-center rounded-lg text-sage-700 hover:bg-sage-50">
                        <ExternalLink className="size-4" />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>مشاهده در سایت</TooltipContent>
                  </Tooltip>
                )}
              </RowActions>
            </Td>
          </Tr>
        ))}
      </tbody>
    </DataTable>
  );
}
