import { useState } from 'react';
import { motion } from 'framer-motion';
import { Chikoo, Choice, Clue, good, Hero, Stage, Story, tapSound, useMisses, useMs, Win, type Help, type Option } from '../kit';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { usePassAgain } from '../l01/shared';
import { SPLIT, STRIP_FOUR, STRIP_NINE } from './logic';

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';

/* ---------- S1: the overflowing card ---------- */

export function S1({ id, isChecked, done }: BrainScreenProps) {
  const [cut, setCut] = useDraft<boolean>(`${id}#cut`, isChecked);
  usePassAgain(cut, isChecked, done);
  return (
    <Story id={id} beats={[
      { art: <Chikoo pose="explain" size={200} />, text: 'You ask me for one quiz question.' },
      { art: <Hero size={190}>📜</Hero>, text: 'I write, and write, and write…' },
      { art: <Chikoo pose="wow" size={200} />, text: 'Oh no! The card is tiny.' },
    ]}>
      <Stage step="cut">
        <div className="mx-auto w-full max-w-[270px]">
          <div className="relative z-10 flex min-h-[130px] items-center justify-center rounded-3xl border border-slate-200 bg-white p-4 text-center text-[24px] font-extrabold text-slate-800 shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-white">What is 6 × 7?</div>
          {!cut && (
            <button type="button" aria-label="Cut off the extra text" onClick={() => { good(); setCut(true); done(); }} className={`mx-auto -mt-3 flex w-[88%] flex-col items-center gap-3 rounded-b-3xl bg-amber-50 px-5 pb-5 pt-9 dark:bg-amber-950 ${FOCUS}`}>
              {[100, 86, 94, 70, 90].map((w, i) => <span key={i} aria-hidden className="h-2.5 self-start rounded-full bg-amber-200 dark:bg-amber-800" style={{ width: `${w}%` }} />)}
              <span aria-hidden className="text-[34px] leading-none">✂️</span>
            </button>
          )}
        </div>
        {cut && <Win>Now it fits. Size matters!</Win>}
      </Stage>
    </Story>
  );
}

/* ---------- S2: token boundaries ---------- */

const PART_HELP: Help = { clues: ['Look for a piece that is not a full word.', 'Un + happy was one word.'], worked: '“Unhappy” became two pieces. Tap Un.' };

export function S2({ id, isChecked, done }: BrainScreenProps) {
  const [open, setOpen] = useDraft<boolean>(`${id}#open`, isChecked);
  const [won, setWon] = useDraft<boolean>(`${id}#won`, isChecked);
  const [wrong, setWrong] = useState<number | null>(null);
  const m = useMisses(id, PART_HELP);
  const ms = useMs(300);
  usePassAgain(won, isChecked, done);
  if (!open) return (
    <Stage step="whole">
      <button type="button" onClick={() => { tapSound(); setOpen(true); }} className={`flex min-h-[170px] w-full flex-col items-center justify-center gap-4 rounded-[32px] bg-gradient-to-b from-violet-100 to-sky-50 p-5 text-[23px] font-extrabold text-slate-800 dark:from-violet-950 dark:to-slate-800 dark:text-white ${FOCUS}`}>
        Unhappy robots need naps!<span aria-hidden className="text-[36px] leading-none">✂️</span>
      </button>
    </Stage>
  );
  return (
    <Stage step="pieces" ask={won ? undefined : 'One word got cut in two. Tap one half.'}>
      <div role="group" aria-label="Pieces of the message" className="flex flex-wrap justify-center gap-3">
        {SPLIT.map((p, i) => {
          const half = p.kind === 'part';
          return (
            <motion.button key={i} type="button" initial={ms ? { scale: 0.7, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: ms / 1000, delay: ms ? i * 0.05 : 0 }}
              onClick={() => { if (won) return; if (half) { good(); setWon(true); done(); } else { setWrong(i); m.miss(); } }}
              className={`min-h-[60px] min-w-[56px] rounded-2xl border-2 px-4 text-[20px] font-extrabold ${FOCUS} ${won && half ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100' : !won && wrong === i ? 'border-amber-400 bg-amber-50 text-slate-800 dark:bg-amber-950 dark:text-white' : 'border-slate-200 bg-white text-slate-800 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:shadow-none'}`}>
              {p.text}
            </motion.button>
          );
        })}
      </div>
      {won ? <Win>Each piece is a token. This message has {SPLIT.length}.</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S3: count pieces, not words ---------- */

const Strip = ({ pieces }: { pieces: string[] }) => (
  <span className="flex flex-wrap gap-1.5 py-2">{pieces.map((p, i) => <span key={i} className="rounded-lg bg-violet-100 px-2 py-1 text-[16px] text-violet-950 dark:bg-violet-900 dark:text-violet-50">{p}</span>)}</span>
);
const STRIPS: Option[] = [{ id: 'four', label: <Strip pieces={STRIP_FOUR} /> }, { id: 'nine', label: <Strip pieces={STRIP_NINE} /> }];
const COUNT_HELP: Help = { clues: ['Count the boxes, not the words.', 'One has 4 boxes. Count the other.'], worked: 'Cricket has 4 pieces. Goalkeeper has 9. Tap goalkeeper.' };

export const S3 = ({ id, isChecked, done }: BrainScreenProps) => (
  <Choice id={id} options={STRIPS} answer="nine" help={COUNT_HELP} solved={isChecked} onRight={done} win="9 pieces, but only 3 words!" />
);
