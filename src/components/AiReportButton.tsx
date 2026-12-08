import { useState } from 'react';
import { Flag, Check, Loader2 } from 'lucide-react';
import { getAdminAuthHeaders } from '../lib/supabase';

/** Reasons must match public.ai_reports.reason and AI_REPORT_REASONS in server_account.ts */
const REASONS: { value: string; label: string }[] = [
  { value: 'harmful_or_unsafe', label: 'Harmful or unsafe' },
  { value: 'inappropriate_for_kids', label: 'Not OK for kids' },
  { value: 'mean_or_bullying', label: 'Mean or bullying' },
  { value: 'wrong_information', label: 'Wrong information' },
  { value: 'other', label: 'Something else' },
];

interface AiReportButtonProps {
  surface: 'tutor_chat';
  aiText: string;
  userPrompt?: string;
  lessonId?: string;
}

/**
 * Small "Report" action under an AI-generated reply. Opens an inline panel (no navigation),
 * sends POST /api/ai/report, then shows a confirmation.
 */
export function AiReportButton({ surface, aiText, userPrompt, lessonId }: AiReportButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (state === 'sent') {
    return (
      <p role="status" className="mt-1 flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
        <Check size={10} /> Thanks! We'll review this answer.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
        aria-label="Report this AI answer"
      >
        <Flag size={10} /> Report
      </button>
    );
  }

  const submit = async () => {
    if (!reason || state === 'sending') return;
    setState('sending');
    setError(null);
    try {
      const headers = await getAdminAuthHeaders();
      if (!headers.Authorization) {
        setError('Please sign in to report.');
        setState('idle');
        return;
      }
      const r = await fetch('/api/ai/report', {
        method: 'POST',
        headers,
        body: JSON.stringify({ surface, reason, details: details.trim() || undefined, aiText, userPrompt, lessonId }),
      });
      const out: any = await r.json().catch(() => ({}));
      if (r.ok && out?.success) {
        setState('sent');
        return;
      }
      setError(out?.error || 'Could not send. Please try again.');
    } catch (_) {
      setError('Network problem. Please try again.');
    }
    setState('idle');
  };

  return (
    <div className="mt-1 w-full max-w-[80%] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0e1424] p-2 space-y-1.5">
      <p className="text-[10px] font-black text-slate-700 dark:text-slate-200">What's wrong with this answer?</p>
      <div className="flex flex-wrap gap-1">
        {REASONS.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setReason(r.value)}
            aria-pressed={reason === r.value}
            className={`px-2 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
              reason === r.value
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        maxLength={500}
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Tell us more (optional)"
        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#243149] p-1.5 text-[10px] font-semibold text-slate-900 dark:text-white outline-none"
      />
      {error && <p className="text-[10px] font-bold text-rose-500">{error}</p>}
      <div className="flex justify-end gap-1.5">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="px-2 py-1 text-[10px] font-bold text-slate-500 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!reason || state === 'sending'}
          className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-[10px] font-black disabled:opacity-50 cursor-pointer flex items-center gap-1"
        >
          {state === 'sending' && <Loader2 size={10} className="animate-spin" />} Send report
        </button>
      </div>
    </div>
  );
}

export default AiReportButton;
