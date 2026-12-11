import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, ChevronRight, Edit3, GraduationCap, Mail, Plus, Power, PowerOff, RefreshCw, School as SchoolIcon, Send, Users } from 'lucide-react';
import { getScopeOverview, listOrganizations, Organization, OrgSummary, ScopeOverview, setOrganizationStatus } from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { ExplorerContext } from './context';
import { OrgFormModal } from './FormModals';
import { describeError, ORG_TYPE_LABELS } from './hierarchyModel';
import { InviteModal } from './InviteModal';
import { PendingInvites } from './PendingInvites';
import { ConfirmDialog, Empty, Loading, Panel, primaryBtn, SearchBox, secondaryBtn, StatCard, StatusBadge } from './ui';

export function OrganizationsView({ ctx }: { ctx: ExplorerContext }) {
  const { notify, caps } = ctx;
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [overview, setOverview] = useState<ScopeOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Organization | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteOrg, setInviteOrg] = useState<OrgSummary | null>(null);
  const [toToggle, setToToggle] = useState<OrgSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, ov] = await Promise.all([listOrganizations(), getScopeOverview({ level: 'all' })]);
      setOrgs(list);
      setOverview(ov);
    } catch (err) {
      notify(describeError(err, 'Could not load organizations.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const filtered = useMemo(() => {
    const needle = q.toLowerCase();
    return orgs.filter(
      (o) =>
        (statusFilter === 'all' || o.status === statusFilter) &&
        (!needle || [o.name, o.state, o.district, o.contact_name, o.contact_email].some((v) => (v || '').toLowerCase().includes(needle))),
    );
  }, [orgs, q, statusFilter]);

  const toggleStatus = async () => {
    if (!toToggle) return;
    setBusy(true);
    try {
      const next = toToggle.status === 'active' ? 'inactive' : 'active';
      await setOrganizationStatus(toToggle.id, next);
      soundManager.play('complete');
      notify(`${toToggle.name} is now ${next}.`, 'success');
      setOrgs((list) => list.map((o) => (o.id === toToggle.id ? { ...o, status: next } : o)));
      setToToggle(null);
    } catch (err) {
      notify(describeError(err, 'Could not change the status.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const openOrg = (o: OrgSummary) => {
    soundManager.play('click');
    ctx.open({ level: 'org', id: o.id }, o.name);
  };

  const inviteTarget = inviteOrg
    ? { scopeLabel: inviteOrg.name, organizationId: inviteOrg.id }
    : { scopeLabel: 'Organization admin', orgChoices: orgs.filter((o) => o.status === 'active').map((o) => ({ id: o.id, name: o.name })) };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-100 shrink-0">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-display font-black text-slate-900">Organizations</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">Organizations, their schools, classes, teachers and students.</p>
          </div>
        </div>
        {caps.manageOrgs && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => {
                setInviteOrg(null);
                setInviteOpen(true);
              }}
            >
              <Send size={13} /> Invite org admin
            </button>
            <button
              type="button"
              className={primaryBtn}
              onClick={() => {
                soundManager.play('click');
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus size={15} strokeWidth={3} /> New organization
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        <StatCard label="Organizations" value={overview?.organizations} icon={<Building2 size={18} />} />
        <StatCard label="Schools" value={overview?.schools} icon={<SchoolIcon size={18} />} tone="violet" />
        <StatCard label="Teachers" value={overview?.teachers} icon={<Users size={18} />} tone="teal" />
        <StatCard label="Students" value={overview?.students} icon={<GraduationCap size={18} />} tone="amber" />
        <StatCard label="Pending invites" value={overview?.pendingInvites} icon={<Mail size={18} />} tone="rose" />
      </div>

      <Panel
        title="All organizations"
        count={orgs.length}
        actions={
          <>
            <SearchBox value={q} onChange={setQ} placeholder="Search name, state, district..." />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-3 py-2 bg-white border border-slate-200/80 rounded-2xl text-xs font-bold text-slate-700"
              aria-label="Filter by status"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button type="button" onClick={load} className={secondaryBtn} aria-label="Refresh">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </>
        }
      >
        {loading && orgs.length === 0 ? (
          <Loading text="Loading organizations..." />
        ) : filtered.length === 0 ? (
          <Empty
            icon={<Building2 size={22} />}
            title={orgs.length ? 'No matching organizations' : 'No organizations yet'}
            text={orgs.length ? 'Try a different search or filter.' : 'Create the first organization to start adding schools.'}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((o) => (
              <li key={o.id} className="px-4 sm:px-5 py-3 hover:bg-slate-50/60 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  <button type="button" onClick={() => openOrg(o)} className="flex items-center gap-3 min-w-0 flex-1 text-left group">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-black shrink-0">
                      {o.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 truncate">{o.name}</span>
                        <StatusBadge status={o.status} />
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {ORG_TYPE_LABELS[o.org_type] || o.org_type}
                        {[o.district, o.state].filter(Boolean).length > 0 && ` · ${[o.district, o.state].filter(Boolean).join(', ')}`}
                        {o.seat_limit !== null && ` · ${o.counts.students}/${o.seat_limit} seats`}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-500 shrink-0 lg:hidden" />
                  </button>
                  <div className="grid grid-cols-3 gap-2 text-center lg:w-72 shrink-0">
                    {[
                      ['Schools', o.counts.schools],
                      ['Teachers', o.counts.teachers],
                      ['Students', o.counts.students],
                    ].map(([label, value]) => (
                      <div key={label as string} className="bg-slate-50 rounded-xl py-1.5 border border-slate-100">
                        <div className="text-sm font-black text-slate-900">{value}</div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
                      </div>
                    ))}
                  </div>
                  {caps.manageOrgs && (
                    <div className="flex items-center gap-1.5 justify-end shrink-0">
                      <button
                        type="button"
                        className={secondaryBtn}
                        title="Invite org admin"
                        onClick={() => {
                          setInviteOrg(o);
                          setInviteOpen(true);
                        }}
                      >
                        <Send size={13} /> <span className="sm:hidden xl:inline">Invite</span>
                      </button>
                      <button
                        type="button"
                        className={secondaryBtn}
                        title="Edit"
                        onClick={() => {
                          setEditing(o);
                          setFormOpen(true);
                        }}
                      >
                        <Edit3 size={13} /> <span className="sm:hidden xl:inline">Edit</span>
                      </button>
                      <button type="button" className={secondaryBtn} title={o.status === 'active' ? 'Deactivate' : 'Activate'} onClick={() => setToToggle(o)}>
                        {o.status === 'active' ? <PowerOff size={13} className="text-rose-600" /> : <Power size={13} className="text-emerald-600" />}
                      </button>
                      <button type="button" className={`${secondaryBtn} hidden lg:inline-flex`} onClick={() => openOrg(o)} aria-label={`Open ${o.name}`}>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <PendingInvites scope={{ level: 'all' }} refreshKey={refreshKey} notify={notify} onChanged={() => setRefreshKey((k) => k + 1)} />

      <OrgFormModal
        open={formOpen}
        org={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          notify(editing ? 'Organization saved.' : `${saved.name} created.`, 'success');
          setRefreshKey((k) => k + 1);
        }}
      />
      <InviteModal
        open={inviteOpen}
        roles={['org_admin']}
        target={inviteTarget}
        notify={notify}
        onClose={() => setInviteOpen(false)}
        onCreated={() => setRefreshKey((k) => k + 1)}
      />
      <ConfirmDialog
        open={!!toToggle}
        title={toToggle?.status === 'active' ? 'Deactivate organization?' : 'Activate organization?'}
        message={
          toToggle?.status === 'active' ? (
            <>
              Admins, principals and teachers of <strong>{toToggle?.name}</strong> lose access to its data until it is
              activated again. Students keep using the app, but nobody can join its classes.
            </>
          ) : (
            <>
              <strong>{toToggle?.name}</strong> and its memberships become active again.
            </>
          )
        }
        confirmLabel={toToggle?.status === 'active' ? 'Deactivate' : 'Activate'}
        busy={busy}
        onConfirm={toggleStatus}
        onCancel={() => setToToggle(null)}
      />
    </div>
  );
}
