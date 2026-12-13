"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type Option = { value: string; label: string; hint?: string; disabled?: boolean };

export function SelectField({
  id,
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید",
  invalid,
  className,
}: {
  id?: string;
  value: string | null;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  invalid?: boolean;
  className?: string;
}) {
  return (
    <Select value={value ?? undefined} onValueChange={onChange} dir="rtl">
      <SelectTrigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn("h-10! w-full rounded-xl border-sage-900/10 bg-white px-3 shadow-none focus-visible:border-sage-500 focus-visible:ring-sage-500/15", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-xl">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} disabled={o.disabled} className="rounded-lg">
            {o.label}
            {o.hint && <span className="text-xs text-sage-900/45"> {o.hint}</span>}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
