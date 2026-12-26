import { useState, type ReactNode, type Ref } from 'react';
import { Check, Pencil } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import ChikooArt, { type ChikooArtPose } from '../components/ChikooArt';
import DeadlinePicker from '../components/DeadlinePicker';
import TimeStepper, { StepButton } from '../components/TimeStepper';
import { questionFor } from '../lib/dreamQuestions';
import { DREAMS } from '../lib/dreams';
import { EXAMS, examOf } from '../lib/exams';
import type { Pick } from '../lib/setupDraft';
import { MIN_MINUTES, mostFor, stepTime } from '../lib/timeSplit';
import { dreamName } from './DreamPicker';

/** The pages after the dream board: three questions about each dream, one on a page, then one page about time. */

const H1 = 'text-[26px] font-display font-black tracking-tight leading-tight focus:outline-none';
const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8] dark:focus-visible:ring-purple-300';
const ON = 'border-[#8B35E8] dark:border-purple-400 bg-[#EFE4FD] dark:bg-[#2F1D47]';
const OFF = 'border-[#DFE4EE] dark:border-slate-600 bg-white dark:bg-[#242424]';

export const isAnswered = (p: Pick) => p.title.trim().length >= 3 && p.answer !== null && p.deadline !== undefined;

/** Which dream Chikoo is asking about. A tap goes back to a dream. */
export function DreamChips({ picks, now, onOpen }: { picks: Pick[]; now: number; onOpen: (i: number) => void }) {
  const { t } = useTranslation();
  if (picks.length < 2) return null;
  return (
    <div className="mb-5 flex gap-2">
      {picks.map((p, i) => {
        const done = i !== now && isAnswered(p);
        const open = i === now || picks.slice(0, i).every(isAnswered);
        return (
          <button
            key={p.key}
            type="button"
            disabled={!open}
            aria-current={i === now ? 'step' : undefined}
            onClick={() => onOpen(i)}
            className={`flex-1 min-w-0 min-h-[44px] px-2.5 rounded-full border-2 flex items-center justify-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer disabled:cursor-default transition ${RING} ${i === now ? ON : OFF}`}
          >
            {done && <Check size={16} strokeWidth={4} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-label={t('Done')} />}
            <span className="truncate">{dreamName(p, t)}</span>
          </button>
        );
      })}
    </div>
  );
}

function Says({ pose, children }: { pose: ChikooArtPose; children: ReactNode }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <ChikooArt pose={pose} width={92} />
      <p className="min-w-0 rounded-2xl rounded-bl-md bg-white dark:bg-[#2a2a2a] border border-[#DFE4EE] dark:border-transparent px-4 py-3 font-display font-bold text-[17px] leading-snug break-words">{children}</p>
    </div>
  );
}

export function TitleQuestion({ heading, pick, locked, onTitle, onIdea, onNext }: {
  heading: Ref<HTMLHeadingElement>; pick: Pick; locked: boolean; onTitle: (title: string) => void; onIdea: (title: string) => void; onNext: () => void;
}) {
  const { t } = useTranslation();
  const own = pick.key.startsWith('own-');
  const exam = examOf(pick.type, pick.title);
  // An exam card keeps its own ideas while the box is empty or half typed.
  const ideas = (exam ?? EXAMS.find((e) => pick.key === `exam-${e.id}`) ?? DREAMS[pick.type]).titles;
  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={H1}>{t('Say it in your words')}</h1>
      <Says pose="idle">{own ? t('What is your dream?') : t("What's your {dream} goal?", { dream: dreamName(pick, t) })}</Says>
      <label className="relative mt-5 block">
        <span className="sr-only">{t('My goal')}</span>
        <textarea
          value={pick.title}
          maxLength={60}
          rows={2}
          disabled={locked}
          onChange={(e) => onTitle(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); onNext(); } }}
          enterKeyHint="next"
          autoComplete="off"
          placeholder={t('I want to...')}
          className="block w-full rounded-2xl border-2 border-[#8B35E8] dark:border-purple-400 bg-white dark:bg-[#242424] py-3.5 pl-4 pr-12 text-[18px] font-display font-bold leading-snug resize-none placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B35E8]/40 disabled:opacity-60"
        />
        <Pencil size={20} className={`absolute right-4 top-4 pointer-events-none ${MUTED}`} aria-hidden />
      </label>
      {!locked && (
        <>
          <p className={`mt-5 text-[14px] font-bold ${MUTED}`}>{t('Quick ideas')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ideas.map((s) => {
              const on = t(s) === pick.title.trim();
              return (
                <button key={s} type="button" aria-pressed={on} onClick={() => onIdea(t(s))} className={`min-h-[44px] max-w-full rounded-[22px] border-2 px-3.5 py-2 text-left text-[14px] leading-snug font-display font-extrabold cursor-pointer active:scale-95 transition ${RING} ${on ? ON : OFF}`}>{t(s)}</button>
              );
            })}
          </div>
        </>
      )}
      {exam && (
        <p className={`mt-5 text-[14px] font-semibold leading-snug ${MUTED}`} aria-live="polite">
          {t('Chikoo has a ready {exam} path: 7 main steps, chapter by chapter.', { exam: t(exam.name) })}
        </p>
      )}
    </>
  );
}

export function LevelQuestion({ heading, pick, locked, onAnswer }: { heading: Ref<HTMLHeadingElement>; pick: Pick; locked: boolean; onAnswer: (n: number) => void }) {
  const { t } = useTranslation();
  const q = questionFor(pick.type, pick.title);
  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={H1}>{pick.key.startsWith('own-') ? t('Your path') : t('Your {dream} path', { dream: dreamName(pick, t) })}</h1>
      <p className="mt-4 ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md bg-[#DCCBFA] dark:bg-[#3B2459] px-4 py-3 font-display font-bold text-[16px] leading-snug break-words">{pick.title}</p>
      <Says pose="think1">{t(q.ask)}</Says>
      <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={t(q.ask)}>
        {q.answers.map((a, n) => {
          const on = pick.answer === n;
          return (
            <button key={a} type="button" role="radio" aria-checked={on} disabled={locked} onClick={() => onAnswer(n)} className={`w-full min-h-[56px] rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-3 text-left font-display font-extrabold text-[16px] cursor-pointer active:translate-y-0.5 transition ${RING} ${on ? ON : OFF}`}>
              {t(a)}
              <span aria-hidden className={`w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center ${on ? 'border-[#8B35E8] bg-[#8B35E8]' : 'border-slate-400'}`}>
                {on && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function DateQuestion({ heading, pick, today, locked, onDeadline }: {
  heading: Ref<HTMLHeadingElement>; pick: Pick; today: string; locked: boolean; onDeadline: (day: string | null) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={H1}>{t('Set a date')}</h1>
      <p className="mt-4 ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md bg-[#DCCBFA] dark:bg-[#3B2459] px-4 py-3 font-display font-bold text-[16px] leading-snug break-words">{pick.title}</p>
      <Says pose="talk1">{examOf(pick.type, pick.title) ? t('When is the exam?') : t('By when do you want it?')}</Says>
      <div className="mt-5"><DeadlinePicker big value={pick.deadline} today={today} disabled={locked} onChange={onDeadline} /></div>
      <p className={`mt-3 text-[14px] font-semibold leading-snug ${MUTED}`}>{t('You can change it later in Me.')}</p>
    </>
  );
}

const PRESETS = [30, 60, 120, 180];
/** Dark text is readable on all three. */
const COLORS = ['#C084FC', '#5CE1F5', '#FCC55B'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function RoutineQuestion({ heading, picks, saved, days, onTotal, onOne, onDay }: {
  heading: Ref<HTMLHeadingElement>;
  picks: Pick[];
  /** Dreams the server already has: their time stays. */
  saved: Record<string, string>;
  days: number[];
  onTotal: (minutes: number) => void;
  onOne: (key: string, minutes: number) => void;
  onDay: (day: number) => void;
}) {
  const { t } = useTranslation();
  const ready = picks.every((p) => p.minutes);
  const total = ready ? picks.reduce((sum, p) => sum + p.minutes!, 0) : 0;
  const [open, setOpen] = useState(false);
  /** The dream whose own hours and minutes are open. */
  const [own, setOwn] = useState('');
  const custom = open || (ready && !PRESETS.includes(total));
  const locked = picks.some((p) => saved[p.key]);
  const least = Math.max(10, picks.length * MIN_MINUTES);
  const long = (m: number) => (m < 120 ? t('{count} min', { count: m })
    : m % 60 ? t('{hours} h {minutes} min', { hours: Math.floor(m / 60), minutes: m % 60 }) : t('{count} hours', { count: m / 60 }));
  const box = (on: boolean) => `min-h-[52px] rounded-2xl border-2 px-3 font-display font-extrabold text-[16px] cursor-pointer active:translate-y-0.5 transition disabled:opacity-50 disabled:cursor-default ${RING} ${on ? ON : OFF}`;
  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={H1}>{t('Your daily routine')}</h1>
      <Says pose="hype">
        {picks.length > 1 ? t('How much time can you give all {count} dreams together each day?', { count: picks.length }) : t('How much time can you give your dream each day?')}
      </Says>

      <div className="mt-5 grid grid-cols-2 gap-2.5" role="group" aria-label={t('How much time a day?')}>
        {PRESETS.map((m) => (
          <button key={m} type="button" aria-pressed={!custom && total === m} disabled={locked} onClick={() => { setOpen(false); onTotal(m); }} className={box(!custom && total === m)}>
            {m === 30 ? t('{count} min', { count: 30 }) : m === 60 ? t('1 hour') : t('{count} hours', { count: m / 60 })}
          </button>
        ))}
        {!custom && (
          <button type="button" disabled={locked} onClick={() => { setOpen(true); if (!ready) onTotal(45); }} className={`${box(false)} col-span-2 inline-flex items-center justify-center gap-2`}>
            <Pencil size={16} aria-hidden /> {t('Set my own time')}
          </button>
        )}
      </div>
      {custom && !locked && <div className="mt-2.5"><TimeStepper value={total} min={least} onChange={onTotal} /></div>}

      {ready && (
        <section className="mt-5 border-t border-[#DFE4EE] dark:border-slate-700 pt-4" aria-label={t('Suggested daily split')}>
          {picks.length > 1 && (
            <>
              <h2 className={`text-[14.5px] font-bold ${MUTED}`}>{t('Suggested daily split')}</h2>
              <div className="mt-2 h-9 rounded-xl overflow-hidden flex" aria-hidden>
                {picks.map((p, i) => {
                  const share = (p.minutes! / total) * 100;
                  return (
                    <span key={p.key} className="flex items-center justify-center overflow-hidden text-[13px] font-black tabular-nums text-[#17131f] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${share}%`, background: COLORS[i % 3] }}>
                      {share >= 12 && `${Math.round(share * 10) / 10}%`}
                    </span>
                  );
                })}
              </div>
              <ul className="mt-2">
                {picks.map((p, i) => {
                  const name = dreamName(p, t);
                  const most = mostFor(picks.map((x) => x.minutes!), i, picks.map((x) => !!saved[x.key]));
                  // The others give and take, so someone else must still be open.
                  const stuck = !!saved[p.key] || !picks.some((x) => x !== p && !saved[x.key]);
                  return (
                    <li key={p.key}>
                      <div className="min-h-[50px] flex items-center gap-2">
                      <span className="w-3.5 h-3.5 shrink-0 rounded-full" style={{ background: COLORS[i % 3] }} aria-hidden />
                      <span className="flex-1 min-w-0 truncate font-display font-extrabold text-[16px]">{name}</span>
                      <StepButton up={false} label={`${name}: ${t('Less time')}`} disabled={stuck || p.minutes! <= MIN_MINUTES} onClick={() => onOne(p.key, stepTime(p.minutes!, false))} />
                      <button type="button" aria-expanded={own === p.key} aria-label={`${name}: ${long(p.minutes!)}. ${t('Set my own time')}`} disabled={stuck} onClick={() => setOwn(own === p.key ? '' : p.key)} className={`min-w-[78px] min-h-[44px] px-2 rounded-xl border-2 inline-flex items-center justify-center gap-1 font-display font-extrabold text-[14.5px] tabular-nums cursor-pointer active:scale-95 transition disabled:cursor-default ${RING} ${own === p.key ? ON : OFF}`}>{long(p.minutes!)} <Pencil size={13} className="shrink-0" aria-hidden /></button>
                      <StepButton up label={`${name}: ${t('More time')}`} disabled={stuck || p.minutes! >= most} onClick={() => onOne(p.key, stepTime(p.minutes!, true))} />
                      </div>
                      {own === p.key && !stuck && (
                        <div className="mb-3"><TimeStepper value={p.minutes!} min={MIN_MINUTES} max={most} onChange={(m) => onOne(p.key, m)} /></div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className={`mt-1 text-[13.5px] font-semibold leading-snug ${MUTED}`}>{t('Give one more time and the others get less. Your total stays the same.')}</p>
            </>
          )}
          <p className={`${picks.length > 1 ? 'mt-1.5' : ''} text-[13.5px] font-semibold leading-snug ${MUTED}`}>{t('Chikoo gives you small tasks. The rest of this time is for your own practice.')}</p>
        </section>
      )}

      <h2 className={`mt-5 text-[14.5px] font-bold ${MUTED}`}>{t('Which days?')}</h2>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {DAYS.map((d, i) => {
          const on = days.includes(i + 1);
          return (
            <button key={d} type="button" aria-pressed={on} onClick={() => onDay(i + 1)} className={`min-w-0 h-12 rounded-xl border-2 font-display font-black text-[13px] cursor-pointer active:scale-95 transition ${RING} ${on ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : OFF}`}>{t(d)}</button>
          );
        })}
      </div>
      <p className={`mt-2 text-[13.5px] font-semibold ${days.length ? MUTED : 'text-amber-700 dark:text-amber-300'}`} aria-live="polite">
        {days.length ? t('The other days are rest days. Rest is allowed.') : t('Pick at least one day.')}
      </p>
    </>
  );
}
