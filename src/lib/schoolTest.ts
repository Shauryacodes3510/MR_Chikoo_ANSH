import { supabase } from './supabase';
import { cleanName, mapFreeCertError, type FreeCertErrorCode, type FreeTestProfile } from './freeCertificate';

/**
 * Team-only "School Test". Only DB access: RPC submit_team_school_test
 * (checks profiles.is_team_member on the server, stores school_name + submitted_by).
 */

export const SCHOOL_NAME_MIN = 2;
export const SCHOOL_NAME_MAX = 100;
const SCHOOL_KEY = 'chikoo_school_test_school_v1';
const PENDING_KEY = 'chikoo_school_test_pending_v1';
const PENDING_MAX_AGE_MS = 24 * 60 * 60 * 1000;

// ------------------------------------------------------------------ school
export function cleanSchoolName(raw: string): string {
  return (raw || '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SCHOOL_NAME_MAX);
}

export function validateSchoolName(raw: string): string | undefined {
  return cleanSchoolName(raw).length < SCHOOL_NAME_MIN ? 'School ka naam daalo (kam se kam 2 letters)' : undefined;
}

export function loadSchool(): string {
  try { return cleanSchoolName(window.localStorage.getItem(SCHOOL_KEY) || ''); } catch { return ''; }
}
export function saveSchool(name: string): void {
  try { window.localStorage.setItem(SCHOOL_KEY, cleanSchoolName(name)); } catch { /* ignore */ }
}
export function clearSchool(): void {
  try { window.localStorage.removeItem(SCHOOL_KEY); } catch { /* ignore */ }
}

// ------------------------------------------------------------------ errors
export type SchoolTestErrorCode = FreeCertErrorCode | 'not_team_member' | 'invalid_school';

const HINGLISH: Partial<Record<SchoolTestErrorCode, string>> = {
  invalid_school: 'School ka naam daalo',
  invalid_name: 'Bachche ka naam daalo',
  invalid_class: 'Class 6 se 12 ke beech chuno',
  invalid_phone: '10-digit ka sahi WhatsApp number daalo',
  invalid_score: 'Score mein gadbad hui. Test dobara karwao',
  consent_required: 'Parent ki permission zaruri hai',
  rate_limited: 'Is number se bahut tries ho gaye. 1 ghante baad try karo',
  busy_try_again: 'Server busy hai. 1 minute baad try karo',
  not_configured: 'Service abhi available nahi hai',
  network: 'Internet check karo aur Retry dabao',
  unknown: 'Save nahi hua. Retry dabao',
};

export function mapSchoolTestError(raw: unknown): { code: SchoolTestErrorCode; message: string; retryable: boolean } {
  const text = typeof raw === 'string' ? raw : '';
  let code: SchoolTestErrorCode;
  if (text.includes('not_team_member')) code = 'not_team_member';
  else if (text.includes('invalid_school')) code = 'invalid_school';
  else code = mapFreeCertError(text).code;
  const retryable = code === 'rate_limited' || code === 'busy_try_again' || code === 'network' || code === 'unknown';
  return { code, message: HINGLISH[code] ?? HINGLISH.unknown!, retryable };
}

// ------------------------------------------------------------------ submit
export interface SchoolTestSubmission extends FreeTestProfile {
  school: string;
  correct: number;
  total: number;
}

export type SubmitSchoolTestResult =
  | { ok: true }
  | { ok: false; code: SchoolTestErrorCode; message: string; retryable: boolean };

/** Never throws. Returns only {ok} (no certificate code on purpose). */
export async function submitSchoolTest(s: SchoolTestSubmission): Promise<SubmitSchoolTestResult> {
  if (!supabase) return { ok: false, code: 'not_configured', message: HINGLISH.not_configured!, retryable: false };
  try {
    const { data, error } = await supabase.rpc('submit_team_school_test', {
      p_school: cleanSchoolName(s.school),
      p_name: cleanName(s.name),
      p_class: s.classLevel,
      p_phone: s.phone,
      p_correct: s.correct,
      p_total: s.total,
      p_consent: s.consent,
    });
    if (error) return { ok: false, ...mapSchoolTestError(error.message) };
    if (!data || (data as { saved?: boolean }).saved !== true) return { ok: false, ...mapSchoolTestError('') };
    return { ok: true };
  } catch (err) {
    return { ok: false, ...mapSchoolTestError(err instanceof Error ? err.message : String(err)) };
  }
}

// ------------------------------------------------- pending (finished, not saved)
export interface PendingSchoolResult extends SchoolTestSubmission {
  savedAt: number;
}

export function savePending(p: PendingSchoolResult): void {
  try { window.localStorage.setItem(PENDING_KEY, JSON.stringify(p)); } catch { /* memory only */ }
}
export function clearPending(): void {
  try { window.localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
}
export function loadPending(): PendingSchoolResult | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    const ok =
      p && typeof p.school === 'string' && typeof p.name === 'string' && typeof p.phone === 'string' &&
      Number.isInteger(p.classLevel) && Number.isInteger(p.correct) && p.total === 15 &&
      p.correct >= 0 && p.correct <= p.total && p.consent === true && typeof p.savedAt === 'number';
    if (!ok || Date.now() - p.savedAt > PENDING_MAX_AGE_MS) { clearPending(); return null; }
    return p as PendingSchoolResult;
  } catch { return null; }
}
