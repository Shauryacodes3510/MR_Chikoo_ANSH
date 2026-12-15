// Chikoo Talk — P5: pure client-side helpers for /api/chikoo/turn SSE parsing and TurnState updates.
import type { TalkEmotion } from './chikooTalk';

export type TurnStage = 'start' | 'explain' | 'check' | 're_explain' | 'praise' | 'offtopic' | 'chat';

export interface ClientTurnState {
  stage: TurnStage;
  topic: string | null;
  reexplainCount: number;
  usedExamples: string[];
  history: { heard: string; said: string }[];
}

export const INITIAL_TURN_STATE: ClientTurnState = {
  stage: 'start',
  topic: null,
  reexplainCount: 0,
  usedExamples: [],
  history: [],
};

export type ClientTurnEvent =
  | { event: 'heard'; data: { text: string } }
  | { event: 'meta'; data: { stage: Exclude<TurnStage, 'start'>; exampleId: string | null } }
  | { event: 'say'; data: { seq: number; text: string; emotion: TalkEmotion } }
  | { event: 'done'; data: { usage: { inputTokens: number; cachedTokens: number; outputTokens: number }; truncated: boolean } }
  | { event: 'error'; data: { code: string } };

/** Parse a single SSE frame (`event: ...\ndata: ...`) into a typed ClientTurnEvent, or null if invalid/empty. */
export function parseTurnSseBlock(block: string): ClientTurnEvent | null {
  let eventName = '';
  const dataLines: string[] = [];
  for (const rawLine of block.split(/\r?\n/)) {
    if (rawLine.startsWith('event:')) {
      eventName = rawLine.slice(6).trim();
    } else if (rawLine.startsWith('data:')) {
      dataLines.push(rawLine.slice(5).trimStart());
    }
  }
  if (!eventName || !dataLines.length) return null;
  try {
    const data = JSON.parse(dataLines.join('\n'));
    if (eventName === 'heard' || eventName === 'meta' || eventName === 'say' || eventName === 'done' || eventName === 'error') {
      return { event: eventName, data } as ClientTurnEvent;
    }
    return null;
  } catch {
    return null;
  }
}

/** Advance ClientTurnState after a completed turn. */
export function advanceTurnState(
  prev: ClientTurnState,
  turn: { heard: string; said: string; stage?: Exclude<TurnStage, 'start'>; exampleId?: string | null },
): ClientTurnState {
  const stage = turn.stage ?? (prev.stage === 'start' ? 'chat' : prev.stage);
  const reexplainCount =
    stage === 're_explain'
      ? prev.reexplainCount + 1
      : stage === 'explain' || stage === 'praise'
        ? 0
        : prev.reexplainCount;

  const usedExamples =
    turn.exampleId && !prev.usedExamples.includes(turn.exampleId)
      ? [...prev.usedExamples, turn.exampleId].slice(-20)
      : prev.usedExamples;

  const heard = turn.heard.trim().slice(0, 300);
  const said = turn.said.trim().slice(0, 400);
  const history =
    heard || said
      ? [...prev.history, { heard, said }].slice(-4)
      : prev.history;

  return {
    stage,
    topic: prev.topic,
    reexplainCount,
    usedExamples,
    history,
  };
}

/** Stream SSE events from a fetch Response body. */
export async function readSseStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (ev: ClientTurnEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    while (true) {
      if (signal?.aborted) break;
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const parts = buf.split(/\r?\n\r?\n/);
      buf = parts.pop() ?? '';
      for (const part of parts) {
        const ev = parseTurnSseBlock(part);
        if (ev) onEvent(ev);
      }
    }
    if (buf.trim()) {
      const ev = parseTurnSseBlock(buf);
      if (ev) onEvent(ev);
    }
  } finally {
    reader.releaseLock();
  }
}
