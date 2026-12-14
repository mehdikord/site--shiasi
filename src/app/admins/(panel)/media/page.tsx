import type { Metadata } from "next";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { MediaBrowser } from "@/components/admin/media/media-browser";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "رسانه" };

export default function MediaPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        tour="media-header"
        title="کتابخانه‌ی رسانه"
        description="تصاویر، ویدیوهای پیش‌نمایش و فایل‌های عمومی سایت را پوشه‌بندی و مدیریت کنید. آدرس هر فایل بر اساس پوشه‌ها ساخته می‌شود؛ مثلاً /products/images/image.png"
        crumbs={[{ href: "/admins", label: "داشبورد" }, { label: "رسانه" }]}
        actions={<TourButton tour="media" />}
      />
      <Panel tour="media-panel" className="p-4 md:p-5">
        <AdminOnly fallback={<Skeleton className="h-[480px] w-full rounded-xl" />}>
          <MediaBrowser mode="manage" />
        </AdminOnly>
      </Panel>
    </div>
  );
}
