import type { ReactNode } from "react";

export function Section({ title, description, children, tour }: { title: string; description?: string; children: ReactNode; tour?: string }) {
  return (
    <section data-tour={tour} className="rounded-2xl bg-white shadow-[0_1px_2px_rgba(30,60,55,0.04)] ring-1 ring-sage-900/[0.07]">
      <header className="border-b border-sage-900/[0.06] px-5 py-4">
        <h2 className="text-[15px] font-bold text-sage-950">{title}</h2>
        {description && <p className="mt-1 text-xs leading-6 text-sage-900/55">{description}</p>}
      </header>
      <div className="flex flex-col gap-5 p-5">{children}</div>
    </section>
  );
}
