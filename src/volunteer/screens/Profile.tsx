import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, LifeBuoy, Lock, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { useApp } from '../state';
import type { Achievement } from '../backend/types';
import { Art, Avatar, Button, Money, Page, Problem, Sheet, Skeleton, Sparkles, ViewSwitch, cx } from '../ui';
import { TargetCard } from './Home';
import { ShiftCard } from '../safety/ShiftCard';
import { DetailsForm } from './Details';

const BADGE: Record<string, string> = { first_gift: 'gift', raised_1k: 'badge-1k', raised_5k: 'badge-5k', raised_10k: 'badge-10k', raised_25k: 'badge-25k', daily_target: 'target' };

export default function Profile() {
  const { data, error, refresh, backend } = useApp();
  const [all, setAll] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!data) return <Page nav>{error ? <Problem error={error} onRetry={refresh} /> : <Skeleton className="h-[500px]" />}</Page>;
  const { me, totals, today, achievements } = data;
  return (
    <Page nav>
      <h1 className="text-[30px] font-extrabold tracking-tight">Profile</h1>
      <section className="mt-5 flex items-center gap-[18px] px-1.5">
        <Avatar name={me.name} url={me.avatar_url} size={102} peach />
        <div className="min-w-0"><p className="truncate text-[28px] leading-tight font-extrabold tracking-tight">{me.name}</p>
          <p className="mt-0.5 text-[17px] font-medium text-soft">Volunteer ID • <span className="whitespace-nowrap">{me.code}</span></p></div>
      </section>
      <button type="button" onClick={() => setEditing(true)} className="mt-4 flex min-h-[50px] items-center gap-3 rounded-[16px] border-[1.5px] border-line bg-white px-4 text-left">
        <Phone className="size-5 shrink-0" aria-hidden />
        <span className={cx('min-w-0 flex-1 truncate text-[17px] font-medium', !me.phone && 'text-soft')}>{me.phone ?? 'Add your mobile number'}</span>
        <span className="text-[15px] font-bold text-brand">Edit details</span>
      </button>
      <Link to="/help" className="mt-2.5 flex min-h-[50px] items-center gap-3 rounded-[16px] border-[1.5px] border-line bg-white px-4">
        <LifeBuoy className="size-5 shrink-0 text-warn" aria-hidden /><span className="flex-1 text-[17px] font-bold">Help & Support</span><ChevronRight className="size-5 text-soft" aria-hidden />
      </Link>
      <div className="mt-2.5"><ShiftCard /></div>
      <section aria-label="My fundraising" className="mt-5 grid grid-cols-2 gap-2.5 text-center">
        <div className="rounded-[18px] bg-peach py-3"><p className="text-[29px] leading-tight font-extrabold tracking-tight"><Money paise={totals.raised_paise} /></p><p className="text-[17px] font-medium text-[#4a3d66]">Total raised</p></div>
        <div className="rounded-[18px] bg-lav py-3"><p className="text-[29px] leading-tight font-extrabold tracking-tight">{totals.count}</p><p className="text-[17px] font-medium text-[#4a3d66]">Donations</p></div>
      </section>
      <div className="mt-4"><TargetCard today={today} plain /></div>
      <div className="mt-3 mb-2 flex items-center justify-between">
        <h2 className="text-[20px] font-bold tracking-tight">Achievements</h2>
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="-my-2 flex min-h-11 items-center gap-1 px-1 text-[15px] font-bold text-brand">
          {all ? 'Show less' : 'View all'}<ChevronDown className={cx('size-5 transition-transform', all && 'rotate-180')} aria-hidden />
        </button>
      </div>
      <ul className="grid grid-cols-3 gap-2">{achievements.slice(0, all ? undefined : 3).map((a) => <Badge key={a.code} a={a} />)}</ul>
      {me.role === 'admin' && <div className="mt-6"><ViewSwitch view="app" /></div>}
      <Button kind="outline" className="mt-6 min-h-[50px]" onClick={() => setLeaving(true)}>Sign out</Button>
      <Sheet open={editing} onClose={() => setEditing(false)} title="My details"><DetailsForm button="Save" onDone={() => setEditing(false)} /></Sheet>
      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Sign out?">
        <p className="mt-2 font-medium text-soft">You need your email and password to sign in again.</p>
        <div className="mt-5 flex flex-col gap-1">
          <Button busy={busy} onClick={() => { setBusy(true); void backend.auth.signOut().finally(() => setBusy(false)); }}>Sign out</Button>
          <Button kind="text" onClick={() => setLeaving(false)}>Stay signed in</Button>
        </div>
      </Sheet>
    </Page>
  );
}

function Badge({ a }: { a: Achievement }) {
  // Animates once when it unlocks while the screen is open.
  const was = useRef(a.unlocked);
  const [fresh, setFresh] = useState(false);
  useEffect(() => { if (a.unlocked && !was.current) setFresh(true); was.current = a.unlocked; }, [a.unlocked]);
  return (
    <motion.li animate={fresh ? { scale: [1, 1.08, 1] } : undefined} transition={{ duration: 0.5 }}
      className={cx('flex min-w-0 flex-col items-center rounded-[16px] border-[1.5px] border-line bg-white px-1 pt-2.5 pb-2.5', !a.unlocked && 'bg-[#faf7f5]')}>
      <span className="relative block h-[68px] w-[74px]">
        <Art name={BADGE[a.code] ?? 'gift'} className={cx('size-full', !a.unlocked && 'opacity-35 grayscale')} />
        {a.unlocked ? <Sparkles at={[[-18, 8, 11, 'purple'], [104, 30, 12]]} /> : <Lock className="absolute -right-1 bottom-0 size-5 rounded-full bg-white p-0.5 text-soft" aria-hidden />}
      </span>
      <span className={cx('mt-1.5 text-center text-[clamp(12.5px,3.8vw,15px)] font-bold', !a.unlocked && 'text-soft')}>{a.title}<span className="sr-only">{a.unlocked ? ', unlocked' : ', locked'}</span></span>
    </motion.li>
  );
}
