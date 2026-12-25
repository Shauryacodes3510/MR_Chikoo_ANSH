import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Eye, EyeOff, Flame, Loader2, LogOut, PartyPopper, RotateCcw } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { FriendAvatar } from '../../../components/profile/FriendsPage';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { PlannerDialog } from '../components/OfferSheet';
import { BTN_MAIN, BTN_SOFT, FOCUS, formatDay, goalTypeName } from '../components/Roadmap';
import { PlannerApiError, plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import { DREAMS } from '../lib/dreams';
import { GOAL_TYPES, type GoalType, type GroupMember, type PlannerGroup } from '../plannerTypes';
import MemberProfile from './MemberProfile';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');

function addDays(day: string, n: number): string {
  const d = new Date(`${day.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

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

function MemberRow({ m, onOpen }: { m: GroupMember; onOpen: () => void }) {
  const { t } = useTranslation();
  const medal = m.rank === 1 ? 'bg-amber-400 text-amber-950' : m.rank === 2 ? 'bg-slate-300 text-slate-800' : m.rank === 3 ? 'bg-orange-300 text-orange-950' : '';
  return (
    <li>
      <button
        type="button"
        onClick={() => { soundManager.play('click'); onOpen(); }}
        className={`w-full min-h-[64px] px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer active:scale-[0.99] transition ${FOCUS} ${
          m.isMe ? 'rounded-2xl border-2 border-[#8B35E8] bg-[#f3eafd] dark:bg-[#8B35E8]/20' : CARD
        }`}
      >
        <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-display font-black text-[14px] tabular-nums ${medal || MUTED}`}>
          <span className="sr-only">{m.rank ? t('Number {rank}', { rank: m.rank }) : t('Not ranked yet')}</span>
          <span aria-hidden>{m.rank ?? '·'}</span>
        </span>
        <FriendAvatar size={42} card={{ avatar_url: m.avatarUrl, avatar_id: m.avatarId, display_name: m.name }} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="font-display font-extrabold text-[14.5px] truncate">{m.name}</span>
            {m.isMe && <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[#8B35E8] text-white text-[10.5px] font-black leading-none">{t('You')}</span>}
          </span>
          {m.goalTitle && <span className={`block text-[12px] font-semibold truncate ${MUTED}`}>{m.goalTitle}</span>}
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-[13.5px] font-black tabular-nums">
            <span aria-hidden>{m.done}/{m.planned}</span>
            <span className="sr-only">{t('{done} of {total} tasks this week', { done: m.done, total: m.planned })}</span>
          </span>
          <span className="mt-0.5 flex items-center justify-end gap-0.5 text-[12px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            <Flame size={13} aria-hidden /><span className="sr-only">{t('Day streak')}</span> {m.streak}
          </span>
        </span>
        <ChevronRight size={16} className={`shrink-0 ${MUTED}`} aria-hidden />
      </button>
    </li>
  );
}

function ListView({ onLeft, onNotMember }: { onLeft: () => Promise<void>; onNotMember: () => void }) {
  const { t, language } = useTranslation();
  const { home } = usePlanner();
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [group, setGroup] = useState<PlannerGroup | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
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

  const leave = async () => {
    if (leaveBusy) return;
    setLeaveBusy(true);
    setLeaveError('');
    try {
      await plannerApi.leave();
      setLeaving(false);
      await onLeft();
    } catch (e) {
      setLeaveError(messageOf(e));
      setLeaveBusy(false);
    }
  };

  const members = group ? [...group.members].sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9)) : [];
  const ranked = members.filter((m) => m.rank !== null);
  const unranked = members.filter((m) => m.rank === null);
  const onlyMe = goal === null && members.length === 1 && members[0].isMe;
  const short = { day: 'numeric', month: 'short' } as const;

  return (
    <div className="space-y-4">
      {home.group.cheersToday > 0 && (
        <p className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 flex items-center gap-2.5 font-display font-extrabold text-[14.5px]">
          <PartyPopper size={19} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          {home.group.cheersToday === 1 ? t('Someone cheered for you today!') : t('{count} people cheered for you today!', { count: home.group.cheersToday })}
        </p>
      )}

      <div role="group" aria-label={t('Filter by goal')} className="-mx-4 px-4 py-1 flex gap-2 overflow-x-auto scrollbar-hide">
        {[null, ...GOAL_TYPES].map((g) => {
          const Icon = g ? DREAMS[g].icon : null;
          const on = goal === g;
          return (
            <button
              key={g ?? 'all'}
              type="button"
              aria-pressed={on}
              onClick={() => { soundManager.play('click'); setGoal(g); }}
              className={`shrink-0 min-h-[44px] px-3.5 rounded-full border flex items-center gap-1.5 font-display font-extrabold text-[13px] cursor-pointer ${FOCUS} ${
                on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-slate-700'
              }`}
            >
              {Icon && <Icon size={15} aria-hidden />} {g ? goalTypeName(t, g) : t('Everyone')}
            </button>
          );
        })}
      </div>

      {error ? (
        <section role="alert" className={`${CARD} p-5 text-center`}>
          <p className="font-display font-black text-[16px]">{t('The group did not load')}</p>
          <p className={`mt-1 mb-4 text-[13.5px] ${MUTED}`}>{t(error)}</p>
          <button type="button" className={BTN_SOFT} onClick={() => void load(goal)}><RotateCcw size={17} aria-hidden /> {t('Try again')}</button>
        </section>
      ) : !group ? (
        <div role="status" aria-label={t('Loading the group')} className="space-y-2.5 animate-pulse motion-reduce:animate-none">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`${CARD} h-16`} />)}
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
            <h3 className="font-display font-black text-[18px]">{t("This week's ranking")}</h3>
            <p className={`mt-0.5 text-[12.5px] font-semibold leading-snug ${MUTED}`}>
              {t('Monday to Sunday, {from} to {to}', { from: formatDay(group.weekStart, language, short), to: formatDay(addDays(group.weekStart, 6), language, short) })}
            </p>
            <p className={`mt-1 text-[12.5px] leading-snug ${MUTED}`}>
              {t('Your place comes from how many of your planned tasks you finish, so small plans can win too.')}
            </p>
          </section>
          {ranked.length > 0
            ? <ol className="space-y-2.5">{ranked.map((m) => <MemberRow key={m.userId} m={m} onOpen={() => setOpenId(m.userId)} />)}</ol>
            : <p className={`${CARD} p-4 text-[14px] leading-snug`}>{t('No one is ranked yet this week. The race is wide open!')}</p>}
          {unranked.length > 0 && (
            <section>
              <h3 className="font-display font-black text-[15px]">{t('Not ranked yet')}</h3>
              <p className={`mt-0.5 mb-2.5 text-[12.5px] font-semibold ${MUTED}`}>{t('3 planned tasks needed in this week.')}</p>
              <ul className="space-y-2.5">{unranked.map((m) => <MemberRow key={m.userId} m={m} onOpen={() => setOpenId(m.userId)} />)}</ul>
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

      <button
        type="button"
        onClick={() => { setLeaveError(''); setLeaveBusy(false); setLeaving(true); }}
        className={`mx-auto min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-[13px] font-bold cursor-pointer ${MUTED} ${FOCUS}`}
      >
        <LogOut size={15} aria-hidden /> {t('Leave the group')}
      </button>

      <MemberProfile userId={openId} onClose={() => setOpenId(null)} />
      <PlannerDialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title={t('Leave the group?')}
        locked={leaveBusy}
        footer={(
          <div className="space-y-3">
            <button type="button" className={BTN_MAIN} onClick={() => setLeaving(false)} disabled={leaveBusy}>{t('Stay in the group')}</button>
            <button type="button" className={BTN_SOFT} onClick={leave} disabled={leaveBusy}>
              {leaveBusy && <Loader2 size={18} className="animate-spin" aria-hidden />} {t('Yes, leave')}
            </button>
          </div>
        )}
      >
        <p className="text-[14.5px] leading-relaxed">{t('Others stop seeing you right away. Your goals, tasks and streak stay safe, and you can join again later.')}</p>
        {leaveError && <p role="alert" className="mt-3 text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t(leaveError)}</p>}
      </PlannerDialog>
    </div>
  );
}

/** Full page over the planner. */
export default function Group({ open = true, onClose }: { open?: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { home, reload } = usePlanner();
  // What the group routes told us wins until home is fresh again.
  const [joined, setJoined] = useState(home.group.joined);
  useEffect(() => { setJoined(home.group.joined); }, [home.group.joined]);

  const refresh = async (now: boolean) => {
    setJoined(now);
    try { await reload(); } catch { /* the group itself already changed */ }
  };

  return (
    <PlannerDialog open={open} onClose={onClose} title={t('Community')} variant="page">
      {joined
        ? <ListView onLeft={() => refresh(false)} onNotMember={() => void refresh(false)} />
        : <JoinView onJoined={() => refresh(true)} />}
    </PlannerDialog>
  );
}
