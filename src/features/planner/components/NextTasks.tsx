import { useEffect, useState } from 'react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import type { PlannerGoal, PlannerHome } from '../plannerTypes';
import { PlannerDialog } from './OfferSheet';

export function nextIsTomorrow({ next, today }: PlannerHome): boolean {
  return !!next && Date.parse(`${next.day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`) === 86_400_000;
}

/** Everything planned for the next active day, across all dreams. */
export default function NextTasks({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, language } = useTranslation();
  const { home } = usePlanner();
  const { next } = home;
  const day = next?.day;
  const [found, setFound] = useState<{ id: string; title: string; goal: PlannerGoal }[] | null>(null);

  useEffect(() => {
    if (!open || !day) return;
    let live = true;
    setFound(null);
    const goals = home.goals.filter((g) => g.status === 'active');
    // One path that does not load must not hide the others.
    void Promise.all(goals.map((goal) => plannerApi.roadmap(goal.id).then(
      (r) => r.steps.flatMap((s) => s.parts).flatMap((p) => p.tasks).filter((x) => x.day === day && x.status === 'todo').map((x) => ({ id: x.id, title: x.title, goal })),
      () => [],
    ))).then((lists) => live && setFound(lists.flat()));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, day]);

  if (!next || !day) return null;
  const goal = home.goals.find((g) => g.id === next.goalId);
  const tasks = found?.length ? found : found && goal ? [{ id: next.id, title: next.title, goal }] : null;
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
  const date = new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <PlannerDialog open={open} onClose={onClose} title={nextIsTomorrow(home) ? t("Tomorrow's tasks") : t('Next tasks')}>
      <p className={`text-[14px] font-semibold ${MUTED}`}>{date}</p>
      {tasks ? (
        <ul className="mt-3 space-y-2.5">
          {tasks.map((x) => (
            <li key={x.id} className="flex items-center gap-3 rounded-2xl border border-[#E8ECF3] dark:border-slate-700 p-3">
              <span aria-hidden className="w-12 h-12 shrink-0 rounded-xl overflow-hidden"><GoalPicture type={x.goal.type} title={x.goal.title} level={1} photoUrl={x.goal.photoUrl} size={48} still /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-display font-black text-[16px] leading-snug break-words">{x.title}</span>
                <span className={`mt-0.5 block truncate text-[13px] font-semibold ${MUTED}`}>{x.goal.title}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : <p role="status" className={`py-8 text-center text-[15px] font-semibold ${MUTED}`}>{t('Loading')}</p>}
    </PlannerDialog>
  );
}
