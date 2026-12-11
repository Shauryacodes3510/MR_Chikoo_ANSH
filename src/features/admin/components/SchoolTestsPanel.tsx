import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Copy, Download, Loader2, RefreshCw, School as SchoolIcon, Search } from 'lucide-react';
import {
  buildSchoolCsv, formatIst, getSchoolStudents, getSchoolSummary, setCertsIssued,
  type SchoolStudentRow, type SchoolSummaryRow,
} from '../../../lib/schoolTestAdmin';

interface Props {
  onNotification?: (message: string, type: 'success' | 'error' | 'info') => void;
}

const CLASSES = [6, 7, 8, 9, 10, 11, 12];
type StatusFilter = 'all' | 'pending' | 'issued';

/** Admin tab: which schools' students took the team School Test, and who has got a certificate. */
export default function SchoolTestsPanel({ onNotification }: Props) {
  const [summary, setSummary] = useState<SchoolSummaryRow[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [school, setSchool] = useState<string | null>(null);
  const [students, setStudents] = useState<SchoolStudentRow[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const notify = (m: string, t: 'success' | 'error' | 'info') => onNotification?.(m, t);

  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    setSummaryError(null);
    const res = await getSchoolSummary();
    if ('message' in res) setSummaryError(res.message);
    else setSummary(res.data);
    setLoadingSummary(false);
  }, []);

  const loadStudents = useCallback(async (name: string) => {
    setLoadingStudents(true);
    setStudentsError(null);
    const res = await getSchoolStudents(name);
    if ('message' in res) setStudentsError(res.message);
    else setStudents(res.data);
    setLoadingStudents(false);
  }, []);

  useEffect(() => { void loadSummary(); }, [loadSummary]);

  const openSchool = (name: string) => {
    setSchool(name);
    setStudents([]);
    setSelected(new Set());
    setClassFilter('all');
    setStatusFilter('all');
    void loadStudents(name);
  };

  const closeSchool = () => {
    setSchool(null);
    setSelected(new Set());
    void loadSummary(); // counts may have changed
  };

  const filteredSchools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? summary.filter((s) => s.schoolName.toLowerCase().includes(q)) : summary;
  }, [summary, search]);

  const visible = useMemo(
    () => students.filter((s) =>
      (classFilter === 'all' || s.classLevel === classFilter) &&
      (statusFilter === 'all' || (statusFilter === 'issued' ? s.certIssued : !s.certIssued))),
    [students, classFilter, statusFilter],
  );

  const toggle = (id: string) =>
    setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const allVisibleSelected = visible.length > 0 && visible.every((s) => selected.has(s.id));
  const toggleAllVisible = () =>
    setSelected(allVisibleSelected ? new Set() : new Set(visible.map((s) => s.id)));

  /** Optimistic update; rolls back if the server says no. */
  const mark = async (ids: string[], issued: boolean) => {
    if (busy || ids.length === 0) return;
    setBusy(true);
    const before = students;
    const idSet = new Set(ids);
    setStudents((prev) => prev.map((s) => (idSet.has(s.id) ? { ...s, certIssued: issued } : s)));
    const res = await setCertsIssued(ids, issued);
    if ('message' in res) {
      setStudents(before);
      notify(res.message, 'error');
    } else {
      setSelected(new Set());
      notify(`${res.data} student ${issued ? 'issued' : 'pending'} mark hue`, 'success');
    }
    setBusy(false);
  };

  const exportCsv = () => {
    if (!school || visible.length === 0) return;
    const csv = buildSchoolCsv(school, visible);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `school-test_${school.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(phone);
      setTimeout(() => setCopied((c) => (c === phone ? null : c)), 1500);
    } catch {
      notify('Copy nahi hua', 'error');
    }
  };

  /* ---------------------------------------------------------- school list */
  if (school === null) {
    return (
      <div className="space-y-4">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">School Tests</h2>
            <p className="text-xs font-semibold text-slate-500">Team members ne jin schools ke bachchon ke test liye.</p>
          </div>
          <button type="button" onClick={() => void loadSummary()} disabled={loadingSummary}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-700 disabled:opacity-60">
            <RefreshCw size={14} className={loadingSummary ? 'animate-spin' : ''} /> Refresh
          </button>
        </header>

        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="School search…"
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm font-semibold outline-none focus:border-indigo-400" />
        </div>

        {loadingSummary ? (
          <Centered><Loader2 className="animate-spin text-indigo-600" size={22} /></Centered>
        ) : summaryError ? (
          <ErrorBox message={summaryError} onRetry={() => void loadSummary()} />
        ) : filteredSchools.length === 0 ? (
          <Centered><p className="text-sm font-semibold text-slate-500">
            {summary.length === 0 ? 'Abhi koi school test nahi aaya' : 'Is naam ka koi school nahi mila'}
          </p></Centered>
        ) : (
          <ul className="space-y-2">
            {filteredSchools.map((s) => (
              <li key={s.schoolName.toLowerCase()}>
                <button type="button" onClick={() => openSchool(s.schoolName)}
                  className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left active:bg-slate-50">
                  <span className="flex min-w-0 items-center gap-3">
                    <SchoolIcon size={20} className="shrink-0 text-indigo-600" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-black text-slate-900">{s.schoolName}</span>
                      <span className="block text-[11px] font-semibold text-slate-500">Last: {formatIst(s.lastTestAt)}</span>
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-black text-slate-900">{s.students} students</span>
                    <span className="block text-[11px] font-bold">
                      <span className="text-emerald-600">{s.issued} issued</span>
                      <span className="text-slate-400"> · </span>
                      <span className="text-amber-600">{s.pending} pending</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  /* ------------------------------------------------------- school details */
  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <button type="button" onClick={closeSchool} aria-label="Back"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-black text-slate-900">{school}</h2>
          <p className="text-xs font-semibold text-slate-500">{visible.length} of {students.length} students</p>
        </div>
        <button type="button" onClick={exportCsv} disabled={visible.length === 0}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-bold text-white disabled:opacity-50">
          <Download size={14} /> CSV
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          aria-label="Class filter" className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold">
          <option value="all">All classes</option>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        {(['all', 'pending', 'issued'] as StatusFilter[]).map((f) => (
          <button key={f} type="button" onClick={() => setStatusFilter(f)}
            className={`min-h-[44px] rounded-xl px-3 text-xs font-bold capitalize ${statusFilter === f ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
            {f}
          </button>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-indigo-50 p-3">
          <span className="text-xs font-black text-indigo-800">{selected.size} selected</span>
          <button type="button" disabled={busy} onClick={() => void mark([...selected], true)}
            className="min-h-[40px] rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white disabled:opacity-60">Mark issued</button>
          <button type="button" disabled={busy} onClick={() => void mark([...selected], false)}
            className="min-h-[40px] rounded-xl bg-amber-500 px-3 text-xs font-bold text-white disabled:opacity-60">Mark pending</button>
        </div>
      )}

      {loadingStudents ? (
        <Centered><Loader2 className="animate-spin text-indigo-600" size={22} /></Centered>
      ) : studentsError ? (
        <ErrorBox message={studentsError} onRetry={() => void loadStudents(school)} />
      ) : visible.length === 0 ? (
        <Centered><p className="text-sm font-semibold text-slate-500">Is filter mein koi student nahi</p></Centered>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-11 px-3 py-2">
                  <input type="checkbox" checked={allVisibleSelected} onChange={toggleAllVisible} aria-label="Select all"
                    className="h-5 w-5 accent-indigo-600" />
                </th>
                <th className="px-2 py-2">Student</th>
                <th className="px-2 py-2">Class</th>
                <th className="px-2 py-2">WhatsApp</th>
                <th className="px-2 py-2">Score</th>
                <th className="px-2 py-2">Time (IST)</th>
                <th className="px-2 py-2">Certificate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((s) => (
                <tr key={s.id} className={selected.has(s.id) ? 'bg-indigo-50/60' : ''}>
                  <td className="px-3 py-2">
                    <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggle(s.id)}
                      aria-label={`Select ${s.name}`} className="h-5 w-5 accent-indigo-600" />
                  </td>
                  <td className="px-2 py-2 font-bold text-slate-900">{s.name}</td>
                  <td className="px-2 py-2 font-semibold">{s.classLevel}</td>
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => void copyPhone(s.phone)}
                      className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-slate-700">
                      +91 {s.phone}
                      {copied === s.phone ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} className="text-slate-400" />}
                    </button>
                  </td>
                  <td className="px-2 py-2 font-semibold">{s.correct}/{s.total} ({s.scorePercent}%)</td>
                  <td className="whitespace-nowrap px-2 py-2 text-slate-500">{formatIst(s.createdAt)}</td>
                  <td className="px-2 py-2">
                    <button type="button" disabled={busy} onClick={() => void mark([s.id], !s.certIssued)}
                      className={`min-h-[36px] rounded-full px-3 text-[11px] font-black disabled:opacity-60 ${
                        s.certIssued ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {s.certIssued ? 'Issued' : 'Pending'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center">{children}</div>;
}

function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-rose-50 p-4">
      <span className="flex items-center gap-2 text-sm font-bold text-rose-700"><AlertCircle size={16} /> {message}</span>
      <button type="button" onClick={onRetry} className="min-h-[40px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white">Retry</button>
    </div>
  );
}
