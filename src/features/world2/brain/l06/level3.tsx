import { useState } from 'react';
import { Bubble, ChatBox, Clue, good, Stage, tapSound, Tiles, useMisses, Win, type Help, type TileItem } from '../kit';
import type { OutputSettings, QuizCard } from '../engine/settings';
import { patchBrain, useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, usePassAgain } from '../l01/shared';
import { Dots, QuizFace } from './cards';
import { ANSWER, buildProblem, checkCard, DAMAGED, NEEDED, withMarker, withMiddle } from './logic';

/* ---------- S8: the invented detail ---------- */

const PARTS: TileItem[] = [{ id: 'what', emoji: '🔬', label: 'Science fair' }, { id: 'when', emoji: '📅', label: 'on 12 August' }, { id: 'where', emoji: '🚪', label: 'in Hall B' }];
const FAKE_HELP: Help = { clues: ['That part is in the notice. See the yellow?', 'Which part can you not find in the notice?'], worked: 'The notice never says a hall. Tap in Hall B.' };

export function S8({ id, isChecked, done }: BrainScreenProps) {
  const [pick, setPick] = useState<string | null>(isChecked ? 'where' : null);
  const m = useMisses(id, FAKE_HELP);
  const won = pick === 'where';
  return (
    <Stage step="notice">
      <div className="mx-auto w-full max-w-[290px] rounded-xl border border-amber-200 bg-[#fffdf5] px-5 py-7 text-center text-slate-800 shadow-md">
        <p className="text-[14px] font-bold text-slate-500">📌 School notice</p>
        <p className="mt-3 text-[22px] font-extrabold leading-relaxed">{PARTS.filter(p => p.id !== 'where').map(p => <span key={p.id} className="block"><mark className={won || pick === p.id ? 'rounded-md bg-yellow-200 px-1.5 text-slate-900' : 'bg-transparent text-inherit'}>{p.label}</mark></span>)}</p>
      </div>
      <div className="grid gap-3">
        <p className="text-center text-[15px] font-bold text-slate-500 dark:text-slate-400">I told everyone:</p>
        <Tiles name="Parts of the reply" items={PARTS} right={won ? pick : null} wrong={won ? null : pick} onPick={x => { if (won) return; setPick(x); if (x === 'where') { good(); done(); } else m.miss(); }} />
      </div>
      {won ? <Win>I made up Hall B. That is a hallucination!</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S9: pick the parts, then fill the empty choice ---------- */

const FIELDS: TileItem[] = [{ id: 'joke', emoji: '😂', label: 'A joke' }, { id: 'question', emoji: '❓', label: 'Question' }, { id: 'options', emoji: '🔢', label: 'Options' }, { id: 'correctIndex', emoji: '🎯', label: 'Right answer' }];
const FIELD_HELP: Help = { clues: ['Fun, but a quiz works without it.', 'Ask, choose, check. Which parts do that?'], worked: 'Tap Question, Options and Right answer.' };
const SLOT_HELP: Help = { clues: ['Three different choices, and one is right.', 'Work out 6 × 7. It is 36 and 6 more.'], worked: '6 × 7 = 42. Tap 42.' };
const FILLS: TileItem[] = ['36', '42', '54'].map(v => ({ id: v, label: <span className="text-[24px]">{v}</span> }));

export function S9({ id, isChecked, done }: BrainScreenProps) {
  const [fields, setFields] = useDraft<string[]>(`${id}#fields`, isChecked ? [...NEEDED] : []);
  const [middle, setMiddle] = useDraft<string>(`${id}#middle`, isChecked ? ANSWER : '');
  const [wrong, setWrong] = useState<string | null>(null);
  const f = useMisses(`${id}#f`, FIELD_HELP);
  const s = useMisses(`${id}#s`, SLOT_HELP);
  const card = withMiddle(DAMAGED, middle);
  const parts = NEEDED.every(x => fields.includes(x));
  const won = parts && buildProblem(card) === null;
  usePassAgain(won, isChecked, done);
  if (!parts) return (
    <Stage step="parts">
      <Tiles name="Parts" items={FIELDS} done={fields} wrong={wrong} onPick={x => {
        if (fields.includes(x)) return;
        if (!NEEDED.some(n => n === x)) { setWrong(x); f.miss(); return; }
        good(); setWrong(null); setFields([...fields, x]);
      }} />
      {wrong && <Clue m={f} />}
    </Stage>
  );
  const fill = (v: string) => {
    if (won) return;
    setMiddle(v);
    if (buildProblem(withMiddle(DAMAGED, v)) === null) { good(); done(); } else s.miss();
  };
  return (
    <Stage step="fill" ask={won ? undefined : 'One choice is missing. Fill the gap!'}>
      <QuizFace question={card.question} options={card.options} right={won ? middle : null} />
      {!won && <Tiles name="Numbers for the gap" items={FILLS} wrong={middle || null} onPick={fill} />}
      {won ? <Win>Three different choices. Your card is built!</Win> : <Clue m={s} />}
    </Stage>
  );
}

/* ---------- S10: move the answer arrow ---------- */

const MARK_HELP: Help = { clues: ['Count the dots: 6 groups of 7.', 'Five groups make 35. Add 7 more.'], worked: '6 × 7 = 42. Tap 42.' };

export function S10({ id, isChecked, done }: BrainScreenProps) {
  const [mark, setMark] = useDraft<number>(`${id}#mark`, isChecked ? 1 : DAMAGED.correctIndex);
  const m = useMisses(id, MARK_HELP);
  const card = withMarker(withMiddle(DAMAGED, ANSWER), mark);
  const problems = checkCard(card);
  const ready = problems.length === 0;
  usePassAgain(ready, isChecked, done);
  const move = (i: number) => {
    if (ready) return;
    setMark(i);
    if (checkCard(withMarker(card, i)).length === 0) { good(); done(); } else m.miss();
  };
  const at = card.options[mark] ?? null;
  return (
    <Stage step="arrow">
      <QuizFace question={card.question} options={card.options} marker={mark} right={ready ? at : null} wrong={ready ? null : at} onPick={move} />
      {problems.includes('wrongKey') && <Dots />}
      {ready ? <Win>Fixed! The arrow points to 42.</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S11: play, save, fresh chat ---------- */

const PLAY_HELP: Help = { clues: ['Count the dots: 6 groups of 7.', 'Five groups make 35. Add 7 more.'], worked: 'Six groups of seven make 42. Tap 42.' };
const SAVE: OutputSettings = { cap: 12, wording: 'steady', shape: 'json' };
const KEPT = [['📏', '12 pieces'], ['🧊', 'Cold'], ['{ }', 'JSON']];

export function S11({ id, isChecked, done }: BrainScreenProps) {
  const [step, setStep] = useDraft<'play' | 'save' | 'saved' | 'fresh'>(`${id}#step`, isChecked ? 'fresh' : 'play');
  const [pick, setPick] = useState<string | null>(null);
  const m = useMisses(id, PLAY_HELP);
  usePassAgain(step === 'fresh', isChecked, done);
  const card: QuizCard = withMarker(withMiddle(DAMAGED, ANSWER), 1);
  const right = card.options[card.correctIndex];

  if (step === 'play') return (
    <Stage step="play">
      <QuizFace question={card.question} options={card.options} wrong={pick} onPick={i => {
        const o = card.options[i];
        if (o === right) { good(); setStep('save'); } else { setPick(o); m.miss(); }
      }} />
      {pick && m.text && <Dots />}
      <Clue m={m} />
    </Stage>
  );
  if (step === 'save') return (
    <Stage step="save" ask="Correct! Now save your card.">
      <QuizFace question={card.question} options={card.options} right={right} />
      <ul aria-label="Settings to save" className="flex justify-center gap-6">
        {KEPT.map(([e, t]) => <li key={t} className="flex flex-col items-center gap-1 text-[14px] font-extrabold text-slate-600 dark:text-slate-300"><span aria-hidden className="text-[26px] leading-tight">{e}</span>{t}</li>)}
      </ul>
      <Main checked={isChecked} label="Save" onPress={() => { if (checkCard(card).length) return; patchBrain({ quiz: card, settings: SAVE }); good(); setStep('saved'); }} />
    </Stage>
  );
  const sent = step === 'fresh';
  return (
    <Stage step="chat" ask={sent ? undefined : 'Saved! Now try a new chat.'}>
      <ChatBox title="New chat">
        <Bubble from="me">One more card like that!</Bubble>
        {sent && <Bubble from="chikoo">Like what? I forgot our last chat.</Bubble>}
      </ChatBox>
      {sent ? <Win>Your card is saved, but my chat is gone!</Win> : <Main checked={isChecked} label="Send" onPress={() => { tapSound(); setStep('fresh'); done(); }} />}
    </Stage>
  );
}
