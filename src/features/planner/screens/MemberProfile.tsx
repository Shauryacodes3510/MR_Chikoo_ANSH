import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Flag, Flame, ListChecks, Loader2, PartyPopper, RotateCcw, Route } from 'lucide-react';
import ConfettiEffect from '../../../components/ConfettiEffect';
import { FriendAvatar } from '../../../components/profile/FriendsPage';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { PlannerDialog } from '../components/OfferSheet';
import { BTN_MAIN, BTN_SOFT, Bar, FOCUS, goalTypeName } from '../components/Roadmap';
import { plannerApi } from '../lib/api';
import type { MemberProfile as Profile, ReportReason } from '../plannerTypes';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');

function ReportSheet({ open, userId, name, onClose }: { open: boolean; userId: string; name: string; onClose: () => void }) {
  const { t } = useTranslation();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  useEffect(() => { if (open) { setReason(null); setState('idle'); setError(''); } }, [open]);

  const reasons: { id: ReportReason; label: string }[] = [
    { id: 'contact_info', label: t('Shows a phone number, address or other contact details') },
    { id: 'rude', label: t('Rude or hurtful words') },
    { id: 'unsafe', label: t('Something unsafe or worrying') },
    { id: 'other', label: t('Something else') },
  ];

  const send = async () => {
    if (!reason || state === 'sending') return;
    setState('sending');
    setError('');
    try {
      await plannerApi.report(userId, reason);
      setState('sent');
    } catch (e) {
      setError(messageOf(e));
      setState('idle');
    }
  };

  return (
    <PlannerDialog
      open={open}
      onClose={onClose}
      title={state === 'sent' ? t('Thank you for telling us') : t('Report {name}', { name })}
      locked={state === 'sending'}
      footer={state === 'sent' ? (
        <button type="button" className={BTN_MAIN} onClick={onClose}>{t('Okay')}</button>
      ) : (
        <button type="button" className={BTN_MAIN} onClick={send} disabled={!reason || state === 'sending'}>
          {state === 'sending' && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Send report')}
        </button>
      )}
    >
      {state === 'sent' ? (
        <p role="status" className="text-[14.5px] leading-relaxed">
          {t('The Mr.Chikoo team will look at it. If something makes you feel unsafe, please also tell an adult you trust.')}
        </p>
      ) : (
        <>
          <p className={`mb-3 text-[14px] leading-relaxed ${MUTED}`}>{t('What is wrong? {name} will not be told that you reported.', { name })}</p>
          <div role="radiogroup" aria-label={t('What is wrong?')} className="space-y-2">
            {reasons.map((r) => (
              <label
                key={r.id}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl border flex items-center gap-3 cursor-pointer text-[14px] font-semibold leading-snug has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#8B35E8] ${
                  reason === r.id ? 'border-[#8B35E8] bg-[#8B35E8]/10' : 'border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#242424]'
                }`}
              >
                <input type="radio" name="planner-report" checked={reason === r.id} onChange={() => setReason(r.id)} className="w-5 h-5 shrink-0 accent-[#8B35E8]" />
                {r.label}
              </label>
            ))}
          </div>
          {error && <p role="alert" className="mt-3 text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t(error)}</p>}
        </>
      )}
    </PlannerDialog>
  );
}

/** One group member. Full page, opened from the Group. `userId` null = closed. */
export default function MemberProfile({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { t } = useTranslation();
  // Keeps the page filled while it slides away.
  const [shownId, setShownId] = useState(userId);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [cheering, setCheering] = useState(false);
  const [burst, setBurst] = useState(false);
  const [cheerError, setCheerError] = useState('');
  const [reporting, setReporting] = useState(false);
  const asked = useRef(0);

  const load = useCallback(async (id: string) => {
    const mine = ++asked.current;
    setProfile(null);
    setError('');
    setCheerError('');
    setCheering(false);
    setBurst(false);
    setReporting(false);
    try {
      const p = await plannerApi.member(id);
      if (mine === asked.current) setProfile(p);
    } catch (e) {
      if (mine === asked.current) setError(messageOf(e));
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    setShownId(userId);
    void load(userId);
  }, [userId, load]);
  useEffect(() => () => { asked.current += 1; }, []);

  const cheer = async () => {
    if (!profile || cheering || profile.cheeredToday) return;
    const mine = asked.current;
    setCheering(true);
    setCheerError('');
    try {
      await plannerApi.cheer(profile.member.userId);
      if (mine !== asked.current) return;
      setProfile({ ...profile, cheeredToday: true });
      setBurst(true);
      soundManager.play('cheer');
      haptic('complete');
    } catch (e) {
      if (mine === asked.current) setCheerError(messageOf(e));
    } finally {
      if (mine === asked.current) setCheering(false);
    }
  };

  const m = profile?.member;
  const stats = profile && m ? [
    { icon: <Flame size={20} className="text-amber-500" aria-hidden />, value: String(m.streak), label: t('Day streak') },
    { icon: <ListChecks size={20} className="text-[#8B35E8] dark:text-[#C79BFA]" aria-hidden />, value: `${m.done}/${m.planned}`, label: t('Tasks this week') },
    { icon: <Route size={20} className="text-[#10b981]" aria-hidden />, value: String(profile.stepsDone), label: t('Steps finished') },
  ] : [];

  return (
    <>
      <PlannerDialog open={!!userId} onClose={onClose} title={m?.name ?? t('Group member')} variant="page">
        {profile && m ? (
          <div className="relative space-y-4">
            <ConfettiEffect active={burst} />
            <section className={`${CARD} p-5 flex flex-col items-center text-center`}>
              <FriendAvatar size={88} card={{ avatar_url: m.avatarUrl, avatar_id: m.avatarId, display_name: m.name }} />
              <p className="mt-3 max-w-full font-display font-black text-[22px] leading-tight break-words">{m.name}</p>
              <p className={`mt-1 text-[13px] font-semibold ${MUTED}`}>
                {m.rank ? t('Number {rank} this week', { rank: m.rank }) : t('Not ranked yet this week')}
              </p>
              <dl className="mt-4 w-full grid grid-cols-3 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl bg-[#F7F8FA] dark:bg-[#2e2e2e] px-1.5 py-2.5 flex flex-col items-center">
                    {s.icon}
                    <dd className="mt-1 font-display font-black text-[18px] leading-none tabular-nums">{s.value}</dd>
                    <dt className={`order-last mt-1 text-[11.5px] font-semibold leading-tight ${MUTED}`}>{s.label}</dt>
                  </div>
                ))}
              </dl>
              {!m.isMe && (
                <div className="w-full mt-4">
                  <button type="button" className={BTN_MAIN} onClick={cheer} disabled={cheering || profile.cheeredToday}>
                    {cheering
                      ? <Loader2 size={18} className="animate-spin" aria-hidden />
                      : profile.cheeredToday ? <Check size={18} strokeWidth={3} aria-hidden /> : <PartyPopper size={18} aria-hidden />}
                    {profile.cheeredToday ? t('You cheered today') : t('Cheer')}
                  </button>
                  <p aria-live="polite" className={`mt-2.5 text-[12.5px] font-semibold ${cheerError ? 'text-rose-600 dark:text-rose-400' : MUTED}`}>
                    {cheerError ? t(cheerError) : profile.cheeredToday ? t('You can cheer again tomorrow.') : t('One cheer a day. Make it count!')}
                  </p>
                </div>
              )}
            </section>

            <section>
              <h3 className="mb-2.5 font-display font-black text-[18px]">{t('Goals')}</h3>
              {profile.goals.length === 0 ? (
                <p className={`${CARD} p-4 text-[14px] ${MUTED}`}>{t('No goals to show right now.')}</p>
              ) : (
                <ul className="space-y-3">
                  {profile.goals.map((g, i) => (
                    <li key={`${g.type}-${i}`} className={`${CARD} p-3 flex items-center gap-3`}>
                      <span aria-hidden className="w-[80px] h-[80px] shrink-0 rounded-2xl overflow-hidden">
                        <GoalPicture type={g.type} level={g.partsTotal ? g.partsDone / g.partsTotal : 0} size={80} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[12px] font-bold ${MUTED}`}>{goalTypeName(t, g.type)}</p>
                        <p className="font-display font-black text-[15.5px] leading-tight break-words">{g.title}</p>
                        {g.currentStep && (
                          <p className={`mt-1 text-[12.5px] font-semibold leading-snug break-words ${MUTED}`}>{t('Now: {step}', { step: g.currentStep })}</p>
                        )}
                        <div className="mt-2"><Bar value={g.partsTotal ? g.partsDone / g.partsTotal : 0} label={t('Goal progress')} /></div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {!m.isMe && (
              <button
                type="button"
                onClick={() => setReporting(true)}
                className={`mx-auto min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-[13px] font-bold cursor-pointer ${MUTED} ${FOCUS}`}
              >
                <Flag size={15} aria-hidden /> {t('Report this profile')}
              </button>
            )}
          </div>
        ) : error ? (
          <section role="alert" className={`${CARD} p-5 text-center`}>
            <p className="font-display font-black text-[16px]">{t('This profile did not open')}</p>
            <p className={`mt-1 mb-4 text-[13.5px] ${MUTED}`}>{t(error)}</p>
            <button type="button" className={BTN_SOFT} onClick={() => shownId && void load(shownId)}><RotateCcw size={17} aria-hidden /> {t('Try again')}</button>
          </section>
        ) : (
          <div role="status" aria-label={t('Loading')} className="space-y-4 animate-pulse motion-reduce:animate-none">
            <div className={`${CARD} h-72`} />
            <div className={`${CARD} h-28`} />
          </div>
        )}
      </PlannerDialog>
      {m && shownId && <ReportSheet open={!!userId && reporting} userId={m.userId} name={m.name} onClose={() => setReporting(false)} />}
    </>
  );
}
