/**
 * Host-based routing for the single Cloud Run service that serves:
 *   mrchikoo.com, www.mrchikoo.com  -> marketing landing (no redirects, Razorpay verification needs this)
 *   learn.mrchikoo.com              -> the learning app
 * Any other host (localhost, Cloud Run preview URLs) behaves like before.
 */
export const LEARN_HOST = 'learn.mrchikoo.com';

export function isLearnHost(hostname?: string): boolean {
  const h = hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '');
  return h.toLowerCase() === LEARN_HOST;
}

const MARKETING_HOSTS = ['mrchikoo.com', 'www.mrchikoo.com'];

export function isMarketingHost(hostname?: string): boolean {
  const h = hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '');
  return MARKETING_HOSTS.includes(h.toLowerCase());
}

/**
 * Should the marketing landing page be shown at "/"?
 * - learn host: never at "/" (new visitors go to the auth screen instead). "/landing" and "/home" still work.
 * - every other host: only when there is no local user cache (unchanged behaviour).
 * This only decides which screen renders. It never changes the URL, so there is no redirect on load.
 */
export function showLandingAtRoot(hasLocalUserCache: boolean, hostname?: string): boolean {
  if (isLearnHost(hostname)) return false;
  return !hasLocalUserCache;
}
