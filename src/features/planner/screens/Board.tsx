import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Circle, Plus, Share2, SlidersHorizontal } from 'lucide-react';
import { ChikooMascot } from '../../../components/ChikooMascot';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import VisionBoard from '../board/VisionBoard';
import { boardWords } from '../board/boardWords';
import CustomiseBoard from '../components/CustomiseBoard';
import DreamTiles from '../components/DreamTiles';
import NextTasks, { nextIsTomorrow } from '../components/NextTasks';
import PageHead from '../components/PageHead';
import { ChunkyButton } from '../components/PlannerTabs';
import { BTN_MAIN, BTN_SOFT, FOCUS, PURPLE_TEXT } from '../components/Roadmap';
import { usePlanner } from '../lib/PlannerContext';
import { playDream, playMoment } from '../lib/plannerSounds';

/** The board: how far every dream is, or how it looks when it comes true. */
export default function Board({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { home, boardGoals, riseGoalId, openGoal, openSetup, openStory, goTab } = usePlanner();
  const [mode, setMode] = useState<'progress' | 'dream'>('progress');
  const [changing, setChanging] = useState(false);
  const [nextOpen, setNextOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { root.current?.closest('.overflow-y-auto')?.scrollTo({ top: 0 }); }, [changing]);

  const total = home.tasks.length;
  const done = home.tasks.filter((x) => x.status === 'done').length;
  const words = boardWords(t, home.firstName, home.boardWord ?? '', { done, total });
  const shownMode = riseGoalId ? 'progress' : mode;
  const open = (id: string) => {
    const goal = home.goals.find((g) => g.id === id);
    if (goal) playDream(goal.type);
    openGoal(id);
  };

  if (changing) return <div ref={root}><CustomiseBoard onBack={() => setChanging(false)} /></div>;
  return (
    <div ref={root} className="space-y-4 font-sans">
      <PageHead title={t('Dream board')} onBack={onBack} />
      <div>
        {home.boardWord && <p className={`font-display font-black text-[16px] leading-tight break-words ${PURPLE_TEXT}`}>{words.kicker}</p>}
        <h2 className="font-display font-black text-[29px] leading-[1.2] tracking-tight break-words">{home.boardWord ? t('My dreams') : words.heading}</h2>
        {words.progress && (
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#EFE9F8] dark:bg-[#26262b] px-3.5 py-1.5 font-display font-extrabold text-[15px]">
            {words.allDone ? <Check size={18} strokeWidth={4} className="shrink-0 text-[#047857] dark:text-[#34d399]" aria-hidden /> : <Circle size={18} strokeWidth={3} className={`shrink-0 ${PURPLE_TEXT}`} aria-hidden />} {words.progress}
          </p>
        )}
      </div>

      {boardGoals.length === 0 ? (
        <section className={`${CARD} p-6 flex flex-col items-center text-center gap-2`}>
          <ChikooMascot pose="pointing" size="md" animate={!isPerfLite()} />
          <p className="font-display font-black text-[18px]">{t('No dream is running')}</p>
          <button type="button" className={`${BTN_MAIN} mt-2`} onClick={openSetup}><Plus size={18} aria-hidden /> {t('Pick a goal')}</button>
        </section>
      ) : (
        <>
          <div role="group" aria-label={t('What the board shows')} className="p-1 rounded-2xl border border-[#E8ECF3] dark:border-white/15 bg-white dark:bg-[#242424] grid grid-cols-2">
            {([['progress', t('Now')], ['dream', t('The dream')]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => { if (mode !== id) { playMoment(id === 'dream' ? 'alive' : 'task'); haptic('tap'); setMode(id); } }} className={`min-h-[44px] px-2 rounded-xl font-display font-extrabold text-[16px] cursor-pointer transition-colors ${FOCUS} ${mode === id ? 'bg-[#8B35E8] text-white' : ''}`}>{label}</button>
            ))}
          </div>
          {home.boardStyle === 'chikoo'
            ? <DreamTiles goals={boardGoals} dream={shownMode === 'dream'} chikoo riseId={riseGoalId} onOpen={open} />
            : <VisionBoard goals={boardGoals} styleId={home.boardStyle} firstName={home.firstName} word={home.boardWord ?? ''} mode={shownMode} onOpenGoal={open} riseGoalId={riseGoalId} />}
          <p className={`text-center text-[14.5px] font-semibold ${MUTED}`}>{t('Tap a dream to see its path')}</p>
          {total > done ? (
            <ChunkyButton tone="green" className="w-full !min-h-[56px] !text-[17px] !bg-[#047857] !shadow-[0_4px_0_#064E3B]" onClick={() => goTab('today')}>{t("See today's tasks")} <ArrowRight size={20} strokeWidth={3} aria-hidden /></ChunkyButton>
          ) : home.next && (
            <ChunkyButton tone="green" className="w-full !min-h-[56px] !text-[17px] !bg-[#047857] !shadow-[0_4px_0_#064E3B]" onClick={() => setNextOpen(true)}>
              {nextIsTomorrow(home) ? t("See tomorrow's tasks") : t('See the next tasks')} <ArrowRight size={20} strokeWidth={3} aria-hidden />
            </ChunkyButton>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className={`${BTN_SOFT} !px-2`} onClick={() => { soundManager.play('click'); setChanging(true); }}><SlidersHorizontal size={19} className="shrink-0" aria-hidden /> {t('Customise')}</button>
            <button type="button" className={`${BTN_SOFT} !px-2`} onClick={openStory}><Share2 size={19} className="shrink-0" aria-hidden /> {t('Share')}</button>
          </div>
        </>
      )}
      <NextTasks open={nextOpen} onClose={() => setNextOpen(false)} />
    </div>
  );
}
