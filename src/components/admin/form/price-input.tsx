"use client";

import { Input } from "@/components/ui/input";
import { toLatinDigits } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { inputCls } from "./field";

const group = (n: number) => n.toLocaleString("en-US");

/** Toman amount input with live thousands separators (accepts Persian digits). */
export function PriceInput({
  id,
  value,
  onChange,
  invalid,
  placeholder = "0",
}: {
  id?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Input
        id={id}
        dir="ltr"
        inputMode="numeric"
        autoComplete="off"
        value={value === null ? "" : group(value)}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          const digits = toLatinDigits(e.target.value).replace(/\D/g, "").slice(0, 10);
          onChange(digits ? Number(digits) : null);
        }}
        className={cn(inputCls, "pl-16 text-left text-[15px] font-semibold tabular-nums")}
      />
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-sage-900/45">تومان</span>
    </div>
  );
}
