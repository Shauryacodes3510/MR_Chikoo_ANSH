import { supabase, isSupabaseConfigured } from './supabase';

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
 * Payment seam
 * TODAY: instantly succeeds (mock). LATER: replace the body of `startCertificatePayment`
 * with Razorpay/UPI checkout and verify on the server (webhook sets paid=true).
 * ──────────────────────────────────────────────────────────────────────────── */
export interface PaymentResult {
  ok: boolean;
  reference: string;
  cancelled?: boolean;
}

export async function startCertificatePayment(_opts: {
  amountRupees: number;
  email: string;
  certCode: string;
}): Promise<PaymentResult> {
  // MOCK: small delay so the button shows its loading state like a real checkout would
  await new Promise((r) => setTimeout(r, 700));
  return { ok: true, reference: 'mock-no-payment' };
}

/**
 * Marks the certificate as paid after a successful payment.
 * Uses the `unlock_my_certificate` RPC (revoke it from `authenticated` once real payments ship).
 */
export async function unlockCertificate(email: string, reference: string): Promise<CertificateRecord | null> {
  const current = (await getMyCertificate(email)) || readLocal(email);
  const uid = await getAuthUid();

  if (uid && supabase) {
    try {
      const { data, error } = await supabase.rpc('unlock_my_certificate', { p_payment_ref: reference });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (row) {
        const rec = fromRow(row);
        writeLocal(email, rec);
        return rec;
      }
    } catch (err) {
      console.warn('[Certificate] unlock RPC failed, unlocking locally:', err);
    }
  }

  if (!current) return null;
  const unlocked: CertificateRecord = {
    ...current,
    paid: true,
    paidAt: new Date().toISOString(),
    issuedAtIso: new Date().toISOString(),
  };
  writeLocal(email, unlocked);
  return unlocked;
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
