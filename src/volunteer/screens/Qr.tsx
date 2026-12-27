import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useApp } from '../state';
import { codeOf, type Session } from '../backend/types';
import { backGuard, isPending, within } from '../lib/exitGuard';
import { inr } from '../lib/format';
import { Button, Page, Sheet, Skeleton, TopBar } from '../ui';

// The condition is a build-time constant, so a live build contains no demo code at all.
const DemoQr = import.meta.env.VITE_VOLUNTEER_MODE === 'demo' ? lazy(() => import('./DemoQr')) : null;

const LOOK_MS = 4000;       // our own database
const ASK_MS = 15000;       // Razorpay itself, through the backend: only matters if realtime and the webhook are both late
const WAIT_MS = 6000;       // longest wait for the server when leaving or coming back

export default function Qr() {
  const { id = '' } = useParams();
  const { backend, onLive, data } = useApp();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>((useLocation().state as { session?: Session } | null)?.session ?? null);
  const [left, setLeft] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tall, setTall] = useState(false);                 // Razorpay's picture is often a portrait card with the QR inside
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [popup, setPopup] = useState<'exit' | 'return' | null>(null);
  const clock = useRef(0);                                 // server time - phone time
  const latest = useRef(session);
  const guard = useRef<ReturnType<typeof backGuard> | null>(null);
  guard.current ??= backGuard(window, () => setPopup('exit'));

  const take = useCallback((s: Session) => {
    clock.current = Date.parse(s.now) - Date.now();
    latest.current = s;
    setSession(s);
    // Only a donation the backend verified opens the success screen.
    if (s.status === 'completed' && s.donation) void guard.current!.release().then(() => navigate(`/success/${s.id}`, { replace: true, state: { session: s } }));
  }, [navigate]);
  const look = useCallback(async () => {
    try { take(await backend.rpc<Session>('volunteer_session', { p_session: id })); setOffline(false); } catch (err) {
      if (codeOf(err) === 'not_found') void guard.current!.release().then(() => navigate('/', { replace: true }));
      else setOffline(codeOf(err) === 'offline');
    }
  }, [backend, id, navigate, take]);
  const ask = useCallback(async () => {
    try { take(await backend.api<Session>(`/sessions/${id}/check`)); } catch { /* look() keeps going */ }
  }, [backend, id, take]);

  useEffect(() => {
    let gone = false;
    void look();
    const stop = onLive((e) => { if (e.type === 'session' || e.type === 'connected') void look(); });
    const a = window.setInterval(() => { if (document.visibilityState === 'visible') void look(); }, LOOK_MS);
    const b = window.setInterval(() => { if (document.visibilityState === 'visible') void ask(); }, ASK_MS);
    // A browser cannot stop anyone from switching tab or app. So on return: check first, then remind only if it is still unpaid.
    const awake = async () => {
      if (document.visibilityState !== 'visible') return;
      await within(WAIT_MS, Promise.all([look(), ask()]));
      if (!gone && document.visibilityState === 'visible' && isPending(latest.current, Date.now() + clock.current)) setPopup((p) => p ?? 'return');
    };
    document.addEventListener('visibilitychange', awake);
    return () => { gone = true; stop(); window.clearInterval(a); window.clearInterval(b); document.removeEventListener('visibilitychange', awake); };
  }, [look, ask, onLive]);

  // The screen must not go dark while the donor is scanning.
  useEffect(() => {
    let lock: { release(): Promise<void> } | undefined;
    let gone = false;
    const get = () => { (navigator as any).wakeLock?.request('screen').then((l: any) => { if (gone) void l.release(); else lock = l; }).catch(() => {}); };
    get();
    const again = () => { if (document.visibilityState === 'visible') get(); };
    document.addEventListener('visibilitychange', again);
    return () => { gone = true; document.removeEventListener('visibilitychange', again); void lock?.release().catch(() => {}); };
  }, []);

  const expires = session?.expires_at;
  useEffect(() => {
    if (!expires) return;
    let asked = false;
    const tick = () => {
      const s = Math.max(0, Math.ceil((Date.parse(expires) - Date.now() - clock.current) / 1000));
      setLeft(s);
      if (s === 0 && !asked) { asked = true; void ask(); }   // one last look before calling it expired
    };
    tick();
    const t = window.setInterval(tick, 500);
    return () => window.clearInterval(t);
  }, [expires, ask]);

  const pending = isPending(session, Date.now() + clock.current) && left !== 0;
  const known = session !== null;
  useEffect(() => {
    if (!known) return;                                    // after a reload: wait for the first answer
    if (!pending) { setPopup(null); void guard.current!.release(); return; }
    guard.current!.arm();
    // F5, closing the tab, typing another address. The browser shows its own words here.
    const unload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener('beforeunload', unload);
    return () => window.removeEventListener('beforeunload', unload);
  }, [known, pending]);
  useEffect(() => () => guard.current!.stop(), []);

  const askExit = () => { setPopup('exit'); void ask(); };
  const exit = async () => {
    setBusy(true);
    // If this fails (no internet) the person still gets out. A payment made meanwhile is counted by the webhook.
    const s = await within(WAIT_MS, backend.api<Session>(`/sessions/${id}/cancel`)).catch(() => undefined);
    if (s?.status === 'completed' && s.donation) { take(s); return; }
    await guard.current!.release();
    navigate('/collect', { replace: true });
  };

  const open = session?.mode === 'open';
  const over = session && (session.status === 'expired' || session.status === 'cancelled' || session.status === 'failed' || left === 0);
  const again = () => navigate('/collect', { replace: true, state: { method: 'upi', mode: session?.mode } });

  return (
    <Page className="items-center">
      <div className="w-full"><TopBar title="QR payment" back={over || !known ? '/collect' : askExit} /></div>
      <p className="mt-3 rounded-full bg-lav-deep/80 px-7 py-1.5 font-serif text-[21px] font-bold text-[#3f0e94] italic">{data?.campaign.name ?? ' '}</p>
      {open ? (
        <div className="mt-3 text-center"><h2 className="text-[32px] leading-tight font-extrabold tracking-tight">Donate any amount</h2>
          <p className="mt-1 text-[16.5px] font-medium text-soft">Scan and enter the amount of your choice.</p></div>
      ) : (
        <p className="mt-2 min-w-[200px] border-b-4 border-[#c3a2f0] text-center text-[56px] leading-[1.2] font-extrabold tracking-tight">{session?.amount_paise ? inr(session.amount_paise) : ' '}</p>
      )}

      {/* White card, purple corners outside the quiet zone, and nothing on top of the QR itself. */}
      <div className={`relative mt-5 grid w-full min-w-[250px] place-items-center rounded-[22px] border-[1.5px] border-line bg-white p-[9%] shadow-[0_4px_14px_rgb(80_40_130/0.06)] ${tall && !over ? 'max-w-[354px]' : 'aspect-square max-w-[min(312px,44dvh)]'}`}>
        {(['top-[17px] left-[22px] border-t-[5px] border-l-[5px] rounded-tl-2xl', 'top-[17px] right-[22px] border-t-[5px] border-r-[5px] rounded-tr-2xl',
          'bottom-[17px] left-[22px] border-b-[5px] border-l-[5px] rounded-bl-2xl', 'bottom-[17px] right-[22px] border-b-[5px] border-r-[5px] rounded-br-2xl'] as const)
          .map((c) => <span key={c} aria-hidden className={`absolute size-[46px] border-[#8a24e8] ${c}`} />)}
        {over ? (
          <p className="max-w-[210px] text-center text-[17px] font-semibold text-soft">{session.status === 'cancelled' ? 'This QR code was closed.' : 'This QR code has expired.'} Please create a new one.</p>
        ) : !session?.qr_image_url ? <Skeleton className="size-full" /> : DemoQr ? (
          <Suspense fallback={<Skeleton className="size-full" />}><DemoQr /></Suspense>
        ) : broken ? (
          <div className="text-center"><p className="font-semibold text-soft">The QR code could not load.</p><Button kind="text" onClick={() => { setBroken(false); setLoaded(false); }}>Try again</Button></div>
        ) : (
          <>
            {!loaded && <Skeleton className="absolute inset-[9%]" />}
            <img src={session.qr_image_url} alt="UPI QR code. Scan with any UPI app." onLoad={(e) => { setLoaded(true); setTall(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.1); }} onError={() => setBroken(true)}
              className={`w-full bg-white object-contain ${tall ? '' : 'h-full'}`} />
          </>
        )}
      </div>

      {over ? <div className="mt-6 w-full"><Button onClick={again}>Create a new QR code</Button></div> : (
        <>
          <p className="mt-3 text-[17px] font-medium text-[#3d2f5c]">Scan with any UPI app</p>
          <p role="status" className="mt-4 flex w-full max-w-[272px] items-center justify-center gap-4 rounded-full bg-peach py-2.5 text-[17.5px] font-bold">
            <span className="size-3 animate-pulse rounded-full bg-[#f57c00]" />{offline ? 'No internet, trying again' : 'Waiting for payment'}
          </p>
          {left !== null && (
            <p className="mt-2.5 flex items-center gap-3 text-[17px] font-medium text-[#3d2f5c]">
              <Clock3 className="size-6" strokeWidth={2} aria-hidden /> Expires in {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
            </p>
          )}
          <div className="mt-auto w-full space-y-2 pt-4">
            <Button kind="outline" busy={busy} onClick={askExit}>{open ? 'End session' : 'Cancel payment'}</Button>
          </div>
        </>
      )}
      <Sheet open={pending && popup !== null} onClose={() => { if (!busy) setPopup(null); }} title={popup === 'return' ? 'Payment not confirmed yet' : 'Are you sure you want to exit?'}>
        <p className="mt-2 text-[16.5px] font-medium text-soft">
          {popup === 'return' ? 'Please stay on this page until the payment is confirmed. If you leave now, it may not be completed.' : 'The payment is not confirmed yet. If you leave now, it may not be completed.'}
        </p>
        <div className="mt-5 space-y-2">
          <Button disabled={busy} onClick={() => setPopup(null)}>Stay</Button>
          <Button kind="text" busy={busy} onClick={exit}>Exit</Button>
        </div>
      </Sheet>
      {import.meta.env.VITE_VOLUNTEER_MODE === 'demo' && backend.demo && session && !over && (
        <div className="mt-3 flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-[#b9a6d4] p-2 text-[13px] font-semibold text-soft">
          Demo:
          {(open ? [34700, 50000] : [session.amount_paise!]).map((p) => (
            <button key={p} type="button" className="min-h-9 rounded-full bg-lav px-3 text-brand" onClick={() => backend.demo!.pay(session.id, p)}>Donor pays {inr(p)}</button>
          ))}
          <button type="button" className="min-h-9 rounded-full bg-lav px-3 text-brand" onClick={() => backend.demo!.othersDonate()}>Others collect ₹1,250</button>
        </div>
      )}
    </Page>
  );
}
