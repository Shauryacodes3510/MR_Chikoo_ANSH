import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Plus, RotateCcw, Trophy } from 'lucide-react';
import { ChikooMascot, TitleGarland } from '../winter/Winter';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { useDeadlineText } from '../components/DeadlinePicker';
import GoalPicture from '../board/GoalPicture';
import { ChunkyButton } from '../components/PlannerTabs';
import { BTN_MAIN, BTN_SOFT, Bar, FOCUS, GREEN_TEXT, PURPLE_TEXT, goalShortName } from '../components/Roadmap';
import StepDetail, { STICKY_BUTTON, STICKY_PLACE } from '../components/StepDetail';
import { FullPath, ThisMonth } from '../components/StepsPath';
import { plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import { goalLevel, type PlannerRoadmap } from '../plannerTypes';

const share = goalLevel;

function Skeleton() {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('Loading your steps')} className="space-y-4 animate-pulse motion-reduce:animate-none">
      <div className={`${CARD} h-44`} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-[44px] h-[44px] rounded-full bg-slate-200 dark:bg-[#303030]" />
          <div className="h-12 flex-1 rounded-2xl bg-slate-200/70 dark:bg-[#242424]" />
        </div>
      ))}
    </div>
  );
}

type View = 'month' | 'path';

/** This month or the full path of one dream. A tap opens one main step with its sub parts and tasks. */
export default function Steps({ initialGoalId = null, taps = 0 }: { initialGoalId?: string | null; /** Goes up when the Steps tab is tapped. */ taps?: number }) {
  const { t } = useTranslation();
  const { home, openSetup, finishDream } = usePlanner();
  const [finishing, setFinishing] = useState(false);
  const due = useDeadlineText();
  const goals = home.goals;
  const [picked, setPicked] = useState<string | null>(initialGoalId);
  const [maps, setMaps] = useState<Record<string, PlannerRoadmap>>({});
  const [error, setError] = useState<string | null>(null);
  const asked = useRef(0);
  const [view, setView] = useState<View>('month');
  const [step, setStep] = useState<{ id: string; partId?: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const listTop = useRef(0);
  const page = () => root.current?.closest('.overflow-y-auto');
  const openStep = (id: string, partId?: string) => {
    soundManager.play('click');
    haptic('tap');
    listTop.current = page()?.scrollTop ?? 0;
    setStep({ id, partId });
  };
  const closeStep = useCallback(() => setStep(null), []);
  // A step starts at its top, and going back shows the list where it was.
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    page()?.scrollTo({ top: step ? 0 : listTop.current });
  }, [step]);
  useEffect(() => { listTop.current = 0; setStep(null); }, [taps, initialGoalId]);

  useEffect(() => { if (initialGoalId) setPicked(initialGoalId); }, [initialGoalId]);

  const goal = goals.find((g) => g.id === picked) ?? goals.find((g) => g.status === 'active') ?? goals[0] ?? null;
  const goalId = goal?.id ?? null;
  // Load again only when something on this path changed.
  const version = goal
    ? [goal.title, goal.partsDone, goal.status, home.today, home.totals.tasksDone,
      ...home.tasks.filter((x) => x.goalId === goal.id).map((x) => x.id + x.status + x.day)].join('|')
    : '';

  const load = useCallback(async () => {
    if (!goalId) return;
    const mine = ++asked.current;
    setError(null);
    try {
      const map = await plannerApi.roadmap(goalId);
      if (mine === asked.current) setMaps((m) => ({ ...m, [goalId]: map }));
    } catch (e) {
      if (mine === asked.current) setError(e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');
    }
  }, [goalId]);

  useEffect(() => {
    void load();
    return () => { asked.current += 1; };
  }, [load, version]);

  if (!goal) {
    return (
      <div className="space-y-4">
        <h1 className="text-[26px] font-display font-black tracking-tight">{t('Steps')}</h1>
        <section className={`${CARD} p-6 flex flex-col items-center text-center gap-2`}>
          <ChikooMascot pose="pointing" size="md" animate={!isPerfLite()} />
          <h2 className="font-display font-black text-[19px]">{t('Your path starts with a goal')}</h2>
          <p className={`text-[14px] ${MUTED}`}>{t('Pick one, and Chikoo draws every step for you.')}</p>
          <button type="button" className={`${BTN_MAIN} mt-3`} onClick={openSetup}><Plus size={18} aria-hidden /> {t('Pick a goal')}</button>
        </section>
      </div>
    );
  }

  const map = maps[goal.id];
  const pct = Math.round(share(goal) * 100);
  const current = map?.steps.find((x) => x.state === 'current');
  const tap = () => { soundManager.play('click'); haptic('tap'); };
  // Two dreams of the same kind are told apart by their own words.
  const names = goals.map((g) => goalShortName(t, g));
  const nameOf = (i: number) => (names.filter((n) => n === names[i]).length > 1 ? goals[i].title : names[i]);

  if (step && map?.steps.some((x) => x.id === step.id)) {
    return <div ref={root}><StepDetail key={step.id} roadmap={map} stepId={step.id} partId={step.partId} onBack={closeStep} /></div>;
  }

  return (
    <div ref={root} className="space-y-4 font-sans">
      <h1 className="text-[28px] font-display font-black tracking-tight leading-tight">{t('Steps')}<TitleGarland /></h1>

      {goals.length > 1 && (
        <div role="group" aria-label={t('Choose a goal')} className="-mx-4 px-4 py-1 flex gap-2 overflow-x-auto scrollbar-hide">
          {goals.map((g, i) => {
            const on = g.id === goal.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                aria-label={g.title}
                onClick={() => { tap(); setPicked(g.id); }}
                className={`flex-1 basis-0 min-w-min max-w-[170px] min-h-[60px] p-1.5 rounded-2xl border-2 flex items-center gap-2 text-left cursor-pointer active:scale-[0.98] transition ${FOCUS} ${
                  on ? 'bg-[#F1E7FE] border-[#8B35E8] dark:bg-[#2F1D47] dark:border-[#A65BF5]' : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-white/12'
                } ${g.status === 'active' ? '' : 'opacity-70'}`}
              >
                <GoalPicture type={g.type} title={g.title} level={1} photoUrl={g.photoUrl} size={44} still className="!rounded-xl" />
                <span className="min-w-0 pr-0.5 font-display font-extrabold text-[13.5px] leading-[1.3] py-1 line-clamp-2">{nameOf(i)}</span>
              </button>
            );
          })}
        </div>
      )}

      <section className="flex items-center gap-3.5">
        {goals.length === 1 && <GoalPicture type={goal.type} title={goal.title} level={1} photoUrl={goal.photoUrl} size={64} still />}
        <div className="min-w-0 flex-1">
          <h2 className="font-display font-black text-[19px] leading-tight break-words">{goal.title}</h2>
          {goal.deadline && goal.status === 'active' && <p className={`mt-1 text-[14.5px] font-semibold ${PURPLE_TEXT}`}>{due.full(goal.deadline, home.today)}</p>}
          <div className="mt-2 flex items-center gap-3">
            <Bar value={share(goal)} label={t('Goal progress')} />
            <span className={`shrink-0 text-[14px] font-display font-extrabold tabular-nums ${GREEN_TEXT}`}>{t('{percent}% overall', { percent: pct })}</span>
          </div>
        </div>
      </section>

      {goal.status === 'active' && goal.partsTotal > 0 && goal.partsDone >= goal.partsTotal && (
        <section className={`${CARD} p-4 text-center`}>
          <p className="font-display font-black text-[17px] leading-snug">{t('Every step is done. Did you reach your dream?')}</p>
          <button type="button" disabled={finishing} className={`${BTN_MAIN} mt-3`} onClick={() => { setFinishing(true); void finishDream(goal).finally(() => setFinishing(false)); }}><Trophy size={18} aria-hidden /> {t('Yes, I reached it!')}</button>
        </section>
      )}

      {goal.status !== 'active' && (
        <p className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-[13.5px] font-semibold leading-snug">
          {goal.status === 'paused' ? <Pause size={17} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden /> : <Trophy size={17} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />}
          {goal.status === 'paused' ? t('This goal is paused. You can start it again in Me.') : t('You reached this goal. Look how far you came!')}
        </p>
      )}

      {map ? (
        <>
          {error && (
            <p role="status" className={`text-[13px] font-semibold ${MUTED}`}>{t('This may be a little old.')} {t(error)}</p>
          )}
          <div role="group" aria-label={t('Your full path')} className="p-1 rounded-2xl border border-[#E8ECF3] dark:border-white/15 bg-white dark:bg-[#242424] grid grid-cols-2">
            {([['month', t('This month')], ['path', t('Full path')]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => { tap(); setView(id); }} className={`min-h-[44px] px-2 rounded-xl font-display font-extrabold text-[16px] cursor-pointer transition-colors ${FOCUS} ${view === id ? 'bg-[#8B35E8] text-white' : ''}`}>{label}</button>
            ))}
          </div>
          {view === 'month' ? <ThisMonth roadmap={map} onOpen={openStep} /> : <FullPath roadmap={map} onOpen={openStep} />}
          {view === 'month' && goal.status === 'active' && current && (
            <ChunkyButton className={STICKY_BUTTON} style={STICKY_PLACE} onClick={() => openStep(current.id)}>{t('Continue step')} <ArrowRight size={21} strokeWidth={3} aria-hidden /></ChunkyButton>
          )}
        </>
      ) : error ? (
        <section role="alert" className={`${CARD} p-5 text-center`}>
          <p className="font-display font-black text-[16px]">{t('Your steps did not load')}</p>
          <p className={`mt-1 mb-4 text-[13.5px] ${MUTED}`}>{t(error)}</p>
          <button type="button" className={BTN_SOFT} onClick={() => void load()}><RotateCcw size={17} aria-hidden /> {t('Try again')}</button>
        </section>
      ) : (
        <Skeleton />
      )}
    </div>
  );
}
