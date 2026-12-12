import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, ChevronRight, Edit3, GraduationCap, Layers, Mail, Plus, Power, PowerOff, RefreshCw, School as SchoolIcon, Send, Users } from 'lucide-react';
import {
  getOrganization,
  getScopeOverview,
  listOrgAdmins,
  listSchools,
  MemberRow,
  Organization,
  removeMembership,
  ScopeOverview,
  SchoolSummary,
  setOrganizationStatus,
  displayName,
} from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { ExplorerContext } from './context';
import { OrgFormModal, SchoolFormModal } from './FormModals';
import { describeError, formatDate, ORG_TYPE_LABELS } from './hierarchyModel';
import { InviteModal } from './InviteModal';
import { MemberList } from './PeopleTables';
import { PendingInvites } from './PendingInvites';
import { ConfirmDialog, Empty, Loading, Panel, Pill, primaryBtn, SearchBox, secondaryBtn, StatCard, StatusBadge } from './ui';

const ADMIN_STATUS: Record<SchoolSummary['adminStatus'], { label: string; tone: 'emerald' | 'amber' | 'slate' }> = {
  joined: { label: 'Principal joined', tone: 'emerald' },
  invited: { label: 'Principal invited', tone: 'amber' },
  none: { label: 'No principal', tone: 'slate' },
};

export function OrgView({ id, ctx }: { id: string; ctx: ExplorerContext }) {
  const { notify, caps } = ctx;
  const [org, setOrg] = useState<Organization | null>(null);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [admins, setAdmins] = useState<MemberRow[]>([]);
  const [overview, setOverview] = useState<ScopeOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toRemove, setToRemove] = useState<MemberRow | null>(null);
  const [confirmToggle, setConfirmToggle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, s, a, ov] = await Promise.all([getOrganization(id), listSchools(id), listOrgAdmins(id), getScopeOverview({ level: 'org', id })]);
      setOrg(o);
      setSchools(s);
      setAdmins(a);
      setOverview(ov);
      if (o) ctx.setName({ level: 'org', id }, o.name);
    } catch (err) {
      notify(describeError(err, 'Could not load the organization.'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const filtered = useMemo(() => {
    const n = q.toLowerCase();
    return schools.filter((s) => !n || [s.name, s.school_code, s.city, s.district, s.email].some((v) => (v || '').toLowerCase().includes(n)));
  }, [schools, q]);

  const removeAdmin = async () => {
    if (!toRemove) return;
    setBusy(true);
    try {
      await removeMembership(toRemove.membershipId);
      notify(`${displayName(toRemove.profile)} is no longer an org admin.`, 'success');
      setToRemove(null);
      refresh();
    } catch (err) {
      notify(describeError(err, 'Could not remove the admin.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async () => {
    if (!org) return;
    setBusy(true);
    try {
      const next = org.status === 'active' ? 'inactive' : 'active';
      setOrg(await setOrganizationStatus(org.id, next));
      notify(`${org.name} is now ${next}.`, 'success');
      setConfirmToggle(false);
    } catch (err) {
      notify(describeError(err, 'Could not change the status.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !org) return <Loading text="Loading organization..." />;
  if (!org) return <Empty icon={<Building2 size={22} />} title="Organization not found" text="It may have been removed, or you no longer have access." />;

  const place = [org.district, org.state].filter(Boolean).join(', ');

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-black text-lg shrink-0">
              {org.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-display font-black text-slate-900 break-words">{org.name}</h2>
                <StatusBadge status={org.status} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                {place && ` · ${place}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {caps.manageOrgs && (
              <>
                <button type="button" className={secondaryBtn} onClick={() => setEditOpen(true)}>
                  <Edit3 size={13} /> Edit
                </button>
                <button type="button" className={secondaryBtn} onClick={() => setConfirmToggle(true)}>
                  {org.status === 'active' ? <PowerOff size={13} className="text-rose-600" /> : <Power size={13} className="text-emerald-600" />}
                  {org.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
                <button type="button" className={primaryBtn} onClick={() => setInviteOpen(true)}>
                  <Send size={13} /> Invite org admin
                </button>
              </>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          {[
            ['Contact', [org.contact_name, org.contact_phone].filter(Boolean).join(' · ') || '—'],
            ['Contact email', org.contact_email || '—'],
            ['Contract', org.contract_start || org.contract_end ? `${formatDate(org.contract_start)} → ${formatDate(org.contract_end)}` : '—'],
            ['Seats', org.seat_limit === null ? 'No limit' : `${overview?.students ?? '…'} used of ${org.seat_limit}`],
          ].map(([k, v]) => (
            <div key={k} className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 min-w-0">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</dt>
              <dd className="font-bold text-slate-800 truncate">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <StatCard label="Schools" value={overview?.schools} icon={<SchoolIcon size={18} />} tone="violet" />
        <StatCard label="Teachers" value={overview?.teachers} icon={<Users size={18} />} tone="teal" />
        <StatCard label="Students" value={overview?.students} icon={<GraduationCap size={18} />} tone="amber" />
        <StatCard label="Pending invites" value={overview?.pendingInvites} icon={<Mail size={18} />} tone="rose" />
      </div>

      <Panel
        title="Schools"
        count={schools.length}
        actions={
          <>
            <SearchBox value={q} onChange={setQ} placeholder="Search school, code, city..." />
            <button type="button" onClick={load} className={secondaryBtn} aria-label="Refresh">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
            {caps.createSchools && (
              <button type="button" className={primaryBtn} onClick={() => setSchoolOpen(true)}>
                <Plus size={14} strokeWidth={3} /> New school
              </button>
            )}
          </>
        }
      >
        {filtered.length === 0 ? (
          <Empty icon={<SchoolIcon size={22} />} title={schools.length ? 'No matching schools' : 'No schools yet'} text={schools.length ? undefined : 'Add the first school of this organization.'} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((s) => {
              const st = ADMIN_STATUS[s.adminStatus];
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.play('click');
                      ctx.open({ level: 'school', id: s.id }, s.name);
                    }}
                    className="w-full text-left px-4 sm:px-5 py-3 hover:bg-slate-50/60 transition-colors flex flex-col lg:flex-row lg:items-center gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center font-black shrink-0">
                        {s.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 truncate">{s.name}</span>
                          {s.status !== 'active' && <StatusBadge status={s.status} />}
                          <Pill tone={st.tone}>{st.label}</Pill>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          <span className="font-mono">{s.school_code}</span>
                          {[s.city, s.district].filter(Boolean).length > 0 && ` · ${[s.city, s.district].filter(Boolean).join(', ')}`}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center lg:w-64 shrink-0">
                      {[
                        ['Classes', s.counts.classes, <Layers key="l" size={10} />],
                        ['Teachers', s.counts.teachers, <Users key="u" size={10} />],
                        ['Students', s.counts.students, <GraduationCap key="g" size={10} />],
                      ].map(([label, value]) => (
                        <div key={label as string} className="bg-slate-50 rounded-xl py-1.5 border border-slate-100">
                          <div className="text-sm font-black text-slate-900">{value as number}</div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{label as string}</div>
                        </div>
                      ))}
                    </div>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-500 shrink-0 hidden lg:block" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5 items-start">
        <Panel title="Org admins" count={admins.length}>
          <MemberList rows={admins} emptyText="No org admin has joined yet. Invite one by email." onRemove={caps.manageOrgs ? setToRemove : undefined} />
        </Panel>
        <PendingInvites scope={{ level: 'org', id }} refreshKey={refreshKey} notify={notify} onChanged={refresh} onInvite={caps.manageOrgs ? () => setInviteOpen(true) : undefined} />
      </div>

      <OrgFormModal
        open={editOpen}
        org={org}
        onClose={() => setEditOpen(false)}
        onSaved={(saved) => {
          setEditOpen(false);
          setOrg(saved);
          ctx.setName({ level: 'org', id }, saved.name);
          notify('Organization saved.', 'success');
        }}
      />
      <SchoolFormModal
        open={schoolOpen}
        organizationId={id}
        school={null}
        onClose={() => setSchoolOpen(false)}
        onSaved={(s) => {
          setSchoolOpen(false);
          notify(`${s.name} created. Invite its principal next.`, 'success');
          refresh();
        }}
      />
      <InviteModal open={inviteOpen} roles={['org_admin']} target={{ scopeLabel: org.name, organizationId: id }} notify={notify} onClose={() => setInviteOpen(false)} onCreated={refresh} />
      <ConfirmDialog
        open={!!toRemove}
        title="Remove org admin?"
        message={
          <>
            <strong>{displayName(toRemove?.profile)}</strong> will lose access to {org.name}. Their account stays.
          </>
        }
        busy={busy}
        onConfirm={removeAdmin}
        onCancel={() => setToRemove(null)}
      />
      <ConfirmDialog
        open={confirmToggle}
        title={org.status === 'active' ? 'Deactivate organization?' : 'Activate organization?'}
        message={
          org.status === 'active'
            ? 'Its admins, principals and teachers lose access until it is activated again, and nobody can join its classes.'
            : 'Its memberships become active again.'
        }
        confirmLabel={org.status === 'active' ? 'Deactivate' : 'Activate'}
        busy={busy}
        onConfirm={toggleStatus}
        onCancel={() => setConfirmToggle(false)}
      />
    </div>
  );
}
