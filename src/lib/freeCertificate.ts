import { supabase } from './supabase';

/**
 * Free AI-test certificate (no login, no payment).
 * The ONLY database access is the RPC `submit_free_test_certificate`
 * (the table itself is closed by RLS).
 */

export const FREE_TEST_TOTAL = 15;
export const FREE_TEST_MIN_CLASS = 6;
export const FREE_TEST_MAX_CLASS = 12;
export const FREE_TEST_CLASSES = [6, 7, 8, 9, 10, 11, 12] as const;
export const FREE_TEST_NAME_MAX = 60;

export interface FreeCertificate {
  certCode: string;
  holderName: string;
  classLevel: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  createdAt: string;
}

export interface FreeTestProfile {
  name: string;
  classLevel: number;
  /** As typed by the user; the server normalizes it. */
  phone: string;
  consent: boolean;
}

// ---------------------------------------------------------------- validation

/** Same cleanup the DB does: drop control characters, collapse spaces, trim. */
export function cleanName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, FREE_TEST_NAME_MAX);
}

/**
 * Returns the 10-digit mobile number (digits only, +91 / leading 0 removed),
 * or null when it is not a valid Indian mobile (10 digits, starts with 6-9).
 */
export function normalizeIndianMobile(raw: string): string | null {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
}

export interface FreeTestFieldErrors {
  name?: string;
  classLevel?: string;
  phone?: string;
  consent?: string;
}

export function validateFreeTestProfile(input: {
  name: string;
  classLevel: number | null;
  phone: string;
  consent: boolean;
}): FreeTestFieldErrors {
  const errors: FreeTestFieldErrors = {};
  if (cleanName(input.name).length < 1) {
    errors.name = "Please enter the child's name";
  }
  if (
    input.classLevel === null ||
    !Number.isInteger(input.classLevel) ||
    input.classLevel < FREE_TEST_MIN_CLASS ||
    input.classLevel > FREE_TEST_MAX_CLASS
  ) {
    errors.classLevel = 'Please choose a class from 6 to 12';
  }
  if (!normalizeIndianMobile(input.phone)) {
    errors.phone = 'Please enter a valid 10-digit WhatsApp number';
  }
  if (!input.consent) {
    errors.consent = "Parent or guardian's permission is needed to start";
  }
  return errors;
}

// ------------------------------------------------------------ error mapping

export type FreeCertErrorCode =
  | 'invalid_name'
  | 'invalid_class'
  | 'invalid_phone'
  | 'invalid_score'
  | 'consent_required'
  | 'rate_limited'
  | 'busy_try_again'
  | 'not_configured'
  | 'network'
  | 'unknown';

const KNOWN_CODES: FreeCertErrorCode[] = [
  'invalid_name',
  'invalid_class',
  'invalid_phone',
  'invalid_score',
  'consent_required',
  'rate_limited',
  'busy_try_again',
];

const FRIENDLY_MESSAGES: Record<FreeCertErrorCode, string> = {
  invalid_name: "Please enter the child's name",
  invalid_class: 'Please choose a class from 6 to 12',
  invalid_phone: 'Please enter a valid 10-digit WhatsApp number',
  invalid_score: 'Something went wrong with the score. Please take the test again',
  consent_required: "Parent or guardian's permission is needed to continue",
  rate_limited: 'Too many tries from this number. Please try again in an hour',
  busy_try_again: 'We are very busy right now. Please try again in a minute',
  not_configured: 'This service is not available right now. Please try again later',
  network: 'Could not reach the server. Check your internet and try again',
  unknown: 'Something went wrong while saving. Please try again',
};

/** Picks the known error code out of a raw RPC/network error message. */
export function mapFreeCertError(rawMessage: unknown): { code: FreeCertErrorCode; message: string } {
  const text = typeof rawMessage === 'string' ? rawMessage : '';
  const found = KNOWN_CODES.find((code) => text.includes(code));
  if (found) return { code: found, message: FRIENDLY_MESSAGES[found] };
  if (/failed to fetch|networkerror|network request failed|load failed|timeout|offline/i.test(text)) {
    return { code: 'network', message: FRIENDLY_MESSAGES.network };
  }
  return { code: 'unknown', message: FRIENDLY_MESSAGES.unknown };
}

/** Retrying the SAME data can still succeed later only for these. */
export function isRetryableFreeCertError(code: FreeCertErrorCode): boolean {
  return code === 'rate_limited' || code === 'busy_try_again' || code === 'network' || code === 'unknown';
}

// -------------------------------------------------------------------- submit

export type SubmitFreeCertResult =
  | { ok: true; certificate: FreeCertificate }
  | { ok: false; code: FreeCertErrorCode; message: string; retryable: boolean };

function fail(code: FreeCertErrorCode, message?: string): SubmitFreeCertResult {
  return { ok: false, code, message: message ?? FRIENDLY_MESSAGES[code], retryable: isRetryableFreeCertError(code) };
}

/** Saves a finished free test and returns the certificate. Never throws. */
export async function submitFreeTestCertificate(args: {
  name: string;
  classLevel: number;
  phone: string;
  correct: number;
  total: number;
  consent: boolean;
}): Promise<SubmitFreeCertResult> {
  if (!supabase) return fail('not_configured');
  try {
    const { data, error } = await supabase.rpc('submit_free_test_certificate', {
      p_name: cleanName(args.name),
      p_class: args.classLevel,
      p_phone: args.phone,
      p_correct: args.correct,
      p_total: args.total,
      p_consent: args.consent,
    });
    if (error) {
      const mapped = mapFreeCertError(error.message);
      return fail(mapped.code, mapped.message);
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row.cert_code !== 'string') return fail('unknown');
    return {
      ok: true,
      certificate: {
        certCode: row.cert_code,
        holderName: row.holder_name,
        classLevel: Number(row.class_level),
        scorePercent: Number(row.score_percent),
        correctCount: Number(row.correct_count),
        totalQuestions: Number(row.total_questions),
        createdAt: row.created_at,
      },
    };
  } catch (err) {
    const mapped = mapFreeCertError(err instanceof Error ? err.message : String(err));
    return fail(mapped.code, mapped.message);
  }
}

// ------------------------------------------------------- pending (not saved)

const PENDING_KEY = 'chikoo_free_pending_v1';
const PENDING_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface PendingFreeResult extends FreeTestProfile {
  correct: number;
  total: number;
  savedAt: number;
}

export function savePendingFreeResult(pending: PendingFreeResult): void {
  try {
    window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  } catch {
    /* storage unavailable: the result still lives in memory for this visit */
  }
}

export function loadPendingFreeResult(): PendingFreeResult | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    const valid =
      p &&
      typeof p.name === 'string' &&
      typeof p.phone === 'string' &&
      Number.isInteger(p.classLevel) &&
      Number.isInteger(p.correct) &&
      p.total === FREE_TEST_TOTAL &&
      p.correct >= 0 &&
      p.correct <= p.total &&
      p.consent === true &&
      typeof p.savedAt === 'number';
    if (!valid || Date.now() - p.savedAt > PENDING_MAX_AGE_MS) {
      clearPendingFreeResult();
      return null;
    }
    return p as PendingFreeResult;
  } catch {
    return null;
  }
}

export function clearPendingFreeResult(): void {
  try {
    window.localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}
