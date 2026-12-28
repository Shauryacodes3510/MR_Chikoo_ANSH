import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { useApp } from '../state';
import type { Donation, Session } from '../backend/types';
import { inr, timeOf } from '../lib/format';
import { buzz, celebrate, chime } from '../lib/feel';
import { Art, Button, Money, Page, Problem, Receipt, Ring, Skeleton, Sparkles } from '../ui';

export default function Success() {
  const { id = '' } = useParams();
  const { backend, data, refresh } = useApp();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>((useLocation().state as { session?: Session } | null)?.session ?? null);
  const [error, setError] = useState<unknown>(null);
  const cheered = useRef(false);
  const donation = session?.donation;

  const load = async () => {
    setError(null);
    try {
      const s = await backend.rpc<Session>('volunteer_session', { p_session: id });
      if (s.donation) setSession(s); else navigate(`/qr/${id}`, { replace: true });
    } catch (err) { setError(err); }
  };
  useEffect(() => { if (!donation) void load(); }, []);
  useEffect(() => {
    if (!donation || cheered.current) return;
    cheered.current = true;
    void refresh();                                        // the target card below must already include this donation
    celebrate(); buzz([20, 50, 40]); chime();
  }, [donation, refresh]);

  if (!donation) return <Page>{error ? <Problem error={error} onRetry={load} /> : <Skeleton className="mt-10 h-96" />}</Page>;
  const today = data?.today;
  return (
    <Page>
      <Tick />
      <h1 className="mt-3 text-center text-[clamp(26px,8vw,31px)] leading-tight font-extrabold tracking-tight">Payment successful</h1>
      <p className="mx-auto mt-1 min-w-[180px] border-b-4 border-[#c3a2f0] px-2 text-center text-[52px] leading-[1.2] font-extrabold tracking-tight">{inr(donation.amount_paise)}</p>
      <div className="mt-4">
        <Receipt rows={[['Donor', donation.donor_name || 'Anonymous'], ['Method', 'UPI'], ['Time', timeOf(donation.received_at)],
          ['Reference', <span className="text-[15px] break-all">{donation.reference}</span>]]} />
      </div>
      {today?.target_paise ? (
        <section className="mt-4 flex items-center gap-4 rounded-[20px] bg-lav px-[18px] py-3">
          <div className="min-w-0 flex-1"><h2 className="text-[19px] font-bold tracking-tight">My daily target</h2>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2"><Money paise={today.raised_paise} className="text-[27px] leading-tight font-extrabold tracking-tight" /><span className="text-[17px] font-medium text-soft">of {inr(today.target_paise)}</span></p>
            {today.raised_paise >= today.target_paise && <p className="font-semibold text-brand">Daily target achieved!</p>}</div>
          <div className="h-14 border-l-2 border-[#d3b8f5]" />
          <Ring raised={today.raised_paise} target={today.target_paise} size={86} />
        </section>
      ) : null}
      <Next again={{ method: 'upi', mode: session.mode }} />
    </Page>
  );
}

/** A volunteer's cash does not add to any total until an admin verifies it, and this says so. An admin's own cash counts at once. */
export function CashRecorded() {
  const donation = (useLocation().state as { donation?: Donation } | null)?.donation;
  useEffect(() => { if (donation) buzz([15, 40, 20]); }, [donation]);
  if (!donation) return <Navigate to="/" replace />;
  const counted = donation.status === 'verified';
  return (
    <Page>
      <Tick quiet />
      <h1 className="mt-3 text-center text-[30px] leading-tight font-extrabold tracking-tight">{counted ? 'Cash added' : 'Cash recorded'}</h1>
      <p className="mx-auto mt-1 min-w-[180px] border-b-4 border-[#c3a2f0] px-2 text-center text-[52px] leading-[1.2] font-extrabold tracking-tight">{inr(donation.amount_paise)}</p>
      <div className="mt-4"><Receipt rows={[['Donor', donation.donor_name || 'Anonymous'], ['Method', 'Cash'], ['Time', timeOf(donation.received_at)], ['Donation ID', donation.no]]} /></div>
      <p className="mt-4 rounded-[18px] bg-lav px-5 py-4 text-center font-medium text-[#3d2f5c]">{counted ? 'It is already in your total.' : 'It is added to your total after you hand over the cash and an admin verifies it.'}</p>
      <Next again={{ method: 'cash' }} />
    </Page>
  );
}

function Next({ again }: { again: object }) {
  const navigate = useNavigate();
  return (
    <div className="mt-auto flex flex-col gap-1 pt-5">
      <Button onClick={() => navigate('/collect', { replace: true, state: again })}>Collect another</Button>
      <Button kind="text" onClick={() => navigate('/', { replace: true })}>Back to home</Button>
    </div>
  );
}

function Tick({ quiet }: { quiet?: boolean }) {
  return (
    <div className="relative mx-auto mt-1 w-[260px]">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: [0.2, 1.3, 0.4, 1] }}>
        <Art name="success" className="mx-auto h-[clamp(112px,19dvh,160px)]" />
      </motion.div>
      {!quiet && <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.35 }} className="absolute inset-0"><Ribbons />
        <Sparkles at={[[17, -2, 25], [0, 48, 17], [95, 47, 20], [82, 88, 15]]} /></motion.div>}
    </div>
  );
}
/** Paper ribbons around the tick. x, y in %, turn in degrees. */
const Ribbons = () => <>{([[6, 24, 20, '#9a4be0', 34], [3, 74, -28, '#ffb35c', 34], [82, 6, -40, '#a862e6', 20], [88, 14, -22, '#ffae52', 42], [89, 68, 24, '#9a4be0', 34]] as const).map(([x, y, turn, color, w]) => (
  <svg key={`${x}${y}`} viewBox="0 0 40 20" aria-hidden className="absolute" style={{ left: `${x}%`, top: `${y}%`, width: w, transform: `rotate(${turn}deg)` }}>
    <path d="M2 6 C10 -1 16 3 21 8 S32 13 38 6 L37 15 C31 21 24 17 19 13 S9 9 3 15 Z" fill={color} />
  </svg>
))}</>;
