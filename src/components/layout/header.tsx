"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Menu, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navLinks, site } from "@/lib/data/site";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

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
              : "border border-transparent"
          )}
        >
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive(link.href) ? "text-sage-800" : "text-sage-900/65 hover:text-sage-900"
                )}
              >
                {isActive(link.href) && (
                  <span className="absolute inset-0 -z-10 rounded-full bg-sage-100" aria-hidden="true" />
                )}
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={site.phoneHref}
              className="hidden items-center gap-2 text-sm font-medium text-sage-800 xl:flex"
            >
              <span className="grid size-9 place-items-center rounded-full bg-sage-100">
                <Phone className="size-4" />
              </span>
              <span dir="ltr">{site.phone}</span>
            </a>
            <Button asChild className="hidden h-11 rounded-full bg-sage-700 px-5 text-sm hover:bg-sage-800 sm:inline-flex">
              <Link href="/contact#booking">
                <CalendarCheck className="size-4" />
                رزرو نوبت
              </Link>
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon-lg" className="rounded-full lg:hidden" aria-label="باز کردن منو">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86%] max-w-sm bg-sand-50 p-0">
                <SheetHeader className="border-b p-5">
                  <SheetTitle className="sr-only">منو</SheetTitle>
                  <Logo />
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
                  <a href={site.phoneHref} className="text-center text-sm text-sage-700" dir="ltr">
                    {site.phone}
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
