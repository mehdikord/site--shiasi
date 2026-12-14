"use client";

import { useId } from "react";
import { Switch } from "@/components/ui/switch";

export function SwitchField({
  checked,
  onCheckedChange,
  label,
  description,
  tour,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label: string;
  description?: string;
  tour?: string;
}) {
  const id = useId();
  return (
    <label data-tour={tour} htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-sage-900/[0.08] bg-white px-4 py-3 transition hover:border-sage-900/15">
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-sage-950">{label}</span>
        {description && <span className="text-xs leading-5 text-sage-900/55">{description}</span>}
      </span>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} className="mt-0.5 data-checked:bg-sage-600" />
    </label>
  );
}
