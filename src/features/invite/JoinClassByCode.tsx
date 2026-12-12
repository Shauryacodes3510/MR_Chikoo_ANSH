import React, { useState } from 'react';
import { CheckCircle2, Loader2, Users } from 'lucide-react';
import { joinClassByCode, type MyHierarchy } from '../../lib/invitations';
import ParentConsent from './ParentConsent';

// Same alphabet as public.gen_class_join_code(): no 0/O/1/I/L.
const CODE_LENGTH = 6;

/** Uppercases and keeps only letters/digits, max 6 characters. */
export function normalizeClassCode(raw: string): string {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
}

interface JoinClassByCodeProps {
  /** Called after a successful join with the user's updated hierarchy. */
  onJoined?: (hierarchy: MyHierarchy) => void;
  className?: string;
}

/** "Join your class" box for students: type the 6-letter class code from the teacher. */
export default function JoinClassByCode({ onJoined, className = '' }: JoinClassByCodeProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<MyHierarchy | null>(null);
  const [consent, setConsent] = useState(false);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (code.length !== CODE_LENGTH || !consent || loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await joinClassByCode(code, consent);
      setJoined(result);
      onJoined?.(result);
    } catch (err: any) {
      setError(err?.message || 'Could not join the class. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (joined) {
    const m = joined.memberships.find((x) => x.role === 'student') || null;
    return (
      <div className={`rounded-3xl border border-emerald-100 bg-white p-5 text-[#172033] shadow-sm ${className}`}>
        <div className="flex items-center gap-2 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-sm font-extrabold">You joined your class!</span>
        </div>
        {m && (
          <div className="mt-3 space-y-1 text-sm">
            {m.class_name && <div><span className="text-slate-500">Class:</span> <span className="font-bold">{m.class_name}</span></div>}
            {m.school_name && <div><span className="text-slate-500">School:</span> <span className="font-bold">{m.school_name}</span></div>}
            {m.class_teachers && m.class_teachers.length > 0 && (
              <div><span className="text-slate-500">Teacher:</span> <span className="font-bold">{m.class_teachers.join(', ')}</span></div>
            )}
          </div>
        )}
        {joined.student_code && (
          <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-700">Your Student ID</div>
            <div className="mt-1 text-xl font-black tracking-wider">{joined.student_code}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`rounded-3xl border border-amber-100 bg-white p-5 text-[#172033] shadow-sm ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-extrabold">Join your class</div>
          <div className="text-xs text-slate-500">Enter the 6-letter code from your teacher</div>
        </div>
      </div>
      <input
        value={code}
        onChange={(e) => {
          setCode(normalizeClassCode(e.target.value));
          if (error) setError(null);
        }}
        inputMode="text"
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={CODE_LENGTH}
        placeholder="K7P4QX"
        aria-label="Class code"
        className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-2xl font-black uppercase tracking-[0.4em] text-[#172033] placeholder:text-slate-300 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
      />
      <ParentConsent checked={consent} onChange={setConsent} className="mt-3" />
      {error && <p className="mt-2 text-center text-sm font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={code.length !== CODE_LENGTH || !consent || loading}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#172033] px-6 py-3 text-sm font-bold text-white active:scale-[0.98] transition-all disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{loading ? 'Joining...' : 'Join class'}</span>
      </button>
    </form>
  );
}
