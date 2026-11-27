"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDownWideNarrow, LayoutGrid, Search, SlidersHorizontal, X } from "lucide-react";
import { CourseCard } from "@/components/shared/course-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { courseCategories, courses, type Course, type CourseCategory } from "@/lib/data/courses";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const sorts = {
  newest: { label: "جدیدترین", fn: (a: Course, b: Course) => b.publishedAt.localeCompare(a.publishedAt) },
  popular: { label: "محبوب‌ترین", fn: (a: Course, b: Course) => b.students - a.students },
  rating: { label: "بیشترین امتیاز", fn: (a: Course, b: Course) => b.rating - a.rating },
  cheap: { label: "ارزان‌ترین", fn: (a: Course, b: Course) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price) },
  expensive: { label: "گران‌ترین", fn: (a: Course, b: Course) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price) },
} as const;
type SortKey = keyof typeof sorts;

const levels = ["مقدماتی", "متوسط", "پیشرفته"] as const;
const formats = ["ویدیویی", "آنلاین زنده", "حضوری"] as const;

export function CoursesExplorer() {
  const router = useRouter();
  const params = useSearchParams();
  const paramCat = params.get("category");
  const category: CourseCategory | "all" = courseCategories.some((c) => c.slug === paramCat)
    ? (paramCat as CourseCategory)
    : "all";

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string>("all");
  const [format, setFormat] = useState<string>("all");
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [sort, setSort] = useState<SortKey>("newest");

  const setCategory = (slug: CourseCategory | "all") => {
    const url = slug === "all" ? "/courses" : `/courses?category=${slug}`;
    router.replace(url, { scroll: false });
  };

  const result = useMemo(() => {
    const q = query.trim();
    return courses
      .filter((c) => category === "all" || c.category === category)
      .filter((c) => level === "all" || c.level === level)
      .filter((c) => format === "all" || c.format === format)
      .filter((c) => !onlyDiscount || !!c.salePrice)
      .filter((c) => !q || c.title.includes(q) || c.subtitle.includes(q) || c.description.includes(q))
      .sort(sorts[sort].fn);
  }, [category, level, format, onlyDiscount, query, sort]);

  const countFor = (slug: CourseCategory | "all") =>
    slug === "all" ? courses.length : courses.filter((c) => c.category === slug).length;

  const hasFilters = category !== "all" || level !== "all" || format !== "all" || onlyDiscount || query;

  const reset = () => {
    setQuery("");
    setLevel("all");
    setFormat("all");
    setOnlyDiscount(false);
    setCategory("all");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Category pills */}
      <div data-lenis-prevent className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {[{ slug: "all" as const, label: "همه دوره‌ها" }, ...courseCategories].map((c) => (
          <button
            key={c.slug}
            onClick={() => setCategory(c.slug)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300",
              category === c.slug
                ? "border-sage-700 bg-sage-700 text-white shadow-[0_10px_24px_-12px_rgba(48,90,80,0.7)]"
                : "border-sage-200 bg-white text-sage-800 hover:border-sage-400"
            )}
          >
            {c.label}
            <span
              className={cn(
                "grid min-w-6 place-items-center rounded-full px-1.5 text-[11px]",
                category === c.slug ? "bg-white/20" : "bg-sage-100 text-sage-700"
              )}
            >
              {toFa(countFor(c.slug))}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="grid gap-3 rounded-[1.75rem] bg-white p-3 ring-1 ring-sage-100 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] md:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در دوره‌ها..."
            className="h-12 rounded-2xl border-sage-100 bg-sand-50 ps-11"
          />
        </div>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-full rounded-2xl border-sage-100 bg-sand-50 data-[size=default]:h-12">
            <SlidersHorizontal className="size-4 text-sage-500" />
            <SelectValue placeholder="سطح" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه سطوح</SelectItem>
            {levels.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={format} onValueChange={setFormat}>
          <SelectTrigger className="w-full rounded-2xl border-sage-100 bg-sand-50 data-[size=default]:h-12">
            <LayoutGrid className="size-4 text-sage-500" />
            <SelectValue placeholder="نوع برگزاری" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه انواع برگزاری</SelectItem>
            {formats.map((f) => (
              <SelectItem key={f} value={f}>
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-full rounded-2xl border-sage-100 bg-sand-50 data-[size=default]:h-12">
            <ArrowDownWideNarrow className="size-4 text-sage-500" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(sorts).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button
          onClick={() => setOnlyDiscount((v) => !v)}
          className={cn(
            "h-12 rounded-2xl border px-4 text-sm font-medium whitespace-nowrap transition",
            onlyDiscount ? "border-lavender-500 bg-lavender-100 text-lavender-700" : "border-sage-100 bg-sand-50 text-sage-800"
          )}
          aria-pressed={onlyDiscount}
        >
          فقط تخفیف‌دار
        </button>
      </div>

      <div className="flex items-center justify-between text-sm text-sage-900/60">
        <span>
          <strong className="text-sage-900">{toFa(result.length)}</strong> دوره یافت شد
        </span>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={reset} className="rounded-full text-sage-700">
            <X className="size-4" />
            حذف فیلترها
          </Button>
        )}
      </div>

      {result.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((c) => (
            <div key={c.slug} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CourseCard course={c} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-white py-20 text-center ring-1 ring-sage-100">
          <Search className="size-10 text-sage-300" />
          <p className="font-bold text-sage-950">دوره‌ای با این مشخصات پیدا نشد</p>
          <Button variant="outline" onClick={reset} className="rounded-full">
            نمایش همه دوره‌ها
          </Button>
        </div>
      )}
    </div>
  );
}
