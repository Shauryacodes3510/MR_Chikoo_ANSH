import { DEMO_KEY, pieces, PRACTICE_QUESTIONS, replyFor, sendPractice, type PracticeResponse } from '../engine/api';

/* ---------- wiring ---------- */
export type Plug = 'input' | 'send' | 'submitted' | 'reply';
export type Socket = 'message' | 'trigger' | 'mine' | 'chikoo';
export type Wires = Partial<Record<Plug, Socket>>;
/** The right place for each part. */
export const RIGHT: Record<Plug, Socket> = { input: 'message', send: 'trigger', submitted: 'mine', reply: 'chikoo' };
/** Which bubble a text lands in with these wires. `null` = nowhere. */
export const bubbleOf = (w: Wires, plug: 'submitted' | 'reply'): 'me' | 'chikoo' | null => (w[plug] === 'mine' ? 'me' : w[plug] === 'chikoo' ? 'chikoo' : null);

/* ---------- chat area ---------- */
export type Part = 'list' | 'input' | 'send';
export type Spot = 'top' | 'left' | 'right';
export type Layout = Partial<Record<Spot, Part>>;
export function placePart(l: Layout, spot: Spot, part: Part): Layout {
  const next: Layout = { ...l };
  (Object.keys(next) as Spot[]).forEach(s => { if (next[s] === part) delete next[s]; });
  next[spot] = part;
  return next;
}
/** The list is on top. Input and Send sit side by side, in either order. */
export function checkLayout(l: Layout): { ok: boolean; kept: Layout } {
  const kept: Layout = {};
  if (l.top === 'list') kept.top = 'list';
  if (l.left && l.left !== 'list') kept.left = l.left;
  if (l.right && l.right !== 'list') kept.right = l.right;
  return { ok: !!(kept.top && kept.left && kept.right), kept };
}

/* ---------- the chat itself ---------- */
export interface Msg { id: number; from: 'me' | 'chikoo'; text: string }
export interface Pending { turn: number; question: string; parts: string[]; shown: number; paused: boolean; pauseAt: number | null }
export interface Chat { turn: number; nextId: number; msgs: Msg[]; pending: Pending | null; requests: number; regenerated: number; cancelled: number }
export const newChatState = (msgs: Msg[] = []): Chat => ({ turn: 0, nextId: msgs.reduce((n, m) => Math.max(n, m.id + 1), 1), msgs, pending: null, requests: 0, regenerated: 0, cancelled: 0 });

export type ChatAction =
  | { type: 'send'; text: string; slow?: boolean }
  | { type: 'regenerate'; slow?: boolean }
  /** `turn` says which reply this piece belongs to. Old turns are ignored. `all` shows everything at once. */
  | { type: 'piece'; turn: number; all?: boolean }
  | { type: 'newChat' };

export const ask = (message: string): PracticeResponse => sendPractice({ model: 'smart', message }, { secret: DEMO_KEY });
export const supported = (text: string): boolean => replyFor(text) !== null;
/** Only the prepared wording is kept, never what was typed. */
const cleanQuestion = (text: string): string => PRACTICE_QUESTIONS.find(q => replyFor(q.text) === replyFor(text))?.text ?? '';

const start = (c: Chat, question: string, slow?: boolean): Chat => {
  const answer = ask(question).answer;
  if (!answer) return c;
  const parts = pieces(answer);
  return { ...c, turn: c.turn + 1, requests: c.requests + 1, pending: { turn: c.turn + 1, question, parts, shown: 0, paused: false, pauseAt: slow ? Math.floor(parts.length / 2) : null } };
};
export const lastQuestion = (c: Chat): string | null => [...c.msgs].reverse().find(m => m.from === 'me')?.text ?? null;

export function chatReducer(c: Chat, a: ChatAction): Chat {
  switch (a.type) {
    case 'send': {
      // One request at a time: a second quick tap finds a pending turn and does nothing.
      if (c.pending || !a.text.trim() || !supported(a.text)) return c;
      const q = cleanQuestion(a.text);
      return start({ ...c, regenerated: 0, nextId: c.nextId + 1, msgs: [...c.msgs, { id: c.nextId, from: 'me', text: q }] }, q, a.slow);
    }
    case 'regenerate': {
      const q = lastQuestion(c);
      if (c.pending || !q) return c;
      const at = c.msgs.map(m => m.from).lastIndexOf('me');
      return start({ ...c, msgs: c.msgs.slice(0, at + 1), regenerated: c.regenerated + 1 }, q, a.slow);
    }
    case 'piece': {
      const p = c.pending;
      if (!p || p.turn !== a.turn || p.paused) return c;
      const shown = a.all ? p.parts.length : p.shown + 1;
      if (shown >= p.parts.length) return { ...c, pending: null, nextId: c.nextId + 1, msgs: [...c.msgs, { id: c.nextId, from: 'chikoo', text: p.parts.join('') }] };
      return { ...c, pending: { ...p, shown, paused: shown === p.pauseAt } };
    }
    case 'newChat': return { ...c, msgs: [], pending: null, regenerated: 0, cancelled: c.pending ? c.pending.parts.length - c.pending.shown : 0 };
  }
}

/* ---------- S8: button jobs ---------- */
export type Job = 'fresh' | 'retry';
export type ChatButton = 'newChat' | 'regenerate';
export const RIGHT_JOB: Record<ChatButton, Job> = { newChat: 'fresh', regenerate: 'retry' };

/* ---------- S9: replay fault ---------- */
export type Fix = 'none' | 'key' | 'bind' | 'input';
/** Replays one send in a broken copy with this change made. The reply starts with no bubble at all. */
export function replayFault(fix: Fix): { response: PracticeResponse; question: string; landsIn: 'me' | 'chikoo' | null } {
  const question = fix === 'input' ? '' : 'Explain gravity';
  const response = sendPractice({ model: 'smart', message: question }, { secret: fix === 'key' ? 'OTHER-PASS' : DEMO_KEY });
  const wires: Wires = fix === 'bind' ? { reply: 'chikoo' } : {};
  return { response, question, landsIn: response.answer ? bubbleOf(wires, 'reply') : null };
}

/* ---------- S10 ---------- */
export interface Goals { gravity: boolean; cricket: boolean; regenerated: boolean }
/** Counts only finished turns in the thread on screen. */
export function goalsOf(c: Pick<Chat, 'msgs' | 'regenerated' | 'pending'>): Goals {
  const answered = (q: string) => c.msgs.some((m, i) => m.from === 'me' && m.text === q && c.msgs[i + 1]?.from === 'chikoo');
  const gravity = answered('Explain gravity'), cricket = answered('Explain cricket');
  return { gravity, cricket, regenerated: gravity && cricket && c.regenerated > 0 && !c.pending };
}
