import { NextResponse, type NextRequest } from "next/server";
import { APP_URL } from "@/lib/site";
import { LOGGED_IN_COOKIE } from "@/lib/session";

/**
 * A student who is already logged in should never have to see the landing page
 * (or log in again) when they type mrchikoo.com: they go straight into the app
 * on learn.mrchikoo.com.
 *
 * The app sets `chikoo_logged_in=1` on `.mrchikoo.com` while a session exists
 * (src/lib/sharedLoginCookie.ts) and clears it on logout, so this cookie is the
 * signal. Search engines never send it, so they still get the landing page.
 *
 * Stays on the landing page when:
 *  - `?home` is present (an "I want to see the website" escape hatch),
 *  - `?from=learn` (learn.mrchikoo.com just sent us here: loop breaker),
 *  - the URL carries a Supabase auth callback (`?code=`), which
 *    AuthHashForward hands to /app on this host.
 */
export function middleware(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  if (req.cookies.get(LOGGED_IN_COOKIE)?.value !== "1") return NextResponse.next();
  if (searchParams.has("home") || searchParams.has("code")) return NextResponse.next();
  if (searchParams.get("from") === "learn") return NextResponse.next();

  const target = new URL(`${APP_URL}/app`);
  searchParams.forEach((value, key) => target.searchParams.set(key, value));
  target.searchParams.set("from", "main");
  const res = NextResponse.redirect(target, 307);
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = {
  matcher: ["/"],
};
