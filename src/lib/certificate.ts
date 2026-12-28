import { supabase, isSupabaseConfigured } from './supabase';
import {
  ChikooPurchaseEvent,
  PLAY_PRODUCT_ID,
  getBillingBridge,
  getCertificatePaymentMode,
  onPurchaseEvent,
} from './appPlatform';

/* ────────────────────────────────────────────────────────────────────────────
 * Roles — MUST match public.certificate_role_for_score() in the DB migration:
 *   < 50 beginner | 50..79 intermediate | >= 80 master
 * (The DB recomputes role from the score, so this is display-only.)
 * ──────────────────────────────────────────────────────────────────────────── */
export type CertificateRole = 'beginner' | 'intermediate' | 'master';

export interface RoleInfo {
  role: CertificateRole;
  /** Left part of the pill, e.g. "AI Maker" */
  title: string;
  /** Right part of the pill, e.g. "Intermediate" */
  level: string;
  /** Bold word at the start of the praise box on the certificate */
  praiseHead: string;
  /** Rest of the praise text on the certificate (what Mr. Chikoo says) */
  praiseBody: string;
  /** Motivation line shown on the app screen (improvement + worth) */
  screenLine: string;
}

export const ROLE_CONFIG: Record<CertificateRole, RoleInfo> = {
  beginner: {
    role: 'beginner',
    title: 'AI Explorer',
    level: 'Beginner',
    praiseHead: 'Great start!',
    praiseBody:
      'Every AI Master began right here. Keep learning with Mr. Chikoo and watch your score climb!',
    screenLine:
      "You've taken the first step into AI. This certificate shows where your journey began, and every lesson takes you higher. 🚀",
  },
  intermediate: {
    role: 'intermediate',
    title: 'AI Maker',
    level: 'Intermediate',
    praiseHead: 'Great going!',
    praiseBody:
      "You've built solid AI foundations. A little more practice and you'll be a Master. Keep building!",
    screenLine:
      "Solid score! You already think like an AI maker. A little more practice and Master level is yours. 💪",
  },
  master: {
    role: 'master',
    title: 'AI Master',
    level: 'Expert',
    praiseHead: 'Outstanding!',
    praiseBody:
      "You've shown a strong understanding of AI. Keep exploring, building and applying AI in the real world!",
    screenLine:
      "Top-tier score! You're in the top league of AI learners. This certificate is proof, so flex it. 🏆",
  },
};

export function roleForScore(scorePercent: number): CertificateRole {
  if (scorePercent >= 80) return 'master';
  if (scorePercent >= 50) return 'intermediate';
  return 'beginner';
}

export function roleInfoForScore(scorePercent: number): RoleInfo {
  return ROLE_CONFIG[roleForScore(scorePercent)];
}

/* ────────────────────────────────────────────────────────────────────────────
 * Pricing
 * ──────────────────────────────────────────────────────────────────────────── */
export const CERTIFICATE_PRICE_RUPEES = 9;
export const CERTIFICATE_VERIFY_BASE = 'https://mrchikoo.com';

/* ────────────────────────────────────────────────────────────────────────────
 * Certificate record
 * ──────────────────────────────────────────────────────────────────────────── */
export interface CertificateRecord {
  certCode: string;
  holderName: string;
  holderPhotoUrl: string | null;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  role: CertificateRole;
  paid: boolean;
  paidAt: string | null;
  issuedAtIso: string;
}

function fromRow(row: any): CertificateRecord {
  return {
    certCode: row.cert_code,
    holderName: row.holder_name,
    holderPhotoUrl: row.holder_photo_url ?? null,
    scorePercent: Number(row.score_percent ?? 0),
    correctCount: Number(row.correct_count ?? 0),
    totalQuestions: Number(row.total_questions ?? 0),
    role: (row.role as CertificateRole) || roleForScore(Number(row.score_percent ?? 0)),
    paid: !!row.paid,
    paidAt: row.paid_at ?? null,
    issuedAtIso: row.paid_at || row.created_at || new Date().toISOString(),
  };
}

const localKey = (email: string) => `chikoo_cert_record_${email.toLowerCase().trim()}`;

function readLocal(email: string): CertificateRecord | null {
  try {
    const raw = localStorage.getItem(localKey(email));
    return raw ? (JSON.parse(raw) as CertificateRecord) : null;
  } catch (_) {
    return null;
  }
}

function writeLocal(email: string, rec: CertificateRecord) {
  try {
    localStorage.setItem(localKey(email), JSON.stringify(rec));
  } catch (_) {}
}

export interface DraftInput {
  email: string;
  name: string;
  photoUrl: string | null;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  certCode: string;
}

async function getAuthUid(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id ?? null;
  } catch (_) {
    return null;
  }
}

/**
 * Creates (or refreshes, while unpaid) the user's certificate row.
 * Never throws: falls back to a local-only record so the user is never blocked.
 */
export async function saveCertificateDraft(input: DraftInput): Promise<CertificateRecord> {
  const existingLocal = readLocal(input.email);

  const local: CertificateRecord = {
    certCode: existingLocal?.certCode || input.certCode,
    holderName: input.name,
    holderPhotoUrl: input.photoUrl,
    scorePercent: input.scorePercent,
    correctCount: input.correctCount,
    totalQuestions: input.totalQuestions,
    role: roleForScore(input.scorePercent),
    paid: existingLocal?.paid ?? false,
    paidAt: existingLocal?.paidAt ?? null,
    issuedAtIso: existingLocal?.issuedAtIso || new Date().toISOString(),
  };

  const uid = await getAuthUid();
  if (!uid || !supabase) {
    writeLocal(input.email, local);
    return local;
  }

  try {
    const { data, error } = await supabase
      .from('certificates')
      .upsert(
        {
          user_id: uid,
          cert_code: input.certCode,
          holder_name: input.name,
          holder_photo_url: input.photoUrl,
          score_percent: input.scorePercent,
          correct_count: input.correctCount,
          total_questions: input.totalQuestions,
        },
        { onConflict: 'user_id' }
      )
      .select('*')
      .single();

    if (error || !data) throw error || new Error('No row returned');
    const rec = fromRow(data);
    writeLocal(input.email, rec);
    return rec;
  } catch (err) {
    console.warn('[Certificate] Could not save draft to Supabase, using local copy:', err);
    writeLocal(input.email, local);
    return local;
  }
}

/**
 * Keeps the certificate photo in step with the profile photo. The certificate stores its own copy of the
 * photo URL, so without this a photo changed after the test never reached the certificate.
 * Never throws: a failure here must not undo the profile photo change. Resolves to false if nothing was updated.
 */
export async function syncCertificatePhoto(email: string, photoUrl: string | null): Promise<boolean> {
  const uid = await getAuthUid();
  if (!uid || !supabase) return false;
  try {
    const { data, error } = await supabase
      .from('certificates')
      .update({ holder_photo_url: photoUrl })
      .eq('user_id', uid)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    if (!data) return false; // no certificate yet
    writeLocal(email, fromRow(data));
    return true;
  } catch (err) {
    console.warn('[Certificate] Could not update the certificate photo:', err);
    return false;
  }
}

/** Loads the user's certificate (DB first, then local cache). */
export async function getMyCertificate(email: string): Promise<CertificateRecord | null> {
  const uid = await getAuthUid();
  if (uid && supabase) {
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', uid)
        .maybeSingle();
      if (!error && data) {
        const rec = fromRow(data);
        writeLocal(email, rec);
        return rec;
      }
    } catch (_) {}
  }
  return readLocal(email);
}

/* ────────────────────────────────────────────────────────────────────────────
 * Payment (Razorpay)
 * 1. server creates the order (amount is decided on the server: Rs 9)
 * 2. Razorpay Checkout opens in the browser
 * 3. server verifies the signature + payment and unlocks the certificate in the DB
 * The browser can never mark a certificate as paid by itself.
 * ──────────────────────────────────────────────────────────────────────────── */
export interface PaymentResult {
  ok: boolean;
  /** Razorpay payment id (pay_xxx) when ok */
  reference: string;
  cancelled?: boolean;
  message?: string;
}

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`) as HTMLScriptElement | null;
    const script = existing || document.createElement('script');
    const done = (ok: boolean) => resolve(ok && !!(window as any).Razorpay);
    script.addEventListener('load', () => done(true), { once: true });
    script.addEventListener('error', () => done(false), { once: true });
    if (!existing) {
      script.src = RAZORPAY_SCRIPT;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

export async function getAccessToken(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  } catch (_) {
    return null;
  }
}

/* ────────────────────────────────────────────────────────────────────────────
 * Payment (Google Play, Android app only)
 * 1. the app's ChikooBilling bridge opens the Play purchase sheet (account id = Supabase user id)
 * 2. Android sends back window.onChikooPurchase({status, purchaseToken, ...})
 * 3. our server verifies the token with Google, unlocks the certificate and acknowledges it
 * Razorpay is never loaded inside the app.
 * ──────────────────────────────────────────────────────────────────────────── */
const PLAY_WAIT_MS = 10 * 60 * 1000;
const RESTORE_WAIT_MS = 15 * 1000;
/** Message Android sends (status 'error') when restorePurchases() finds nothing. */
export const NOTHING_TO_RESTORE = 'NOTHING_TO_RESTORE';
const PENDING_MESSAGE =
  'Your payment is pending with Google Play. The certificate unlocks automatically once it is confirmed.';
const playVerifyInFlight = new Map<string, Promise<{ ok: boolean; message?: string }>>();

/** Sends a Play purchase to our server. Same token at the same time = one request. */
export function verifyGooglePlayPurchase(event: ChikooPurchaseEvent): Promise<{ ok: boolean; message?: string }> {
  const purchaseToken = event.purchaseToken || '';
  if (!purchaseToken) return Promise.resolve({ ok: false, message: 'Purchase details are missing.' });
  const existing = playVerifyInFlight.get(purchaseToken);
  if (existing) return existing;
  const p = (async () => {
    const token = await getAccessToken();
    if (!token) return { ok: false, message: 'Please sign in again.' };
    try {
      const r = await fetch('/api/payments/google-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          purchaseToken,
          productId: event.productId || PLAY_PRODUCT_ID,
          orderId: event.orderId || null,
        }),
      });
      const out: any = await r.json().catch(() => ({}));
      if (r.ok && out?.success) return { ok: true };
      if (out?.pending) return { ok: false, message: PENDING_MESSAGE };
      return { ok: false, message: out?.error || 'Could not confirm the purchase. Please try again.' };
    } catch (_) {
      return { ok: false, message: 'Network problem. Please try again.' };
    }
  })().finally(() => {
    // Allow a later retry (e.g. after a network error)
    setTimeout(() => playVerifyInFlight.delete(purchaseToken), 0);
  });
  playVerifyInFlight.set(purchaseToken, p);
  return p;
}

let playAutoVerifyInstalled = false;
/**
 * Any successful purchase Android reports (also a pending one that completes later, or one found by
 * restorePurchases) is sent to the server even if no screen is waiting for it.
 */
export function installGooglePlayAutoVerify(): void {
  if (playAutoVerifyInstalled || getCertificatePaymentMode() !== 'google_play') return;
  playAutoVerifyInstalled = true;
  onPurchaseEvent((event) => {
    if (event.status === 'success' && event.purchaseToken) {
      verifyGooglePlayPurchase(event).catch(() => {});
    }
  });
  // Once per app start, after sign-in: re-send purchases the server has not confirmed/acknowledged yet
  // (e.g. a pending payment that completed while the app was closed). The listener above verifies them.
  if (!isSupabaseConfigured || !supabase) return;
  let restored = false;
  const restoreOnce = () => {
    if (restored) return;
    restored = true;
    try {
      getBillingBridge()?.restorePurchases();
    } catch (_) {}
  };
  supabase.auth.getSession().then(({ data }) => {
    if (data?.session) restoreOnce();
  }).catch(() => {});
  supabase.auth.onAuthStateChange((event, session) => {
    if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) restoreOnce();
  });
}

function waitForPurchaseEvent(
  trigger: () => void,
  timeoutMs: number,
  ignoreNothingToRestore = false
): Promise<ChikooPurchaseEvent | null> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: ChikooPurchaseEvent | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      off();
      resolve(v);
    };
    const off = onPurchaseEvent((event) => {
      if (event.productId && event.productId !== PLAY_PRODUCT_ID) return;
      // A background restore finishing while the purchase sheet is open is not the purchase result
      if (ignoreNothingToRestore && event.message === NOTHING_TO_RESTORE) return;
      finish(event);
    });
    const timer = setTimeout(() => finish(null), timeoutMs);
    try {
      trigger();
    } catch (err: any) {
      finish({ status: 'error', message: err?.message || 'Could not open Google Play.' });
    }
  });
}

async function startGooglePlayPayment(): Promise<PaymentResult> {
  const bridge = getBillingBridge();
  if (!bridge) return { ok: false, reference: '', message: 'Purchases are not available in this app version.' };
  const uid = await getAuthUid();
  if (!uid) return { ok: false, reference: '', message: 'Please sign in again to continue.' };
  installGooglePlayAutoVerify();

  const event = await waitForPurchaseEvent(() => bridge.buyCertificate(uid), PLAY_WAIT_MS, true);
  if (!event) return { ok: false, reference: '', message: 'Google Play did not respond. Please try again.' };
  if (event.status === 'cancelled') return { ok: false, reference: '', cancelled: true };
  if (event.status === 'pending') return { ok: false, reference: '', message: PENDING_MESSAGE };
  if (event.status === 'error') {
    return { ok: false, reference: '', message: event.message || 'Purchase did not go through. Please try again.' };
  }

  const verified = await verifyGooglePlayPurchase(event);
  // Even if our server answered with an error, Google has the purchase: "Restore purchase" or the next
  // app start re-sends it, so unlockCertificate() keeps checking the DB.
  return { ok: true, reference: event.orderId || '', message: verified.ok ? undefined : verified.message };
}

/**
 * Asks Android for purchases Google already has for this user (paid earlier, finished while the app
 * was closed, or never confirmed by our server) and sends them to the server.
 */
export async function restoreGooglePlayPurchases(): Promise<{ status: 'unlocked' | 'pending' | 'none' | 'error'; message?: string }> {
  const bridge = getBillingBridge();
  if (!bridge) return { status: 'error', message: 'Purchases are not available in this app version.' };
  installGooglePlayAutoVerify();
  const event = await waitForPurchaseEvent(() => bridge.restorePurchases(), RESTORE_WAIT_MS);
  if (!event) return { status: 'error', message: 'Google Play did not respond. Please try again.' };
  if (event.status === 'pending') return { status: 'pending', message: PENDING_MESSAGE };
  if (event.status === 'success') {
    const v = await verifyGooglePlayPurchase(event);
    return v.ok ? { status: 'unlocked' } : { status: 'error', message: v.message };
  }
  if (event.status === 'error' && event.message === NOTHING_TO_RESTORE) return { status: 'none' };
  return { status: 'error', message: event.message };
}

export async function startCertificatePayment(opts: {
  amountRupees: number; // display only: the real amount is fixed on the server
  email: string;
  certCode: string;
}): Promise<PaymentResult> {
  const mode = getCertificatePaymentMode();
  if (mode === 'google_play') return startGooglePlayPayment();
  if (mode === 'none') {
    // Inside the app without the billing bridge: never fall back to Razorpay.
    return { ok: false, reference: '', message: 'Purchases are not available in this app version.' };
  }

  const token = await getAccessToken();
  if (!token) {
    return { ok: false, reference: '', message: 'Please sign in again to pay.' };
  }

  // 1. Create the order on our server
  let order: any;
  try {
    const r = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: '{}',
    });
    order = await r.json().catch(() => ({}));
    if (!r.ok || !order?.success) {
      return { ok: false, reference: '', message: order?.error || 'Could not start the payment.' };
    }
  } catch (_) {
    return { ok: false, reference: '', message: 'Network problem. Please try again.' };
  }

  // 2. Open Razorpay Checkout
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    return { ok: false, reference: '', message: 'Payment window could not load. Check your internet and try again.' };
  }

  const checkout = await new Promise<{ status: 'paid' | 'cancelled' | 'failed'; response?: any; message?: string }>((resolve) => {
    let settled = false;
    const finish = (v: { status: 'paid' | 'cancelled' | 'failed'; response?: any; message?: string }) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    try {
      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Mr. Chikoo',
        description: 'AI Skills Certificate',
        prefill: { email: order.email || opts.email },
        theme: { color: '#8B5CF6' },
        handler: (response: any) => finish({ status: 'paid', response }),
        modal: { ondismiss: () => finish({ status: 'cancelled' }) },
      });
      rzp.on('payment.failed', (resp: any) =>
        // Checkout stays open so the user can retry inside it: do not finish here
        console.warn('[Certificate] payment attempt failed:', resp?.error?.description || 'unknown')
      );
      rzp.open();
    } catch (err: any) {
      finish({ status: 'failed', message: err?.message || 'Could not open the payment window.' });
    }
  });

  if (checkout.status === 'cancelled') return { ok: false, reference: '', cancelled: true };
  if (checkout.status !== 'paid') return { ok: false, reference: '', message: checkout.message };

  // 3. Server verifies signature + payment and unlocks the certificate
  try {
    const r = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        razorpay_order_id: checkout.response?.razorpay_order_id,
        razorpay_payment_id: checkout.response?.razorpay_payment_id,
        razorpay_signature: checkout.response?.razorpay_signature,
      }),
    });
    const out: any = await r.json().catch(() => ({}));
    if (r.ok && out?.success) {
      return { ok: true, reference: String(checkout.response?.razorpay_payment_id || '') };
    }
    // Money may have been taken: the webhook can still unlock it, so unlockCertificate() keeps checking.
    return {
      ok: true,
      reference: String(checkout.response?.razorpay_payment_id || ''),
      message: out?.error,
    };
  } catch (_) {
    return { ok: true, reference: String(checkout.response?.razorpay_payment_id || '') };
  }
}

/**
 * Confirms the certificate is really paid in the DB (set by the server / webhook only).
 * Re-checks for a few seconds in case the webhook is a moment behind.
 * Returns null if it is not paid: there is NO local/offline unlock.
 */
export async function unlockCertificate(email: string, _reference: string): Promise<CertificateRecord | null> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const rec = await getMyCertificate(email);
    if (rec?.paid) return rec;
    await new Promise((r) => setTimeout(r, 1500));
  }
  return null;
}

/**
 * Records one finished test (score is validated + role derived by the DB).
 * Fire-and-forget: never throws, never blocks the flow.
 */
export async function recordQuizAttempt(correctCount: number, totalQuestions: number): Promise<void> {
  try {
    if (!isSupabaseConfigured || !supabase) return;
    const uid = await getAuthUid();
    if (!uid) return;
    await supabase.rpc('record_quiz_attempt', { p_score: correctCount, p_total: totalQuestions });
  } catch (_) {
    /* silent by design */
  }
}

/* ────────────────────────────────────────────────────────────────────────────
 * Flow flag: has the user finished (unlocked & continued OR chosen to skip)?
 * Drives the "resume certificate screen after refresh" logic in App.tsx.
 * ──────────────────────────────────────────────────────────────────────────── */
export const certFlowDoneKey = (email: string) => `chikoo_cert_flow_done_${email.toLowerCase().trim()}`;

export function markCertificateFlowDone(email: string) {
  try {
    localStorage.setItem(certFlowDoneKey(email), 'true');
  } catch (_) {}
}

/**
 * Records that the user confirmed "Yes, skip" (certificates.skipped_at = now()).
 * Updates ONLY the user's own row (RLS) and never throws / never blocks the flow.
 * The DB trigger ignores any attempt to touch paid fields, so this cannot unlock anything.
 */
export async function markCertificateSkipped(email: string): Promise<void> {
  try {
    localStorage.setItem(`chikoo_cert_skipped_${email.toLowerCase().trim()}`, new Date().toISOString());
  } catch (_) {}
  try {
    const uid = await getAuthUid();
    if (!uid || !supabase) return;
    await supabase.from('certificates').update({ skipped_at: new Date().toISOString() }).eq('user_id', uid);
  } catch (_) {
    /* silent by design */
  }
}

export function formatIssueDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (_) {
    return '';
  }
}
