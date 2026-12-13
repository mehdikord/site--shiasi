import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-10", className)} aria-hidden="true">
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.7 0.06 167)" />
          <stop offset="100%" stopColor="oklch(0.44 0.048 175)" />
        </linearGradient>
        <linearGradient id="lg-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.82 0.06 300)" />
          <stop offset="100%" stopColor="oklch(0.66 0.08 300)" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="20" r="12" fill="url(#lg-a)" />
      <circle cx="24" cy="20" r="12" fill="url(#lg-b)" opacity="0.78" style={{ mixBlendMode: "multiply" }} />
      <path d="M20 12.5c-2.6 2.6-2.6 12.4 0 15 2.6-2.6 2.6-12.4 0-15Z" fill="white" opacity="0.9" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="صفحه اصلی دکتر یاسمن شیاسی">
      <LogoMark className="transition-transform duration-700 ease-calm group-hover:rotate-[20deg]" />
      <span className="flex flex-col leading-tight">
        <span className={cn("text-[15px] font-extrabold", light ? "text-white" : "text-sage-900")}>دکتر یاسمن شیاسی</span>
        <span
          className={cn(
            "font-display text-[11px] italic tracking-wide",
            light ? "text-white/70" : "text-sage-600"
          )}
          dir="ltr"
        >
          drshiasi · clinical psychologist
        </span>
      </span>
    </Link>
  );
}

export function LogoImage({
  className,
  imageClassName,
  light = false,
}: {
  className?: string;
  imageClassName?: string;
  light?: boolean;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label="صفحه اصلی دکتر یاسمن شیاسی">
      <span className="relative shrink-0 rounded-full bg-sage-950 shadow-[0_10px_30px_-12px_rgba(30,58,58,0.55)] ring-1 ring-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element -- local static logo with baked-in background */}
        <img
          src="/images/shiasi-logo.png"
          alt="لوگو دکتر یاسمن شیاسی"
          className={cn(
            "size-12 rounded-full object-cover transition-transform duration-700 ease-calm group-hover:rotate-[8deg] group-hover:scale-105",
            light ? "opacity-95 group-hover:opacity-100" : "opacity-100",
            imageClassName
          )}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn("text-[15px] font-extrabold", light ? "text-white" : "text-sage-900")}>دکتر یاسمن شیاسی</span>
        <span
          className={cn(
            "font-display text-[11px] italic tracking-wide",
            light ? "text-white/70" : "text-sage-600"
          )}
          dir="ltr"
        >
          drshiasi · clinical psychologist
        </span>
      </span>
    </Link>
  );
}
