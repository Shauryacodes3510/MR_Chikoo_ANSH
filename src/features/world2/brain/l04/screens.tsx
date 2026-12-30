import { useEffect, useRef, useState } from 'react';
import { REPLIES } from '../engine/api';
import { patchBrain, useBrain, useDraft } from '../engine/store';
import { Bubble, ChatBox, Chikoo, Clue, good, Hero, PracticeTag, Stage, Story, tapSound, Tiles, useMisses, Win, type TileItem } from '../kit';
import { Main, usePassAgain } from '../l01/shared';
import type { BrainScreen, BrainScreens } from '../types';
import { ChatPanel, Composer, useChat, useOnce } from './chat';
import { checkLayout, goalsOf, newChatState, placePart, replayFault, RIGHT, RIGHT_JOB, type ChatButton, type Fix, type Layout, type Msg, type Part, type Spot } from './logic';

/** The practice exchange saved at the end of 2.3. */
function useExchange() {
  const s = useBrain();
  return s.exchange ?? { question: 'Explain gravity', answer: REPLIES.gravity };
}
const turnOf = (x: { question: string; answer: string }): Msg[] => [{ id: 1, from: 'me', text: x.question }, { id: 2, from: 'chikoo', text: x.answer }];
const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';
const LOGO = <img src="/logo.webp" alt="" className="h-[38px] w-[38px] rounded-xl object-cover" />;

/* 1. The reply is in the console, the app is blank. */
const S1: BrainScreen = ({ id, isChecked, done }) => {
  const x = useExchange();
  return (
    <Story id={id} beats={[
      { art: <Chikoo pose="jump" size={200} />, text: 'Yes! Smart answered my question!' },
      { art: <Hero size={180}>🖥️</Hero>, text: 'The answer is in the console. Only builders look there.' },
      { art: <Chikoo pose="think" size={200} />, text: 'But what does my friend see?' },
    ]}>
      {isChecked ? (
        <Stage step="app">
          <ChatBox title="Chikoo’s app"><Bubble from="me">{x.question}</Bubble></ChatBox>
          <Win>No reply here! The app must show it.</Win>
        </Stage>
      ) : (
        <Stage step="console">
          <div className="rounded-3xl bg-slate-900 p-5 text-[15px] font-bold leading-relaxed text-emerald-200">
            <p className="mb-2 flex justify-between text-white"><span>🖥️ Console</span><PracticeTag /></p>{x.answer}
          </div>
          <Main checked={isChecked} label="📱 Open the app" onPress={() => { good(); done(); }} />
        </Stage>
      )}
    </Story>
  );
};

/* 2. Find the four parts. */
type PartId = 'input' | 'send' | 'mine' | 'reply';
const FINDS: { id: PartId; ask: string; name: string }[] = [
  { id: 'input', ask: 'Where do you type?', name: 'long box at the bottom' }, { id: 'reply', ask: 'Which one is my reply?', name: 'grey bubble on the left' },
  { id: 'send', ask: 'What sends the message?', name: 'arrow button' }, { id: 'mine', ask: 'Which one is your message?', name: 'purple bubble on the right' },
];
const S2: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setN] = useDraft(id, 0);
  const n = isChecked ? FINDS.length : saved;
  const now = FINDS[n];
  const m = useMisses(id, { clues: ['Think of WhatsApp. It looks the same.', 'You are on the right. I am on the left.'], worked: now ? `Tap the ${now.name}.` : '' });
  usePassAgain(!now, isChecked, done);
  const got = (p: PartId) => FINDS.findIndex(f => f.id === p) < n;
  const tap = (p: PartId) => { if (!now || got(p)) return; if (p !== now.id) { m.miss(); return; } good(); setN(n + 1); if (n + 1 === FINDS.length) done(); };
  const part = (p: PartId, look: string, text: string) => (
    <button type="button" aria-label={`The ${FINDS.find(f => f.id === p)!.name}${got(p) ? ', found' : ''}`} onClick={() => tap(p)} className={`min-h-[50px] rounded-2xl px-4 text-[15px] font-bold ${look} ${FOCUS}`}>{text}{got(p) ? ' ✅' : ''}</button>
  );
  return (
    <Stage step="find" ask={now?.ask}>
      <ChatBox footer={<div className="flex gap-2">
        {part('input', 'flex-1 border-2 border-slate-200 text-left text-slate-500 dark:border-slate-600 dark:text-slate-300', 'Type here')}
        {part('send', 'bg-violet-600 text-white', '➤')}
      </div>}>
        <div className="grid gap-4 pb-6">
          {part('mine', 'justify-self-end bg-violet-600 text-white', 'Hi Chikoo!')}
          {part('reply', 'justify-self-start bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-white', 'Hello, friend!')}
        </div>
      </ChatBox>
      {now ? <Clue m={m} /> : <Win>Four parts, four jobs!</Win>}
    </Stage>
  );
};

/* 3. Order of a turn. */
const TURN: TileItem[] = [{ id: 'type', label: 'You type', emoji: '⌨️' }, { id: 'send', label: 'Backend sends', emoji: '🔐' }, { id: 'model', label: 'Model replies', emoji: '🧠' }, { id: 'show', label: 'App shows it', emoji: '💬' }];
const TURN_MIXED = [TURN[2], TURN[0], TURN[3], TURN[1]];
const S3: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setN] = useDraft<number>(`${id}#order`, 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const n = isChecked ? TURN.length : saved;
  const m = useMisses(id, { clues: ['What must happen before that?', 'You, then backend, then model, then app.'], worked: `Next: ${TURN[Math.min(n, 3)].label}.` });
  usePassAgain(n >= TURN.length, isChecked, done);
  const tap = (x: string) => {
    if (n >= TURN.length || TURN.findIndex(t => t.id === x) < n) return;
    if (x !== TURN[n].id) { setWrong(x); m.miss(); return; }
    good(); setWrong(null); setN(n + 1); if (n + 1 === TURN.length) done();
  };
  return (
    <Stage step="order">
      <ol aria-label="Your order" className="flex items-center justify-between px-1">
        {TURN.map((t, i) => (
          <li key={t.id} className="contents">
            {i > 0 && <span aria-hidden className="text-[18px] font-extrabold text-slate-300 dark:text-slate-600">➜</span>}
            <span className={`flex h-[60px] w-[60px] items-center justify-center rounded-full text-[28px] font-extrabold ${i < n ? 'bg-violet-100 dark:bg-violet-900' : 'border-2 border-dashed text-[18px] ' + (i === n ? 'border-violet-400 text-violet-500' : 'border-slate-300 text-slate-400 dark:border-slate-600')}`}>{i < n ? <span role="img" aria-label={String(t.label)}>{t.emoji}</span> : i + 1}</span>
          </li>
        ))}
      </ol>
      {n < TURN.length ? <Tiles name="Steps" items={TURN_MIXED} done={TURN.slice(0, n).map(t => t.id)} wrong={wrong} onPick={tap} /> : <Win>Every message takes this path!</Win>}
      {wrong && <Clue m={m} />}
    </Stage>
  );
};

/* 4. Build the area, one part at a time. */
const PARTS: { id: Part; ask: string; label: string; emoji: string }[] = [
  { id: 'input', ask: 'Where does the typing box go?', label: 'Typing box', emoji: '⌨️' }, { id: 'send', ask: 'Where does Send go?', label: 'Send', emoji: '📤' }, { id: 'list', ask: 'Where do the messages go?', label: 'Messages', emoji: '💬' },
];
const S4: BrainScreen = ({ id, isChecked, done }) => {
  const x = useExchange();
  const [l, setL] = useDraft<Layout>(`${id}#area`, {});
  const m = useMisses(id, { clues: ['Messages need the biggest space.', 'Typing and Send sit together at the bottom.'], worked: 'Typing box and Send go at the bottom.' });
  const now = PARTS.find(p => !Object.values(l).includes(p.id));
  usePassAgain(!now, isChecked, done);
  if (isChecked || !now) return (
    <Stage step="end">
      <ChatBox footer={<div aria-hidden className="flex gap-2"><span className="flex min-h-[46px] flex-1 items-center rounded-2xl border-2 border-slate-200 px-3 text-[15px] font-bold text-slate-400 dark:border-slate-600">Type here</span><span className="flex items-center rounded-2xl bg-violet-600 px-4 text-[15px] font-extrabold text-white">Send</span></div>}>
        <Bubble from="me">{x.question}</Bubble><Bubble from="chikoo">{x.answer}</Bubble>
      </ChatBox>
      <Win>It looks like a real chat!</Win>
    </Stage>
  );
  const tap = (s: Spot) => {
    if (l[s]) return;
    const next = placePart(l, s, now.id);
    if (checkLayout(next).kept[s] !== now.id) { m.miss(); return; }
    good(); setL(next); if (checkLayout(next).ok) done();
  };
  const spot = (s: Spot, name: string, size: string) => {
    const p = PARTS.find(y => y.id === l[s]);
    return (
      <button type="button" aria-label={`${name}: ${p?.label ?? 'empty'}`} onClick={() => tap(s)}
        className={`rounded-2xl text-[14px] font-extrabold ${size} ${FOCUS} ${p ? 'bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-50' : 'border-2 border-dashed border-slate-300 bg-white text-[24px] text-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-500'}`}>{p ? `${p.emoji} ${p.label}` : '+'}</button>
    );
  };
  return (
    <Stage step="build" ask={<><span aria-hidden className="mb-2 mt-2 block text-[40px] leading-none">{now.emoji}</span>{now.ask}</>}>
      <div role="group" aria-label="Phone screen" className="mx-auto grid w-[240px] gap-2.5 rounded-[32px] border-[7px] border-slate-900 bg-slate-50 p-3 dark:border-slate-600 dark:bg-slate-800">
        {spot('top', 'Big space on top', 'min-h-[170px]')}
        <div className="grid grid-cols-2 gap-2.5">{spot('left', 'Bottom left', 'min-h-[60px]')}{spot('right', 'Bottom right', 'min-h-[60px]')}</div>
      </div>
      <Clue m={m} />
    </Stage>
  );
};

/* 5. Give input and Send their jobs, then try. */
const JOBS5: TileItem[] = [{ id: 'clear', label: 'Clears the chat', emoji: '🧹' }, { id: 'message', label: 'Holds my words', emoji: '📝' }, { id: 'trigger', label: 'Sends it', emoji: '🚀' }];
const WIRE5 = [{ plug: 'input', emoji: '⌨️', name: 'Typing box' }, { plug: 'send', emoji: '📤', name: 'Send button' }] as const;
const S5: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setN] = useDraft(`${id}#jobs`, 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const n = isChecked ? 2 : saved;
  const m = useMisses(id, { clues: ['What happens when you use it in WhatsApp?', 'You type words. Then you tap to send.'], worked: n ? 'You tap Send, and it sends.' : 'The typing box holds your words.' });
  const { chat, act } = useChat([], false);
  useOnce(chat.requests > 0 && !isChecked, () => { good(); done(); });
  if (n < 2) {
    const now = WIRE5[n];
    return (
      <Stage step={n}>
        <Hero caption={now.name}>{now.emoji}</Hero>
        <Tiles name="Jobs" items={JOBS5} wrong={wrong} onPick={x => { if (x === RIGHT[now.plug]) { good(); setWrong(null); setN(n + 1); } else { setWrong(x); m.miss(); } }} />
        {wrong && <Clue m={m} />}
      </Stage>
    );
  }
  const sent = chat.msgs.find(x => x.from === 'me')?.text ?? 'Explain gravity';
  return (
    <Stage step="try" ask={isChecked ? undefined : 'Try it! Send a question.'}>
      <ChatBox footer={isChecked ? undefined : <Composer chip="Explain gravity" busy={!!chat.pending} onSend={text => act({ type: 'send', text })} />}>
        {isChecked && <Bubble from="me">{sent}</Bubble>}
      </ChatBox>
      {isChecked && <Win>One tap, one message sent!</Win>}
    </Stage>
  );
};

/* 6. Rescue the reply. */
const BUBBLES: TileItem[] = [{ id: 'mine', label: 'My bubble', emoji: '🙋' }, { id: 'chikoo', label: 'Chikoo’s bubble', emoji: LOGO }];
const S6: BrainScreen = ({ id, isChecked, done }) => {
  const x = useExchange();
  const [fixed, setFixed] = useDraft(`${id}#fixed`, false);
  const [wrong, setWrong] = useState<string | null>(null);
  const m = useMisses(id, { clues: ['Did you just answer yourself?', 'I wrote that answer, not you.'], worked: 'It is my reply. Tap Chikoo’s bubble.' });
  const { chat, act } = useChat(isChecked ? turnOf(x) : [], false);
  useOnce(!isChecked && chat.requests > 0 && !chat.pending, () => { good(); done(); });
  if (!fixed && !isChecked) return (
    <Stage step="fix">
      <ChatBox><Bubble from="me">{x.question}</Bubble><Bubble from="me">{x.answer}</Bubble></ChatBox>
      <Tiles name="Bubbles" items={BUBBLES} wrong={wrong} onPick={b => { if (b === RIGHT.reply) { good(); setFixed(true); } else { setWrong(b); m.miss(); } }} />
      <Clue m={m} />
    </Stage>
  );
  return (
    <Stage step="test" ask={isChecked ? undefined : 'Fixed! Now test it.'}>
      <ChatPanel chat={chat} draft="Explain gravity" />
      {isChecked ? <Win>My words are in my bubble now!</Win>
        : <Main checked={isChecked} label={chat.pending ? 'Sending…' : 'Send'} disabled={!!chat.pending} onPress={() => { tapSound(); act({ type: 'send', text: 'Explain gravity' }); }} />}
    </Stage>
  );
};

/* 7. All at once, then streaming, then one question. */
function Play({ title, streaming, next, onNext }: { title: string; streaming: boolean; next: string; onNext: () => void }) {
  const { chat, act } = useChat([], streaming);
  const shown = chat.requests > 0 && !chat.pending;
  return <>
    <ChatPanel title={title} chat={chat} draft="Explain gravity" />
    <Main checked={false} label={shown ? next : chat.pending ? 'Watch…' : 'Ask me'} disabled={!!chat.pending} onPress={() => { tapSound(); if (shown) onNext(); else act({ type: 'send', text: 'Explain gravity' }); }} />
  </>;
}
const WAYS: TileItem[] = [{ id: 'all', label: 'All at once', emoji: '⏳' }, { id: 'stream', label: 'Bit by bit', emoji: '🌊' }];
const S7: BrainScreen = ({ id, isChecked, done }) => {
  const [step, setStep] = useDraft<'all' | 'stream' | 'ask'>(`${id}#way`, 'all');
  const [pick, setPick] = useState<string | null>(isChecked ? 'stream' : null);
  const m = useMisses(id, { clues: ['One made you wait for everything.', 'One showed words while I was still writing.'], worked: 'Bit by bit showed words first. Tap it.' });
  if (step === 'all' && !isChecked) return <Stage step="all"><Play key="all" title="1. All at once" streaming={false} next="Now bit by bit" onNext={() => setStep('stream')} /></Stage>;
  if (step === 'stream' && !isChecked) return <Stage step="stream"><Play key="stream" title="2. Bit by bit" streaming next="I saw both" onNext={() => setStep('ask')} /></Stage>;
  return (
    <Stage step="ask" ask={isChecked ? undefined : 'Which one showed words sooner?'}>
      {isChecked && <Hero caption="This is called streaming">🌊</Hero>}
      <Tiles name="Ways to reply" items={WAYS} right={isChecked ? 'stream' : null} wrong={isChecked ? null : pick} onPick={x => { if (isChecked) return; setPick(x); if (x === 'stream') { good(); done(); } else m.miss(); }} />
      {isChecked ? <Win>Same answer. You just start reading sooner!</Win> : <Clue m={m} />}
    </Stage>
  );
};

/* 8. New Chat and Regenerate, then stop a reply halfway. */
const BUTTONS: { id: ChatButton; label: string; emoji: string }[] = [{ id: 'newChat', label: 'New Chat', emoji: '✨' }, { id: 'regenerate', label: 'Regenerate', emoji: '🔁' }];
const JOBS8: TileItem[] = [{ id: 'retry', label: 'Ask again', emoji: '🙋' }, { id: 'fresh', label: 'Empty chat', emoji: '🧹' }];
const S8: BrainScreen = ({ id, isChecked, done }) => {
  const x = useExchange();
  const [saved, setN] = useDraft(`${id}#jobs`, 0);
  const n = isChecked ? 2 : saved;
  const [wrong, setWrong] = useState<string | null>(null);
  const { chat, act } = useChat(() => newChatState(isChecked ? [] : turnOf(x)), true);
  const m = useMisses(id, { clues: ['“New” means a fresh start.', '“Re” means do it again.'], worked: 'New Chat: empty chat. Regenerate: ask again.' });
  if (n < 2) {
    const b = BUTTONS[n];
    return (
      <Stage step={b.id}>
        <Hero caption={b.label}>{b.emoji}</Hero>
        <Tiles name="Jobs" items={JOBS8} wrong={wrong} onPick={j => { if (j === RIGHT_JOB[b.id]) { good(); setWrong(null); setN(n + 1); } else { setWrong(j); m.miss(); } }} />
        {wrong && <Clue m={m} />}
      </Stage>
    );
  }
  const p = chat.pending;
  return (
    <Stage step="try" ask={isChecked ? undefined : p?.paused ? 'I’m still writing. Start a new chat!' : p ? 'Watch the new answer…' : 'Get a new answer.'}>
      <ChatPanel chat={chat} />
      {isChecked ? <Win>Clean chat! No old words came back.</Win>
        : p ? <Main checked={isChecked} label="✨ New Chat" disabled={!p.paused} onPress={() => { act({ type: 'newChat' }); good(); done(); }} />
        : <Main checked={isChecked} label="🔁 Regenerate" onPress={() => { tapSound(); act({ type: 'regenerate', slow: true }); }} />}
    </Stage>
  );
};

/* 9. Replay fault: a good reply with no place on the screen. */
const FIXES: TileItem[] = [{ id: 'key', label: 'New key', emoji: '🔑' }, { id: 'bind', label: 'Connect reply', emoji: '🔌' }, { id: 'input', label: 'Delete question', emoji: '🗑️' }];
const S9: BrainScreen = ({ id, isChecked, done }) => {
  const [fix, setFix] = useState<Fix>(isChecked ? 'bind' : 'none');
  const m = useMisses(id, { clues: ['That broke it! 200 meant Smart did its job.', 'The reply exists. It needs a bubble.'], worked: 'Tap Connect reply.' });
  const r = replayFault(fix);
  const ok = r.landsIn === 'chikoo';
  const try_ = (x: string) => { if (ok) return; const f = x as Fix; setFix(f); if (replayFault(f).landsIn === 'chikoo') { good(); done(); } else m.miss(); };
  return (
    <Stage step="repair">
      <ChatBox title={r.response.status === 200 ? '✅ 200: Smart replied' : `⛔ ${r.response.status}: no reply`}>
        {r.question && <Bubble from="me">{r.question}</Bubble>}
        {ok ? <Bubble from="chikoo">{r.response.answer}</Bubble> : <div className="flex"><span className="rounded-2xl border-2 border-dashed border-slate-300 px-6 py-2 text-[15px] font-extrabold text-slate-400 dark:border-slate-600">?</span></div>}
      </ChatBox>
      {ok ? <Win>The reply just needed a place!</Win> : <><Tiles name="Repairs" items={FIXES} wrong={fix} onPick={try_} /><Clue m={m} /></>}
    </Stage>
  );
};

/* 10. Two real turns. Only prepared questions and replies are ever saved. */
const S10: BrainScreen = ({ id, isChecked, done }) => {
  const x = useExchange();
  const [saved, save] = useDraft<{ msgs: Msg[]; regenerated: number }>(id, { msgs: [], regenerated: 0 });
  const { chat, act } = useChat(() => ({ ...newChatState(isChecked && !saved.msgs.length ? turnOf(x) : saved.msgs), regenerated: saved.regenerated }), true);
  const g = goalsOf(chat);
  const opened = useRef(chat);
  useEffect(() => {
    if (chat === opened.current || chat.pending) return;
    save({ msgs: chat.msgs, regenerated: chat.regenerated });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat]);
  useOnce(g.gravity && g.cricket && g.regenerated && !isChecked, () => { patchBrain({ chat: { wired: true, streaming: true } }); good(); done(); });
  const p = chat.pending;
  // A retry takes the last reply away for a moment, so it counts as asked too.
  const asked = g.gravity && (g.cricket || chat.regenerated > 0);
  return (
    <Stage step="chat" ask={isChecked || p ? undefined : asked ? 'Now get a new answer.' : !g.gravity ? 'Ask me about gravity.' : 'Now ask about cricket.'}>
      <ChatPanel chat={chat} footer={isChecked || asked ? undefined : <Composer chip={g.gravity ? 'Explain cricket' : 'Explain gravity'} busy={!!p} onSend={text => act({ type: 'send', text })} />} />
      {isChecked ? <Win>Your chat works, and it is saved!</Win>
        : asked && <Main checked={isChecked} label="🔁 Regenerate" disabled={!!p} onPress={() => { tapSound(); act({ type: 'regenerate' }); }} />}
    </Stage>
  );
};

export const SCREENS: BrainScreens = { 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10 };
