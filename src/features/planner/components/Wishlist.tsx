import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Play, Plus, X } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import GoalPicture from '../board/GoalPicture';
import { plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import { playPick, playUnpick } from '../lib/plannerSounds';
import type { PlannerWish } from '../plannerTypes';
import { BTN_SOFT, FOCUS } from './Roadmap';

const FIRST = 5;
const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.');

/** Dreams for later, as many as the person likes. Start one when there is a free place, or let another dream wait. */
export default function Wishlist() {
  const { t } = useTranslation();
  const { home, startDream } = usePlanner();
  const [wishes, setWishes] = useState<PlannerWish[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [error, setError] = useState('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const load = useCallback(async () => {
    setError('');
    try {
      const out = await plannerApi.wishes();
      if (alive.current) setWishes(out.wishes);
    } catch (e) {
      if (alive.current) setError(messageOf(e));
    }
  }, []);
  // A started wish leaves the list, and that changes the goals.
  useEffect(() => { void load(); }, [load, home.goals.length]);

  const add = async () => {
    const title = text.trim();
    if (busy || !title) return;
    setBusy(true);
    setError('');
    try {
      const { wish } = await plannerApi.addWish({ type: 'custom', title });
      if (!alive.current) return;
      playPick(1);
      haptic('tap');
      setText('');
      setWishes((list) => [wish, ...(list ?? []).filter((w) => w.id !== wish.id)]);
    } catch (e) {
      if (alive.current) setError(messageOf(e));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const remove = async (wish: PlannerWish) => {
    haptic('tap');
    playUnpick();
    setError('');
    setWishes((list) => (list ?? []).filter((w) => w.id !== wish.id));
    try {
      await plannerApi.deleteWish(wish.id);
    } catch (e) {
      if (!alive.current) return;
      await load();
      if (alive.current) setError(messageOf(e));
    }
  };

  const shown = all ? wishes ?? [] : (wishes ?? []).slice(0, FIRST);
  return (
    <section>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display font-black text-[18px]">{t('My wishlist')}</h2>
        {!!wishes?.length && <span className={`text-[12.5px] font-bold tabular-nums ${MUTED}`}>{wishes.length}</span>}
      </div>
      <p className={`mt-0.5 mb-2.5 text-[13.5px] font-semibold leading-snug ${MUTED}`}>{t('Save dreams for later.')}</p>
      <form className="flex gap-2.5" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <input
          value={text}
          maxLength={60}
          onChange={(e) => { setText(e.target.value); setError(''); }}
          aria-label={t('A dream for later')}
          placeholder={t('Add a dream')}
          autoComplete="off"
          enterKeyHint="done"
          className={`flex-1 min-w-0 h-12 px-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#E8ECF3] dark:border-slate-700 text-[16px] font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400 ${FOCUS}`}
        />
        <button type="submit" disabled={busy || !text.trim()} aria-label={t('Add to my wishlist')} className={`w-12 h-12 shrink-0 rounded-2xl bg-[#8B35E8] text-white flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-50 disabled:cursor-default ${FOCUS}`}>
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Plus size={22} strokeWidth={3} aria-hidden />}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-semibold text-rose-600 dark:text-rose-400">
          {t(error)} {!wishes && <button type="button" onClick={() => void load()} className="min-h-[44px] px-1 underline cursor-pointer">{t('Try again')}</button>}
        </p>
      )}
      {shown.length > 0 && (
        <ul className="mt-3 space-y-2.5">
          {shown.map((w) => (
            <li key={w.id} className={`${CARD} p-2.5 flex items-center gap-3`}>
              <span aria-hidden className="w-[48px] h-[48px] shrink-0 rounded-xl overflow-hidden"><GoalPicture type={w.type} title={w.title} level={1} size={48} still /></span>
              <span className="flex-1 min-w-0 font-display font-extrabold text-[15px] leading-tight break-words">{w.title}</span>
              <button type="button" onClick={() => { haptic('tap'); startDream({ wish: w }); }} aria-label={`${t('Start')}: ${w.title}`} className={`shrink-0 min-h-[44px] px-3.5 rounded-full bg-[#8B35E8]/10 dark:bg-purple-400/20 text-[#6420AD] dark:text-purple-200 flex items-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer active:scale-95 transition ${FOCUS}`}>
                <Play size={14} fill="currentColor" aria-hidden /> {t('Start')}
              </button>
              <button type="button" onClick={() => void remove(w)} aria-label={`${t('Remove')}: ${w.title}`} className={`-ml-1.5 w-11 h-11 shrink-0 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${MUTED} ${FOCUS}`}><X size={18} strokeWidth={2.6} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      {!all && (wishes?.length ?? 0) > FIRST && <button type="button" className={`${BTN_SOFT} mt-3`} onClick={() => setAll(true)}>{t('Show all {count}', { count: wishes!.length })}</button>}
    </section>
  );
}
