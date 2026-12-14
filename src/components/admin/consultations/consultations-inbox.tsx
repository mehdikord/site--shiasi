"use client";

import { useState } from "react";
import { Check, Copy, Eye, Loader2, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { Field, textareaCls } from "@/components/admin/form/field";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalaliDateTime } from "@/lib/jalali";
import { consultationStatusMeta } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Status = keyof typeof consultationStatusMeta;

export type ConsultationRow = {
  id: number;
  name: string;
  phone: string;
  service: string | null;
  status: Status;
  adminNote: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  relative: string;
};

const STATUSES = Object.keys(consultationStatusMeta) as Status[];

export function ConsultationsInbox({
  rows,
  updateAction,
  statusAction,
  deleteAction,
}: {
  rows: ConsultationRow[];
  updateAction: (input: { id: number; status: Status; adminNote: string }) => Promise<ActionResult>;
  statusAction: (id: number, status: Status) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
}) {
  const [openId, setOpenId] = useState<number | null>(null);
  const current = rows.find((r) => r.id === openId) ?? null;
  const quick = useAction(statusAction);
  const del = useAction(deleteAction);

  return (
    <>
      <DataTable tour="consultations-table" className="min-w-[820px]">
        <thead>
          <tr>
            <Th>نام</Th>
            <Th>شماره تماس</Th>
            <Th>خدمت موردنظر</Th>
            <Th>زمان ثبت</Th>
            <Th>وضعیت</Th>
            <Th className="w-32">
              <span className="sr-only">عملیات</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const meta = consultationStatusMeta[r.status];
            return (
              <Tr key={r.id} className={cn(r.status === "pending" && "bg-amber-50/30")}>
                <Td tour={i === 0 ? "consultation-row-name" : undefined}>
                  <button type="button" data-tour={i === 0 ? "consultation-open" : undefined} onClick={() => setOpenId(r.id)} className="text-start font-semibold text-sage-950 hover:text-sage-700">
                    {r.name}
                  </button>
                  {r.adminNote && <p className="mt-0.5 line-clamp-1 max-w-56 text-xs text-sage-900/50">یادداشت: {r.adminNote}</p>}
                </Td>
                <Td tour={i === 0 ? "consultation-row-phone" : undefined}>
                  <a href={`tel:${r.phone}`} dir="ltr" className="inline-flex items-center gap-1.5 text-sm text-sage-800 tabular-nums hover:text-sage-950">
                    <Phone className="size-3.5 text-sage-500" />
                    {toFa(r.phone)}
                  </a>
                </Td>
                <Td tour={i === 0 ? "consultation-row-service" : undefined} className="text-sage-900/70">{r.service ?? <span className="text-sage-900/35">—</span>}</Td>
                <Td tour={i === 0 ? "consultation-row-time" : undefined} className="whitespace-nowrap">
                  <span className="block text-sm text-sage-900">{r.relative}</span>
                  <span className="text-xs text-sage-900/45">{formatJalaliDateTime(r.createdAt)}</span>
                </Td>
                <Td tour={i === 0 ? "consultation-row-status" : undefined}>
                  <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                </Td>
                <Td tour={i === 0 ? "consultation-row-actions" : undefined}>
                  <RowActions onDelete={async () => (await del.run(r.id)).ok} deleteDescription={`درخواست «${r.name}» برای همیشه حذف می‌شود.`}>
                    {r.status === "pending" && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            disabled={quick.pending}
                            className="rounded-lg text-emerald-700 hover:bg-emerald-50"
                            onClick={() => quick.run(r.id, "contacted")}
                            aria-label="علامت‌گذاری: تماس گرفته شد"
                          >
                            <Check className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>تماس گرفته شد</TooltipContent>
                      </Tooltip>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="icon-sm" variant="ghost" className="rounded-lg text-sage-700" onClick={() => setOpenId(r.id)} aria-label="مشاهده و پیگیری">
                          <Eye className="size-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>مشاهده و پیگیری</TooltipContent>
                    </Tooltip>
                  </RowActions>
                </Td>
              </Tr>
            );
          })}
        </tbody>
      </DataTable>

      <Sheet open={!!current} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent side="left" dir="rtl" className="w-full gap-0 p-0 sm:max-w-md">
          {current && <Detail key={current.id} row={current} updateAction={updateAction} deleteAction={deleteAction} onDone={() => setOpenId(null)} />}
        </SheetContent>
      </Sheet>
    </>
  );
}

function Detail({
  row,
  updateAction,
  deleteAction,
  onDone,
}: {
  row: ConsultationRow;
  updateAction: (input: { id: number; status: Status; adminNote: string }) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
  onDone: () => void;
}) {
  const [status, setStatus] = useState<Status>(row.status);
  const [note, setNote] = useState(row.adminNote ?? "");
  const [copied, setCopied] = useState(false);
  const save = useAction(updateAction, { onSuccess: onDone });

  return (
    <form
      className="flex h-full flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        save.run({ id: row.id, status, adminNote: note });
      }}
    >
      <SheetHeader className="border-b border-sage-900/[0.06] px-6 py-5 text-right">
        <SheetTitle className="text-base font-bold text-sage-950">{row.name}</SheetTitle>
        <SheetDescription className="text-xs">درخواست مشاوره · {formatJalaliDateTime(row.createdAt)}</SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
        <div data-tour="consultation-sheet-phone" className="flex items-center gap-2 rounded-xl bg-sage-50 p-3 ring-1 ring-sage-900/[0.05]">
          <a href={`tel:${row.phone}`} className="flex flex-1 items-center gap-2.5 text-sage-950">
            <span className="grid size-9 place-items-center rounded-lg bg-sage-800 text-white">
              <Phone className="size-4" />
            </span>
            <span className="flex flex-col">
              <span className="text-[11px] text-sage-900/50">تماس</span>
              <span dir="ltr" className="text-base font-bold tabular-nums">
                {toFa(row.phone)}
              </span>
            </span>
          </a>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="rounded-lg"
            aria-label="کپی شماره"
            onClick={async () => {
              await navigator.clipboard.writeText(row.phone).catch(() => {});
              setCopied(true);
              toast.success("شماره کپی شد.");
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
          </Button>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
          <dt className="text-sage-900/50">خدمت</dt>
          <dd className="text-sage-950">{row.service ?? "—"}</dd>
          <dt className="text-sage-900/50">آی‌پی</dt>
          <dd dir="ltr" className="text-left text-sage-900/70 tabular-nums">
            {row.ipAddress ?? "—"}
          </dd>
          {row.userAgent && (
            <>
              <dt className="text-sage-900/50">مرورگر</dt>
              <dd dir="ltr" className="line-clamp-2 text-left text-xs text-sage-900/55">
                {row.userAgent}
              </dd>
            </>
          )}
        </dl>

        <Field tour="consultation-sheet-status" label="وضعیت پیگیری">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-sage-900/[0.04] p-1" role="radiogroup" aria-label="وضعیت">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={status === s}
                onClick={() => setStatus(s)}
                className={cn(
                  "h-9 rounded-lg text-[13px] font-medium transition",
                  status === s ? "bg-white text-sage-950 shadow-sm ring-1 ring-sage-900/[0.06]" : "text-sage-900/60 hover:text-sage-950"
                )}
              >
                {consultationStatusMeta[s].label}
              </button>
            ))}
          </div>
        </Field>

        <Field tour="consultation-sheet-note" label="یادداشت داخلی" htmlFor="c-note" error={save.fieldErrors.adminNote} hint="فقط برای مدیران قابل مشاهده است.">
          <Textarea id="c-note" value={note} maxLength={5000} onChange={(e) => setNote(e.target.value)} className={cn(textareaCls, "min-h-36")} placeholder="نتیجه‌ی تماس، زمان پیشنهادی جلسه و ..." />
        </Field>
      </div>

      <div data-tour="consultation-sheet-footer" className="flex items-center gap-2 border-t border-sage-900/[0.06] bg-sage-50/50 px-6 py-4">
        <Button type="submit" disabled={save.pending} className="h-10 min-w-28 rounded-xl bg-sage-800 hover:bg-sage-900">
          {save.pending && <Loader2 className="size-4 animate-spin" />}
          ذخیره
        </Button>
        <div className="flex-1" />
        <ConfirmButton
          trigger={
            <Button type="button" variant="ghost" className="h-10 rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700">
              <Trash2 className="size-4" /> حذف
            </Button>
          }
          description={`درخواست «${row.name}» برای همیشه حذف می‌شود.`}
          onConfirm={async () => {
            const res = await deleteAction(row.id);
            if (res.ok) {
              toast.success(res.message ?? "حذف شد.");
              onDone();
            } else toast.error(res.error);
            return res.ok;
          }}
        />
      </div>
    </form>
  );
}
