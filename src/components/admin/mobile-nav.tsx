"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { SidebarBrand, SidebarFooter, SidebarNav } from "@/components/admin/sidebar";
import type { NavBadgeKey } from "@/components/admin/nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileNav({ badges }: { badges?: Partial<Record<NavBadgeKey, number>> }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" data-tour="mobile-menu-button" className="rounded-xl lg:hidden" aria-label="باز کردن منو">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[290px] border-0 bg-sage-950 p-0 text-white" dir="rtl">
        <SheetTitle className="sr-only">منوی پنل مدیریت</SheetTitle>
        <div className="flex h-full flex-col gap-6 overflow-y-auto px-4 py-6">
          <SidebarBrand />
          <div className="flex-1">
            <SidebarNav badges={badges} onNavigate={() => setOpen(false)} />
          </div>
          <SidebarFooter />
        </div>
      </SheetContent>
    </Sheet>
  );
}
