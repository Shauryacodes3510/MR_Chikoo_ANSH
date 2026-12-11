import { useCallback, useEffect, useState } from 'react';
import { Link2, Mail, RefreshCw, Send, XCircle } from 'lucide-react';
import { HierarchyScope, InvitationRow, listPendingInvitations } from '../../../lib/hierarchyService';
import { revokeInvitation } from '../../../lib/invitations';
import { soundManager } from '../../../lib/sounds';
import { describeError, formatDate, isExpired, ROLE_LABELS } from './hierarchyModel';
import { ConfirmDialog, dangerBtn, Empty, Loading, Notify, Panel, Pill, secondaryBtn } from './ui';

function whereLabel(inv: InvitationRow, scope: HierarchyScope): string {
  const parts: string[] = [];
  if (scope.level === 'all' && inv.organizationName) parts.push(inv.organizationName);
  if ((scope.level === 'all' || scope.level === 'org') && inv.schoolName) parts.push(inv.schoolName);
  if (scope.level !== 'class' && inv.className) parts.push(inv.className);
  return parts.join(' › ');
}

export function PendingInvites({
  scope,
  refreshKey,
  notify,
  onChanged,
  onInvite,
}: {
  scope: HierarchyScope;
  refreshKey: number;
  notify: Notify;
  onChanged?: () => void;
  onInvite?: () => void;
}) {
  const [rows, setRows] = useState<InvitationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [toRevoke, setToRevoke] = useState<InvitationRow | null>(null);
  const [busy, setBusy] = useState(false);

  const scopeKey = scope.level === 'all' ? 'all' : `${scope.level}:${scope.id}`;
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await listPendingInvitations(scope));
    } catch (err) {
      notify(describeError(err, 'Could not load invites.'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const revoke = async () => {
    if (!toRevoke) return;
    setBusy(true);
    try {
      await revokeInvitation(toRevoke.id);
      soundManager.play('complete');
      notify('Invite revoked.', 'success');
      setRows((r) => r.filter((x) => x.id !== toRevoke.id));
      setToRevoke(null);
      onChanged?.();
    } catch (err) {
      notify(describeError(err, 'Could not revoke the invite.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Pending invites"
      count={rows.length}
      actions={
        <>
          <button type="button" onClick={load} className={secondaryBtn} aria-label="Refresh invites">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
          {onInvite && (
            <button type="button" onClick={onInvite} className={secondaryBtn}>
              <Send size={13} /> Invite
            </button>
          )}
        </>
      }
    >
      {loading && rows.length === 0 ? (
        <Loading text="Loading invites..." />
      ) : rows.length === 0 ? (
        <Empty icon={<Mail size={22} />} title="No pending invites" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((inv) => {
            const expired = isExpired(inv.expires_at);
            const where = whereLabel(inv, scope);
            return (
              <li key={inv.id} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                    {inv.invite_type === 'email' ? <Mail size={15} /> : <Link2 size={15} />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {inv.invite_type === 'email' ? inv.email : `Shareable link (${inv.use_count}/${inv.max_uses} used)`}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <Pill tone="indigo">{ROLE_LABELS[inv.role]}</Pill>
                      {expired ? <Pill tone="rose">Expired</Pill> : <Pill>Expires {formatDate(inv.expires_at)}</Pill>}
                      {where && <span className="text-[10px] text-slate-500 truncate">{where}</span>}
                    </div>
                    {inv.note && <div className="text-[10px] text-slate-400 mt-0.5 truncate">{inv.note}</div>}
                  </div>
                </div>
                <button type="button" onClick={() => setToRevoke(inv)} className={`${dangerBtn} self-end sm:self-auto`}>
                  <XCircle size={13} /> Revoke
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!toRevoke}
        title="Revoke invite?"
        message={
          <>
            The {toRevoke ? ROLE_LABELS[toRevoke.role].toLowerCase() : ''} invite{' '}
            {toRevoke?.email ? <strong>{toRevoke.email}</strong> : 'link'} will stop working. Anyone who already joined stays.
          </>
        }
        confirmLabel="Revoke"
        busy={busy}
        onConfirm={revoke}
        onCancel={() => setToRevoke(null)}
      />
    </Panel>
  );
}
