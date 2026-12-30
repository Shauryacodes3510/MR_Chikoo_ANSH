import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bars, Bubble, ChatBox, Chikoo, Clue, good, Hero, Match, Stage, Story, tapSound, Tiles, useMisses, useMs, Win, type Help, type Pair, type TileItem } from '../kit';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, PickRow, usePassAgain } from './shared';
import { GapLine, RaceRoundOne, type RaceRound } from './race';
import { BATTER_ODDS, likeliest, PIECES, STEPS, TENNIS_ODDS, topGain, WORDS } from './logic';

/* ---------- S1: the silent chat, then Word Race round 1 ---------- */

const PARTS = [
  { id: 'button', emoji: '📤', label: 'Send button', says: 'The button works.' },
  { id: 'bubble', emoji: '💬', label: 'Chat bubble', says: 'The bubble works. It is just empty.' },
  { id: 'model', emoji: '❓', label: 'Nothing here', says: '' },
];

export function S1({ id, isChecked, done }: BrainScreenProps) {
  const [stage, setStage] = useDraft<'send' | 'look' | 'race'>(`${id}#stage`, 'send');
  const [round, setRound] = useDraft<RaceRound | null>(`${id}#race`, null);
  const [tip, setTip] = useState<string | null>(null);
  usePassAgain(stage === 'race' && !!round, isChecked, done);
  const site = <ChatBox title="Chikoo’s site"><Bubble from="me">Hi Chikoo!</Bubble></ChatBox>;
  return (
    <Story id={id} beats={[
      { art: <Chikoo pose="wave" size={200} />, text: 'My website looks great!' },
      { art: <div className="w-full">{site}</div>, text: 'A friend says hi.' },
      { art: <Chikoo pose="think" size={200} />, text: 'But I can’t answer. Why?' },
    ]}>
      {stage === 'send' && (
        <Stage step="send">
          {site}
          <Main checked={isChecked} label="Send" onPress={() => { tapSound(); setStage('look'); }} />
        </Stage>
      )}
      {stage === 'look' && (
        <Stage step="look" ask="No reply! Which part is missing?">
          <Tiles name="Parts" items={PARTS.map(({ says: _, ...p }) => p)} done={tip ? [tip] : []}
            onPick={p => { if (p === 'model') { good(); setStage('race'); } else { tapSound(); setTip(p); } }} />
          {tip && <p role="status" className="text-center text-[15px] font-bold text-slate-600 dark:text-slate-300">{PARTS.find(p => p.id === tip)!.says}</p>}
        </Stage>
      )}
      {stage === 'race' && (
        <RaceRoundOne saved={round} checked={isChecked} onSave={r => { const first = !round; setRound(r); if (first) { good(); done(); } }}>
          <Win>A model guesses words like this. My site needs one!</Win>
        </RaceRoundOne>
      )}
    </Story>
  );
}

/* ---------- S2: Large, Language, Model ---------- */

const LLM: Pair[] = [
  { left: 'Large', right: 'Very big', emoji: '🐘' },
  { left: 'Language', right: 'Words and text', emoji: '💬' },
  { left: 'Model', right: 'Learns patterns', emoji: '🧩' },
];
const LLM_HELP: Help = { clues: ['Which card means very big?', 'Language is what you read and speak.'], worked: 'Large: very big. Language: words and text. Model: learns patterns.' };

export function S2({ id, isChecked, done }: BrainScreenProps) {
  const [got] = useDraft<string[]>(`${id}#match`, []);
  usePassAgain(got.length === LLM.length, isChecked, done);
  return <Match id={id} pairs={LLM} help={LLM_HELP} onRight={done} leftName="Words" rightName="Meanings" win="LLM = Large Language Model" />;
}

/* ---------- S3: Kohli, then Word Race: swap one clue ---------- */

const SPORTS: TileItem[] = [{ id: 'football', label: 'football', emoji: '⚽' }, { id: 'cricket', label: 'cricket', emoji: '🏏' }, { id: 'tennis', label: 'tennis', emoji: '🎾' }];
const SPORT_HELP: Help = { clues: ['What is he famous for?', 'He bats for India.'], worked: 'He is a famous batter. Tap cricket.' };
const GAIN_HELP: Help = { clues: ['Dashed box is before. Purple bar is now.', 'Find a small box with a long bar.'], worked: 'Racket went from 10 to 90. Tap racket.' };

export function S3({ id, isChecked, done }: BrainScreenProps) {
  const [step, setStep] = useDraft<'kohli' | 'swap' | 'ask' | 'won'>(`${id}#step`, 'kohli');
  const [wrong, setWrong] = useState<string | null>(null);
  const k = useMisses(id, SPORT_HELP);
  const m = useMisses(`${id}#gain`, GAIN_HELP);
  usePassAgain(step === 'won', isChecked, done);
  const best = topGain(BATTER_ODDS, TENNIS_ODDS);
  if (step === 'kohli') return (
    <Stage step="kohli">
      <Tiles items={SPORTS} wrong={wrong} onPick={x => { if (x === 'cricket') { good(); setWrong(null); setStep('swap'); } else { setWrong(x); k.miss(); } }} />
      <Clue m={k} />
    </Stage>
  );
  if (step === 'swap') return (
    <Stage step="swap" ask="Yes! His name was the clue. Now change one clue.">
      <GapLine before="The" clue="batter" after="swung the" word={null} />
      <Bars odds={BATTER_ODDS} />
      <Main checked={isChecked} label="Change the clue" onPress={() => { tapSound(); setStep('ask'); }} />
    </Stage>
  );
  return (
    <Stage step="ask" ask={step === 'won' ? undefined : 'Which word went up the most?'}>
      <GapLine before="The" clue="tennis player" after="swung the" word={null} />
      <Bars odds={TENNIS_ODDS} before={BATTER_ODDS} />
      {step === 'won'
        ? <Win>Racket went from {BATTER_ODDS[best]}% to {TENNIS_ODDS[best]}%. One clue changed the guess!</Win>
        : <><PickRow name="Which word went up the most?" options={WORDS} picked={wrong} onPick={w => { if (w === best) { good(); setStep('won'); done(); } else { setWrong(w); m.miss(); } }} /><Clue m={m} /></>}
    </Stage>
  );
}

/* ---------- S4: one piece at a time ---------- */

export function S4({ id, isChecked, done }: BrainScreenProps) {
  const [n, setN] = useDraft<number>(`${id}#pieces`, 0);
  const [token, setToken] = useDraft<boolean>(`${id}#token`, isChecked);
  const ms = useMs(300);
  const all = n >= PIECES.length;
  usePassAgain(all && token, isChecked, done);
  const odds = all ? null : STEPS[n];
  if (token) return (
    <Stage step="token">
      <Hero size={170}><span className="flex gap-1 text-[20px] font-extrabold">{['un', 'believ', 'able'].map(p => <span key={p} className="rounded-lg bg-amber-200 px-1.5 py-1.5 text-amber-950">{p}</span>)}</span></Hero>
      <Win>Each piece is a token. Even one word can be three!</Win>
    </Stage>
  );
  return (
    <Stage step="build">
      <div className="text-center">
        <p className="text-[15px] font-bold text-slate-500 dark:text-slate-400">Who won the 2011 Cricket World Cup?</p>
        <p aria-live="polite" className="mt-4 flex min-h-[112px] flex-wrap content-start justify-center gap-2 text-[20px] font-extrabold">
          {PIECES.slice(0, n).map((p, i) => (
            <motion.span key={i} initial={ms && i === n - 1 ? { y: 24, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: ms / 1000 }}
              className="h-fit rounded-xl bg-violet-100 px-2.5 py-1 text-violet-900 dark:bg-violet-900 dark:text-violet-50">{p}</motion.span>
          ))}
          {!all && <span className="h-fit min-w-[48px] rounded-xl border-2 border-dashed border-slate-300 px-2.5 py-1 text-slate-400"><span aria-hidden>?</span><span className="sr-only">next piece</span></span>}
        </p>
      </div>
      {odds && <Bars key={n} odds={odds} mark={likeliest(odds)} />}
      <Main checked={isChecked} label={all ? 'What is a piece?' : 'Add next piece'} onPress={() => { tapSound(); if (all) { good(); setToken(true); done(); } else setN(n + 1); }} />
    </Stage>
  );
}
