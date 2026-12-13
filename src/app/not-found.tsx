import Image from "next/image";
import Link from "next/link";
import { LogoImage } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

const quickLinks = [
  { href: "/services", label: "خدمات" },
  { href: "/courses", label: "دوره‌ها" },
  { href: "/blog", label: "مقالات" },
  { href: "/contact", label: "تماس" },
];

/** Rendered outside the (site) layout, so it carries its own minimal brand bar. */
export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -end-40 size-[420px] rounded-full bg-lavender-200/40 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -start-40 size-[420px] rounded-full bg-sage-200/50 blur-[120px]" />

      <header className="container-x relative flex items-center justify-between py-6">
        <LogoImage />
      </header>

      <section className="container-x relative flex flex-1 flex-col items-center justify-center gap-6 pb-20 text-center">
        <div className="relative size-44 overflow-hidden rounded-full ring-8 ring-sage-100 md:size-48">
          <Image src="/images/hero-lake.jpg" alt="" fill sizes="192px" className="object-cover" />
        </div>
        <span className="font-display text-6xl text-sage-300 italic" dir="ltr">
          404
        </span>
        <h1 className="text-3xl font-black text-sage-950">این صفحه پیدا نشد</h1>
        <p className="max-w-md leading-8 text-sage-900/60">نگران نباشید؛ گاهی گم شدن، شروع پیدا کردن مسیری تازه است.</p>
        <Button asChild className="h-12 rounded-full bg-sage-700 px-7 hover:bg-sage-800">
          <Link href="/">بازگشت به صفحه‌ی اصلی</Link>
        </Button>
        <nav aria-label="پیوندهای سریع" className="mt-2 flex flex-wrap justify-center gap-2">
          {quickLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full border border-sage-200 bg-white/70 px-4 py-2 text-sm text-sage-800 transition hover:border-sage-500 hover:bg-sage-50"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
