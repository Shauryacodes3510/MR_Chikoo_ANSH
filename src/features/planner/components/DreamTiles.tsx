import { ChevronRight } from 'lucide-react';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import type { GoalType } from '../plannerTypes';
import { CHIKOO_URL } from '../board/paint';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { winterArt } from '../winter/Winter';
import FitPicture from './FitPicture';
import { FOCUS } from './Roadmap';

export interface DreamTile { id: string; type: GoalType; title: string; level: number; photoUrl?: string | null }

/** Dreams as pictures: the first one wide when their number is odd, the others in twos. The colour shows how far each one is. */
export default function DreamTiles({ goals, dream = false, plain = false, chikoo = false, riseId = null, onOpen }: {
  goals: DreamTile[];
  /** Everything in full colour. */
  dream?: boolean;
  /** Only the pictures. */
  plain?: boolean;
  chikoo?: boolean;
  /** Its colour rises from grey. */
  riseId?: string | null;
  onOpen?: (id: string) => void;
}) {
  const { t } = useTranslation();
  const wide = (i: number) => goals.length === 2 || (goals.length % 2 === 1 && i === 0);
  return (
    <ul className="grid grid-cols-2 gap-3">
      {goals.map((g, i) => {
        const overall = t('{percent}% overall', { percent: Math.round(g.level * 100) });
        const last = chikoo && i === goals.length - 1;
        const body = (
          <>
            <span className="relative block">
              <FitPicture key={riseId === g.id ? 'rise' : 'still'} from={riseId === g.id ? 0 : undefined} type={g.type} title={g.title} level={dream ? 1 : g.level} photoUrl={g.photoUrl} ratio={wide(i) ? (goals.length === 2 ? 2.5 : 2.1) : 1.24} corners={plain ? '!rounded-2xl' : '!rounded-none'} still={isPerfLite()} />
              {!plain && !dream && <span className="absolute left-2 top-2 max-w-[calc(100%-16px)] rounded-full bg-[#17171c]/90 text-white px-3 py-1 font-display font-extrabold text-[13.5px] leading-tight">{overall}</span>}
              {last && <img src={HOLIDAY_THEME ? winterArt('chikoo-gift') : CHIKOO_URL} alt="" draggable={false} className={`absolute bottom-0 -right-1 h-auto max-w-none select-none pointer-events-none ${wide(i) ? 'w-[96px]' : 'w-[50%] max-w-[110px]'}`} />}
            </span>
            {!plain && (
              <span className="flex-1 px-3 py-2.5 flex items-center gap-1 font-display font-extrabold leading-tight">
                <span className={`min-w-0 line-clamp-2 break-words py-0.5 ${wide(i) ? 'text-[17px]' : 'text-[15.5px]'}`}>{g.title}</span>
                {onOpen && <ChevronRight size={18} strokeWidth={3} className="shrink-0" aria-hidden />}
              </span>
            )}
          </>
        );
        const look = plain ? 'block w-full' : 'w-full h-full flex flex-col text-left rounded-2xl overflow-hidden border border-[#E8ECF3] dark:border-white/10 bg-white dark:bg-[#242424]';
        return (
          <li key={g.id} className={wide(i) ? 'col-span-2' : ''}>
            {onOpen
              ? <button type="button" onClick={() => onOpen(g.id)} aria-label={`${t('Open {goal}', { goal: g.title })}${dream ? '' : `, ${overall}`}`} className={`${look} cursor-pointer active:scale-[0.985] transition ${FOCUS}`}>{body}</button>
              : <span className={look}>{body}</span>}
          </li>
        );
      })}
    </ul>
  );
}
