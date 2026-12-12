import { useCallback, useEffect, useState } from 'react';
import { Archive, ChevronRight, Edit3, GraduationCap, Layers, Mail, Plus, Power, PowerOff, RefreshCw, School as SchoolIcon, Send, Users } from 'lucide-react';
import {
  ClassRecord,
  ClassSummary,
  archiveClass,
  displayName,
  getSchool,
  getScopeOverview,
  listClasses,
  listSchoolAdmins,
  listSchoolStudents,
  listSchoolTeachers,
  MemberRow,
  removeMembership,
  SchoolRecord,
  ScopeOverview,
  StudentRow,
  TeacherRow,
  updateSchool,
} from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { AssignTeacherModal } from './AssignTeacherModal';
import { ExplorerContext } from './context';
import { ClassFormModal, SchoolFormModal } from './FormModals';
import { classLabel, describeError, inviteRolesForLevel } from './hierarchyModel';
import { InviteModal } from './InviteModal';
import { MemberList, StudentTable, TeacherList } from './PeopleTables';
import { PendingInvites } from './PendingInvites';
import { ConfirmDialog, dangerBtn, Empty, Loading, Panel, Pill, primaryBtn, secondaryBtn, StatCard, StatusBadge } from './ui';

type Tab = 'classes' | 'teachers' | 'students' | 'invites';

type Removal =
  | { kind: 'membership'; membershipId: string; title: string; message: string; done: string }
  | { kind: 'class'; klass: ClassSummary };

export function SchoolView({ id, ctx }: { id: string; ctx: ExplorerContext }) {
  const { notify, caps } = ctx;
  const [school, setSchool] = useState<SchoolRecord | null>(null);
  const [overview, setOverview] = useState<ScopeOverview | null>(null);
  const [admins, setAdmins] = useState<MemberRow[]>([]);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('classes');
  const [editOpen, setEditOpen] = useState(false);
  const [classForm, setClassForm] = useState<{ open: boolean; klass: ClassRecord | null }>({ open: false, klass: null });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [assignFor, setAssignFor] = useState<TeacherRow | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [confirmToggle, setConfirmToggle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, ov, a, c, t, st] = await Promise.all([
        getSchool(id),
        getScopeOverview({ level: 'school', id }),
        listSchoolAdmins(id),
        listClasses(id),
        listSchoolTeachers(id),
        listSchoolStudents(id),
      ]);
      setSchool(s);
      setOverview(ov);
      setAdmins(a);
      setClasses(c);
      setTeachers(t);
      setStudents(st);
      if (s) ctx.setName({ level: 'school', id }, s.name);
    } catch (err) {
      notify(describeError(err, 'Could not load the school.'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const openClass = (classId: string, name: string) => {
    soundManager.play('click');
    ctx.open({ level: 'class', id: classId }, name);
  };

  const confirmRemoval = async () => {
    if (!removal) return;
    setBusy(true);
    try {
      if (removal.kind === 'class') {
        await archiveClass(removal.klass.id);
        notify(`${removal.klass.class_name} archived.`, 'success');
      } else {
        await removeMembership(removal.membershipId);
        notify(removal.done, 'success');
      }
      soundManager.play('complete');
      setRemoval(null);
      refresh();
    } catch (err) {
      notify(describeError(err, 'Could not complete that.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async () => {
    if (!school) return;
    setBusy(true);
    try {
      const next = school.status === 'active' ? 'inactive' : 'active';
      setSchool(await updateSchool(school.id, { status: next }));
      notify(`${school.name} is now ${next}.`, 'success');
      setConfirmToggle(false);
    } catch (err) {
      notify(describeError(err, 'Could not change the status.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !school) return <Loading text="Loading school..." />;
  if (!school) return <Empty icon={<SchoolIcon size={22} />} title="School not found" text="It may have been removed, or you no longer have access." />;

  const inviteRoles = inviteRolesForLevel('school', caps);
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'classes', label: 'Classes', count: classes.length },
    { key: 'teachers', label: 'Teachers', count: teachers.length },
    { key: 'students', label: 'Students', count: students.length },
    { key: 'invites', label: 'Invites', count: overview?.pendingInvites },
  ];
  const assignOptions = assignFor
    ? classes.filter((c) => c.status === 'active' && !assignFor.classes.some((x) => x.classId === c.id)).map((c) => ({ id: c.id, label: classLabel(c) }))
    : [];

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white shrink-0">
              <SchoolIcon size={22} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-display font-black text-slate-900 break-words">{school.name}</h2>
                <StatusBadge status={school.status} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium break-words">
                <span className="font-mono font-bold text-slate-700">{school.school_code}</span> · {school.email}
                {[school.city, school.district].filter(Boolean).length > 0 && ` · ${[school.city, school.district].filter(Boolean).join(', ')}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {caps.manageSchool && (
              <button type="button" className={secondaryBtn} onClick={() => setEditOpen(true)}>
                <Edit3 size={13} /> Edit
              </button>
            )}
            {caps.createSchools && (
              <button type="button" className={secondaryBtn} onClick={() => setConfirmToggle(true)}>
                {school.status === 'active' ? <PowerOff size={13} className="text-rose-600" /> : <Power size={13} className="text-emerald-600" />}
                {school.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
            )}
            {inviteRoles.length > 0 && (
              <button type="button" className={primaryBtn} onClick={() => setInviteOpen(true)}>
                <Send size={13} /> Invite
              </button>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60">
          <div className="px-4 pt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Principals</div>
          <MemberList
            rows={admins}
            emptyText="No principal has joined yet. Use Invite → Principal."
            onRemove={
              caps.invitePrincipal
                ? (r) =>
                    setRemoval({
                      kind: 'membership',
                      membershipId: r.membershipId,
                      title: 'Remove principal?',
                      message: `${displayName(r.profile)} will no longer manage ${school.name}. Their account stays.`,
                      done: `${displayName(r.profile)} removed as principal.`,
                    })
                : undefined
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <StatCard label="Classes" value={overview?.classes} icon={<Layers size={18} />} tone="violet" />
        <StatCard label="Teachers" value={overview?.teachers} icon={<Users size={18} />} tone="teal" />
        <StatCard label="Students" value={overview?.students} icon={<GraduationCap size={18} />} tone="amber" />
        <StatCard label="Pending invites" value={overview?.pendingInvites} icon={<Mail size={18} />} tone="rose" />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-slate-200/70 rounded-2xl" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => {
              soundManager.play('click');
              setTab(t.key);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              tab === t.key ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            {t.label}
            {t.count !== undefined && <span className={`text-[10px] font-mono ${tab === t.key ? 'text-indigo-200' : 'text-slate-500'}`}>{t.count}</span>}
          </button>
        ))}
        <button type="button" onClick={load} className="ml-auto p-2 rounded-xl text-slate-600 hover:text-slate-900 shrink-0" aria-label="Refresh">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {tab === 'classes' && (
        <Panel
          title="Classes"
          count={classes.length}
          actions={
            caps.manageSchool && (
              <button type="button" className={primaryBtn} onClick={() => setClassForm({ open: true, klass: null })}>
                <Plus size={14} strokeWidth={3} /> New class
              </button>
            )
          }
        >
          {classes.length === 0 ? (
            <Empty icon={<Layers size={22} />} title="No classes yet" text="Create a class, then share its code with students." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {classes.map((c) => (
                <li key={c.id} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 hover:bg-slate-50/60">
                  <button type="button" onClick={() => openClass(c.id, c.class_name)} className="flex items-center gap-3 min-w-0 flex-1 text-left group">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center font-black text-xs shrink-0">
                      {c.grade || c.class_name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 truncate">{classLabel(c)}</span>
                        {c.status !== 'active' && <Pill tone="slate">Archived</Pill>}
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2">
                        <span>{c.studentCount} students</span>
                        <span>· {c.teacherNames.length ? c.teacherNames.join(', ') : 'No teacher'}</span>
                        {c.academic_year && <span>· {c.academic_year}</span>}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    {c.join_code && (
                      <span className={`font-mono font-black text-xs px-2 py-1 rounded-lg border ${c.join_code_enabled ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-100 text-slate-400 border-slate-200 line-through'}`}>
                        {c.join_code}
                      </span>
                    )}
                    {caps.manageSchool && (
                      <>
                        <button type="button" className={secondaryBtn} onClick={() => setClassForm({ open: true, klass: c })} aria-label={`Edit ${c.class_name}`}>
                          <Edit3 size={13} />
                        </button>
                        <button type="button" className={dangerBtn} onClick={() => setRemoval({ kind: 'class', klass: c })} aria-label={`Archive ${c.class_name}`}>
                          <Archive size={13} />
                        </button>
                      </>
                    )}
                    <button type="button" className={secondaryBtn} onClick={() => openClass(c.id, c.class_name)} aria-label={`Open ${c.class_name}`}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      {tab === 'teachers' && (
        <Panel
          title="Teachers"
          count={teachers.length}
          actions={
            caps.manageSchool && (
              <button type="button" className={primaryBtn} onClick={() => setInviteOpen(true)}>
                <Send size={13} /> Invite teacher
              </button>
            )
          }
        >
          <TeacherList
            rows={teachers}
            onOpenClass={openClass}
            onAssign={caps.manageSchool ? setAssignFor : undefined}
            onRemoveFromClass={
              caps.manageSchool
                ? (t, c) =>
                    setRemoval({
                      kind: 'membership',
                      membershipId: c.membershipId,
                      title: 'Remove from class?',
                      message: `${displayName(t.profile)} will stop teaching ${c.className}. They stay a teacher of the school.`,
                      done: `${displayName(t.profile)} removed from ${c.className}.`,
                    })
                : undefined
            }
            onRemoveFromSchool={
              caps.removeTeachers
                ? (t) =>
                    setRemoval({
                      kind: 'membership',
                      membershipId: t.schoolMembershipId!,
                      title: 'Remove teacher from school?',
                      message: `${displayName(t.profile)} will be removed from ${school.name} and from all ${t.classes.length} of their classes here. Their account and students stay.`,
                      done: `${displayName(t.profile)} removed from the school.`,
                    })
                : undefined
            }
          />
        </Panel>
      )}

      {tab === 'students' && (
        <Panel title="Students" count={students.length}>
          <StudentTable
            rows={students}
            showClass
            onOpenClass={openClass}
            onRemove={
              caps.manageClass
                ? (r) =>
                    setRemoval({
                      kind: 'membership',
                      membershipId: r.membershipId,
                      title: 'Remove student?',
                      message: `${displayName(r.profile)} (${r.profile?.student_code || 'no Student ID'}) will leave ${r.className || 'their class'}. Their account, progress and Student ID stay.`,
                      done: `${displayName(r.profile)} removed from the class.`,
                    })
                : undefined
            }
          />
        </Panel>
      )}

      {tab === 'invites' && (
        <PendingInvites scope={{ level: 'school', id }} refreshKey={refreshKey} notify={notify} onChanged={refresh} onInvite={inviteRoles.length ? () => setInviteOpen(true) : undefined} />
      )}

      <SchoolFormModal
        open={editOpen}
        organizationId={school.organization_id || ''}
        school={school}
        onClose={() => setEditOpen(false)}
        onSaved={(s) => {
          setEditOpen(false);
          setSchool(s);
          ctx.setName({ level: 'school', id }, s.name);
          notify('School saved.', 'success');
        }}
      />
      <ClassFormModal
        open={classForm.open}
        schoolId={id}
        klass={classForm.klass}
        onClose={() => setClassForm({ open: false, klass: null })}
        onSaved={(c) => {
          const wasEdit = !!classForm.klass;
          setClassForm({ open: false, klass: null });
          notify(wasEdit ? 'Class saved.' : `${c.class_name} created. Class code: ${c.join_code || '…'}`, 'success');
          refresh();
        }}
      />
      <InviteModal
        open={inviteOpen}
        roles={tab === 'teachers' ? (inviteRoles.filter((r) => r === 'teacher').length ? ['teacher'] : inviteRoles) : inviteRoles}
        target={{ scopeLabel: school.name, schoolId: id, organizationId: school.organization_id || undefined }}
        notify={notify}
        onClose={() => setInviteOpen(false)}
        onCreated={refresh}
      />
      <AssignTeacherModal
        open={!!assignFor}
        title="Assign to a class"
        subtitle={assignFor ? displayName(assignFor.profile) : undefined}
        fixed={{ teacherId: assignFor?.userId || '' }}
        options={assignOptions}
        emptyText="This teacher already teaches every active class. Create a new class first."
        onClose={() => setAssignFor(null)}
        onAssigned={() => {
          notify('Teacher assigned.', 'success');
          setAssignFor(null);
          refresh();
        }}
      />
      <ConfirmDialog
        open={!!removal}
        title={removal?.kind === 'class' ? 'Archive class?' : removal?.title || ''}
        message={
          removal?.kind === 'class'
            ? `${removal.klass.class_name} will be archived. Its ${removal.klass.studentCount} students and its teachers leave the class (their accounts, progress and Student IDs stay), its class code stops working and its pending invites are cancelled. The class history stays in the audit log.`
            : removal?.message
        }
        confirmLabel={removal?.kind === 'class' ? 'Archive class' : 'Remove'}
        busy={busy}
        onConfirm={confirmRemoval}
        onCancel={() => setRemoval(null)}
      />
      <ConfirmDialog
        open={confirmToggle}
        title={school.status === 'active' ? 'Deactivate school?' : 'Activate school?'}
        message={
          school.status === 'active'
            ? 'Its principal and teachers lose access until it is activated again, and nobody can join its classes.'
            : 'Its memberships become active again.'
        }
        confirmLabel={school.status === 'active' ? 'Deactivate' : 'Activate'}
        busy={busy}
        onConfirm={toggleStatus}
        onCancel={() => setConfirmToggle(false)}
      />
    </div>
  );
}
