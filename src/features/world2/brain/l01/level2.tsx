import { useState } from 'react';
import { Btn, Bubble, ChatBox, Clue, good, Hero, Match, ModelCards, Stage, tapSound, Tiles, useMisses, useMs, useTimers, Waiting, Win, type Help, type Pair, type TileItem } from '../kit';
import { MODEL_LIST, SUM_REPLY, type ModelId } from '../engine/models';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { usePassAgain } from './shared';

/* ---------- S5: which part writes? ---------- */

const PARTS = [
  { id: 'send', emoji: '📤', label: 'Send button' },
  { id: 'model', emoji: '🧠', label: 'Model' },
  { id: 'bubble', emoji: '💬', label: 'Chat bubble' },
];
const PART_HELP: Help = { clues: ['That part has another job. Watch a message travel.', 'One sends, one shows. Who makes new words?'], worked: 'The model makes the words. Tap Model.' };

export function S5({ id, isChecked, done }: BrainScreenProps) {
  const [picked, setPicked] = useState<string | null>(isChecked ? 'model' : null);
  const [at, setAt] = useState(-1);
  const m = useMisses(id, PART_HELP);
  const ms = useMs(450);
  const t = useTimers();
  const right = picked === 'model';
  const tap = (p: string) => { if (right) return; setPicked(p); if (p === 'model') { good(); done(); } else m.miss(); };
  const watch = () => {
    tapSound(); t.clear();
    if (!ms) { setAt(3); return; }
    [0, 1, 2, 3].forEach(i => t.after(ms * i, () => setAt(i)));
  };
  return (
    <Stage step="parts">
      <ChatBox title="My Chikoo"><Bubble from="me">Say hi</Bubble>{at >= 3 && <Bubble from="chikoo">Hi! I am Chikoo.</Bubble>}</ChatBox>
      <Tiles name="Parts of the chat app" items={PARTS.map((p, i) => (at === i ? { ...p, emoji: '✉️' } : p))} right={right ? 'model' : null} wrong={right ? null : picked} onPick={tap} />
      {right ? <Win>The model writes. The others send and show.</Win> : <><Clue m={m} /><div className="text-center"><Btn tone="plain" onClick={watch}>▶ Watch a message</Btn></div></>}
    </Stage>
  );
}

/* ---------- S6: model families ---------- */

const MAKERS: Pair[] = [
  { left: 'GPT', right: 'OpenAI' }, { left: 'Gemini', right: 'Google' }, { left: 'Claude', right: 'Anthropic' }, { left: 'Llama', right: 'Meta' },
];
const MAKER_HELP: Help = { clues: ['The company behind Search makes Gemini.', 'The company behind WhatsApp makes Llama.'], worked: 'GPT: OpenAI. Gemini: Google. Claude: Anthropic. Llama: Meta.' };

export function S6({ id, isChecked, done }: BrainScreenProps) {
  const [got] = useDraft<string[]>(`${id}#match`, []);
  usePassAgain(got.length === MAKERS.length, isChecked, done);
  return <Match id={id} pairs={MAKERS} help={MAKER_HELP} onRight={done} leftName="Model families" rightName="Makers" win="Four families, four makers!" />;
}

/* ---------- S7: downloadable weights (three made-up models) ---------- */

const RUNNERS: TileItem[] = [
  { id: 'cloud', emoji: '☁️', label: 'Cloud Kite', sub: 'Brain is online' },
  { id: 'open', emoji: '💾', label: 'Pocket Parrot', sub: 'Download the brain' },
  { id: 'app', emoji: '📱', label: 'Window Whale', sub: 'App here, brain online' },
];
const RUN_HELP: Help = { clues: ['No internet, so the brain must be here.', 'An app can be here while its brain is far away.'], worked: 'You can download Pocket Parrot’s brain. Tap it.' };

export function S7({ id, isChecked, done }: BrainScreenProps) {
  const [pick, setPick] = useState<string | null>(isChecked ? 'open' : null);
  const m = useMisses(id, RUN_HELP);
  const right = pick === 'open';
  return (
    <Stage step="run">
      <Hero caption={right ? 'It runs right here!' : 'No internet here'}>{right ? '🦜' : '💻'}</Hero>
      <Tiles items={RUNNERS} right={right ? 'open' : null} wrong={right ? null : pick} onPick={x => { if (right) return; setPick(x); if (x === 'open') { good(); done(); } else m.miss(); }} />
      {right ? <Win>That brain file is called weights.</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S8: same sum, three brains ---------- */

export function S8({ id, isChecked, done }: BrainScreenProps) {
  const [ran, setRan] = useDraft<ModelId[]>(`${id}#ran`, []);
  const [pick, setPick] = useState<ModelId | null>(null);
  const [busy, setBusy] = useState(false);
  const wait = useMs(400);
  const t = useTimers();
  const all = MODEL_LIST.every(m => ran.includes(m.id));
  usePassAgain(all, isChecked, done);
  const run = (now: ModelId) => {
    if (busy) return;
    const show = () => {
      setBusy(false);
      const next = [now, ...ran.filter(x => x !== now)];
      setRan(next);
      if (MODEL_LIST.every(m => next.includes(m.id)) && !all) { good(); done(); }
    };
    tapSound(); setPick(now);
    if (!wait) { show(); return; }
    setBusy(true);
    t.after(now === 'flash' ? wait / 2 : now === 'smart' ? wait * 0.75 : wait, show);
  };
  const shown = pick ?? ran[0];
  return (
    <Stage step="brains">
      <ChatBox title="Brain test">
        <Bubble from="me">Explain 26 × 12</Bubble>
        {busy ? <Waiting /> : shown && ran.includes(shown) && <Bubble from="chikoo">{SUM_REPLY[shown].map(l => <span key={l} className="block">{l}</span>)}</Bubble>}
      </ChatBox>
      <ModelCards picked={pick} done={ran} disabled={busy} onPick={run} />
      {all && <Win>Same answer. Different steps and price!</Win>}
    </Stage>
  );
}
