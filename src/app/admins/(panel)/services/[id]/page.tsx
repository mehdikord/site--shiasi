import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { ServiceForm } from "@/components/admin/services/service-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { saveServiceAction } from "../actions";
import { loadService } from "../data";

export const metadata: Metadata = { title: "ویرایش خدمت" };

export default function EditServicePage({ params }: PageProps<"/admins/services/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense
        fallback={
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-40 rounded-full" />
              <Skeleton className="h-8 w-64 rounded-xl" />
            </div>
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <Skeleton className="h-[560px] rounded-2xl" />
              <Skeleton className="h-[420px] rounded-2xl" />
            </div>
          </div>
        }
      >
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const raw = (await params).id;
  if (!/^\d{1,18}$/.test(raw) || raw === "0") notFound();
  const service = await loadService(BigInt(raw));
  if (!service) notFound();
  return (
    <>
      <PageHeader title={service.title} crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/services", label: "خدمات" }, { label: "ویرایش" }]} />
      <ServiceForm key={service.id} initial={service} saveAction={saveServiceAction} />
    </>
  );
}
