import { getAccessToken, loadRazorpayScript, type PaymentResult } from '../../../lib/certificate';
import { isAndroidApp } from '../../../lib/appPlatform';

/* The Rs 99 planner payment (Razorpay, web only). Same steps as startCertificatePayment():
 * our server creates the order and its price, Razorpay Checkout opens, our server verifies and unlocks.
 * Unlike the certificate, `ok: true` here means the server says the planner IS unlocked. */

/** False inside the Android app: Razorpay must never open there, so hide the Rs 99 button. */
export function canBuyPlannerHere(): boolean {
  return !isAndroidApp();
}

const UNLOCK_CHECKS = 6;
const UNLOCK_CHECK_MS = 1500;

/** The webhook may unlock it a moment later. */
async function waitForUnlock(token: string): Promise<boolean> {
  for (let i = 0; i < UNLOCK_CHECKS; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, UNLOCK_CHECK_MS));
    try {
      const r = await fetch('/api/planner/home', { headers: { Authorization: `Bearer ${token}` } });
      const home: any = await r.json().catch(() => null);
      if (r.ok && home?.access?.paid === true) return true;
    } catch (_) {
      /* offline for a moment: try again */
    }
  }
  return false;
}

export async function startPlannerPayment(): Promise<PaymentResult> {
  if (!canBuyPlannerHere()) {
    return { ok: false, reference: '', message: 'Purchases are not available in this app version.' };
  }
  const token = await getAccessToken();
  if (!token) return { ok: false, reference: '', message: 'Please sign in again to pay.' };
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  let order: any;
  try {
    const r = await fetch('/api/payments/planner/create-order', { method: 'POST', headers, body: '{}' });
    order = await r.json().catch(() => ({}));
    if (order?.alreadyPaid) return { ok: true, reference: '' };
    if (!r.ok || !order?.success) {
      return { ok: false, reference: '', message: order?.error || 'Could not start the payment.' };
    }
  } catch (_) {
    return { ok: false, reference: '', message: 'Network problem. Please try again.' };
  }

  if (!(await loadRazorpayScript())) {
    return { ok: false, reference: '', message: 'Payment window could not load. Check your internet and try again.' };
  }

  const checkout = await new Promise<{ response?: any; cancelled?: boolean; message?: string }>((resolve) => {
    try {
      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Mr. Chikoo',
        description: 'Mr.Chikoo Planner',
        prefill: { email: order.email || '' },
        theme: { color: '#8B35E8' },
        handler: (response: any) => resolve({ response }),
        modal: { ondismiss: () => resolve({ cancelled: true }) },
      });
      // After a failed attempt checkout stays open for a retry, so nothing ends here.
      rzp.on('payment.failed', (resp: any) =>
        console.warn('[Planner] payment attempt failed:', resp?.error?.description || 'unknown')
      );
      rzp.open();
    } catch (err: any) {
      resolve({ message: err?.message || 'Could not open the payment window.' });
    }
  });

  if (checkout.cancelled) return { ok: false, reference: '', cancelled: true };
  if (!checkout.response) return { ok: false, reference: '', message: checkout.message };

  const reference = String(checkout.response.razorpay_payment_id || '');
  try {
    const r = await fetch('/api/payments/verify', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        razorpay_order_id: checkout.response.razorpay_order_id,
        razorpay_payment_id: checkout.response.razorpay_payment_id,
        razorpay_signature: checkout.response.razorpay_signature,
      }),
    });
    const out: any = await r.json().catch(() => ({}));
    if (r.ok && out?.success && out?.paid) return { ok: true, reference };
  } catch (_) {
    /* fall through: the webhook can still unlock it */
  }
  if (await waitForUnlock(token)) return { ok: true, reference };
  return {
    ok: false,
    reference,
    message: 'We could not confirm your payment yet. Please do not pay again. If money was deducted, your planner unlocks shortly.',
  };
}
