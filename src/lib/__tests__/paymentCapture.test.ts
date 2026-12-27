import crypto from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { registerPaymentRoutes } from '../../../server_payments';

// Rs 9 certificate payments must be collected even if the student closes the page.

const sign = (secret: string, data: string | Buffer) => crypto.createHmac('sha256', secret).update(data).digest('hex');

function setup() {
  const cert = { id: 'c1', user_id: 'user-a', cert_code: 'CHK-1', paid: false };
  const tables: Record<string, any[]> = { payments: [], certificates: [cert], quiz_attempts: [] };
  const client = {
    auth: { getUser: async () => ({ data: { user: { id: 'user-a', email: null } }, error: null }) },
    from(table: string) {
      const filters: ((r: any) => boolean)[] = [];
      const rows = () => tables[table].filter((r) => filters.every((f) => f(r)));
      const q: any = {
        select: () => q, order: () => q, limit: () => q,
        eq: (c: string, v: any) => { filters.push((r) => r[c] === v); return q; },
        gte: (c: string, v: any) => { filters.push((r) => r[c] >= v); return q; },
        maybeSingle: async () => ({ data: rows().at(-1) ?? null, error: null }),
        insert: async (r: any) => { tables[table].push({ created_at: new Date().toISOString(), ...r }); return { error: null }; },
        then: (ok: any, bad: any) => Promise.resolve({ data: rows(), count: rows().length, error: null }).then(ok, bad),
      };
      return q;
    },
    async rpc(name: string, a: any) {
      expect(name).toBe('mark_certificate_paid');
      const pay = tables.payments.find((p) => p.gateway_order_id === a.p_order_id);
      if (!pay) return { data: null, error: { code: 'P0002' } };
      pay.status = 'paid';
      cert.paid = true;
      return { data: cert, error: null };
    },
  };
  const routes: Record<string, any> = {};
  registerPaymentRoutes({ post: (p: string, h: any) => { routes[p] = h; } } as any, () => client);

  const rzp = { orders: [] as any[], captures: [] as any[], payment: null as any, refuseCaptureOption: false, onCapture: null as null | (() => void), captureDown: false };
  vi.stubGlobal('fetch', async (url: string, init: any) => {
    const path = String(url).replace('https://api.razorpay.com/v1', '');
    const answer = (status: number, body: any) => ({ ok: status < 300, status, json: async () => structuredClone(body) });
    const refuse = (description: string) => answer(400, { error: { code: 'BAD_REQUEST_ERROR', description } });
    if (path === '/orders') {
      const body = JSON.parse(init.body);
      if (rzp.refuseCaptureOption && body.payment) return refuse('payment is not allowed');
      rzp.orders.push({ id: `order_${rzp.orders.length + 1}`, ...body });
      return answer(200, rzp.orders.at(-1));
    }
    if (path === '/payments/pay_1/capture') {
      rzp.onCapture?.();
      if (rzp.captureDown) return answer(502, {});
      if (rzp.payment.status !== 'authorized') return refuse('This payment has already been captured');
      rzp.captures.push(JSON.parse(init.body));
      rzp.payment.status = 'captured';
    }
    return answer(200, rzp.payment);
  });

  const post = async (path: string, body: any, headers: any = {}) => {
    const res: any = { code: 200, status(c: number) { this.code = c; return this; }, json(b: any) { this.body = b; return this; }, send(b: any) { this.body = b; return this; } };
    await routes[path]({ headers: { authorization: 'Bearer t', ...headers }, body }, res);
    return { status: res.code as number, body: res.body };
  };
  const buy = () => post('/api/payments/create-order', {});
  const authorize = (over: any = {}) => { rzp.payment = { id: 'pay_1', order_id: 'order_1', amount: 900, currency: 'INR', status: 'authorized', ...over }; };
  const hook = (event = 'payment.authorized', signature?: string) => {
    const raw = Buffer.from(JSON.stringify({ event, payload: { payment: { entity: rzp.payment } } }));
    return post('/api/payments/razorpay-webhook', raw, { 'x-razorpay-signature': signature ?? sign('hook', raw) });
  };
  const verify = () => post('/api/payments/verify', { razorpay_order_id: 'order_1', razorpay_payment_id: 'pay_1', razorpay_signature: sign('key', 'order_1|pay_1') });
  return { cert, rzp, buy, authorize, hook, verify };
}

beforeEach(() => {
  vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_fake');
  vi.stubEnv('RAZORPAY_KEY_SECRET', 'key');
  vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'hook');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'fake');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it('asks Razorpay to capture the payment by itself', async () => {
  const t = setup();
  expect((await t.buy()).body).toMatchObject({ success: true, amount: 900 });
  expect(t.rzp.orders[0]).toMatchObject({ amount: 900, currency: 'INR', payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 1440 } } });
});

it('still sells if Razorpay refuses the capture option', async () => {
  const t = setup();
  t.rzp.refuseCaptureOption = true;
  expect((await t.buy()).body).toMatchObject({ success: true, orderId: 'order_1' });
  expect(t.rzp.orders).toHaveLength(1);
  expect(t.rzp.orders[0].payment).toBeUndefined();
});

it('page closed: the webhook alone captures and unlocks, once', async () => {
  const t = setup();
  await t.buy();
  t.authorize();
  for (let i = 0; i < 3; i++) expect(await t.hook()).toEqual({ status: 200, body: 'ok' });
  expect(t.rzp.captures).toEqual([{ amount: 900, currency: 'INR' }]);
  expect(t.cert.paid).toBe(true);
});

it('page open, but somebody captured a moment earlier: the student still gets the certificate', async () => {
  const t = setup();
  await t.buy();
  t.authorize();
  t.rzp.onCapture = () => { t.rzp.payment.status = 'captured'; };
  expect(await t.verify()).toEqual({ status: 200, body: { success: true, paid: true } });
});

it('is tried again when the capture fails', async () => {
  const t = setup();
  await t.buy();
  t.authorize();
  t.rzp.captureDown = true;
  expect((await t.hook()).status).toBe(500);
  expect(t.cert.paid).toBe(false);
  t.rzp.captureDown = false;
  expect((await t.hook()).status).toBe(200);
  expect(t.cert.paid).toBe(true);
});

it.each([{ amount: 100 }, { currency: 'USD' }, { order_id: 'order_unknown' }, { order_id: null }, { status: 'failed' }])('never captures %o', async (over) => {
  const t = setup();
  await t.buy();
  t.authorize(over);
  expect((await t.hook()).status).toBe(200);
  expect(t.rzp.captures).toEqual([]);
  expect(t.cert.paid).toBe(false);
});

it('ignores a webhook with a wrong signature', async () => {
  const t = setup();
  await t.buy();
  t.authorize();
  expect((await t.hook('payment.authorized', 'ab'.repeat(32))).status).toBe(400);
  expect(t.rzp.captures).toEqual([]);
});
