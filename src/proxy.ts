import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "./lib/auth";

/**
 * Route protection proxy (Next.js 16 middleware).
 *
 * Protects:
 *  - `/admin/*`   → authenticated user with role === "admin"
 *  - `/match`     → any authenticated user
 *  - `/profile`   → any authenticated user
 *  - `/wallet`    → any authenticated user
 *
 * Session is verified server-side via Better Auth's `auth.api.getSession()`.
 * If there is no session → redirect to `/signin`.
 * If a non-admin tries to access `/admin/*` → redirect to `/`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Verify the Better Auth session from the request cookies/headers
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  // No session → redirect to login page (preserve the original path)
  if (!session) {
    const loginUrl = new URL("/signin", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin routes require the admin role
  if (pathname.startsWith("/admin") && session.user.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Only run the proxy on protected page routes (not API, static, or images)
  matcher: [
    "/admin/:path*",
    "/match",
    "/profile",
    "/wallet",
  ],
};