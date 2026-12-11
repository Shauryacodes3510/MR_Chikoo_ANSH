import { useCallback, useEffect, useState } from 'react';
import { History, Loader2, RefreshCw, Undo2, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  listChangeRecords,
  markUndone,
  restoreScreenChanges,
  type ChangeLogRecord,
} from './changeLog';

interface HistoryViewProps {
  fullSpace: any[];
  fullPrac: any[];
  onCommit: (nextSpace: any[], nextPrac: any[]) => void;
}

export default function HistoryView({ fullSpace, fullPrac, onCommit }: HistoryViewProps) {
  const [records, setRecords] = useState<ChangeLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [undoingId, setUndoingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await listChangeRecords(50);
    if (res.error) {
      setError(res.error);
    }
    setRecords(res.records);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUndoRecord = async (rec: ChangeLogRecord) => {
    if (undoingId || rec.status === 'undone') return;
    setUndoingId(rec.id);
    setNotice(null);
    try {
      const res = restoreScreenChanges(fullSpace, fullPrac, rec.changes || []);
      if (res.restoredLessonIds.length === 0) {
        setNotice({
          kind: 'error',
          text: 'Cannot undo: this lesson was edited again after the change, and undoing would erase that edit.',
        });
        return;
      }

      onCommit(res.nextSpace, res.nextPrac);
      await markUndone(rec.id);
      setRecords((prev) => prev.map((r) => (r.id === rec.id ? { ...r, status: 'undone' } : r)));
      setNotice({
        kind: 'success',
        text:
          res.conflictLessonIds.length > 0
            ? `Undone for ${res.restoredLessonIds.length} lesson(s). ${res.conflictLessonIds.length} lesson(s) had newer edits and were left untouched.`
            : 'Undone. The previous version is restored and saved.',
      });
    } finally {
      setUndoingId(null);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <History size={15} className="text-indigo-600" aria-hidden="true" />
          <span>Saved AI Change History</span>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
            notice.kind === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          {notice.kind === 'success' ? (
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900">
          <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-10 text-xs text-slate-500 gap-2">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          Loading change history…
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
          No saved Copilot edits yet. Applied changes will appear here and can be undone even after refresh.
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.map((rec) => {
            const isUndone = rec.status === 'undone';
            const when = new Date(rec.created_at).toLocaleString();
            return (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-xs font-bold text-slate-900 break-words">{rec.summary}</p>
                    <p className="text-[11px] text-slate-500">
                      {when} · {rec.admin_email || 'admin'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      isUndone
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>

                {rec.instruction && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                    “{rec.instruction}”
                  </p>
                )}

                {!isUndone && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={undoingId === rec.id}
                      onClick={() => void handleUndoRecord(rec)}
                      className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {undoingId === rec.id ? (
                        <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Undo2 size={13} aria-hidden="true" />
                      )}
                      Undo
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
