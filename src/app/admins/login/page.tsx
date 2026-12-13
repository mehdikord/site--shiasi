import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getAdmin } from "@/lib/server/admin-auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "ورود به پنل مدیریت" };

async function AlreadySignedIn() {
  if (await getAdmin()) redirect("/admins");
  return null;
}

export default function AdminLoginPage(props: PageProps<"/admins/login">) {
  return (
    <main className="grid min-h-svh flex-1 lg:grid-cols-[1fr_1.05fr]">
      <Suspense>
        <AlreadySignedIn />
      </Suspense>
      <section className="flex flex-col justify-between gap-10 px-6 py-10 sm:px-12 lg:px-16">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-sage-900 font-display text-xl text-sage-100 italic">S</span>
          <div className="leading-tight">
            <p className="font-black text-sage-950">drshiasi</p>
            <p className="text-xs text-sage-900/50">پنل مدیریت</p>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight text-sage-950">خوش آمدید</h1>
            <p className="text-sm leading-7 text-sage-900/60">برای مدیریت محتوا، دوره‌ها و درخواست‌ها با شماره موبایل و رمز عبور وارد شوید.</p>
          </div>
          <Suspense>
            <LoginFormWithNext searchParams={props.searchParams} />
          </Suspense>
        </div>

        <p className="flex items-center gap-2 text-xs text-sage-900/45">
          <ShieldCheck className="size-4" />
          اتصال امن · تلاش‌های ناموفق ثبت و محدود می‌شوند
        </p>
      </section>

      <aside className="relative hidden overflow-hidden lg:block">
        <Image src="/images/hero-lake.jpg" alt="" fill preload sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-sage-950/85 via-sage-950/30 to-sage-900/10" />
        <div className="absolute inset-x-12 bottom-12 flex flex-col gap-3 text-white">
          <p className="font-display text-4xl italic">Calm, by design.</p>
          <p className="max-w-md text-sm leading-7 text-white/75">آرامش، از شناخت آغاز می‌شود — همه‌ی محتوای سایت از همین‌جا مدیریت می‌شود.</p>
        </div>
      </aside>
    </main>
  );
}

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/admins/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return <LoginForm next={next} />;
}
