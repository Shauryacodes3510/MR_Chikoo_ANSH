// Keeps the invite token across the Google OAuth redirect (which always returns to the site root)
// or an email sign-in detour. sessionStorage = this tab only; the entry expires after 30 minutes.

const KEY = 'CHIKOO_PENDING_INVITE';
const MAX_AGE_MS = 30 * 60 * 1000;

export function savePendingInviteToken(token: string): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ token, at: Date.now() }));
  } catch (_) {}
}

export function readPendingInviteToken(now: number = Date.now()): string | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) return null;
    if (typeof parsed.at !== 'number' || now - parsed.at > MAX_AGE_MS) {
      sessionStorage.removeItem(KEY);
      return null;
    }
    return parsed.token;
  } catch (_) {
    return null;
  }
}

export function clearPendingInviteToken(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch (_) {}
}

/** Token from a path like `/invite/<token>`; null for any other path. */
export function inviteTokenFromPath(pathname: string): string | null {
  const m = /^\/invite\/([^/?#]+)\/?$/i.exec(pathname || '');
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch (_) {
    return m[1];
  }
}
