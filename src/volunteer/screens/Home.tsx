import { useState } from 'react';
import { Bell, ChevronRight, CirclePlus, QrCode } from 'lucide-react';
import { Link } from 'react-router';
import { useApp } from '../state';
import type { Dashboard, Notice } from '../backend/types';
import { inr, percent1, progress, timeOf, dayLabel } from '../lib/format';
import { SosShortcut } from '../safety/Help';
import { ShiftCard } from '../safety/ShiftCard';
import { NearbySection } from '../safety/Nearby';
import { Art, Avatar, Bar, EditTarget, Money, Page, Problem, Ring, Sheet, Skeleton, Sparkles, ViewSwitch, cx } from '../ui';

export default function Home() {
  const { data, error, refresh, backend } = useApp();
  const [inbox, setInbox] = useState<Notice[] | null>(null);
  const [open, setOpen] = useState(false);
  if (!data) return <Page nav>{error ? <><div className="flex justify-end"><SosShortcut /></div><Problem error={error} onRetry={refresh} /></> : <Loading />}</Page>;

  const { me, campaign, totals } = data;
  const first = me.name.split(' ')[0];
  const showInbox = async () => {
    setOpen(true);
    try { setInbox(await backend.rpc<Notice[]>('volunteer_inbox')); void refresh(); } catch { setInbox([]); }
  };

  return (
    <Page nav className="gap-4">
      {me.role === 'admin' && <ViewSwitch view="app" />}
      <header className="flex items-center gap-3.5">
        <Avatar name={me.name} url={me.avatar_url} size={52} peach />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] leading-tight font-medium">Mr Chikoo Volunteers</p>
          <h1 className="truncate text-[28px] leading-[1.15] font-extrabold tracking-tight">Hi, {first}!</h1>
        </div>
        <SosShortcut />
        <button type="button" onClick={showInbox} aria-label={data.unread ? `Notifications, ${data.unread} new` : 'Notifications'} className="relative -mr-2 -ml-3 grid size-12 place-items-center rounded-full active:bg-lav">
          <Bell className="size-[29px]" strokeWidth={2} />
          {data.unread > 0 && <span className="absolute top-[9px] right-[10px] size-3 rounded-full border-2 border-paper bg-brand" />}
        </button>
      </header>

      <section aria-label="Campaign" className="relative rounded-[22px] bg-lav px-[18px] pt-4 pb-[18px]">
        <div aria-hidden className="absolute top-3 right-3 h-[184px] w-[43%] max-w-[166px]">
          <div className="absolute top-0 left-[22%] size-[62%] max-h-[100px] rounded-full bg-peach-deep" />
          <Art name="education" className="absolute top-[38px] left-0 w-full" />
          <Sparkles at={[[4, 9, 17], [-3, 24, 13, 'purple'], [92, 21, 15, 'purple'], [3, 45, 8, 'purple']]} />
        </div>
        <span className="relative inline-block rounded-[10px] bg-peach-deep px-3 py-1.5 text-[12.5px] leading-none font-bold tracking-wide uppercase">
          {campaign.status === 'active' ? 'Live campaign' : 'Campaign paused'}
        </span>
        <CampaignTitle name={campaign.name} />
        <p className="relative mt-[22px] text-[34px] leading-none font-extrabold tracking-tight"><Money paise={campaign.raised_paise} /></p>
        <p className="relative mt-2 mb-3 text-[18px] font-medium text-soft">of {inr(campaign.target_paise)}</p>
        <Bar ratio={progress(campaign.raised_paise, campaign.target_paise).ratio} label="Campaign progress" />
        <div className="mt-2 flex justify-between text-[16px] font-medium text-[#3d2f5c]">
          <span>{percent1(campaign.raised_paise, campaign.target_paise)} raised</span>
          <span>{campaign.raised_paise >= campaign.target_paise ? 'Goal reached!' : `${inr(campaign.target_paise - campaign.raised_paise)} to go`}</span>
        </div>
      </section>

      <Link to="/collect" className="flex min-h-[54px] items-center justify-center gap-3 rounded-2xl bg-brand text-[19px] font-bold text-white transition duration-150 active:scale-[0.97] active:bg-brand-dark">
        <CirclePlus className="size-[31px]" strokeWidth={1.9} aria-hidden /> Collect donation
      </Link>

      <Link to="/my-qr" className="flex items-center gap-4 rounded-[20px] border-[1.5px] border-line bg-white px-[18px] py-3.5 transition active:scale-[0.98]">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lav text-brand"><QrCode className="size-7" strokeWidth={2.1} aria-hidden /></span>
        <span className="min-w-0 flex-1"><span className="block text-[19px] leading-tight font-bold">My QR code</span>
          <span className="mt-0.5 block text-[15.5px] leading-snug font-medium text-soft">Share it on your story. Anyone can donate.</span></span>
        <ChevronRight className="size-6 shrink-0 text-soft" aria-hidden />
      </Link>

      <TargetCard today={data.today} />

      <section aria-label="My fundraising" className="grid grid-cols-2 gap-3">
        <div className="rounded-[18px] bg-peach px-5 py-3">
          <p className="text-[16px] font-medium">Total raised</p>
          <p className="text-[26px] leading-tight font-extrabold tracking-tight"><Money paise={totals.raised_paise} /></p>
        </div>
        <div className="rounded-[18px] bg-lav px-5 py-3">
          <p className="text-[16px] font-medium">Donations</p>
          <p className="text-[26px] leading-tight font-extrabold tracking-tight">{totals.count}</p>
        </div>
      </section>

      <ShiftCard />
      <NearbySection />

      <Sheet open={open} onClose={() => setOpen(false)} title="Notifications">
        {!inbox ? <Skeleton className="my-4 h-40" /> : inbox.length === 0 ? <p className="py-8 text-center font-medium text-soft">Nothing new yet.</p> : (
          <ul className="my-2">
            {inbox.map((n) => (
              <li key={n.id} className="flex gap-3 border-b border-line py-3.5 last:border-0">
                <span className={cx('mt-2 size-2.5 shrink-0 rounded-full', n.unread ? 'bg-brand' : 'bg-line')} />
                <div><p className="font-semibold">{n.message}</p><p className="text-[14px] text-soft">{dayLabel(n.at)}, {timeOf(n.at)}</p></div>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </Page>
  );
}

/** First word upright, the rest in purple italic, as in the design. */
function CampaignTitle({ name }: { name: string }) {
  const [head, ...rest] = name.split(' ');
  return (
    <h2 className="relative mt-3 max-w-[56%] font-serif text-[37px] leading-[1.1] font-bold tracking-tight">
      {head}{rest.length > 0 && <em className="block font-bold whitespace-nowrap text-brand-dark">{rest.join(' ')}</em>}
    </h2>
  );
}

/** `plain`: the shorter card on Profile. */
export function TargetCard({ today, plain }: { today: Dashboard['today']; plain?: boolean }) {
  const { target_paise: target, raised_paise: raised } = today;
  if (!target) {
    return (
      <Link to="/target" className="flex items-center justify-between gap-3 rounded-[20px] border-[1.5px] border-line bg-white px-[18px] py-5 transition active:scale-[0.98]">
        <div><p className="text-[19px] font-bold">Set your daily target</p>
          <p className="mt-1 font-medium text-soft">{raised > 0 ? `${inr(raised)} raised today` : 'How much do you want to raise today?'}</p></div>
        <Art name="target" className="size-16 shrink-0" />
      </Link>
    );
  }
  const { done } = progress(raised, target);
  return (
    <section aria-label="My daily target" className="flex rounded-[20px] border-[1.5px] border-line bg-white py-3.5 pr-4 pl-[18px]">
      <div className="min-w-0 flex-1">
        <h2 className="text-[19px] font-bold tracking-tight">My daily target</h2>
        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2"><Money paise={raised} className="text-[30px] leading-tight font-extrabold tracking-tight" /><span className="text-[18px] font-medium text-soft">of {inr(target)}</span></p>
        {!plain && <p className={cx('mt-1 text-[16.5px] font-medium', done ? 'text-brand' : 'text-soft')}>{done ? 'Daily target achieved!' : `${inr(target - raised)} left today`}</p>}
      </div>
      <div className="flex flex-col items-end gap-2.5"><EditTarget /><Ring raised={raised} target={target} /></div>
    </section>
  );
}

const Loading = () => (
  <div aria-label="Loading" className="flex flex-col gap-4">
    <Skeleton className="h-14 w-3/5" /><Skeleton className="h-[298px]" /><Skeleton className="h-[54px]" /><Skeleton className="h-[134px]" />
    <div className="grid grid-cols-2 gap-3"><Skeleton className="h-[74px]" /><Skeleton className="h-[74px]" /></div>
  </div>
);
