// Razorpay payments for the Rs 9 AI Skills Certificate and the Rs 99 planner.
//
// Routes (registered from server.app.ts):
//   POST /api/payments/create-order       (Bearer token)  -> creates a Razorpay order + a `payments` row
//   POST /api/payments/planner/create-order (Bearer token) -> same, for the planner (no certificate needed)
//   POST /api/payments/verify             (Bearer token)  -> checks the checkout signature, unlocks what the order was for
//   POST /api/payments/razorpay-webhook   (Razorpay only) -> safety net: collects and marks paid even if the user closed the tab
//
// Money rules:
//   * The amount is decided HERE (CERTIFICATE_AMOUNT_PAISE / PLANNER_PRICE_PAISE), never by the browser.
//   * What an order unlocks is read from its `payments` row (`product`), never from the request.
//   * A certificate is only unlocked by the DB function public.mark_certificate_paid(), which only
//     service_role can run, is idempotent, and re-checks the amount against the `payments` row.
//     The planner works the same way through public.mark_planner_paid().
//   * Secrets only come from process.env. Nothing secret is ever logged or returned.
//
// Env: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY

import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import { PLANNER_PRICE_PAISE, PLANNER_SELLING } from './src/features/planner/plannerTypes';

export const CERTIFICATE_AMOUNT_PAISE = 900; // Rs 9
const ORDER_REUSE_WINDOW_MS = 30 * 60 * 1000;
const MAX_ORDERS_PER_HOUR = 10;
const RZP_API = 'https://api.razorpay.com/v1';

type SupabaseGetter = () => any;

function razorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const hasServiceKey = !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY);
  return { keyId, keySecret, ok: !!keyId && !!keySecret && hasServiceKey, hasServiceKey };
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    return ba.length > 0 && ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
  } catch (_) {
    return false;
  }
}

function hmacHex(secret: string, data: string | Buffer): string {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

async function rzp(method: 'GET' | 'POST', path: string, body?: unknown): Promise<any> {
  const { keyId, keySecret } = razorpayConfig();
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const r = await fetch(`${RZP_API}${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json: any = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err: any = new Error(json?.error?.description || `Razorpay error ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return json;
}

/**
 * A Razorpay order whose payment is captured by Razorpay itself, whatever the Dashboard says and even if the
 * page was closed. An "authorized" payment that nobody captures goes back to the customer after some days.
 */
async function createOrder(order: Record<string, unknown>): Promise<any> {
  try {
    return await rzp('POST', '/orders', {
      ...order,
      payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 1440, refund_speed: 'normal' } }, // minutes
    });
  } catch (err: any) {
    if (err?.status !== 400) throw err;
    // Selling must not stop if Razorpay refuses the capture option. verify and the webhook still capture.
    console.error('[Payments] order with automatic capture refused:', err?.message || err);
    return rzp('POST', '/orders', order);
  }
}

/** Razorpay's own record of a payment, captured if it was only authorized. null = not the payment this order asked for. */
async function collect(paymentId: string, orderId: string, amountPaise: number): Promise<any | null> {
  const path = `/payments/${encodeURIComponent(paymentId)}`;
  const payment = await rzp('GET', path);
  // Checked before capturing, so a wrong payment is never collected
  if (payment.order_id !== orderId || payment.currency !== 'INR' || Number(payment.amount) !== amountPaise) return null;
  if (payment.status !== 'authorized') return payment;
  try {
    return await rzp('POST', `${path}/capture`, { amount: payment.amount, currency: payment.currency });
  } catch (err) {
    // Razorpay or our webhook captured it a moment earlier, or the answer got lost. The payment itself tells.
    const now = await rzp('GET', path);
    if (now.status === 'authorized') throw err;
    return now;
  }
}

async function getAuthedUser(req: Request, client: any): Promise<{ id: string; email: string | null } | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    return { id: data.user.id, email: data.user.email ?? null };
  } catch (_) {
    return null;
  }
}

type Product = 'certificate' | 'planner';

/** True when the DB has no payments.product column yet (20261226_planner.sql not run). */
function isMissingColumn(error: any): boolean {
  return error?.code === '42703' || error?.code === 'PGRST204';
}

/** The stored order. Before the planner migration every order is a certificate. */
async function findOrder(client: any, orderId: string): Promise<{ user_id: string; amount_paise: number; product: Product } | null> {
  const read = (columns: string) =>
    client.from('payments').select(columns).eq('gateway_order_id', orderId).maybeSingle();
  let { data, error } = await read('id, user_id, amount_paise, status, product');
  if (error && isMissingColumn(error)) {
    ({ data, error } = await read('id, user_id, amount_paise, status'));
  }
  if (error) throw error;
  return data ? { ...data, product: data.product === 'planner' ? 'planner' : 'certificate' } : null;
}

export function registerPaymentRoutes(app: Express, getSupabaseServer: SupabaseGetter) {
  // ---------------------------------------------------------------- create order
  app.post('/api/payments/create-order', async (req: Request, res: Response) => {
    const cfg = razorpayConfig();
    if (!cfg.ok) {
      console.error('[Payments] create-order: payments are not configured (missing Razorpay keys or service role key)');
      return res.status(503).json({ success: false, error: 'Payments are not available right now.' });
    }
    const client = getSupabaseServer();
    if (!client) return res.status(503).json({ success: false, error: 'Database not configured' });

    const user = await getAuthedUser(req, client);
    if (!user) return res.status(401).json({ success: false, error: 'Please sign in again.' });

    try {
      const { data: cert, error: certErr } = await client
        .from('certificates')
        .select('id, cert_code, paid')
        .eq('user_id', user.id)
        .maybeSingle();
      if (certErr) throw certErr;
      if (!cert) {
        return res.status(409).json({ success: false, error: 'No certificate found. Finish the test first.' });
      }
      if (cert.paid) {
        return res.status(409).json({ success: false, error: 'Certificate is already unlocked.', alreadyPaid: true });
      }

      // Light abuse guard: too many orders in the last hour
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count } = await client
        .from('payments')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', hourAgo);
      if ((count ?? 0) >= MAX_ORDERS_PER_HOUR) {
        return res.status(429).json({ success: false, error: 'Too many attempts. Please try again later.' });
      }

      // Reuse a recent unpaid order so retries do not pile up orphan orders
      const since = new Date(Date.now() - ORDER_REUSE_WINDOW_MS).toISOString();
      const { data: existing } = await client
        .from('payments')
        .select('gateway_order_id, amount_paise')
        .eq('certificate_id', cert.id)
        .eq('status', 'created')
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      let orderId: string | null = existing?.gateway_order_id ?? null;
      if (!orderId) {
        const order = await createOrder({
          amount: CERTIFICATE_AMOUNT_PAISE,
          currency: 'INR',
          receipt: `cert_${String(cert.id).replace(/-/g, '').slice(0, 24)}`,
          notes: { user_id: user.id, cert_code: cert.cert_code },
        });
        orderId = order.id as string;

        const { data: attempt } = await client
          .from('quiz_attempts')
          .select('id')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        const { error: insErr } = await client.from('payments').insert({
          user_id: user.id,
          certificate_id: cert.id,
          attempt_id: attempt?.id ?? null,
          amount_paise: CERTIFICATE_AMOUNT_PAISE,
          status: 'created',
          gateway: 'razorpay',
          gateway_order_id: orderId,
        });
        if (insErr) throw insErr;
      }

      return res.json({
        success: true,
        orderId,
        amount: CERTIFICATE_AMOUNT_PAISE,
        currency: 'INR',
        keyId: cfg.keyId, // public key id, safe for the browser
        certCode: cert.cert_code,
        email: user.email,
      });
    } catch (err: any) {
      console.error('[Payments] create-order failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not start the payment. Please try again.' });
    }
  });

  // ---------------------------------------------------------------- create order: planner
  app.post('/api/payments/planner/create-order', async (req: Request, res: Response) => {
    // The planner is free for now. An order that was already made can still be verified below.
    if (!PLANNER_SELLING) return res.status(410).json({ success: false, error: 'The planner is free right now. There is nothing to pay.' });
    const cfg = razorpayConfig();
    if (!cfg.ok) {
      console.error('[Payments] planner create-order: payments are not configured (missing Razorpay keys or service role key)');
      return res.status(503).json({ success: false, error: 'Payments are not available right now.' });
    }
    const client = getSupabaseServer();
    if (!client) return res.status(503).json({ success: false, error: 'Database not configured' });

    const user = await getAuthedUser(req, client);
    if (!user) return res.status(401).json({ success: false, error: 'Please sign in again.' });

    try {
      const { data: access, error: accessErr } = await client
        .from('planner_access')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      if (accessErr) throw accessErr;
      if (access) {
        return res.status(409).json({ success: false, error: 'Your planner is already unlocked.', alreadyPaid: true });
      }

      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count, error: countErr } = await client
        .from('payments')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', hourAgo);
      if (countErr) throw countErr;
      if ((count ?? 0) >= MAX_ORDERS_PER_HOUR) {
        return res.status(429).json({ success: false, error: 'Too many attempts. Please try again later.' });
      }

      const since = new Date(Date.now() - ORDER_REUSE_WINDOW_MS).toISOString();
      // Also fails here, before any Razorpay order exists, when the product column is missing.
      const { data: existing, error: existingErr } = await client
        .from('payments')
        .select('gateway_order_id')
        .eq('user_id', user.id)
        .eq('product', 'planner')
        .eq('status', 'created')
        .eq('amount_paise', PLANNER_PRICE_PAISE)
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (existingErr) throw existingErr;

      let orderId: string | null = existing?.gateway_order_id ?? null;
      if (!orderId) {
        const order = await createOrder({
          amount: PLANNER_PRICE_PAISE,
          currency: 'INR',
          receipt: `plan_${user.id.replace(/-/g, '').slice(0, 24)}`,
          notes: { user_id: user.id, product: 'planner' },
        });
        orderId = order.id as string;

        const { error: insErr } = await client.from('payments').insert({
          user_id: user.id,
          certificate_id: null,
          product: 'planner',
          amount_paise: PLANNER_PRICE_PAISE,
          status: 'created',
          gateway: 'razorpay',
          gateway_order_id: orderId,
        });
        if (insErr) throw insErr;
      }

      return res.json({
        success: true,
        orderId,
        amount: PLANNER_PRICE_PAISE,
        currency: 'INR',
        keyId: cfg.keyId, // public key id, safe for the browser
        email: user.email,
      });
    } catch (err: any) {
      console.error('[Payments] planner create-order failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not start the payment. Please try again.' });
    }
  });

  // ---------------------------------------------------------------- verify (after checkout)
  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    const cfg = razorpayConfig();
    if (!cfg.ok) return res.status(503).json({ success: false, error: 'Payments are not available right now.' });
    const client = getSupabaseServer();
    if (!client) return res.status(503).json({ success: false, error: 'Database not configured' });

    const user = await getAuthedUser(req, client);
    if (!user) return res.status(401).json({ success: false, error: 'Please sign in again.' });

    const orderId = String(req.body?.razorpay_order_id || '');
    const paymentId = String(req.body?.razorpay_payment_id || '');
    const signature = String(req.body?.razorpay_signature || '');
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ success: false, error: 'Missing payment details.' });
    }

    try {
      // The order must belong to THIS user
      const pay = await findOrder(client, orderId);
      if (!pay || pay.user_id !== user.id) {
        return res.status(404).json({ success: false, error: 'Order not found.' });
      }

      // Signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
      const expected = hmacHex(cfg.keySecret, `${orderId}|${paymentId}`);
      if (!safeEqualHex(expected, signature)) {
        console.warn('[Payments] verify: bad signature for order', orderId);
        return res.status(400).json({ success: false, error: 'Payment could not be verified.' });
      }

      // Confirm with Razorpay itself, and capture if it has not been yet
      const payment = await collect(paymentId, orderId, pay.amount_paise);
      if (!payment) {
        console.error('[Payments] verify: wrong order, amount or currency for order', orderId);
        return res.status(400).json({ success: false, error: 'Payment does not match the order.' });
      }
      if (payment.status !== 'captured') {
        return res.status(409).json({ success: false, error: 'Payment is not completed yet.', status: payment.status });
      }

      if (pay.product === 'planner') {
        const { data: unlocked, error: plannerErr } = await client.rpc('mark_planner_paid', {
          p_order_id: orderId,
          p_payment_id: paymentId,
          p_amount_paise: Number(payment.amount),
        });
        if (plannerErr) throw plannerErr;
        return res.json({ success: true, paid: unlocked === true });
      }

      const { data: cert, error: rpcErr } = await client.rpc('mark_certificate_paid', {
        p_order_id: orderId,
        p_payment_id: paymentId,
        p_amount_paise: Number(payment.amount),
      });
      if (rpcErr) throw rpcErr;

      const row = Array.isArray(cert) ? cert[0] : cert;
      return res.json({ success: true, paid: !!row?.paid });
    } catch (err: any) {
      console.error('[Payments] verify failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Could not confirm the payment. If money was deducted it will unlock shortly.' });
    }
  });

  // ---------------------------------------------------------------- webhook (Razorpay -> us)
  // NOTE: the body arrives as a raw Buffer (see the express.raw branch in server.app.ts),
  // because the signature is computed over the exact bytes Razorpay sent.
  app.post('/api/payments/razorpay-webhook', async (req: Request, res: Response) => {
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
    const client = getSupabaseServer();
    if (!webhookSecret || !client || !razorpayConfig().hasServiceKey) {
      console.error('[Payments] webhook: not configured (RAZORPAY_WEBHOOK_SECRET / service role key)');
      return res.status(503).send('not configured');
    }

    const raw: Buffer | null = Buffer.isBuffer(req.body) ? (req.body as Buffer) : null;
    const signature = String(req.headers['x-razorpay-signature'] || '');
    if (!raw || !signature) {
      console.warn('[Payments] webhook: missing raw body or signature header');
      return res.status(400).send('bad request');
    }
    if (!safeEqualHex(hmacHex(webhookSecret, raw), signature)) {
      console.warn('[Payments] webhook: invalid signature');
      return res.status(400).send('invalid signature');
    }

    let event: any;
    try {
      event = JSON.parse(raw.toString('utf8'));
    } catch (_) {
      return res.status(400).send('bad json');
    }

    try {
      let entity = event?.payload?.payment?.entity;
      const authorized = event?.event === 'payment.authorized';
      if ((authorized || event?.event === 'payment.captured') && entity?.id && entity?.order_id) {
        const order = await findOrder(client, entity.order_id);
        if (authorized) {
          // Paid, but not collected: the customer may have closed the page before /verify ran.
          entity = order && (await collect(entity.id, entity.order_id, order.amount_paise));
          if (entity?.status !== 'captured') return res.status(200).send('ignored');
        }
        if (order?.product === 'planner' && entity.currency !== 'INR') {
          console.error('[Payments] webhook: rejected', entity.order_id, 'wrong currency');
          return res.status(200).send('ignored');
        }
        // An order we do not know keeps going to the certificate function, which rejects it (P0002).
        const unlock = order?.product === 'planner' ? 'mark_planner_paid' : 'mark_certificate_paid';
        const { error } = await client.rpc(unlock, {
          p_order_id: entity.order_id,
          p_payment_id: entity.id,
          p_amount_paise: Number(entity.amount),
        });
        if (error) {
          // Unknown order / amount mismatch will never succeed on retry: acknowledge and log.
          if (error.code === 'P0002' || error.code === '22023') {
            console.error('[Payments] webhook: rejected', entity.order_id, error.code);
            return res.status(200).send('ignored');
          }
          throw error;
        }
      } else if (event?.event === 'payment.failed' && entity?.order_id) {
        await client
          .from('payments')
          .update({
            status: 'failed',
            failure_reason: String(entity.error_description || entity.error_reason || 'failed').slice(0, 200),
            updated_at: new Date().toISOString(),
          })
          .eq('gateway_order_id', entity.order_id)
          .eq('status', 'created');
      }
      return res.status(200).send('ok');
    } catch (err: any) {
      // Non-2xx makes Razorpay retry the webhook later
      console.error('[Payments] webhook processing failed:', err?.message || err);
      return res.status(500).send('error');
    }
  });
}
