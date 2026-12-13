import type { Metadata } from "next";
import { CalendarCheck, PhoneCall } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ServicesGrid } from "@/components/services/services-grid";
import { ConsultationForm } from "@/components/shared/consultation-form";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getServices } from "@/lib/server/queries/site";
import { getSettings } from "@/lib/server/settings";
import { toFa } from "@/lib/format";

export const metadata: Metadata = {
  title: "خدمات",
  description: "روانشناسی بالینی، مشاوره فردی، روان‌درمانی، زوج‌درمانی، جلسات حضوری و آنلاین و دوره‌های تخصصی.",
};

const steps = [
  { title: "درخواست تماس", text: "فرم مشاوره‌ی رایگان را پر کنید یا با ما تماس بگیرید." },
  { title: "گفت‌وگوی کوتاه", text: "در یک تماس ۱۵ دقیقه‌ای، نیاز شما را می‌شنویم." },
  { title: "انتخاب مسیر", text: "نوع خدمت و جلسه‌ی مناسب را با هم انتخاب می‌کنیم." },
  { title: "شروع جلسات", text: "حضوری یا آنلاین، در زمانی که برای شما مناسب است." },
];

const faqs = [
  { q: "تفاوت مشاوره و روان‌درمانی چیست؟", a: "مشاوره معمولاً کوتاه‌مدت‌تر و متمرکز بر حل مسائل مشخص است، در حالی که روان‌درمانی به ریشه‌های عمیق‌تر الگوهای فکری و هیجانی می‌پردازد و تغییرات پایدارتری ایجاد می‌کند." },
  { q: "هر جلسه چقدر طول می‌کشد؟", a: "جلسات فردی معمولاً ۵۰ تا ۶۰ دقیقه و جلسات زوج و خانواده ۷۵ دقیقه هستند." },
  { q: "آیا جلسات آنلاین به اندازه‌ی حضوری مؤثرند؟", a: "پژوهش‌ها نشان می‌دهند برای بسیاری از مشکلات، جلسات آنلاین اثربخشی مشابهی دارند. در جلسه‌ی ارزیابی، بهترین گزینه را با هم انتخاب می‌کنیم." },
  { q: "اطلاعات من محرمانه می‌ماند؟", a: "بله. همه‌ی اطلاعات و گفت‌وگوها طبق اصول اخلاق حرفه‌ای سازمان نظام روانشناسی کاملاً محرمانه است." },
];

export default async function ServicesPage() {
  const [{ contact }, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero
        title="خدمات روانشناسی و روان‌درمانی"
        description="هر انسان داستان خودش را دارد. خدمات ما برای همراهی با شما در مسیرهای متفاوت زندگی طراحی شده است."
        image="/images/hero-mountains.jpg"
        eyebrow="خدمات مجموعه"
        crumbs={[{ label: "خدمات" }]}
      >
        <Button asChild className="h-12 rounded-full bg-white px-6 text-sage-900 hover:bg-sand-100">
          <a href="#free-consultation">
            <PhoneCall className="size-4" />
            درخواست مشاوره‌ی رایگان
          </a>
        </Button>
      </PageHero>

      <section className="relative overflow-hidden py-20 md:py-28">
        <div aria-hidden="true" className="pointer-events-none absolute top-40 -start-40 size-[460px] rounded-full bg-sage-200/40 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-20 -end-40 size-[420px] rounded-full bg-lavender-200/40 blur-[120px]" />
        <div className="container-x relative flex flex-col gap-12">
          <SectionHeading
            align="center"
            eyebrow="همه‌ی خدمات"
            title={
              <>
                خدمتی متناسب با <span className="text-sage-600">نیاز شما</span>
              </>
            }
            description="هر خدمت را باز کنید تا جزئیات کامل آن را ببینید؛ یا مستقیم نوبت خود را رزرو کنید."
          />
          <ServicesGrid services={services} />
        </div>
      </section>

      <section className="bg-sand-100/70 py-20 md:py-28">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="مسیر شروع" title="چطور همراهی ما آغاز می‌شود؟" />
          <Reveal stagger={0.12} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((st, i) => (
              <div key={st.title} className="relative rounded-[1.75rem] bg-white p-7 ring-1 ring-sage-100">
                <span className="font-display text-5xl text-sage-200 italic">{toFa(i + 1)}</span>
                <h3 className="mt-3 text-lg font-bold text-sage-950">{st.title}</h3>
                <p className="mt-2 text-sm leading-7 text-sage-900/60">{st.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="free-consultation" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <SectionHeading
              eyebrow="مشاوره‌ی رایگان"
              title={
                <>
                  درخواست <span className="text-sage-600">تماس</span> و مشاوره‌ی رایگان
                </>
              }
              description="یک گفت‌وگوی کوتاه و بدون هزینه، برای اینکه بدانید کدام خدمت برای شما مناسب‌تر است."
            />
            <Accordion type="single" collapsible defaultValue="0" className="rounded-[1.75rem] bg-white px-6 ring-1 ring-sage-100">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={String(i)}>
                  <AccordionTrigger className="py-5 text-base font-bold text-sage-950 hover:no-underline">{f.q}</AccordionTrigger>
                  <AccordionContent className="leading-8 text-sage-900/65">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <Reveal className="lg:pt-10">
            <div className="relative overflow-hidden rounded-[2.25rem] bg-white p-6 shadow-[0_40px_90px_-50px_rgba(30,70,64,0.45)] ring-1 ring-sage-100 md:p-9">
              <div aria-hidden="true" className="absolute -top-24 -end-24 size-56 rounded-full bg-lavender-200/50 blur-3xl" />
              <div className="relative">
                <h3 className="text-xl font-extrabold text-sage-950">فرم درخواست مشاوره</h3>
                <p className="mt-2 mb-7 text-sm text-sage-900/60">
                  {contact.phone ? (
                    <>
                      یا مستقیم تماس بگیرید:{" "}
                      <a href={contact.phoneHref} dir="ltr" className="font-semibold text-sage-700">
                        {contact.phone}
                      </a>
                    </>
                  ) : (
                    "نام و شماره‌ی خود را بگذارید تا با شما تماس بگیریم."
                  )}
                </p>
                <ConsultationForm withTopic services={services.map((s) => ({ slug: s.slug, title: s.title }))} />
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-sage-900/50">
                  <CalendarCheck className="size-4" />
                  پاسخ‌گویی در کمتر از ۲۴ ساعت کاری
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
