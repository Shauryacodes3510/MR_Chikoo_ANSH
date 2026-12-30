import { useRef, useState } from 'react';
import { predict, STARTER_EXAMPLES, train } from '../engine/predictor';
import { patchBrain, screenIdOf, useBrain, useDraft } from '../engine/store';
import { Btn, Bubble, ChatBox, Chikoo, Clue, good, Hero, Match, oops, PracticeTag, Sheet, Stage, Story, tapSound, Tiles, useMisses, useMs, useTimers, Win, type Pair, type TileItem } from '../kit';
import { Main, usePassAgain } from '../l01/shared';
import type { BrainScreen, BrainScreens } from '../types';
import { BLANKS, BROKEN, dosaAt, DOSA_ROUTE, EMPTY_FORM, formJson, formOk, lockKey, pickUpKey, retrySandbox, RIGHT_FORM, runRequest, TRAP_START, trapStep, type Form, type Place, type Trace } from './logic';
import { BackendDrawer, KeyChip, OneByOne, RequestForm, Route } from './parts';

const FORM_ID = `${screenIdOf(3, 7)}#form`;

/* 1. The word lab fails, so reach for a real model. */
const S1: BrainScreen = ({ id, isChecked, done }) => {
  const s = useBrain();
  // The learner's own word lab really is asked here, and it has no such pattern.
  const word = predict(s.predictor?.trained ?? train(STARTER_EXAMPLES), 'Explain gravity');
  return (
    <Story id={id} beats={[
      { art: <Chikoo pose="think" size={200} />, text: 'What is gravity? I need to know!' },
      { art: <Hero size={180}>📊</Hero>, text: 'My word lab only knows a few words.' },
      { art: <Chikoo pose="wow" size={200} />, text: 'Can my app reach a bigger brain?' },
    ]}>
      {isChecked ? (
        <Stage step="end">
          <Hero caption="Smart is not connected yet">🔌</Hero>
          <Win>We need a safe way in. Let’s find it!</Win>
        </Stage>
      ) : (
        <Stage step="lab">
          <ChatBox title="Word lab"><Bubble from="me">Explain gravity</Bubble><Bubble from="chikoo">{word ?? 'Umm… I don’t know those words.'}</Bubble></ChatBox>
          <Main checked={isChecked} label="🧠 Connect Smart" onPress={() => { good(); if (!s.model) patchBrain({ model: 'smart' }); done(); }} />
        </Stage>
      )}
    </Story>
  );
};

/* 2. Dosa order, there and back. */
const PLACES: { id: Place; label: string; emoji: string }[] = [{ id: 'customer', label: 'Customer', emoji: '🧒' }, { id: 'waiter', label: 'Waiter', emoji: '🤵' }, { id: 'kitchen', label: 'Kitchen', emoji: '👩‍🍳' }];
const DOSA_LINES = ['Who takes the order?', 'Who cooks it?', 'Dosa is ready! Who carries it?', 'Who gets to eat it?', 'Yum!'];
const S2: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setStep] = useDraft(`${id}#step`, 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const step = isChecked ? 4 : saved;
  const m = useMisses(id, { clues: ['One person walks between table and kitchen.', step < 2 ? 'The waiter takes it to the kitchen.' : 'The waiter brings it to the customer.'], worked: `Tap ${step < 4 ? PLACES.find(p => p.id === DOSA_ROUTE[step])!.label : 'Customer'}.` });
  usePassAgain(step >= 4, isChecked, done);
  const go = (p: Place) => {
    if (step >= 4 || p === dosaAt(step)) return;
    if (DOSA_ROUTE[step] !== p) { setWrong(p); m.miss(); return; }
    good(); setWrong(null); setStep(step + 1); if (step + 1 === 4) done();
  };
  return (
    <div className="grid gap-5">
      <Stage step={step}><Hero caption={DOSA_LINES[step]}>{step < 2 ? '📝' : '🥞'}</Hero></Stage>
      <Tiles name="Restaurant" items={PLACES.map(p => ({ ...p, sub: dosaAt(step) === p.id ? 'has it' : undefined }))} picked={dosaAt(step)} wrong={wrong} onPick={p => go(p as Place)} />
      {step >= 4 ? <Win>An API carries messages, just like this waiter.</Win> : wrong && <Clue m={m} />}
    </div>
  );
};

/* 3. Restaurant and app. */
const JOBS: Pair[] = [{ left: 'Customer', right: 'My app', emoji: '🧒' }, { left: 'Waiter', right: 'API', emoji: '🤵' }, { left: 'Kitchen', right: 'AI service', emoji: '👩‍🍳' }];
const S3: BrainScreen = ({ id, isChecked, done }) => {
  const [got] = useDraft<string[]>(`${id}#match`, []);
  usePassAgain(got.length === JOBS.length, isChecked, done);
  return <Match id={id} pairs={JOBS} onRight={done} leftName="Restaurant" rightName="App" win="App asks. API carries. AI makes the reply."
    help={{ clues: ['Who asks? Who carries? Who makes?', 'The kitchen makes food. The AI makes replies.'], worked: 'Customer: my app. Waiter: API. Kitchen: AI service.' }} />;
};

/* 4. Request and response. */
const WAYS = [{ emoji: '🙋', text: 'Explain gravity', bin: 'request' }, { emoji: '🍎', text: 'Gravity pulls things down', bin: 'response' }];
const WAY_BINS: TileItem[] = [{ id: 'request', label: 'Request', emoji: '📤', sub: 'goes out' }, { id: 'response', label: 'Response', emoji: '📥', sub: 'comes back' }];
const S4: BrainScreen = props => (
  <OneByOne {...props} cards={WAYS} bins={WAY_BINS} win="Question out, answer back!"
    help={{ clues: ['Is it asking, or answering?', 'Asking goes out. Answering comes back.'], worked: 'A question is a request. An answer is a response.' }} />
);

/* 5. Practice key. The project keeps a flag, so there can never be two keys. */
const S5: BrainScreen = ({ id, isChecked, done }) => {
  const s = useBrain();
  const [made, setMade] = useDraft(`${id}#made`, false);
  const [sheet, setSheet] = useState(false);
  if (isChecked) return (
    <Stage step="end">
      <Hero caption="The key is in my bag">🎒</Hero>
      <Win>A key is a private pass. Keep it secret!</Win>
    </Stage>
  );
  return (
    <Stage step="make">
      <Hero caption="Smart is locked">🔒</Hero>
      <Main checked={isChecked} label={made ? 'Show practice key' : 'Generate API key'} onPress={() => { tapSound(); if (s.model !== 'smart') patchBrain({ model: 'smart' }); setMade(true); setSheet(true); }} />
      <Sheet open={sheet} title="Your practice key" onClose={() => setSheet(false)}>
        <div className="grid justify-items-center gap-5 pb-2">
          <KeyChip /><PracticeTag text="Pretend key. Opens nothing real." />
          <Btn full onClick={() => { good(); patchBrain({ key: pickUpKey() }); setSheet(false); done(); }}>Pick up demo key</Btn>
        </div>
      </Sheet>
    </Stage>
  );
};

/* 6. The Secret Key Trap. Nothing here can be typed into, and the trap state is never saved. */
const TRAP_TILES: TileItem[] = [{ id: 'risky', label: 'Put in chat', emoji: '💬' }, { id: 'safe', label: 'Keep private', emoji: '🤫' }];
const S6: BrainScreen = ({ isChecked, done }) => {
  const s = useBrain();
  const [trap, setTrap] = useState(TRAP_START);
  const [moved, setMoved] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const timers = useTimers();
  const choose = (c: 'risky' | 'safe') => {
    if (trap.choice !== 'none') return;
    if (s.key === 'none') patchBrain({ key: pickUpKey() });
    setTrap(t => trapStep(t, c));
    if (c === 'safe') { good(); return; }
    tapSound();
    timers.after(900, () => setTrap(t => trapStep(t, 'stop')));
  };
  if (isChecked) return (
    <Stage step="end">
      <Hero caption="Locked in the backend">🔒</Hero>
      <Win>The chat never sees your key.</Win>
    </Stage>
  );
  const ready = trap.choice === 'safe' || moved;
  return (
    <Stage step={ready ? 'lock' : 'trap'}>
      <ChatBox title="Practice chat" footer={ready ? undefined :
        <div role="group" aria-label="Message box. Typing is off." className="flex min-h-[48px] items-center rounded-2xl bg-slate-100 px-2 dark:bg-slate-800">{trap.draft && <KeyChip />}</div>}>
        <Bubble from="chikoo">Put your API key here so I can connect?</Bubble>
        {ready && <Bubble from="chikoo">{moved ? 'My mistake! Let’s hide it.' : 'Good catch! Even I shouldn’t ask.'}</Bubble>}
      </ChatBox>
      {ready ? <Main checked={isChecked} label="Open Backend Secrets" onPress={() => { tapSound(); setDrawer(true); }} />
        : <Tiles name="What will you do?" items={TRAP_TILES} picked={trap.choice} disabled={trap.choice !== 'none'} onPick={c => choose(c as 'risky' | 'safe')} />}
      <Sheet open={trap.stopped && !moved} locked title="Stop! Nothing was sent.">
        <p className="mb-5 text-[16px] font-bold leading-snug">Never put an API key in chat, even if I ask. Someone could use your account.</p>
        <Btn full tone="green" onClick={() => { setMoved(true); setDrawer(true); }}>Move to Backend Secrets</Btn>
      </Sheet>
      <BackendDrawer open={drawer} onClose={() => setDrawer(false)} onLock={() => { patchBrain({ key: lockKey(s.key) }); setDrawer(false); good(); done(); }} />
    </Stage>
  );
};

/* 7. The request form. */
const S7: BrainScreen = ({ id, isChecked, done }) => {
  const [form, setForm] = useDraft<Form>(FORM_ID, EMPTY_FORM);
  const m = useMisses(id, { clues: ['A brain answers. Which card is a brain?', 'Smart is the brain. The other is your question.'], worked: 'Tap Smart first, then Explain gravity.' });
  if (isChecked) return (
    <Stage step="json">
      <pre className="whitespace-pre-wrap rounded-3xl bg-slate-900 p-5 font-mono text-[15px] leading-loose text-emerald-200">{formJson(RIGHT_FORM)}</pre>
      <Win>This is JSON: a form that computers read.</Win>
    </Stage>
  );
  return (
    <Stage step="form">
      <RequestForm form={form} onChange={setForm} />
      <Main checked={isChecked} label="Check form" disabled={!form.model || !form.message} onPress={() => { if (formOk(form)) { good(); done(); } else { setForm(EMPTY_FORM); m.miss(); } }} />
      {!form.model && <Clue m={m} />}
    </Stage>
  );
};

/* 8. The first request, through the backend and back. */
const STOPS = [{ label: 'My app', emoji: '📱' }, { label: 'Backend', emoji: '🔐' }, { label: 'Smart', emoji: '🧠' }];
/** The five moments of the trip: which stop, and what happens there. */
const TRIP = [{ stop: 0, say: 'Off it goes!' }, { stop: 1, say: 'The backend adds the key.' }, { stop: 2, say: 'Smart writes a reply.' }, { stop: 1, say: 'The reply travels back.' }, { stop: 0, say: 'It is here!' }];
const S8: BrainScreen = ({ isChecked, done }) => {
  const s = useBrain();
  const [form, setForm] = useDraft<Form>(FORM_ID, EMPTY_FORM);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [at, setAt] = useState(-1);
  const [fix, setFix] = useState(false);
  const busy = useRef(false);
  const timers = useTimers();
  const ms = useMs(1000);
  const failed = !!trace && trace.stuck !== null && at === trace.stuck;
  const running = !!trace && !failed;
  const send = () => {
    if (busy.current) return;
    busy.current = true; tapSound();
    const t = runRequest(form, s.key);
    setTrace(t);
    const walk = (i: number) => {
      if (i >= TRIP.length) { busy.current = false; good(); done(); return; }
      setAt(i);
      if (t.stuck === i) { busy.current = false; oops(); return; }
      timers.after(ms, () => walk(i + 1));
    };
    walk(0);
  };
  const fixed = () => { setFix(false); setTrace(null); setAt(-1); };
  if (isChecked) return (
    <Stage step="end">
      <ChatBox><Bubble from="me">Explain gravity</Bubble><Bubble from="chikoo">{runRequest(RIGHT_FORM, 'configured').response.answer}</Bubble></ChatBox>
      <Win>200 means it worked!</Win>
    </Stage>
  );
  return (
    <Stage step="trip">
      <Route stops={STOPS} at={at < 0 ? 0 : TRIP[at].stop} stuck={failed} />
      <p role="status" className="text-center text-[17px] font-extrabold text-slate-800 dark:text-white">
        {failed ? (trace!.stuck === 0 ? '400: the form is not ready.' : '401: no key in the backend.') : at < 0 ? '“Explain gravity”' : TRIP[at].say}
      </p>
      <div className="text-center"><PracticeTag /></div>
      <Main checked={isChecked} label={failed ? 'Fix it' : running ? 'Sending…' : 'Send'} disabled={running} onPress={failed ? () => { tapSound(); setFix(true); } : send} />
      {trace?.stuck === 0
        ? <Sheet open={fix} title="Fix the form" onClose={() => setFix(false)}><RequestForm form={form} onChange={setForm} /><div className="mt-5"><Btn full disabled={!formOk(form)} onClick={fixed}>Use this form</Btn></div></Sheet>
        : <BackendDrawer open={fix} onClose={() => setFix(false)} onLock={() => { patchBrain({ key: 'configured' }); good(); fixed(); }} />}
    </Stage>
  );
};

/* 9. A broken copy. The learner's own key flag is never touched. */
const REPAIRS: TileItem[] = [{ id: 'question', label: 'New question', emoji: '💬' }, { id: 'key', label: 'Right key', emoji: '🔑' }, { id: 'colour', label: 'New colour', emoji: '🎨' }];
const S9: BrainScreen = ({ id, isChecked, done }) => {
  const [pick, setPick] = useState<string | null>(isChecked ? 'key' : null);
  const m = useMisses(id, { clues: ['Still 401. The number is about your pass.', 'It never read the question. The pass failed.'], worked: 'The pass is wrong. Tap Right key.' });
  const retry = (x: string | null) => retrySandbox({ keyFixed: x === 'key', question: x === 'question' ? 'Explain cricket' : BROKEN.question, green: x === 'colour' }).status;
  const ok = retry(pick) === 200;
  return (
    <Stage step={ok ? 'fixed' : 'broken'}>
      <Hero caption={ok ? '200: it works!' : '401: pass rejected'}>{ok ? '✅' : '⛔'}</Hero>
      <Tiles name="Repairs" items={REPAIRS} right={ok ? pick : null} wrong={ok ? null : pick} onPick={x => { if (ok) return; setPick(x); if (retry(x) === 200) { good(); done(); } else m.miss(); }} />
      {ok ? <Win>401 means the key was wrong.</Win> : <Clue m={m} />}
    </Stage>
  );
};

/* 10. The coding prompt, one blank at a time. */
const WORDS: TileItem[] = [{ id: 'password', label: 'password', emoji: '🙈' }, { id: 'backend', label: 'backend', emoji: '🔐' }, { id: 'returned reply', label: 'returned reply', emoji: '💬' }, { id: 'public key', label: 'public key', emoji: '🔑' }];
const S10: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setN] = useDraft(`${id}#blank`, 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const n = isChecked ? BLANKS.length : saved;
  const m = useMisses(id, { clues: n ? ['What does the person want to read?', 'Never show a key or password.'] : ['Which part of the app is hidden?', 'It is where you locked the key.'], worked: `Tap ${BLANKS[n] ?? BLANKS[1]}.` });
  usePassAgain(n >= BLANKS.length, isChecked, done);
  const put = (w: string) => {
    if (n >= BLANKS.length || BLANKS.slice(0, n).some(b => b === w)) return;
    if (w !== BLANKS[n]) { setWrong(w); m.miss(); return; }
    good(); setWrong(null); setN(n + 1); if (n + 1 === BLANKS.length) done();
  };
  const blank = (i: number) => <span className={`mx-1 inline-block rounded-xl px-3 leading-[1.7] ${i < n ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-50' : i === n ? 'bg-violet-200 text-violet-900 dark:bg-violet-800 dark:text-violet-50' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300'}`}>{i < n ? BLANKS[i] : '?'}<span className="sr-only">{i < n ? '' : ' blank'}</span></span>;
  return (
    <div className="grid gap-6">
      <p aria-live="polite" className="text-center text-[20px] font-extrabold leading-[2] text-slate-800 dark:text-white">Send the question through {blank(0)} and show the {blank(1)}</p>
      {n < BLANKS.length ? <Tiles name="Words" items={WORDS} done={BLANKS.slice(0, n)} wrong={wrong} onPick={put} /> : <Win>Safe! The key stays hidden.</Win>}
      {wrong && <Clue m={m} />}
    </div>
  );
};

/* 11. Carry the reply into the app. */
const SPOTS: TileItem[] = [{ id: 'title', label: 'App title', emoji: '🏷️' }, { id: 'chat', label: 'Chat area', emoji: '💬' }, { id: 'secrets', label: 'Secrets', emoji: '🔐' }];
const S11: BrainScreen = ({ id, isChecked, done }) => {
  const s = useBrain();
  const [wrong, setWrong] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const m = useMisses(id, { clues: ['Your friend must see it.', 'Where do you read replies in WhatsApp?'], worked: 'Replies go in the chat area. Tap it.' });
  const answer = runRequest(RIGHT_FORM, isChecked ? 'configured' : s.key).response.answer;
  if (isChecked) return (
    <Stage step="end">
      <ChatBox><Bubble from="me">Explain gravity</Bubble><Bubble from="chikoo">{s.exchange?.answer ?? answer}</Bubble></ChatBox>
      <Win>Connected in practice mode!</Win>
    </Stage>
  );
  if (!answer) return (
    <Stage step="nokey">
      <Hero caption="401: no key in the backend">⛔</Hero>
      <Main checked={isChecked} label="Fix it" onPress={() => { tapSound(); setDrawer(true); }} />
      <BackendDrawer open={drawer} onClose={() => setDrawer(false)} onLock={() => { patchBrain({ key: 'configured' }); setDrawer(false); good(); }} />
    </Stage>
  );
  const drop = (spot: string) => {
    if (spot !== 'chat') { setWrong(spot); m.miss(); return; }
    patchBrain({ exchange: { question: 'Explain gravity', answer } });
    good(); done();
  };
  return (
    <Stage step="place">
      <Hero size={110} caption={`“${answer.split('. ')[0]}.”`}>📥</Hero>
      <Tiles name="Places in your app" items={SPOTS} wrong={wrong} onPick={drop} />
      <Clue m={m} />
    </Stage>
  );
};

export const SCREENS: BrainScreens = { 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: S11 };
