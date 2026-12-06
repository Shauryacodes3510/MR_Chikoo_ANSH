import React, { useEffect, useState } from 'react';
import { BadgeCheck, Loader2, ShieldX } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { ROLE_CONFIG, CertificateRole, formatIssueDate } from '../../lib/certificate';

/**
 * Public page: https://mrchikoo.com/verify/<CERT CODE>
 * Asks the DB function verify_certificate(), which only returns non-sensitive fields
 * (name, score, level, date) and only for PAID certificates.
 */
interface Verified {
  holder_name: string;
  score_percent: number;
  role: CertificateRole;
  issued_at: string | null;
}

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
        const { data: rows, error } = await supabase.rpc('verify_certificate', { p_code: cleanCode });
        if (!alive) return;
        if (error) throw error;
        const row = Array.isArray(rows) ? rows[0] : rows;
        if (row) {
          setData(row as Verified);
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

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[#FFFDF5] px-4 font-sans">
      <div className="w-full max-w-[460px] bg-white rounded-3xl border-2 border-slate-100 shadow-sm p-6 text-center space-y-4">
        <img src="/auth_mascot.webp" alt="Mr. Chikoo" className="w-20 h-20 object-contain mx-auto" />

        {state === 'loading' && (
          <div className="flex items-center justify-center gap-2 text-slate-500 font-bold">
            <Loader2 className="w-5 h-5 animate-spin" /> Checking certificate…
          </div>
        )}

        {state === 'valid' && data && role && (
          <>
            <div className="flex items-center justify-center gap-2 text-emerald-600 font-black text-lg">
              <BadgeCheck className="w-6 h-6" /> Certificate verified
            </div>
            <p className="text-2xl font-black text-[#172033] break-words">{data.holder_name}</p>
            <p className="text-sm font-bold text-slate-600">
              {role.title} · {role.level} · scored {data.score_percent}%
            </p>
            {data.issued_at && (
              <p className="text-xs font-bold text-slate-400">Issued {formatIssueDate(data.issued_at)}</p>
            )}
          </>
        )}

        {state === 'invalid' && (
          <>
            <div className="flex items-center justify-center gap-2 text-rose-600 font-black text-lg">
              <ShieldX className="w-6 h-6" /> Not found
            </div>
            <p className="text-sm font-bold text-slate-600">
              We could not find a valid certificate for this code. Please check the code and try again.
            </p>
          </>
        )}

        {state === 'error' && (
          <p className="text-sm font-bold text-slate-600">Could not check right now. Please try again in a moment.</p>
        )}

        <p className="text-[11px] font-black tracking-widest text-slate-400 break-all">{cleanCode}</p>
        <a href="/" className="inline-block text-sm font-black text-indigo-600">
          Go to Mr. Chikoo →
        </a>
      </div>
    </div>
  );
};

export default VerifyCertificatePage;
