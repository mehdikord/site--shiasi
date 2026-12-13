import { Skeleton } from "@/components/ui/skeleton";

export function TableSkeleton({ rows = 6, toolbar = true }: { rows?: number; toolbar?: boolean }) {
  return (
    <div aria-busy="true" aria-label="در حال بارگذاری">
      {toolbar && (
        <div className="flex items-center justify-between gap-3 border-b border-sage-900/[0.06] px-5 py-4">
          <Skeleton className="h-10 w-full rounded-xl sm:w-72" />
          <Skeleton className="hidden h-10 w-36 rounded-xl sm:block" />
        </div>
      )}
      <div className="flex flex-col">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-sage-900/[0.05] px-5 py-4 last:border-0">
            <Skeleton className="h-4 w-1/4 rounded-full" />
            <Skeleton className="h-4 w-1/6 rounded-full" />
            <Skeleton className="ms-auto h-4 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
