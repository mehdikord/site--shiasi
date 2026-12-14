import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleForm } from "@/components/admin/articles/article-form";
import { PageHeader } from "@/components/admin/page-header";
import { TourButton } from "@/components/admin/tour/tour-button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { saveArticleAction } from "../actions";
import { emptyArticle, loadArticleOptions } from "../data";

export const metadata: Metadata = { title: "مقاله‌ی جدید" };

export default function NewArticlePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader tour="articles-header" title="مقاله‌ی جدید" crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/articles", label: "مقالات" }, { label: "مقاله‌ی جدید" }]} actions={<TourButton tour="articles" />} />
      <Suspense
        fallback={
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Skeleton className="h-[720px] rounded-2xl" />
            <Skeleton className="h-[480px] rounded-2xl" />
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
  const [initial, options] = await Promise.all([emptyArticle(), loadArticleOptions()]);
  return <ArticleForm initial={initial} {...options} saveAction={saveArticleAction} />;
}
