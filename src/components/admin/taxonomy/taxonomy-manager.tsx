"use client";

import { useState, type ReactNode } from "react";
import { ExternalLink, FolderTree, Plus, Search, Shapes, Tags } from "lucide-react";
import { EmptyState } from "@/components/admin/empty-state";
import { SearchInput } from "@/components/admin/data/search-input";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SlugInput } from "@/components/admin/form/slug-input";
import { SwitchField } from "@/components/admin/form/switch-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import type { TaxonomyFeatures, TaxonomyInput, TaxonomyRow } from "./types";

const ICONS = { folder: FolderTree, shapes: Shapes, tags: Tags } as const;

type Labels = { singular: string; countUnit: string; emptyTitle: string; emptyDescription: string };

const blank = (): Required<Omit<TaxonomyInput, "id">> => ({
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
  isActive: true,
  seoTitle: "",
  seoDescription: "",
});

export function TaxonomyManager({
  rows,
  features,
  labels,
  icon,
  publicPrefix,
  searching,
  saveAction,
  deleteAction,
  footer,
}: {
  rows: TaxonomyRow[];
  features: TaxonomyFeatures;
  labels: Labels;
  icon: keyof typeof ICONS;
  /** Public URL prefix; the slug is appended (shown as a link). */
  publicPrefix?: string;
  searching?: boolean;
  saveAction: (input: TaxonomyInput) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(blank);
  const [slugTouched, setSlugTouched] = useState(false);

  const save = useAction(saveAction, { onSuccess: () => setOpen(false) });
  const del = useAction(deleteAction);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditingId(null);
    setForm(blank());
    setSlugTouched(false);
    save.setFieldErrors({});
    setOpen(true);
  };
  const openEdit = (r: TaxonomyRow) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      slug: r.slug,
      description: r.description ?? "",
      sortOrder: r.sortOrder,
      isActive: r.isActive,
      seoTitle: r.seoTitle ?? "",
      seoDescription: r.seoDescription ?? "",
    });
    setSlugTouched(true);
    save.setFieldErrors({});
    setOpen(true);
  };

  const submit = () => {
    const input: TaxonomyInput = { name: form.name, slug: slugTouched ? form.slug : "" };
    if (editingId) input.id = editingId;
    if (features.description) input.description = form.description;
    if (features.sortOrder) input.sortOrder = Number(form.sortOrder) || 0;
    if (features.active) input.isActive = form.isActive;
    if (features.seo) {
      input.seoTitle = form.seoTitle;
      input.seoDescription = form.seoDescription;
    }
    save.run(input);
  };

  const fe = save.fieldErrors;
  const Icon = ICONS[icon];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder={`جست‌وجوی ${labels.singular}...`} tour="taxonomy-search" />
        <Button data-tour="taxonomy-create" onClick={openCreate} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
          <Plus className="size-4" />
          افزودن {labels.singular}
        </Button>
      </div>

      {rows.length === 0 ? (
        searching ? (
          <EmptyState icon={Search} title="موردی پیدا نشد" description="عبارت دیگری را جست‌وجو کنید." />
        ) : (
          <EmptyState
            icon={Icon}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
            action={
              <Button data-tour="taxonomy-create" onClick={openCreate} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Plus className="size-4" />
                افزودن {labels.singular}
              </Button>
            }
          />
        )
      ) : (
        <DataTable tour="taxonomy-table">
          <thead>
            <tr>
              <Th>نام</Th>
              <Th>نامک</Th>
              <Th className="text-center">{labels.countUnit}</Th>
              {features.sortOrder && <Th className="text-center">ترتیب</Th>}
              {features.active && <Th>وضعیت</Th>}
              <Th>آخرین تغییر</Th>
              <Th className="w-24">
                <span className="sr-only">عملیات</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <Tr key={r.id}>
                <Td tour={i === 0 ? "taxonomy-row-name" : undefined}>
                  <button type="button" onClick={() => openEdit(r)} className="text-start font-semibold text-sage-950 hover:text-sage-700">
                    {r.name}
                  </button>
                  {features.description && r.description && <p className="mt-0.5 line-clamp-1 max-w-sm text-xs text-sage-900/50">{r.description}</p>}
                </Td>
                <Td tour={i === 0 ? "taxonomy-row-slug" : undefined}>
                  {publicPrefix ? (
                    <a
                      href={`${publicPrefix}${encodeURIComponent(r.slug)}`}
                      target="_blank"
                      rel="noreferrer"
                      dir="ltr"
                      className="inline-flex max-w-52 items-center gap-1 truncate text-xs text-sage-700 hover:text-sage-950"
                    >
                      <span className="truncate">{r.slug}</span>
                      <ExternalLink className="size-3 shrink-0 opacity-60" />
                    </a>
                  ) : (
                    <span dir="ltr" className="text-xs text-sage-700">
                      {r.slug}
                    </span>
                  )}
                </Td>
                <Td tour={i === 0 ? "taxonomy-row-count" : undefined} className="text-center tabular-nums">{toFa(r.count)}</Td>
                {features.sortOrder && <Td tour={i === 0 ? "taxonomy-row-sort" : undefined} className="text-center text-sage-900/60 tabular-nums">{toFa(r.sortOrder)}</Td>}
                {features.active && (
                  <Td tour={i === 0 ? "taxonomy-row-status" : undefined}>
                    <StatusBadge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "فعال" : "غیرفعال"}</StatusBadge>
                  </Td>
                )}
                <Td tour={i === 0 ? "taxonomy-row-updated" : undefined} className="text-xs whitespace-nowrap text-sage-900/55">{formatJalali(r.updatedAt)}</Td>
                <Td tour={i === 0 ? "taxonomy-row-actions" : undefined}>
                  <RowActions
                    onEdit={() => openEdit(r)}
                    onDelete={async () => (await del.run(r.id)).ok}
                    deleteDescription={
                      r.count > 0 ? (
                        <>
                          «{r.name}» در {toFa(r.count)} {labels.countUnit} استفاده شده است.
                          {features.active ? " به‌جای حذف می‌توانید آن را غیرفعال کنید." : " ابتدا آن را از موارد مرتبط جدا کنید."}
                        </>
                      ) : (
                        <>«{r.name}» برای همیشه حذف می‌شود.</>
                      )
                    }
                  />
                </Td>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      )}

      {footer}

      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={editingId ? `ویرایش ${labels.singular}` : `${labels.singular} جدید`}
        icon={Icon}
        pending={save.pending}
        onSubmit={submit}
        size={features.seo ? "lg" : "md"}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="نام" htmlFor="tx-name" required error={fe.name} tour="taxonomy-field-name">
            <Input id="tx-name" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={150} autoFocus className={inputCls} aria-invalid={!!fe.name || undefined} />
          </Field>
          <Field label="نامک (Slug)" htmlFor="tx-slug" error={fe.slug} hint={slugTouched ? undefined : "به‌صورت خودکار از نام ساخته می‌شود."} tour="taxonomy-field-slug">
            <SlugInput
              id="tx-slug"
              value={form.slug}
              onChange={(v) => set("slug", v)}
              source={form.name}
              touched={slugTouched}
              onTouchedChange={setSlugTouched}
              invalid={!!fe.slug}
            />
          </Field>
        </div>

        {features.description && (
          <Field label="توضیحات" htmlFor="tx-desc" error={fe.description} tour="taxonomy-field-desc">
            <Textarea id="tx-desc" value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={2000} className={textareaCls} />
          </Field>
        )}

        {(features.sortOrder || features.active) && (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            {features.sortOrder && (
              <Field label="ترتیب نمایش" htmlFor="tx-sort" error={fe.sortOrder} hint="عدد کوچک‌تر، زودتر نمایش داده می‌شود." tour="taxonomy-field-sort">
                <Input
                  id="tx-sort"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  dir="ltr"
                  value={form.sortOrder}
                  onChange={(e) => set("sortOrder", Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
            )}
            {features.active && (
              <div className="sm:pt-7">
                <SwitchField checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} label="فعال" description="در سایت نمایش داده شود" tour="taxonomy-field-active" />
              </div>
            )}
          </div>
        )}

        {features.seo && (
          <fieldset data-tour="taxonomy-seo" className="flex flex-col gap-4 rounded-xl border border-sage-900/[0.08] bg-sage-50/40 p-4">
            <legend className="px-1 text-xs font-bold text-sage-900/70">سئو (اختیاری)</legend>
            <Field label="عنوان سئو" htmlFor="tx-seo-title" error={fe.seoTitle} aside={<Counter value={form.seoTitle} max={70} />}>
              <Input id="tx-seo-title" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} maxLength={255} className={inputCls} placeholder={form.name} />
            </Field>
            <Field label="توضیحات متا" htmlFor="tx-seo-desc" error={fe.seoDescription} aside={<Counter value={form.seoDescription} max={160} />}>
              <Textarea id="tx-seo-desc" value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} maxLength={500} className={textareaCls} />
            </Field>
          </fieldset>
        )}
      </FormDialog>
    </>
  );
}

export function Counter({ value, max }: { value: string; max: number }) {
  const n = value.length;
  return <span className={`text-[11px] tabular-nums ${n > max ? "text-amber-600" : "text-sage-900/40"}`}>{toFa(n)} / {toFa(max)}</span>;
}
