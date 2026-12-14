"use client";

import type { FormEvent, ReactNode } from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Standard modal form used for small entities (categories, tags, ...). */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  icon: Icon,
  pending,
  onSubmit,
  submitLabel = "ذخیره",
  children,
  size = "md",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  pending?: boolean;
  onSubmit: () => void;
  submitLabel?: string;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  const handle = (e: FormEvent) => {
    e.preventDefault();
    // Dialogs are portaled but React events still bubble to ancestor forms.
    e.stopPropagation();
    if (!pending) onSubmit();
  };
  return (
    <Dialog open={open} onOpenChange={(v) => !pending && onOpenChange(v)}>
      <DialogContent dir="rtl" className={cn("max-h-[92svh] gap-0 overflow-hidden rounded-2xl p-0", size === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <form onSubmit={handle} noValidate className="flex max-h-[92svh] flex-col">
          <DialogHeader className="flex-row items-center gap-3 border-b border-sage-900/[0.06] px-6 py-5 text-right">
            {Icon && (
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-50 text-sage-700 ring-1 ring-sage-900/[0.06]">
                <Icon className="size-5" strokeWidth={1.8} />
              </span>
            )}
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-base font-bold text-sage-950">{title}</DialogTitle>
              {description ? (
                <DialogDescription className="text-xs leading-6">{description}</DialogDescription>
              ) : (
                <DialogDescription className="sr-only">{title}</DialogDescription>
              )}
            </div>
          </DialogHeader>
          <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">{children}</div>
          <div data-tour="modal-footer" className="flex items-center gap-2 border-t border-sage-900/[0.06] bg-sage-50/50 px-6 py-4">
            <Button type="submit" disabled={pending} className="h-10 min-w-28 rounded-xl bg-sage-800 hover:bg-sage-900">
              {pending && <Loader2 className="size-4 animate-spin" />}
              {submitLabel}
            </Button>
            <Button type="button" variant="ghost" disabled={pending} onClick={() => onOpenChange(false)} className="h-10 rounded-xl">
              انصراف
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
