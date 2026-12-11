/**
 * Which host does what:
 *  - https://mrchikoo.com — website + blog, AND (for web browsers) signup, onboarding,
 *    the AI test and the ₹9 certificate payment (Razorpay). The web/ service proxies
 *    those app routes to this app, so the browser stays on mrchikoo.com.
 *  - https://learn.mrchikoo.com — the app for the Android WebView (Play Billing).
 *
 * A web-browser visitor who ends up on learn.mrchikoo.com is sent to mrchikoo.com for
 * signup / login / test / certificate, so payments and logins all happen on one domain.
 */
import { isAndroidApp } from './appPlatform';

export const MAIN_SITE_ORIGIN = 'https://mrchikoo.com';
const LEARN_HOST = 'learn.mrchikoo.com';

/** Paths that belong on mrchikoo.com for web visitors. */
const MAIN_SITE_PATHS = ['/signup', '/login', '/test'];

/**
 * Where Supabase sends the user back after email confirmation / Google sign-in.
 *
 * It MUST be a path the app serves, not the marketing site. The web/ Next.js app
 * only proxies paths it does not own itself (next.config.ts `fallback` rewrites),
 * and it owns `/`. So a bare origin lands on the marketing home page, where no
 * Supabase client runs: the `#access_token=...` is never read and the user is
 * stuck on the landing page. `/app` has no page in web/src/app, so it falls
 * through to the app, where App.tsx already decides onboarding vs home.
 *
 * Same origin on purpose: the Supabase session is stored in localStorage, so
 * sending a browser to another host (learn.mrchikoo.com) would lose it.
 */
export const AUTH_CALLBACK_PATH = '/app';

/** Absolute URL for Supabase `emailRedirectTo` / OAuth `redirectTo`. */
export function authCallbackUrl(): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : MAIN_SITE_ORIGIN;
  return `${origin}${AUTH_CALLBACK_PATH}`;
}

/** True on learn.mrchikoo.com in a normal browser (not the Android app). */
export function isLearnHostWeb(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.hostname !== LEARN_HOST) return false;
  return !isAndroidApp();
}

/** Full-page move to the same path on mrchikoo.com. */
export function goToMainSite(pathWithQuery: string): void {
  window.location.assign(`${MAIN_SITE_ORIGIN}${pathWithQuery}`);
}

/**
 * Run once at startup: a web visitor opening learn.mrchikoo.com/signup, /login or /test
 * is moved to mrchikoo.com (keeps utm/ref/name params). Returns true if redirecting.
 */
export function redirectWebSignupToMainSite(): boolean {
  if (!isLearnHostWeb()) return false;
  const { pathname, search, hash } = window.location;
  const path = pathname.replace(/\/+$/, '') || '/';
  if (!MAIN_SITE_PATHS.includes(path)) return false;
  window.location.replace(`${MAIN_SITE_ORIGIN}${path}${search}${hash}`);
  return true;
}
