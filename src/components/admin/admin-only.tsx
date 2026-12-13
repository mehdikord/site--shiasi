import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";

async function Guard({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

/** Renders children only for an authenticated admin (streams behind Suspense). */
export function AdminOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
