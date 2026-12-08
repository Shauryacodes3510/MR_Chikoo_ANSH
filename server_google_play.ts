// Google Play Billing for the Rs 9 AI Skills Certificate (Android app only).
//
// Route (registered from server.app.ts):
//   POST /api/payments/google-verify   (Bearer token)
//     body: { purchaseToken, productId, orderId? }
//
// What it checks before unlocking:
//   * Google Play Developer API says the purchase is PURCHASED, for our package + product
//     (the package and product are part of the request URL, so a token from another app/product fails).
//   * obfuscatedExternalAccountId (set by the app at purchase time) === the signed-in Supabase user id.
//   * A purchase token unlocks only ONE user: public.mark_certificate_paid_google() stores every token
//     (primary key) and refuses a token that already belongs to someone else.
// Then the certificate is unlocked and the purchase is acknowledged (unacknowledged purchases are
// refunded by Google after 3 days, so a failed acknowledge is retried on the next restore).
//
// Env: GOOGLE_PLAY_SERVICE_ACCOUNT_JSON (the service account key JSON, raw or base64), SUPABASE_SERVICE_ROLE_KEY

import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';

export const PLAY_PACKAGE_NAME = 'com.learn.chikoo';
export const PLAY_PRODUCT_ID = 'ai_certificate';

const ANDROID_PUBLISHER = 'https://androidpublisher.googleapis.com/androidpublisher/v3';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const MAX_TOKEN_LEN = 4096;

type SupabaseGetter = () => any;

interface ServiceAccount {
  client_email: string;
  private_key: string;
  token_uri: string;
}

/* ── Service account + OAuth token ──────────────────────────────────────────── */

export function parseServiceAccount(raw: string | undefined): ServiceAccount | null {
  const text = (raw || '').trim();
  if (!text) return null;
  const tryParse = (s: string) => {
    try {
      const j = JSON.parse(s);
      if (j && typeof j.client_email === 'string' && typeof j.private_key === 'string') {
        return {
          client_email: j.client_email,
          // Env editors often store the key with literal "\n"
          private_key: j.private_key.replace(/\\n/g, '\n'),
          token_uri: typeof j.token_uri === 'string' && j.token_uri ? j.token_uri : 'https://oauth2.googleapis.com/token',
        } as ServiceAccount;
      }
    } catch (_) {}
    return null;
  };
  return tryParse(text) || tryParse(Buffer.from(text, 'base64').toString('utf8'));
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getGoogleAccessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(
    JSON.stringify({ iss: sa.client_email, scope: SCOPE, aud: sa.token_uri, iat: now, exp: now + 3600 })
  );
  const signature = crypto.createSign('RSA-SHA256').update(`${header}.${claims}`).sign(sa.private_key);
  const assertion = `${header}.${claims}.${b64url(signature)}`;

  const r = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }).toString(),
  });
  const json: any = await r.json().catch(() => ({}));
  if (!r.ok || !json?.access_token) {
    throw new Error(`Google auth failed (${r.status})`);
  }
  cachedToken = { value: json.access_token, expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000 };
  return cachedToken.value;
}

/* ── Google Play Developer API ──────────────────────────────────────────────── */

export interface PlayProductPurchase {
  purchaseState?: number; // 0 purchased, 1 canceled, 2 pending
  acknowledgementState?: number; // 0 not yet, 1 acknowledged
  consumptionState?: number;
  orderId?: string;
  obfuscatedExternalAccountId?: string;
  purchaseType?: number; // 0 = test (license tester), 1 = promo, 2 = rewarded; absent = real
  productId?: string;
}

function purchaseUrl(productId: string, token: string): string {
  return `${ANDROID_PUBLISHER}/applications/${encodeURIComponent(PLAY_PACKAGE_NAME)}/purchases/products/${encodeURIComponent(
    productId
  )}/tokens/${encodeURIComponent(token)}`;
}

async function getPlayPurchase(accessToken: string, productId: string, token: string): Promise<PlayProductPurchase | null> {
  const r = await fetch(purchaseUrl(productId, token), { headers: { Authorization: `Bearer ${accessToken}` } });
  if (r.status === 400 || r.status === 404 || r.status === 410) return null; // unknown / wrong app / wrong product
  const json: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Play API error ${r.status}`);
  return json as PlayProductPurchase;
}

async function acknowledgePlayPurchase(accessToken: string, productId: string, token: string): Promise<boolean> {
  const r = await fetch(`${purchaseUrl(productId, token)}:acknowledge`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  return r.ok;
}

/* ── Pure decision (unit-tested) ────────────────────────────────────────────── */

export type PlayCheck =
  | { ok: true }
  | { ok: false; status: number; error: string; pending?: boolean };

export function checkPlayPurchase(p: PlayProductPurchase | null, userId: string): PlayCheck {
  if (!p) return { ok: false, status: 400, error: 'This purchase could not be found.' };
  if (p.purchaseState === 2) return { ok: false, status: 409, error: 'Payment is still pending.', pending: true };
  if (p.purchaseState !== 0) return { ok: false, status: 400, error: 'This purchase was cancelled.' };
  if (p.productId && p.productId !== PLAY_PRODUCT_ID) return { ok: false, status: 400, error: 'Wrong product.' };
  if (!p.obfuscatedExternalAccountId || p.obfuscatedExternalAccountId !== userId) {
    return { ok: false, status: 403, error: 'This purchase belongs to a different account.' };
  }
  return { ok: true };
}

/* ── Route ──────────────────────────────────────────────────────────────────── */

async function getAuthedUserId(req: Request, client: any): Promise<string | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    return data.user.id as string;
  } catch (_) {
    return null;
  }
}

export function registerGooglePlayRoutes(app: Express, getSupabaseServer: SupabaseGetter) {
  app.post('/api/payments/google-verify', async (req: Request, res: Response) => {
    const sa = parseServiceAccount(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON);
    const hasServiceKey = !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY);
    if (!sa || !hasServiceKey) {
      return res.status(503).json({ success: false, error: 'Purchases are not available right now.' });
    }
    const client = getSupabaseServer();
    if (!client) return res.status(503).json({ success: false, error: 'Database not configured' });

    const userId = await getAuthedUserId(req, client);
    if (!userId) return res.status(401).json({ success: false, error: 'Please sign in again.' });

    const purchaseToken = typeof req.body?.purchaseToken === 'string' ? req.body.purchaseToken.trim() : '';
    const productId = typeof req.body?.productId === 'string' ? req.body.productId : PLAY_PRODUCT_ID;
    if (!purchaseToken || purchaseToken.length > MAX_TOKEN_LEN) {
      return res.status(400).json({ success: false, error: 'Missing purchase details.' });
    }
    if (productId !== PLAY_PRODUCT_ID) {
      return res.status(400).json({ success: false, error: 'Wrong product.' });
    }

    try {
      const accessToken = await getGoogleAccessToken(sa);
      const purchase = await getPlayPurchase(accessToken, PLAY_PRODUCT_ID, purchaseToken);
      const check = checkPlayPurchase(purchase, userId);
      if ('error' in check) {
        if (check.status === 403) console.warn('[GooglePlay] verify: account id mismatch');
        return res.status(check.status).json({ success: false, error: check.error, pending: !!check.pending });
      }

      const { data: cert, error: rpcErr } = await client.rpc('mark_certificate_paid_google', {
        p_user_id: userId,
        p_purchase_token: purchaseToken,
        p_product_id: PLAY_PRODUCT_ID,
        p_order_id: purchase!.orderId ?? null,
        p_purchase_type: typeof purchase!.purchaseType === 'number' ? purchase!.purchaseType : null,
      });
      if (rpcErr) {
        if (rpcErr.code === '23505') {
          console.warn('[GooglePlay] verify: purchase token reused by another user');
          return res.status(409).json({ success: false, error: 'This purchase was already used.' });
        }
        if (rpcErr.code === 'P0002') {
          return res.status(409).json({ success: false, error: 'No certificate found. Finish the test first.' });
        }
        throw rpcErr;
      }

      // Acknowledge only after the certificate is unlocked. If it fails, the next restore retries it.
      if (purchase!.acknowledgementState !== 1) {
        const acked = await acknowledgePlayPurchase(accessToken, PLAY_PRODUCT_ID, purchaseToken).catch(() => false);
        if (acked) {
          await client
            .from('google_play_purchases')
            .update({ acknowledged: true, updated_at: new Date().toISOString() })
            .eq('purchase_token', purchaseToken);
        } else {
          console.error('[GooglePlay] acknowledge failed (will retry on next restore)');
        }
      } else {
        await client
          .from('google_play_purchases')
          .update({ acknowledged: true, updated_at: new Date().toISOString() })
          .eq('purchase_token', purchaseToken);
      }

      const row = Array.isArray(cert) ? cert[0] : cert;
      return res.json({ success: true, paid: !!row?.paid });
    } catch (err: any) {
      console.error('[GooglePlay] verify failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not confirm the purchase. Please try again shortly.' });
    }
  });
}
