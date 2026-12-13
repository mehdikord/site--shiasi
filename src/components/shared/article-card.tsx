import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Clock } from "lucide-react";
import type { ArticleSummary } from "@/lib/public-types";
import { cn } from "@/lib/utils";

export function ArticleCard({
  article,
  size = "md",
  className,
}: {
  article: ArticleSummary;
  size?: "md" | "lg";
  className?: string;
}) {
  const lg = size === "lg";
  return (
    <Link
      href={`/blog/${article.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[1.75rem]",
        lg ? "min-h-[460px] justify-end" : "",
        className
      )}
    >
      {lg ? (
        <>
          <Image
            src={article.image}
            alt={article.title}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.4s] ease-calm group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sage-950/90 via-sage-950/30 to-transparent" />
          <div className="relative flex flex-col gap-3 p-7 text-white md:p-9">
            <Meta article={article} light />
            <h3 className="text-2xl leading-[1.6] font-extrabold md:text-3xl">{article.title}</h3>
            <p className="line-clamp-2 max-w-xl text-sm leading-7 text-white/75">{article.excerpt}</p>
            <ReadMore light />
          </div>
        </>
      ) : (
        <div className="flex h-full flex-col gap-4 rounded-[1.75rem] bg-white p-2.5 ring-1 ring-sage-100 transition-shadow duration-500 group-hover:shadow-[0_24px_60px_-30px_rgba(30,70,64,0.35)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.35rem]">
            <Image
              src={article.image}
              alt={article.title}
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="object-cover transition-transform duration-[1.2s] ease-calm group-hover:scale-105"
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 px-3 pb-3">
            <Meta article={article} />
            <h3 className="line-clamp-2 text-lg leading-8 font-bold text-sage-950">{article.title}</h3>
            <p className="line-clamp-2 text-sm leading-7 text-sage-900/60">{article.excerpt}</p>
            <div className="mt-auto pt-1">
              <ReadMore />
            </div>
          </div>
        </div>
      )}
    </Link>
  );
}

function Meta({ article, light }: { article: ArticleSummary; light?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 text-xs", light ? "text-white/75" : "text-sage-900/55")}>
      <span
        className={cn(
          "rounded-full px-2.5 py-1 font-semibold",
          light ? "bg-white/15 text-white backdrop-blur" : "bg-lavender-100 text-lavender-700"
        )}
      >
        {article.category}
      </span>
      <span>{article.date}</span>
      <span className="flex items-center gap-1">
        <Clock className="size-3.5" />
        {article.readTime}
      </span>
    </div>
  );
}

function ReadMore({ light }: { light?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-semibold",
        light ? "text-sage-200" : "text-sage-700"
      )}
    >
      ادامه‌ی مطلب
      <ArrowUpLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1 group-hover:-translate-y-1" />
    </span>
  );
}
