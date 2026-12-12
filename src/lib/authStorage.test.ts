import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { authStorage, hasStoredAuthSession } from './authStorage';

/** Minimal browser: a cookie jar that honours Max-Age=0, plus localStorage. */
function installFakeBrowser(hostname: string, opts: { blockCookies?: boolean } = {}) {
  const jar = new Map<string, string>();
  const ls = new Map<string, string>();
  const g = globalThis as any;
  g.window = { location: { hostname, protocol: 'https:', search: '' } };
  g.document = {
    get cookie() {
      return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    },
    set cookie(raw: string) {
      if (opts.blockCookies) return;
      const [pair, ...attrs] = raw.split(';').map((s) => s.trim());
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq);
      const value = pair.slice(eq + 1);
      if (attrs.some((a) => a.toLowerCase() === 'max-age=0')) jar.delete(name);
      else jar.set(name, value);
    },
  };
  g.localStorage = {
    getItem: (k: string) => (ls.has(k) ? ls.get(k)! : null),
    setItem: (k: string, v: string) => void ls.set(k, String(v)),
    removeItem: (k: string) => void ls.delete(k),
  };
  return { jar, ls };
}

const KEY = 'sb-wopyfbcvkingofvooett-auth-token';
const bigSession = JSON.stringify({
  access_token: 'a'.repeat(1200),
  refresh_token: 'r'.repeat(40),
  user: { id: 'u1', email: 'kid@example.com', user_metadata: { note: 'x; y, z = 1'.repeat(400) } },
});

describe('authStorage', () => {
  beforeEach(() => {
    delete (globalThis as any).window;
    delete (globalThis as any).document;
    delete (globalThis as any).localStorage;
  });
  afterEach(() => {
    delete (globalThis as any).window;
    delete (globalThis as any).document;
    delete (globalThis as any).localStorage;
  });

  it('stores a large session in chunked cookies and reads it back', () => {
    const { jar, ls } = installFakeBrowser('mrchikoo.com');
    authStorage.setItem(KEY, bigSession);
    expect(Number(jar.get(`${KEY}.n`))).toBeGreaterThan(1);
    expect(ls.has(KEY)).toBe(false);
    expect(authStorage.getItem(KEY)).toBe(bigSession);
    expect(hasStoredAuthSession()).toBe(true);
  });

  it('the other host sees the same session (shared jar)', () => {
    const { jar } = installFakeBrowser('mrchikoo.com');
    authStorage.setItem(KEY, bigSession);
    const saved = new Map(jar);
    const learn = installFakeBrowser('learn.mrchikoo.com');
    saved.forEach((v, k) => learn.jar.set(k, v));
    expect(authStorage.getItem(KEY)).toBe(bigSession);
  });

  it('migrates an existing localStorage session into the cookie', () => {
    const { jar, ls } = installFakeBrowser('learn.mrchikoo.com');
    ls.set(KEY, bigSession);
    expect(authStorage.getItem(KEY)).toBe(bigSession);
    expect(jar.has(`${KEY}.n`)).toBe(true);
    expect(ls.has(KEY)).toBe(false);
  });

  it('removeItem clears every chunk', () => {
    const { jar } = installFakeBrowser('mrchikoo.com');
    authStorage.setItem(KEY, bigSession);
    authStorage.removeItem(KEY);
    expect([...jar.keys()].filter((k) => k.startsWith(KEY))).toEqual([]);
    expect(authStorage.getItem(KEY)).toBeNull();
    expect(hasStoredAuthSession()).toBe(false);
  });

  it('a shorter value drops leftover chunks', () => {
    const { jar } = installFakeBrowser('mrchikoo.com');
    authStorage.setItem(KEY, bigSession);
    authStorage.setItem(KEY, '{"small":true}');
    expect(jar.get(`${KEY}.n`)).toBe('1');
    expect(jar.has(`${KEY}.1`)).toBe(false);
    expect(authStorage.getItem(KEY)).toBe('{"small":true}');
  });

  it('uses localStorage on localhost / previews', () => {
    const { jar, ls } = installFakeBrowser('localhost');
    authStorage.setItem(KEY, 'v');
    expect(ls.get(KEY)).toBe('v');
    expect(jar.size).toBe(0);
  });

  it('keeps the session in localStorage when cookies are blocked', () => {
    const { ls } = installFakeBrowser('mrchikoo.com', { blockCookies: true });
    authStorage.setItem(KEY, bigSession);
    expect(ls.get(KEY)).toBe(bigSession);
    expect(authStorage.getItem(KEY)).toBe(bigSession);
  });

  it('is a no-op without a browser (server)', () => {
    expect(authStorage.getItem(KEY)).toBeNull();
    expect(() => authStorage.setItem(KEY, 'v')).not.toThrow();
    expect(hasStoredAuthSession()).toBe(false);
  });
});
