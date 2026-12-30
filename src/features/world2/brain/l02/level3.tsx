import { useState } from 'react';
import { Bubble, ChatBox, Clue, good, Note, Stage, tapSound, Tiles, useMisses, Win, type Help, type TileItem } from '../kit';
import { countEndings, pizzaMission, predict, train } from '../engine/predictor';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, usePassAgain } from '../l01/shared';
import { Chances, emojiOf, Jar, TrainFirst, useOwn, useSpin } from './parts';
import { addEnding, biggest, checkPizza, endingOf, removeAt, rivalsAdded, signature, sourceCards, type Mission, type Ticket } from './logic';

/* ---------- S8: three draws, every ticket goes back ---------- */

const SURE: TileItem[] = [{ id: 'always', label: 'Always the same', emoji: '🔒' }, { id: 'other', label: 'It can change', emoji: '🎲' }];
const SURE_HELP: Help = { clues: ['After a spin, the ticket goes back in.', 'Is there another word in the jar?'], worked: 'All tickets stay in the jar. Tap It can change.' };

export function S8({ id, isChecked, done }: BrainScreenProps) {
  const own = useOwn();
  const on = signature(own.examples);
  const [strip, setStrip] = useDraft<{ on: string; draws: Ticket[] }>(`${id}#strip`, { on: '', draws: [] });
  const [pick, setPick] = useState<string | null>(isChecked ? 'other' : null);
  const m = useMisses(id, SURE_HELP);
  const draws = strip.on === on ? strip.draws : [];
  const { lit, spin } = useSpin(own.trained, t => setStrip({ on, draws: [...draws, t].slice(0, 3) }));
  const won = pick === 'other';
  if (!isChecked && !own.ready) return <TrainFirst checked={false} />;
  const slots = (
    <ol aria-label="My spins" className="mx-auto grid w-full max-w-[300px] grid-cols-3 gap-3">
      {[0, 1, 2].map(i => (
        <li key={i} className={`flex h-[76px] flex-col items-center justify-center rounded-2xl text-[13px] font-extrabold ${draws[i] ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100' : 'border-2 border-dashed border-slate-200 text-slate-400 dark:border-slate-700'}`}>
          {draws[i] ? <><span aria-hidden className="text-[28px] leading-tight">{emojiOf(draws[i].word)}</span><span className="max-w-full truncate px-1">{draws[i].word}</span></> : i + 1}
        </li>
      ))}
    </ol>
  );
  if (draws.length < 3 && !isChecked) return (
    <Stage step="spin">
      <Jar words={own.examples.map(endingOf)} lit={lit === null ? null : [lit]} />
      {slots}
      <Main checked={false} label="Spin" disabled={lit !== null} onPress={spin} />
    </Stage>
  );
  return (
    <Stage step="ask" ask={won ? undefined : 'If I keep spinning, what happens?'}>
      {draws.length === 3 ? slots : <Jar words={own.examples.map(endingOf)} />}
      <Tiles items={SURE} right={won ? pick : null} wrong={won ? null : pick} onPick={x => { if (won) return; setPick(x); if (x === 'other') { good(); done(); } else m.miss(); }} />
      {won ? <Win>Likely is not always. Any ticket can come up!</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S9: Pizza Takeover, on a copy ---------- */

const PIZZA_HELP: Help = {
  clues: ['Not yet. Pizza needs the longest bar.', 'Add pizza, or take the other word out.'],
  worked: 'If cricket has 3 tickets, pizza needs 4.',
};
const fresh = (own: string[]): Mission => { const start = pizzaMission(own); return { own, start, now: start, trained: null, won: false }; };

export function S9({ id, isChecked, done }: BrainScreenProps) {
  const own = useOwn();
  const [saved, setSaved] = useDraft<Mission | null>(`${id}#mission`, null);
  const [result, setResult] = useState(false);
  const [say, setSay] = useState<string | null>(null);
  const m = useMisses(id, PIZZA_HELP);
  // If the learner went back and changed their own cards, an unfinished mission starts from the new ones.
  const mission = saved && (saved.won || signature(saved.own) === signature(own.examples)) ? saved : fresh(own.examples);
  usePassAgain(mission.won, isChecked, done);

  if (mission.won || result) {
    const tie = checkPizza(mission.start, mission.now, mission.trained) === 'tie';
    return (
      <Stage step="result" ask={mission.won ? '🏆 Pizza is on top!' : undefined}>
        <Chances examples={mission.now} old={mission.start} always="pizza" />
        {mission.won ? <Win>New examples, new chances. You did that!</Win> : <>
          <Clue m={tie ? { ...m, text: 'A tie! Can pizza get one more?' } : m} />
          <Main checked={isChecked} label="Change the jar" onPress={() => { tapSound(); setResult(false); }} />
        </>}
      </Stage>
    );
  }
  const counts = countEndings(mission.now);
  const rival = biggest(counts, 'pizza') ?? 'cricket';
  const added = rivalsAdded(mission.own, mission.start);
  const changed = signature(mission.now) !== signature(mission.start);
  const edit = (now: string[]) => { tapSound(); setSay(null); setSaved({ ...mission, now }); };
  const tap = (x: string) => {
    if (x === 'add') { const r = addEnding(mission.now, 'pizza'); if ('error' in r) setSay('The jar is full. Take one out.'); else edit(r.examples); return; }
    // One other word must stay, or there is nothing to guess.
    if (mission.now.length - (counts.pizza ?? 0) <= 1) setSay('Keep one other word in the jar.');
    else edit(removeAt(mission.now, sourceCards(mission.now, rival)[0]));
  };
  const retrain = () => {
    const trained = train(mission.now);
    const won = checkPizza(mission.start, mission.now, trained) === 'win';
    setSaved({ ...mission, trained, won }); setResult(true);
    if (won) { good(); done(); } else m.miss();
  };
  return (
    <Stage step="edit">
      <Jar words={mission.now.map(endingOf)} />
      <Tiles name="Change the jar" items={[{ id: 'add', emoji: '🍕', label: 'Add pizza' }, { id: 'take', emoji: emojiOf(rival), label: <span className="break-all">Remove {rival}</span> }]} onPick={tap} />
      {say ? <p role="status" className="text-center text-[14px] font-bold text-amber-800 dark:text-amber-200">{say}</p>
        : added > 0 && !changed && <Note>Pizza was winning, so I added {added} {added === 1 ? 'rival' : 'rivals'}.</Note>}
      <Main checked={isChecked} label="Train again" disabled={!changed} onPress={retrain} />
    </Stage>
  );
}

/* ---------- S10: save it, then find its limit ---------- */

const LINES: Record<string, string> = { love: 'I love …', capital: 'The capital of India is …' };
const ASK: TileItem[] = [{ id: 'love', label: 'I love …', emoji: '💜' }, { id: 'capital', label: 'Capital of India', emoji: '🗺️' }];

export function S10({ id, isChecked, done }: BrainScreenProps) {
  const own = useOwn();
  const [step, setStep] = useDraft<'save' | 'open'>(`${id}#step`, isChecked ? 'open' : 'save');
  const [asked, setAsked] = useState<{ q: string; word: string | null } | null>(isChecked ? { q: 'capital', word: null } : null);
  if (!own.ready || !own.trained) return <TrainFirst checked={isChecked} />;
  const model = own.trained;
  if (step === 'save') return (
    <Stage step="save">
      <Jar words={own.examples.map(endingOf)} />
      <Chances examples={own.examples} />
      <Main checked={isChecked} label="Save" onPress={() => { own.setTrained(model); good(); setStep('open'); }} />
    </Stage>
  );
  const ask = (q: string) => {
    const word = predict(model, LINES[q]);
    setAsked({ q, word });
    if (word === null) { good(); done(); } else tapSound();
  };
  const lost = asked?.word === null;
  return (
    <Stage step="open" ask={asked ? undefined : 'Saved! Now try both.'}>
      <ChatBox title="Word guesser">
        {asked && <><Bubble from="me">{LINES[asked.q]}</Bubble><Bubble from="chikoo">{asked.word ?? 'I have not seen that!'}</Bubble></>}
      </ChatBox>
      <Tiles items={ASK} picked={asked?.q} onPick={ask} />
      {lost && <Win>It only knows “I love”. We need a bigger brain!</Win>}
    </Stage>
  );
}
