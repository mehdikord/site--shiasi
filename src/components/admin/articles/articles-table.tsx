"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Newspaper, Star } from "lucide-react";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { cn } from "@/lib/utils";

export type ArticleRow = {
  id: number;
  title: string;
  slug: string;
  category: string;
  coverUrl: string | null;
  authorName: string;
  readingMinutes: number;
  tags: string[];
  status: "draft" | "published";
  scheduled: boolean;
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
};

export function ArticlesTable({
  rows,
  statusAction,
  featuredAction,
  deleteAction,
}: {
  rows: ArticleRow[];
  statusAction: (id: number, status: "draft" | "published") => Promise<ActionResult>;
  featuredAction: (id: number, value: boolean) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
}) {
  const status = useAction(statusAction);
  const featured = useAction(featuredAction);
  const del = useAction(deleteAction);

  return (
    <DataTable tour="articles-table" className="min-w-[880px]">
      <thead>
        <tr>
          <Th>مقاله</Th>
          <Th>برچسب‌ها</Th>
          <Th className="text-center">ویژه</Th>
          <Th>وضعیت</Th>
          <Th>تاریخ انتشار</Th>
          <Th className="w-28">
            <span className="sr-only">عملیات</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <Tr key={r.id}>
            <Td tour={i === 0 ? "articles-row-title" : undefined}>
              <div className="flex items-center gap-3">
                <Link href={`/admins/articles/${r.id}`} className="relative block h-12 w-[72px] shrink-0 overflow-hidden rounded-lg bg-sage-100 ring-1 ring-sage-900/[0.06]">
                  {r.coverUrl ? (
                    <Image src={r.coverUrl} alt="" fill sizes="72px" className="object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-sage-400">
                      <Newspaper className="size-5" />
                    </span>
                  )}
                </Link>
                <div className="min-w-0">
                  <Link href={`/admins/articles/${r.id}`} className="line-clamp-1 font-semibold text-sage-950 hover:text-sage-700">
                    {r.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-sage-900/50">
                    {r.category} · {r.authorName} · {toFa(r.readingMinutes)} دقیقه مطالعه
                  </p>
                </div>
              </div>
            </Td>
            <Td tour={i === 0 ? "articles-row-tags" : undefined}>
              <div className="flex max-w-56 flex-wrap gap-1">
                {r.tags.slice(0, 3).map((t) => (
                  <span key={t} className="rounded-md bg-lavender-100/70 px-1.5 py-0.5 text-[11px] text-lavender-700">
                    #{t}
                  </span>
                ))}
                {r.tags.length > 3 && <span className="text-[11px] text-sage-900/45">+{toFa(r.tags.length - 3)}</span>}
                {r.tags.length === 0 && <span className="text-xs text-sage-900/30">—</span>}
              </div>
            </Td>
            <Td tour={i === 0 ? "articles-row-featured" : undefined} className="text-center">
              <button
                type="button"
                disabled={featured.pending}
                onClick={() => featured.run(r.id, !r.isFeatured)}
                aria-pressed={r.isFeatured}
                aria-label="مقاله‌ی ویژه"
                className={cn("inline-grid size-8 place-items-center rounded-lg transition hover:bg-amber-50", r.isFeatured ? "text-amber-500" : "text-sage-900/20 hover:text-amber-400")}
              >
                <Star className={cn("size-[18px]", r.isFeatured && "fill-current")} />
              </button>
            </Td>
            <Td tour={i === 0 ? "articles-row-status" : undefined}>
              <div className="flex items-center gap-2.5">
                <Switch
                  checked={r.status === "published"}
                  disabled={status.pending}
                  onCheckedChange={(v) => status.run(r.id, v ? "published" : "draft")}
                  aria-label={r.status === "published" ? "بازگشت به پیش‌نویس" : "انتشار"}
                  className="data-checked:bg-sage-600"
                />
                {r.status === "published" ? (
                  r.scheduled ? <StatusBadge tone="violet">زمان‌بندی‌شده</StatusBadge> : <StatusBadge tone="green">منتشر شده</StatusBadge>
                ) : (
                  <StatusBadge tone="gray">پیش‌نویس</StatusBadge>
                )}
              </div>
            </Td>
            <Td tour={i === 0 ? "articles-row-published" : undefined} className="text-xs whitespace-nowrap text-sage-900/55">{r.publishedAt ? formatJalali(r.publishedAt) : "—"}</Td>
            <Td tour={i === 0 ? "articles-row-actions" : undefined}>
              <RowActions editHref={`/admins/articles/${r.id}`} onDelete={async () => (await del.run(r.id)).ok} deleteDescription={`مقاله‌ی «${r.title}» برای همیشه حذف می‌شود.`}>
                {r.status === "published" && !r.scheduled && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={`/blog/${encodeURIComponent(r.slug)}`} target="_blank" rel="noreferrer" aria-label="مشاهده در سایت" className="grid size-8 place-items-center rounded-lg text-sage-700 hover:bg-sage-50">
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
