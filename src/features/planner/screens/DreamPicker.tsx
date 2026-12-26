import { useMemo, useRef, useState, type Ref } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { MUTED } from '../../../components/profile/ProfileUi';
import { isPerfLite } from '../../../lib/perfMode';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import ChikooArt from '../components/ChikooArt';
import FitPicture from '../components/FitPicture';
import { DREAMS } from '../lib/dreams';
import { EXAMS } from '../lib/exams';
import type { Pick } from '../lib/setupDraft';
import { GOAL_TYPES, type GoalType, type PlannerGoal } from '../plannerTypes';

/** One card in the list. key is also the key of the pick. */
interface Choice { key: string; type: GoalType; name: string; note: string; titles: string[]; match?: RegExp }

const EXAM_CHOICES: Choice[] = EXAMS.map((e) => ({ key: `exam-${e.id}`, type: 'studies', name: e.name, note: e.note, titles: e.titles, match: e.match }));
const DREAM_CHOICES: Choice[] = GOAL_TYPES.filter((x) => x !== 'custom').map((x) => ({ key: x, type: x, name: DREAMS[x].name, note: '', titles: DREAMS[x].titles }));
const ALL = [...EXAM_CHOICES, ...DREAM_CHOICES];
const by = (...keys: string[]) => keys.map((k) => ALL.find((c) => c.key === k)!);

/** The short name of a picked dream: the card's name, or your own words. */
export const dreamName = (p: Pick, t: (key: string) => string): string =>
  t(ALL.find((c) => c.key === p.key)?.name ?? (p.title.trim() || DREAMS[p.type].name));

const TABS: { id: string; name: string; list: Choice[] }[] = [
  { id: 'popular', name: 'Popular', list: by('exam-jee', 'exam-neet', 'startup', 'fitness', 'travel', 'content') },
  { id: 'exams', name: 'Exams', list: [...EXAM_CHOICES, ...by('studies')] },
  { id: 'career', name: 'Career', list: by('startup', 'career', 'content', 'stage', 'money') },
  { id: 'life', name: 'Life', list: by('fitness', 'travel', 'family', 'home') },
  { id: 'more', name: 'More', list: by('give', 'ride', 'money', 'stage', 'studies') },
];

const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8] dark:focus-visible:ring-purple-300';

/** First page of the setup: the dream board on top fills up while dreams are picked below. */
export default function DreamPicker({ heading, picks, goals, places, free, saved, onToggle, onOwn, onRemove }: {
  heading: Ref<HTMLHeadingElement>;
  picks: Pick[];
  /** Dreams that are already going. */
  goals: PlannerGoal[];
  /** All places, and how many of them are open for this setup. */
  places: number;
  free: number;
  /** Picks the server already has: they stay. */
  saved: Record<string, string>;
  onToggle: (p: Pick) => void;
  onOwn: (title: string) => void;
  onRemove: (key: string) => void;
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [tab, setTab] = useState(TABS[0].id);
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const nameOf = (p: Pick) => dreamName(p, t);
  const words = query.trim().toLowerCase();
  const active = useMemo(() => goals.filter((g) => g.status === 'active'), [goals]);
  const shown = useMemo(() => {
    // A dream that is already going is not offered again.
    const going = (c: Choice) => active.some((g) => (c.match ? c.match.test(g.title) : g.type === c.type && g.title === t(c.titles[0])));
    if (!words) return TABS.find((x) => x.id === tab)!.list.filter((c) => !going(c));
    return ALL.filter((c) => !going(c)).filter((c) => c.match?.test(words)
      || [c.name, c.note, ...c.titles].some((s) => s && (s.toLowerCase().includes(words) || t(s).toLowerCase().includes(words))));
  }, [tab, words, t, active]);

  const empty = Math.max(0, free - picks.length);
  const own = () => { onOwn(shown.length ? '' : query.trim()); setQuery(''); };
  const tile = 'relative min-w-0 rounded-2xl p-1 flex flex-col bg-white dark:bg-[#242424] border border-white dark:border-slate-600';
  const label = 'flex-1 w-full px-1 py-1.5 flex items-center justify-center text-center font-display font-extrabold text-[13.5px] leading-tight';

  return (
    <>
      <div className="flex items-center gap-3">
        <ChikooArt pose="idle" width={92} />
        <div className="flex-1 min-w-0 border-l border-[#DFE4EE] dark:border-slate-700 pl-3.5">
          <h1 ref={heading} tabIndex={-1} className="text-[24px] font-display font-black tracking-tight leading-[1.15] focus:outline-none">{t('What are your dreams for 2027?')}</h1>
          <p className={`mt-1 text-[13.5px] font-semibold leading-snug ${MUTED}`}>
            {free > 1 ? t('Pick up to {count}. Chikoo makes a path for each one.', { count: free }) : t('Pick one. Chikoo tells you what to do each day.')}
          </p>
        </div>
      </div>

      <section aria-label={t('My dream board')} className="mt-4 rounded-[24px] bg-[#DCCBFA] dark:bg-[#35214F] p-3">
        <div className="px-1 flex items-baseline justify-between gap-2">
          <h2 className="font-display font-black text-[18px]">{t('My dream board')}</h2>
          <span className="text-[14px] font-bold tabular-nums" aria-live="polite">{t('{number} of {total}', { number: active.length + picks.length, total: places })}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2.5">
          {active.map((g) => (
            <div key={g.id} className={tile}>
              <FitPicture type={g.type} title={g.title} level={1} photoUrl={g.photoUrl} still />
              <span className={label}><span className="line-clamp-2 break-words min-w-0">{g.title}</span></span>
            </div>
          ))}
          {picks.map((p) => (
            <div key={p.key} className={tile}>
              <FitPicture type={p.type} title={p.title} level={1} still={isPerfLite()} />
              <span className={label}><span className="line-clamp-2 break-words min-w-0">{nameOf(p)}</span></span>
              {!saved[p.key] && (
                <button type="button" onClick={() => onRemove(p.key)} aria-label={`${t('Remove')}: ${nameOf(p)}`} className={`absolute -top-3 -right-3 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${RING}`}>
                  <span className="w-7 h-7 rounded-full bg-[#F1E7FF] text-[#2B1246] shadow flex items-center justify-center"><X size={17} strokeWidth={3} aria-hidden /></span>
                </button>
              )}
            </div>
          ))}
          {Array.from({ length: empty }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => list.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })}
              className={`min-h-[124px] rounded-2xl border-2 border-dashed border-[#7A28D3]/50 dark:border-purple-300/60 flex flex-col items-center justify-center gap-1 text-[#6420AD] dark:text-purple-200 cursor-pointer ${RING}`}
            >
              <Plus size={26} strokeWidth={2.6} aria-hidden />
              <span className="font-display font-extrabold text-[13px]">{t('Add dream')}</span>
            </button>
          ))}
        </div>
      </section>

      <div ref={list} className="mt-4 scroll-mt-3 flex gap-2.5">
        <label className="flex-1 min-w-0 h-12 px-3 flex items-center gap-2 rounded-2xl border-2 border-[#DFE4EE] dark:border-slate-700 bg-white dark:bg-[#242424] focus-within:border-[#8B35E8]">
          <span className="sr-only">{t('Search dreams')}</span>
          <Search size={19} className={`shrink-0 ${MUTED}`} aria-hidden />
          <input
            ref={search}
            type="search"
            value={query}
            maxLength={60}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') search.current?.blur(); }}
            enterKeyHint="search"
            autoComplete="off"
            placeholder={t('Search dreams')}
            className="flex-1 min-w-0 h-full bg-transparent text-[16px] font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
        </label>
        <button type="button" onClick={() => { onOwn(''); }} className={`shrink-0 h-12 px-3.5 rounded-2xl border-2 border-[#8B35E8] dark:border-purple-400 bg-white dark:bg-[#242424] flex items-center gap-1.5 font-display font-black text-[15px] cursor-pointer active:scale-95 transition ${RING}`}>
          <Plus size={18} strokeWidth={3} aria-hidden /> {t('My own')}
        </button>
      </div>

      {!words && (
        <div role="tablist" aria-label={t('Kinds of dreams')} className="mt-2 flex border-b-2 border-[#DFE4EE] dark:border-slate-700 overflow-x-auto scrollbar-hide">
          {TABS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={`flex-1 min-h-[46px] px-2 whitespace-nowrap font-display text-[14.5px] cursor-pointer border-b-4 rounded-t-lg ${RING} ${tab === x.id ? 'font-black border-[#8B35E8] dark:border-purple-400' : `font-bold border-transparent ${MUTED}`}`}
            >
              {t(x.name)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3.5 grid grid-cols-3 gap-2.5">
        {shown.map((c) => {
          const on = picks.some((p) => p.key === c.key);
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle({ key: c.key, type: c.type, title: t(c.titles[0]), answer: null, minutes: null })}
              className={`relative min-w-0 rounded-2xl border-2 p-2 flex flex-col cursor-pointer active:scale-[0.97] transition ${RING} ${
                on ? 'border-[#8B35E8] dark:border-purple-400 bg-[#EFE4FD] dark:bg-[#2F1D47]' : 'border-[#DFE4EE] dark:border-slate-700 bg-white dark:bg-[#242424]'
              }`}
            >
              <FitPicture type={c.type} title={c.titles[0]} level={1} still={!on || isPerfLite()} />
              <span className={label}>{t(c.name)}</span>
              <span aria-hidden className={`absolute top-1 right-1 w-7 h-7 rounded-full flex items-center justify-center border-2 ${on ? 'bg-[#8B35E8] border-white dark:border-[#2F1D47] text-white' : 'bg-white/90 dark:bg-[#1c1c1c] border-slate-400 dark:border-white'}`}>
                {on && <Check size={16} strokeWidth={4} />}
              </span>
            </button>
          );
        })}
      </div>
      {!shown.length && (
        <div className="py-4 text-center">
          <p className={`text-[15px] font-semibold ${MUTED}`}>{t('Not in the list, but it can still be your dream.')}</p>
          <button type="button" onClick={own} className={`mt-3 w-full min-h-[52px] px-4 py-2 rounded-2xl border-2 border-[#8B35E8] dark:border-purple-400 font-display font-black text-[15.5px] break-words cursor-pointer ${RING}`}>
            {t('Add "{dream}"', { dream: query.trim() })}
          </button>
        </div>
      )}
    </>
  );
}
