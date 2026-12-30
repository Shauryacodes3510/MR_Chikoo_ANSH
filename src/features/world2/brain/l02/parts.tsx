import { useState, type FormEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Bars, Btn, good, Sheet, Stage, tapSound, useMs, useTimers } from '../kit';
import { patchBrain, useBrain } from '../engine/store';
import { canTrain, isStale, STARTER_EXAMPLES, train, type Counts, type TrainedModel } from '../engine/predictor';
import { Main } from '../l01/shared';
import { addEnding, drawTicket, endingOf, topChances, trainStep, type Ticket } from './logic';

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';

/** Same word, same picture everywhere in this lesson. A learner's own word is shown as text. */
const PICS: Record<string, string> = { cricket: '🏏', pizza: '🍕', music: '🎵', chess: '♟️', dosa: '🥞', cats: '🐱' };
const picOf = (w: string): string | null => (Object.hasOwn(PICS, w) ? PICS[w] : null);
export const emojiOf = (w: string): string => picOf(w) ?? '🎟️';

/** The learner's own guesser. Before any edit it is the four starter cards. */
export function useOwn() {
  const saved = useBrain().predictor;
  const examples = saved?.examples ?? STARTER_EXAMPLES;
  const trained = saved?.trained ?? null;
  return {
    examples, trained, ready: !isStale(trained, examples),
    /** New examples keep the old counts, which are now out of date until the next training. */
    setExamples: (e: string[]) => patchBrain({ predictor: { examples: e, trained } }),
    setTrained: (t: TrainedModel) => patchBrain({ predictor: { examples: t.examples, trained: t } }),
  };
}

/** One big line with a gap. The word drops in when it is known. */
export function Line({ start, word }: { start: string; word: string | null }) {
  const ms = useMs(280);
  return (
    <p className="flex min-h-[52px] flex-wrap items-center justify-center gap-2 text-center text-[24px] font-extrabold leading-snug text-slate-800 dark:text-white">
      {start}
      {word
        ? <motion.span key={word} initial={ms ? { y: 24, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: ms / 1000 }} className="break-all rounded-xl bg-emerald-100 px-3 py-0.5 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-50">{word}</motion.span>
        : <span className="inline-block h-[40px] w-[84px] rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600"><span className="sr-only">blank</span></span>}
    </p>
  );
}

/** The see-through ticket jar. `lit` tickets stand out. With `onTake`, a tap takes a ticket out. */
export function Jar({ words, lit, onTake }: { words: string[]; lit?: number[] | null; onTake?: (i: number) => void }) {
  const ms = useMs(300);
  const small = !onTake && words.length > 15;
  return (
    <div className="mx-auto w-full max-w-[280px] pt-2">
      <div aria-hidden className="mx-auto h-4 w-[58%] rounded-lg bg-violet-400 dark:bg-violet-600" />
      <div aria-hidden className="mx-auto h-2.5 w-1/2 bg-violet-100 dark:bg-violet-950" />
      <ul aria-label={`Ticket jar, ${words.length} tickets`} className="flex max-h-[236px] min-h-[132px] flex-wrap content-center items-center justify-center gap-2 overflow-y-auto rounded-[44px] bg-gradient-to-b from-violet-100 to-sky-50 p-4 dark:from-violet-950 dark:to-slate-800">
        {words.length === 0 && <li aria-hidden className="text-[40px] opacity-25">🎟️</li>}
        {words.map((w, i) => {
          const on = !lit || lit.includes(i);
          const pic = picOf(w);
          const look = `flex items-center justify-center rounded-xl bg-white font-extrabold text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white ${small ? 'h-[32px] min-w-[32px] text-[18px]' : 'h-[46px] min-w-[46px] text-[26px]'} ${lit && on ? 'ring-2 ring-emerald-500' : ''}`;
          const face = pic ? <><span aria-hidden>{pic}</span><span className="sr-only">{w}</span></> : <span className="break-all px-2 text-[14px]">{w}</span>;
          return (
            <motion.li key={i} initial={ms ? { y: -40, opacity: 0 } : false} animate={{ y: 0, opacity: on ? 1 : 0.3 }} transition={{ duration: ms / 1000 }}>
              {onTake ? <button type="button" aria-label={`Take out ${w}`} onClick={() => onTake(i)} className={`${look} ${FOCUS}`}>{face}</button> : <span className={look}>{face}</span>}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

const named = (c: Counts): Counts => Object.fromEntries(Object.entries(c).map(([k, v]) => [`${emojiOf(k)} ${k}`, v]));
/** Real chances from these examples: the biggest four. `old` shows the chances from before as a dashed box. */
export function Chances({ examples, old, always }: { examples: string[]; old?: string[]; always?: string }) {
  const odds = topChances(trainStep(examples, examples.length).chances, always);
  return <Bars odds={named(odds)} before={old && named(trainStep(old, old.length).chances)} />;
}

/** Pop-up to type one word of their own. Says what is wrong right there. */
export function OwnWord({ open, examples, onAdd, onClose }: { open: boolean; examples: string[]; onAdd: (next: string[]) => void; onClose: () => void }) {
  const [typed, setTyped] = useState('');
  const [bad, setBad] = useState<string | null>(null);
  const close = () => { setTyped(''); setBad(null); onClose(); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = addEnding(examples, typed);
    if ('error' in r) { setBad(r.error); return; }
    onAdd(r.examples); close();
  };
  return (
    <Sheet open={open} title="I love …" onClose={close}>
      <form onSubmit={submit} className="grid gap-3">
        <input value={typed} onChange={e => { setTyped(e.target.value); setBad(null); }} maxLength={20} autoComplete="off" aria-label="One word after I love" placeholder="one word, like mango"
          className="min-h-[52px] w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-[17px] font-bold text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
        {bad && <p role="status" className="text-center text-[14px] font-bold text-amber-800 dark:text-amber-200">{bad}</p>}
        <button type="submit" className={`min-h-[50px] rounded-2xl bg-violet-600 text-[16px] font-extrabold text-white shadow-[0_3px_0_#5b21b6] ${FOCUS}`}>Add it</button>
      </form>
    </Sheet>
  );
}

/** Each ticket lights up as it is counted, then the real chances show. Only then is the model handed over. */
export function Trainer({ checked, onTrained, ask, children }: { checked: boolean; onTrained?: () => void; ask?: string; children?: ReactNode }) {
  const own = useOwn();
  const { examples } = own;
  const [n, setN] = useState<number | null>(null);
  // The screen can open on a guesser that is already trained (replay). It may be trained once more.
  const [again, setAgain] = useState(own.ready && !checked);
  const step = useMs(Math.min(450, 3600 / Math.max(1, examples.length)));
  const t = useTimers();
  const problem = canTrain(examples);
  const ready = own.ready && !again && n === null;
  const finish = () => { setN(null); setAgain(false); good(); own.setTrained(train(examples)); onTrained?.(); };
  const start = () => {
    if (problem || n !== null) return;
    tapSound();
    if (!step) { finish(); return; }
    setN(0);
    examples.forEach((_, i) => t.after(step * (i + 1), () => setN(i + 1)));
    t.after(step * (examples.length + 1), finish);
  };
  const words = examples.map(endingOf);
  return (
    <Stage step={ready ? 'done' : 'train'} ask={ready ? undefined : ask}>
      {!ready && <Line start="I love" word={n ? words[n - 1] : null} />}
      <Jar words={words} lit={ready ? null : words.flatMap((_, i) => (i < (n ?? 0) ? [i] : []))} />
      {ready && <Chances examples={examples} />}
      {ready && children}
      {problem && !ready && <div className="text-center"><Btn tone="plain" onClick={() => own.setExamples([...STARTER_EXAMPLES])}>Use the starter cards</Btn></div>}
      {!ready && <Main checked={checked} label="Train" disabled={!!problem || n !== null} hint={problem} onPress={start} />}
    </Stage>
  );
}
/** Shown wherever a prediction needs a trained guesser and the cards changed since. */
export const TrainFirst = ({ checked }: { checked: boolean }) => <Trainer checked={checked} ask="The jar changed. Train me first!" />;

/** Pulls one ticket: it lights up, then `onDraw` gets it. The ticket always goes back. */
export function useSpin(model: TrainedModel | null, onDraw: (t: Ticket) => void) {
  const [lit, setLit] = useState<number | null>(null);
  const ms = useMs(450);
  const t = useTimers();
  const spin = () => {
    const draw = lit === null && model ? drawTicket(model, model.examples) : null;
    if (!draw) return;
    tapSound();
    if (!ms) { onDraw(draw); return; }
    setLit(draw.source);
    t.after(ms, () => { setLit(null); onDraw(draw); });
  };
  return { lit, spin };
}
