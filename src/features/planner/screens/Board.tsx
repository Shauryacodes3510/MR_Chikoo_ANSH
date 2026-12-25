import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Plus, Share2, Type } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import VisionBoard from '../board/VisionBoard';
import { BOARD_STYLES } from '../board/boardTypes';
import BoardWord from '../components/BoardWord';
import { PlannerDialog } from '../components/OfferSheet';
import { BTN_MAIN, BTN_SOFT, FOCUS } from '../components/Roadmap';
import { plannerApi } from '../lib/api';
import { DREAMS } from '../lib/dreams';
import { usePlanner } from '../lib/PlannerContext';
import { playDream, playMoment } from '../lib/plannerSounds';
import { goalLevel } from '../plannerTypes';

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');

/** The board: how it looks, how to change it, and the path behind every dream. */
export default function Board({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { home, boardGoals, riseGoalId, reload, notify, openGoal, openSetup, openOffer, openStory } = usePlanner();
  const [mode, setMode] = useState<'progress' | 'dream'>('progress');
  const [look, setLook] = useState(home.boardStyle);
  const [saving, setSaving] = useState(false);
  const [wordOpen, setWordOpen] = useState(false);
  useEffect(() => { setLook(home.boardStyle); }, [home.boardStyle]);

  const paid = home.access.paid;
  const chosen = BOARD_STYLES.find((s) => s.id === look) ?? BOARD_STYLES[0];
  const locked = !!chosen && !chosen.free && !paid;
  const word = home.boardWord ?? '';

  const save = async (change: { boardStyle?: string; boardWord?: string }, said: string) => {
    if (saving) return false;
    setSaving(true);
    try {
      await plannerApi.settings(change);
      try { await reload(); } catch { /* saved */ }
      notify(said);
      return true;
    } catch (e) {
      notify(t(messageOf(e)));
      return false;
    } finally {
      setSaving(false);
    }
  };
  const pickWord = async (next: string) => {
    if (await save({ boardWord: next }, t('Your word is on the board'))) {
      setWordOpen(false);
      playMoment('alive');
    }
  };
  const pickLook = async (id: string, open: boolean) => {
    if (saving) return;
    soundManager.play('click');
    haptic('tap');
    setLook(id);
    if (!open || id === home.boardStyle) return; // a locked look is only a preview
    if (!(await save({ boardStyle: id }, t('Your board has a new look')))) setLook(home.boardStyle);
  };
  const open = (id: string) => {
    const goal = home.goals.find((g) => g.id === id);
    if (goal) playDream(goal.type);
    openGoal(id);
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-2">
        <button type="button" onClick={onBack} aria-label={t('Back')} className={`w-11 h-11 shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition ${CARD} ${FOCUS}`}>
          <ChevronLeft size={21} aria-hidden />
        </button>
        <h1 className="flex-1 min-w-0 text-[21px] font-display font-black tracking-tight leading-tight">{t('My board')}</h1>
        <div role="group" aria-label={t('What the board shows')} className="shrink-0 flex rounded-full bg-slate-200 dark:bg-[#2c2c2c] p-1">
          {([['progress', t('Now')], ['dream', t('The dream')]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => { if (mode !== id) { playMoment(id === 'dream' ? 'alive' : 'task'); setMode(id); } }}
              className={`min-h-[40px] px-3.5 rounded-full font-display font-extrabold text-[14px] cursor-pointer transition-colors ${FOCUS} ${mode === id ? 'bg-white dark:bg-[#8B35E8] shadow-sm' : MUTED}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {boardGoals.length > 0 && (
        <section aria-label={t('My board')}>
          <VisionBoard goals={boardGoals} styleId={look} firstName={home.firstName} word={word} mode={riseGoalId ? 'progress' : mode} onOpenGoal={open} riseGoalId={riseGoalId} className="w-full" />
          <div role="group" aria-label={t('Board looks')} className="mt-3 -mx-4 px-4 py-1 flex gap-2 overflow-x-auto scrollbar-hide">
            {BOARD_STYLES.map((s) => {
              const usable = s.free || paid;
              const on = s.id === look;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={usable ? t(s.name) : t('{name}, part of the full plan', { name: t(s.name) })}
                  disabled={saving}
                  onClick={() => void pickLook(s.id, usable)}
                  className={`shrink-0 min-h-[44px] px-4 rounded-full border flex items-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer disabled:cursor-wait ${FOCUS} ${
                    on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-white dark:bg-[#303030] border-[#E8ECF3] dark:border-slate-700'
                  }`}
                >
                  {!usable && <Lock size={13} aria-hidden />} {t(s.name)}
                </button>
              );
            })}
          </div>
          {locked ? (
            <button type="button" className={`${BTN_MAIN} mt-3`} onClick={openOffer}><Lock size={17} aria-hidden /> {t('See the full plan')}</button>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" className={`${BTN_SOFT} !px-2`} onClick={() => setWordOpen(true)}><Type size={18} className="shrink-0" aria-hidden /> {t('Change word')}</button>
              <button type="button" className={`${BTN_MAIN} !px-2`} onClick={openStory}><Share2 size={18} className="shrink-0" aria-hidden /> {t('Share')}</button>
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-2.5 px-1 font-display font-black text-[18px]">{t('Your path to each dream')}</h2>
        <ul className="space-y-3">
          {home.goals.map((g) => {
            const { colors } = DREAMS[g.type] ?? DREAMS.custom;
            const pct = Math.round(goalLevel(g) * 100);
            return (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => open(g.id)}
                  className={`w-full rounded-3xl p-3 flex items-center gap-3 text-left text-white cursor-pointer active:translate-y-1 active:!shadow-none transition-all ${FOCUS} ${g.status === 'paused' ? 'opacity-60' : ''}`}
                  style={{ background: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})`, boxShadow: `0 5px 0 ${colors[2]}` }}
                >
                  <span aria-hidden className="shrink-0 rounded-2xl ring-2 ring-white/70"><GoalPicture type={g.type} level={1} photoUrl={g.photoUrl} size={64} still /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-black text-[17px] leading-tight break-words">{g.title}</span>
                    <span className="mt-1 block truncate text-[13px] font-bold">{g.status === 'paused' ? t('Paused') : g.status === 'done' ? t('Finished') : g.currentStep}</span>
                    <span className="mt-2 flex items-center gap-2">
                      <span aria-hidden className="h-2.5 flex-1 rounded-full bg-white/25 overflow-hidden"><span className="block h-full rounded-full bg-white" style={{ width: `${pct}%` }} /></span>
                      <span className="text-[13px] font-black tabular-nums">{pct}%</span>
                    </span>
                  </span>
                  <ChevronRight size={20} strokeWidth={3} className="shrink-0" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
        {home.goals.filter((g) => g.status === 'active').length < home.access.maxGoals && (
          <button type="button" className={`${BTN_SOFT} mt-4`} onClick={openSetup}><Plus size={18} aria-hidden /> {t('Add another goal')}</button>
        )}
      </section>

      <PlannerDialog open={wordOpen} onClose={() => setWordOpen(false)} title={t('Your word for 2027')} locked={saving}>
        <BoardWord word={word} busy={saving} onPick={(w) => void pickWord(w)} />
      </PlannerDialog>
    </div>
  );
}
