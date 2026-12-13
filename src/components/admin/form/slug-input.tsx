"use client";

import { Wand2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import { inputCls } from "./field";

/**
 * Slug input that follows `source` until the user edits it manually.
 * `touched` is controlled by the parent so it can be reset per form.
 */
export function SlugInput({
  id,
  value,
  onChange,
  source,
  touched,
  onTouchedChange,
  prefix,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  source: string;
  touched: boolean;
  onTouchedChange: (v: boolean) => void;
  prefix?: string;
  invalid?: boolean;
}) {
  const shown = touched ? value : slugify(source);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        <Input
          id={id}
          dir="ltr"
          value={shown}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            onTouchedChange(true);
            onChange(e.target.value);
          }}
          onBlur={() => touched && onChange(slugify(value))}
          className={cn(inputCls, "pr-10 text-left text-[13px]")}
          placeholder="auto"
        />
        <button
          type="button"
          title="ساخت خودکار از عنوان"
          aria-label="ساخت خودکار از عنوان"
          onClick={() => {
            onTouchedChange(false);
            onChange(slugify(source));
          }}
          className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-sage-500 transition hover:bg-sage-50 hover:text-sage-800"
        >
          <Wand2 className="size-4" />
        </button>
      </div>
      {prefix && (
        <p dir="ltr" className="truncate text-left text-[11.5px] text-sage-900/45">
          {prefix}
          <span className="text-sage-800">{shown || "…"}</span>
        </p>
      )}
    </div>
  );
}
