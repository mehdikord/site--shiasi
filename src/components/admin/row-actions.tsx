"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Edit + delete buttons for a table row. */
export function RowActions({
  onEdit,
  editHref,
  onDelete,
  deleteDescription,
  children,
}: {
  onEdit?: () => void;
  editHref?: string;
  onDelete?: () => Promise<boolean | void>;
  deleteDescription?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {children}
      {(onEdit || editHref) && (
        <Tooltip>
          <TooltipTrigger asChild>
            {editHref ? (
              <Button asChild size="icon-sm" variant="ghost" className="rounded-lg text-sage-700">
                <Link href={editHref} aria-label="ویرایش">
                  <Pencil className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button size="icon-sm" variant="ghost" className="rounded-lg text-sage-700" onClick={onEdit} aria-label="ویرایش">
                <Pencil className="size-4" />
              </Button>
            )}
          </TooltipTrigger>
          <TooltipContent>ویرایش</TooltipContent>
        </Tooltip>
      )}
      {onDelete && (
        <ConfirmButton
          trigger={
            <Button size="icon-sm" variant="ghost" className="rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700" aria-label="حذف">
              <Trash2 className="size-4" />
            </Button>
          }
          description={deleteDescription ?? "این عملیات قابل بازگشت نیست."}
          onConfirm={onDelete}
        />
      )}
    </div>
  );
}
