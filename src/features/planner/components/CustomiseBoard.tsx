import { useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Lock, Pencil } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import VisionBoard from '../board/VisionBoard';
import { BOARD_STYLES } from '../board/boardTypes';
import { plannerApi } from '../lib/api';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import { playMoment } from '../lib/plannerSounds';
import BoardWord from './BoardWord';
import DreamTiles from './DreamTiles';
import { PlannerDialog } from './OfferSheet';
import PageHead from './PageHead';
import { ChunkyButton } from './PlannerTabs';
import { BTN_MAIN, BTN_SOFT, FOCUS } from './Roadmap';

const COLOURS: Record<string, string> = {
  chikoo: '#8B35E8', poster: '#F2125F', mela: '#FF6A0D', monsoon: '#00857E', galaxy: 'linear-gradient(135deg, #4D7CFF, #5A2BEA)', candy: '#FF9CC7', scrap: '#8FD3FF',
};
const LINE = 'border-[#E0E4EC] dark:border-white/20';

/** Look, captions and word of the board. Nothing is kept until Save changes. */
export default function CustomiseBoard({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { home, boardGoals, reload, notify, openOffer } = usePlanner();
  const [look, setLook] = useState(home.boardStyle);
  const [word, setWord] = useState(home.boardWord ?? '');
  const [names, setNames] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [wordOpen, setWordOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');
  const boxes = useRef<Record<string, HTMLInputElement | null>>({});

  const clean = (s: string) => s.trim().replace(/\s+/g, ' ');
  const renamed = boardGoals.filter((g) => names[g.id] !== undefined && clean(names[g.id]) !== g.title);
  const empty = renamed.some((g) => !clean(names[g.id]));
  const changed = renamed.length > 0 || look !== home.boardStyle || word !== (home.boardWord ?? '');
  const style = BOARD_STYLES.find((s) => s.id === look) ?? BOARD_STYLES[0];
  const locked = !style.free && !home.access.paid;
  const shown = useMemo(() => boardGoals.map((g) => ({ ...g, level: 1, title: clean(names[g.id] ?? '') || g.title })), [boardGoals, names]);

  const back = () => {
    if (saving) return;
    if (changed) setLeaving(true);
    else onBack();
  };
  usePlannerBack(true, back);

  const save = async () => {
    if (saving || !changed || empty) return;
    setSaving(true);
    setError('');
    try {
      for (const g of renamed) await plannerApi.updateGoal(g.id, { title: clean(names[g.id]) });
      if (look !== home.boardStyle || word !== (home.boardWord ?? '')) await plannerApi.settings({ boardStyle: look, boardWord: word });
      try { await reload(); } catch { /* saved, the screen catches up later */ }
      playMoment('alive');
      haptic('complete');
      notify(t('Your board has a new look'));
      onBack();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');
      try { await reload(); } catch { /* a caption before the problem may be saved */ }
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 font-sans">
      <PageHead title={t('Customise board')} onBack={back} />
      <div className={look === 'chikoo' ? 'mx-auto w-[84%]' : 'mx-auto w-[74%]'}>
        {look === 'chikoo' ? <DreamTiles goals={shown} dream plain chikoo /> : <VisionBoard goals={shown} styleId={look} firstName={home.firstName} word={word} mode="dream" />}
      </div>

      <section>
        <h2 className="font-display font-black text-[18px]">{t('Board style')}</h2>
        <div role="group" aria-label={t('Board looks')} className="mt-2 -mx-4 px-3 py-1 flex gap-1 overflow-x-auto scrollbar-hide">
          {BOARD_STYLES.map((s) => {
            const usable = s.free || home.access.paid;
            const on = s.id === look;
            return (
              <button key={s.id} type="button" aria-pressed={on} aria-label={usable ? t(s.name) : t('{name}, part of the full plan', { name: t(s.name) })} disabled={saving} onClick={() => { soundManager.play('click'); haptic('tap'); setLook(s.id); }} className={`shrink-0 min-w-[70px] px-1 py-1 flex flex-col items-center gap-1.5 rounded-2xl cursor-pointer ${FOCUS} !outline-offset-0`}>
                <span aria-hidden className={`w-[50px] h-[50px] rounded-full p-[4px] border-[3px] ${on ? 'border-[#8B35E8] dark:border-[#C79BFA]' : 'border-transparent'}`}>
                  <span className="w-full h-full rounded-full flex items-center justify-center text-white" style={{ background: COLOURS[s.id] }}>{!usable && <Lock size={15} />}</span>
                </span>
                <span className={`text-[14px] leading-tight ${on ? 'font-black' : 'font-semibold'}`}>{t(s.name)}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display font-black text-[18px]">{t('Edit captions')}</h2>
        <p className={`text-[13.5px] font-semibold leading-snug ${MUTED}`}>{t('This also changes the name of the dream.')}</p>
        <ul className={`mt-2 border-t ${LINE}`}>
          {boardGoals.map((g) => (
            <li key={g.id} className={`border-b ${LINE} flex items-center`}>
              <input
                ref={(el) => { boxes.current[g.id] = el; }}
                value={names[g.id] ?? g.title}
                maxLength={60}
                disabled={saving}
                aria-label={t('Caption for {goal}', { goal: g.title })}
                aria-invalid={names[g.id] !== undefined && !clean(names[g.id])}
                onChange={(e) => { setNames((x) => ({ ...x, [g.id]: e.target.value })); setError(''); }}
                enterKeyHint="done"
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                className="flex-1 min-w-0 min-h-[52px] pl-2 bg-transparent text-[16.5px] font-semibold outline-none text-ellipsis focus:text-[#7A28D3] dark:focus:text-[#C79BFA]"
              />
              <button type="button" aria-hidden tabIndex={-1} onClick={() => { const el = boxes.current[g.id]; el?.focus(); el?.setSelectionRange(el.value.length, el.value.length); }} className="w-12 h-12 shrink-0 flex items-center justify-center cursor-pointer"><Pencil size={20} /></button>
            </li>
          ))}
          <li className={`border-b ${LINE}`}>
            <button type="button" disabled={saving} onClick={() => { soundManager.play('click'); setWordOpen(true); }} className={`w-full min-h-[52px] pl-2 pr-3 flex items-center gap-2 text-left text-[16.5px] font-semibold cursor-pointer rounded-lg ${FOCUS}`}>
              <span className={MUTED}>{t('Your word')}</span> <span className="flex-1 min-w-0 truncate py-0.5 text-right">{word || '2027'}</span> <ChevronRight size={20} className="shrink-0" aria-hidden />
            </button>
          </li>
        </ul>
        {empty && <p role="alert" className="mt-2 text-[14px] font-semibold text-rose-600 dark:text-rose-400">{t('A caption cannot be empty.')}</p>}
        {error && <p role="alert" className="mt-2 text-[14px] font-semibold text-rose-600 dark:text-rose-400">{t(error)}</p>}
      </section>

      {locked
        ? <button type="button" className={BTN_MAIN} onClick={openOffer}><Lock size={17} aria-hidden /> {t('See the full plan')}</button>
        : <ChunkyButton className="w-full !min-h-[56px] !text-[18px]" busy={saving} disabled={!changed || empty} onClick={() => void save()}>{!saving && <Check size={20} strokeWidth={3.5} aria-hidden />} {t('Save changes')}</ChunkyButton>}

      <PlannerDialog open={wordOpen} onClose={() => setWordOpen(false)} title={t('Your word for 2027')}>
        <BoardWord word={word} busy={false} onPick={(w) => { setWord(w); setWordOpen(false); }} />
      </PlannerDialog>
      <PlannerDialog open={leaving} onClose={() => setLeaving(false)} title={t('Leave without saving?')}>
        <div className="space-y-3 pb-4">
          <button type="button" className={BTN_MAIN} onClick={() => setLeaving(false)}>{t('Stay here')}</button>
          <button type="button" className={BTN_SOFT} onClick={onBack}>{t('Leave')}</button>
        </div>
      </PlannerDialog>
    </div>
  );
}
