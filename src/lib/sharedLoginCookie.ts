/**
 * Shared "is logged in" hint for mrchikoo.com.
 *
 * The app runs on learn.mrchikoo.com; the marketing site + blog run on
 * mrchikoo.com. A cookie on `.mrchikoo.com` is visible to both, so the
 * marketing site can show "Open the app" instead of "Take the free test /
 * Sign up" to people who are already logged in.
 *
 * It holds NO auth data — only "1". Auth tokens never leave learn.mrchikoo.com.
 */

const COOKIE_NAME = "chikoo_logged_in";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // same lifetime as the session cookie (authStorage.ts)

/** Cookie domain: `.mrchikoo.com` on our hosts, none elsewhere (localhost, previews). */
function cookieDomain(): string | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  if (host === "mrchikoo.com" || host.endsWith(".mrchikoo.com")) return ".mrchikoo.com";
  return null;
}

export function setSharedLoggedIn(loggedIn: boolean): void {
  if (typeof document === "undefined") return;
  try {
    const domain = cookieDomain();
    const domainPart = domain ? `; Domain=${domain}` : "";
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = loggedIn
      ? `${COOKIE_NAME}=1; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}${domainPart}`
      : `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secure}${domainPart}`;
  } catch {
    // Never let this hint break the app.
  }
}
