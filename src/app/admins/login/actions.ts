"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { loginAdmin } from "@/lib/server/admin-auth";
import { getClientIp, getUserAgent } from "@/lib/server/request";

const schema = z.object({
  phone: z.string().trim().min(1, "شماره موبایل را وارد کنید").max(20),
  password: z.string().min(1, "رمز عبور را وارد کنید").max(128),
  remember: z.boolean(),
  next: z.string().max(300).optional(),
});

export type LoginState = { error?: string; fieldErrors?: { phone?: string; password?: string } };

/** Only allow redirects back into the admin panel. */
function safeNext(next?: string) {
  return next && /^\/admins(\/[\w\-/]*)?(\?[\w\-=&%]*)?$/.test(next) && !next.startsWith("/admins/login") ? next : "/admins";
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    phone: formData.get("phone"),
    password: formData.get("password"),
    remember: formData.get("remember") === "on",
    next: formData.get("next") || undefined,
  });
  if (!parsed.success) {
    const fe: LoginState["fieldErrors"] = {};
    for (const i of parsed.error.issues) fe[i.path[0] as "phone" | "password"] ??= i.message;
    return { fieldErrors: fe };
  }

  const result = await loginAdmin({
    phone: parsed.data.phone,
    password: parsed.data.password,
    remember: parsed.data.remember,
    ip: await getClientIp(),
    userAgent: await getUserAgent(),
  });
  if (!result.ok) {
    const wait = result.retryAfter ? ` (حدود ${Math.ceil(result.retryAfter / 60).toLocaleString("fa-IR")} دقیقه)` : "";
    return { error: result.error + wait };
  }
  redirect(safeNext(parsed.data.next));
}
