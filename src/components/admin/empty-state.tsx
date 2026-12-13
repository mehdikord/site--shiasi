import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-sage-50 text-sage-500 ring-1 ring-sage-100">
        <Icon className="size-6" strokeWidth={1.6} />
      </span>
      <p className="font-bold text-sage-950">{title}</p>
      {description && <p className="max-w-sm text-sm leading-7 text-sage-900/55">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
