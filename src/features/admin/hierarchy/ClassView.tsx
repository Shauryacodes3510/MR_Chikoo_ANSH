import { useCallback, useEffect, useState } from 'react';
import { Edit3, GraduationCap, KeyRound, Layers, Mail, RefreshCw, Send, ToggleLeft, ToggleRight, UserPlus, Users } from 'lucide-react';
import {
  ClassRecord,
  displayName,
  getClass,
  getScopeOverview,
  listClassStudents,
  listClassTeachers,
  listSchoolTeachers,
  MemberRow,
  regenerateJoinCode,
  removeMembership,
  ScopeOverview,
  setJoinCodeEnabled,
  StudentRow,
  TeacherRow,
} from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { AssignTeacherModal } from './AssignTeacherModal';
import { ExplorerContext } from './context';
import { ClassFormModal } from './FormModals';
import { classLabel, describeError, formatAccuracy, inviteRolesForLevel } from './hierarchyModel';
import { InviteModal } from './InviteModal';
import { MemberList, StudentTable } from './PeopleTables';
import { PendingInvites } from './PendingInvites';
import { ConfirmDialog, CopyButton, Empty, Loading, Panel, Pill, primaryBtn, secondaryBtn, StatCard } from './ui';

type Removal = { membershipId: string; title: string; message: string; done: string };

export function ClassView({ id, ctx }: { id: string; ctx: ExplorerContext }) {
  const { notify, caps } = ctx;
  const [klass, setKlass] = useState<ClassRecord | null>(null);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [teachers, setTeachers] = useState<MemberRow[]>([]);
  const [schoolTeachers, setSchoolTeachers] = useState<TeacherRow[]>([]);
  const [overview, setOverview] = useState<ScopeOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [codeBusy, setCodeBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const c = await getClass(id);
      setKlass(c);
      if (!c) return;
      ctx.setName({ level: 'class', id }, c.class_name);
      const [st, t, ov, sch] = await Promise.all([
        listClassStudents(id),
        listClassTeachers(id),
        getScopeOverview({ level: 'class', id }),
        // Teachers of the school, for "Assign teacher". Teachers themselves may not see the full list; that's fine.
        caps.manageSchool ? listSchoolTeachers(c.school_id).catch(() => [] as TeacherRow[]) : Promise.resolve([] as TeacherRow[]),
      ]);
      setStudents(st);
      setTeachers(t);
      setOverview(ov);
      setSchoolTeachers(sch);
    } catch (err) {
      notify(describeError(err, 'Could not load the class.'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const regenerate = async () => {
    if (!klass) return;
    setCodeBusy(true);
    try {
      const code = await regenerateJoinCode(klass.id, true);
      setKlass({ ...klass, join_code: code, join_code_enabled: true });
      soundManager.play('complete');
      notify(`New class code: ${code}. The old code no longer works.`, 'success');
      setConfirmRegen(false);
    } catch (err) {
      notify(describeError(err, 'Could not make a new code.'), 'error');
    } finally {
      setCodeBusy(false);
    }
  };

  const toggleCode = async () => {
    if (!klass) return;
    setCodeBusy(true);
    try {
      const updated = await setJoinCodeEnabled(klass.id, !klass.join_code_enabled);
      setKlass(updated);
      notify(updated.join_code_enabled ? 'Students can join with the code again.' : 'Joining with the code is turned off.', 'success');
    } catch (err) {
      notify(describeError(err, 'Could not change the class code.'), 'error');
    } finally {
      setCodeBusy(false);
    }
  };

  const confirmRemoval = async () => {
    if (!removal) return;
    setBusy(true);
    try {
      await removeMembership(removal.membershipId);
      soundManager.play('complete');
      notify(removal.done, 'success');
      setRemoval(null);
      refresh();
    } catch (err) {
      notify(describeError(err, 'Could not remove.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !klass) return <Loading text="Loading class..." />;
  if (!klass) return <Empty icon={<Layers size={22} />} title="Class not found" text="It may have been deleted, or you no longer have access." />;

  const inviteRoles = inviteRolesForLevel('class', caps);
  const assignedIds = new Set(teachers.map((t) => t.userId));
  const assignOptions = schoolTeachers
    .filter((t) => t.schoolMembershipId && !assignedIds.has(t.userId))
    .map((t) => ({ id: t.userId, label: `${displayName(t.profile)}${t.profile?.email ? ` (${t.profile.email})` : ''}` }));
  const avgXp = students.length ? Math.round(students.reduce((a, s) => a + (s.profile?.xp || 0), 0) / students.length) : 0;
  const avgAcc = students.length ? students.reduce((a, s) => a + Number(s.profile?.accuracy || 0), 0) / students.length : null;
  const meta = [klass.grade && `Grade ${klass.grade}`, klass.section && `Section ${klass.section}`, klass.academic_year].filter(Boolean).join(' · ');

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5">
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-black shrink-0">
                {klass.grade || <Layers size={22} />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-display font-black text-slate-900 break-words">{klass.class_name}</h2>
                  {klass.status !== 'active' && <Pill>Archived</Pill>}
                </div>
                {meta && <p className="text-xs text-slate-500 mt-0.5 font-medium">{meta}</p>}
              </div>
            </div>
            {caps.manageSchool && (
              <button type="button" className={secondaryBtn} onClick={() => setEditOpen(true)} aria-label="Edit class">
                <Edit3 size={13} /> <span className="hidden sm:inline">Edit</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {inviteRoles.length > 0 && (
              <button type="button" className={primaryBtn} onClick={() => setInviteOpen(true)}>
                <Send size={13} /> Invite
              </button>
            )}
            {caps.manageSchool && (
              <button type="button" className={secondaryBtn} onClick={() => setAssignOpen(true)}>
                <UserPlus size={13} /> Assign teacher
              </button>
            )}
            <button type="button" className={secondaryBtn} onClick={load} aria-label="Refresh">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-4 sm:p-6 text-white shadow-md flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200 flex items-center gap-1.5">
              <KeyRound size={12} /> Class code
            </span>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${klass.join_code_enabled ? 'bg-emerald-400/20 text-emerald-200' : 'bg-rose-400/20 text-rose-200'}`}>
              {klass.join_code_enabled ? 'Joining on' : 'Joining off'}
            </span>
          </div>
          <div
            className={`font-mono font-black tracking-[0.25em] text-4xl sm:text-5xl text-center py-2 select-all ${klass.join_code_enabled ? 'text-white' : 'text-white/40 line-through'}`}
            aria-label="Class code"
          >
            {klass.join_code || '——'}
          </div>
          <p className="text-[11px] text-indigo-200 text-center">Students type this code on their profile to join the class.</p>
          <div className="grid grid-cols-3 gap-2">
            {klass.join_code && <CopyButton text={klass.join_code} notify={notify} className="!bg-white/10 !border-white/20 !text-white hover:!bg-white/20" />}
            {caps.manageClass && (
              <>
                <button type="button" disabled={codeBusy} onClick={() => setConfirmRegen(true)} className="inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold hover:bg-white/20 disabled:opacity-50 min-h-[36px]">
                  <RefreshCw size={13} className={codeBusy ? 'animate-spin' : ''} /> New
                </button>
                <button type="button" disabled={codeBusy} onClick={toggleCode} className="inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold hover:bg-white/20 disabled:opacity-50 min-h-[36px]">
                  {klass.join_code_enabled ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  {klass.join_code_enabled ? 'Disable' : 'Enable'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <StatCard label="Students" value={overview?.students ?? students.length} icon={<GraduationCap size={18} />} tone="amber" />
        <StatCard label="Teachers" value={overview?.teachers ?? teachers.length} icon={<Users size={18} />} tone="teal" />
        <StatCard label="Avg XP · accuracy" value={students.length ? `${avgXp} · ${formatAccuracy(avgAcc)}` : '—'} icon={<Layers size={18} />} tone="violet" />
        <StatCard label="Pending invites" value={overview?.pendingInvites} icon={<Mail size={18} />} tone="rose" />
      </div>

      <Panel title="Students" count={students.length}>
        <StudentTable
          rows={students}
          onRemove={
            caps.manageClass
              ? (r) =>
                  setRemoval({
                    membershipId: r.membershipId,
                    title: 'Remove student?',
                    message: `${displayName(r.profile)} (${r.profile?.student_code || 'no Student ID'}) will leave ${klass.class_name}. Their account, progress and Student ID stay.`,
                    done: `${displayName(r.profile)} removed from ${klass.class_name}.`,
                  })
              : undefined
          }
        />
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5 items-start">
        <Panel
          title="Teachers of this class"
          count={teachers.length}
          actions={
            caps.manageSchool && (
              <button type="button" className={secondaryBtn} onClick={() => setAssignOpen(true)}>
                <UserPlus size={13} /> Assign
              </button>
            )
          }
        >
          <MemberList
            rows={teachers}
            emptyText="No teacher assigned yet."
            removeLabel="Unassign"
            onRemove={
              caps.manageSchool
                ? (r) =>
                    setRemoval({
                      membershipId: r.membershipId,
                      title: 'Unassign teacher?',
                      message: `${displayName(r.profile)} will stop teaching ${klass.class_name}. They stay a teacher of the school.`,
                      done: `${displayName(r.profile)} unassigned.`,
                    })
                : undefined
            }
          />
        </Panel>
        <PendingInvites scope={{ level: 'class', id }} refreshKey={refreshKey} notify={notify} onChanged={refresh} onInvite={inviteRoles.length ? () => setInviteOpen(true) : undefined} />
      </div>

      <ClassFormModal
        open={editOpen}
        schoolId={klass.school_id}
        klass={klass}
        onClose={() => setEditOpen(false)}
        onSaved={(c) => {
          setEditOpen(false);
          setKlass(c);
          ctx.setName({ level: 'class', id }, c.class_name);
          notify('Class saved.', 'success');
        }}
      />
      <InviteModal
        open={inviteOpen}
        roles={inviteRoles}
        target={{ scopeLabel: classLabel(klass), classId: id, schoolId: klass.school_id, classJoinCode: klass.join_code_enabled ? klass.join_code : null }}
        notify={notify}
        onClose={() => setInviteOpen(false)}
        onCreated={refresh}
      />
      <AssignTeacherModal
        open={assignOpen}
        title="Assign teacher"
        subtitle={klass.class_name}
        fixed={{ classId: id }}
        options={assignOptions}
        emptyText="Every teacher of this school already teaches this class, or the school has no teachers yet. Invite a teacher first."
        onClose={() => setAssignOpen(false)}
        onAssigned={() => {
          notify('Teacher assigned.', 'success');
          setAssignOpen(false);
          refresh();
        }}
      />
      <ConfirmDialog
        open={confirmRegen}
        title="Make a new class code?"
        message="The current code stops working right away. Students already in the class stay. Share the new code with anyone who still needs to join."
        confirmLabel="New code"
        busy={codeBusy}
        onConfirm={regenerate}
        onCancel={() => setConfirmRegen(false)}
      />
      <ConfirmDialog open={!!removal} title={removal?.title || ''} message={removal?.message} busy={busy} onConfirm={confirmRemoval} onCancel={() => setRemoval(null)} />
    </div>
  );
}
