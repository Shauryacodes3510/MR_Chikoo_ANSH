import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, Loader2, RefreshCw } from 'lucide-react';
import { getAccessToken } from '../../../lib/certificate';
import type { AdminPlannerReport, ReportReason } from '../../planner/plannerTypes';

interface Props {
  onNotification?: (message: string, type: 'success' | 'error' | 'info') => void;
}

const REASONS: Record<ReportReason, string> = {
  contact_info: 'Contact details',
  rude: 'Rude',
  unsafe: 'Unsafe',
  other: 'Other',
};

async function call(path: string, method: 'GET' | 'POST' = 'GET'): Promise<any> {
  const token = await getAccessToken();
  if (!token) throw new Error('Admin login expired. Please log in again.');
  const r = await fetch(`/api/admin/planner/reports${path}`, { method, headers: { Authorization: `Bearer ${token}` } });
  const out: any = await r.json().catch(() => ({}));
  if (!r.ok || !out?.success) throw new Error(out?.error || `Request failed (${r.status})`);
  return out;
}

/** Admin tab: open reports about planner group profiles. */
export default function PlannerReportsPanel({ onNotification }: Props) {
  const [reports, setReports] = useState<AdminPlannerReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReports((await call('')).reports ?? []);
    } catch (e: any) {
      setError(e?.message || 'Could not load the reports.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const close = async (id: string) => {
    setClosing(id);
    try {
      await call(`/${encodeURIComponent(id)}/close`, 'POST');
      onNotification?.('Report closed', 'success');
      await load();
    } catch (e: any) {
      onNotification?.(e?.message || 'Could not close the report.', 'error');
    }
    setClosing(null);
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-900">Planner Reports</h2>
          <p className="text-xs font-semibold text-slate-500">Group profiles reported by students.</p>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-700 disabled:opacity-60">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </header>

      {error ? (
        <div role="alert" className="flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm font-bold text-rose-700">
          <AlertCircle size={16} className="shrink-0" /> {error}
        </div>
      ) : loading && reports.length === 0 ? (
        <div className="flex min-h-[120px] items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={22} /></div>
      ) : reports.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm font-semibold text-slate-500">No open reports</p>
      ) : (
        <ul className="space-y-2">
          {reports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="min-w-0 flex-1 basis-48">
                <p className="break-words text-sm font-black text-slate-900">{r.reportedName}</p>
                <p className="text-xs font-bold text-rose-700">
                  {REASONS[r.reason] ?? r.reason} · {r.count} {r.count === 1 ? 'report' : 'reports'}
                </p>
                {r.goalTitles.length > 0 && (
                  <p className="mt-1 break-words text-xs font-semibold text-slate-600">Goals: {r.goalTitles.join(', ')}</p>
                )}
                <p className="mt-1 break-all text-[11px] font-semibold text-slate-400">
                  {new Date(r.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · {r.reportedUser}
                </p>
              </div>
              <button type="button" onClick={() => void close(r.id)} disabled={closing !== null}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-bold text-white disabled:opacity-60">
                {closing === r.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Close
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
