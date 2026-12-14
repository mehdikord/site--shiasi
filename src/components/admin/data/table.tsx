import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function DataTable({ className, tour, ...props }: ComponentProps<"table"> & { tour?: string }) {
  return (
    <div data-tour={tour} className="relative overflow-x-auto">
      <table className={cn("w-full min-w-[640px] border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function Th({ className, tour, ...props }: ComponentProps<"th"> & { tour?: string }) {
  return (
    <th
      data-tour={tour}
      className={cn("h-11 border-b border-sage-900/[0.06] bg-sage-50/60 px-4 text-start text-xs font-semibold whitespace-nowrap text-sage-900/55 first:ps-5 last:pe-5", className)}
      {...props}
    />
  );
}

export function Td({ className, tour, ...props }: ComponentProps<"td"> & { tour?: string }) {
  return <td data-tour={tour} className={cn("border-b border-sage-900/[0.05] px-4 py-3 align-middle text-sage-900 first:ps-5 last:pe-5", className)} {...props} />;
}

export function Tr({ className, tour, ...props }: ComponentProps<"tr"> & { tour?: string }) {
  return <tr data-tour={tour} className={cn("transition-colors last:[&>td]:border-0 hover:bg-sage-50/50", className)} {...props} />;
}
