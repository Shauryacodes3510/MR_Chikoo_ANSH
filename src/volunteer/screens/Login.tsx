import { useState, type FormEvent } from 'react';
import { CircleCheck, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { errorText, AppError, type Backend } from '../backend/types';
import { Art, Button, ErrorLine, Field, Page, Sparkles } from '../ui';

export function Login({ backend, notice }: { backend: Backend; notice: string | null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [going, setGoing] = useState(false);
  // Google sends people back with ?error= or #error= when it did not work.
  const [error, setError] = useState<unknown>(() => (/[?#&]error=/.test(window.location.search + window.location.hash) ? new AppError('google_failed') : null));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      if (forgot) { await backend.auth.sendReset(email); setSent(true); } else await backend.auth.signIn(email, password);
    } catch (err) { setError(err); }
    setBusy(false);
  };
  const google = async () => {
    setGoing(true); setError(null);
    try { if ((await backend.auth.google()) === false) setGoing(false); } catch (err) { setError(err); setGoing(false); }
  };
  const flip = () => { setForgot(!forgot); setSent(false); setError(null); };

  return (
    <Page className="justify-center">
      <Brand />
      <h2 className="mt-8 text-[22px] font-extrabold">{forgot ? 'Reset your password' : 'Welcome back'}</h2>
      {forgot && sent ? (
        <p role="status" className="mt-4 flex gap-3 rounded-[18px] bg-lav p-4 font-medium"><CircleCheck className="size-6 shrink-0 text-brand" />If {email.trim()} belongs to a volunteer, a reset link is on its way. Please check your inbox.</p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
          {forgot && <p className="-mt-2 font-medium text-soft">We will email you a link to choose a new password.</p>}
          <Field icon={Mail} label="Email" type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {!forgot && (
            <div className="relative">
              <Field icon={LockKeyhole} label="Password" type={show ? 'text' : 'password'} name="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="pr-14" />
              <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute inset-y-0 right-1 grid w-12 place-items-center text-soft">{show ? <EyeOff /> : <Eye />}</button>
            </div>
          )}
          {error || notice ? <ErrorLine>{error ? errorText(error) : notice}</ErrorLine> : null}
          <Button type="submit" busy={busy}>{forgot ? 'Send reset link' : 'Sign in'}</Button>
          {!forgot && <>
            <p className="flex items-center gap-3 text-[15px] font-medium text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>
            <Button kind="outline" busy={going} onClick={google}><GoogleLogo />Continue with Google</Button>
          </>}
        </form>
      )}
      <Button kind="text" className="mt-1 text-[16px]" onClick={flip}>{forgot ? 'Back to sign in' : 'Forgot password?'}</Button>
      {import.meta.env.VITE_VOLUNTEER_MODE === 'demo' && backend.demo ? (
        <div className="mt-3 rounded-[18px] border border-dashed border-[#b9a6d4] p-4 text-center">
          <p className="text-[14px] font-semibold text-soft">Demo: sample data, no real payments</p>
          <div className="mt-2 flex flex-col gap-2">{backend.demo.accounts.map((a) => <Button key={a.email} kind="outline" className="min-h-11 text-[16px]" onClick={() => backend.auth.signIn(a.email, '')}>{a.label}</Button>)}</div>
        </div>
      ) : <p className="mt-2 text-center text-[14.5px] font-medium text-soft">New here? Continue with Google to become a volunteer. You can also use your Mr Chikoo login.</p>}
    </Page>
  );
}

export function NewPassword({ backend, onDone }: { backend: Backend; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { setError(new AppError('weak_password')); return; }
    setBusy(true);
    try { await backend.auth.setPassword(password); onDone(); } catch (err) { setError(err); setBusy(false); }
  };
  return (
    <Page className="justify-center">
      <Brand />
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <h2 className="text-[22px] font-extrabold">Choose a new password</h2>
        <Field icon={LockKeyhole} label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} />
        {error ? <ErrorLine>{errorText(error)}</ErrorLine> : null}
        <Button type="submit" busy={busy}>Save password</Button>
        <Button kind="text" className="text-[16px]" onClick={onDone}>Cancel</Button>
      </form>
    </Page>
  );
}

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" className="size-6" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const Brand = () => (
  <div className="text-center">
    <div className="relative mx-auto w-[168px]">
      <div aria-hidden className="absolute top-0 left-[21%] size-[58%] aspect-square h-auto rounded-full bg-peach-deep" />
      <Art name="education" className="relative w-full pt-8" />
      <Sparkles at={[[-2, 12, 18], [98, 28, 15, 'purple']]} />
    </div>
    <p className="mt-4 text-[17px] font-medium text-soft">Mr Chikoo Volunteers</p>
    <h1 className="font-serif text-[36px] leading-tight font-bold tracking-tight">Educate <em className="font-bold text-brand-dark">100 Girls</em></h1>
  </div>
);
