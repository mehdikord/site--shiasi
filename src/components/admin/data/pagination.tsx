import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Server-rendered pagination that preserves the other query params. */
export function Pagination({
  page,
  pageCount,
  total,
  basePath,
  params,
  tour,
}: {
  page: number;
  pageCount: number;
  total: number;
  basePath: string;
  params: Record<string, string | undefined>;
  tour?: string;
}) {
  if (pageCount <= 1) {
    return total > 0 ? (
      <p data-tour={tour} className="px-5 py-4 text-xs text-sage-900/50">
        {toFa(total)} مورد
      </p>
    ) : null;
  }
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    else sp.delete("page");
    return `${basePath}${sp.size ? `?${sp}` : ""}`;
  };

  const pages: (number | "…")[] = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  const btn = "grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold transition";
  return (
    <div data-tour={tour} className="flex flex-wrap items-center justify-between gap-3 border-t border-sage-900/[0.06] px-5 py-3.5">
      <p className="text-xs text-sage-900/50">
        {toFa(total)} مورد · صفحه‌ی {toFa(page)} از {toFa(pageCount)}
      </p>
      <nav aria-label="صفحه‌بندی" className="flex items-center gap-1">
        <Link aria-disabled={page <= 1} href={href(Math.max(1, page - 1))} className={cn(btn, "text-sage-700 hover:bg-sage-50", page <= 1 && "pointer-events-none opacity-40")} aria-label="صفحه‌ی قبل">
          <ChevronRight className="size-4" />
        </Link>
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="px-1 text-xs text-sage-900/40">
              …
            </span>
          ) : (
            <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} className={cn(btn, p === page ? "bg-sage-800 text-white" : "text-sage-800 hover:bg-sage-50")}>
              {toFa(p)}
            </Link>
          )
        )}
        <Link aria-disabled={page >= pageCount} href={href(Math.min(pageCount, page + 1))} className={cn(btn, "text-sage-700 hover:bg-sage-50", page >= pageCount && "pointer-events-none opacity-40")} aria-label="صفحه‌ی بعد">
          <ChevronLeft className="size-4" />
        </Link>
      </nav>
    </div>
  );
}
