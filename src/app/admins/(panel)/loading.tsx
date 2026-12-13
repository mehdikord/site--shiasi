import { Skeleton } from "@/components/ui/skeleton";

export default function PanelLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="در حال بارگذاری">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-32 rounded-full" />
        <Skeleton className="h-8 w-56 rounded-xl" />
      </div>
      <Skeleton className="h-[420px] w-full rounded-2xl" />
    </div>
  );
}
