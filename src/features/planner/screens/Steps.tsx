import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Plus, RotateCcw, Trophy } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import MonthView from '../components/MonthView';
import Roadmap, { BTN_MAIN, BTN_SOFT, Bar, FOCUS, GREEN_TEXT, goalTypeName } from '../components/Roadmap';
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

/** Month on top, then the full path: Goal → Main steps → Sub parts → Tasks. */
export default function Steps({ initialGoalId = null }: { initialGoalId?: string | null }) {
  const { t } = useTranslation();
  const { home, openSetup } = usePlanner();
  const goals = home.goals;
  const [picked, setPicked] = useState<string | null>(initialGoalId);
  const [maps, setMaps] = useState<Record<string, PlannerRoadmap>>({});
  const [error, setError] = useState<string | null>(null);
  const asked = useRef(0);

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

  return (
    <div className="space-y-4 font-sans">
      <h1 className="text-[26px] font-display font-black tracking-tight">{t('Steps')}</h1>

      {goals.length > 1 && (
        <div role="group" aria-label={t('Choose a goal')} className="-mx-4 px-4 py-1 flex gap-2 overflow-x-auto scrollbar-hide">
          {goals.map((g) => {
            const on = g.id === goal.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                onClick={() => { soundManager.play('click'); haptic('tap'); setPicked(g.id); }}
                className={`shrink-0 max-w-[210px] min-h-[44px] pl-1.5 pr-3.5 py-1.5 rounded-full border flex items-center gap-2 cursor-pointer active:scale-[0.98] transition ${FOCUS} ${
                  on
                    ? 'bg-[#8B35E8] border-[#8B35E8] text-white'
                    : 'bg-white dark:bg-[#242424] border-[#E8ECF3] dark:border-slate-700'
                }`}
              >
                <span aria-hidden className="w-[32px] h-[32px] shrink-0 rounded-full overflow-hidden">
                  <GoalPicture type={g.type} level={share(g)} size={32} still />
                </span>
                <span className="font-display font-extrabold text-[13.5px] truncate">{g.title}</span>
              </button>
            );
          })}
        </div>
      )}

      <section className={`${CARD} p-3 flex items-center gap-3`}>
        <span aria-hidden className="w-[76px] h-[76px] shrink-0 rounded-2xl overflow-hidden">
          <GoalPicture type={goal.type} level={share(goal)} photoUrl={goal.photoUrl ?? undefined} size={76} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-[12px] font-bold ${MUTED}`}>{goalTypeName(t, goal.type)}</p>
          <h2 className="font-display font-black text-[17px] leading-tight break-words">{goal.title}</h2>
          <div className="mt-2 flex items-center gap-2">
            <Bar value={share(goal)} label={t('Goal progress')} />
            <span className={`shrink-0 text-[12.5px] font-black tabular-nums ${GREEN_TEXT}`}>{pct}%</span>
          </div>
        </div>
      </section>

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
          <MonthView key={`m-${goal.id}`} roadmap={map} />
          <section aria-label={t('Your full path')}>
            <h2 className="mb-3 font-display font-black text-[18px]">{t('Your full path')}</h2>
            <Roadmap key={goal.id} roadmap={map} />
          </section>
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
