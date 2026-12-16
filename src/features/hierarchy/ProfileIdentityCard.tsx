import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgeCheck, ChevronRight, IdCard, LayoutDashboard, School as SchoolIcon, Users } from 'lucide-react';
import { getMyHierarchy, type MyHierarchy } from '../../lib/invitations';
import JoinClassByCode from '../invite/JoinClassByCode';
import { primaryRoleLabel, staffScopes, studentMembership } from './staffScopes';

interface ProfileIdentityCardProps {
  /** Opens /dashboard (org admin, principal, teacher). */
  onOpenDashboard: () => void;
  /** Don't show the "Join your class" prompt to plain learners (it lives in Settings instead). */
  hideJoinPrompt?: boolean;
}

/**
 * Profile "who am I" card (Part 5):
 *  - student: Student ID, class, school, organization, class teacher(s)
 *  - staff: role, where, and a button into their dashboard
 *  - nobody yet: a small "Join your class" entry (opens the class-code box)
 */
export default function ProfileIdentityCard({ onOpenDashboard, hideJoinPrompt }: ProfileIdentityCardProps) {
  const [h, setH] = useState<MyHierarchy | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const load = useCallback(() => {
    getMyHierarchy()
      .then(setH)
      .catch(() => setH(null))
      .finally(() => setLoaded(true));
  }, []);
  useEffect(load, [load]);

  const student = studentMembership(h);
  const { scopes, waitingForClass } = useMemo(() => staffScopes(h), [h]);
  const isSuperAdmin = !!h && (h.is_admin || h.role === 'super_admin');
  const staffRows = (h?.memberships || []).filter((m) => m.role !== 'student');
  const roleLabel = primaryRoleLabel(h);

  if (!loaded || !h) return null;

  // Plain learner, not in any school: keep it small.
  if (!student && staffRows.length === 0 && !isSuperAdmin) {
    if (hideJoinPrompt) return null;
    if (showJoin) {
      return <JoinClassByCode onJoined={() => load()} />;
    }
    return (
      <button
        type="button"
        onClick={() => setShowJoin(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm active:translate-y-0.5 dark:border-slate-700 dark:bg-slate-900"
      >
        <span className="flex items-center gap-3">
          <Users className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <span>
            <span className="block text-sm font-black text-[#172033] dark:text-slate-100">Join your class</span>
            <span className="block text-xs font-semibold text-slate-500">Have a class code from your teacher?</span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-[#172033] bg-white p-4 shadow-[3px_3px_0px_#172033] dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <span className="text-sm font-black text-[#172033] dark:text-slate-100">{roleLabel || 'Member'}</span>
        </div>
        {student && h.student_code && (
          <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black tracking-wider text-amber-800">
            <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
            {h.student_code}
          </span>
        )}
      </div>

      {student && (
        <dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-sm">
          {student.class_name && (<><dt className="text-slate-500">Class</dt><dd className="font-bold">{student.class_name}</dd></>)}
          {student.school_name && (<><dt className="text-slate-500">School</dt><dd className="font-bold">{student.school_name}</dd></>)}
          {student.organization_name && (<><dt className="text-slate-500">Organization</dt><dd className="font-bold">{student.organization_name}</dd></>)}
          {student.class_teachers && student.class_teachers.length > 0 && (
            <><dt className="text-slate-500">Teacher</dt><dd className="font-bold">{student.class_teachers.join(', ')}</dd></>
          )}
        </dl>
      )}

      {staffRows.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {staffRows.map((m) => (
            <li key={m.id} className="flex items-start gap-2">
              <SchoolIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                <span className="font-bold">
                  {m.role === 'org_admin' ? m.organization_name : m.class_name ? `${m.class_name}, ${m.school_name}` : m.school_name}
                </span>
                <span className="text-slate-500">
                  {' · '}
                  {m.role === 'org_admin' ? 'Organization admin' : m.role === 'school_admin' ? 'Principal' : m.class_name ? 'Class teacher' : 'Teacher'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {(scopes.length > 0 || waitingForClass.length > 0) && !isSuperAdmin && (
        <button
          type="button"
          onClick={onOpenDashboard}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#172033] px-4 py-3 text-sm font-bold text-white active:scale-[0.98] transition-all"
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          Open my dashboard
        </button>
      )}
      {isSuperAdmin && (
        <p className="mt-2 text-xs text-slate-500">Schools and organizations are in the Admin Panel → Organizations.</p>
      )}
    </div>
  );
}
