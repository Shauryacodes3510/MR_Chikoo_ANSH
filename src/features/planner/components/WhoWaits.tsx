import { Pause } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { goalLevel, type PlannerGoal } from '../plannerTypes';
import { FOCUS } from './Roadmap';

/** All places are taken: which dream makes room for the new one? */
export default function WhoWaits({ goals, onPick }: { goals: PlannerGoal[]; onPick: (goal: PlannerGoal) => void }) {
  const { t } = useTranslation();
  return (
    <div className="font-sans">
      <p className={`text-[14.5px] font-semibold leading-snug ${MUTED}`}>{t('Up to {count} dreams can run at a time. The one you tap is paused when the new one starts. Its progress is safe.', { count: goals.length })}</p>
      <ul className="mt-4 space-y-2.5">
        {goals.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={() => onPick(g)} className={`${CARD} w-full p-2.5 flex items-center gap-3 text-left cursor-pointer active:scale-[0.99] transition ${FOCUS}`}>
              <span aria-hidden className="w-[52px] h-[52px] shrink-0 rounded-xl overflow-hidden"><GoalPicture type={g.type} title={g.title} level={goalLevel(g)} photoUrl={g.photoUrl ?? undefined} size={52} still /></span>
              <span className="flex-1 min-w-0 font-display font-extrabold text-[15.5px] leading-tight break-words">{g.title}</span>
              <Pause size={18} className={`shrink-0 ${MUTED}`} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
