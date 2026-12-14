import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
  aside,
  tour,
}: {
  label?: ReactNode;
  htmlFor?: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
  tour?: string;
}) {
  return (
    <div data-tour={tour} className={cn("flex flex-col gap-2", className)}>
      {(label || aside) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <Label htmlFor={htmlFor} className="text-[13px] font-semibold text-sage-900">
              {label}
              {required && <span className="text-rose-500">*</span>}
            </Label>
          )}
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p className="text-xs leading-5 text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-5 text-sage-900/50">{hint}</p>
      ) : null}
    </div>
  );
}

/** Consistent admin input sizing. */
export const inputCls = "h-10 rounded-xl border-sage-900/10 bg-white shadow-none focus-visible:border-sage-500 focus-visible:ring-sage-500/15";
export const textareaCls = "min-h-24 rounded-xl border-sage-900/10 bg-white leading-7 shadow-none focus-visible:border-sage-500 focus-visible:ring-sage-500/15";
