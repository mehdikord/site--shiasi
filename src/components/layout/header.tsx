"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Menu, Phone } from "lucide-react";
import { LogoImage } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navLinks } from "@/components/layout/nav-links";
import { cn } from "@/lib/utils";

type HeaderProps = { phone: string; phoneHref: string };

/** Live header: highlights the active link (reads the URL, so render it inside <Suspense>). */
export function Header(props: HeaderProps) {
  const pathname = usePathname();
  return <HeaderView {...props} pathname={pathname} />;
}

/** Static-shell header (no active link) — used as the Suspense fallback of <Header />. */
export function HeaderView({ phone, phoneHref, pathname }: HeaderProps & { pathname: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (pathname == null ? false : href === "/" ? pathname === "/" : pathname.startsWith(href));

  // On the home hero (dark photo at rest), the unscrolled bar wears white type on a dark wash.
  const darkAtRest = pathname === "/" && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-calm",
        hidden && "-translate-y-[130%]"
      )}
    >
      <div className="container-x pt-3">
        <div
          className={cn(
            "flex h-16 items-center justify-between gap-4 rounded-2xl px-3 transition-all duration-500 ease-calm md:px-4",
            scrolled
              ? "border border-white/60 bg-background/75 shadow-[0_8px_30px_-12px_rgba(30,58,58,0.18)] backdrop-blur-xl"
              : darkAtRest
                ? "border border-white/15 bg-sage-950/35 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.4)] backdrop-blur-md"
                : "border border-transparent"
          )}
        >
          <LogoImage light={darkAtRest} />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? darkAtRest
                      ? "text-white"
                      : "text-sage-800"
                    : darkAtRest
                      ? "text-white/80 hover:text-white"
                      : "text-sage-900/65 hover:text-sage-900"
                )}
              >
                {isActive(link.href) && (
                  <span
                    className={cn("absolute inset-0 -z-10 rounded-full", darkAtRest ? "bg-white/15" : "bg-sage-100")}
                    aria-hidden="true"
                  />
                )}
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {phone && (
            <a
              href={phoneHref}
              className={cn(
                "hidden items-center gap-2 text-sm font-medium xl:flex",
                darkAtRest ? "text-white" : "text-sage-800"
              )}
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full",
                  darkAtRest ? "bg-white/15 text-white" : "bg-sage-100"
                )}
              >
                <Phone className="size-4" />
              </span>
              <span dir="ltr">{phone}</span>
            </a>
            )}
            <Button asChild className="hidden h-11 rounded-full bg-sage-700 px-5 text-sm hover:bg-sage-800 sm:inline-flex">
              <Link href="/contact#booking">
                <CalendarCheck className="size-4" />
                رزرو نوبت
              </Link>
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className={cn("rounded-full lg:hidden", darkAtRest && "text-white hover:bg-white/15 hover:text-white")}
                  aria-label="باز کردن منو"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86%] max-w-sm bg-sand-50 p-0">
                <SheetHeader className="border-b p-5">
                  <SheetTitle className="sr-only">منو</SheetTitle>
                  <LogoImage />
                </SheetHeader>
                <nav className="flex flex-col gap-1 p-4" aria-label="منوی موبایل">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "rounded-xl px-4 py-3 text-base font-medium transition-colors",
                          isActive(link.href) ? "bg-sage-100 text-sage-800" : "text-sage-900/75 hover:bg-sage-50"
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-3 p-5">
                  <SheetClose asChild>
                    <Button asChild className="h-12 rounded-full bg-sage-700 hover:bg-sage-800">
                      <Link href="/contact#booking">
                        <CalendarCheck className="size-4" />
                        رزرو نوبت مشاوره
                      </Link>
                    </Button>
                  </SheetClose>
                  {phone && (
                    <a href={phoneHref} className="text-center text-sm text-sage-700" dir="ltr">
                      {phone}
                    </a>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
