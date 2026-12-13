"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/** Destructive confirmation that keeps the dialog open while the action runs. */
export function ConfirmButton({
  trigger,
  title = "آیا مطمئن هستید؟",
  description,
  confirmLabel = "حذف",
  onConfirm,
}: {
  trigger: ReactNode;
  title?: string;
  description?: ReactNode;
  confirmLabel?: string;
  onConfirm: () => Promise<boolean | void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent dir="rtl" className="rounded-2xl">
        <AlertDialogHeader className="text-right">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription className="leading-7">{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:justify-start">
          <Button
            variant="destructive"
            disabled={busy}
            className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
            onClick={async () => {
              setBusy(true);
              const res = await onConfirm();
              setBusy(false);
              if (res !== false) setOpen(false);
            }}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {confirmLabel}
          </Button>
          <AlertDialogCancel disabled={busy} className="rounded-xl">
            انصراف
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
