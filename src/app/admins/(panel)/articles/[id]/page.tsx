import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleForm } from "@/components/admin/articles/article-form";
import { PageHeader } from "@/components/admin/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/server/admin-auth";
import { saveArticleAction } from "../actions";
import { loadArticle, loadArticleOptions } from "../data";

export const metadata: Metadata = { title: "ویرایش مقاله" };

export default function EditArticlePage({ params }: PageProps<"/admins/articles/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ویرایش مقاله" crumbs={[{ href: "/admins", label: "داشبورد" }, { href: "/admins/articles", label: "مقالات" }, { label: "ویرایش" }]} />
      <Suspense
        fallback={
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Skeleton className="h-[720px] rounded-2xl" />
            <Skeleton className="h-[480px] rounded-2xl" />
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
  const [article, options] = await Promise.all([loadArticle(BigInt(raw)), loadArticleOptions()]);
  if (!article) notFound();
  return <ArticleForm key={article.id} initial={article} {...options} saveAction={saveArticleAction} />;
}
