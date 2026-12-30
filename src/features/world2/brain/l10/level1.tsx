import { useEffect, useState } from 'react';
import { duplicateIds, newLedger, priceRequest, spend, type Ledger } from '../engine/limits';
import { REPLIES } from '../engine/api';
import { useDraft } from '../engine/store';
import { Bubble, ChatBox, Chikoo, good, oops, Stage, Story, tapSound, Tiles, useMs, useTimers, Win, type Help } from '../kit';
import type { BrainScreenProps } from '../types';
import { Coins, Main, PickOne, usePassAgain } from './parts';
import { leakFixed, leakRun, TASKS, type TaskId } from './protect';

/* ---------- S1: Stop the Credit Leak ---------- */

export interface Leak { step: 'send' | 'sent' | 'log' | 'lock' | 'again' | 'fixed'; sends: number[] }
const LOCK_HELP: Help = { clues: ['That does not stop a second tap.', 'The button should rest until the reply comes.'], worked: 'A lift waits for the door to close. Tap “Wait for reply”.' };

export function S1(props: BrainScreenProps) {
  return (
    <Story id={props.id} beats={[
      { art: <Chikoo pose="press" size={200} />, text: 'I ask one question for my class.' },
      { art: <Chikoo pose="wow" size={200} />, text: 'My coins drop so fast!' },
      { art: <Chikoo pose="think" size={200} />, text: 'Can you find the leak?' },
    ]}><LeakGame {...props} /></Story>
  );
}
function LeakGame({ id, isChecked, done }: BrainScreenProps) {
  const [g, set] = useDraft<Leak>(`${id}#leak`, isChecked ? { step: 'fixed', sends: [1] } : { step: 'send', sends: [1, 2, 3] });
  const ms = useMs(450);
  const t = useTimers();
  const lock = g.step === 'again' || g.step === 'fixed';
  const run = leakRun(g.sends.length, lock);
  const sent = g.step === 'sent' || g.step === 'fixed';
  const [shown, setShown] = useState(sent ? run.replies : 0);
  usePassAgain(g.step === 'fixed', isChecked, done);
  const play = (n: number) => { if (!ms) { setShown(n); return; } setShown(0); for (let i = 1; i <= n; i++) t.after(ms * i, () => setShown(i)); };
  useEffect(() => { if (!sent) setShown(0); }, [sent]);

  if (g.step === 'log') {
    const copies = duplicateIds(run.ledger).length > 0;
    return (
      <Stage step="log" ask="One tap, three sends! Remove the copies.">
        <ul aria-label="Request log" className="grid gap-3">
          {g.sends.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={!copies} aria-label={i ? `Remove copy ${i}` : 'First send'}
                onClick={() => {
                  if (!i) { oops(); return; }
                  const sends = g.sends.filter(x => x !== s); good(); set({ step: sends.length === 1 ? 'lock' : 'log', sends });
                }}
                className="flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white px-4 text-[15.5px] font-extrabold text-slate-700 shadow-[0_3px_0_#e2e8f0] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]">
                <span aria-hidden className="text-2xl">✉️</span><span className="flex-1 text-left">{i ? 'Copy' : 'First send'}</span><span>−10 💰</span>{i > 0 && <span aria-hidden className="text-rose-500">✕</span>}
              </button>
            </li>
          ))}
        </ul>
      </Stage>
    );
  }
  if (g.step === 'lock') return (
    <Stage step="lock" ask="Copies gone! What stops fast double taps?">
      <PickOne id={`${id}#lock`} answer="wait" help={LOCK_HELP} onRight={() => set({ ...g, step: 'again' })}
        items={[{ id: 'colour', emoji: '🎨', label: 'New colour' }, { id: 'wait', emoji: '⏳', label: 'Wait for reply' }, { id: 'loud', emoji: '🔔', label: 'Louder tap' }]} />
    </Stage>
  );
  const settled = shown >= run.replies;
  const again = g.step === 'again' || g.step === 'fixed';
  return (
    <Stage step={again ? 'again' : 'send'} ask={g.step === 'again' ? 'New wallet. Send once again!' : undefined}>
      <Coins n={100 - 10 * Math.min(shown, run.replies)} />
      <ChatBox title="Class helper">
        {sent && <Bubble from="me">Explain gravity</Bubble>}
        {sent && Array.from({ length: Math.min(shown, run.replies) }, (_, i) => <Bubble key={i} from="chikoo">{REPLIES.gravity.split('. ')[0]}.</Bubble>)}
      </ChatBox>
      {g.step === 'send' && <Main checked={isChecked} label="Send" onPress={() => { tapSound(); set({ ...g, step: 'sent' }); play(run.replies); }} />}
      {g.step === 'sent' && <Main checked={isChecked} label="Why three replies?" disabled={!settled} onPress={() => { tapSound(); set({ ...g, step: 'log' }); }} />}
      {g.step === 'again' && <Main checked={isChecked} label="Send" onPress={() => { play(run.replies); set({ ...g, step: 'fixed' }); if (leakFixed(g.sends.length, true)) { good(); done(); } }} />}
      {g.step === 'fixed' && settled && <Win>One tap, one reply. Leak fixed!</Win>}
    </Stage>
  );
}

/* ---------- S2: two jobs, one wallet ---------- */

const LEFT_HELP: Help = { clues: ['First add the two costs.', '10 + 30 = 40. Take that from 100.'], worked: '100 − 40 = 60. Tap 60.' };
export function S2({ id, isChecked, done }: BrainScreenProps) {
  const [ran, setRan] = useDraft<TaskId[]>(`${id}#ran`, isChecked ? ['short', 'long'] : []);
  const [won, setWon] = useDraft<boolean>(`${id}#won`, isChecked);
  usePassAgain(won, isChecked, done);
  const ledger = ran.reduce<Ledger>((l, k) => spend(l, { sendId: k, cost: TASKS[k].cost, note: k }), newLedger(100));
  const both = ran.length === 2;
  if (!both) return (
    <Stage step="run">
      <Coins n={ledger.balance} />
      <Tiles name="Jobs" done={ran} onPick={k => { if (!ran.includes(k as TaskId)) { tapSound(); setRan([...ran, k as TaskId]); } }}
        items={[{ id: 'short', emoji: '✉️', label: TASKS.short.label, sub: `−${TASKS.short.cost} coins` }, { id: 'long', emoji: '📜', label: TASKS.long.label, sub: `−${TASKS.long.cost} coins` }]} />
    </Stage>
  );
  return (
    <Stage step="left" ask={won ? undefined : 'How many coins are left?'}>
      <p className="text-center text-[24px] font-extrabold text-slate-800 dark:text-white">100 − 10 − 30 = {won ? ledger.balance : '?'}</p>
      <PickOne id={id} name="Coins left" answer={String(ledger.balance)} solved={won} help={LEFT_HELP} onRight={() => { setWon(true); done(); }}
        items={[40, 60, 70].map(n => ({ id: String(n), emoji: '💰', label: n }))} />
      {won && <Win>Every job makes the wallet smaller.</Win>}
    </Stage>
  );
}

/* ---------- S3: the price of one message ---------- */

const PRICE_HELP: Help = { clues: ['Count both rows.', 'Top row is 2. Bottom row is 6.'], worked: '1 + 1 + 2 + 2 + 2 = 8. Tap 8.' };
const Blocks = ({ name, n, coin, tint }: { name: string; n: number; coin: number; tint: string }) => (
  <div className="flex items-center gap-3">
    <span className="w-[92px] text-[15px] font-extrabold text-slate-700 dark:text-slate-100">{name}</span>
    {Array.from({ length: n }, (_, i) => <span key={i} className={`flex h-[54px] w-[54px] items-center justify-center rounded-2xl text-[20px] font-extrabold ${tint}`}>{coin}</span>)}
  </div>
);
export function S3({ id, isChecked, done }: BrainScreenProps) {
  const [won, setWon] = useDraft<boolean>(`${id}#won`, isChecked);
  usePassAgain(won, isChecked, done);
  return (
    <Stage step="price">
      <div className="mx-auto grid gap-4 py-2">
        <Blocks name="You send" n={2} coin={1} tint="bg-sky-100 text-sky-900 dark:bg-sky-900 dark:text-sky-50" />
        <Blocks name="AI writes" n={3} coin={2} tint="bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-50" />
      </div>
      <PickOne id={id} name="Price" answer={String(priceRequest(2, 3))} solved={won} help={PRICE_HELP} onRight={() => { setWon(true); done(); }}
        items={[5, 6, 8].map(n => ({ id: String(n), emoji: '💰', label: n }))} />
      {won && <Win>2 + 6 = 8. Long replies cost more!</Win>}
    </Stage>
  );
}
