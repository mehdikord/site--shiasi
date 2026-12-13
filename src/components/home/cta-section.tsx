import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import BlurText from "@/components/reactbits/BlurText";
import { ConsultationForm } from "@/components/shared/consultation-form";
import { Reveal } from "@/components/shared/reveal";
import { getSettings } from "@/lib/server/settings";

export async function CtaSection() {
  const { contact } = await getSettings();
  const hours = contact.hours[0];
  const items = [
    { icon: Phone, label: "تلفن مرکز", value: contact.phone, href: contact.phoneHref, ltr: true },
    { icon: Mail, label: "ایمیل", value: contact.email, href: contact.email ? `mailto:${contact.email}` : undefined },
    { icon: MapPin, label: "آدرس", value: contact.address },
    { icon: Clock, label: "ساعات کاری", value: hours ? `${hours.day} ${hours.time}` : "" },
  ].filter((c) => c.value);
  return (
    <section id="contact-cta" className="relative py-24 md:py-32">
      <div className="container-x">
        <div className="relative isolate overflow-hidden rounded-[2.5rem]">
          <Image src="/images/hills.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-l from-sage-950/90 via-sage-950/75 to-sage-900/50" />

          <div className="grid gap-12 p-7 md:p-12 lg:grid-cols-[1.15fr_0.85fr] lg:p-16">
            <div className="flex flex-col justify-between gap-10 text-white">
              <div className="flex flex-col gap-5">
                <span className="w-fit rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold backdrop-blur">اولین قدم، همین حالا</span>
                <BlurText
                  tag="h2"
                  text="گفت‌وگو را شروع کنیم؛ اولین جلسه‌ی مشاوره‌ی تلفنی رایگان است."
                  animateBy="words"
                  direction="bottom"
                  delay={70}
                  className="text-3xl leading-[1.55] font-black md:text-[2.6rem]"
                />
                <p className="max-w-lg text-sm leading-8 text-white/75 md:text-base">
                  نام و شماره‌ی خود را بگذارید؛ در کمتر از ۲۴ ساعت کاری با شما تماس می‌گیریم تا مسیر مناسب را با هم انتخاب کنیم.
                </p>
              </div>

              <Reveal stagger={0.08} className="grid gap-3 sm:grid-cols-2">
                {items.map((c) => {
                  const inner = (
                    <>
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10">
                        <c.icon className="size-4.5 text-sage-200" />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-xs text-white/55">{c.label}</span>
                        <span className="text-sm font-semibold" dir={c.ltr ? "ltr" : undefined}>
                          {c.value}
                        </span>
                      </span>
                    </>
                  );
                  const cls = "flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur transition hover:bg-white/[0.12]";
                  return c.href ? (
                    <a key={c.label} href={c.href} className={cls}>
                      {inner}
                    </a>
                  ) : (
                    <div key={c.label} className={cls}>
                      {inner}
                    </div>
                  );
                })}
              </Reveal>
            </div>

            <Reveal delay={0.15}>
              <div className="rounded-[2rem] border border-white/15 bg-white/10 p-6 backdrop-blur-xl md:p-8">
                <h3 className="mb-6 text-xl font-bold text-white">درخواست تماس و مشاوره‌ی رایگان</h3>
                <ConsultationForm variant="glass" />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
