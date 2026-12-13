"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { JalaliDatePicker } from "@/components/admin/form/jalali-date-picker";
import { tehranDateKey } from "@/lib/jalali";

/** Picks a single (Jalali) day and syncs it to the `date` URL param as YYYY-MM-DD. */
export function BookingDateFilter({ value }: { value: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative w-full sm:w-60">
      <JalaliDatePicker
        value={value ? `${value}T08:30:00.000Z` : null}
        placeholder="فیلتر بر اساس روز"
        onChange={(iso) => {
          const next = new URLSearchParams(params.toString());
          if (iso) {
            next.set("date", tehranDateKey(new Date(iso)));
            next.delete("when");
          } else next.delete("date");
          next.delete("page");
          startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
        }}
      />
      {pending && <Loader2 className="pointer-events-none absolute end-10 top-1/2 size-4 -translate-y-1/2 animate-spin text-sage-500" />}
    </div>
  );
}
