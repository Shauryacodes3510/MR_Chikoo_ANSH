import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerPaymentRoutes } from '../../../../server_payments';
import { loadRazorpayScript } from '../../../lib/certificate';
import { startPlannerPayment } from './payment';

vi.mock('../../../lib/certificate', () => ({
  getAccessToken: async () => 'tok',
  loadRazorpayScript: vi.fn(async () => true),
}));

// The plan is off sale for now; these tests keep the payment code ready for when it comes back.
const sale = vi.hoisted(() => ({ on: true }));
vi.mock('../plannerTypes', async (original) => {
  const real = await original<typeof import('../plannerTypes')>();
  return { ...real, get PLANNER_SELLING() { return sale.on; } };
});

const KEY_SECRET = 'test-key-secret';
const HOOK_SECRET = 'test-hook-secret';
const sign = (secret: string, data: string | Buffer) => crypto.createHmac('sha256', secret).update(data).digest('hex');

type Row = Record<string, any>;

/** In-memory Supabase with the filters these routes use, and the two unlock functions as the SQL defines them. */
function fakeDb(opts: { productColumn?: boolean } = {}) {
  const productColumn = opts.productColumn ?? true;
  const tables: Record<string, Row[]> = { payments: [], certificates: [], planner_access: [], quiz_attempts: [] };
  const rpcCalls: string[] = [];
  let failNextRead: any = null;
  const missing = { code: '42703', message: 'column payments.product does not exist' };
  const fail = (code: string) => ({ data: null, error: { code, message: code } });

  const from = (table: string) => {
    const filters: ((r: Row) => boolean)[] = [];
    let error: any = null;
    let patch: Row | null = null;
    let single = false;
    let head = false;
    const usesProduct = (col: string) => {
      if (table === 'payments' && !productColumn && /\bproduct\b/.test(col)) error = missing;
    };
    const run = () => {
      if (failNextRead) { const e = failNextRead; failNextRead = null; return { data: null, error: e }; }
      if (error) return { data: null, error };
      const rows = tables[table].filter((r) => filters.every((f) => f(r)));
      if (patch) { rows.forEach((r) => Object.assign(r, patch)); return { data: null, error: null }; }
      if (head) return { count: rows.length, data: null, error: null };
      return { data: single ? rows.at(-1) ?? null : rows, error: null };
    };
    const q: any = {
      select: (cols: string, o?: any) => { usesProduct(cols); head = !!o?.head; return q; },
      update: (p: Row) => { patch = p; return q; },
      eq: (c: string, v: any) => { usesProduct(c); filters.push((r) => r[c] === v); return q; },
      gte: (c: string, v: any) => { filters.push((r) => r[c] >= v); return q; },
      order: () => q,
      limit: () => q,
      maybeSingle: () => { single = true; return q; },
      then: (ok: any, bad: any) => Promise.resolve(run()).then(ok, bad),
      insert: async (r: Row) => {
        if ('product' in r && !productColumn) return { data: null, error: { code: 'PGRST204', message: 'no product column' } };
        tables[table].push({
          id: `p${tables[table].length + 1}`,
          created_at: new Date().toISOString(),
          ...(productColumn ? { product: 'certificate' } : {}),
          ...r,
        });
        return { data: null, error: null };
      },
    };
    return q;
  };

  const rpc = async (name: string, a: any) => {
    rpcCalls.push(name);
    const pay = tables.payments.find((p) => p.gateway_order_id === a.p_order_id);
    if (!pay) return fail('P0002');
    const planner = name === 'mark_planner_paid';
    if (planner && pay.product !== 'planner') return fail('22023');
    if (a.p_amount_paise !== pay.amount_paise) return fail('22023');
    if (planner) {
      if (pay.status !== 'paid') {
        Object.assign(pay, { status: 'paid', gateway_payment_id: a.p_payment_id });
        if (tables.planner_access.some((x) => x.user_id === pay.user_id)) pay.failure_reason = 'duplicate payment - refund needed';
        else tables.planner_access.push({ user_id: pay.user_id });
      }
      return { data: true, error: null };
    }
    pay.status = 'paid';
    const cert = tables.certificates.find((c) => c.id === pay.certificate_id)!;
    cert.paid = true;
    return { data: cert, error: null };
  };

  const users: Record<string, string> = { tokA: 'user-a', tokB: 'user-b' };
  const client = {
    from,
    rpc,
    auth: {
      getUser: async (t: string) =>
        users[t] ? { data: { user: { id: users[t], email: `${users[t]}@example.com` } }, error: null } : { data: null, error: { message: 'bad' } },
    },
  };
  return { client, tables, rpcCalls, failNext: (e: any) => { failNextRead = e; } };
}

function setup(opts: { productColumn?: boolean } = {}) {
  const db = fakeDb(opts);
  const routes: Record<string, any> = {};
  registerPaymentRoutes({ post: (p: string, h: any) => { routes[p] = h; } } as any, () => db.client);

  const rzpPayments: Record<string, Row> = {};
  const orders: Row[] = [];
  const captures: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: any) => {
    const path = String(url).replace('https://api.razorpay.com/v1', '');
    const json = (body: any) => ({ ok: true, status: 200, json: async () => body });
    if (path === '/orders') {
      const o = { id: `order_${orders.length + 1}`, ...JSON.parse(init.body) };
      orders.push(o);
      return json(o);
    }
    const id = path.split('/')[2];
    if (path.endsWith('/capture')) { captures.push(id); rzpPayments[id].status = 'captured'; }
    return json(rzpPayments[id]);
  }));

  const post = async (path: string, req: { token?: string; body?: any; headers?: any }) => {
    const res: any = { code: 200, status(c: number) { this.code = c; return this; }, json(b: any) { this.body = b; return this; }, send(b: any) { this.body = b; return this; } };
    await routes[path]({ headers: { ...(req.token ? { authorization: `Bearer ${req.token}` } : {}), ...req.headers }, body: req.body ?? {} }, res);
    return { status: res.code as number, body: res.body };
  };
  const buy = (token = 'tokA', body: any = {}) => post('/api/payments/planner/create-order', { token, body });
  const buyCert = (token = 'tokA') => post('/api/payments/create-order', { token });
  const pay = (orderId: string, over: Row = {}) => {
    const amount = orders.find((o) => o.id === orderId)?.amount;
    rzpPayments.pay_1 = { id: 'pay_1', order_id: orderId, amount, currency: 'INR', status: 'captured', ...over };
  };
  const verify = (orderId: string, token = 'tokA', signature = sign(KEY_SECRET, `${orderId}|pay_1`)) =>
    post('/api/payments/verify', { token, body: { razorpay_order_id: orderId, razorpay_payment_id: 'pay_1', razorpay_signature: signature } });
  const hook = (event: string, entity: Row, signature?: string) => {
    const raw = Buffer.from(JSON.stringify({ event, payload: { payment: { entity } } }));
    return post('/api/payments/razorpay-webhook', { body: raw, headers: { 'x-razorpay-signature': signature ?? sign(HOOK_SECRET, raw) } });
  };
  const captured = (orderId: string, over: Row = {}) =>
    hook('payment.captured', { id: 'pay_1', order_id: orderId, amount: orders.find((o) => o.id === orderId)?.amount, currency: 'INR', ...over });
  return { ...db, orders, captures, buy, buyCert, pay, verify, hook, captured };
}

beforeEach(() => {
  vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_fake');
  vi.stubEnv('RAZORPAY_KEY_SECRET', KEY_SECRET);
  vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', HOOK_SECRET);
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'fake');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('planner order', () => {
  it('makes no order while the plan is off sale', async () => {
    const t = setup();
    sale.on = false;
    try {
      expect((await t.buy()).status).toBe(410);
      expect(t.orders).toHaveLength(0);
    } finally {
      sale.on = true;
    }
  });

  it('needs sign-in', async () => {
    const t = setup();
    expect((await t.buy('nope')).status).toBe(401);
    expect(t.orders).toHaveLength(0);
  });

  it('ignores a price sent by the browser and needs no certificate', async () => {
    const t = setup();
    const r = await t.buy('tokA', { amount: 100, amount_paise: 100, product: 'certificate' });
    expect(r.body).toMatchObject({ success: true, amount: 9900, currency: 'INR' });
    expect(t.orders[0]).toMatchObject({ amount: 9900, currency: 'INR' });
    expect(t.tables.payments[0]).toMatchObject({ product: 'planner', certificate_id: null, amount_paise: 9900, user_id: 'user-a' });
  });

  it('answers alreadyPaid when unlocked', async () => {
    const t = setup();
    t.tables.planner_access.push({ user_id: 'user-a' });
    const r = await t.buy();
    expect(r.status).toBe(409);
    expect(r.body.alreadyPaid).toBe(true);
    expect(t.orders).toHaveLength(0);
  });

  it('reuses only a recent unpaid planner order of the same user', async () => {
    const t = setup();
    t.tables.certificates.push({ id: 'c1', user_id: 'user-a', cert_code: 'X', paid: false });
    const cert = (await t.buyCert()).body.orderId;
    const first = (await t.buy()).body.orderId;
    expect(first).not.toBe(cert);
    expect((await t.buy()).body.orderId).toBe(first);
    expect((await t.buy('tokB')).body.orderId).not.toBe(first);
    t.tables.payments.find((p) => p.gateway_order_id === first)!.created_at = new Date(Date.now() - 31 * 60_000).toISOString();
    expect((await t.buy()).body.orderId).not.toBe(first);
  });

  it('stops after 10 orders in an hour', async () => {
    const t = setup();
    for (let i = 0; i < 10; i++) t.tables.payments.push({ user_id: 'user-a', status: 'failed', product: 'planner', created_at: new Date().toISOString() });
    expect((await t.buy()).status).toBe(429);
  });

  it('creates no Razorpay order before the migration', async () => {
    const t = setup({ productColumn: false });
    expect((await t.buy()).status).toBe(500);
    expect(t.orders).toHaveLength(0);
  });
});

describe('planner unlock', () => {
  const started = async () => {
    const t = setup();
    const orderId = (await t.buy()).body.orderId as string;
    t.pay(orderId);
    return { ...t, orderId };
  };

  it('verify unlocks the planner', async () => {
    const t = await started();
    expect((await t.verify(t.orderId)).body).toEqual({ success: true, paid: true });
    expect(t.rpcCalls).toEqual(['mark_planner_paid']);
    expect(t.tables.planner_access).toEqual([{ user_id: 'user-a' }]);
  });

  it('captures an authorized payment', async () => {
    const t = await started();
    t.pay(t.orderId, { status: 'authorized' });
    expect((await t.verify(t.orderId)).body.paid).toBe(true);
    expect(t.captures).toEqual(['pay_1']);
  });

  it.each([{ amount: 900 }, { currency: 'USD' }])('verify rejects %o and never captures it', async (over) => {
    const t = await started();
    t.pay(t.orderId, { status: 'authorized', ...over });
    expect((await t.verify(t.orderId)).status).toBe(400);
    expect(t.captures).toEqual([]);
    expect(t.tables.planner_access).toEqual([]);
  });

  it.each([{ amount: 900 }, { currency: 'USD' }])('webhook ignores %o', async (over) => {
    const t = await started();
    expect(await t.captured(t.orderId, over)).toEqual({ status: 200, body: 'ignored' });
    expect(t.tables.planner_access).toEqual([]);
  });

  it('wrong user cannot verify', async () => {
    const t = await started();
    expect((await t.verify(t.orderId, 'tokB')).status).toBe(404);
    expect(t.tables.planner_access).toEqual([]);
  });

  it('bad signatures unlock nothing', async () => {
    const t = await started();
    expect((await t.verify(t.orderId, 'tokA', 'ab'.repeat(32))).status).toBe(400);
    expect((await t.hook('payment.captured', { id: 'pay_1', order_id: t.orderId, amount: 9900, currency: 'INR' }, 'ab'.repeat(32))).status).toBe(400);
    expect(t.rpcCalls).toEqual([]);
  });

  it('a payment that is not completed unlocks nothing', async () => {
    const t = await started();
    t.pay(t.orderId, { status: 'failed' });
    expect((await t.verify(t.orderId)).status).toBe(409);
    expect(t.rpcCalls).toEqual([]);
  });

  it('tab closed: the webhook alone unlocks, and repeating it changes nothing', async () => {
    const t = await started();
    for (let i = 0; i < 3; i++) expect(await t.captured(t.orderId)).toEqual({ status: 200, body: 'ok' });
    expect(t.tables.planner_access).toHaveLength(1);
    expect(t.tables.payments[0].failure_reason).toBeUndefined();
  });

  it('verify and webhook both arriving unlock once', async () => {
    const t = await started();
    const [v, h] = await Promise.all([t.verify(t.orderId), t.captured(t.orderId)]);
    expect([v.body.paid, h.status]).toEqual([true, 200]);
    expect(t.tables.planner_access).toHaveLength(1);
  });

  it('failed first, then captured on the same order', async () => {
    const t = await started();
    await t.hook('payment.failed', { id: 'pay_0', order_id: t.orderId, error_description: 'declined' });
    expect(t.tables.payments[0].status).toBe('failed');
    await t.captured(t.orderId);
    expect(t.tables.payments[0].status).toBe('paid');
    expect(t.tables.planner_access).toHaveLength(1);
    await t.hook('payment.failed', { id: 'pay_0', order_id: t.orderId });
    expect(t.tables.payments[0].status).toBe('paid');
  });

  it('a database error makes Razorpay retry instead of guessing the product', async () => {
    const t = await started();
    t.failNext({ code: '57014', message: 'timeout' });
    expect((await t.captured(t.orderId)).status).toBe(500);
    expect(t.rpcCalls).toEqual([]);
  });
});

describe.each([true, false])('certificate flow, product column present: %s', (productColumn) => {
  const started = async () => {
    const t = setup({ productColumn });
    t.tables.certificates.push({ id: 'c1', user_id: 'user-a', cert_code: 'CHK-1', paid: false });
    const r = await t.buyCert();
    return { ...t, r, orderId: r.body.orderId as string };
  };

  it('order is Rs 9, and is reused', async () => {
    const t = await started();
    expect(t.r.body).toMatchObject({ success: true, amount: 900, certCode: 'CHK-1' });
    expect(t.tables.payments[0]).toMatchObject({ certificate_id: 'c1', amount_paise: 900 });
    expect((await t.buyCert()).body.orderId).toBe(t.orderId);
    expect(t.orders).toHaveLength(1);
  });

  it('verify and webhook unlock the certificate only', async () => {
    const t = await started();
    t.pay(t.orderId);
    expect((await t.verify(t.orderId)).body).toEqual({ success: true, paid: true });
    expect((await t.captured(t.orderId)).body).toBe('ok');
    expect(t.rpcCalls).toEqual(['mark_certificate_paid', 'mark_certificate_paid']);
    expect(t.tables.certificates[0].paid).toBe(true);
    expect(t.tables.planner_access).toEqual([]);
  });

  it('unknown order in the webhook is acknowledged and ignored', async () => {
    const t = await started();
    expect(await t.captured('order_unknown', { amount: 900 })).toEqual({ status: 200, body: 'ignored' });
    expect(t.rpcCalls).toEqual(['mark_certificate_paid']);
  });
});

describe('startPlannerPayment in the browser', () => {
  /** Checkout that pays at once; `routes` answers our own API. */
  const browser = (source: string, routes: Record<string, any>) => {
    vi.mocked(loadRazorpayScript).mockClear();
    vi.stubGlobal('window', {
      location: { search: source ? `?source=${source}` : '' },
      Razorpay: class {
        constructor(private o: any) {}
        on() {}
        open() { this.o.handler({ razorpay_payment_id: 'pay_1' }); }
      },
    });
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url);
      const body = routes[url];
      return { ok: !!body?.success, json: async () => body };
    });
    return calls;
  };
  const order = { success: true, orderId: 'order_1', amount: 9900, currency: 'INR' };

  it('never touches Razorpay in the Android app', async () => {
    const calls = browser('android', {});
    expect((await startPlannerPayment()).ok).toBe(false);
    expect(calls).toEqual([]);
    expect(loadRazorpayScript).not.toHaveBeenCalled();
  });

  it('verify fails but the webhook unlocked it', async () => {
    browser('', {
      '/api/payments/planner/create-order': order,
      '/api/payments/verify': { success: false },
      '/api/planner/home': { success: true, access: { paid: true } },
    });
    expect(await startPlannerPayment()).toEqual({ ok: true, reference: 'pay_1' });
  });

  it('is not ok when nothing confirms the payment', async () => {
    vi.useFakeTimers();
    browser('', {
      '/api/payments/planner/create-order': order,
      '/api/payments/verify': { success: true, paid: false },
      '/api/planner/home': { success: true, access: { paid: false } },
    });
    const result = startPlannerPayment();
    await vi.runAllTimersAsync();
    vi.useRealTimers();
    expect(await result).toMatchObject({ ok: false, reference: 'pay_1' });
  });
});
