import { describe, expect, it } from 'vitest';
import { pieces, REPLIES } from '../engine/api';
import { bubbleOf, chatReducer, checkLayout, goalsOf, newChatState, replayFault, RIGHT, type Chat, type ChatAction } from './logic';

const run = (c: Chat, ...a: ChatAction[]) => a.reduce(chatReducer, c);
const finish = (c: Chat) => { let x = c; for (let i = 0; i < 99 && x.pending; i++) x = run(x, { type: 'piece', turn: x.pending.turn }); return x; };
const send = (text: string, slow = false): ChatAction => ({ type: 'send', text, slow });

describe('one request at a time', () => {
  it('a double tap gives one request and one answer', () => {
    const c = finish(run(newChatState(), send('Explain gravity'), send('Explain gravity')));
    expect(c.requests).toBe(1);
    expect(c.msgs.map(m => m.text)).toEqual(['Explain gravity', REPLIES.gravity]);
  });
  it('a double Regenerate gives one new answer and keeps the question', () => {
    const c = finish(run(finish(run(newChatState(), send('Explain cricket'))), { type: 'regenerate' }, { type: 'regenerate' }));
    expect(c.requests).toBe(2);
    expect(c.msgs.map(m => m.from)).toEqual(['me', 'chikoo']);
  });
  it('ignores empty and unsupported text, and never keeps typed wording', () => {
    const c = newChatState();
    expect(run(c, send('   '), send('my phone number is 12345'))).toBe(c);
    expect(run(c, send('  EXPLAIN gravity?? ')).msgs[0].text).toBe('Explain gravity');
  });
});

describe('streaming', () => {
  it('both modes end with the same text', () => {
    const a = run(newChatState(), send('Explain gravity'), { type: 'piece', turn: 1, all: true });
    expect(a.msgs).toEqual(finish(run(newChatState(), send('Explain gravity'))).msgs);
  });
  it('slow motion waits halfway', () => {
    let c = run(newChatState(), send('Explain gravity', true));
    for (let i = 0; i < 50; i++) c = run(c, { type: 'piece', turn: 1 });
    expect(c.pending).toMatchObject({ paused: true, shown: Math.floor(pieces(REPLIES.gravity).length / 2) });
  });
  it('New Chat halfway cancels every old piece, also when a new turn has started', () => {
    const half = run(newChatState(), send('Explain gravity'), { type: 'piece', turn: 1 }, { type: 'piece', turn: 1 });
    const fresh = run(half, { type: 'newChat' });
    expect(fresh).toMatchObject({ msgs: [], pending: null, cancelled: pieces(REPLIES.gravity).length - 2 });
    expect(run(fresh, { type: 'piece', turn: 1 })).toBe(fresh);
    const next = run(fresh, send('Explain cricket'));
    expect(run(next, { type: 'piece', turn: 1, all: true })).toBe(next);
    expect(finish(next).msgs.map(m => m.text)).toEqual(['Explain cricket', REPLIES.cricket]);
  });
});

describe('wiring', () => {
  it('each text lands in its own bubble', () => {
    expect([bubbleOf(RIGHT, 'submitted'), bubbleOf(RIGHT, 'reply'), bubbleOf({}, 'reply')]).toEqual(['me', 'chikoo', null]);
  });
  it('only binding the answer repairs the fault', () => {
    expect(replayFault('none')).toMatchObject({ landsIn: null, response: { status: 200 } });
    expect(replayFault('bind')).toMatchObject({ landsIn: 'chikoo', response: { status: 200 } });
    expect(replayFault('key')).toMatchObject({ landsIn: null, response: { status: 401 } });
    expect(replayFault('input')).toMatchObject({ landsIn: null, response: { status: 400 } });
  });
});

it('chat area accepts Send on either side of the input', () => {
  expect(checkLayout({ top: 'list', left: 'send', right: 'input' }).ok).toBe(true);
  expect(checkLayout({ top: 'input', left: 'list', right: 'send' })).toEqual({ ok: false, kept: { right: 'send' } });
});
it('needs two answered turns and then a finished retry', () => {
  let c = finish(run(newChatState(), send('Explain gravity')));
  c = finish(run(c, { type: 'regenerate' }));
  c = finish(run(c, send('Explain cricket')));
  // The early retry was for gravity, not for the last question.
  expect(goalsOf(c)).toEqual({ gravity: true, cricket: true, regenerated: false });
  const again = run(c, { type: 'regenerate' });
  expect(goalsOf(again).regenerated).toBe(false);
  expect(goalsOf(finish(again))).toEqual({ gravity: true, cricket: true, regenerated: true });
});
