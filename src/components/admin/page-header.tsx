import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Crumb = { href?: string; label: string };

export function PageHeader({
  title,
  description,
  crumbs,
  actions,
  tour,
}: {
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
  tour?: string;
}) {
  return (
    <div data-tour={tour} className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="مسیر" className="flex flex-wrap items-center gap-1 text-xs text-sage-900/50">
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1">
                {c.href ? (
                  <Link href={c.href} className="transition hover:text-sage-800">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-sage-900/70">{c.label}</span>
                )}
                {i < crumbs.length - 1 && <ChevronLeft className="size-3" />}
              </span>
            ))}
          </nav>
        )}
        <h1 className="truncate text-2xl font-black tracking-tight text-sage-950">{title}</h1>
        {description && <p className="max-w-2xl text-sm leading-7 text-sage-900/60">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className = "", tour }: { children: ReactNode; className?: string; tour?: string }) {
  return (
    <div data-tour={tour} className={`rounded-2xl bg-white shadow-[0_1px_2px_rgba(30,60,55,0.04)] ring-1 ring-sage-900/[0.07] ${className}`}>
      {children}
    </div>
  );
}

export function PanelHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sage-900/[0.06] px-5 py-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] font-bold text-sage-950">{title}</h2>
        {description && <p className="text-xs leading-6 text-sage-900/55">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
