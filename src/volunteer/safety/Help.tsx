import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Siren } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button, Page, Sheet, TopBar, cx } from '../ui';
import { buzz } from '../lib/feel';
import { ContactList, EmergencyCalls, useContacts } from './Contacts';
import { useSafety } from './state';
import { sosOpen } from './types';

const HOLD_MS = 2000;

/** Small red button in the Home header. */
export function SosShortcut() {
  const { sos } = useSafety();
  const open = sos.phase === 'failed' || sos.phase === 'sending' || (sos.phase === 'alert' && sosOpen(sos.alert.status));
  return (
    <Link to={open ? '/sos' : '/help'} aria-label={open ? 'Your SOS' : 'Emergency help'} className="grid h-12 w-11 shrink-0 place-items-center">
      <span className={cx('grid size-10 place-items-center rounded-full bg-warn text-white transition active:scale-95', open && 'animate-pulse')}><Siren className="size-[22px]" strokeWidth={2.2} aria-hidden /></span>
    </Link>
  );
}

export default function Help() {
  const { sos, sendSos } = useSafety();
  const navigate = useNavigate();
  const contacts = useContacts();
  const [sure, setSure] = useState(false);
  const running = sos.phase === 'alert' && sosOpen(sos.alert.status);
  const send = () => { sendSos(); navigate('/sos'); };
  return (
    <Page className="gap-5">
      <TopBar title="Help & Support" back="/" />
      {running ? (
        <Link to="/sos" className="flex min-h-[72px] items-center gap-3 rounded-[20px] bg-warn px-5 text-white"><Siren className="size-7 shrink-0" aria-hidden /><span className="flex-1 text-[18px] font-bold">Your SOS is active. See its status.</span><ChevronRight className="size-6" aria-hidden /></Link>
      ) : (
        <section aria-label="Emergency" className="rounded-[26px] bg-[#fdecea] px-5 pt-6 pb-4 text-center">
          <h2 className="text-[23px] font-extrabold tracking-tight">Need urgent assistance?</h2>
          <p className="mt-1 mb-6 text-[16.5px] font-medium">Hold for 2 seconds to alert your admin.</p>
          <Buzzer onFire={send} onTap={() => setSure(true)} />
          <button type="button" onClick={() => setSure(true)} className="mt-5 min-h-11 px-3 text-[16px] font-bold text-warn underline underline-offset-4">Can’t hold? Send with a tap</button>
          <p className="text-[14.5px] leading-snug font-medium text-[#5b4a4a]">Admins get your name, number and, if you allow it, your location.</p>
        </section>
      )}
      <EmergencyCalls list={[]} />
      <section aria-label="Support contacts">
        <h2 className="mb-2.5 text-[20px] font-bold tracking-tight">Support Contacts</h2>
        <ContactList list={contacts} />
      </section>
      <Sheet open={sure} onClose={() => setSure(false)} title="Send an SOS to the admins?">
        <p className="mt-2 font-medium text-soft">Use it when you need urgent help. You can cancel it if it was a mistake.</p>
        <Button className="mt-5 bg-warn active:bg-[#8c1710]" onClick={send}>Send SOS now</Button>
        <Button kind="text" onClick={() => setSure(false)}>Go back</Button>
      </Sheet>
    </Page>
  );
}

/** Held for 2 seconds = sent. A short tap or the keyboard opens the question instead. */
function Buzzer({ onFire, onTap }: { onFire: () => void; onTap: () => void }) {
  const [down, setDown] = useState(false);
  const timers = useRef<number[]>([]);
  const fired = useRef(false);
  const release = () => { timers.current.forEach(window.clearTimeout); timers.current = []; setDown(false); };
  useEffect(() => release, []);
  const press = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    fired.current = false;
    release();
    setDown(true);
    buzz(30);
    timers.current = [500, 1000, 1500].map((ms) => window.setTimeout(() => buzz(20), ms));
    timers.current.push(window.setTimeout(() => { fired.current = true; release(); buzz([80, 40, 120]); onFire(); }, HOLD_MS));
  };
  return (
    <div className="relative mx-auto size-[220px]">
      <span aria-hidden className="sos-pulse absolute inset-0 rounded-full bg-[#e2382c]/35 motion-reduce:hidden" />
      <span aria-hidden className="sos-base absolute inset-0 rounded-full" />
      <svg viewBox="0 0 220 220" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="110" cy="110" r="101" fill="none" stroke="#b3261e" strokeWidth="10" strokeLinecap="round" strokeDasharray={635} strokeDashoffset={down ? 0 : 635}
          style={{ transition: down ? `stroke-dashoffset ${HOLD_MS}ms linear` : 'stroke-dashoffset 0.2s', opacity: down ? 1 : 0 }} />
      </svg>
      <button type="button" aria-label="SOS. Hold for 2 seconds, or press to send with a confirmation." data-down={down} onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()} onClick={() => { if (!fired.current) onTap(); }}
        className="sos-cap absolute top-[23px] left-[23px] flex size-[170px] touch-none flex-col items-center justify-center rounded-full text-white select-none [-webkit-touch-callout:none]">
        <Siren className="size-[62px]" strokeWidth={2} aria-hidden /><span className="mt-1 text-[34px] leading-none font-extrabold tracking-wide">SOS</span>
      </button>
    </div>
  );
}
