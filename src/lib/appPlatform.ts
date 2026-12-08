// Android app detection + the Google Play Billing bridge contract.
//
// The Android WebView opens https://learn.mrchikoo.com/?source=android. We remember that in
// localStorage so it survives the Google login redirect (which drops the query string).
//
// Bridge contract (Android side: BillingBridge.kt):
//   window.ChikooBilling.buyCertificate(supabaseUserId)
//   window.ChikooBilling.restorePurchases()
//   Android -> web: window.onChikooPurchase({ status, productId, purchaseToken, orderId, message })
//     status: 'success' | 'pending' | 'cancelled' | 'error'

export const APP_SOURCE_KEY = 'chikoo_app_source';
export const PLAY_PRODUCT_ID = 'ai_certificate';

export type ChikooPurchaseStatus = 'success' | 'pending' | 'cancelled' | 'error';

export interface ChikooPurchaseEvent {
  status: ChikooPurchaseStatus;
  productId?: string;
  purchaseToken?: string;
  orderId?: string;
  message?: string;
}

interface ChikooBillingBridge {
  buyCertificate: (supabaseUserId: string) => void;
  restorePurchases: () => void;
}

declare global {
  interface Window {
    ChikooBilling?: ChikooBillingBridge;
    onChikooPurchase?: (event: ChikooPurchaseEvent | string) => void;
  }
}

/** Reads ?source=android (or ?source=web to clear it) from the URL and remembers it. */
export function initAppPlatform(search: string = typeof window !== 'undefined' ? window.location.search : ''): void {
  try {
    const source = new URLSearchParams(search).get('source');
    if (source === 'android') localStorage.setItem(APP_SOURCE_KEY, 'android');
    else if (source === 'web') localStorage.removeItem(APP_SOURCE_KEY);
  } catch (_) {
    /* storage blocked: fall back to the URL check below */
  }
}

/** True inside the Android app (flag saved earlier, or still in the URL). */
export function isAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(APP_SOURCE_KEY) === 'android') return true;
  } catch (_) {}
  try {
    return new URLSearchParams(window.location.search).get('source') === 'android';
  } catch (_) {
    return false;
  }
}

/** The native billing bridge, only when we are in the app AND Android injected it. */
export function getBillingBridge(): ChikooBillingBridge | null {
  if (!isAndroidApp()) return null;
  const b = window.ChikooBilling;
  return b && typeof b.buyCertificate === 'function' && typeof b.restorePurchases === 'function' ? b : null;
}

/**
 * How the ₹9 certificate can be bought here:
 *  - 'razorpay'    normal browser (unchanged)
 *  - 'google_play' Android app with the billing bridge
 *  - 'none'        Android app without the bridge (old app version): hide the pay button, let the user continue
 */
export type CertificatePaymentMode = 'razorpay' | 'google_play' | 'none';

export function getCertificatePaymentMode(): CertificatePaymentMode {
  if (!isAndroidApp()) return 'razorpay';
  return getBillingBridge() ? 'google_play' : 'none';
}

/* ── Purchase events from Android ─────────────────────────────────────────── */

type Listener = (event: ChikooPurchaseEvent) => void;
const listeners = new Set<Listener>();

export function parsePurchaseEvent(raw: unknown): ChikooPurchaseEvent | null {
  let v: any = raw;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch (_) {
      return null;
    }
  }
  if (!v || typeof v !== 'object') return null;
  const status = v.status;
  if (status !== 'success' && status !== 'pending' && status !== 'cancelled' && status !== 'error') return null;
  const str = (x: unknown) => (typeof x === 'string' && x ? x : undefined);
  return {
    status,
    productId: str(v.productId),
    purchaseToken: str(v.purchaseToken),
    orderId: str(v.orderId),
    message: str(v.message),
  };
}

function installGlobalHandler() {
  if (typeof window === 'undefined') return;
  window.onChikooPurchase = (raw) => {
    const event = parsePurchaseEvent(raw);
    if (!event) return;
    for (const l of Array.from(listeners)) {
      try {
        l(event);
      } catch (err) {
        console.warn('[ChikooBilling] listener failed:', err);
      }
    }
  };
}

/** Subscribe to purchase events. Returns an unsubscribe function. */
export function onPurchaseEvent(listener: Listener): () => void {
  installGlobalHandler();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
