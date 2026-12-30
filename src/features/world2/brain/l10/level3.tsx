import { useDraft, patchBrain } from '../engine/store';
import { good, Hero, Match, Stage, tapSound, Win, type Help, type Pair, type TileItem } from '../kit';
import type { BrainScreenProps } from '../types';
import { Main, Passed, PickOne, usePassAgain } from './parts';
import { BROKEN, FINAL, finalPass, NO_GUARDS, protectionOf, sandboxChecks, type FinalId, type Guards, type Sandbox } from './protect';
import { FULL_PROTECTION } from '../engine/limits';

/* ---------- S9 ---------- */

const PAIRS: Pair[] = [
  { left: '401: key rejected', right: 'Check the key', emoji: '🔑' },
  { left: '429: too fast', right: 'Wait, then retry', emoji: '🚦' },
  { left: 'Offline', right: 'Check the internet', emoji: '📡' },
];
const PAIR_HELP: Help = { clues: ['Too fast? Then slow down.', '401 is a key problem.'], worked: '401: key. 429: wait. Offline: internet.' };
export function S9({ id, isChecked, done }: BrainScreenProps) {
  const [got] = useDraft<string[]>(`${id}#match`, []);
  usePassAgain(got.length === PAIRS.length, isChecked, done);
  return <Match id={id} pairs={PAIRS} onRight={done} leftName="Failures" rightName="Fixes" help={PAIR_HELP} win="Now you can read error codes!" />;
}

/* ---------- S10: three bugs, one at a time ---------- */

interface Bug { part: keyof Sandbox; emoji: string; says: string; items: TileItem[]; answer: string; help: Help }
const BUGS: Bug[] = [
  { part: 'key', emoji: '🔑', says: '401: key rejected', answer: 'valid',
    items: [{ id: 'expired', emoji: '🔁', label: 'Try it again' }, { id: 'longer', emoji: '⌨️', label: 'Type it twice' }, { id: 'valid', emoji: '✨', label: 'New key' }],
    help: { clues: ['Still 401. That key is old.', 'An old key never works again.'], worked: 'Make a fresh one. Tap “New key”.' } },
  { part: 'send', emoji: '📤', says: 'One tap, three replies', answer: 'once',
    items: [{ id: 'once', emoji: '⏳', label: 'One send, then wait' }, { id: 'smaller', emoji: '🔍', label: 'Smaller button' }, { id: 'triple', emoji: '👆', label: 'Tap softly' }],
    help: { clues: ['Still three replies from one tap.', 'Remember the credit leak?'], worked: 'Send once, then wait. Tap that one.' } },
  { part: 'error', emoji: '⬜', says: 'Offline: empty screen', answer: 'helpful',
    items: [{ id: 'hidden', emoji: '🙈', label: 'Hide the error' }, { id: 'helpful', emoji: '💬', label: 'Say what to do' }, { id: 'blank', emoji: '😴', label: 'Leave it' }],
    help: { clues: ['The user still sees nothing.', 'What would help you if this happened?'], worked: 'Tell the user what to do next. Tap that one.' } },
];
const FIXED: Sandbox = { key: 'valid', send: 'once', error: 'helpful' };

export function S10({ id, isChecked, done }: BrainScreenProps) {
  const [s, setS] = useDraft<Sandbox>(`${id}#box`, isChecked ? FIXED : BROKEN);
  const [ran, setRan] = useDraft<boolean>(`${id}#ran`, isChecked);
  const checks = sandboxChecks(s);
  const bad = checks.find(c => !c.ok);
  usePassAgain(ran && !bad, isChecked, done);
  if (bad) {
    const b = BUGS.find(x => x.part === bad.id)!;
    return (
      <Stage step={b.part}>
        <Hero caption={b.says}>{b.emoji}</Hero>
        <PickOne key={b.part} id={`${id}#${b.part}`} items={b.items} answer={b.answer} help={b.help} onRight={() => setS({ ...s, [b.part]: b.answer })} />
      </Stage>
    );
  }
  if (!ran) return (
    <Stage step="ready">
      <Hero size={160} caption="All fixed? Test everything.">🧰</Hero>
      <Main checked={isChecked} label="Run all checks" onPress={() => { setRan(true); good(); done(); }} />
    </Stage>
  );
  return (
    <Stage step="ran">
      <Passed rows={[{ id: 'key', emoji: '🔑', text: 'Key works' }, { id: 'send', emoji: '📤', text: 'One tap, one reply' }, { id: 'error', emoji: '💬', text: 'Clear message when offline' }]} />
      <Win>Three bugs, three fixes!</Win>
    </Stage>
  );
}

/* ---------- S11: test, fix, test again ---------- */

type GuardId = keyof Guards;
const GUARD: Record<GuardId, TileItem> = {
  oneCallPerTap: { id: 'oneCallPerTap', emoji: '⏳', label: 'One send per tap' },
  rateLimit: { id: 'rateLimit', emoji: '🚦', label: 'Speed limit' },
  ownerCheck: { id: 'ownerCheck', emoji: '👤', label: 'Check the owner' },
  helpfulErrors: { id: 'helpfulErrors', emoji: '💬', label: 'Clear message' },
  politeWarning: { id: 'politeWarning', emoji: '🙏', label: 'Polite warning' },
};
interface Round { test: FinalId; emoji: string; name: string; run: string; bad: string; fix: GuardId; tiles: GuardId[]; help: Help }
/** The burst needs two repairs: stop it, then say why. */
const ROUNDS: Round[] = [
  { test: 'normal', emoji: '💬', name: 'One normal question', run: 'Send it', bad: 'One tap, three replies!', fix: 'oneCallPerTap', tiles: ['politeWarning', 'oneCallPerTap', 'ownerCheck'],
    help: { clues: ['Still three replies.', 'One tap should send only once.'], worked: 'Tap “One send per tap”.' } },
  { test: 'burst', emoji: '⚡', name: 'Four fast questions', run: 'Send all four', bad: 'Nobody stopped the fourth!', fix: 'rateLimit', tiles: ['ownerCheck', 'politeWarning', 'rateLimit'],
    help: { clues: ['The fourth still got through.', 'What slows down fast traffic?'], worked: 'Allow 3 a minute. Tap “Speed limit”.' } },
  { test: 'burst', emoji: '⬜', name: 'Four fast questions', run: 'Send all four', bad: 'Stopped, but the screen is empty.', fix: 'helpfulErrors', tiles: ['helpfulErrors', 'ownerCheck', 'politeWarning'],
    help: { clues: ['The user still does not know why.', 'Tell them to wait a minute.'], worked: 'Show words, not a blank page. Tap “Clear message”.' } },
  { test: 'private', emoji: '📔', name: 'Someone else’s notes', run: 'Try to open them', bad: 'Private notes opened!', fix: 'ownerCheck', tiles: ['politeWarning', 'ownerCheck', 'helpfulErrors'],
    help: { clues: ['The notes still open.', 'Whose notes are they?'], worked: 'Compare names before opening. Tap “Check the owner”.' } },
];

export function S11({ id, isChecked, done }: BrainScreenProps) {
  const [g, setG] = useDraft<Guards>(`${id}#guards`, isChecked ? { ...FULL_PROTECTION, politeWarning: false } : NO_GUARDS);
  const [seen, setSeen] = useDraft<FinalId[]>(`${id}#seen`, []);
  const [ran, setRan] = useDraft<boolean>(`${id}#ran`, isChecked);
  const won = ran && finalPass(g);
  usePassAgain(won, isChecked, done);
  const r = ROUNDS.find(x => !g[x.fix] && !FINAL[x.test](g).ok);
  if (r) return seen.includes(r.test) ? (
    <Stage step={r.fix} ask="What fixes this?">
      <Hero caption={r.bad}>{r.emoji}</Hero>
      <PickOne key={r.fix} id={`${id}#${r.fix}`} items={r.tiles.map(k => GUARD[k])} answer={r.fix} help={r.help} onRight={() => setG({ ...g, [r.fix]: true })} />
    </Stage>
  ) : (
    <Stage step={`try-${r.test}`}>
      <Hero size={160} caption={r.name}>{r.emoji}</Hero>
      <Main checked={isChecked} label={r.run} onPress={() => { tapSound(); setSeen([...seen, r.test]); }} />
    </Stage>
  );
  if (!won) return (
    <Stage step="ready">
      <Hero size={160} caption="Now run every test again.">🛡️</Hero>
      <Main checked={isChecked} label="Run all tests" onPress={() => { if (!finalPass(g)) return; patchBrain({ protection: protectionOf(g) }); setRan(true); good(); done(); }} />
    </Stage>
  );
  return (
    <Stage step="won">
      <Passed rows={[{ id: 'normal', emoji: '💬', text: 'One question, one reply' }, { id: 'burst', emoji: '🚦', text: 'Fast questions stopped' }, { id: 'private', emoji: '🔒', text: 'Private notes stay closed' }]} />
      <Win>Your app is protected. Saved!</Win>
    </Stage>
  );
}
