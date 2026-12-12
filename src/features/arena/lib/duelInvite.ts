// Friend duel invite links: https://<site>/<path>?battle=CODE
//
// The code is read from the URL as soon as the app loads and kept in sessionStorage, so it
// survives the login/signup screens. Once the student is signed in, App opens the arena and
// ArenaPage takes the code (consumePendingDuelCode) to join the friend's room.

const PARAM = 'battle';
const STORAGE_KEY = 'chikoo_pending_duel_code';
const CODE_RE = /^[A-Z0-9]{4,8}$/;

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I, easy to read aloud

export function generateDuelCode(length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

export function normalizeDuelCode(raw: string | null | undefined): string | null {
  const code = (raw || '').trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

export function buildDuelLink(code: string): string {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set(PARAM, code);
  return url.toString();
}

/** Moves ?battle=CODE from the address bar into sessionStorage. Safe to call more than once. */
export function captureDuelInviteFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const code = normalizeDuelCode(params.get(PARAM));
    if (!params.has(PARAM)) return;
    if (code) sessionStorage.setItem(STORAGE_KEY, code);
    params.delete(PARAM);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  } catch {
    /* ignore */
  }
}

export function hasPendingDuelCode(): boolean {
  try {
    return !!sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
}

/** Reads the pending code without removing it (safe inside render / StrictMode double calls). */
export function peekPendingDuelCode(): string | null {
  try {
    return normalizeDuelCode(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearPendingDuelCode(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function consumePendingDuelCode(): string | null {
  try {
    const code = normalizeDuelCode(sessionStorage.getItem(STORAGE_KEY));
    sessionStorage.removeItem(STORAGE_KEY);
    return code;
  } catch {
    return null;
  }
}
