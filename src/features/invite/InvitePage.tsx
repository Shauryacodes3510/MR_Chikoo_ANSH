import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock3, Loader2, LogOut, Mail, School, Users } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { isAndroidApp } from '../../lib/appPlatform';
import {
  acceptInvitation,
  getInvitationPreview,
  type InvitationPreview,
  type MyHierarchy,
} from '../../lib/invitations';
import { invitePlaceName, roleLabel } from './inviteText';
import { clearPendingInviteToken, savePendingInviteToken } from './pendingInvite';
import ParentConsent from './ParentConsent';

interface InvitePageProps {
  token: string;
  /** Leave the invite page into the normal app. */
  onGoToApp: () => void;
  /** Open the app's email/password sign-in (the token is saved first, so the user comes back here). */
  onSignInWithEmail: () => void;
}

const INVALID_TEXT: Record<string, { title: string; body: string }> = {
  not_found: { title: 'This invite link is not valid', body: 'Check that you opened the full link, or ask for a new invite.' },
  revoked: { title: 'This invite was cancelled', body: 'Ask the person who invited you to send a new one.' },
  already_used: { title: 'This invite has already been used', body: 'If you already joined, just open the app. Otherwise ask for a new invite.' },
  expired: { title: 'This invite has expired', body: 'Ask the person who invited you to send a new one.' },
};

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 5.04c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.5 15 1 12 1 7.3 1 3.4 3.7 1.5 7.6l3.9 3C6.3 7.8 8.9 5.04 12 5.04z" />
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-9z" />
      <path fill="#FBBC05" d="M5.4 10.6c-.3-.8-.4-1.7-.4-2.6s.1-1.8.4-2.6L1.5 2.4C.5 4.4 0 6.6 0 9s.5 4.6 1.5 6.6l3.9-3z" />
      <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.1-4.3 1.1-3.1 0-5.7-2.8-6.6-5.6l-3.9 3C3.4 19.3 7.3 23 12 23z" />
    </svg>
  );
}

const primaryBtn =
  'w-full rounded-2xl bg-[#172033] px-6 py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2';
const secondaryBtn =
  'w-full rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2';

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#FFFDF5] text-[#172033]">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 py-8">
        <div className="mb-6 text-center text-lg font-black tracking-tight">Mr Chikoo</div>
        <div className="rounded-3xl border border-amber-100 bg-white p-6 shadow-sm">{children}</div>
      </div>
    </div>
  );
}

export default function InvitePage({ token, onGoToApp, onSignInWithEmail }: InvitePageProps) {
  const { authUserId, isRestoringSession, logout } = useAuth();
  const [inAndroidApp] = useState(isAndroidApp);

  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  const [accepting, setAccepting] = useState(false);
  const [parentConsent, setParentConsent] = useState(false);
  const [acceptError, setAcceptError] = useState<{ code: string; message: string } | null>(null);
  const [accepted, setAccepted] = useState<MyHierarchy | null>(null);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  const loadPreview = useCallback(async () => {
    setPreviewLoading(true);
    setPreviewError(null);
    try {
      setPreview(await getInvitationPreview(token));
    } catch (err: any) {
      setPreviewError(err?.message || 'Could not load this invite.');
    } finally {
      setPreviewLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  // Real Supabase session (not just the cached email), re-checked whenever the auth user changes.
  useEffect(() => {
    if (isRestoringSession) return;
    let active = true;
    (async () => {
      let email: string | null = null;
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          email = data?.session?.user?.email?.toLowerCase() || null;
        } catch (_) {}
      }
      if (!active) return;
      setSessionEmail(email);
      setSessionChecked(true);
      // Back on the invite page while signed in: the pending token has done its job.
      if (email) clearPendingInviteToken();
    })();
    return () => {
      active = false;
    };
  }, [authUserId, isRestoringSession]);

  const handleGoogle = async () => {
    setSignInError(null);
    if (!isSupabaseConfigured || !supabase) {
      setSignInError('Google sign-in is not available right now.');
      return;
    }
    savePendingInviteToken(token);
    try {
      // Same redirect as the app's AuthScreen (the root is an allowed redirect URL); App.tsx sends the
      // user back to /invite/<token> from sessionStorage once the session is restored.
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) setSignInError('Google sign-in did not work. Please try again.');
    } catch (_) {
      setSignInError('Google sign-in did not work. Check your internet and try again.');
    }
  };

  const handleEmailSignIn = () => {
    savePendingInviteToken(token);
    onSignInWithEmail();
  };

  const handleAccept = async () => {
    setAccepting(true);
    setAcceptError(null);
    try {
      const result = await acceptInvitation(token, preview?.role === 'student' ? parentConsent : false);
      clearPendingInviteToken();
      setAccepted(result);
    } catch (err: any) {
      setAcceptError({ code: err?.code || 'unknown_error', message: err?.message || 'Something went wrong. Please try again.' });
    } finally {
      setAccepting(false);
    }
  };

  const handleSwitchAccount = async () => {
    setSwitching(true);
    savePendingInviteToken(token);
    try {
      await logout();
    } finally {
      setAcceptError(null);
      setSessionEmail(null);
      setSwitching(false);
    }
  };

  /* ── Loading / errors ─────────────────────────────────────────────── */

  if (previewLoading) {
    return (
      <Shell>
        <div className="flex flex-col items-center gap-3 py-8 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <p className="text-sm font-semibold">Opening your invite...</p>
        </div>
      </Shell>
    );
  }

  if (previewError || !preview) {
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          <AlertCircle className="h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-xl font-extrabold">Could not open this invite</h1>
          <p className="mt-2 text-sm text-slate-500">{previewError || 'Please try again.'}</p>
          <div className="mt-6 w-full space-y-3">
            <button type="button" className={primaryBtn} onClick={() => void loadPreview()}>Try again</button>
            <button type="button" className={secondaryBtn} onClick={onGoToApp}>Go to Mr Chikoo</button>
          </div>
        </div>
      </Shell>
    );
  }

  const role = roleLabel(preview.role);
  const where = preview.school_name || preview.organization_name || 'Mr Chikoo';
  const classLine = preview.class_name
    ? `${preview.class_name}${preview.grade && !String(preview.class_name).includes(String(preview.grade)) ? ` (Grade ${preview.grade})` : ''}`
    : null;

  /* ── Accepted ─────────────────────────────────────────────────────── */

  if (accepted) {
    const membership =
      accepted.memberships.find((m) => m.role === preview.role && (!preview.school_name || m.school_name === preview.school_name)) ||
      accepted.memberships.find((m) => m.role === preview.role) ||
      null;
    const place = invitePlaceName(membership || preview) || where;
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-500" />
          <h1 className="mt-3 text-2xl font-black">You're in!</h1>
          <p className="mt-2 text-sm text-slate-600">
            You joined <span className="font-bold text-[#172033]">{place}</span> as <span className="font-bold text-[#172033]">{roleLabel(membership?.role || preview.role)}</span>.
          </p>
          {preview.role === 'student' && accepted.student_code && (
            <div className="mt-4 w-full rounded-2xl bg-amber-50 px-4 py-3">
              <div className="text-xs font-bold uppercase tracking-wide text-amber-700">Your Student ID</div>
              <div className="mt-1 text-xl font-black tracking-wider">{accepted.student_code}</div>
            </div>
          )}
          <button type="button" className={`${primaryBtn} mt-6`} onClick={onGoToApp}>Go to Mr Chikoo</button>
        </div>
      </Shell>
    );
  }

  /* ── Invalid invite ───────────────────────────────────────────────── */

  if (!preview.valid) {
    const text = INVALID_TEXT[preview.reason || 'not_found'] || INVALID_TEXT.not_found;
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          {preview.reason === 'expired' ? <Clock3 className="h-10 w-10 text-amber-500" /> : <AlertCircle className="h-10 w-10 text-rose-500" />}
          <h1 className="mt-3 text-xl font-extrabold">{text.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{text.body}</p>
          <button type="button" className={`${primaryBtn} mt-6`} onClick={onGoToApp}>Go to Mr Chikoo</button>
        </div>
      </Shell>
    );
  }

  /* ── Valid invite ─────────────────────────────────────────────────── */

  const header = (
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        {preview.role === 'student' ? <Users className="h-7 w-7" /> : <School className="h-7 w-7" />}
      </div>
      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-amber-700">You're invited</p>
      <h1 className="mt-1 text-xl font-black leading-snug">
        Join {where} as {role}
      </h1>
      {classLine && <p className="mt-1 text-sm font-semibold text-slate-600">Class: {classLine}</p>}
      {preview.school_name && preview.organization_name && preview.organization_name !== preview.school_name && (
        <p className="mt-1 text-xs text-slate-500">{preview.organization_name}</p>
      )}
      {preview.invite_type === 'email' && preview.email_hint && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          <Mail className="h-3.5 w-3.5" /> Sent to {preview.email_hint}
        </p>
      )}
    </div>
  );

  if (isRestoringSession || !sessionChecked) {
    return (
      <Shell>
        {header}
        <div className="mt-6 flex justify-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /></div>
      </Shell>
    );
  }

  if (!sessionEmail) {
    return (
      <Shell>
        {header}
        <p className="mt-6 text-center text-sm text-slate-600">
          {preview.invite_type === 'email'
            ? 'Sign in with the email address this invite was sent to.'
            : 'Sign in or create your Mr Chikoo account to accept.'}
        </p>
        <div className="mt-4 space-y-3">
          {!inAndroidApp && (
            <button type="button" className={secondaryBtn} onClick={() => void handleGoogle()}>
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
          )}
          <button type="button" className={inAndroidApp ? primaryBtn : 'w-full py-2 text-sm font-bold text-slate-500 underline-offset-2 hover:underline'} onClick={handleEmailSignIn}>
            Sign in with email
          </button>
        </div>
        {signInError && <p className="mt-3 text-center text-sm font-semibold text-rose-600">{signInError}</p>}
      </Shell>
    );
  }

  return (
    <Shell>
      {header}
      <p className="mt-6 text-center text-xs text-slate-500">
        Signed in as <span className="font-bold text-slate-700">{sessionEmail}</span>
      </p>

      {acceptError && acceptError.code === 'email_mismatch' ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">
            This invite was sent to {preview.email_hint || 'a different email'}. Sign in with that account.
          </p>
          <button type="button" className={`${secondaryBtn} mt-3`} onClick={() => void handleSwitchAccount()} disabled={switching}>
            {switching ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            <span>Switch account</span>
          </button>
        </div>
      ) : (
        <>
          {acceptError && (
            <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-center text-sm font-semibold text-rose-700">{acceptError.message}</p>
          )}
          {preview.role === 'student' && (
            <ParentConsent checked={parentConsent} onChange={setParentConsent} className="mt-4" />
          )}
          <button
            type="button"
            className={`${primaryBtn} mt-4`}
            onClick={() => void handleAccept()}
            disabled={accepting || (preview.role === 'student' && !parentConsent)}
          >
            {accepting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{accepting ? 'Joining...' : 'Accept invite'}</span>
          </button>
          <button
            type="button"
            className="mt-2 w-full py-2 text-xs font-bold text-slate-500 hover:underline"
            onClick={() => void handleSwitchAccount()}
            disabled={switching}
          >
            Not you? Switch account
          </button>
        </>
      )}
    </Shell>
  );
}
