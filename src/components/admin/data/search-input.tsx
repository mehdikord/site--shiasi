"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Search box synced to the `q` URL param (debounced, resets pagination). */
export function SearchInput({ placeholder = "جست‌وجو...", className, param = "q", tour }: { placeholder?: string; className?: string; param?: string; tour?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get(param) ?? "");
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const push = (v: string) => {
    const next = new URLSearchParams(params.toString());
    if (v.trim()) next.set(param, v.trim());
    else next.delete(param);
    next.delete("page");
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };

  return (
    <div data-tour={tour} className={cn("relative w-full sm:w-72", className)}>
      {pending ? (
        <Loader2 className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-sage-500" />
      ) : (
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
      )}
      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => push(e.target.value), 350);
        }}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-sage-900/10 bg-white ps-9 pe-9 text-sm outline-none transition placeholder:text-sage-900/40 focus:border-sage-500 focus:ring-3 focus:ring-sage-500/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            push("");
          }}
          className="absolute end-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-sage-500 hover:bg-sage-50"
          aria-label="پاک کردن جست‌وجو"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
