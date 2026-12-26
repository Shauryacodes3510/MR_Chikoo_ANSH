import { useState, type FormEvent } from 'react';
import { Phone, UserRound } from 'lucide-react';
import { useApp } from '../state';
import { errorText } from '../backend/types';
import { Button, ErrorLine, Field, Page } from '../ui';

/** Name and mobile number, so an admin can contact the volunteer. */
export function DetailsForm({ button, onDone }: { button: string; onDone?: () => void }) {
  const { backend, data, refresh, toast } = useApp();
  const me = data!.me;
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await backend.rpc('volunteer_save_details', { p_name: name, p_phone: phone });
      await refresh();
      toast('Details saved');
      onDone?.();
    } catch (err) { setError(err); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
      <Field icon={UserRound} label="Full name" name="name" autoComplete="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <Field icon={Phone} label="WhatsApp / mobile number" type="tel" inputMode="tel" name="phone" autoComplete="tel" required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
      <p className="text-[15px] font-medium text-soft">Email: <span className="break-all text-ink">{me.email}</span></p>
      <p className="text-[15px] font-medium text-soft">Only the campaign admins can see your number and email. They use them to contact you about the campaign.</p>
      {error ? <ErrorLine>{errorText(error)}</ErrorLine> : null}
      <Button type="submit" busy={busy}>{button}</Button>
    </form>
  );
}

/** The first screen of a volunteer whose number we do not have yet. */
export default function Details() {
  const { backend } = useApp();
  return (
    <Page className="justify-center">
      <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">Your details</h1>
      <p className="mt-2 text-[17px] font-medium text-soft">Please check your name and add your number before you start.</p>
      <DetailsForm button="Save and start" />
      <Button kind="text" className="mt-1 text-[16px]" onClick={() => backend.auth.signOut()}>Sign out</Button>
    </Page>
  );
}
