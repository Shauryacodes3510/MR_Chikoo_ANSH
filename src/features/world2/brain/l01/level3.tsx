import { useState } from 'react';
import { Bubble, ChatBox, Chikoo, Clue, good, Hero, ModelCards, Stage, tapSound, useMisses, useMs, useTimers, Waiting, Win, type Help } from '../kit';
import { MODELS, SUM_REPLY, type ModelId } from '../engine/models';
import { patchBrain, useBrain, useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, usePassAgain } from './shared';
import { cheapestFor, EXPLAIN_BRIEF, fitsBrief } from './logic';

/* ---------- S9: canteen helper ---------- */

const CANTEEN_HELP: Help = { clues: ['It works! But can another one do it for less?', 'This reply is short. It needs no steps.'], worked: 'Flash gives short answers for 1 credit. Tap Flash.' };

export function S9({ id, isChecked, done }: BrainScreenProps) {
  const best = cheapestFor({ steps: false, budget: Infinity });
  const [pick, setPick] = useState<ModelId | null>(isChecked ? best : null);
  const m = useMisses(id, CANTEEN_HELP);
  const right = pick === best;
  return (
    <Stage step="canteen">
      <ChatBox title="Canteen helper"><Bubble from="me">What is for lunch?</Bubble><Bubble from="chikoo">Idli and sambar.</Bubble></ChatBox>
      <ModelCards right={right ? pick : null} wrong={right ? null : pick} onPick={x => { if (right) return; setPick(x); if (x === best) { good(); done(); } else m.miss(); }} />
      {right ? <Win>Easy job, small brain. Money saved!</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S10: a brief with two rules ---------- */

const BRIEF_HELP: Help = { clues: ['Check both rules: steps, and 2 coins or less.', 'Flash has no steps. Deep costs 5.'], worked: 'Smart shows steps and costs 2. Tap Smart.' };
const RULES = [['📝', 'Shows steps'], ['💰', '2 or less']];

export function S10({ id, isChecked, done }: BrainScreenProps) {
  const [pick, setPick] = useState<ModelId | null>(isChecked ? 'smart' : null);
  const [won, setWon] = useState(isChecked);
  const m = useMisses(id, BRIEF_HELP);
  const choose = (x: ModelId) => {
    if (won) return;
    setPick(x);
    if (!fitsBrief(x, EXPLAIN_BRIEF)) { m.miss(); return; }
    good(); setWon(true); patchBrain({ model: x }); done();
  };
  return (
    <Stage step="brief">
      <ul className="flex justify-center gap-3">
        {RULES.map(([e, t]) => <li key={t} className="flex items-center gap-2 rounded-2xl bg-violet-50 px-4 py-3 text-[15px] font-extrabold text-violet-900 dark:bg-violet-950 dark:text-violet-100"><span aria-hidden className="text-2xl">{e}</span>{t}</li>)}
      </ul>
      <ModelCards right={won ? pick : null} wrong={won ? null : pick} onPick={choose} />
      {won ? <Win>Smart is now in your project!</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S11: ask the saved model, then open the word lab ---------- */

export function S11({ id, isChecked, done }: BrainScreenProps) {
  const brain = useBrain();
  const [step, setStep] = useDraft<'start' | 'played' | 'open'>(`${id}#step`, isChecked ? 'open' : 'start');
  const [busy, setBusy] = useState(false);
  const ms = useMs(400);
  const t = useTimers();
  usePassAgain(step === 'open', isChecked, done);
  const model: ModelId = brain.model ?? 'smart';
  const play = () => {
    tapSound();
    const show = () => { setBusy(false); setStep('played'); };
    if (!ms) { show(); return; }
    setBusy(true); t.after(ms, show);
  };
  if (step === 'open') return (
    <Stage step="open">
      <Hero size={190} caption="Tiny Word Lab is open!"><Chikoo pose="jump" size={165} /></Hero>
    </Stage>
  );
  return (
    <Stage step="ask">
      <ChatBox title={`My Chikoo · ${MODELS[model].name}`}>
        <Bubble from="me">Explain 26 × 12</Bubble>
        {busy && <Waiting />}
        {step === 'played' && <Bubble from="chikoo">{SUM_REPLY[model].map(l => <span key={l} className="block">{l}</span>)}</Bubble>}
      </ChatBox>
      {step === 'start' ? <Main checked={isChecked} label="Ask my brain" disabled={busy} onPress={play} />
        : <Main checked={isChecked} label="🔓 Open the word lab" onPress={() => { good(); patchBrain({ model }); setStep('open'); done(); }} />}
    </Stage>
  );
}
