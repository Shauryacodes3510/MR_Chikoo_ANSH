import { useRef, useState } from 'react';
import { Check, LoaderCircle, Siren, TriangleAlert } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import { errorText } from '../backend/types';
import { useApp } from '../state';
import { Button, Page, Sheet, cx } from '../ui';
import { timeOf } from '../lib/format';
import { BLOCKED } from './ShiftCard';
import { EmergencyCalls, useContacts } from './Contacts';
import { ago } from './geo';
import { useSafety, useServerNow } from './state';
import { sosOpen, type Sos } from './types';

const STEPS = [['sent', 'Sent to server'], ['acknowledged', 'Acknowledged'], ['in_progress', 'Assistance in progress'], ['resolved', 'Resolved']] as const;

/** Says only what the server has confirmed. */
function say(a: Sos): [title: string, text: string] {
  const admin = a.admin ?? 'An admin';
  return {
    sent: ['Sent to server', 'No admin has answered yet. If you are in danger, call now.'],
    acknowledged: ['Acknowledged', `${admin} has seen your alert. Keep your phone on.`],
    in_progress: ['Assistance in progress', `${admin} is working on it. Keep your phone on.`],
    resolved: ['Resolved', `${admin} closed this alert. If you still need help, send a new one.`],
    cancelled: ['Cancelled', 'The admins can see that you cancelled this alert.'],
  }[a.status] as [string, string];
}

export default function SosStatus() {
  const { sos, retrySos, cancelSos, closeSos, permission, allowLocation, sendSosLocation, skew } = useSafety();
  const { toast } = useApp();
  const contacts = useContacts();
  const navigate = useNavigate();
  const now = useServerNow(1000, skew);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const leaving = useRef(false);
  if (sos.phase === 'none') return leaving.current ? null : <Navigate to="/help" replace />;
  const done = () => { leaving.current = true; closeSos(); navigate('/', { replace: true }); };

  if (sos.phase !== 'alert') {
    const failed = sos.phase === 'failed';
    return (
      <Page className="gap-5">
        <Head red icon={failed ? <TriangleAlert className="size-10" aria-hidden /> : <LoaderCircle className="size-10 animate-spin" aria-hidden />}
          title={failed ? 'Failed to send' : 'Sending your SOS…'} text={failed ? 'Your alert did not get through. Please call now, then try again.' : 'Keep this screen open.'} />
        {failed && <Button className="bg-warn active:bg-[#8c1710]" onClick={retrySos}>Try sending again</Button>}
        <EmergencyCalls list={contacts} />
        {failed && <Button kind="text" onClick={done}>Close</Button>}
      </Page>
    );
  }

  const a = sos.alert;
  const open = sosOpen(a.status);
  const [title, text] = say(a);
  const reached = STEPS.findIndex(([s]) => s === a.status);
  const share = async () => { setBusy(true); const p = await allowLocation(); if (p === 'granted' && !(await sendSosLocation())) toast('Your position could not be found'); setBusy(false); };
  return (
    <Page className="gap-5">
      <Head red={open} icon={open ? <Siren className="size-10" aria-hidden /> : <Check className="size-10" strokeWidth={2.6} aria-hidden />} title={title} text={text} />
      {a.status !== 'cancelled' && (
        <ol className="rounded-[20px] border-[1.5px] border-line bg-white px-5 py-4">
          {STEPS.map(([s, label], i) => (
            <li key={s} aria-current={i === reached ? 'step' : undefined} className={cx('flex items-center gap-3 py-1.5 text-[17px]', i <= reached ? 'font-bold' : 'font-medium text-soft')}>
              <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full border-2', i <= reached ? 'border-brand bg-brand text-white' : 'border-[#a99fbd]')}>{i <= reached && <Check className="size-4" strokeWidth={3} />}</span>
              {label}{i > reached && <span className="sr-only">, not yet</span>}{s === 'sent' && <span className="ml-auto text-[15px] font-medium text-soft">{timeOf(a.created_at)}</span>}{s === 'acknowledged' && a.acknowledged_at && <span className="ml-auto text-[15px] font-medium text-soft">{timeOf(a.acknowledged_at)}</span>}
            </li>
          ))}
        </ol>
      )}
      {open && (
        <div className="rounded-[20px] bg-peach p-4">
          <p className="text-[17px] font-bold">{a.location_at ? `Location sent ${ago(a.location_at, now)}` : 'The admins do not have your location'}</p>
          <p className="mt-0.5 text-[15.5px] leading-snug font-medium">{a.location_at ? 'Only the admins can see it.' : permission === 'denied' || permission === 'unsupported' ? `When they call, tell them where you are. ${BLOCKED}` : 'When they call, tell them where you are, or share it now.'}</p>
          {!a.location_at && permission !== 'denied' && permission !== 'unsupported' && <Button kind="outline" className="mt-3 min-h-12 text-[17px]" busy={busy} onClick={share}>Share my location</Button>}
        </div>
      )}
      {open && <EmergencyCalls list={contacts} />}
      {open ? <Button kind="text" onClick={() => setSure(true)}>It was a false alarm</Button> : <Button onClick={done}>Back to Home</Button>}
      <Sheet open={sure} onClose={() => setSure(false)} title="Cancel this SOS?">
        <p className="mt-2 font-medium text-soft">Cancel only if you are safe and do not need help.</p>
        <Button className="mt-5" busy={busy} onClick={async () => { setBusy(true); try { await cancelSos(); setSure(false); } catch (err) { toast(errorText(err)); } setBusy(false); }}>I am safe, cancel it</Button>
        <Button kind="text" onClick={() => setSure(false)}>Keep it active</Button>
      </Sheet>
    </Page>
  );
}

function Head({ red, icon, title, text }: { red?: boolean; icon: React.ReactNode; title: string; text: string }) {
  return (
    <section role="status" className={cx('rounded-[26px] px-5 py-6 text-center', red ? 'bg-warn text-white' : 'bg-lav')}>
      <span className={cx('mx-auto grid size-[72px] place-items-center rounded-full', red ? 'bg-white/15' : 'bg-white text-brand')}>{icon}</span>
      <h1 className="mt-3 text-[27px] leading-tight font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-[17px] leading-snug font-medium">{text}</p>
    </section>
  );
}
