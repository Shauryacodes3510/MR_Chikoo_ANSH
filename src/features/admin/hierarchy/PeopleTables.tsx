import { useMemo, useState } from 'react';
import { Flame, GraduationCap, Star, Trash2, UserMinus, X } from 'lucide-react';
import { displayName, MemberRow, StudentRow, TeacherRow } from '../../../lib/hierarchyService';
import { formatAccuracy, formatDate } from './hierarchyModel';
import { dangerBtn, Empty, Pill, SearchBox } from './ui';

function Avatar({ name, url }: { name: string; url?: string | null }) {
  if (url) return <img src={url} alt="" className="w-8 h-8 rounded-xl object-cover shrink-0 border border-slate-200" />;
  return (
    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-black text-xs shrink-0">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function matches(q: string, ...values: (string | null | undefined)[]) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return values.some((v) => (v || '').toLowerCase().includes(needle));
}

/** Students with Student ID, XP, streak, accuracy. Table on desktop, cards on mobile. */
export function StudentTable({
  rows,
  showClass,
  onRemove,
  onOpenClass,
}: {
  rows: StudentRow[];
  showClass?: boolean;
  onRemove?: (row: StudentRow) => void;
  onOpenClass?: (classId: string, className: string) => void;
}) {
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () => rows.filter((r) => matches(q, displayName(r.profile), r.profile?.student_code, r.profile?.email, r.className)),
    [rows, q],
  );

  if (rows.length === 0) {
    return <Empty icon={<GraduationCap size={22} />} title="No students yet" text="Share the class code or an invite link so students can join." />;
  }

  return (
    <div>
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100">
        <SearchBox value={q} onChange={setQ} placeholder="Search name, Student ID, email..." />
      </div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 uppercase font-black tracking-wider text-[10px]">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Student ID</th>
              {showClass && <th className="px-5 py-3">Class</th>}
              <th className="px-5 py-3 text-right">XP</th>
              <th className="px-5 py-3 text-right">Streak</th>
              <th className="px-5 py-3 text-right">Accuracy</th>
              <th className="px-5 py-3">Joined</th>
              {onRemove && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => {
              const name = displayName(r.profile);
              return (
                <tr key={r.membershipId} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={name} url={r.profile?.avatar_url} />
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900 truncate max-w-[220px]">{name}</div>
                        {r.profile?.email && <div className="text-[10px] text-slate-400 truncate max-w-[220px]">{r.profile.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono font-bold text-indigo-700">{r.profile?.student_code || '—'}</td>
                  {showClass && (
                    <td className="px-5 py-3">
                      {r.classId && r.className ? (
                        <button type="button" className="text-indigo-600 font-bold hover:underline" onClick={() => onOpenClass?.(r.classId!, r.className!)}>
                          {r.className}
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                  <td className="px-5 py-3 text-right font-bold text-slate-800">{r.profile?.xp ?? 0}</td>
                  <td className="px-5 py-3 text-right font-bold text-slate-800">{r.profile?.streak ?? 0}</td>
                  <td className="px-5 py-3 text-right font-bold text-slate-800">{formatAccuracy(r.profile?.accuracy)}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(r.since)}</td>
                  {onRemove && (
                    <td className="px-5 py-3 text-right">
                      <button type="button" className={dangerBtn} onClick={() => onRemove(r)} aria-label={`Remove ${name}`}>
                        <UserMinus size={13} /> Remove
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="md:hidden divide-y divide-slate-100">
        {filtered.map((r) => {
          const name = displayName(r.profile);
          return (
            <li key={r.membershipId} className="px-4 py-3 space-y-2">
              <div className="flex items-center gap-2.5">
                <Avatar name={name} url={r.profile?.avatar_url} />
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-slate-900 text-xs truncate">{name}</div>
                  <div className="font-mono text-[11px] font-bold text-indigo-700">{r.profile?.student_code || 'No Student ID yet'}</div>
                </div>
                {onRemove && (
                  <button type="button" className={dangerBtn} onClick={() => onRemove(r)} aria-label={`Remove ${name}`}>
                    <UserMinus size={13} />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {showClass && r.className && (
                  <button type="button" onClick={() => r.classId && onOpenClass?.(r.classId, r.className!)}>
                    <Pill tone="indigo">{r.className}</Pill>
                  </button>
                )}
                <Pill tone="amber"><Star size={10} /> {r.profile?.xp ?? 0} XP</Pill>
                <Pill tone="rose"><Flame size={10} /> {r.profile?.streak ?? 0}</Pill>
                <Pill tone="emerald">{formatAccuracy(r.profile?.accuracy)}</Pill>
              </div>
            </li>
          );
        })}
      </ul>
      {filtered.length === 0 && <p className="px-5 py-6 text-center text-xs text-slate-500">No students match “{q}”.</p>}
    </div>
  );
}

/** Teachers of a school with the classes they teach. */
export function TeacherList({
  rows,
  onRemoveFromSchool,
  onRemoveFromClass,
  onAssign,
  onOpenClass,
}: {
  rows: TeacherRow[];
  onRemoveFromSchool?: (t: TeacherRow) => void;
  onRemoveFromClass?: (t: TeacherRow, c: TeacherRow['classes'][number]) => void;
  onAssign?: (t: TeacherRow) => void;
  onOpenClass?: (classId: string, className: string) => void;
}) {
  if (rows.length === 0) {
    return <Empty icon={<GraduationCap size={22} />} title="No teachers yet" text="Invite teachers by email or with a school link." />;
  }
  return (
    <ul className="divide-y divide-slate-100">
      {rows.map((t) => {
        const name = displayName(t.profile);
        return (
          <li key={t.userId} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Avatar name={name} url={t.profile?.avatar_url} />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">{name}</div>
                {t.profile?.email && <div className="text-[10px] text-slate-400 truncate">{t.profile.email}</div>}
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {t.classes.length === 0 && <span className="text-[10px] text-slate-400">No class assigned</span>}
                  {t.classes.map((c) => (
                    <span key={c.membershipId} className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full text-[10px] font-extrabold border bg-indigo-50 text-indigo-700 border-indigo-200/70">
                      <button type="button" onClick={() => onOpenClass?.(c.classId, c.className)} className="hover:underline">
                        {c.className}
                      </button>
                      {onRemoveFromClass && (
                        <button type="button" onClick={() => onRemoveFromClass(t, c)} className="w-4 h-4 rounded-full hover:bg-indigo-100 flex items-center justify-center" aria-label={`Remove ${name} from ${c.className}`}>
                          <X size={10} />
                        </button>
                      )}
                    </span>
                  ))}
                  {!t.schoolMembershipId && <Pill tone="amber">Class only</Pill>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              {onAssign && t.schoolMembershipId && (
                <button type="button" onClick={() => onAssign(t)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700 hover:bg-indigo-100 min-h-[36px]">
                  Assign class
                </button>
              )}
              {onRemoveFromSchool && t.schoolMembershipId && (
                <button type="button" onClick={() => onRemoveFromSchool(t)} className={dangerBtn} aria-label={`Remove ${name} from school`}>
                  <Trash2 size={13} /> <span className="hidden sm:inline">Remove</span>
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Simple list for admins (org admins, principals, class teachers). */
export function MemberList({ rows, emptyText, onRemove, removeLabel = 'Remove' }: { rows: MemberRow[]; emptyText: string; onRemove?: (r: MemberRow) => void; removeLabel?: string }) {
  if (rows.length === 0) return <p className="px-4 sm:px-5 py-4 text-xs text-slate-500">{emptyText}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {rows.map((r) => {
        const name = displayName(r.profile);
        return (
          <li key={r.membershipId} className="px-4 sm:px-5 py-2.5 flex items-center gap-2.5">
            <Avatar name={name} url={r.profile?.avatar_url} />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-slate-900 truncate">{name}</div>
              <div className="text-[10px] text-slate-400 truncate">
                {r.profile?.email || ''} {r.since ? `· since ${formatDate(r.since)}` : ''}
              </div>
            </div>
            {onRemove && (
              <button type="button" onClick={() => onRemove(r)} className={dangerBtn} aria-label={`${removeLabel} ${name}`}>
                <UserMinus size={13} /> <span className="hidden sm:inline">{removeLabel}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
