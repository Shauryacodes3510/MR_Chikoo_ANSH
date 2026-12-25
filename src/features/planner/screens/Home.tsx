import { lazy, Suspense, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronRight, Clock, Flag, Flame, Image as ImageIcon, Moon, Play, Plus, RotateCcw, Route, Sparkles, Trophy, Users } from 'lucide-react';
import { ChikooMascot, type ChikooPose } from '../../../components/ChikooMascot';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { isPerfLite } from '../../../lib/perfMode';
import { isLearnHostWeb } from '../../../lib/mainSite';
import { contestOpen } from '../contest';
import { ChunkyButton } from '../components/PlannerTabs';
import { DREAMS } from '../lib/dreams';
import { canBuyPlannerHere } from '../lib/payment';
import { usePlanner } from '../lib/PlannerContext';
import { FREE_WEEKLY_TASKS, MAX_TASKS_PER_DAY, type PlannerTask } from '../plannerTypes';

const VisionBoard = lazy(() => import('../board/VisionBoard'));
const LOCALES: Record<string, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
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

/** Chikoo, big, saying one short line. */
function Says({ pose, line }: { pose: ChikooPose; line: string }) {
  return (
    <div className="flex items-center gap-1">
      <ChikooMascot pose={pose} size="lg" animate={!isPerfLite()} className="shrink-0 -ml-3 -my-1" />
      <p className="relative flex-1 min-w-0 rounded-2xl bg-white text-[#172033] px-3.5 py-3 font-display font-extrabold text-[15px] leading-snug">
        <span aria-hidden className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-4 h-4 rotate-45 rounded-[3px] bg-white" />
        <span className="relative">{line}</span>
      </p>
    </div>
  );
}

const HERO = 'rounded-[28px] p-4 text-white';
const HERO_BUTTON = 'w-full min-h-[60px] rounded-2xl bg-white font-display font-black text-[20px] flex items-center justify-center gap-2 shadow-[0_5px_0_rgba(0,0,0,0.28)] active:translate-y-1 active:shadow-none transition-all cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60';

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
        <ChikooMascot pose="thinking" size="md" animate={!isPerfLite()} className="shrink-0" />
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
function NowCard({ task, done, total }: { task: PlannerTask; done: number; total: number }) {
  const { t } = useTranslation();
  const { home, openTask } = usePlanner();
  const { colors } = DREAMS[task.goalType] ?? DREAMS.custom;
  const line = home.welcomeBack
    ? t('Good to see you. One small task today, that is all.')
    : done === 0 ? t('One task. Just this one.') : t('Nice. Keep going before an excuse wakes up.');
  return (
    <section aria-label={t('Do this now')} className={HERO} style={{ background: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})`, boxShadow: `0 6px 0 ${colors[2]}` }}>
      <div className="flex items-center gap-3">
        <div className="flex-1 flex gap-1.5" aria-hidden>
          {Array.from({ length: total }, (_, i) => <span key={i} className={`h-3 flex-1 rounded-full ${i < done ? 'bg-white' : 'bg-white/25'}`} />)}
        </div>
        <span className="font-display font-black text-[14px] tabular-nums" aria-label={t('{done} of {total} tasks done', { done, total })}>{done}/{total}</span>
      </div>
      <div className="mt-2"><Says pose="pointing" line={line} /></div>
      <h2 className="mt-3 font-display font-black text-[25px] leading-[1.15] tracking-tight break-words">{task.title}</h2>
      <p className="mt-2 flex items-center gap-1.5 text-[14px] font-bold">
        <Clock size={16} strokeWidth={2.6} className="shrink-0" aria-hidden /> <span className="shrink-0">{t('{count} min', { count: task.minutes })}</span>
        <span className="min-w-0 truncate">· {task.goalTitle}</span>
      </p>
      {task.partTitle && (
        <p className="mt-1 flex items-start gap-1.5 text-[14px] font-bold leading-snug">
          <Route size={16} strokeWidth={2.6} className="shrink-0 mt-0.5" aria-hidden /> <span className="min-w-0 break-words">{task.partTitle}</span>
        </p>
      )}
      <button type="button" onClick={() => openTask(task.id)} className={`${HERO_BUTTON} mt-4 mb-1`} style={{ color: colors[2] }}>
        <Play size={21} className="fill-current" aria-hidden /> {t('Start now')}
      </button>
    </section>
  );
}

export function AllDoneCard({ canMore }: { canMore: boolean }) {
  const { t, language } = useTranslation();
  const { home, addMore, addingMore, openStory } = usePlanner();
  return (
    <section className={HERO} style={{ background: 'linear-gradient(150deg, #047857, #0F766E)', boxShadow: '0 6px 0 #064E3B' }}>
      <Says pose="celebrating" line={t('Everything done. Your excuses can go home now.')} />
      <h2 className="mt-3 font-display font-black text-[25px] leading-tight">{t('All done for today!')}</h2>
      <p className="mt-1 text-[15px] font-bold">{t('Go play. You earned it.')}</p>
      {home.next && (
        <p className="mt-2 text-[14px] font-bold leading-snug break-words">{t('Next, on {day}', { day: weekdayName(home.next.day, language) })}: {home.next.title}</p>
      )}
      <button type="button" onClick={openStory} className={`${HERO_BUTTON} mt-4 text-[#064E3B] !text-[17px]`}>
        <ImageIcon size={20} aria-hidden /> {t('Make my story picture')}
      </button>
      {canMore && (
        <button type="button" disabled={addingMore} onClick={() => void addMore()} className="mt-3 w-full min-h-[44px] rounded-xl font-display font-extrabold text-[15px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <Plus size={18} strokeWidth={3} aria-hidden /> {t('One more?')}
        </button>
      )}
    </section>
  );
}

export function RestCard() {
  const { t, language } = useTranslation();
  const { home, addMore, addingMore, openBoard } = usePlanner();
  const { next, restDay } = home;
  return (
    <section className={HERO} style={{ background: 'linear-gradient(150deg, #312E81, #4338CA)', boxShadow: '0 6px 0 #1E1B4B' }}>
      <Says pose={restDay ? 'waving' : 'encouraging'} line={restDay ? t('Rest day. Even excuses get a holiday.') : t('Nothing to do right now.')} />
      <h2 className="mt-3 flex items-center gap-2 font-display font-black text-[25px] leading-tight">
        {restDay && <Moon size={24} className="fill-current shrink-0" aria-hidden />} {restDay ? t('Rest day') : t('Nothing planned today')}
      </h2>
      {next && (
        <p className="mt-2 text-[15px] font-bold leading-snug break-words">{t('Next, on {day}', { day: weekdayName(next.day, language) })}: {next.title}</p>
      )}
      {next ? (
        <button type="button" disabled={addingMore} onClick={() => void addMore()} className={`${HERO_BUTTON} mt-4 mb-1 text-[#312E81] !text-[17px]`}>{t('Do one anyway')}</button>
      ) : (
        <button type="button" onClick={openBoard} className={`${HERO_BUTTON} mt-4 mb-1 text-[#312E81] !text-[17px]`}>{t('See my board')}</button>
      )}
    </section>
  );
}

/** The main step of this month, one line per goal. */
function ThisMonth() {
  const { t } = useTranslation();
  const { home, openGoal } = usePlanner();
  if (!home.monthSteps.length) return null;
  return (
    <section className={`${CARD} p-4`}>
      <h2 className="flex items-center gap-2 text-[18px] font-display font-black">
        <Flag size={19} className="text-[#8B35E8] dark:text-purple-300" aria-hidden /> {t('This month')}
      </h2>
      <ul className="mt-1 divide-y divide-[#E8ECF3] dark:divide-slate-800">
        {home.monthSteps.map((m) => (
          <li key={m.goalId}>
            <button type="button" onClick={() => openGoal(m.goalId)} className={`w-full min-h-[56px] py-2.5 text-left cursor-pointer rounded-xl ${RING}`}>
              <span className="flex items-center gap-2">
                <span className="flex-1 min-w-0">
                  <span className="block font-display font-extrabold text-[15.5px] leading-snug break-words">{m.stepTitle}</span>
                  <span className={`block truncate text-[13px] font-semibold ${MUTED}`}>{m.goalTitle}</span>
                </span>
                <span className="shrink-0 text-[14px] font-display font-black tabular-nums text-emerald-700 dark:text-emerald-400">{m.partsDone}/{m.partsTotal}</span>
              </span>
              <span className="mt-2 block h-2.5 rounded-full bg-slate-200 dark:bg-[#333] overflow-hidden" aria-hidden>
                <span className="block h-full rounded-full bg-[#10b981]" style={{ width: `${m.partsTotal ? (m.partsDone / m.partsTotal) * 100 : 0}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GroupCard() {
  const { t } = useTranslation();
  const { home: { group }, openGroup } = usePlanner();
  const title = !group.joined ? t('Join the community')
    : group.rank ? t('You are number {rank} this week', { rank: group.rank }) : t('Finish tasks to get your place');
  const line = !group.joined ? t('See other dreamers and cheer for them.')
    : group.cheersToday === 1 ? t('1 person cheered for you today')
      : group.cheersToday > 1 ? t('{count} people cheered for you today', { count: group.cheersToday })
        : group.members === 1 ? t('1 dreamer in the group') : t('{count} dreamers in the group', { count: group.members });
  const Icon = group.joined && group.rank ? Trophy : Users;
  return (
    <button type="button" onClick={openGroup} className={`${CARD} w-full min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer active:scale-[0.99] transition ${RING}`}>
      <span className="w-12 h-12 shrink-0 rounded-2xl bg-sky-600 text-white flex items-center justify-center"><Icon size={23} aria-hidden /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-display font-black text-[16.5px] leading-snug">{title}</span>
        <span className={`block text-[13.5px] font-semibold leading-snug ${MUTED}`}>{line}</span>
      </span>
      <ChevronRight size={18} className={`shrink-0 ${MUTED}`} aria-hidden />
    </button>
  );
}

/** Home: the one thing to do now, the board it goes to, this month and the group. Today has every task in detail. */
export default function Home() {
  const { t } = useTranslation();
  const { home, goTab, openGoal, openBoard, openStory, boardGoals, riseGoalId, planning, planFailed } = usePlanner();
  const reduced = !!useReducedMotion();
  const { tasks } = home;
  const doneCount = tasks.filter((x) => x.status === 'done').length;
  const now = tasks.find((x) => x.status === 'todo');
  const left = tasks.length - doneCount;

  // A sub part was just finished: bring the board into view so the colour is seen rising.
  const board = useRef<HTMLElement>(null);
  useEffect(() => {
    if (riseGoalId) board.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }, [riseGoalId, reduced]);

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-2.5">
        <h1 className="flex-1 min-w-0 truncate text-[26px] font-display font-black tracking-tight">
          {home.firstName
            ? home.welcomeBack
              ? t('Welcome back, {name}!', { name: home.firstName })
              : t('Hi, {name}!', { name: home.firstName })
            : home.welcomeBack ? t('Welcome back!') : t('Hi there!')}
        </h1>
        <span
          role="img"
          aria-label={home.streak === 1 ? t('1 day streak') : t('{count} day streak', { count: home.streak })}
          className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-500/15 px-3.5 h-10 text-[17px] font-display font-black tabular-nums text-amber-700 dark:text-amber-300"
        >
          <Flame size={19} className="fill-current" aria-hidden /> {home.streak}
        </span>
      </header>

      {(planning || planFailed) && <PlanningCard />}

      {now ? <NowCard task={now} done={doneCount} total={tasks.length} />
        : tasks.length > 0 ? <AllDoneCard canMore={doneCount < MAX_TASKS_PER_DAY} />
          : !planning && !planFailed && <RestCard />}

      {left > 1 && (
        <button type="button" onClick={() => goTab('today')} className={`${CARD} w-full min-h-[52px] px-4 flex items-center gap-2 text-left font-display font-extrabold text-[15.5px] cursor-pointer active:scale-[0.99] transition ${RING}`}>
          <span className="flex-1">{left === 2 ? t('1 more task today') : t('{count} more tasks today', { count: left - 1 })}</span>
          <ChevronRight size={18} className={`shrink-0 ${MUTED}`} aria-hidden />
        </button>
      )}

      {boardGoals.length > 0 && (
        <section ref={board} aria-label={t('My board')}>
          <button type="button" onClick={openBoard} className={`mb-1 px-1 w-full min-h-[44px] flex items-center justify-between cursor-pointer rounded-xl ${RING}`}>
            <span className="text-[18px] font-display font-black">{t('My board')}</span>
            <ChevronRight size={22} className={MUTED} aria-hidden />
          </button>
          <Suspense fallback={<div className={`${CARD} aspect-[4/5] ${isPerfLite() ? '' : 'animate-pulse'}`} />}>
            <VisionBoard goals={boardGoals} styleId={home.boardStyle} firstName={home.firstName} word={home.boardWord ?? ''} mode="progress" onOpenGoal={openGoal} riseGoalId={riseGoalId} className="w-full" />
          </Suspense>
          <p className={`mt-2 px-1 text-[13px] font-semibold ${MUTED}`}>{t('Every task you finish adds a little colour.')}</p>
        </section>
      )}

      <ThisMonth />
      <GroupCard />

      {contestOpen(home.today) && (
        <section className="rounded-3xl bg-gradient-to-br from-amber-600 to-amber-700 border-b-4 border-amber-900 p-4 text-white">
          <h2 className="text-[18px] font-display font-black">{t('Win a session with Shaurya')}</h2>
          <p className="mt-1 text-[13.5px] font-semibold leading-snug">{t('Post your story by 5 January for a chance at a session with Shaurya.')}</p>
          <button type="button" onClick={openStory} className="mt-3 mb-1 w-full min-h-[48px] rounded-2xl bg-white text-amber-800 font-display font-black text-[15px] shadow-[0_4px_0_#fcd9a0] active:translate-y-1 active:shadow-none transition-all cursor-pointer">
            {t('Make my story picture')}
          </button>
        </section>
      )}

      <FreeWeekNote />
    </div>
  );
}
