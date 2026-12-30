import { FACT } from './logic';

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';

/** 6 groups of 7 dots, so the answer can be counted. */
export function Dots() {
  return (
    <div role="img" aria-label={`${FACT.a} groups of ${FACT.b} dots`} className="mx-auto grid w-fit grid-cols-6 gap-3">
      {Array.from({ length: FACT.a }, (_, g) => (
        <span key={g} className="grid gap-1">{Array.from({ length: FACT.b }, (_, d) => <span key={d} className="h-2.5 w-2.5 rounded-full bg-violet-500" />)}</span>
      ))}
    </div>
  );
}

/** The quiz card. An empty choice shows a gap. `marker` puts the answer arrow under a place, counted from 0 (past the end = lost). */
export function QuizFace({ question, options, marker, right, wrong, onPick }: {
  question: string; options: string[]; marker?: number; right?: string | null; wrong?: string | null; onPick?: (i: number) => void;
}) {
  const lost = marker !== undefined && marker >= options.length;
  const places = lost ? [...options, null] : options;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white px-4 py-6 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
      <p className="text-center text-[24px] font-extrabold">{question}</p>
      <div role="group" aria-label="Choices" className="mt-5 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${places.length}, minmax(0, 1fr))` }}>
        {places.map((o, i) => {
          const look = `flex min-h-[64px] w-full items-center justify-center rounded-2xl border-2 text-[22px] font-extrabold ${o === null ? 'border-transparent text-slate-400' : !o ? 'border-dashed border-violet-400 text-violet-500' : right === o ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950' : wrong === o ? 'border-amber-400 bg-amber-50 dark:bg-amber-950' : 'border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-700'}`;
          return (
            <div key={i} className="text-center">
              {onPick && o ? <button type="button" aria-pressed={right === o || wrong === o} onClick={() => onPick(i)} className={`${look} ${FOCUS}`}>{o}</button> : <span className={look}>{o || '?'}</span>}
              {marker !== undefined && <span className="mt-1 block h-[34px] text-[26px] leading-none">{marker === i && <><span aria-hidden>👆</span><span className="sr-only">the answer arrow points here</span></>}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
