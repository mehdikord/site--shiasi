"use client";

import Image from "next/image";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { serviceIconLabel } from "@/lib/labels";
import type { ServiceRow } from "./types";

export function ServicesTable({
  rows,
  toggleAction,
  deleteAction,
}: {
  rows: ServiceRow[];
  toggleAction: (id: number, value: boolean) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
}) {
  const toggle = useAction(toggleAction);
  const del = useAction(deleteAction);

  return (
    <DataTable className="min-w-[820px]">
      <thead>
        <tr>
          <Th>خدمت</Th>
          <Th>آیکن</Th>
          <Th>نحوه‌ی ارائه</Th>
          <Th className="text-center">ترتیب</Th>
          <Th>وضعیت</Th>
          <Th>آخرین تغییر</Th>
          <Th className="w-24">
            <span className="sr-only">عملیات</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <Tr key={r.id}>
            <Td>
              <div className="flex items-center gap-3">
                <Link href={`/admins/services/${r.id}`} className="relative block size-12 shrink-0 overflow-hidden rounded-xl bg-sage-100 ring-1 ring-sage-900/[0.06]">
                  {r.imageUrl ? (
                    <Image src={r.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-sage-400">
                      <HeartHandshake className="size-5" />
                    </span>
                  )}
                </Link>
                <div className="min-w-0">
                  <Link href={`/admins/services/${r.id}`} className="line-clamp-1 font-semibold text-sage-950 hover:text-sage-700">
                    {r.title}
                  </Link>
                  <p dir="ltr" className="mt-0.5 truncate text-right text-xs text-sage-900/45">
                    {r.slug}
                  </p>
                </div>
              </div>
            </Td>
            <Td className="text-xs whitespace-nowrap text-sage-900/70">{serviceIconLabel[r.icon]}</Td>
            <Td>
              <div className="flex flex-wrap gap-1.5">
                {r.inPerson && (
                  <StatusBadge tone="blue" dot={false}>
                    حضوری
                  </StatusBadge>
                )}
                {r.online && (
                  <StatusBadge tone="violet" dot={false}>
                    آنلاین
                  </StatusBadge>
                )}
                {!r.inPerson && !r.online && <span className="text-xs text-sage-900/40">—</span>}
              </div>
            </Td>
            <Td className="text-center text-sage-900/60 tabular-nums">{toFa(r.sortOrder)}</Td>
            <Td>
              <div className="flex items-center gap-2.5">
                <Switch
                  checked={r.isActive}
                  disabled={toggle.pending}
                  onCheckedChange={(v) => toggle.run(r.id, v)}
                  aria-label={r.isActive ? "غیرفعال کردن" : "فعال کردن"}
                  className="data-checked:bg-sage-600"
                />
                <StatusBadge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "فعال" : "غیرفعال"}</StatusBadge>
              </div>
            </Td>
            <Td className="text-xs whitespace-nowrap text-sage-900/55">{formatJalali(r.updatedAt)}</Td>
            <Td>
              <RowActions
                editHref={`/admins/services/${r.id}`}
                onDelete={async () => (await del.run(r.id)).ok}
                deleteDescription={`خدمت «${r.title}» برای همیشه حذف می‌شود. درخواست‌های مشاوره‌ی ثبت‌شده برای آن باقی می‌مانند.`}
              />
            </Td>
          </Tr>
        ))}
      </tbody>
    </DataTable>
  );
}
