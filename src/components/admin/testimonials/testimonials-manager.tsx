"use client";

import { useState } from "react";
import Image from "next/image";
import { MessagesSquare, Plus, Search, Star } from "lucide-react";
import { SearchInput } from "@/components/admin/data/search-input";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { EmptyState } from "@/components/admin/empty-state";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SwitchField } from "@/components/admin/form/switch-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { MediaField, type MediaValue } from "@/components/admin/media/media-picker";
import { RowActions } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { RatingInput } from "./rating-input";
import type { TestimonialInput, TestimonialRow } from "./types";

type FormState = { name: string; role: string; avatar: MediaValue; content: string; rating: number; sortOrder: number; isActive: boolean };

const blank = (): FormState => ({ name: "", role: "", avatar: null, content: "", rating: 5, sortOrder: 0, isActive: true });

export function TestimonialsManager({
  rows,
  searching,
  saveAction,
  toggleAction,
  deleteAction,
}: {
  rows: TestimonialRow[];
  searching: boolean;
  saveAction: (input: TestimonialInput) => Promise<ActionResult>;
  toggleAction: (id: number, value: boolean) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(blank);

  const save = useAction(saveAction, { onSuccess: () => setOpen(false) });
  const toggle = useAction(toggleAction);
  const del = useAction(deleteAction);
  const fe = save.fieldErrors;
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditingId(null);
    setForm(blank());
    save.setFieldErrors({});
    setOpen(true);
  };
  const openEdit = (r: TestimonialRow) => {
    setEditingId(r.id);
    setForm({ name: r.name, role: r.role ?? "", avatar: r.avatar, content: r.content, rating: r.rating, sortOrder: r.sortOrder, isActive: r.isActive });
    save.setFieldErrors({});
    setOpen(true);
  };
  const submit = () => {
    const { avatar, ...rest } = form;
    save.run({ ...rest, sortOrder: Number(rest.sortOrder) || 0, avatarId: avatar?.id ?? null, ...(editingId ? { id: editingId } : {}) });
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput placeholder="جست‌وجوی نام یا متن نظر..." tour="testimonials-search" />
        <Button data-tour="testimonial-create" onClick={openCreate} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
          <Plus className="size-4" /> افزودن نظر
        </Button>
      </div>

      {rows.length === 0 ? (
        searching ? (
          <EmptyState icon={Search} title="نظری پیدا نشد" description="عبارت دیگری را جست‌وجو کنید." />
        ) : (
          <EmptyState
            icon={MessagesSquare}
            title="هنوز نظری ثبت نشده"
            description="نظرات و تجربه‌های مراجعان (با رضایت خودشان) را اینجا اضافه کنید."
            action={
              <Button data-tour="testimonial-create" onClick={openCreate} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Plus className="size-4" /> افزودن نظر
              </Button>
            }
          />
        )
      ) : (
        <DataTable tour="testimonials-table" className="min-w-[780px]">
          <thead>
            <tr>
              <Th>مراجع</Th>
              <Th>متن نظر</Th>
              <Th>امتیاز</Th>
              <Th className="text-center">ترتیب</Th>
              <Th>نمایش</Th>
              <Th className="w-24">
                <span className="sr-only">عملیات</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <Tr key={r.id}>
                <Td tour={i === 0 ? "testimonials-row-name" : undefined}>
                  <div className="flex items-center gap-3">
                    <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-lavender-100 text-sm font-bold text-lavender-700 ring-1 ring-sage-900/[0.06]">
                      {r.avatar ? <Image src={r.avatar.url} alt="" fill sizes="40px" className="object-cover" /> : r.name.trim().charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <button type="button" onClick={() => openEdit(r)} className="block truncate text-start font-semibold text-sage-950 hover:text-sage-700">
                        {r.name}
                      </button>
                      {r.role && <p className="truncate text-xs text-sage-900/50">{r.role}</p>}
                    </div>
                  </div>
                </Td>
                <Td tour={i === 0 ? "testimonials-row-content" : undefined}>
                  <p className="line-clamp-2 max-w-md text-[13px] leading-6 text-sage-900/70">{r.content}</p>
                </Td>
                <Td tour={i === 0 ? "testimonials-row-rating" : undefined}>
                  <span className="flex items-center gap-0.5" aria-label={`${toFa(r.rating)} از ۵`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={n <= r.rating ? "size-3.5 fill-amber-400 text-amber-400" : "size-3.5 text-sage-900/15"} />
                    ))}
                  </span>
                </Td>
                <Td tour={i === 0 ? "testimonials-row-sort" : undefined} className="text-center text-sage-900/60 tabular-nums">{toFa(r.sortOrder)}</Td>
                <Td tour={i === 0 ? "testimonials-row-visible" : undefined}>
                  <Switch
                    checked={r.isActive}
                    disabled={toggle.pending}
                    onCheckedChange={(v) => toggle.run(r.id, v)}
                    aria-label={r.isActive ? "پنهان کردن از سایت" : "نمایش در سایت"}
                    className="data-checked:bg-sage-600"
                  />
                </Td>
                <Td tour={i === 0 ? "testimonials-row-actions" : undefined}>
                  <RowActions onEdit={() => openEdit(r)} onDelete={async () => (await del.run(r.id)).ok} deleteDescription={`نظر «${r.name}» برای همیشه حذف می‌شود.`} />
                </Td>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <FormDialog open={open} onOpenChange={setOpen} title={editingId ? "ویرایش نظر" : "نظر جدید"} icon={MessagesSquare} pending={save.pending} onSubmit={submit} size="lg">
        <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
          <div className="flex flex-col gap-5">
            <Field label="نام" htmlFor="t-name" required error={fe.name} hint="برای حفظ حریم خصوصی می‌توانید از نام کوچک یا حروف اول استفاده کنید." tour="testimonial-field-name">
              <Input id="t-name" autoFocus value={form.name} maxLength={100} onChange={(e) => set("name", e.target.value)} className={inputCls} aria-invalid={!!fe.name || undefined} />
            </Field>
            <Field label="عنوان / توضیح" htmlFor="t-role" error={fe.role} hint="مثلاً «مراجع زوج‌درمانی» یا «شرکت‌کننده‌ی دوره‌ی CBT»" tour="testimonial-field-role">
              <Input id="t-role" value={form.role} maxLength={150} onChange={(e) => set("role", e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="تصویر (اختیاری)" error={fe.avatarId} tour="testimonial-field-avatar">
            <MediaField value={form.avatar} onChange={(v) => set("avatar", v)} aspect="aspect-square" label="انتخاب" />
          </Field>
        </div>
        <Field label="متن نظر" htmlFor="t-content" required error={fe.content} aside={<span className="text-[11px] text-sage-900/40 tabular-nums">{toFa(form.content.length)} / {toFa(3000)}</span>} tour="testimonial-field-content">
          <Textarea id="t-content" value={form.content} maxLength={3000} onChange={(e) => set("content", e.target.value)} className={`${textareaCls} min-h-32`} aria-invalid={!!fe.content || undefined} />
        </Field>
        <Field label="امتیاز" error={fe.rating} tour="testimonial-field-rating">
          <RatingInput value={form.rating} onChange={(v) => set("rating", v)} />
        </Field>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Field label="ترتیب نمایش" htmlFor="t-sort" error={fe.sortOrder} hint="عدد کوچک‌تر، زودتر نمایش داده می‌شود." tour="testimonial-field-sort">
            <Input id="t-sort" type="number" inputMode="numeric" min={0} dir="ltr" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className={inputCls} />
          </Field>
          <div className="sm:pt-7">
            <SwitchField checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} label="نمایش در سایت" tour="testimonial-field-visible" />
          </div>
        </div>
      </FormDialog>
    </>
  );
}
