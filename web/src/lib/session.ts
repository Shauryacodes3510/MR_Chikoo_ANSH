import { APP_URL, SITE_URL } from "./site";

/**
 * Logged-in hint shared with the app.
 *
 * The app (learn.mrchikoo.com) sets a cookie `chikoo_logged_in=1` on
 * `.mrchikoo.com` when a student is signed in, and clears it on logout
 * (src/lib/sharedLoginCookie.ts in the app). It contains no auth data.
 * Browser-only: the server always renders the normal (guest) page, which is
 * what search engines see.
 */
export const LOGGED_IN_COOKIE = "chikoo_logged_in";

/** Where logged-in students go instead of signup: the app on learn.mrchikoo.com. */
export const APP_HOME_URL = `${APP_URL}/app`;

/** Text used on CTA buttons for logged-in students. */
export const OPEN_APP_LABEL = "Open the app";

export function readLoggedIn(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((c) => c.trim() === `${LOGGED_IN_COOKIE}=1`);
}

/** True for links that go to the app's signup page. */
export function isSignupHref(href: string | null | undefined): boolean {
  if (!href) return false;
  return href.startsWith(`${SITE_URL}/signup`) || href.startsWith("/signup");
}
