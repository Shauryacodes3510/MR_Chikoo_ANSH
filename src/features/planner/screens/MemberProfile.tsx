import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Flame, Loader2, PartyPopper, RotateCcw } from 'lucide-react';
import ConfettiEffect from '../../../components/ConfettiEffect';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import DreamTiles from '../components/DreamTiles';
import { PlannerDialog } from '../components/OfferSheet';
import PageHead, { MoreButton, RoundAvatar } from '../components/PageHead';
import { ChunkyButton } from '../components/PlannerTabs';
import { BTN_MAIN, BTN_SOFT, Bar, GREEN_TEXT, goalTypeName } from '../components/Roadmap';
import { STICKY_BUTTON, STICKY_PLACE } from '../components/StepDetail';
import { plannerApi } from '../lib/api';
import { usePlannerBack } from '../lib/PlannerContext';
import { goalLevel, type MemberProfile as Profile, type ReportReason } from '../plannerTypes';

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

/** One group member: their place, their dreams, and a cheer. */
export default function MemberProfile({ userId, onBack, onCheered }: { userId: string; onBack: () => void; onCheered: (id: string) => void }) {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [cheering, setCheering] = useState(false);
  const [burst, setBurst] = useState(false);
  const endBurst = useCallback(() => setBurst(false), []);
  const [cheerError, setCheerError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [goalAt, setGoalAt] = useState<number | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const alive = useRef(true);
  usePlannerBack(true, onBack);

  const load = useCallback(async () => {
    setError('');
    try {
      const p = await plannerApi.member(userId);
      if (alive.current) setProfile(p);
    } catch (e) {
      if (alive.current) setError(messageOf(e));
    }
  }, [userId]);
  useEffect(() => { alive.current = true; void load(); return () => { alive.current = false; }; }, [load]);

  const cheer = async () => {
    if (!profile || cheering || profile.cheeredToday) return;
    setCheering(true);
    setCheerError('');
    try {
      await plannerApi.cheer(userId);
      onCheered(userId);
      if (!alive.current) return;
      setProfile({ ...profile, cheeredToday: true });
      setBurst(true);
      soundManager.play('cheer');
      haptic('complete');
    } catch (e) {
      if (alive.current) setCheerError(messageOf(e));
    } finally {
      if (alive.current) setCheering(false);
    }
  };

  const m = profile?.member;
  const first = m?.name.split(' ')[0] ?? '';
  const goal = goalAt === null ? null : profile?.goals[goalAt] ?? null;
  const facts = !profile || !m ? [] : [
    m.planned > 0 ? t('{percent}% of weekly tasks done', { percent: Math.round((m.done / m.planned) * 100) }) : t('No tasks planned this week'),
    ...(profile.stepsDone > 0 ? [profile.stepsDone === 1 ? t('1 step finished') : t('{count} steps finished', { count: profile.stepsDone })] : []),
  ];

  return (
    <div className="space-y-5">
      <PageHead title={t('Community')} onBack={onBack} right={m && !m.isMe && <MoreButton label={t('Report this profile')} onClick={() => setReporting(true)} />} />
      {profile && m ? (
        <>
          <ConfettiEffect active={burst} onComplete={endBurst} />
          <section className="flex items-center gap-4">
            <RoundAvatar name={m.name} avatarId={m.avatarId} avatarUrl={m.avatarUrl} size={92} className="ring-[3px] ring-[#C79BFA]" />
            <div className="min-w-0">
              <h2 className="font-display font-black text-[24px] leading-tight break-words">{m.name}</h2>
              <p className="mt-0.5 text-[16px] font-semibold">{m.rank ? t('Rank #{rank} this week', { rank: m.rank }) : t('Not ranked yet this week')}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[16px] font-semibold"><Flame size={20} className="fill-current text-amber-500" aria-hidden /> {m.streak === 1 ? t('1 day streak') : t('{count} day streak', { count: m.streak })}</p>
            </div>
          </section>
          <section>
            <h2 className="font-display font-black text-[23px] leading-tight break-words">{t("{name}'s dream board", { name: first })}</h2>
            <p className={`mt-0.5 mb-3 text-[15px] font-semibold ${MUTED}`}>{facts.join(' · ')}</p>
            {profile.goals.length === 0
              ? <p className={`${CARD} p-4 text-[14.5px] ${MUTED}`}>{t('No goals to show right now.')}</p>
              : <DreamTiles goals={profile.goals.map((g, i) => ({ id: String(i), type: g.type, title: g.title, level: goalLevel(g) }))} onOpen={(id) => { soundManager.play('click'); setGoalAt(Number(id)); setGoalOpen(true); }} />}
          </section>
          {!m.isMe && (
            <>
              <ChunkyButton className={STICKY_BUTTON} style={STICKY_PLACE} busy={cheering} disabled={cheering || profile.cheeredToday} onClick={() => void cheer()}>
                {!cheering && (profile.cheeredToday ? <Check size={21} strokeWidth={3.5} aria-hidden /> : <PartyPopper size={21} aria-hidden />)} {profile.cheeredToday ? t('You cheered today') : t('Cheer for {name}', { name: first })}
              </ChunkyButton>
              <p aria-live="polite" className={`!mt-2.5 text-center text-[13.5px] font-semibold ${cheerError ? 'text-rose-600 dark:text-rose-400' : MUTED}`}>{cheerError ? t(cheerError) : profile.cheeredToday ? t('You can cheer again tomorrow.') : t('One cheer a day. Make it count!')}</p>
            </>
          )}
          <PlannerDialog open={goalOpen} onClose={() => setGoalOpen(false)} title={goal?.title ?? ''}>
            {goal && (
              <div className="pb-4">
                <p className={`text-[15px] font-bold ${MUTED}`}>{goalTypeName(t, goal.type)}</p>
                <div className="mt-3 flex items-center gap-3"><Bar value={goalLevel(goal)} label={t('Goal progress')} /><span className={`shrink-0 font-display font-extrabold text-[15px] ${GREEN_TEXT}`}>{t('{percent}% overall', { percent: Math.round(goalLevel(goal) * 100) })}</span></div>
                {goal.currentStep && <p className="mt-3 text-[16px] font-semibold leading-snug break-words">{t('Now: {step}', { step: goal.currentStep })}</p>}
              </div>
            )}
          </PlannerDialog>
          <ReportSheet open={reporting} userId={userId} name={m.name} onClose={() => setReporting(false)} />
        </>
      ) : error ? (
        <section role="alert" className={`${CARD} p-5 text-center`}>
          <p className="font-display font-black text-[16px]">{t('This profile did not open')}</p>
          <p className={`mt-1 mb-4 text-[13.5px] ${MUTED}`}>{t(error)}</p>
          <button type="button" className={BTN_SOFT} onClick={() => void load()}><RotateCcw size={17} aria-hidden /> {t('Try again')}</button>
        </section>
      ) : (
        <div role="status" aria-label={t('Loading')} className="space-y-4 animate-pulse motion-reduce:animate-none">
          <div className={`${CARD} h-24`} />
          <div className={`${CARD} h-72`} />
        </div>
      )}
    </div>
  );
}
