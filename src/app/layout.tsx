import type { Metadata, Viewport } from "next";
import { Fraunces, Vazirmatn } from "next/font/google";
import { Direction } from "radix-ui";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { site } from "@/lib/data/site";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazir",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://drshiasi.ir"),
  title: {
    default: `${site.name} | ${site.title}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: ["روانشناس بالینی", "مشاوره", "روان‌درمانی", "مشاوره آنلاین", "دوره روانشناسی", "دکتر یاسمن شیاسی"],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: site.name,
    title: `${site.name} | ${site.title}`,
    description: site.description,
    images: ["/images/hero-lake.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f5f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${fraunces.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Direction.Provider dir="rtl">
          <TooltipProvider>
            <SmoothScroll />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster position="top-center" dir="rtl" richColors closeButton />
          </TooltipProvider>
        </Direction.Provider>
      </body>
    </html>
  );
}
