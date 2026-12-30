import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { Btn, Bubble, ChatBox, tapSound, Waiting } from '../kit';
import { chatReducer, newChatState, supported, type Chat, type Msg } from './logic';

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';
const FIRST = 500, NEXT = 110, SLOW = 420;

/** Runs one chat. Pieces carry their turn number, and the timer is cleared when the turn ends or is cancelled. */
export function useChat(first: Msg[] | (() => Chat), streaming: boolean) {
  const [chat, act] = useReducer(chatReducer, null, () => (typeof first === 'function' ? first() : newChatState(first)));
  const p = chat.pending;
  const slow = p?.pauseAt != null;
  useEffect(() => {
    if (!p || p.paused) return;
    const wait = !streaming ? FIRST + NEXT * (p.parts.length - 1) : p.shown === 0 ? FIRST : slow ? SLOW : NEXT;
    const t = window.setTimeout(() => act({ type: 'piece', turn: p.turn, all: !streaming }), wait);
    return () => window.clearTimeout(t);
  }, [p, streaming, slow]);
  return { chat, act };
}

/** Runs `fn` one time, after the render where `when` first became true. */
export function useOnce(when: boolean, fn: () => void) {
  const ran = useRef(false);
  useEffect(() => { if (when && !ran.current) { ran.current = true; fn(); } });
}

/** The chat window. Long threads scroll inside it and stay at the newest message. */
export function ChatPanel({ chat, title, footer, draft }: { chat: Chat; title?: string; footer?: ReactNode; /** Question already waiting before the first send. */ draft?: string }) {
  const p = chat.pending;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [chat]);
  return (
    <ChatBox title={title} footer={footer}>
      <div ref={box} tabIndex={0} aria-label="Messages" role="group" className={`grid max-h-[210px] min-h-[110px] content-start gap-2.5 overflow-y-auto ${FOCUS}`}>
        {draft && !chat.msgs.length && <Bubble from="me">{draft}</Bubble>}
        {chat.msgs.map(m => <Bubble key={m.id} from={m.from}>{m.text}</Bubble>)}
        {p && (p.shown === 0 ? <Waiting /> : <Bubble from="chikoo">{p.parts.slice(0, p.shown).join('')}<span aria-hidden> ▍</span></Bubble>)}
      </div>
    </ChatBox>
  );
}

/** Real typing box with one ready question. The text stays in this component and is never saved. */
export function Composer({ busy, onSend, chip }: { busy: boolean; onSend: (text: string) => void; chip: string }) {
  const [text, setText] = useState('');
  const [unknown, setUnknown] = useState(false);
  const submit = () => {
    if (busy || !text.trim()) return;
    if (!supported(text)) { setUnknown(true); return; }
    setUnknown(false); onSend(text); setText('');
  };
  return (
    <form onSubmit={e => { e.preventDefault(); submit(); }} className="grid gap-2.5">
      {unknown && <p role="status" className="text-center text-[14px] font-bold text-amber-800 dark:text-amber-200">I can’t answer that yet. Tap this one:</p>}
      <button type="button" onClick={() => { tapSound(); setText(chip); setUnknown(false); }} className={`mx-auto min-h-[44px] rounded-full bg-violet-100 px-4 text-[14px] font-extrabold text-violet-900 dark:bg-violet-900 dark:text-violet-50 ${FOCUS}`}>{chip}</button>
      <div className="flex gap-2">
        <input value={text} onChange={e => { setText(e.target.value); setUnknown(false); }} onKeyDown={e => e.stopPropagation()} aria-label="Your message" placeholder="Type here" autoComplete="off" maxLength={80}
          className={`min-h-[46px] min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-3 text-[16px] font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white ${FOCUS}`} />
        <Btn onClick={submit} disabled={busy || !text.trim()}>Send</Btn>
      </div>
    </form>
  );
}
