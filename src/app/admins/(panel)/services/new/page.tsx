import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { ServiceForm } from "@/components/admin/services/service-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { saveServiceAction } from "../actions";
import { emptyService } from "../data";

export const metadata: Metadata = { title: "خدمت جدید" };

export default function NewServicePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader tour="services-header" title="خدمت جدید" crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/services", label: "خدمات" }, { label: "خدمت جدید" }]} actions={<TourButton tour="services" />} />
      <Suspense
        fallback={
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Skeleton className="h-[560px] rounded-2xl" />
            <Skeleton className="h-[420px] rounded-2xl" />
          </div>
        }
      >
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  await requireAdmin();
  return <ServiceForm initial={emptyService()} saveAction={saveServiceAction} />;
}
