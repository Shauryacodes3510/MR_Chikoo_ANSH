// A complete volunteer backend without any network: real Postgres (PGlite) running the real migration, the real
// payment backend (core.ts), and a fake Razorpay. Used by the tests and by demo mode. Never part of a live build.
import type { PGlite } from '@electric-sql/pglite';
import { createVolunteerHandler, hmacHex, type VolunteerDeps } from '../../../supabase/functions/_shared/volunteer/core';

/** The parts of Supabase the migration relies on. */
const SUPABASE_STUB = `
  CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
  CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE TABLE auth.users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE, raw_user_meta_data jsonb, created_at timestamptz DEFAULT now());
  CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, is_admin boolean DEFAULT false);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
    $$ SELECT nullif(current_setting('request.jwt.claims', true)::jsonb->>'sub', '')::uuid $$;
  GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
  CREATE PUBLICATION supabase_realtime;
`;

export class LocalDb {
  constructor(public pg: PGlite) {}

  async migrate(sql: string) {
    await this.pg.exec(SUPABASE_STUB);
    await this.pg.exec(sql);
  }

  /** Runs SQL the way Supabase would for this visitor: role + auth.uid(). */
  async as<T = any>(role: 'anon' | 'authenticated' | 'service_role', userId: string | null, sql: string, params: unknown[] = []): Promise<T[]> {
    return this.pg.transaction(async (tx) => {
      await tx.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: userId ?? '', role })]);
      await tx.exec(`SET LOCAL ROLE ${role}`);
      return (await tx.query<T>(sql, params as any[])).rows;
    });
  }

  async rpc(role: 'authenticated' | 'service_role', userId: string | null, name: string, args: Record<string, unknown> = {}): Promise<any> {
    const keys = Object.keys(args);
    const list = keys.map((k, i) => `${k} => $${i + 1}`).join(', ');
    const rows = await this.as(role, userId, `SELECT public.${name}(${list}) AS out`, keys.map((k) => args[k]));
    return (rows[0] as any)?.out;
  }

  async addLogin(email: string): Promise<string> {
    const r = await this.pg.query<{ id: string }>('INSERT INTO auth.users (email) VALUES ($1) RETURNING id', [email]);
    return r.rows[0].id;
  }
}

/** Behaves like the parts of Razorpay's API that core.ts calls. */
export class FakeRazorpay {
  qrs = new Map<string, any>();
  payments = new Map<string, any>();
  refunds: any[] = [];
  requests: { method: string; path: string; body: any }[] = [];
  openQrAllowed = true;
  captureDown = false;
  /** Runs when a capture arrives, before it is answered. For tests where somebody else is faster. */
  beforeCapture: ((payment: any) => void) | null = null;
  down = false;
  /** Razorpay's optional "qr_image_content" feature: the text inside the QR comes with the answer. */
  imageContent = false;
  image: { type: string; bytes: Uint8Array } = { type: 'image/png', bytes: new Uint8Array([137, 80, 78, 71]) };
  private n = 1000;
  constructor(private qrImage: (id: string) => string = (id) => `https://rzp.io/i/${id}`) {}

  fetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const path = url.pathname.replace('/v1', '');
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    this.requests.push({ method: init?.method || 'GET', path, body });
    const answer = (status: number, data: unknown) => new Response(JSON.stringify(data), { status });
    const refuse = (description: string) => answer(400, { error: { code: 'BAD_REQUEST_ERROR', description } });
    if (this.down) throw new TypeError('network error');

    if (url.hostname === 'rzp.io') return new Response(this.image.bytes as BodyInit, { headers: { 'Content-Type': this.image.type } });
    if (path === '/payments/qr_codes' && init?.method === 'GET') {
      const qr = this.qrs.get(this.payments.get(url.searchParams.get('payment_id') || '')?.qr);
      return qr ? answer(200, { entity: 'collection', count: 1, items: [qr] }) : refuse('No QR code found for this payment');
    }
    if (path === '/payments/qr_codes') {
      if (body.usage === 'single_use' && !body.fixed_amount) return refuse('single_use needs fixed_amount');
      if (body.usage === 'multiple_use' && body.close_by) return refuse('close_by is not allowed for multiple_use');
      if (body.usage === 'multiple_use' && !this.openQrAllowed) return refuse('This feature is not enabled for your account');
      const id = `qr_Fake${this.n++}`;
      const qr = { id, entity: 'qr_code', status: 'active', image_url: this.qrImage(id), ...(this.imageContent ? { image_content: `upi://pay?pa=${id}@fake&pn=MrChikoo` } : {}), ...body };
      this.qrs.set(id, qr);
      return answer(200, qr);
    }
    let m = path.match(/^\/payments\/qr_codes\/(.+)\/payments$/);
    if (m) {
      const from = Number(url.searchParams.get('from') || 0);
      const items = [...this.payments.values()].filter((p) => p.qr === m![1] && p.created_at >= from);
      const skip = Number(url.searchParams.get('skip') || 0);
      return answer(200, { entity: 'collection', count: items.length, items: items.slice(skip, skip + 100) });
    }
    m = path.match(/^\/payments\/qr_codes\/(.+)\/close$/);
    if (m) { this.qrs.get(m[1]).status = 'closed'; return answer(200, this.qrs.get(m[1])); }
    m = path.match(/^\/payments\/([^/]+)\/refunds$/);
    if (m) return answer(200, { items: this.refunds.filter((r) => r.payment_id === m![1]) });
    m = path.match(/^\/payments\/([^/]+)\/capture$/);
    if (m && this.payments.has(m[1])) {
      const p = this.payments.get(m[1]);
      this.beforeCapture?.(p);
      if (this.captureDown) return answer(500, { error: { code: 'SERVER_ERROR', description: 'Try again' } });
      if (p.status !== 'authorized') return refuse('This payment has already been captured');
      if (body.amount !== p.amount) return refuse('Capture amount must be equal to the amount authorized');
      if (body.currency !== p.currency) return refuse('Capture request currency must be same as payment currency');
      return answer(200, this.capture(p.id));
    }
    m = path.match(/^\/payments\/([^/]+)$/);
    if (m && this.payments.has(m[1])) return answer(200, this.payments.get(m[1]));
    return refuse('The id provided does not exist');
  };

  /** A donor pays this QR. Returns the payment as Razorpay stores it. */
  pay(qrId: string, amountPaise: number, over: Record<string, unknown> = {}) {
    const qr = this.qrs.get(qrId);
    const fee = Math.round(amountPaise * 0.0236);
    const payment = {
      id: `pay_Fake${this.n++}`, entity: 'payment', amount: amountPaise, currency: 'INR', status: 'captured', captured: true, method: 'upi',
      amount_refunded: 0, fee, tax: Math.round(fee * 0.1525), notes: qr?.notes ?? {}, created_at: Math.floor(Date.now() / 1000), qr: qrId, ...over,
    };
    this.payments.set(payment.id, payment);
    return payment;
  }

  /** A donor pays, but Razorpay has not collected the money yet. */
  authorize(qrId: string, amountPaise: number, over: Record<string, unknown> = {}) {
    return this.pay(qrId, amountPaise, { status: 'authorized', captured: false, fee: null, tax: null, order_id: null, ...over });
  }

  capture(paymentId: string) {
    const p = this.payments.get(paymentId);
    const fee = Math.round(p.amount * 0.0236);
    const done = { ...p, status: 'captured', captured: true, fee, tax: Math.round(fee * 0.1525) };
    this.payments.set(paymentId, done);
    return done;
  }

  refund(paymentId: string, amountPaise: number) {
    const p = this.payments.get(paymentId);
    p.amount_refunded += amountPaise;
    const refund = { id: `rfnd_Fake${this.n++}`, payment_id: paymentId, amount: amountPaise, status: 'processed', created_at: Math.floor(Date.now() / 1000) };
    this.refunds.push(refund);
    return refund;
  }
}

export const LOCAL_WEBHOOK_SECRET = 'local-only-webhook-secret';

/** core.ts wired to the local database and the fake Razorpay. The bearer token is simply the user id. */
export function localApi(db: LocalDb, razorpay: FakeRazorpay, env: Record<string, string> = {}, over: Partial<VolunteerDeps> = {}) {
  const vars: Record<string, string> = {
    VOLUNTEER_PAYMENTS_ENABLED: 'true', RAZORPAY_KEY_ID: 'rzp_fake', RAZORPAY_KEY_SECRET: 'fake', RAZORPAY_WEBHOOK_SECRET: LOCAL_WEBHOOK_SECRET, ...env,
  };
  const handle = createVolunteerHandler({
    rpc: (name, args) => db.rpc('service_role', null, name, args),
    getUserId: async (token) => (await db.pg.query<{ id: string }>('SELECT id FROM auth.users WHERE id::text = $1', [token])).rows[0]?.id ?? null,
    createUser: (email) => db.addLogin(email),
    deleteUser: async (id) => { await db.pg.query('DELETE FROM auth.users WHERE id = $1', [id]); },
    env: (name) => vars[name],
    fetch: razorpay.fetch,
    ...over,
  });

  async function call(userId: string | null, path: string, body: unknown = {}, headers: Record<string, string> = {}): Promise<{ status: number; body: any }> {
    const res = await handle(new Request('http://local', {
      method: 'POST', headers: { ...headers, ...(userId ? { authorization: `Bearer ${userId}` } : {}) }, body: JSON.stringify(body),
    }), path);
    return { status: res.status, body: await res.json() };
  }

  /** Sends a signed webhook, exactly as Razorpay would. */
  async function webhook(event: string, payload: Record<string, any>, opts: { id?: string; signature?: string; account?: string } = {}) {
    const raw = JSON.stringify({
      entity: 'event', account_id: opts.account ?? 'acc_Fake', event,
      payload: Object.fromEntries(Object.entries(payload).map(([k, entity]) => [k, { entity }])),
    });
    const res = await handle(new Request('http://local', {
      method: 'POST', body: raw,
      headers: {
        'x-razorpay-signature': opts.signature ?? (await hmacHex(LOCAL_WEBHOOK_SECRET, new TextEncoder().encode(raw))),
        'x-razorpay-event-id': opts.id ?? `evt_${crypto.randomUUID()}`,
      },
    }), '/webhook');
    return { status: res.status, body: await res.json() };
  }

  const credited = (payment: any, opts = {}) => webhook('qr_code.credited', { payment, qr_code: razorpay.qrs.get(payment.qr) ?? { id: payment.qr } }, opts);
  return { call, webhook, credited };
}
