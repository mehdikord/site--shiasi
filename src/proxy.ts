import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, ADMIN_LOGIN_PATH } from "@/lib/auth-constants";

/**
 * 1) Media library files are served from the site root, e.g.
 *    /products/images/image.png  →  /api/media/products/images/image.png
 * 2) Optimistic auth gate for the admin panel (the real check happens on the
 *    server in every page, Server Action and Route Handler).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admins" || pathname.startsWith("/admins/")) {
    if (pathname !== ADMIN_LOGIN_PATH && !request.cookies.has(ADMIN_COOKIE)) {
      const url = new URL(ADMIN_LOGIN_PATH, request.url);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  return NextResponse.rewrite(new URL(`/api/media${pathname}`, request.url));
}

export const config = {
  matcher: [
    "/admins",
    "/admins/:path*",
    "/((?!_next/|api/|images/|admins/).+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mp3|m4a|ogg|wav|pdf))",
  ],
};
