import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasNativeGoogleSignIn, requestNativeGoogleSignIn } from './nativeGoogleSignIn';

let search = '';
let calls: Array<[string, string]> = [];
const answer = (event: any) => (window as any).onChikooGoogleSignIn(event);
const waitForCall = () => vi.waitFor(() => expect(calls.length).toBeGreaterThan(0));

describe('Google sign-in in the Android app', () => {
  beforeEach(() => {
    calls = [];
    search = '?source=android';
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null });
    vi.stubGlobal('window', {
      location: { get search() { return search; } },
      ChikooGoogleAuth: { signIn: (id: string, hash: string) => calls.push([id, hash]) },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('is offered only in the app, and only when the app has the bridge', () => {
    expect(hasNativeGoogleSignIn()).toBe(true);
    search = '';
    expect(hasNativeGoogleSignIn()).toBe(false);
    search = '?source=android';
    delete (window as any).ChikooGoogleAuth;
    expect(hasNativeGoogleSignIn()).toBe(false);
  });

  it('sends the hash to Google and keeps the original nonce for Supabase', async () => {
    const result = requestNativeGoogleSignIn();
    await waitForCall();
    const [requestId, hashed] = calls[0];
    answer({ requestId, status: 'success', idToken: 'tok' });
    const r = await result;
    expect(r).toMatchObject({ status: 'success', idToken: 'tok' });
    expect(createHash('sha256').update((r as any).nonce).digest('hex')).toBe(hashed);
  });

  it('ignores an answer to an older tap', async () => {
    const result = requestNativeGoogleSignIn();
    await waitForCall();
    answer({ requestId: 'old', status: 'success', idToken: 'wrong' });
    answer({ requestId: calls[0][0], status: 'cancelled' });
    expect(await result).toEqual({ status: 'cancelled' });
  });

  it('reports a phone without a Google account', async () => {
    const result = requestNativeGoogleSignIn();
    await waitForCall();
    answer({ requestId: calls[0][0], status: 'error', message: 'NO_ACCOUNT' });
    expect(await result).toEqual({ status: 'error', reason: 'no_account' });
  });
});
