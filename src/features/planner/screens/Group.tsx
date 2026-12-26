import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, ChevronRight, Crown, Eye, EyeOff, Flame, Loader2, LogOut, PartyPopper, RotateCcw } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { PlannerDialog } from '../components/OfferSheet';
import PageHead, { MoreButton, RoundAvatar } from '../components/PageHead';
import { BTN_MAIN, BTN_SOFT, FOCUS, PURPLE_TEXT, formatDay, goalTypeName } from '../components/Roadmap';
import { PlannerApiError, plannerApi } from '../lib/api';
import { addDays } from '../lib/dates';
import { usePlanner } from '../lib/PlannerContext';
import { DREAMS } from '../lib/dreams';
import { GOAL_TYPES, type GoalType, type GroupMember, type PlannerGroup } from '../plannerTypes';
import MemberProfile from './MemberProfile';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');

/* ── Join ────────────────────────────────────────────────────────────────── */

function JoinView({ onJoined }: { onJoined: () => Promise<void> }) {
  const { t } = useTranslation();
  const [who, setWho] = useState<'adult' | 'parent' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const seen = [
    t('Your Mr.Chikoo name and picture'),
    t('Your goals and the step you are on'),
    t('A drawn picture of each goal'),
    t('Your streak and how many steps you finished'),
    t('How many tasks you planned and finished this week, and your place in the ranking'),
  ];
  const hidden = [
    t('Your email, phone number and login'),
    t('Your school, class and age'),
    t('Your own photos'),
    t('Your answers to the 4 questions'),
    t('Your daily tasks'),
    t('Any goal you set to "Only me"'),
  ];

  const join = async () => {
    if (!who || busy) return;
    setBusy(true);
    setError('');
    try {
      await plannerApi.join({ adult: who === 'adult', parentOk: who === 'parent' });
      soundManager.play('complete');
      haptic('complete');
      await onJoined();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };

  const options = [
    { id: 'adult' as const, title: t('I am 18 or older'), text: t('I have read what others can see.') },
    { id: 'parent' as const, title: t('My parent or guardian says okay'), text: t('We read this page together, and they agree that I join the group.') },
  ];

  return (
    <div className="space-y-4">
      <section className="flex items-center gap-3">
        <ChikooMascot pose="waving" size="md" animate={!isPerfLite()} className="shrink-0" />
        <div className="min-w-0">
          <h3 className="font-display font-black text-[20px] leading-tight">{t('Grow together')}</h3>
          <p className={`mt-1 text-[14px] leading-snug ${MUTED}`}>{t('See what others are working on, cheer for them and get cheers back. There is no chat.')}</p>
        </div>
      </section>

      <section className={`${CARD} p-4`}>
        <h3 className="font-display font-black text-[16px] flex items-center gap-2"><Eye size={18} className="text-[#10b981]" aria-hidden /> {t('Group members will see')}</h3>
        <ul className="mt-2.5 space-y-2 list-disc pl-5 marker:text-[#10b981] text-[14px] leading-snug">{seen.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className={`${CARD} p-4`}>
        <h3 className="font-display font-black text-[16px] flex items-center gap-2"><EyeOff size={18} className="text-rose-500" aria-hidden /> {t('They will never see')}</h3>
        <ul className="mt-2.5 space-y-2 list-disc pl-5 marker:text-rose-400 text-[14px] leading-snug">{hidden.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <div role="radiogroup" aria-label={t('Who says yes?')} className="space-y-2.5">
        {options.map((o) => (
          <label
            key={o.id}
            className={`px-4 py-3 rounded-2xl border flex items-start gap-3 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#8B35E8] ${
              who === o.id ? 'border-[#8B35E8] bg-[#8B35E8]/10' : 'border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#242424]'
            }`}
          >
            <input type="radio" name="planner-join" checked={who === o.id} onChange={() => setWho(o.id)} className="mt-0.5 w-5 h-5 shrink-0 accent-[#8B35E8]" />
            <span>
              <span className="block text-[14.5px] font-bold leading-snug">{o.title}</span>
              <span className={`block mt-0.5 text-[12.5px] leading-snug ${MUTED}`}>{o.text}</span>
            </span>
          </label>
        ))}
      </div>

      {error && <p role="alert" className="text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t(error)}</p>}
      <button type="button" className={BTN_MAIN} onClick={join} disabled={!who || busy}>
        {busy && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Join the group')}
      </button>
      <p className={`text-center text-[12.5px] leading-snug ${MUTED}`}>{t('You can leave any time. Then nobody in the group sees you any more.')}</p>
    </div>
  );
}

/* ── List ────────────────────────────────────────────────────────────────── */

const percent = (m: GroupMember) => (m.planned > 0 ? Math.round((m.done / m.planned) * 100) : 0);
const YouPill = () => { const { t } = useTranslation(); return <span className="shrink-0 px-2 py-0.5 rounded-lg bg-[#8B35E8] text-white text-[12px] font-black leading-tight">{t('You')}</span>; };

function CheerButton({ m, busy, onCheer }: { m: GroupMember; busy: boolean; onCheer: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      disabled={m.cheered || busy}
      onClick={onCheer}
      aria-label={`${m.cheered ? t('Cheered') : t('Cheer')}: ${m.name}`}
      className={`shrink-0 min-h-[44px] px-2.5 rounded-xl border-2 flex items-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer active:scale-95 transition disabled:cursor-default ${FOCUS} ${
        m.cheered ? 'bg-[#8FF0C4] border-[#8FF0C4] text-[#06301F]' : 'border-[#8B35E8] dark:border-[#B97CFF]'}`}
    >
      {busy ? <Loader2 size={17} className="animate-spin" aria-hidden /> : m.cheered ? <Check size={17} strokeWidth={3.5} aria-hidden /> : <PartyPopper size={17} className={PURPLE_TEXT} aria-hidden />}
      {m.cheered ? t('Cheered') : t('Cheer')}
    </button>
  );
}

function MemberRow({ m, race, busy, onOpen, onCheer }: { m: GroupMember; /** A full ranking: percent and a cheer button. */ race: boolean; busy: boolean; onOpen: () => void; onCheer: () => void }) {
  const { t } = useTranslation();
  const medal = m.rank === 1 ? 'bg-amber-400 text-amber-950' : m.rank === 2 ? 'bg-slate-300 text-slate-800' : m.rank === 3 ? 'bg-orange-300 text-orange-950' : '';
  const under = m.goalTitle ?? (m.goalTypes[0] ? goalTypeName(t, m.goalTypes[0]) : '');
  return (
    <li className={`min-h-[72px] rounded-2xl flex items-center pr-3 ${m.isMe ? 'border-2 border-[#8B35E8] dark:border-[#B97CFF] bg-[#F1E7FE] dark:bg-[#2F1D47]' : CARD}`}>
      <button type="button" onClick={() => { soundManager.play('click'); onOpen(); }} className={`flex-1 min-w-0 self-stretch pl-2.5 pr-2 py-2.5 flex items-center gap-2.5 text-left cursor-pointer rounded-2xl ${FOCUS} !outline-offset-[-3px]`}>
        {m.rank !== null && (
          <span className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center font-display font-black text-[16px] tabular-nums ${medal}`}>
            <span className="sr-only">{t('Number {rank}', { rank: m.rank })}</span><span aria-hidden>{m.rank}</span>
          </span>
        )}
        <RoundAvatar name={m.name} avatarId={m.avatarId} avatarUrl={m.avatarUrl} size={46} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5"><span className="font-display font-extrabold text-[16px] leading-tight truncate py-0.5">{m.name}</span>{m.isMe && <YouPill />}</span>
          {under && <span className={`block text-[13.5px] font-semibold truncate ${MUTED}`}>{under}</span>}
        </span>
        {race ? (
          <span className={`shrink-0 font-display font-black text-[16px] tabular-nums ${PURPLE_TEXT}`}>{percent(m)}%<span className="sr-only"> {t('{done} of {total} tasks this week', { done: m.done, total: m.planned })}</span></span>
        ) : (
          <>
            <span className="shrink-0 text-right">
              <span className="block font-display font-black text-[15px] tabular-nums"><span aria-hidden>{m.done}/{m.planned}</span><span className="sr-only">{t('{done} of {total} tasks this week', { done: m.done, total: m.planned })}</span></span>
              <span className="flex items-center justify-end gap-1 text-[14px] font-bold text-amber-700 dark:text-amber-400 tabular-nums"><Flame size={15} aria-hidden /><span className="sr-only">{t('Day streak')}</span> {m.streak}</span>
            </span>
            <ChevronRight size={20} className="shrink-0 -mr-1.5" aria-hidden />
          </>
        )}
      </button>
      {race && !m.isMe && <CheerButton m={m} busy={busy} onCheer={onCheer} />}
    </li>
  );
}

const Star = ({ className }: { className: string }) => <svg viewBox="0 0 20 20" aria-hidden className={`absolute fill-amber-300 ${className}`}><path d="M10 0c1 6 4 9 10 10-6 1-9 4-10 10C9 14 6 11 0 10 6 9 9 6 10 0z" /></svg>;
const PLACES = [
  { size: 74, ring: 'ring-[#B9BECB]', block: 'h-[70px] bg-gradient-to-b from-[#C3C7D4] to-[#7C8193]' },
  { size: 90, ring: 'ring-[#FFC928]', block: 'h-[98px] bg-gradient-to-b from-[#FFD84D] to-[#E0A106]' },
  { size: 70, ring: 'ring-[#F0A07A]', block: 'h-[64px] bg-gradient-to-b from-[#F0A07A] to-[#B4623C]' },
];

/** Second, first, third. */
function Podium({ top, onOpen }: { top: GroupMember[]; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  return (
    <div className="relative mt-3">
      <Star className="w-4 left-[27%] top-2" /><Star className="w-4 right-[25%] top-3" /><Star className="w-3 left-1 bottom-24" /><Star className="w-4 right-1 bottom-20" />
      <ol className="px-1 flex items-end">
        {top.map((m, place) => { const i = [1, 0, 2][place]; return (
          <li key={m.userId} className={`min-w-0 ${i === 1 ? 'flex-[1.15]' : 'flex-1'}`} style={{ order: i }}>
            <button type="button" onClick={() => { soundManager.play('click'); onOpen(m.userId); }} className={`w-full flex flex-col items-center cursor-pointer rounded-2xl active:scale-[0.98] transition ${FOCUS}`}>
              {i === 1 && <Crown size={34} strokeWidth={2} className="-mb-0.5 fill-[#FFC928] text-[#C98A00]" aria-hidden />}
              <RoundAvatar name={m.name} avatarId={m.avatarId} avatarUrl={m.avatarUrl} size={PLACES[i].size} className={`ring-[3.5px] ${PLACES[i].ring}`} />
              <span className="mt-2 max-w-full px-1 font-display font-extrabold text-[16px] leading-tight truncate py-0.5">{m.name.split(' ')[0]}</span>
              {m.isMe && <YouPill />}
              <span className={`mb-2 font-display font-black text-[16.5px] tabular-nums ${PURPLE_TEXT}`}>{percent(m)}%</span>
              <motion.span
                className={`w-full origin-bottom rounded-t-2xl flex items-center justify-center font-display font-black text-white [text-shadow:0_2px_2px_rgb(0_0_0/0.35)] ${i === 1 ? 'text-[44px]' : 'text-[34px]'} ${PLACES[i].block}`}
                initial={reduced || isPerfLite() ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ type: 'spring', damping: 16, stiffness: 190, delay: [0.12, 0.24, 0][i] }}
              >
                <span className="sr-only">{t('Number {rank}', { rank: m.rank ?? i + 1 })}</span><span aria-hidden>{m.rank}</span>
              </motion.span>
            </button>
          </li>
        ); })}
      </ol>
      <span aria-hidden className="block h-3.5 rounded-full bg-gradient-to-b from-[#A3A8B8] to-[#6A6F80]" />
    </div>
  );
}

function ListView({ hidden, group, error, goal, setGoal, load, cheering, onCheer, onOpen }: {
  hidden: boolean; group: PlannerGroup | null; error: string; goal: GoalType | null; setGoal: (g: GoalType | null) => void; load: () => void;
  cheering: string | null; onCheer: (m: GroupMember) => void; onOpen: (id: string) => void;
}) {
  const { t, language } = useTranslation();
  const { home } = usePlanner();
  const [more, setMore] = useState(false);

  // The person's own kinds of dreams first, the others behind More.
  const first = [...new Set<GoalType>([...home.goals.filter((g) => g.status === 'active').map((g) => g.type), 'startup', 'studies'])].slice(0, 2);
  const others = GOAL_TYPES.filter((g) => !first.includes(g));
  const pick = (g: GoalType | null) => { soundManager.play('click'); haptic('tap'); setMore(false); setGoal(g); };
  const chip = (on: boolean) => `shrink-0 min-h-[46px] px-3 rounded-full border flex items-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer transition ${FOCUS} ${
    on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-white/15'}`;
  const typeChip = (g: GoalType) => {
    const Icon = DREAMS[g].icon;
    return <button key={g} type="button" aria-pressed={goal === g} onClick={() => pick(g)} className={chip(goal === g)}><Icon size={17} aria-hidden /> {goalTypeName(t, g)}</button>;
  };
  const far = goal && others.includes(goal) ? goal : null;

  const members = group ? [...group.members].sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9)) : [];
  const ranked = members.filter((m) => m.rank !== null);
  const unranked = members.filter((m) => m.rank === null);
  const podium = ranked.length >= 3;
  const onlyMe = goal === null && members.length === 1 && members[0].isMe;
  const row = (m: GroupMember) => <MemberRow key={m.userId} m={m} race={podium && m.rank !== null} busy={cheering === m.userId} onOpen={() => onOpen(m.userId)} onCheer={() => onCheer(m)} />;
  const dates = (start: string) => {
    const end = addDays(start, 6);
    const short = { day: 'numeric', month: 'short' } as const;
    return `${formatDay(start, language, start.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : short)}–${formatDay(end, language, short)}`;
  };

  return (
    <div className="space-y-4" hidden={hidden}>
      {home.group.cheersToday > 0 && (
        <p className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 flex items-center gap-2.5 font-display font-extrabold text-[14.5px]">
          <PartyPopper size={19} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          {home.group.cheersToday === 1 ? t('Someone cheered for you today!') : t('{count} people cheered for you today!', { count: home.group.cheersToday })}
        </p>
      )}

      <div role="group" aria-label={t('Filter by goal')}>
        <div className="-mx-4 px-4 py-1 flex gap-1.5 overflow-x-auto scrollbar-hide">
          <button type="button" aria-pressed={goal === null} onClick={() => pick(null)} className={chip(goal === null)}>{t('Everyone')}</button>
          {first.map(typeChip)}
          <button type="button" aria-expanded={more} onClick={() => { soundManager.play('click'); setMore(!more); }} className={chip(!!far)}>{far ? goalTypeName(t, far) : t('More')} <ChevronDown size={18} strokeWidth={2.75} aria-hidden className={`transition-transform motion-reduce:transition-none ${more ? 'rotate-180' : ''}`} /></button>
        </div>
        {more && <div className={`${CARD} mt-2 p-3 flex flex-wrap gap-2`}>{others.map(typeChip)}</div>}
      </div>

      {error ? (
        <section role="alert" className={`${CARD} p-5 text-center`}>
          <p className="font-display font-black text-[16px]">{t('The group did not load')}</p>
          <p className={`mt-1 mb-4 text-[13.5px] ${MUTED}`}>{t(error)}</p>
          <button type="button" className={BTN_SOFT} onClick={load}><RotateCcw size={17} aria-hidden /> {t('Try again')}</button>
        </section>
      ) : !group ? (
        <div role="status" aria-label={t('Loading the group')} className="space-y-2.5 animate-pulse motion-reduce:animate-none">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`${CARD} h-[72px]`} />)}
        </div>
      ) : members.length === 0 ? (
        <section className={`${CARD} p-6 flex flex-col items-center text-center gap-2`}>
          <ChikooMascot pose="encouraging" size="md" animate={!isPerfLite()} />
          <p className="font-display font-black text-[17px]">{t('Nobody is here yet')}</p>
          <p className={`text-[14px] ${MUTED}`}>{goal ? t('No one in the group has this goal right now. Try another one.') : t('Real people only, so it starts small. Come back soon.')}</p>
        </section>
      ) : (
        <>
          <section>
            <h2 className="font-display font-black text-[22px] leading-tight">{podium ? t("This week's top 3") : t("This week's ranking")}</h2>
            <p className={`mt-0.5 text-[15px] font-semibold ${MUTED}`}>{dates(group.weekStart)}</p>
            {podium && <Podium top={ranked.slice(0, 3)} onOpen={onOpen} />}
            <p className={`mt-1.5 text-[14px] font-semibold leading-snug ${podium ? 'text-center' : ''} ${MUTED}`}>{t('Ranked by the share of planned tasks completed.')}</p>
          </section>
          {podium ? ranked.length > 3 && (
            <section>
              <h2 className="mb-2.5 font-display font-black text-[20px]">{t('Weekly rankings')}</h2>
              <ol className="space-y-2">{ranked.slice(3).map(row)}</ol>
            </section>
          ) : ranked.length > 0 ? <ol className="space-y-2">{ranked.map(row)}</ol>
            : <p className={`${CARD} p-4 text-[14.5px] leading-snug`}>{t('No one is ranked yet this week. The race is wide open!')}</p>}
          {unranked.length > 0 && (
            <section>
              <h2 className="font-display font-black text-[20px]">{t('Not ranked yet')}</h2>
              <p className={`mt-0.5 mb-2.5 text-[14.5px] font-semibold ${MUTED}`}>{t('Plan at least 3 tasks this week to rank.')}</p>
              <ul className="space-y-2">{unranked.map(row)}</ul>
            </section>
          )}
          {onlyMe && (
            <section className={`${CARD} p-5 flex flex-col items-center text-center gap-2`}>
              <ChikooMascot pose="encouraging" size="md" animate={!isPerfLite()} />
              <p className="font-display font-black text-[17px]">{t('You are the first one here')}</p>
              <p className={`text-[14px] leading-snug ${MUTED}`}>{t('Every group starts with one person. Others appear here when they join.')}</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Members({ onBack, onLeft, onNotMember }: { onBack: () => void; onLeft: () => Promise<void>; onNotMember: () => void }) {
  const { t } = useTranslation();
  const { notify } = usePlanner();
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [group, setGroup] = useState<PlannerGroup | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [cheering, setCheering] = useState<string | null>(null);
  const [menu, setMenu] = useState<'closed' | 'menu' | 'leave'>('closed');
  const [leaveBusy, setLeaveBusy] = useState(false);
  const [leaveError, setLeaveError] = useState('');
  const asked = useRef(0);
  const notMember = useRef(onNotMember);
  notMember.current = onNotMember;

  const load = useCallback(async (g: GoalType | null) => {
    const mine = ++asked.current;
    setError('');
    setGroup(null);
    try {
      const out = await plannerApi.group(g ?? undefined);
      if (mine === asked.current) setGroup(out);
    } catch (e) {
      if (mine !== asked.current) return;
      if (e instanceof PlannerApiError && e.code === 'not_member') notMember.current();
      else setError(messageOf(e));
    }
  }, []);
  useEffect(() => { void load(goal); return () => { asked.current += 1; }; }, [goal, load]);

  // A person's page starts at its top, and going back shows the list where it was.
  const root = useRef<HTMLDivElement>(null);
  const listTop = useRef(0);
  const page = () => root.current?.closest('.overflow-y-auto');
  const open = (id: string) => { listTop.current = page()?.scrollTop ?? 0; setOpenId(id); };
  const close = useCallback(() => setOpenId(null), []);
  useLayoutEffect(() => { page()?.scrollTo({ top: openId ? 0 : listTop.current }); }, [openId]);

  const cheered = useCallback((id: string) => setGroup((g) => g && { ...g, members: g.members.map((m) => (m.userId === id ? { ...m, cheered: true } : m)) }), []);
  const cheer = async (m: GroupMember) => {
    if (cheering || m.cheered) return;
    setCheering(m.userId);
    try {
      await plannerApi.cheer(m.userId);
      cheered(m.userId);
      soundManager.play('cheer');
      haptic('complete');
    } catch (e) {
      notify(t(messageOf(e)));
    } finally {
      setCheering(null);
    }
  };
  const leave = async () => {
    if (leaveBusy) return;
    setLeaveBusy(true);
    setLeaveError('');
    try {
      await plannerApi.leave();
      setMenu('closed');
      await onLeft();
    } catch (e) {
      setLeaveError(messageOf(e));
      setLeaveBusy(false);
    }
  };

  return (
    <div ref={root} className="font-sans">
      {openId ? <MemberProfile key={openId} userId={openId} onBack={close} onCheered={cheered} />
        : <div className="mb-4"><PageHead title={t('Community')} onBack={onBack} right={<MoreButton label={t('More')} onClick={() => { setLeaveError(''); setMenu('menu'); }} />} /></div>}
      <ListView hidden={!!openId} group={group} error={error} goal={goal} setGoal={setGoal} load={() => void load(goal)} cheering={cheering} onCheer={(m) => void cheer(m)} onOpen={open} />

      <PlannerDialog open={menu !== 'closed'} onClose={() => setMenu('closed')} title={menu === 'leave' ? t('Leave the group?') : t('Community')} locked={leaveBusy}>
        {menu === 'leave' ? (
          <div className="space-y-3 pb-4">
            <p className="text-[14.5px] leading-relaxed">{t('Others stop seeing you right away. Your goals, tasks and streak stay safe, and you can join again later.')}</p>
            {leaveError && <p role="alert" className="text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t(leaveError)}</p>}
            <button type="button" className={BTN_MAIN} onClick={() => setMenu('closed')} disabled={leaveBusy}>{t('Stay in the group')}</button>
            <button type="button" className={BTN_SOFT} onClick={() => void leave()} disabled={leaveBusy}>{leaveBusy && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Yes, leave')}</button>
          </div>
        ) : (
          <div className="space-y-4 pb-4">
            <p className="text-[14.5px] leading-relaxed">{t('Your place comes from how many of your planned tasks you finish, so small plans can win too.')}</p>
            <button type="button" className={BTN_SOFT} onClick={() => setMenu('leave')}><LogOut size={17} aria-hidden /> {t('Leave the group')}</button>
          </div>
        )}
      </PlannerDialog>
    </div>
  );
}

/** The community page inside Me. */
export default function Community({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { home, reload } = usePlanner();
  // What the group routes told us wins until home is fresh again.
  const [joined, setJoined] = useState(home.group.joined);
  useEffect(() => { setJoined(home.group.joined); }, [home.group.joined]);

  const refresh = async (now: boolean) => {
    setJoined(now);
    try { await reload(); } catch { /* the group itself already changed */ }
  };

  return joined
    ? <Members onBack={onBack} onLeft={() => refresh(false)} onNotMember={() => void refresh(false)} />
    : <div className="space-y-4 font-sans"><PageHead title={t('Community')} onBack={onBack} /><JoinView onJoined={() => refresh(true)} /></div>;
}
