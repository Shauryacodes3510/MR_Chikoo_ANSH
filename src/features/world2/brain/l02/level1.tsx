import { useState } from 'react';
import { motion } from 'framer-motion';
import { Chikoo, Clue, good, Hero, Stage, Story, tapSound, Tiles, useMisses, useMs, Win, type Help, type TileItem } from '../kit';
import { STARTER_EXAMPLES } from '../engine/predictor';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, usePassAgain } from '../l01/shared';
import { Jar, Line } from './parts';
import { endingOf } from './logic';

/* ---------- S1: the covered banner ---------- */

export function S1({ id, isChecked, done }: BrainScreenProps) {
  const [open, setOpen] = useDraft<boolean>(`${id}#open`, isChecked);
  const ms = useMs(350);
  usePassAgain(open, isChecked, done);
  return (
    <Story id={id} beats={[
      { art: <Hero size={190}>🏟️</Hero>, text: 'It is match day!' },
      { art: <Chikoo pose="think" size={200} />, text: 'I covered one word on our banner.' },
      { art: <Chikoo pose="explain" size={200} />, text: 'You can guess it. Can a computer?' },
    ]}>
      <Stage step="banner">
        <button type="button" disabled={open} onClick={() => { good(); setOpen(true); done(); }}
          className="flex min-h-[190px] w-full flex-col items-center justify-center gap-4 rounded-[32px] bg-gradient-to-b from-violet-100 to-sky-50 text-[30px] font-extrabold text-slate-800 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:from-violet-950 dark:to-slate-800 dark:text-white">
          <span>We love</span>
          {open
            ? <motion.span initial={ms ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: ms / 1000 }}>🏏 cricket!</motion.span>
            : <span className="rounded-2xl bg-white px-7 py-3 shadow-sm motion-safe:animate-pulse dark:bg-slate-700"><span aria-hidden>🐾 🐾 🐾</span><span className="sr-only">covered word, tap to uncover</span></span>}
        </button>
        {open && <Win>Good guess! Let’s build a word predictor.</Win>}
      </Stage>
    </Story>
  );
}

/* ---------- S2: three quick predictions ---------- */

interface Round { line: string; options: TileItem[]; answer: string; help: Help; win: string }
const ROUNDS: Round[] = [
  { line: 'Kohli plays', answer: 'cricket', options: [{ id: 'chess', label: 'chess', emoji: '♟️' }, { id: 'cricket', label: 'cricket', emoji: '🏏' }],
    help: { clues: ['Who is Kohli?', 'He hits sixes.'], worked: 'Kohli is a cricket star. Tap cricket.' }, win: '“Kohli” was your clue.' },
  { line: 'A bowler bowls a', answer: 'ball', options: [{ id: 'ball', label: 'ball', emoji: '🔴' }, { id: 'bat', label: 'bat', emoji: '🏏' }],
    help: { clues: ['What leaves the bowler’s hand?', 'It is round.'], worked: 'A bowler throws the ball. Tap ball.' }, win: '“Bowls” was your clue.' },
  { line: 'A batter hits with a', answer: 'bat', options: [{ id: 'glove', label: 'glove', emoji: '🧤' }, { id: 'bat', label: 'bat', emoji: '🏏' }],
    help: { clues: ['Which one hits the ball?', 'The glove only protects the hand.'], worked: 'A batter hits with a bat. Tap bat.' }, win: 'You used clues. A predictor does too!' },
];

export function S2({ id, isChecked, done }: BrainScreenProps) {
  const [n, setN] = useDraft<number>(`${id}#round`, isChecked ? ROUNDS.length : 0);
  usePassAgain(n >= ROUNDS.length, isChecked, done);
  const at = Math.min(n, ROUNDS.length - 1);
  return <Predict key={at} id={`${id}#k${at}`} round={ROUNDS[at]} solved={n >= ROUNDS.length} last={at === ROUNDS.length - 1} checked={isChecked}
    onRight={() => { if (at === ROUNDS.length - 1) { setN(ROUNDS.length); done(); } }} onNext={() => { tapSound(); setN(at + 1); }} />;
}
function Predict({ id, round, solved, last, checked, onRight, onNext }: { id: string; round: Round; solved: boolean; last: boolean; checked: boolean; onRight: () => void; onNext: () => void }) {
  const [pick, setPick] = useState<string | null>(solved ? round.answer : null);
  const m = useMisses(id, round.help);
  const right = pick === round.answer;
  return (
    <Stage step={id}>
      <Line start={round.line} word={right ? round.answer : null} />
      <Tiles items={round.options} right={right ? pick : null} wrong={right ? null : pick} onPick={x => { if (right) return; setPick(x); if (x === round.answer) { good(); onRight(); } else m.miss(); }} />
      {right ? <Win>{round.win}</Win> : <Clue m={m} />}
      {right && !last && <Main checked={checked} label="Next one" onPress={onNext} />}
    </Stage>
  );
}

/* ---------- S3: sort the cards, one at a time ---------- */

const CARDS = [STARTER_EXAMPLES[0], STARTER_EXAMPLES[3], STARTER_EXAMPLES[1], STARTER_EXAMPLES[2]].map(endingOf);
const PILES = [{ id: 'cricket', emoji: '🏏' }, { id: 'pizza', emoji: '🍕' }];
const PILE_HELP: Help = { clues: ['Read the last word on the card.', 'Find the same word on a pile.'], worked: 'Look at the picture on the card. Tap the same one.' };
const MOST_HELP: Help = { clues: ['Count the pictures in each pile.', 'One pile has only 1.'], worked: 'Cricket has 3 and pizza has 1. Tap cricket.' };

export function S3({ id, isChecked, done }: BrainScreenProps) {
  const [placed, setPlaced] = useDraft<number>(`${id}#sorted`, isChecked ? CARDS.length : 0);
  const [pick, setPick] = useState<string | null>(isChecked ? 'cricket' : null);
  const p = useMisses(`${id}#pile`, PILE_HELP);
  const m = useMisses(id, MOST_HELP);
  const count = (w: string) => CARDS.slice(0, placed).filter(x => x === w).length;
  const ms = useMs(260);
  if (placed < CARDS.length) {
    const card = CARDS[placed];
    return (
      <Stage step="sort">
        <motion.div key={placed} initial={ms ? { y: -24, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: ms / 1000 }}
          className="mx-auto flex h-[150px] w-[210px] flex-col items-center justify-center gap-3 rounded-[28px] bg-gradient-to-b from-violet-100 to-sky-50 text-[22px] font-extrabold text-slate-800 dark:from-violet-950 dark:to-slate-800 dark:text-white">
          <span aria-hidden className="text-[46px] leading-none">{PILES.find(x => x.id === card)!.emoji}</span>I love {card}
        </motion.div>
        <Tiles name="Piles" items={PILES.map(x => ({ ...x, label: x.id, sub: `${count(x.id)} ${count(x.id) === 1 ? 'card' : 'cards'}` }))} wrong={pick}
          onPick={w => { if (w !== card) { setPick(w); p.miss(); return; } good(); setPick(null); setPlaced(placed + 1); }} />
        {pick && <Clue m={p} />}
      </Stage>
    );
  }
  const won = pick === 'cricket';
  return (
    <Stage step="most" ask={won ? undefined : 'Which word came up the most?'}>
      <Tiles name="Piles" right={won ? pick : null} wrong={won ? null : pick}
        items={PILES.map(x => ({ id: x.id, label: x.id, emoji: <span className="flex min-h-[66px] w-[96px] flex-wrap content-center justify-center gap-1.5 text-[28px]">{Array.from({ length: count(x.id) }, (_, i) => <span key={i}>{x.emoji}</span>)}</span> }))}
        onPick={x => { if (won) return; setPick(x); if (x === 'cricket') { good(); done(); } else m.miss(); }} />
      {won ? <Win>Cricket 3, pizza 1. Repeats matter!</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S4: one ticket per card ---------- */

const DRAW_HELP: Help = { clues: ['Count the tickets for each word.', 'More tickets means more chances.'], worked: 'Cricket has 3 tickets, pizza has 1. Tap cricket.' };
const DRAW: TileItem[] = [{ id: 'cricket', label: 'cricket', emoji: '🏏' }, { id: 'pizza', label: 'pizza', emoji: '🍕' }, { id: 'even', label: 'same chance', emoji: '⚖️' }];
const START_WORDS = STARTER_EXAMPLES.map(endingOf);

export function S4({ id, isChecked, done }: BrainScreenProps) {
  const [full, setFull] = useDraft<boolean>(`${id}#full`, isChecked);
  const [pick, setPick] = useState<string | null>(isChecked ? 'cricket' : null);
  const m = useMisses(id, DRAW_HELP);
  const won = pick === 'cricket';
  if (!full) return (
    <Stage step="drop">
      <ul aria-label="Cards" className="flex justify-center gap-3 text-[34px]">{START_WORDS.map((w, i) => <li key={i}><span aria-hidden>{w === 'pizza' ? '🍕' : '🏏'}</span><span className="sr-only">{w}</span></li>)}</ul>
      <Jar words={[]} />
      <Main checked={isChecked} label="Drop the tickets" onPress={() => { tapSound(); setFull(true); }} />
    </Stage>
  );
  return (
    <Stage step="pull" ask={won ? undefined : 'Pull one out. Which word is more likely?'}>
      <Jar words={START_WORDS} />
      <Tiles items={DRAW} right={won ? pick : null} wrong={won ? null : pick} onPick={x => { if (won) return; setPick(x); if (x === 'cricket') { good(); done(); } else m.miss(); }} />
      {won ? <Win>Cricket has 3 of 4 chances. Pizza has 1.</Win> : <Clue m={m} />}
    </Stage>
  );
}
