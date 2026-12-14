"use client";

import { useState } from "react";
import { Award, BadgeCheck, BarChart3, Briefcase, GraduationCap, Plus } from "lucide-react";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { EmptyState } from "@/components/admin/empty-state";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SelectField } from "@/components/admin/form/select-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { RowActions } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { formatNumber, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { RESUME_CONFIG, type ResumeKind, type ResumeRow } from "./config";

const ICONS = { education: GraduationCap, experience: Briefcase, credentials: BadgeCheck, honors: Award, stats: BarChart3 } as const;

type Values = Record<string, string | number>;

export function ResumeManager({
  kind,
  rows,
  saveAction,
  deleteAction,
}: {
  kind: ResumeKind;
  rows: ResumeRow[];
  saveAction: (kind: ResumeKind, input: { id?: number; values: Record<string, unknown> }) => Promise<ActionResult>;
  deleteAction: (kind: ResumeKind, id: number) => Promise<ActionResult>;
}) {
  const config = RESUME_CONFIG[kind];
  const Icon = ICONS[kind];

  const blank = (): Values => {
    const v: Values = {};
    for (const f of config.fields) v[f.key] = f.type === "number" ? (f.key === "sortOrder" ? rows.length : "") : f.type === "select" ? (f.options?.[0]?.value ?? "") : "";
    return v;
  };

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<Values>(blank);

  const save = useAction(saveAction, { onSuccess: () => setOpen(false) });
  const del = useAction(deleteAction);
  const fe = save.fieldErrors;

  const openCreate = () => {
    setEditingId(null);
    setValues(blank());
    save.setFieldErrors({});
    setOpen(true);
  };
  const openEdit = (r: ResumeRow) => {
    const v: Values = {};
    for (const f of config.fields) v[f.key] = r.values[f.key] ?? "";
    setEditingId(r.id);
    setValues(v);
    save.setFieldErrors({});
    setOpen(true);
  };

  const display = (key: string, value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === "") return <span className="text-sage-900/30">—</span>;
    const field = config.fields.find((f) => f.key === key);
    if (field?.type === "select") return field.options?.find((o) => o.value === value)?.label ?? String(value);
    return typeof value === "number" ? toFa(value) : value;
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-xs leading-6 text-sage-900/55">{config.description}</p>
        <Button data-tour="resume-create" onClick={openCreate} className="h-10 shrink-0 rounded-xl bg-sage-800 hover:bg-sage-900">
          <Plus className="size-4" /> افزودن {config.singular}
        </Button>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Icon}
          title={config.emptyTitle}
          description={config.emptyDescription}
          action={
            <Button data-tour="resume-create" onClick={openCreate} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Plus className="size-4" /> افزودن {config.singular}
            </Button>
          }
        />
      ) : (
        <DataTable tour="resume-table">
          <thead>
            <tr>
              {config.columns.map((c) => (
                <Th key={c.key}>{c.label}</Th>
              ))}
              <Th className="text-center">ترتیب</Th>
              <Th className="w-24">
                <span className="sr-only">عملیات</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <Tr key={r.id}>
                {config.columns.map((c, i) => (
                  <Td key={c.key} tour={i === 0 && ri === 0 ? "resume-row-primary" : undefined} className={cn(i > 0 && "text-[13px] text-sage-900/65")}>
                    {i === 0 ? (
                      <button type="button" onClick={() => openEdit(r)} className="text-start font-semibold text-sage-950 hover:text-sage-700">
                        {String(r.values[c.key] ?? "")}
                      </button>
                    ) : kind === "stats" && c.key === "value" ? (
                      <span dir="ltr" className="font-bold text-sage-950 tabular-nums">
                        {formatNumber(Number(r.values.value))}
                        {r.values.suffix ? String(r.values.suffix) : ""}
                      </span>
                    ) : (
                      display(c.key, r.values[c.key])
                    )}
                  </Td>
                ))}
                <Td tour={ri === 0 ? "resume-row-sort" : undefined} className="text-center text-sage-900/60 tabular-nums">{toFa(Number(r.values.sortOrder ?? 0))}</Td>
                <Td tour={ri === 0 ? "resume-row-actions" : undefined}>
                  <RowActions
                    onEdit={() => openEdit(r)}
                    onDelete={async () => (await del.run(kind, r.id)).ok}
                    deleteDescription={`«${String(r.values[config.columns[0].key] ?? "")}» برای همیشه حذف می‌شود.`}
                  />
                </Td>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={editingId ? `ویرایش ${config.singular}` : `${config.singular} جدید`}
        icon={Icon}
        pending={save.pending}
        onSubmit={() => {
          const payload: Record<string, unknown> = {};
          for (const f of config.fields) {
            const v = values[f.key];
            payload[f.key] = f.type === "number" ? (v === "" ? (f.key === "sortOrder" ? 0 : undefined) : Number(v)) : v;
          }
          save.run(kind, { ...(editingId ? { id: editingId } : {}), values: payload });
        }}
      >
        <div data-tour="resume-fields" className="grid gap-5 sm:grid-cols-2">
          {config.fields.map((f, i) => {
            const id = `rs-${f.key}`;
            const value = values[f.key] ?? "";
            const set = (v: string | number) => setValues((s) => ({ ...s, [f.key]: v }));
            return (
              <Field key={f.key} label={f.label} htmlFor={id} required={f.required} error={fe[f.key]} hint={f.hint} tour={i === 0 ? "resume-field-first" : f.key === "sortOrder" ? "resume-field-sort" : undefined} className={f.half ? undefined : "sm:col-span-2"}>
                {f.type === "textarea" ? (
                  <Textarea id={id} value={String(value)} maxLength={f.maxLength} onChange={(e) => set(e.target.value)} className={textareaCls} aria-invalid={!!fe[f.key] || undefined} />
                ) : f.type === "select" ? (
                  <SelectField id={id} value={String(value) || null} onChange={set} options={f.options ?? []} invalid={!!fe[f.key]} />
                ) : (
                  <Input
                    id={id}
                    autoFocus={i === 0}
                    type={f.type === "number" ? "number" : "text"}
                    inputMode={f.type === "number" ? "numeric" : undefined}
                    min={f.type === "number" ? 0 : undefined}
                    dir={f.type === "number" || f.ltr ? "ltr" : undefined}
                    value={value}
                    maxLength={f.maxLength}
                    placeholder={f.placeholder}
                    onChange={(e) => set(e.target.value)}
                    className={inputCls}
                    aria-invalid={!!fe[f.key] || undefined}
                  />
                )}
              </Field>
            );
          })}
        </div>
      </FormDialog>
    </>
  );
}
