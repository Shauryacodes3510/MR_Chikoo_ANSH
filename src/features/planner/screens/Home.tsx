import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight, Clock, Flame, Plus, RotateCcw, Sparkles, Users, Video } from 'lucide-react';
import { FriendAvatar } from '../../../components/profile/FriendsPage';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { REWARDS_ENABLED } from '../../../lib/features';
import { haptic } from '../../../lib/haptics';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { isLearnHostWeb } from '../../../lib/mainSite';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { safeFirstName } from '../board/boardTypes';
import { contestOpen } from '../contest';
import ChikooArt from '../components/ChikooArt';
import { useDeadlineText } from '../components/DeadlinePicker';
import DeadlineOver from '../components/DeadlineOver';
import FitPicture from '../components/FitPicture';
import { ChunkyButton } from '../components/PlannerTabs';
import { plannerApi } from '../lib/api';
import { canBuyPlannerHere } from '../lib/payment';
import { usePlanner } from '../lib/PlannerContext';
import { Ornament, SantaGift } from '../winter/Winter';
import { FREE_WEEKLY_TASKS, MAX_TASKS_WITH_EXTRA, type GroupMember, type PlannerTask } from '../plannerTypes';

const LOCALES: Record<string, string> = { hi: 'hi-IN', mr: 'mr-IN' };
const DAY_LETTERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SECTION = 'border-t border-[#DFE4EE] dark:border-slate-800 pt-4';
export const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]';

/** 'YYYY-MM-DD' to "Friday". Read as a plain date, so the phone's time zone cannot shift it. */
function weekdayName(day: string, language: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  try {
    return d.toLocaleDateString(LOCALES[language] ?? 'en-IN', { weekday: 'long', timeZone: 'UTC' });
  } catch {
    return day;
  }
}

const CARD_TITLE = 'font-display font-black text-[25px] leading-[1.15] tracking-tight break-words';
const HEADING = 'font-display font-black text-[20px] tracking-tight leading-tight';
const LINK = 'min-h-[44px] rounded-xl px-3 font-display font-extrabold text-[15px] text-[#7A28D3] dark:text-purple-300 cursor-pointer';
const BIG = 'w-full !min-h-[56px] !text-[18px]';

/** One line that opens something. */
function Row({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`w-full min-h-[52px] px-1 flex items-center gap-2 border-b border-[#DFE4EE] dark:border-slate-800 text-left font-display font-extrabold text-[16px] leading-snug cursor-pointer ${RING}`}>
      <span className="flex-1 min-w-0 break-words">{children}</span>
      <ChevronRight size={20} strokeWidth={2.6} className="shrink-0 text-[#8B35E8] dark:text-purple-300" aria-hidden />
    </button>
  );
}

/** "Tomorrow" or "Next, on Friday", with the task. */
function NextLine() {
  const { t, language } = useTranslation();
  const { home: { next, today } } = usePlanner();
  if (!next) return null;
  return <>{next.day === shiftDay(today, 1) ? t('Tomorrow') : t('Next, on {day}', { day: weekdayName(next.day, language) })}: {next.title}</>;
}

function shiftDay(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function Bar({ share, className = '' }: { share: number; className?: string }) {
  return (
    <span aria-hidden className={`block h-3 rounded-full bg-[#DDE1EA] dark:bg-[#3a3a3a] overflow-hidden ${className}`}>
      <span className="block h-full rounded-full bg-[#8B35E8] dark:bg-[#A65BF5] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.min(1, share) * 100}%` }} />
    </span>
  );
}

/* ── Streak: Chikoo keeps the fire ───────────────────────────────────────── */

function StreakCard({ doneToday }: { doneToday: boolean }) {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const { streak, today, week } = home;
  const monday = shiftDay(today, -((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7));
  // The streak also counts lessons, so its own days are lit too. It ends today, or yesterday when today is still open.
  const last = doneToday ? today : shiftDay(today, -1);
  const from = shiftDay(last, 1 - streak);
  const lit = (day: string) => (day === today ? doneToday
    : (streak > 0 && day >= from && day <= last) || week.some((w) => w.day === day && w.done > 0));
  const line = home.welcomeBack && !doneToday ? t('Good to see you. One small task today, that is all.')
    : doneToday ? t('My fire is safe today. See you tomorrow!')
      : streak > 0 ? t("Don't let my fire go out.") : t('Finish one task and light my fire.');
  return (
    <section aria-label={t('Day streak')} className="flex items-center gap-4 pl-2">
      <ChikooArt pose="talk1" width={92} flame={streak > 0 || doneToday} />
      <div className="flex-1 min-w-0 border-l border-[#DFE4EE] dark:border-slate-800 pl-4">
        <p className="font-display font-black text-[21px] leading-tight">
          <span className="text-[27px] tabular-nums text-amber-600 dark:text-amber-400">{streak}</span> {t('day streak')}
        </p>
        <ol className="mt-1.5 flex gap-1" aria-hidden>
          {DAY_LETTERS.map((d, i) => {
            const day = shiftDay(monday, i);
            return (
              <li
                key={d}
                className={`flex-1 max-w-[30px] aspect-square rounded-full flex items-center justify-center font-display font-black text-[12px] ${
                  lit(day) ? 'bg-[#F59E0B] text-[#3B2300]' : 'bg-[#E4E8F0] dark:bg-[#333] text-slate-600 dark:text-slate-300'
                } ${day === today ? 'ring-2 ring-offset-2 ring-[#F59E0B] ring-offset-[#F7F8FA] dark:ring-offset-[#191919]' : ''}`}
              >
                {t(d).slice(0, 1)}
              </li>
            );
          })}
        </ol>
        <p className={`mt-2 text-[14px] font-semibold leading-snug ${MUTED}`}>{line}</p>
      </div>
    </section>
  );
}

/** Winter Home: the greeting and the streak over Santa Chikoo, who opens a gift. */
function WinterHero({ greeting }: { greeting: string }) {
  const { t } = useTranslation();
  const { home: { streak } } = usePlanner();
  return (
    <header className={`winter-hero ${greeting.length > 14 ? 'is-long' : ''}`}>
      <SantaGift />
      <div className="winter-hero-words">
        <div className="min-w-0 text-white">
          <p className="font-display font-black text-[13px] leading-tight tracking-wide uppercase">{t('My 2027')}</p>
          <h1 className={`font-display font-black tracking-tight leading-[1.1] line-clamp-2 break-words ${greeting.length > 14 ? 'text-[23px]' : 'text-[28px]'}`}>{greeting}</h1>
        </div>
        <p className="winter-streak shrink-0 min-h-[36px] rounded-full pl-2 pr-3 flex items-center gap-1 text-white font-display font-extrabold text-[14px]">
          <Flame size={20} className="fill-[#FBBF24] text-[#F97316]" aria-hidden />
          <span className="text-[19px] font-black text-amber-400 tabular-nums">{streak}</span> {t('day streak')}
        </p>
      </div>
    </header>
  );
}

/** For free users near or past the end of the free week, while the plan is on sale. */
function FreeWeekNote() {
  const { t } = useTranslation();
  const { home, openOffer } = usePlanner();
  const { paid, freeDaysLeft, showOffer } = home.access;
  const over = freeDaysLeft <= 0;
  if (paid || (!over && !showOffer)) return null;
  const canOffer = showOffer && (isLearnHostWeb() || canBuyPlannerHere());
  return (
    <section className={`${CARD} p-4`}>
      <h2 className="text-[16px] font-display font-black">
        {over ? t('You get {count} tasks a week, free', { count: FREE_WEEKLY_TASKS }) : t('Your free week is almost over')}
      </h2>
      <p className={`mt-1 text-[13px] font-semibold leading-snug ${MUTED}`}>
        {over
          ? t('Your goal, your board and everything you finished stay with you.')
          : t('After that you still get {count} tasks a week. Nothing you finished goes away.', { count: FREE_WEEKLY_TASKS })}
      </p>
      {canOffer && (
        <ChunkyButton tone="amber" className="mt-3.5 mb-1 w-full" onClick={openOffer}>
          <Sparkles size={17} aria-hidden /> {t('See the full plan')}
        </ChunkyButton>
      )}
    </section>
  );
}

/** Shown while the week is being made, or when that did not work. */
export function PlanningCard() {
  const { t } = useTranslation();
  const { planning, retryPlan } = usePlanner();
  if (planning) {
    return (
      <section className={`${CARD} p-5 flex items-center gap-3`} role="status">
        <ChikooArt pose="think1" width={84} />
        <div>
          <p className="font-display font-black text-[17px]">{t('Chikoo is planning your week')}</p>
          <p className={`mt-0.5 text-[14px] font-semibold ${MUTED}`}>{t('This takes a few seconds.')}</p>
        </div>
      </section>
    );
  }
  return (
    <section className={`${CARD} p-5 text-center`} role="alert">
      <p className="font-display font-black text-[17px]">{t('Chikoo could not finish your week')}</p>
      <p className={`mt-1 mb-4 text-[14px] font-semibold ${MUTED}`}>{t('Your goals are safe. Give it one more try.')}</p>
      <ChunkyButton onClick={retryPlan}><RotateCcw size={17} aria-hidden /> {t('Try again')}</ChunkyButton>
    </section>
  );
}

/** The one thing to do now. */
function NowCard({ task, done, total, children }: { task: PlannerTask; done: number; total: number; children?: ReactNode }) {
  const { t } = useTranslation();
  const { openTask } = usePlanner();
  return (
    <section className={`${CARD} !rounded-[28px] p-5 ${HOLIDAY_THEME ? 'winter-task !pb-1.5' : ''}`}>
      {HOLIDAY_THEME && <><span aria-hidden className="winter-task-snow" /><span aria-hidden className="winter-task-snow" /></>}
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display font-black text-[18px] text-[#7A28D3] dark:text-purple-300">{t("Today's task")}</h2>
        <span className={`shrink-0 text-[14px] font-bold tabular-nums ${MUTED}`}>{t('{done} of {total} done', { done, total })}</span>
      </div>
      <Bar className="mt-3" share={total ? done / total : 0} />
      <h3 className={`mt-4 ${CARD_TITLE}`}>{task.title}</h3>
      <p className={`mt-2.5 flex items-center gap-1.5 text-[15px] font-semibold ${MUTED}`}>
        <Clock size={18} className="shrink-0" aria-hidden /> <span className="shrink-0">{t('{count} min', { count: task.minutes })}</span>
        <span className="min-w-0 truncate">· {task.goalTitle}</span>
      </p>
      <ChunkyButton className={`${BIG} mt-4 mb-1`} onClick={() => openTask(task.id)}>{t('Start now')}{HOLIDAY_THEME && <ArrowRight size={21} strokeWidth={3} aria-hidden />}</ChunkyButton>
      {children}
    </section>
  );
}

const CONFETTI = [
  ['12%', '18%', '#8B35E8', -40], ['20%', '46%', '#F59E0B', 30], ['26%', '8%', '#10B981', 15],
  ['74%', '8%', '#F59E0B', -25], ['82%', '42%', '#8B35E8', 50], ['88%', '16%', '#10B981', -15],
] as const;

export function AllDoneCard({ canMore }: { canMore: boolean }) {
  const { t } = useTranslation();
  const { home, addMore, addingMore, openStory, goTab } = usePlanner();
  return (
    <div>
      <section className="relative overflow-hidden rounded-[28px] bg-[#D7F5E6] dark:bg-emerald-950 px-5 pt-4 pb-3 flex flex-col items-center text-center">
        {CONFETTI.map(([left, top, color, turn]) => (
          <span key={left} aria-hidden className="absolute w-2 h-4 rounded-[3px]" style={{ left, top, background: color, transform: `rotate(${turn}deg)` }} />
        ))}
        <ChikooArt pose="hype" width={136} />
        <h2 className={`mt-2 ${CARD_TITLE}`}>{t('All done for today!')}</h2>
        {canMore ? (
          <>
            <ChunkyButton tone="green" busy={addingMore} className={`${BIG} mt-3.5 !bg-[#047857] !shadow-[0_4px_0_#064E3B]`} onClick={() => void addMore()}>{t('Give me one more task')}</ChunkyButton>
            <button type="button" onClick={openStory} className={`mt-2 ${LINK} ${RING}`}>{t('Share my story')}</button>
          </>
        ) : (
          <>
            <p className="mt-1 text-[15px] font-semibold">{t('Go play. You earned it.')}</p>
            <ChunkyButton className={`${BIG} mt-3.5 mb-2`} onClick={openStory}>{t('Share my story')}</ChunkyButton>
          </>
        )}
      </section>
      {home.next && <div className="mt-2"><Row onClick={() => goTab('steps')}><NextLine /></Row></div>}
    </div>
  );
}

export function RestCard() {
  const { t } = useTranslation();
  const { home: { next, restDay, goals }, addMore, addingMore, openBoard, openSetup } = usePlanner();
  const none = !goals.some((g) => g.status === 'active');
  return (
    <section className="rounded-[28px] bg-[#EDE3FC] dark:bg-[#2A1B40] px-5 pt-4 pb-5 flex flex-col items-center text-center">
      <ChikooArt pose={restDay ? 'wink' : 'idle'} width={124} />
      <h2 className={`mt-2 ${CARD_TITLE}`}>{none ? t('No dream is running') : restDay ? t('Rest day') : t('Nothing planned today')}</h2>
      <p className="mt-1 text-[15px] font-semibold leading-snug">{none ? t('Pick at least one, and Chikoo gives you a task for today.') : restDay ? t('Rest day. Even excuses get a holiday.') : t('Nothing to do right now.')}</p>
      {next && <p className="mt-2 text-[15px] font-bold leading-snug break-words"><NextLine /></p>}
      {none ? <ChunkyButton className={`${BIG} mt-4`} onClick={openSetup}>{t('Pick a dream')}</ChunkyButton> : next
        ? <ChunkyButton busy={addingMore} className={`${BIG} mt-4`} onClick={() => void addMore()}>{t('Do one anyway')}</ChunkyButton>
        : <ChunkyButton className={`${BIG} mt-4`} onClick={openBoard}>{t('See my board')}</ChunkyButton>}
    </section>
  );
}

/* ── The board, small ────────────────────────────────────────────────────── */

function BoardStrip() {
  const { t } = useTranslation();
  const { home, boardGoals, openGoal, openBoard, openSetup, riseGoalId } = usePlanner();
  const active = home.goals.filter((g) => g.status === 'active').length;
  const free = active < home.access.maxGoals;
  const due = useDeadlineText();
  const dates = new Map(home.goals.filter((g) => g.status === 'active').map((g) => [g.id, g.deadline]));
  const name = safeFirstName(home.firstName);
  const tile = `min-w-0 rounded-2xl p-1.5 flex flex-col text-center cursor-pointer active:scale-[0.97] transition ${RING}`;
  return (
    <div className="rounded-[24px] bg-[#DCCBFA] dark:bg-[#35214F] p-3 winter-board">
      {!HOLIDAY_THEME && <button type="button" onClick={openBoard} className={`w-full min-h-[44px] px-1 pb-1 text-left font-display font-black text-[18px] leading-snug break-words cursor-pointer rounded-xl ${RING}`}>
        {name ? t("{name}'s dreams", { name }) : t('My dreams')} {home.boardWord || '2027'}
      </button>}
      <div className="grid grid-cols-3 gap-2">
        {(free ? boardGoals.slice(0, 2) : boardGoals).map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => openGoal(g.id)}
            aria-label={`${g.title}. ${t('{count}% of this dream is done', { count: Math.round(g.level * 100) })}`}
            className={`${tile} winter-tile bg-white dark:bg-[#242424] ${riseGoalId === g.id ? 'ring-4 ring-[#F59E0B]' : ''}`}
          >
            <FitPicture type={g.type} title={g.title} level={g.level} photoUrl={g.photoUrl} />
            <span className="flex-1 w-full px-0.5 py-1.5 flex items-center justify-center font-display font-extrabold text-[13px] leading-tight"><span className="line-clamp-2 break-words min-w-0">{g.title}</span></span>
            {dates.get(g.id) && <span className="pb-1 text-[12px] font-bold leading-tight text-[#6420AD] dark:text-purple-300">{due.left(dates.get(g.id)!, home.today)}</span>}
          </button>
        ))}
        {free && (
          <button type="button" onClick={openSetup} className={`${tile} min-h-[120px] items-center justify-center gap-1.5 border-2 border-dashed border-[#8B35E8]/60 dark:border-purple-300/60`}>
            <Plus size={26} strokeWidth={3} className="text-[#7A28D3] dark:text-purple-300" aria-hidden />
            <span className="font-display font-extrabold text-[13px] leading-tight">{t('Add a dream')}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ── This month ──────────────────────────────────────────────────────────── */

/** The main step of this month, one line per goal. */
function ThisMonth() {
  const { t } = useTranslation();
  const { home, openGoal } = usePlanner();
  if (!home.monthSteps.length) return null;
  return (
    <section className={SECTION}>
      <h2 className={HEADING}>{t('This month')}</h2>
      <ul className="mt-1 space-y-1">
        {home.monthSteps.map((m) => (
          <li key={m.goalId}>
            <button type="button" onClick={() => openGoal(m.goalId)} className={`w-full min-h-[56px] py-2 text-left cursor-pointer rounded-xl ${RING}`}>
              <span className="flex items-end gap-3">
                <span className="flex-1 min-w-0">
                  <span className="block text-[15.5px] font-bold leading-snug break-words">{m.stepTitle}</span>
                  {home.monthSteps.length > 1 && <span className={`block truncate text-[13px] font-semibold ${MUTED}`}>{m.goalTitle}</span>}
                </span>
                <span className={`shrink-0 text-[14px] font-bold tabular-nums ${MUTED}`}>{t('{done} of {total} done', { done: m.partsDone, total: m.partsTotal })}</span>
              </span>
              <Bar className="mt-2" share={m.partsTotal ? m.partsDone / m.partsTotal : 0} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Community: how the others are doing ─────────────────────────────────── */

/** People cheered for since the app was opened, "day user". The server keeps one cheer a day anyway. */
const cheered = new Set<string>();

function Community() {
  const { t } = useTranslation();
  const { home: { group, today }, openGroup, notify } = usePlanner();
  const [people, setPeople] = useState<GroupMember[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [, redraw] = useState(0);
  const { joined, rank } = group;

  useEffect(() => {
    if (!joined) return;
    let live = true;
    plannerApi.group()
      .then((g) => { if (live) { setPeople(g.members.filter((m) => !m.isMe).sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9)).slice(0, 3)); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [joined, rank]);

  const cheer = async (m: GroupMember) => {
    const key = `${today} ${m.userId}`;
    if (cheered.has(key)) return;
    cheered.add(key);
    redraw((n) => n + 1);
    soundManager.play('correct');
    haptic('tap');
    try {
      await plannerApi.cheer(m.userId);
    } catch {
      cheered.delete(key);
      redraw((n) => n + 1);
      notify(t('That did not work. Please try again.'));
    }
  };

  if (!joined) {
    return (
      <section className={SECTION}>
        <h2 className={HEADING}>{t('Community')}</h2>
        <p className={`mt-1 text-[15px] font-semibold leading-snug ${MUTED}`}>{t('See how other dreamers are doing, and cheer for them.')}</p>
        <ChunkyButton tone="white" className="w-full mt-3 mb-1" onClick={openGroup}><Users size={18} aria-hidden /> {t('Join the community')}</ChunkyButton>
      </section>
    );
  }
  return (
    <section className={SECTION}>
      <button type="button" onClick={openGroup} className={`w-full min-h-[44px] flex items-center gap-2 text-left cursor-pointer rounded-xl ${RING}`}>
        <span className="flex-1 min-w-0">
          <span className={`block ${HEADING}`}>{t('Community')}</span>
          <span className={`block mt-0.5 text-[14.5px] font-semibold leading-snug ${MUTED}`}>{rank ? t('You are number {rank} this week', { rank }) : t('Finish tasks to get your place')}</span>
        </span>
        <ChevronRight size={20} strokeWidth={2.6} className="shrink-0 text-[#8B35E8] dark:text-purple-300" aria-hidden />
      </button>
      {!people && !failed && (
        <div role="status" aria-label={t('Loading the group')} className="mt-2 space-y-2.5 animate-pulse motion-reduce:animate-none">
          {[0, 1, 2].map((i) => <div key={i} className="h-12 rounded-2xl bg-slate-200 dark:bg-[#2c2c2c]" />)}
        </div>
      )}
      {people?.length === 0 && <p className={`mt-2 text-[14px] font-semibold leading-snug ${MUTED}`}>{t('Every group starts with one person. Others appear here when they join.')}</p>}
      {!!people?.length && (
        <ul className="mt-1.5 divide-y divide-[#DFE4EE] dark:divide-slate-800">
          {people.map((m) => {
            const on = cheered.has(`${today} ${m.userId}`);
            return (
              <li key={m.userId} className="py-2 flex items-center gap-2.5">
                <FriendAvatar size={44} card={{ avatar_url: m.avatarUrl, avatar_id: m.avatarId, display_name: m.name }} />
                <span className="flex-1 min-w-0">
                  <span className="block font-display font-extrabold text-[15px] leading-tight truncate">{m.name}</span>
                  {m.goalTitle && <span className={`block text-[13px] font-semibold truncate ${MUTED}`}>{m.goalTitle}</span>}
                </span>
                <span className="w-[62px] shrink-0" role="img" aria-label={t('{done} of {total} tasks this week', { done: m.done, total: m.planned })}>
                  <Bar share={m.planned ? m.done / m.planned : 0} />
                </span>
                <span className="shrink-0 min-w-[36px] flex items-center gap-0.5 font-display font-black text-[15px] tabular-nums">
                  <Flame size={17} className="fill-[#F59E0B] text-[#F97316]" aria-hidden /><span className="sr-only">{t('Day streak')}</span> {m.streak}
                </span>
                <button type="button" disabled={on} onClick={() => void cheer(m)} aria-label={`${on ? t('Cheered') : t('Cheer')}: ${m.name}`} className={`shrink-0 w-[66px] text-right !px-0.5 ${LINK} ${RING} disabled:text-emerald-700 dark:disabled:text-emerald-400 disabled:cursor-default`}>
                  {on ? t('Cheered') : t('Cheer')}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {group.cheersToday > 0 && (
        <p className={`mt-1.5 text-center text-[14px] font-semibold ${MUTED}`}>
          {group.cheersToday === 1 ? t('1 person cheered for you today') : t('{count} people cheered for you today', { count: group.cheersToday })}
        </p>
      )}
    </section>
  );
}

/* ── Rewards ─────────────────────────────────────────────────────────────── */

const PRIZES = [
  { name: 'MacBook', img: '/gifts/reward-macbook.webp' },
  { name: 'iPad', img: '/gifts/reward-ipad.webp' },
  { name: 'Headphones', img: '/gifts/reward-boat-headphones.webp' },
];

/** The big prizes are "Coming soon" until REWARDS_ENABLED (lib/features.ts). The session is the story contest. */
function Rewards() {
  const { t } = useTranslation();
  const { home, openStory } = usePlanner();
  const open = contestOpen(home.today);
  const label = 'mt-2 block text-[12.5px] font-bold leading-tight break-words';
  return (
    <section className={SECTION}>
      <h2 className={`${HEADING} flex items-center gap-2`}>{t('Rewards')}<Ornament name="present" width={26} /></h2>
      <ul className="mt-3 grid grid-cols-4 gap-1.5 text-center">
        <li>
          <span aria-hidden className="h-[52px] flex items-center justify-center"><Video size={42} strokeWidth={2} className="fill-[#C9A7F7] text-[#8B35E8]" /></span>
          <span className={label}>{t('Session with Shaurya')}</span>
          {open && <span className="mt-1 block text-[11.5px] font-extrabold text-emerald-700 dark:text-emerald-400">{t('Open now')}</span>}
        </li>
        {PRIZES.map((p) => (
          <li key={p.name}>
            <span aria-hidden className="h-[52px] flex items-center justify-center"><img src={p.img} alt="" loading="lazy" className="max-h-[52px] max-w-[62px] object-contain" /></span>
            <span className={label}>{t(p.name)}</span>
            {!REWARDS_ENABLED && <span className={`mt-1 block text-[11.5px] font-extrabold ${MUTED}`}>{t('Coming soon')}</span>}
          </li>
        ))}
      </ul>
      {open ? (
        <>
          <ChunkyButton tone="white" className="w-full mt-4 mb-1" onClick={openStory}>{t('Make my story picture')}</ChunkyButton>
          <p className={`mt-2 text-center text-[13.5px] font-semibold leading-snug ${MUTED}`}>{t('Post your story by 5 January for a chance at a session with Shaurya.')}</p>
        </>
      ) : <p className={`mt-3 text-center text-[14px] font-semibold ${MUTED}`}>{t('Keep your streak going. More about the rewards soon.')}</p>}
    </section>
  );
}

/** Home: the streak, the one thing to do now, the board, this month, the community and the rewards. Today has every task in detail. */
export default function Home() {
  const { t } = useTranslation();
  const { home, goTab, openBoard, boardGoals, riseGoalId, planning, planFailed } = usePlanner();
  const reduced = !!useReducedMotion();
  const { tasks } = home;
  const doneCount = tasks.filter((x) => x.status === 'done').length;
  const now = tasks.find((x) => x.status === 'todo');
  const left = tasks.length - doneCount;

  // A sub part was just finished: bring the board into view, its dream has more colour now.
  const board = useRef<HTMLElement>(null);
  useEffect(() => {
    if (riseGoalId) board.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }, [riseGoalId, reduced]);

  const greeting = home.firstName
    ? home.welcomeBack
      ? t('Welcome back, {name}!', { name: home.firstName })
      : t('Hi, {name}!', { name: home.firstName })
    : home.welcomeBack ? t('Welcome back!') : t('Hi there!');
  const leftRow = left > 0 && <Row onClick={() => goTab('today')}>{left === 1 ? t('1 task left today') : t('{count} tasks left today', { count: left })}</Row>;

  return (
    <div className="space-y-5">
      {HOLIDAY_THEME ? <WinterHero greeting={greeting} /> : (
        <>
          <h1 className="pt-1 truncate text-[30px] font-display font-black tracking-tight">{greeting}</h1>
          <StreakCard doneToday={doneCount > 0} />
        </>
      )}

      {(planning || planFailed) && <PlanningCard />}
      <DeadlineOver />

      <div>
        {now ? <NowCard task={now} done={doneCount} total={tasks.length}>{HOLIDAY_THEME && leftRow && <div className="mt-3 border-t border-white/20 [&>button]:border-b-0">{leftRow}</div>}</NowCard>
          : tasks.length > 0 ? <AllDoneCard canMore={doneCount < MAX_TASKS_WITH_EXTRA} />
            : !planning && !planFailed && <RestCard />}
        {!HOLIDAY_THEME && leftRow && <div className="mt-2">{leftRow}</div>}
        {HOLIDAY_THEME && home.welcomeBack && !doneCount && <p className={`mt-3 text-center text-[14px] font-semibold leading-snug ${MUTED}`}>{t('Good to see you. One small task today, that is all.')}</p>}
      </div>

      {boardGoals.length > 0 && (
        <section ref={board} aria-label={t('My board')}>
          <button type="button" onClick={openBoard} className={`mb-1 w-full min-h-[44px] flex items-center justify-between cursor-pointer rounded-xl ${RING}`}>
            <span className={HEADING}>{t('My board')}</span>
            <ChevronRight size={20} strokeWidth={2.6} className="text-[#8B35E8] dark:text-purple-300" aria-hidden />
          </button>
          <BoardStrip />
        </section>
      )}

      <ThisMonth />
      <Community />
      <Rewards />
      <FreeWeekNote />
    </div>
  );
}
