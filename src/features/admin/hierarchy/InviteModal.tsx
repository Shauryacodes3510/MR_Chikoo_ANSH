import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Link2, Mail, Send, UserPlus } from 'lucide-react';
import { createInvitation, CreatedInvitation } from '../../../lib/invitations';
import { soundManager } from '../../../lib/sounds';
import { describeError, formatDate, inviteNeedsEmail, MemberRole, ROLE_LABELS } from './hierarchyModel';
import { CopyButton, Field, FormError, inputClass, Modal, ModalActions, Notify, primaryBtn } from './ui';

export interface InviteTarget {
  /** Shown in the modal subtitle, e.g. the school name. */
  scopeLabel: string;
  organizationId?: string;
  schoolId?: string;
  classId?: string;
  /** For the top level (all organizations): pick which org to invite into. */
  orgChoices?: { id: string; name: string }[];
  /** Shown as a hint for student invites. */
  classJoinCode?: string | null;
}

export function InviteModal({
  open,
  roles,
  target,
  onClose,
  onCreated,
  notify,
}: {
  open: boolean;
  roles: MemberRole[];
  target: InviteTarget;
  onClose: () => void;
  onCreated: () => void;
  notify: Notify;
}) {
  const [role, setRole] = useState<MemberRole>(roles[0] || 'teacher');
  const [mode, setMode] = useState<'email' | 'link'>('email');
  const [email, setEmail] = useState('');
  const [maxUses, setMaxUses] = useState('50');
  const [days, setDays] = useState('');
  const [note, setNote] = useState('');
  const [orgId, setOrgId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<CreatedInvitation | null>(null);

  useEffect(() => {
    if (!open) return;
    const first = roles[0] || 'teacher';
    setRole(first);
    setMode(first === 'student' ? 'link' : 'email');
    setEmail('');
    setMaxUses(first === 'student' ? '100' : '50');
    setDays('');
    setNote('');
    setOrgId(target.organizationId || target.orgChoices?.[0]?.id || '');
    setError(null);
    setResult(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const emailOnly = inviteNeedsEmail(role);
  const effectiveMode = emailOnly ? 'email' : mode;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const organizationId = target.orgChoices ? orgId : target.organizationId;
    if (role === 'org_admin' && !organizationId) return setError('Pick an organization first.');
    if (effectiveMode === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      return setError('Enter the email address of the person you are inviting.');
    }
    const uses = Number(maxUses);
    if (effectiveMode === 'link' && (!Number.isInteger(uses) || uses < 1 || uses > 5000)) {
      return setError('Max uses must be between 1 and 5000.');
    }
    const exp = days.trim() ? Number(days) : undefined;
    if (exp !== undefined && (!Number.isInteger(exp) || exp < 1 || exp > 90)) return setError('Expiry must be 1 to 90 days.');

    setSaving(true);
    try {
      const created = await createInvitation({
        role,
        organizationId: role === 'org_admin' ? organizationId : undefined,
        schoolId: target.classId ? undefined : target.schoolId,
        classId: target.classId,
        email: effectiveMode === 'email' ? email.trim() : undefined,
        maxUses: effectiveMode === 'link' ? uses : undefined,
        expiresInDays: exp,
        note: note.trim() || undefined,
      });
      soundManager.play('complete');
      setResult(created);
      onCreated();
    } catch (err) {
      setError(describeError(err, 'Could not create the invite.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Invite" subtitle={target.scopeLabel} icon={<UserPlus size={20} />}>
      {result ? (
        <div className="p-5 sm:p-6 space-y-4">
          <div
            className={`p-3 rounded-2xl border text-xs font-bold flex items-start gap-2 ${
              result.emailSent ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {result.emailSent ? <Mail size={15} className="shrink-0 mt-0.5" /> : <Link2 size={15} className="shrink-0 mt-0.5" />}
            <span>{result.emailSent ? 'Email sent.' : 'Email not sent, share this link.'}</span>
          </div>
          <Field label="Invite link" hint={`Expires ${formatDate(result.expiresAt)}`}>
            <div className="flex flex-col sm:flex-row gap-2">
              <input readOnly value={result.link} onFocus={(e) => e.currentTarget.select()} className={`${inputClass} font-mono text-[11px]`} />
              <CopyButton text={result.link} notify={notify} className="shrink-0" />
            </div>
          </Field>
          <p className="text-[11px] text-slate-500">This link is shown only once. Copy it now if you need to share it.</p>
          <div className="flex justify-end">
            <button type="button" className={primaryBtn} onClick={onClose}>
              <CheckCircle2 size={14} /> Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="p-5 sm:p-6 space-y-4">
          <FormError message={error} />

          {roles.length > 1 && (
            <Field label="Invite as">
              <div className="flex flex-wrap gap-2">
                {roles.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setMode(r === 'student' ? 'link' : 'email');
                      setMaxUses(r === 'student' ? '100' : '50');
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all min-h-[36px] ${
                      role === r ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>
            </Field>
          )}
          {roles.length === 1 && (
            <p className="text-xs text-slate-600 font-medium">
              Inviting a <strong className="text-slate-900">{ROLE_LABELS[role]}</strong>.
            </p>
          )}

          {target.orgChoices && role === 'org_admin' && (
            <Field label="Organization" required>
              <select className={inputClass} value={orgId} onChange={(e) => setOrgId(e.target.value)}>
                {target.orgChoices.length === 0 && <option value="">Create an organization first</option>}
                {target.orgChoices.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </Field>
          )}

          {!emailOnly && (
            <Field label="How">
              <div className="grid grid-cols-2 gap-2">
                {(['email', 'link'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 min-h-[36px] ${
                      mode === m ? 'bg-indigo-50 text-indigo-700 border-indigo-300' : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {m === 'email' ? <Mail size={13} /> : <Link2 size={13} />}
                    {m === 'email' ? 'One person (email)' : 'Shareable link'}
                  </button>
                ))}
              </div>
            </Field>
          )}

          {effectiveMode === 'email' ? (
            <Field label="Email" required hint="They must sign in with this email">
              <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" />
            </Field>
          ) : (
            <Field label="Max uses" hint="How many people can join with this link">
              <input inputMode="numeric" className={inputClass} value={maxUses} onChange={(e) => setMaxUses(e.target.value.replace(/[^\d]/g, ''))} />
            </Field>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Expires in (days)" hint={effectiveMode === 'email' ? 'Default 7' : 'Default 30'}>
              <input inputMode="numeric" className={inputClass} value={days} onChange={(e) => setDays(e.target.value.replace(/[^\d]/g, ''))} placeholder={effectiveMode === 'email' ? '7' : '30'} />
            </Field>
            <Field label="Note (optional)">
              <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
            </Field>
          </div>

          {role === 'student' && target.classJoinCode && (
            <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 font-medium">
              Easier for most classes: students can type the class code{' '}
              <strong className="font-mono text-indigo-700">{target.classJoinCode}</strong> on their profile.
            </div>
          )}

          <ModalActions onCancel={onClose} submitting={saving} submitLabel="Create invite" submitIcon={<Send size={14} />} />
        </form>
      )}
    </Modal>
  );
}
