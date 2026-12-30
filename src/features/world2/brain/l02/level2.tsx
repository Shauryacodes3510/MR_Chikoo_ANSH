import { useState } from 'react';
import { good, Note, Stage, tapSound, Tiles, Win, type TileItem } from '../kit';
import { canTrain } from '../engine/predictor';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main } from '../l01/shared';
import { Jar, Line, OwnWord, Trainer, TrainFirst, useOwn, useSpin } from './parts';
import { addEnding, endingOf, removeAt, sourceCards, type Ticket } from './logic';

/* ---------- S5: fill the jar ---------- */

const ADD: TileItem[] = [{ id: 'pizza', label: 'pizza', emoji: '🍕' }, { id: 'dosa', label: 'dosa', emoji: '🥞' }, { id: 'own', label: 'my word', emoji: '✏️' }];

export function S5({ id, isChecked, done }: BrainScreenProps) {
  const own = useOwn();
  const [past, setPast] = useDraft<string[][]>(`${id}#undo`, []);
  const [typing, setTyping] = useState(false);
  const [say, setSay] = useState<string | null>(null);
  const problem = canTrain(own.examples);
  const change = (next: string[]) => { tapSound(); setSay(null); setPast([...past, own.examples].slice(-20)); own.setExamples(next); };
  const add = (w: string) => { const r = addEnding(own.examples, w); if ('error' in r) setSay(r.error); else change(r.examples); };
  return (
    <Stage step="fill">
      <div>
        <Jar words={own.examples.map(endingOf)} onTake={i => change(removeAt(own.examples, i))} />
        <div className="mt-2 flex min-h-[44px] items-center justify-center">
          {past.length > 0
            ? <button type="button" onClick={() => { tapSound(); setSay(null); own.setExamples(past[past.length - 1]); setPast(past.slice(0, -1)); }} className="min-h-[44px] px-4 text-[14px] font-extrabold text-slate-500 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:text-slate-300">↩ Undo</button>
            : <Note>Tap a ticket to take it out.</Note>}
        </div>
      </div>
      <Tiles name="Add to the jar" items={ADD} onPick={x => { if (x === 'own') { setSay(null); setTyping(true); } else add(x); }} />
      {say || (isChecked && problem) ? <p role="status" className="text-center text-[14px] font-bold text-amber-800 dark:text-amber-200">{say ?? problem}</p> : isChecked && <Win>This jar of examples is called a dataset.</Win>}
      <OwnWord open={typing} examples={own.examples} onAdd={change} onClose={() => setTyping(false)} />
      {!isChecked && <Main checked={false} label="Use this jar" disabled={!!problem} hint={problem} onPress={() => { own.setExamples([...own.examples]); good(); done(); }} />}
    </Stage>
  );
}

/* ---------- S6: train, card by card ---------- */

export const S6 = ({ isChecked, done }: BrainScreenProps) => <Trainer checked={isChecked} onTrained={done}><Win>Trained! I learn by counting.</Win></Trainer>;

/* ---------- S7: predict, then look inside ---------- */

export function S7({ id, isChecked, done }: BrainScreenProps) {
  const own = useOwn();
  const [saved, setSaved] = useDraft<{ on: string[]; ticket: Ticket } | null>(`${id}#ticket`, null);
  const [why, setWhy] = useState(isChecked);
  const { lit, spin } = useSpin(own.trained, t => setSaved({ on: own.examples, ticket: t }));
  if (!own.ready || !own.trained) return <TrainFirst checked={isChecked} />;
  // A draw from older counts is not shown again.
  const ticket = saved && JSON.stringify(saved.on) === JSON.stringify(own.examples) ? saved.ticket : null;
  const same = ticket ? sourceCards(own.examples, ticket.word) : [];
  const seen = !!ticket && why;
  return (
    <Stage step="predict">
      <Line start="I love" word={ticket?.word ?? null} />
      <Jar words={own.examples.map(endingOf)} lit={lit !== null ? [lit] : seen ? same : ticket ? [ticket.source] : null} />
      {seen && <Win>I saw {ticket.word} on {same.length} of {own.examples.length} tickets!</Win>}
      {!ticket && <Main checked={isChecked} label="Predict" disabled={lit !== null} onPress={spin} />}
      {ticket && !why && <Main checked={isChecked} label="Why that word?" onPress={() => { good(); setWhy(true); done(); }} />}
    </Stage>
  );
}
