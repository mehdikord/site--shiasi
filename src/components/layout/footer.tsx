import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LogoImage } from "@/components/layout/logo";
import { socialIconMap } from "@/components/shared/social-icons";
import { navLinks } from "@/components/layout/nav-links";
import { getServices } from "@/lib/server/queries/site";
import { getSettings } from "@/lib/server/settings";

export async function Footer() {
  const [{ general, contact, socials }, services] = await Promise.all([getSettings(), getServices()]);
  const socialLinks = socials.items.filter((s) => s.enabled && s.href);
  const hours = contact.hours[0];
  return (
    <footer className="relative overflow-hidden bg-sage-950 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-sage-600/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -end-20 size-[340px] select-none opacity-25 md:-bottom-36 md:-end-24 md:size-[460px] lg:size-[540px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative background with CSS mask */}
        <img
          src="/images/shiasi-logo.png"
          alt=""
          className="size-full rounded-full object-cover"
          style={{
            WebkitMaskImage: "radial-gradient(circle, black 55%, transparent 72%)",
            maskImage: "radial-gradient(circle, black 55%, transparent 72%)",
          }}
        />
      </div>
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <LogoImage light imageClassName="size-16" />
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">{general.description}</p>
          <div className="mt-6 flex gap-2">
            {socialLinks.map((s) => {
              const Icon = socialIconMap[s.key];
              return (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-sage-300 hover:bg-sage-300/10 hover:text-sage-200"
                >
                  <Icon className="size-[18px]" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold text-sage-200">دسترسی سریع</h3>
          <ul className="mt-5 space-y-3 text-sm text-white/70">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold text-sage-200">خدمات</h3>
          <ul className="mt-5 space-y-3 text-sm text-white/70">
            {services.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="transition hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold text-sage-200">ارتباط با ما</h3>
          <ul className="mt-5 space-y-4 text-sm text-white/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-sage-300" />
              <span className="leading-6">{contact.address}</span>
            </li>
            {contact.phone && (
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-sage-300" />
                <a href={contact.phoneHref} dir="ltr" className="hover:text-white">
                  {contact.phone}
                </a>
              </li>
            )}
            {contact.email && (
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-sage-300" />
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
            )}
            {hours && (
              <li className="flex items-center gap-3">
                <Clock className="size-4 shrink-0 text-sage-300" />
                <span>
                  {hours.day}، {hours.time}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x relative flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/50 md:flex-row">
          <p>© ۱۴۰۵ — تمامی حقوق برای مجموعه‌ی {general.siteName} محفوظ است.</p>
          <p className="font-display italic" dir="ltr">
            Care · Understanding · Growth
          </p>
        </div>
      </div>
    </footer>
  );
}
