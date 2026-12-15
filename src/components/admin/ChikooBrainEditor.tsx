import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Coins,
  Database,
  FileCode,
  HardDrive,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

const TOKEN_BUDGET = 30_000;

interface BrainVersionSummary {
  version: number;
  summary: string | null;
  created_at: string;
}

interface CompiledSummary {
  ok: boolean;
  tokenEstimate: number;
  warnings: string[];
  errors: string[];
}

interface AdminBrainState {
  source: 'db' | 'disk';
  publishedVersion: number;
  files: Record<string, string>;
  compiled: CompiledSummary;
  versions: BrainVersionSummary[];
}

interface BrainMutationResponse {
  ok: boolean;
  version?: number;
  compiled?: CompiledSummary;
  error?: string;
  errors?: string[];
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message || 'Failed to read auth session.');
  }
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Admin session not found. Please sign in again.');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

/** Admin editor for Chikoo Talk's prompt/knowledge brain, publishing, and version rollback. */
export default function ChikooBrainEditor() {
  const [state, setState] = useState<AdminBrainState | null>(null);
  const [draftFiles, setDraftFiles] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [rollingBackVersion, setRollingBackVersion] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string[];
  } | null>(null);

  const fetchBrain = useCallback(async (preserveSelection = true) => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/chikoo/brain', { headers });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Failed to load brain (${res.status})`);
      }
      const next = data as AdminBrainState;
      setState(next);
      setDraftFiles(next.files);

      const keys = Object.keys(next.files).sort();
      setSelectedFile((prev) =>
        preserveSelection && prev && prev in next.files ? prev : keys[0] || '',
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load Chikoo Brain.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBrain(false);
  }, [fetchBrain]);

  const fileKeys = useMemo(() => Object.keys(draftFiles).sort(), [draftFiles]);

  const isDirty = useMemo(() => {
    if (!state) return false;
    return fileKeys.some((k) => draftFiles[k] !== state.files[k]);
  }, [draftFiles, fileKeys, state]);

  const handleFileChange = (value: string) => {
    if (!selectedFile) return;
    setDraftFiles((prev) => ({ ...prev, [selectedFile]: value }));
  };

  const handleResetDraft = () => {
    if (!state) return;
    setDraftFiles(state.files);
    setFeedback(null);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state) return;
    setPublishing(true);
    setFeedback(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/chikoo/brain/publish', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          files: draftFiles,
          summary: summary.trim() || undefined,
        }),
      });
      const data = (await res.json()) as BrainMutationResponse;
      if (!res.ok || !data.ok) {
        setFeedback({
          type: 'error',
          message: data.error || `Publish failed (${res.status})`,
          details: data.errors,
        });
        return;
      }
      setSummary('');
      setFeedback({
        type: 'success',
        message: `Published brain v${data.version} successfully.`,
      });
      await fetchBrain(true);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to publish brain.',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleRollback = async (version: number) => {
    setRollingBackVersion(version);
    setFeedback(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/chikoo/brain/rollback', {
        method: 'POST',
        headers,
        body: JSON.stringify({ version }),
      });
      const data = (await res.json()) as BrainMutationResponse;
      if (!res.ok || !data.ok) {
        setFeedback({
          type: 'error',
          message: data.error || `Rollback failed (${res.status})`,
          details: data.errors,
        });
        return;
      }
      setFeedback({
        type: 'success',
        message: `Rolled back active brain to v${data.version}.`,
      });
      await fetchBrain(true);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to roll back brain.',
      });
    } finally {
      setRollingBackVersion(null);
    }
  };

  const tokenEstimate = state?.compiled.tokenEstimate ?? 0;
  const budgetPct = Math.min(100, Math.round((tokenEstimate / TOKEN_BUDGET) * 100));
  const warnings = state?.compiled.warnings ?? [];
  const errors = state?.compiled.errors ?? [];

  if (loading && !state) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center gap-3 text-slate-500 text-sm font-semibold">
        <Loader2 size={18} className="animate-spin text-indigo-600" />
        <span>Loading Chikoo Brain...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header + Status Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Brain size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-black text-slate-900">Chikoo Brain Editor</h3>
              {state && (
                <>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      state.source === 'db'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {state.source === 'db' ? <Database size={11} /> : <HardDrive size={11} />}
                    Source: {state.source}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {state.publishedVersion > 0 ? `Published v${state.publishedVersion}` : 'Unpublished (Disk)'}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit Chikoo Talk persona, teaching loop, safety rules, examples, and unit knowledge.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isDirty && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Reset Edits
            </button>
          )}
          <button
            type="button"
            onClick={() => void fetchBrain(true)}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
          )}
          <div className="space-y-1">
            <p>{feedback.message}</p>
            {feedback.details && feedback.details.length > 0 && (
              <ul className="list-disc pl-4 space-y-0.5 font-normal">
                {feedback.details.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Compile Errors & Warnings */}
      {(errors.length > 0 || warnings.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {errors.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-1.5">
              <div className="text-xs font-black text-rose-800 flex items-center gap-1.5">
                <AlertCircle size={14} />
                <span>Compile Errors ({errors.length})</span>
              </div>
              <ul className="list-disc pl-4 text-xs text-rose-700 space-y-1">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
          {warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
              <div className="text-xs font-black text-amber-800 flex items-center gap-1.5">
                <AlertCircle size={14} />
                <span>Compile Warnings ({warnings.length})</span>
              </div>
              <ul className="list-disc pl-4 text-xs text-amber-700 space-y-1">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: File List + Textarea Editor */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-1.5 bg-slate-50/70">
            {fileKeys.map((fileKey) => {
              const modified = state ? draftFiles[fileKey] !== state.files[fileKey] : false;
              const isSelected = fileKey === selectedFile;
              return (
                <button
                  key={fileKey}
                  type="button"
                  onClick={() => setSelectedFile(fileKey)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <FileCode size={12} />
                  <span>{fileKey}</span>
                  {modified && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-amber-300' : 'bg-amber-500'
                      }`}
                      title="Unsaved local edit"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-700">
                {selectedFile || 'No file selected'}
              </span>
              <span>
                {(draftFiles[selectedFile]?.length ?? 0).toLocaleString()} chars
              </span>
            </div>
            <textarea
              value={selectedFile ? draftFiles[selectedFile] ?? '' : ''}
              onChange={(e) => handleFileChange(e.target.value)}
              disabled={!selectedFile}
              spellCheck={false}
              className="w-full min-h-[420px] p-3.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white resize-y"
              placeholder="Select a brain file to edit..."
            />
          </div>

          {/* Publish Form */}
          <form
            onSubmit={handlePublish}
            className="p-4 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={200}
              placeholder="Optional publish summary (e.g. Updated Unit 1 examples)..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={publishing || fileKeys.length === 0}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              {publishing ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              <span>{publishing ? 'Publishing...' : 'Publish Brain'}</span>
            </button>
          </form>
        </div>

        {/* Right: Cost & Usage Card (P9) + Version History */}
        <div className="xl:col-span-4 space-y-5">
          {/* P9 Cost & Usage Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Coins size={16} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900">Cost &amp; Usage (P9)</h4>
                <p className="text-[11px] text-slate-500">Prompt budget &amp; per-turn estimate</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600">Compiled Token Budget</span>
                <span className="font-mono font-bold text-slate-900">
                  {tokenEstimate.toLocaleString()} / {TOKEN_BUDGET.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    budgetPct >= 95
                      ? 'bg-rose-500'
                      : budgetPct >= 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                {budgetPct}% of 30,000-token system prompt ceiling
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Est. Cost / Turn (Now)
                </div>
                <div className="text-sm font-black text-slate-900 mt-0.5">~$0.0026/turn</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  From 1 Jan 2027
                </div>
                <div className="text-sm font-black text-slate-900 mt-0.5">~$0.0044/turn</div>
              </div>
            </div>
          </div>

          {/* Version History */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History size={16} className="text-indigo-600" />
                <h4 className="text-sm font-black text-slate-900">Version History</h4>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {state?.versions.length ?? 0} versions
              </span>
            </div>

            {!state || state.versions.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No published versions in database yet. Publish once to create v1.
              </p>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {state.versions.map((ver) => {
                  const isActive =
                    state.source === 'db' && state.publishedVersion === ver.version;
                  const isRollingBack = rollingBackVersion === ver.version;
                  return (
                    <div
                      key={ver.version}
                      className={`p-3 rounded-xl border flex items-start justify-between gap-2.5 ${
                        isActive
                          ? 'bg-indigo-50/70 border-indigo-200'
                          : 'bg-slate-50/60 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-900">
                            v{ver.version}
                          </span>
                          {isActive && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 break-words">
                          {ver.summary || 'No summary'}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(ver.created_at).toLocaleString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleRollback(ver.version)}
                        disabled={isActive || rollingBackVersion !== null}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1 shrink-0 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {isRollingBack ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : (
                          <RotateCcw size={11} />
                        )}
                        <span>Rollback</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
