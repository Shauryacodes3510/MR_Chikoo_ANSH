import React, { useEffect, useState } from 'react';
import { BadgeCheck, Loader2, ShieldX, ArrowRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { ROLE_CONFIG, CertificateRole, formatIssueDate, roleForScore } from '../../lib/certificate';

/**
 * Public page: https://mrchikoo.com/verify/<CERT CODE>
 * 1) Free certificates: DB function verify_free_certificate()
 * 2) Fallback: legacy verify_certificate() (old paid certificates keep working)
 * Both only return non-sensitive fields. The phone number is never requested or shown.
 */
interface Verified {
  holder_name: string;
  class_level: number | null;
  score_percent: number;
  correct_count: number | null;
  total_questions: number | null;
  role: CertificateRole;
  issued_at: string | null;
}

const FOCUS = 'focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40';

const firstRow = (rows: unknown): Record<string, unknown> | null => {
  const row = Array.isArray(rows) ? rows[0] : rows;
  return row && typeof row === 'object' ? (row as Record<string, unknown>) : null;
};

export const VerifyCertificatePage: React.FC<{ code: string }> = ({ code }) => {
  const cleanCode = code.trim().toUpperCase();
  const [state, setState] = useState<'loading' | 'valid' | 'invalid' | 'error'>('loading');
  const [data, setData] = useState<Verified | null>(null);

  useEffect(() => {
    // Verification pages should not be indexed by search engines
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    document.title = 'Verify certificate | Mr. Chikoo';
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!isSupabaseConfigured || !supabase) {
        if (alive) setState('error');
        return;
      }
      try {
        // 1) free certificate
        const free = await supabase.rpc('verify_free_certificate', { p_code: cleanCode });
        if (!alive) return;
        if (free.error) throw free.error;
        const freeRow = firstRow(free.data);
        if (freeRow) {
          const score = Number(freeRow.score_percent);
          setData({
            holder_name: String(freeRow.holder_name ?? ''),
            class_level: freeRow.class_level == null ? null : Number(freeRow.class_level),
            score_percent: score,
            correct_count: freeRow.correct_count == null ? null : Number(freeRow.correct_count),
            total_questions: freeRow.total_questions == null ? null : Number(freeRow.total_questions),
            role: (freeRow.role as CertificateRole) || roleForScore(score),
            issued_at: (freeRow.issued_at as string | null) ?? null,
          });
          setState('valid');
          return;
        }

        // 2) legacy (paid) certificate
        const legacy = await supabase.rpc('verify_certificate', { p_code: cleanCode });
        if (!alive) return;
        if (legacy.error) throw legacy.error;
        const legacyRow = firstRow(legacy.data);
        if (legacyRow) {
          setData({
            holder_name: String(legacyRow.holder_name ?? ''),
            class_level: null,
            score_percent: Number(legacyRow.score_percent),
            correct_count: null,
            total_questions: null,
            role: legacyRow.role as CertificateRole,
            issued_at: (legacyRow.issued_at as string | null) ?? null,
          });
          setState('valid');
        } else {
          setState('invalid');
        }
      } catch (_) {
        if (alive) setState('error');
      }
    })();
    return () => {
      alive = false;
    };
  }, [cleanCode]);

  const role = data ? ROLE_CONFIG[data.role] || ROLE_CONFIG.beginner : null;
  const scoreText =
    data && data.correct_count != null && data.total_questions != null
      ? `scored ${data.correct_count}/${data.total_questions} (${data.score_percent}%)`
      : data
        ? `scored ${data.score_percent}%`
        : '';

  return (
    <main className="min-h-[100dvh] w-full flex items-center justify-center bg-[#FFFDF5] px-4 py-6 font-sans">
      <div className="w-full max-w-[460px] bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 text-center space-y-4">
        <img src="/auth_mascot.webp" alt="Mr. Chikoo" className="w-20 h-20 object-contain mx-auto" />

        {state === 'loading' && (
          <div role="status" className="flex items-center justify-center gap-2 text-slate-600 font-bold">
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Checking certificate…
          </div>
        )}

        {state === 'valid' && data && role && (
          <>
            <div className="flex items-center justify-center gap-2 text-emerald-700 font-black text-lg">
              <BadgeCheck className="w-6 h-6" aria-hidden="true" /> Certificate verified
            </div>
            <p className="text-2xl font-black text-[#172033] break-words">{data.holder_name}</p>
            {data.class_level != null && (
              <p className="text-base font-bold text-slate-700">Class {data.class_level}</p>
            )}
            <p className="text-sm font-bold text-slate-700">
              {role.title} · {role.level}
            </p>
            <p className="text-sm font-bold text-slate-700">{scoreText}</p>
            {data.issued_at && (
              <p className="text-sm font-semibold text-slate-600">Issued {formatIssueDate(data.issued_at)}</p>
            )}
          </>
        )}

        {state === 'invalid' && (
          <>
            <div className="flex items-center justify-center gap-2 text-[#B3261E] font-black text-lg">
              <ShieldX className="w-6 h-6" aria-hidden="true" /> Not found
            </div>
            <p className="text-sm font-bold text-slate-700">
              We could not find a valid certificate for this code. Please check the code and try again.
            </p>
          </>
        )}

        {state === 'error' && (
          <p role="alert" className="text-sm font-bold text-slate-700">
            Could not check right now. Please try again in a moment.
          </p>
        )}

        <p className="text-xs font-black tracking-widest text-slate-600 break-all">{cleanCode}</p>

        <a
          href="/test"
          className={`min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] bg-[#2563EB] px-5 text-base font-black text-white shadow-[3px_3px_0px_#172033] transition-all duration-200 hover:-translate-y-0.5 ${FOCUS}`}
        >
          Take the free AI test
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </a>
        <a
          href="/"
          className={`inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-black text-[#1D4ED8] underline underline-offset-4 ${FOCUS}`}
        >
          Go to Mr. Chikoo
        </a>
      </div>
    </main>
  );
};

export default VerifyCertificatePage;
