// Mr Chikoo Volunteers: payment backend (docs/VOLUNTEERS.md).
//
// Plain web-standard code (fetch + Web Crypto), so the same file runs in
//   * the Express server on Cloud Run / Vercel  (server_volunteer.ts)
//   * a Supabase Edge Function                  (supabase/functions/volunteer-api)
//   * the tests and the demo, against a fake Razorpay
//
// Rules:
//   * Who the volunteer is comes from the bearer token only.
//   * A donation is created only by volunteer_srv_credit(), with values read from Razorpay's own payment record.
//   * An authorized payment is captured only when it was made to a QR in our database, and for that QR's amount.
//   * Secrets are never logged or returned.

export interface VolunteerDeps {
  /** Runs a database function as service_role. Must throw `{ code, message }` on error. */
  rpc: (name: string, args: Record<string, unknown>) => Promise<any>;
  /** Auth user id for a bearer token, or null. */
  getUserId: (token: string) => Promise<string | null>;
  /** Creates a confirmed email + password login and returns its id. */
  createUser: (email: string, password: string, name: string) => Promise<string>;
  /** Removes a login created a moment ago, when the volunteer record could not be saved. */
  deleteUser: (id: string) => Promise<void>;
  env: (name: string) => string | undefined;
  fetch?: typeof fetch;
}

const RZP = 'https://api.razorpay.com/v1';
const APP_NOTE = 'mr-chikoo-volunteers';
const RZP_TIMEOUT_MS = 10_000;
const MAX_IMPORT = 25;

class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

/** Database errors a person can do something about. Everything else is a plain "server_error". */
const DB_CODES: Record<string, number> = {
  not_volunteer: 403, not_admin: 403, campaign_paused: 409, in_progress: 409, too_many: 429, not_found: 404,
  bad_amount: 400, bad_phone: 400, bad_request: 400, bad_name: 400, bad_email: 400, already_volunteer: 409,
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function hmacHex(secret: string, body: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, body as BufferSource));
}

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function createVolunteerHandler(deps: VolunteerDeps) {
  const http = deps.fetch ?? fetch;
  const env = (name: string) => (deps.env(name) || '').trim();

  /** Fails safely: no keys, or fundraising not switched on by the owner = no QR at all. */
  function requirePayments() {
    if (env('VOLUNTEER_PAYMENTS_ENABLED') !== 'true' || !env('RAZORPAY_KEY_ID') || !env('RAZORPAY_KEY_SECRET')) {
      throw new ApiError(503, 'payments_off');
    }
  }

  async function razorpay(method: 'GET' | 'POST', path: string, body?: unknown): Promise<any> {
    let res: Response;
    try {
      res = await http(`${RZP}${path}`, {
        method,
        headers: {
          Authorization: `Basic ${btoa(`${env('RAZORPAY_KEY_ID')}:${env('RAZORPAY_KEY_SECRET')}`)}`,
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(RZP_TIMEOUT_MS),
      });
    } catch {
      throw new ApiError(502, 'razorpay_down');
    }
    const data: any = await res.json().catch(() => null);
    if (res.ok && data) return data;
    console.error('[Volunteer] Razorpay', method, path.split('?')[0], res.status, data?.error?.description || '');
    // 4xx = Razorpay refused (QR feature not active, bad keys). Anything else = try again.
    throw new ApiError(502, res.status >= 400 && res.status < 500 && res.status !== 429 ? 'razorpay_refused' : 'razorpay_down');
  }

  async function caller(req: Request): Promise<string> {
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const id = token ? await deps.getUserId(token) : null;
    if (!id) throw new ApiError(401, 'signed_out');
    return id;
  }

  /* ── Crediting ───────────────────────────────────────────────────────── */

  const isOurs = (payment: any) => payment.notes?.app === APP_NOTE;

  /**
   * Collects an authorized payment, which Razorpay would otherwise send back to the donor after some days.
   * Returns Razorpay's newest record of it, or null when it must not be collected.
   */
  async function capture(payment: any, qr: { fixed: boolean; amount_paise: number | null }): Promise<any> {
    const { id, amount, currency } = payment;
    if (currency !== 'INR' || !Number.isInteger(amount) || amount <= 0 || (qr.fixed && amount !== qr.amount_paise)) {
      console.error('[Volunteer] not capturing, wrong amount or currency:', id);
      return null;
    }
    const path = `/payments/${encodeURIComponent(id)}`;
    try {
      return await razorpay('POST', `${path}/capture`, { amount, currency });
    } catch (err) {
      // Someone else captured it first, or Razorpay's answer got lost. The payment itself tells.
      const now = await razorpay('GET', path);
      if (now.status === 'authorized') throw err;
      return now;
    }
  }

  /** `payment` must come from the Razorpay API. Captures it if needed. Returns what the database did with it. */
  async function credit(payment: any, qrId: string): Promise<{ result: string }> {
    if (payment?.status === 'authorized') {
      const qr = await deps.rpc('volunteer_srv_qr', { p_qr_id: qrId });
      if (!qr && !isOurs(payment)) return { result: 'ignored' };
      payment = qr ? await capture(payment, qr) : null;
    }
    // `captured` stays true after a refund, so a refunded payment is still recorded first and then reduced.
    if (payment?.captured !== true) return { result: 'not_captured' };
    if (payment.currency !== 'INR' || !Number.isInteger(payment.amount)) return { result: 'ignored' };
    const done = await deps.rpc('volunteer_srv_credit', {
      p_payment_id: payment.id,
      p_qr_id: qrId,
      p_amount_paise: payment.amount,
      p_fee_paise: payment.fee ?? 0,
      p_tax_paise: payment.tax ?? 0,
      p_paid_at: new Date(payment.created_at * 1000).toISOString(),
      p_ours: isOurs(payment),
    });
    if (payment.amount_refunded > 0 && (done.result === 'credited' || done.result === 'duplicate')) {
      const refunds = await razorpay('GET', `/payments/${encodeURIComponent(payment.id)}/refunds`);
      for (const r of refunds.items ?? []) if (r.status === 'processed') await refund(r);
    }
    return done;
  }

  const refund = (r: any): Promise<boolean> =>
    deps.rpc('volunteer_srv_refund', {
      p_refund_id: r.id,
      p_payment_id: r.payment_id,
      p_amount_paise: r.amount,
      p_refunded_at: new Date(r.created_at * 1000).toISOString(),
    });

  /**
   * Asks Razorpay which payments a QR received. The safety net when a webhook is late or lost.
   * A payment that cannot be captured or saved now is counted in `failed` and does not hold up the others.
   */
  async function creditFromQr(qrId: string, sinceMs: number): Promise<{ credited: number; failed: number }> {
    let credited = 0;
    let failed = 0;
    for (let skip = 0; ; skip += 100) {
      const page = await razorpay('GET', `/payments/qr_codes/${encodeURIComponent(qrId)}/payments?count=100&skip=${skip}&from=${Math.floor(sinceMs / 1000) - 1}`);
      const items: any[] = page.items ?? [];
      for (const p of items) {
        try {
          if ((await credit(p, qrId)).result === 'credited') credited++;
        } catch (err: any) {
          failed++;
          console.error('[Volunteer] payment not credited yet:', p?.id, err?.message || err);
        }
      }
      if (items.length < 100) return { credited, failed };
    }
  }

  /** The QR a payment was made to, or null. The payment record itself does not name it. */
  async function qrOfPayment(payment: any): Promise<string | null> {
    if (payment.order_id || (payment.method && payment.method !== 'upi')) return null;      // certificate, planner, ...
    try {
      const { items } = await razorpay('GET', `/payments/qr_codes?payment_id=${encodeURIComponent(payment.id)}`);
      if (items?.length === 1 && items[0].id) return items[0].id;
    } catch (err) {
      // Razorpay refuses the question when the payment has no QR.
      if (!(err instanceof ApiError) || err.code !== 'razorpay_refused') throw err;
    }
    if (isOurs(payment)) throw new Error('QR of payment not found yet');
    return null;
  }

  /* ── Collecting ──────────────────────────────────────────────────────── */

  async function startSession(req: Request) {
    const auth = await caller(req);
    requirePayments();
    const body: any = await req.json().catch(() => ({}));
    const mode = body.mode === 'fixed' ? 'fixed' : 'open';
    const start = await deps.rpc('volunteer_srv_session_start', {
      p_auth: auth,
      p_mode: mode,
      p_amount_paise: mode === 'fixed' && Number.isInteger(body.amount_paise) ? body.amount_paise : null,
      p_donor_name: typeof body.donor_name === 'string' ? body.donor_name.slice(0, 200) : null,
      p_donor_phone: typeof body.donor_phone === 'string' ? body.donor_phone.slice(0, 40) : null,
      p_client_key: typeof body.client_key === 'string' && /^[0-9a-f-]{36}$/i.test(body.client_key) ? body.client_key : null,
    });
    if (start.ready) return json(200, start.session);

    const seconds = Math.max(120, Number(env('VOLUNTEER_QR_EXPIRY_SECONDS')) || 300);
    const closeBy = Math.floor(Date.now() / 1000) + seconds;
    let qr: any;
    try {
      qr = await razorpay('POST', '/payments/qr_codes', {
        type: 'upi_qr',
        name: 'Mr Chikoo Volunteers',
        description: start.campaign_name,
        // Razorpay: single_use needs a fixed amount, and close_by is refused for multiple_use.
        ...(mode === 'fixed'
          ? { usage: 'single_use', fixed_amount: true, payment_amount: start.session.amount_paise, close_by: closeBy }
          : { usage: 'multiple_use', fixed_amount: false }),
        notes: {
          app: APP_NOTE,
          volunteer_id: start.volunteer_code,
          campaign_id: start.campaign_id,
          ...(mode === 'fixed' ? { session_id: start.session.id } : {}),
        },
      });
      if (!qr.id || !/^https:\/\//.test(qr.image_url || '')) throw new ApiError(502, 'razorpay_refused');
    } catch (err) {
      await deps.rpc('volunteer_srv_session_failed', { p_session: start.session.id });
      // The app then asks the donor for an amount and makes a fixed QR instead.
      if (mode === 'open' && err instanceof ApiError && err.code === 'razorpay_refused') throw new ApiError(502, 'open_unavailable');
      throw err;
    }
    return json(200, await deps.rpc('volunteer_srv_session_qr', {
      p_session: start.session.id,
      p_qr_id: qr.id,
      p_image_url: qr.image_url,
      p_expires_at: mode === 'fixed' ? new Date((qr.close_by ?? closeBy) * 1000).toISOString() : null,
    }));
  }

  /* ── The permanent QR ────────────────────────────────────────────────── */

  /** Makes the volunteer's permanent QR, or keeps the one they have. */
  async function shareQr(req: Request) {
    const auth = await caller(req);
    const have = await deps.rpc('volunteer_srv_share_qr', { p_auth: auth, p_check: false });
    if (have.qr) return json(200, { created: false });
    requirePayments();
    const qr = await razorpay('POST', '/payments/qr_codes', {
      type: 'upi_qr',
      name: 'Mr Chikoo Volunteers',
      description: 'Donation of any amount',
      usage: 'multiple_use',
      fixed_amount: false,
      notes: { app: APP_NOTE, volunteer_id: have.volunteer_code, kind: 'permanent' },
    });
    if (!qr.id || !/^https:\/\//.test(qr.image_url || '')) throw new ApiError(502, 'razorpay_refused');
    const created = await deps.rpc('volunteer_srv_share_qr_save', {
      p_auth: auth,
      p_qr_id: qr.id,
      p_image_url: qr.image_url,
      // Only on accounts where Razorpay has switched on "qr_image_content".
      p_upi_text: /^upi:\/\/pay\?/i.test(qr.image_content || '') ? qr.image_content : null,
    });
    // Two taps at the same moment: the other one won, and nobody has seen this QR.
    if (!created) await razorpay('POST', `/payments/qr_codes/${encodeURIComponent(qr.id)}/close`).catch(() => {});
    return json(200, { created });
  }

  /** Razorpay's picture of the permanent QR. A web page may not read the pixels of another site's picture, so it comes through here. */
  async function shareQrImage(req: Request) {
    const { qr } = await deps.rpc('volunteer_srv_share_qr', { p_auth: await caller(req), p_check: false });
    if (!qr) throw new ApiError(404, 'not_found');
    try {
      const res = await http(qr.image_url, { signal: AbortSignal.timeout(RZP_TIMEOUT_MS) });
      const type = (res.headers.get('content-type') || '').split(';')[0];
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!res.ok || !/^image\/(png|jpeg|webp)$/.test(type) || bytes.length > 5_000_000) throw new Error(`${res.status} ${type}`);
      let text = '';
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return json(200, { image: `data:${type};base64,${btoa(text)}` });
    } catch (err: any) {
      console.error('[Volunteer] QR picture:', err?.message || err);
      throw new ApiError(502, 'razorpay_down');
    }
  }

  /** Safety net for a late or lost webhook, while the volunteer looks at the permanent QR. */
  async function shareQrCheck(req: Request) {
    const { qr, ask_razorpay } = await deps.rpc('volunteer_srv_share_qr', { p_auth: await caller(req), p_check: true });
    if (!qr || !ask_razorpay) return json(200, { credited: 0 });
    requirePayments();
    const { credited } = await creditFromQr(qr.id, Math.max(Date.parse(qr.created_at), Date.now() - 3 * 86_400_000));
    return json(200, { credited });
  }

  async function checkSession(req: Request, id: string) {
    const auth = await caller(req);
    const state = await deps.rpc('volunteer_srv_session_check', { p_auth: auth, p_session: id });
    if (!state.ask_razorpay) return json(200, state.session);
    requirePayments();
    await creditFromQr(state.razorpay_qr_id, Date.parse(state.since));
    // Marks it expired only if it is a fixed QR past its time and still unpaid.
    const after = await deps.rpc('volunteer_srv_session_end', { p_auth: auth, p_session: id, p_expired: true });
    return json(200, after.session);
  }

  async function cancelSession(req: Request, id: string) {
    const auth = await caller(req);
    const { session, close_qr_id } = await deps.rpc('volunteer_srv_session_end', { p_auth: auth, p_session: id, p_expired: false });
    if (close_qr_id) {
      // Best effort. If the donor paid in this moment, the webhook still credits it.
      try {
        requirePayments();
        await razorpay('POST', `/payments/qr_codes/${encodeURIComponent(close_qr_id)}/close`);
        await deps.rpc('volunteer_srv_qr_closed', { p_qr_id: close_qr_id });
      } catch { /* the QR closes by itself within minutes */ }
    }
    return json(200, session);
  }

  /* ── Webhook ─────────────────────────────────────────────────────────── */

  async function webhook(req: Request) {
    const secret = env('VOLUNTEER_RAZORPAY_WEBHOOK_SECRET') || env('RAZORPAY_WEBHOOK_SECRET');
    if (!secret || !env('RAZORPAY_KEY_ID') || !env('RAZORPAY_KEY_SECRET')) return json(503, { error: 'not_configured' });
    const raw = new Uint8Array(await req.arrayBuffer());
    if (!sameText(await hmacHex(secret, raw), (req.headers.get('x-razorpay-signature') || '').toLowerCase())) {
      return json(400, { error: 'bad_signature' });
    }
    let event: any;
    try { event = JSON.parse(new TextDecoder().decode(raw)); } catch { return json(400, { error: 'bad_json' }); }
    const account = env('RAZORPAY_ACCOUNT_ID');
    if (account && event.account_id !== account) return json(400, { error: 'wrong_account' });

    const type = String(event.event || 'unknown').slice(0, 60);
    const eventId = req.headers.get('x-razorpay-event-id') || `body:${hex(await crypto.subtle.digest('SHA-256', raw))}`;
    if (!(await deps.rpc('volunteer_srv_event_begin', { p_event_id: eventId, p_type: type }))) return json(200, { status: 'already_done' });

    const end = (status: string, error: string | null = null) =>
      deps.rpc('volunteer_srv_event_end', { p_event_id: eventId, p_status: status, p_error: error });
    try {
      let handled = false;
      const paid = event.payload?.payment?.entity;
      const paymentId = paid?.id;
      const qrId = event.payload?.qr_code?.entity?.id;
      const refunded = event.payload?.refund?.entity;
      if (paymentId && ((type === 'qr_code.credited' && qrId) || (type === 'payment.authorized' && !paid.order_id))) {
        // Read the payment back from Razorpay: proves it is on our merchant account, its status, and for how much.
        const payment = await razorpay('GET', `/payments/${encodeURIComponent(paymentId)}`);
        if (payment.id !== paymentId) throw new Error('wrong payment');
        const paidQr = type === 'qr_code.credited' ? qrId : await qrOfPayment(payment);
        const result = paidQr ? (await credit(payment, paidQr)).result : 'ignored';
        if (result === 'not_captured') throw new Error('payment not captured yet');
        handled = result !== 'ignored';
      } else if (type === 'refund.processed' && refunded?.id && refunded.payment_id) {
        handled = await refund(refunded);
      } else if (type === 'qr_code.closed' && qrId) {
        await deps.rpc('volunteer_srv_qr_closed', { p_qr_id: qrId });
        handled = true;
      }
      await end(handled ? 'processed' : 'ignored');
      return json(200, { status: 'ok' });
    } catch (err: any) {
      console.error('[Volunteer] webhook failed:', type, err?.message || err);
      await end('failed', String(err?.message || err)).catch(() => {});
      return json(500, { error: 'try_again' });          // Razorpay sends it again
    }
  }

  /* ── Admin ───────────────────────────────────────────────────────────── */

  /** Easy to read out loud: no 0/O, 1/l/I. */
  function newPassword(): string {
    const letters = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const out: string[] = [];
    while (out.length < 12) {
      const [b] = crypto.getRandomValues(new Uint8Array(1));
      if (b < 256 - (256 % letters.length)) out.push(letters[b % letters.length]);
    }
    return out.join('');
  }

  async function addVolunteers(req: Request) {
    const auth = await caller(req);
    const body: any = await req.json().catch(() => ({}));
    const people: any[] = Array.isArray(body.people) ? body.people : [];
    if (!people.length || people.length > MAX_IMPORT) throw new ApiError(400, 'bad_request');
    const results: any[] = [];
    for (const p of people) {
      const email = String(p?.email ?? '').trim().toLowerCase().slice(0, 200);
      const who = { p_name: String(p?.name ?? ''), p_email: email, p_phone: String(p?.phone ?? '') };
      try {
        const { auth_user_id } = await deps.rpc('volunteer_srv_add_check', { p_admin_auth: auth, ...who });
        const password = auth_user_id ? null : newPassword();
        const userId = auth_user_id ?? (await deps.createUser(email, password!, who.p_name.trim()));
        try {
          const made = await deps.rpc('volunteer_srv_add', {
            p_admin_auth: auth, p_auth_user: userId, ...who, p_role: p?.role === 'admin' ? 'admin' : 'volunteer',
          });
          // Shown to the admin once. null = this person signs in with the Mr Chikoo password they already have.
          results.push({ email, ok: true, code: made.code, password });
        } catch (err) {
          if (!auth_user_id) await deps.deleteUser(userId).catch(() => {});
          throw err;
        }
      } catch (err: any) {
        if (err?.message === 'not_admin' || err?.message === 'not_volunteer') throw err;
        results.push({ email, ok: false, error: DB_CODES[err?.message] ? err.message : 'server_error' });
        if (!DB_CODES[err?.message]) console.error('[Volunteer] add failed:', err?.message || err);
      }
    }
    return json(200, { results });
  }

  async function sync(req: Request) {
    const auth = await caller(req);
    const ids: string[] = await deps.rpc('volunteer_srv_sync_list', { p_admin_auth: auth });
    requirePayments();
    const since = Date.now() - 3 * 86_400_000;
    let credited = 0;
    let failed = 0;
    const queue = [...ids];
    await Promise.all(Array.from({ length: 5 }, async () => {
      for (let id = queue.shift(); id; id = queue.shift()) {
        try {
          const r = await creditFromQr(id, since);
          credited += r.credited;
          if (r.failed) failed++;
        } catch { failed++; }
      }
    }));
    return json(200, { checked: ids.length, credited, failed });
  }

  /* ── Emergency push (Web Push, RFC 8030 and 8292) ────────────────────── */

  let vapid: Promise<{ pub: string; key: CryptoKey }> | null = null;

  /** The key pair that identifies this server to the push services: from the settings, or made once and kept in the database. */
  async function loadVapid() {
    let pub = env('VOLUNTEER_VAPID_PUBLIC_KEY');
    let priv = env('VOLUNTEER_VAPID_PRIVATE_KEY');
    if (!pub || !priv) {
      let saved: string | null = await deps.rpc('volunteer_srv_setting', { p_key: 'vapid' });
      if (!saved) {
        const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair;
        const raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey) as ArrayBuffer);
        const { d } = await crypto.subtle.exportKey('jwk', pair.privateKey) as JsonWebKey;
        // Two servers at the same moment: the first pair stays.
        saved = await deps.rpc('volunteer_srv_setting', { p_key: 'vapid', p_value: JSON.stringify({ pub: b64url(raw), priv: d }) });
      }
      ({ pub, priv } = JSON.parse(saved!));
    }
    const point = fromB64url(pub);
    const jwk = { kty: 'EC', crv: 'P-256', x: b64url(point.slice(1, 33)), y: b64url(point.slice(33, 65)), d: priv };
    return { pub, key: await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
  }
  const vapidKeys = () => (vapid ??= loadVapid().catch((err) => { vapid = null; throw err; }));

  /** Wakes the devices. The message has no content at all: the text is fixed in public/volunteer-sw.js, so nothing private leaves. */
  async function push(to: { id: string; endpoint: string }[]): Promise<number> {
    if (!to.length) return 0;
    const { pub, key } = await vapidKeys();
    const text = (value: unknown) => b64url(new TextEncoder().encode(JSON.stringify(value)));
    const ok: string[] = [];
    const gone: string[] = [];
    await Promise.all(to.map(async ({ id, endpoint }) => {
      try {
        const claim = `${text({ typ: 'JWT', alg: 'ES256' })}.${text({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: 'https://mrchikoo.com' })}`;
        const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(claim));
        const res = await http(endpoint, {
          method: 'POST',
          headers: { Authorization: `vapid t=${claim}.${b64url(new Uint8Array(signature))}, k=${pub}`, TTL: '600', Urgency: 'high' },
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) ok.push(id);
        else if (res.status === 404 || res.status === 410) gone.push(id);
        else console.error('[Volunteer] push refused:', new URL(endpoint).host, res.status);
      } catch (err: any) { console.error('[Volunteer] push failed:', err?.message || err); }
    }));
    await deps.rpc('volunteer_srv_push_done', { p_ok: ok, p_gone: gone });
    return ok.length;
  }

  /** Called by the database's scheduler, and by the app of the person who needs help. Sends only what is due, each step once. */
  async function dispatchSos(req: Request) {
    const given = req.headers.get('x-volunteer-cron');
    if (given) {
      if (!sameText(given, (await deps.rpc('volunteer_srv_setting', { p_key: 'cron_secret' })) || '')) throw new ApiError(401, 'signed_out');
    } else await caller(req);
    await push(await deps.rpc('volunteer_srv_sos_claim', {}));
    // Nobody in the app is told that a push arrived: only an admin's answer proves that.
    return json(200, { status: 'ok' });
  }

  async function pushKey(req: Request) {
    await caller(req);
    return json(200, { key: (await vapidKeys()).pub });
  }

  async function pushTest(req: Request) {
    const auth = await caller(req);
    const body: any = await req.json().catch(() => ({}));
    return json(200, { sent: await push(await deps.rpc('volunteer_srv_push_test', { p_admin_auth: auth, p_endpoint: String(body.endpoint ?? '') })) });
  }

  /** `path` starts after /api/volunteer (or after the Edge Function's name). */
  return async function handle(req: Request, path: string): Promise<Response> {
    try {
      if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
      const clean = path.replace(/\/+$/, '');
      if (clean === '/webhook') return await webhook(req);
      if (clean === '/sessions') return await startSession(req);
      if (clean === '/share-qr') return await shareQr(req);
      if (clean === '/share-qr/image') return await shareQrImage(req);
      if (clean === '/share-qr/check') return await shareQrCheck(req);
      if (clean === '/admin/volunteers') return await addVolunteers(req);
      if (clean === '/admin/sync') return await sync(req);
      if (clean === '/sos/dispatch') return await dispatchSos(req);
      if (clean === '/push/key') return await pushKey(req);
      if (clean === '/admin/push-test') return await pushTest(req);
      const m = clean.match(/^\/sessions\/([0-9a-f-]{36})\/(check|cancel)$/i);
      if (m) return await (m[2] === 'check' ? checkSession : cancelSession)(req, m[1]);
      return json(404, { error: 'not_found' });
    } catch (err: any) {
      if (err instanceof ApiError) return json(err.status, { error: err.code });
      if (DB_CODES[err?.message]) return json(DB_CODES[err.message], { error: err.message });
      console.error('[Volunteer]', path, err?.message || err);
      return json(500, { error: 'server_error' });
    }
  };
}
