import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Bars, Btn, Stage, tapSound, useMs, useTimers } from '../kit';
import type { Counts } from '../engine/predictor';
import { Main, PickRow } from './shared';
import { BATTER_ODDS, drawCard, WORDS, type Draw } from './logic';

const SEG = ['bg-violet-300 text-violet-950', 'bg-sky-300 text-sky-950', 'bg-amber-300 text-amber-950'];

/** A sentence whose last word hides behind a paw until it slides in. */
export function GapLine({ before, clue, after, word }: { before: string; clue: string; after: string; word: string | null }) {
  const ms = useMs(350);
  return (
    <p className="py-2 text-center text-[22px] font-extrabold leading-loose text-slate-800 dark:text-white">
      {before} <mark className="rounded-md bg-yellow-200 px-1 text-slate-900">{clue}</mark> {after}{' '}
      {word
        ? <motion.span key={word} initial={ms ? { y: 26, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: ms / 1000 }} className="inline-block rounded-lg bg-emerald-100 px-2 text-emerald-900">{word}</motion.span>
        : <span className="inline-block min-w-[70px] rounded-lg border-2 border-dashed border-slate-400 px-2"><span aria-hidden>🐾</span><span className="sr-only">hidden word</span></span>}.
    </p>
  );
}

/** The odds laid end to end. The marker stops on one card. */
export function DrawStrip({ odds, draw }: { odds: Counts; draw: Draw | null }) {
  const ms = useMs(420);
  return (
    <div aria-hidden className="relative mt-4 pt-6">
      {draw && <motion.span className="absolute top-0 -ml-3 w-6 text-center text-xl" initial={ms ? { left: '0%' } : false} animate={{ left: `${draw.at}%` }} transition={{ duration: ms / 1000 }}>👇</motion.span>}
      <div className="flex h-10 overflow-hidden rounded-xl">
        {Object.entries(odds).map(([k, v], i) => (
          <span key={k} style={{ width: `${v}%` }} className={`flex items-center justify-center overflow-hidden text-[13px] font-extrabold ${SEG[i % 3]}`}>{v >= 20 ? k : v >= 8 ? WORDS.find(w => w.id === k)?.emoji : ''}</span>
        ))}
      </div>
    </div>
  );
}

export interface RaceRound { pick: string; draw: Draw }

/** Round 1: pick a word, reveal the chances, watch one card get drawn. The draw is never graded. */
export function RaceRoundOne({ saved, onSave, checked, children }: { saved: RaceRound | null; onSave: (r: RaceRound) => void; checked: boolean; children?: ReactNode }) {
  const [pick, setPick] = useState<string | null>(saved?.pick ?? null);
  const [live, setLive] = useState<Draw | null>(null);
  const [phase, setPhase] = useState<'pick' | 'bars' | 'marker' | 'word'>(saved ? 'word' : 'pick');
  const ms = useMs(450);
  const t = useTimers();
  const draw = live ?? saved?.draw ?? null;
  const run = (first: boolean) => {
    if (!pick) return;
    const next = drawCard(BATTER_ODDS);
    const finish = () => { setPhase('word'); onSave({ pick, draw: next }); };
    tapSound();
    t.clear();
    setLive(next);
    if (!ms) { finish(); return; }
    setPhase(first ? 'bars' : 'marker');
    if (first) t.after(ms, () => setPhase('marker'));
    t.after(first ? ms * 2 : ms, finish);
  };
  const landed = phase === 'word' && !!draw;
  if (phase === 'pick') return (
    <Stage step="pick" ask="Guess the hidden word.">
      <GapLine before="The" clue="batter" after="swung the" word={null} />
      <PickRow name="Your guess" options={WORDS} picked={pick} onPick={w => { tapSound(); setPick(w); }} />
      <Main checked={checked} label="Reveal" disabled={!pick} onPress={() => run(true)} />
    </Stage>
  );
  return (
    <Stage step="draw">
      <GapLine before="The" clue="batter" after="swung the" word={landed ? draw!.word : null} />
      <div>
        <Bars odds={BATTER_ODDS} mark={landed ? draw!.word : null} />
        <DrawStrip key={draw?.at} odds={BATTER_ODDS} draw={phase === 'bars' ? null : draw} />
      </div>
      {landed && <p role="status" className="text-center text-[15px] font-bold text-slate-600 dark:text-slate-300">{draw!.word === 'bat' ? 'The likely word came up.' : 'A rare word came up!'}</p>}
      {landed && <div className="text-center"><Btn tone="plain" onClick={() => run(false)}>🎲 Draw again</Btn></div>}
      {landed && children}
    </Stage>
  );
}
