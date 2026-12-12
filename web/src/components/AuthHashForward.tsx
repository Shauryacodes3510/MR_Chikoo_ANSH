"use client";

/**
 * Supabase auth landing-page rescue.
 *
 * Supabase appends the session to whatever URL it was told to return to:
 *   https://mrchikoo.com/#access_token=...&refresh_token=...&type=signup
 * (and, for the PKCE flow, `?code=...`).
 *
 * `/` is a page of THIS marketing site, so next.config.ts's `fallback` rewrite
 * never runs for it and the app is never loaded -- no Supabase client reads the
 * token, and the student is left looking at the landing page while their
 * session sits unused in the address bar.
 *
 * This forwards that URL, untouched, to `/app`, which web/ does not own and
 * which therefore proxies through to the app. The browser stays on
 * mrchikoo.com -- where signup, onboarding, the test and the payment all live,
 * and where the Supabase session belongs -- and App.tsx sends a brand-new
 * student to onboarding and a returning one straight into the app.
 *
 * Kept so that confirmation emails already in people's inboxes keep working
 * even after the Supabase Site URL / Redirect URLs are corrected.
 */

import { useEffect } from "react";

const AUTH_CALLBACK_PATH = "/app";

function isAuthCallbackUrl(search: string, hash: string): boolean {
  const fragment = hash.startsWith("#") ? hash.slice(1) : hash;
  const hashParams = new URLSearchParams(fragment);
  if (
    hashParams.has("access_token") ||
    hashParams.has("refresh_token") ||
    hashParams.has("error_description")
  ) {
    return true;
  }
  // PKCE flow comes back on the query string instead of the fragment.
  return new URLSearchParams(search).has("code");
}

export default function AuthHashForward() {
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname.replace(/\/+$/, "") !== "") return; // only the landing page
    if (!isAuthCallbackUrl(search, hash)) return;
    // replace(), not assign(), so Back does not bounce the student in a loop.
    window.location.replace(`${AUTH_CALLBACK_PATH}${search}${hash}`);
  }, []);

  return null;
}
