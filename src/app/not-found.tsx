import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80svh] flex-col items-center justify-center gap-6 pt-28 pb-16 text-center">
      <div className="relative size-48 overflow-hidden rounded-full ring-8 ring-sage-100">
        <Image src="/images/hero-lake.jpg" alt="" fill sizes="192px" className="object-cover" />
      </div>
      <span className="font-display text-6xl text-sage-300 italic">404</span>
      <h1 className="text-3xl font-black text-sage-950">این صفحه پیدا نشد</h1>
      <p className="max-w-md leading-8 text-sage-900/60">نگران نباشید؛ گاهی گم شدن، شروع پیدا کردن مسیری تازه است.</p>
      <Button asChild className="h-12 rounded-full bg-sage-700 px-7 hover:bg-sage-800">
        <Link href="/">بازگشت به صفحه‌ی اصلی</Link>
      </Button>
    </section>
  );
}
