import Link from "next/link";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/** URL-driven segmented filter (server component). */
export function FilterTabs({
  basePath,
  param,
  value,
  options,
  params,
  tour,
}: {
  basePath: string;
  param: string;
  value: string;
  options: { value: string; label: string; count?: number }[];
  params: Record<string, string | undefined>;
  tour?: string;
}) {
  const href = (v: string) => {
    const sp = new URLSearchParams();
    for (const [k, val] of Object.entries(params)) if (val && k !== param && k !== "page") sp.set(k, val);
    if (v && v !== "all") sp.set(param, v);
    return `${basePath}${sp.size ? `?${sp}` : ""}`;
  };
  return (
    <div data-tour={tour} className="flex gap-1 overflow-x-auto rounded-xl bg-sage-900/[0.04] p-1 [scrollbar-width:none]">
      {options.map((o) => {
        const active = (value || "all") === o.value;
        return (
          <Link
            key={o.value}
            href={href(o.value)}
            scroll={false}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition",
              active ? "bg-white text-sage-950 shadow-sm ring-1 ring-sage-900/[0.06]" : "text-sage-900/60 hover:text-sage-950"
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={cn("rounded-full px-1.5 text-[11px]", active ? "bg-sage-100 text-sage-800" : "bg-sage-900/[0.06]")}>{toFa(o.count)}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
