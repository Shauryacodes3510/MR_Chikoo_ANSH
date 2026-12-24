// Google sign-in inside the Android app. Google blocks its login page in WebViews, so the app shows the
// phone's own account chooser and hands us an ID token, which Supabase turns into a session.
//
// Bridge contract (Android side: GoogleSignInBridge.kt, app version 1.4 and later):
//   window.ChikooGoogleAuth.signIn(requestId, hashedNonce)
//   window.ChikooGoogleAuth.signOut()
//   Android -> web: window.onChikooGoogleSignIn({ requestId, status, idToken, message })
//     status: 'success' | 'cancelled' | 'error'      message: 'NO_ACCOUNT' | 'UNAVAILABLE'

import { isAndroidApp } from './appPlatform';

interface GoogleAuthBridge {
  signIn: (requestId: string, hashedNonce: string) => void;
  signOut?: () => void;
}

interface GoogleSignInEvent {
  requestId?: string;
  status?: string;
  idToken?: string;
  message?: string;
}

declare global {
  interface Window {
    ChikooGoogleAuth?: GoogleAuthBridge;
    onChikooGoogleSignIn?: (event: GoogleSignInEvent) => void;
  }
}

/** `nonce` is the original random value; Google's token holds its hash and Supabase compares the two. */
export type NativeGoogleResult =
  | { status: 'success'; idToken: string; nonce: string }
  | { status: 'cancelled' }
  | { status: 'error'; reason: 'no_account' | 'unavailable' };

function getGoogleAuthBridge(): GoogleAuthBridge | null {
  if (!isAndroidApp()) return null;
  const b = window.ChikooGoogleAuth;
  return b && typeof b.signIn === 'function' ? b : null;
}

/** False in normal browsers and in app versions before 1.4. */
export const hasNativeGoogleSignIn = (): boolean => getGoogleAuthBridge() !== null;

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Opens the phone's Google account chooser. */
export async function requestNativeGoogleSignIn(): Promise<NativeGoogleResult> {
  const bridge = getGoogleAuthBridge();
  if (!bridge) return { status: 'error', reason: 'unavailable' };

  const nonce = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const hashedNonce = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))));
  const requestId = toHex(crypto.getRandomValues(new Uint8Array(8)));

  return new Promise((resolve) => {
    window.onChikooGoogleSignIn = (event) => {
      if (event?.requestId !== requestId) return; // answer to an older tap
      window.onChikooGoogleSignIn = undefined;
      if (event.status === 'success' && event.idToken) resolve({ status: 'success', idToken: event.idToken, nonce });
      else if (event.status === 'cancelled') resolve({ status: 'cancelled' });
      else resolve({ status: 'error', reason: event.message === 'NO_ACCOUNT' ? 'no_account' : 'unavailable' });
    };
    bridge.signIn(requestId, hashedNonce);
  });
}

/** After a logout: the next Google sign-in asks which account to use. */
export function forgetNativeGoogleAccount(): void {
  try {
    getGoogleAuthBridge()?.signOut?.();
  } catch (_) {
    /* best effort */
  }
}
