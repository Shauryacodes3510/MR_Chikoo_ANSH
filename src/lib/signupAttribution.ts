// Signup attribution: which page / campaign brought this user to the app.
//
// Marketing CTAs (mrchikoo.com) link to
//   https://learn.mrchikoo.com/signup?utm_source=mrchikoo&utm_medium=blog&utm_campaign=<slug>&ref=<slug>&name=<typed name>
//
// Flow:
//  1. initSignupAttribution() runs once on boot (main.tsx, right after initAppPlatform) and saves the
//     params to localStorage key `chikoo_signup_attribution` (they would otherwise be lost on the
//     Google login redirect, which drops the query string).
//  2. After a signup creates the profile row, applySignupAttribution(userId) writes
//     profiles.signup_source + profiles.signup_ref. Best-effort: never throws, never blocks signup.
//
// Policy: FIRST-TOUCH. Once utm_* / ref values are stored they are not overwritten by later visits;
// they are cleared only after they were written to a profile. `name` is the exception: the latest
// one in the URL wins (it is only used to prefill the signup form).
//
// Independent of `?source=android` / `chikoo_app_source` (appPlatform.ts): different keys, never
// touches the URL, and only reads the Android flag.

import { supabase, isSupabaseConfigured } from './supabase';
import { isAndroidApp } from './appPlatform';

export const SIGNUP_ATTRIBUTION_KEY = 'chikoo_signup_attribution';

const SOURCE_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'] as const;
type SourceParam = (typeof SOURCE_PARAMS)[number];

export type SignupAttribution = Partial<Record<SourceParam | 'name', string>> & {
  captured_at?: string;
  landing_path?: string;
};

const MAX_LEN = 200;

function clean(v: string | null): string | undefined {
  if (!v) return undefined;
  const t = v.trim().slice(0, MAX_LEN);
  return t || undefined;
}

export function readSignupAttribution(): SignupAttribution | null {
  try {
    const raw = localStorage.getItem(SIGNUP_ATTRIBUTION_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as SignupAttribution) : null;
  } catch (_) {
    return null;
  }
}

function hasSourceFields(a: SignupAttribution | null): boolean {
  return !!a && SOURCE_PARAMS.some((k) => !!a[k]);
}

/** Saves utm_* / ref (first-touch) and name (latest) from the URL. Safe to call any time. */
export function initSignupAttribution(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '',
): void {
  try {
    const params = new URLSearchParams(search);
    const existing = readSignupAttribution();
    const next: SignupAttribution = { ...(existing || {}) };
    let changed = false;

    if (!hasSourceFields(existing)) {
      for (const k of SOURCE_PARAMS) {
        const v = clean(params.get(k));
        if (v) {
          next[k] = v;
          changed = true;
        }
      }
      if (changed) {
        next.captured_at = new Date().toISOString();
        next.landing_path = pathname.slice(0, MAX_LEN);
      }
    }

    const name = clean(params.get('name'));
    if (name && name !== next.name) {
      next.name = name;
      changed = true;
    }

    if (changed) localStorage.setItem(SIGNUP_ATTRIBUTION_KEY, JSON.stringify(next));
  } catch (_) {
    /* storage blocked: attribution is optional */
  }
}

/** Name to prefill on the signup form: URL `name` first, then the saved one. */
export function getSignupNameHint(): string {
  try {
    const fromUrl = clean(new URLSearchParams(window.location.search).get('name'));
    if (fromUrl) return fromUrl;
  } catch (_) {}
  return readSignupAttribution()?.name || '';
}

/** profiles.signup_source / signup_ref values, or nulls when there is nothing to record. */
export function getSignupSourceFields(): { signup_source: string | null; signup_ref: string | null } {
  const a = readSignupAttribution();
  let signup_source: string | null = null;
  if (a && (a.utm_source || a.utm_medium || a.utm_campaign)) {
    signup_source = `${a.utm_source || ''}/${a.utm_medium || ''}/${a.utm_campaign || ''}`.slice(0, MAX_LEN);
  } else if (isAndroidApp()) {
    signup_source = 'android';
  }
  return { signup_source, signup_ref: a?.ref || null };
}

/**
 * Writes signup_source / signup_ref onto the user's profile, only where both are still empty
 * (never overwrites). Fire-and-forget: errors are logged and swallowed, so signup can never break
 * because of this (e.g. columns not migrated yet, RLS, offline).
 */
export async function applySignupAttribution(userId: string | null | undefined): Promise<void> {
  try {
    if (!userId || !isSupabaseConfigured || !supabase) return;
    const fields = getSignupSourceFields();
    if (!fields.signup_source && !fields.signup_ref) return;

    const { data, error } = await supabase
      .from('profiles')
      .update(fields)
      .eq('id', userId)
      .is('signup_source', null)
      .is('signup_ref', null)
      .select('id');

    if (error) {
      console.warn('[Signup attribution] not saved:', error.message);
      return;
    }
    // Written: clear utm/ref so a later signup on this device is not credited to the same campaign.
    if (Array.isArray(data) && data.length > 0) {
      try {
        const a = readSignupAttribution();
        if (a?.name) localStorage.setItem(SIGNUP_ATTRIBUTION_KEY, JSON.stringify({ name: a.name }));
        else localStorage.removeItem(SIGNUP_ATTRIBUTION_KEY);
      } catch (_) {}
    }
  } catch (err) {
    console.warn('[Signup attribution] skipped:', err);
  }
}
