import { cn } from "@/lib/utils";

const tones = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  gray: "bg-sage-50 text-sage-700 ring-sage-600/15",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  red: "bg-rose-50 text-rose-700 ring-rose-600/15",
  violet: "bg-lavender-100 text-lavender-700 ring-lavender-500/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/15",
} as const;

export type BadgeTone = keyof typeof tones;

export function StatusBadge({ tone = "gray", children, dot = true, className }: { tone?: BadgeTone; children: React.ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold whitespace-nowrap ring-1 ring-inset", tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}
