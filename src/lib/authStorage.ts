/**
 * Supabase session storage shared by mrchikoo.com and learn.mrchikoo.com.
 *
 * Web students sign up, onboard and take the test on mrchikoo.com, then use the
 * app on learn.mrchikoo.com. localStorage is per-origin, so a session saved on
 * mrchikoo.com is invisible on learn.mrchikoo.com and the student looks logged
 * out. On our hosts the session is kept in cookies on `.mrchikoo.com` instead,
 * which both hosts can read.
 *
 * - Same keys as before (`sb-<ref>-auth-token`, ...): no storageKey change, so
 *   nobody is signed out.
 * - Migration: a session still in localStorage is moved into the cookie the first
 *   time it is read (and removed from localStorage, so a logout on the other host
 *   cannot be undone by a stale copy).
 * - Values are URL-encoded and split into chunks (`key.0`, `key.1`, ...) with an
 *   index cookie `key.n`, because a session is often larger than one cookie (~4 KB).
 * - Everywhere else (localhost, *.run.app previews, Vercel) and inside the Android
 *   app it stays on localStorage, exactly as before.
 * - SSR-safe: nothing touches `document` until a method is called.
 */
import { isAndroidApp } from './appPlatform';

const COOKIE_DOMAIN = '.mrchikoo.com';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // Chrome caps at 400 days
const CHUNK_SIZE = 3000; // encoded chars per cookie, well under the ~4096-byte limit
const MAX_CHUNKS = 20;

function hasDocument(): boolean {
  return typeof document !== 'undefined' && typeof window !== 'undefined';
}

function isMrChikooHost(): boolean {
  if (!hasDocument()) return false;
  const host = window.location.hostname;
  return host === 'mrchikoo.com' || host.endsWith('.mrchikoo.com');
}

/** Cookies on .mrchikoo.com for web browsers on our hosts; localStorage otherwise. */
function useCookies(): boolean {
  return isMrChikooHost() && !isAndroidApp();
}

function safeLocalStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const c = part.trim();
    if (c.startsWith(prefix)) return c.slice(prefix.length);
  }
  return null;
}

function writeCookie(name: string, value: string, maxAge: number): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; Path=/; Domain=${COOKIE_DOMAIN}; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

const indexName = (key: string) => `${key}.n`;
const chunkName = (key: string, i: number) => `${key}.${i}`;

function readChunked(key: string): string | null {
  const countRaw = readCookie(indexName(key));
  const count = countRaw ? parseInt(countRaw, 10) : 0;
  if (!count || count < 1 || count > MAX_CHUNKS) return null;
  let encoded = '';
  for (let i = 0; i < count; i++) {
    const part = readCookie(chunkName(key, i));
    if (part === null) return null; // incomplete: treat as absent
    encoded += part;
  }
  try {
    return decodeURIComponent(encoded);
  } catch {
    return null;
  }
}

function removeChunked(key: string): void {
  const countRaw = readCookie(indexName(key));
  const count = Math.max(parseInt(countRaw || '0', 10) || 0, 0);
  // Clear the known chunks plus any stray higher ones left by an older, longer value.
  for (let i = 0; i < Math.max(count, MAX_CHUNKS); i++) {
    if (i >= count && readCookie(chunkName(key, i)) === null) continue;
    writeCookie(chunkName(key, i), '', 0);
  }
  writeCookie(indexName(key), '', 0);
}

/** Writes the value; returns false if the browser did not keep it. */
function writeChunked(key: string, value: string): boolean {
  const encoded = encodeURIComponent(value);
  const chunks: string[] = [];
  for (let i = 0; i < encoded.length; i += CHUNK_SIZE) chunks.push(encoded.slice(i, i + CHUNK_SIZE));
  if (chunks.length === 0) chunks.push('');
  if (chunks.length > MAX_CHUNKS) return false;

  const oldCount = parseInt(readCookie(indexName(key)) || '0', 10) || 0;
  chunks.forEach((chunk, i) => writeCookie(chunkName(key, i), chunk, MAX_AGE_SECONDS));
  for (let i = chunks.length; i < oldCount; i++) writeCookie(chunkName(key, i), '', 0);
  writeCookie(indexName(key), String(chunks.length), MAX_AGE_SECONDS);

  return readChunked(key) === value;
}

export const authStorage = {
  getItem(key: string): string | null {
    const ls = safeLocalStorage();
    if (!hasDocument() || !useCookies()) return ls ? ls.getItem(key) : null;
    try {
      const fromCookie = readChunked(key);
      if (fromCookie !== null) return fromCookie;
      // One-time migration from the old per-origin localStorage session.
      const legacy = ls ? ls.getItem(key) : null;
      if (legacy !== null && writeChunked(key, legacy)) ls?.removeItem(key);
      return legacy;
    } catch {
      return ls ? ls.getItem(key) : null;
    }
  },

  setItem(key: string, value: string): void {
    const ls = safeLocalStorage();
    if (!hasDocument() || !useCookies()) {
      ls?.setItem(key, value);
      return;
    }
    try {
      if (writeChunked(key, value)) {
        ls?.removeItem(key);
        return;
      }
    } catch {
      /* fall through */
    }
    // Cookies blocked or too large: keep the session on this host at least.
    ls?.setItem(key, value);
  },

  removeItem(key: string): void {
    const ls = safeLocalStorage();
    try {
      ls?.removeItem(key);
    } catch {
      /* ignore */
    }
    if (!hasDocument() || !useCookies()) return;
    try {
      removeChunked(key);
    } catch {
      /* ignore */
    }
  },
};

/** True if a Supabase session is stored for this browser (cookie or localStorage). */
export function hasStoredAuthSession(): boolean {
  if (!hasDocument()) return false;
  try {
    if (useCookies() && /(?:^|;\s*)sb-[^=]*-auth-token\.n=/.test(document.cookie)) return true;
  } catch {
    /* ignore */
  }
  return false;
}
