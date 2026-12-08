import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  APP_SOURCE_KEY,
  getCertificatePaymentMode,
  initAppPlatform,
  isAndroidApp,
  onPurchaseEvent,
  parsePurchaseEvent,
} from './appPlatform';
import { checkPlayPurchase, parseServiceAccount } from '../../server_google_play';

function makeStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
}

describe('appPlatform', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', makeStorage());
    vi.stubGlobal('window', { location: { search: '' } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('browser without flag pays with Razorpay', () => {
    initAppPlatform('');
    expect(isAndroidApp()).toBe(false);
    expect(getCertificatePaymentMode()).toBe('razorpay');
  });

  it('remembers ?source=android after the query string is gone (login redirect)', () => {
    initAppPlatform('?source=android');
    expect(localStorage.getItem(APP_SOURCE_KEY)).toBe('android');
    (window as any).location.search = '';
    expect(isAndroidApp()).toBe(true);
  });

  it('?source=web clears the flag', () => {
    initAppPlatform('?source=android');
    initAppPlatform('?source=web');
    expect(isAndroidApp()).toBe(false);
  });

  it('app without the bridge: no payment option at all (never Razorpay)', () => {
    initAppPlatform('?source=android');
    expect(getCertificatePaymentMode()).toBe('none');
  });

  it('app with the bridge uses Google Play', () => {
    initAppPlatform('?source=android');
    (window as any).ChikooBilling = { buyCertificate: () => {}, restorePurchases: () => {} };
    expect(getCertificatePaymentMode()).toBe('google_play');
  });

  it('bridge in a normal browser is ignored', () => {
    (window as any).ChikooBilling = { buyCertificate: () => {}, restorePurchases: () => {} };
    expect(getCertificatePaymentMode()).toBe('razorpay');
  });

  it('parses events from Android (object or JSON string) and drops junk', () => {
    expect(parsePurchaseEvent({ status: 'success', purchaseToken: 't', productId: 'ai_certificate' })).toMatchObject({
      status: 'success',
      purchaseToken: 't',
    });
    expect(parsePurchaseEvent('{"status":"cancelled"}')).toEqual({
      status: 'cancelled',
      productId: undefined,
      purchaseToken: undefined,
      orderId: undefined,
      message: undefined,
    });
    expect(parsePurchaseEvent({ status: 'paid' })).toBeNull();
    expect(parsePurchaseEvent('not json')).toBeNull();
    expect(parsePurchaseEvent(null)).toBeNull();
  });

  it('window.onChikooPurchase reaches subscribers until they unsubscribe', () => {
    const seen: string[] = [];
    const off = onPurchaseEvent((e) => seen.push(e.status));
    (window as any).onChikooPurchase({ status: 'pending' });
    off();
    (window as any).onChikooPurchase({ status: 'success' });
    expect(seen).toEqual(['pending']);
  });
});

describe('checkPlayPurchase (server)', () => {
  const uid = '11111111-2222-3333-4444-555555555555';
  const good = { purchaseState: 0, obfuscatedExternalAccountId: uid, productId: 'ai_certificate' };

  it('accepts a purchased token for the same user', () => {
    expect(checkPlayPurchase(good, uid)).toEqual({ ok: true });
  });
  it('rejects an unknown token', () => {
    expect(checkPlayPurchase(null, uid)).toMatchObject({ ok: false, status: 400 });
  });
  it('reports pending', () => {
    expect(checkPlayPurchase({ ...good, purchaseState: 2 }, uid)).toMatchObject({ ok: false, pending: true, status: 409 });
  });
  it('rejects cancelled', () => {
    expect(checkPlayPurchase({ ...good, purchaseState: 1 }, uid)).toMatchObject({ ok: false, status: 400 });
  });
  it('rejects a purchase made for another account', () => {
    expect(checkPlayPurchase({ ...good, obfuscatedExternalAccountId: 'someone-else' }, uid)).toMatchObject({
      ok: false,
      status: 403,
    });
    expect(checkPlayPurchase({ ...good, obfuscatedExternalAccountId: undefined }, uid)).toMatchObject({
      ok: false,
      status: 403,
    });
  });
  it('rejects another product', () => {
    expect(checkPlayPurchase({ ...good, productId: 'other' }, uid)).toMatchObject({ ok: false });
  });
});

describe('parseServiceAccount', () => {
  const sa = { client_email: 'svc@p.iam.gserviceaccount.com', private_key: '-----BEGIN-----\\nabc\\n-----END-----' };
  it('reads raw JSON and fixes escaped newlines', () => {
    const out = parseServiceAccount(JSON.stringify(sa))!;
    expect(out.client_email).toBe(sa.client_email);
    expect(out.private_key).toContain('\nabc\n');
    expect(out.token_uri).toBe('https://oauth2.googleapis.com/token');
  });
  it('reads base64 JSON', () => {
    expect(parseServiceAccount(Buffer.from(JSON.stringify(sa)).toString('base64'))?.client_email).toBe(sa.client_email);
  });
  it('returns null for empty / bad input', () => {
    expect(parseServiceAccount('')).toBeNull();
    expect(parseServiceAccount('{"a":1}')).toBeNull();
  });
});
