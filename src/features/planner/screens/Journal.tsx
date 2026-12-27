import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, Link2, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { PageTop } from '../components/Focus';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { winterArt } from '../winter/Winter';
import type { NoteDraft } from '../components/NoteEditor';
import { ChunkyButton } from '../components/PlannerTabs';
import { formatDay } from '../components/Roadmap';
import { plannerApi } from '../lib/api';
import { addDays, addMonths, monthStart } from '../lib/dates';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import type { PlannerNote } from '../plannerTypes';

type Tab = 'all' | 'diary' | 'task' | 'saved';
const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]';
const ROUND = `w-11 h-11 shrink-0 rounded-xl flex items-center justify-center cursor-pointer active:scale-90 transition disabled:opacity-30 disabled:cursor-default ${RING}`;

/** Every note and diary page, by month. `version` goes up when one was saved or deleted. */
export default function Journal({ version, onWrite, onClose }: { version: number; onWrite: (draft: NoteDraft) => void; onClose: () => void }) {
  const { t, language } = useTranslation();
  const { home } = usePlanner();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const { today } = home;
  usePlannerBack(true, onClose);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, []);

  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('all');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [filtering, setFiltering] = useState(false);
  const [words, setWords] = useState('');
  const [asked, setAsked] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setAsked(words.trim()), words.trim() ? 350 : 0);
    return () => clearTimeout(id);
  }, [words]);

  /** Search and bookmarks look at every month. */
  const wide = asked ? `q:${asked}` : tab === 'saved' ? 'saved' : '';
  const wanted = wide || month;
  const [loaded, setLoaded] = useState<{ key: string; notes: PlannerNote[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const turn = useRef(0);
  const load = useCallback(async () => {
    const mine = ++turn.current;
    setFailed(null);
    try {
      const { notes } = await (asked ? plannerApi.searchNotes(asked) : wide ? plannerApi.savedNotes() : plannerApi.notes(month));
      if (mine === turn.current) setLoaded({ key: wanted, notes });
    } catch (e) {
      if (mine === turn.current) setFailed(e instanceof Error ? e.message : 'That did not work. Please try again.');
    }
  }, [asked, wide, month, wanted]);
  useEffect(() => { void load(); }, [load, version]);

  const notes = loaded?.key === wanted ? loaded.notes : null;
  const shown = useMemo(() => (notes ?? []).filter((n) => (tab === 'all' || (tab === 'saved' ? n.saved : n.kind === tab))
    && (!goalId || n.goalId === goalId) && (wide || !day || n.day === day)), [notes, tab, goalId, day, wide]);
  const groups = useMemo(() => [...new Set(shown.map((n) => n.day))].map((d) => ({ day: d, notes: shown.filter((n) => n.day === d) })), [shown]);
  const withNotes = useMemo(() => new Set(wide ? [] : (notes ?? []).map((n) => n.day)), [notes, wide]);

  const days = useMemo(() => {
    const out: string[] = [];
    for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) out.push(d);
    return out;
  }, [month]);
  const marked = day ?? (today.startsWith(month) ? today : null);
  const strip = useRef<HTMLDivElement>(null);
  const placedMonth = useRef('');
  useEffect(() => {
    const box = strip.current;
    if (!box || placedMonth.current === month) return;
    placedMonth.current = month;
    // Today is second from the right, as the days after it are empty anyway.
    const at = days.indexOf(marked ?? days[0]);
    box.scrollLeft = Math.max(0, at - 5) * (box.scrollWidth / days.length);
  }, [days, marked, month]);

  const tap = () => { soundManager.play('click'); haptic('tap'); };
  const move = (n: number) => { tap(); setDay(null); setMonth(addMonths(`${month}-01`, n).slice(0, 7)); };
  const dayName = (d: string) => {
    const short = formatDay(d, language, { day: 'numeric', month: 'short' });
    if (d === today) return `${t('Today')} · ${short}`;
    if (d === addDays(today, -1)) return `${t('Yesterday')} · ${short}`;
    return formatDay(d, language, { weekday: 'short', day: 'numeric', month: 'short', ...(d.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}) });
  };
  const chip = (on: boolean) => `shrink-0 max-w-[220px] truncate min-h-[40px] px-3.5 rounded-xl border font-display font-extrabold text-[13.5px] cursor-pointer transition ${RING} ${on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'border-[#E0E4EC] dark:border-white/20'}`;
  const tabs: { id: Tab; label: string }[] = [{ id: 'all', label: t('All notes') }, { id: 'diary', label: t('Diary') }, { id: 'task', label: t('Tasks') }];
  const thisMonth = monthStart(today).slice(0, 7);

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      initial={reduced ? { opacity: 0 } : { x: '100%' }}
      animate={reduced ? { opacity: 1 } : { x: 0 }}
      exit={reduced ? { opacity: 0 } : { x: '100%' }}
      transition={reduced ? { duration: 0.12 } : { type: 'spring', damping: 34, stiffness: 340 }}
      className={`absolute inset-0 z-[36] flex flex-col focus:outline-none ${PAGE_BG} text-[#172033] dark:text-white`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="w-full max-w-md mx-auto px-4 pb-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}>
          <h2 id={titleId}><PageTop label={t('My journal')} onBack={onClose} /></h2>

          {/* Dimmed, not removed, while the list covers every month: nothing jumps under the finger. */}
          <div inert={!!wide} className={`transition-opacity ${wide ? 'opacity-35' : ''}`}>
            <div className="flex items-center justify-between">
              <button type="button" aria-label={t('Month before')} onClick={() => move(-1)} disabled={month <= '2026-01'} className={`${ROUND} -ml-2`}><ChevronLeft size={24} aria-hidden /></button>
              <p aria-live="polite" className="font-display font-black text-[17px]">{formatDay(month, language, { month: 'long', year: 'numeric' })}</p>
              <button type="button" aria-label={t('Next month')} onClick={() => move(1)} disabled={month >= thisMonth} className={`${ROUND} -mr-2`}><ChevronRight size={24} aria-hidden /></button>
            </div>
            <div ref={strip} className="mt-1 flex overflow-x-auto scrollbar-hide overscroll-x-contain">
              {days.map((d) => {
                const on = d === marked;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={d > today}
                    aria-pressed={d === day}
                    aria-label={`${formatDay(d, language, { weekday: 'long', day: 'numeric', month: 'long' })}${withNotes.has(d) ? `, ${t('has notes')}` : ''}`}
                    onClick={() => { tap(); setDay(d === day ? null : d); }}
                    className={`relative w-[14.2857%] shrink-0 h-12 flex items-center justify-center cursor-pointer disabled:cursor-default disabled:opacity-40 rounded-xl focus-visible:ring-inset ${RING}`}
                  >
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-[16px] tabular-nums ${on ? 'bg-[#8B35E8] dark:bg-[#B57BFF] text-white dark:text-[#1A1024] font-black' : 'font-bold'}`}>{Number(d.slice(8))}</span>
                    {withNotes.has(d) && !on && <span aria-hidden className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#8B35E8] dark:bg-[#B57BFF]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <label className="flex-1 min-w-0 h-12 px-3.5 rounded-2xl border border-[#E0E4EC] dark:border-white/20 bg-white dark:bg-[#242426] flex items-center gap-2.5 focus-within:ring-2 focus-within:ring-[#8B35E8]">
              <Search size={19} className={`shrink-0 ${MUTED}`} aria-hidden />
              <input value={words} maxLength={80} onChange={(e) => setWords(e.target.value)} aria-label={t('Search notes')} placeholder={t('Search notes')} enterKeyHint="search" className="flex-1 min-w-0 bg-transparent outline-none text-[16px] placeholder:text-slate-500 dark:placeholder:text-slate-400" />
              {words && <button type="button" aria-label={t('Clear search')} onClick={() => setWords('')} className={`-mr-2 w-9 h-9 flex items-center justify-center cursor-pointer rounded-lg ${RING}`}><X size={18} aria-hidden /></button>}
            </label>
            <button type="button" aria-label={t('Choose a dream')} aria-expanded={filtering} onClick={() => { tap(); setFiltering(!filtering); if (filtering) setGoalId(null); }} className={`${ROUND} ${goalId ? 'text-[#8B35E8] dark:text-[#C08BFF]' : ''}`}><SlidersHorizontal size={22} aria-hidden /></button>
          </div>
          {filtering && (
            <div role="group" aria-label={t('Choose a dream')} className="mt-2.5 flex gap-2 overflow-x-auto scrollbar-hide p-0.5">
              <button type="button" aria-pressed={!goalId} onClick={() => { tap(); setGoalId(null); }} className={chip(!goalId)}>{t('All dreams')}</button>
              {home.goals.map((g) => <button key={g.id} type="button" aria-pressed={goalId === g.id} onClick={() => { tap(); setGoalId(g.id); }} className={chip(goalId === g.id)}>{g.title}</button>)}
            </div>
          )}

          <div role="group" aria-label={t('Show')} className="mt-2.5 flex items-stretch border-b border-slate-300 dark:border-white/20">
            {tabs.map((x) => (
              <button key={x.id} type="button" aria-pressed={tab === x.id} onClick={() => { tap(); setTab(x.id); }} className={`relative flex-1 min-h-[46px] font-display text-[15px] cursor-pointer rounded-t-lg ${RING} ${tab === x.id ? 'font-black' : 'font-bold'}`}>
                {x.label}{tab === x.id && <span aria-hidden className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-[#8B35E8] dark:bg-[#B57BFF]" />}
              </button>
            ))}
            <button type="button" aria-label={t('Bookmarked')} aria-pressed={tab === 'saved'} onClick={() => { tap(); setTab('saved'); }} className={`relative w-14 flex items-center justify-center cursor-pointer rounded-t-lg ${RING}`}>
              <Bookmark size={21} className={tab === 'saved' ? 'fill-current' : ''} aria-hidden />{tab === 'saved' && <span aria-hidden className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-[#8B35E8] dark:bg-[#B57BFF]" />}
            </button>
          </div>

          {failed && !notes ? (
            <div className="mt-8 text-center">
              <p role="alert" className="text-[15px] font-semibold">{t(failed)}</p>
              <ChunkyButton tone="white" className="mt-4" onClick={() => void load()}>{t('Try again')}</ChunkyButton>
            </div>
          ) : !notes ? (
            <div aria-label={t('Loading')} role="status" className="mt-5 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-2xl bg-slate-200/70 dark:bg-white/5 motion-safe:animate-pulse" />)}</div>
          ) : !shown.length ? (
            <div className="mt-6 text-center">
              <img src={HOLIDAY_THEME ? winterArt('chikoo-journal') : '/mascot/talk/write.webp'} alt="" width={HOLIDAY_THEME ? 430 : 720} height={HOLIDAY_THEME ? 480 : 655} className="mx-auto w-[150px] h-auto" />
              <p className="mt-3 font-display font-black text-[17px]">{asked ? t('Nothing found') : tab === 'saved' ? t('No bookmarks yet') : t('Nothing written here yet')}</p>
              <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{asked ? t('Try another word.') : tab === 'saved' ? t('Tap the bookmark in a note to keep it here.') : t('Two lines are enough. Chikoo has a pencil ready.')}</p>
            </div>
          ) : groups.map((g) => (
            <section key={g.day} className="mt-4">
              <h3 className="font-display font-extrabold text-[15px] text-[#7A28D3] dark:text-[#C79BFA]">{dayName(g.day)}</h3>
              <ul>
                {g.notes.map((n) => {
                  const first = n.body.replace(/\n+/g, n.kind === 'task' ? ', ' : ' ') || n.takeaway;
                  const Icon = n.kind === 'task' ? Link2 : BookOpen;
                  const name = n.title || (n.kind === 'task' ? t('Task note') : t('My diary'));
                  return (
                    <li key={n.id} className="border-b border-slate-200 dark:border-white/15">
                      <button type="button" onClick={() => { tap(); onWrite({ kind: n.kind, day: n.day, note: n }); }} className={`w-full min-h-[68px] py-2.5 flex items-center gap-3 text-left cursor-pointer rounded-lg ${RING}`}>
                        <Icon size={21} className="shrink-0 text-[#8B35E8] dark:text-[#C08BFF]" aria-hidden />
                        <span className="flex-1 min-w-0">
                          <span className="flex items-center gap-1.5 font-display font-black text-[16px] leading-snug"><span className="truncate">{name}</span>{n.saved && <Bookmark size={14} className="shrink-0 fill-current text-[#8B35E8] dark:text-[#C08BFF]" aria-label={t('Bookmarked')} />}</span>
                          {first && <span className={`block truncate text-[14px] ${MUTED}`}>{first}</span>}
                        </span>
                        {n.photoUrl ? <img src={n.photoUrl} alt="" loading="lazy" className="w-16 h-12 shrink-0 rounded-lg object-cover" /> : <ChevronRight size={20} className="shrink-0" aria-hidden />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <div className="shrink-0 w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}>
        <ChunkyButton className="w-full !min-h-[56px] !text-[18px]" onClick={() => onWrite({ kind: 'diary', day: wide ? today : day ?? today })}><Plus size={22} strokeWidth={3} aria-hidden /> {t('New entry')}</ChunkyButton>
      </div>
    </motion.div>
  );
}
