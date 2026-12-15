import { describe, expect, it } from 'vitest';
import { INITIAL_TURN_STATE, advanceTurnState, parseTurnSseBlock } from './chikooTurnClient';

describe('chikooTurnClient', () => {
  it('parses SSE blocks for heard, meta, say, done, error', () => {
    expect(parseTurnSseBlock('event: heard\ndata: {"text":"hi chikoo"}')).toEqual({
      event: 'heard',
      data: { text: 'hi chikoo' },
    });
    expect(parseTurnSseBlock('event: say\ndata: {"seq":0,"text":"Arre hello!","emotion":"wink"}')).toEqual({
      event: 'say',
      data: { seq: 0, text: 'Arre hello!', emotion: 'wink' },
    });
    expect(parseTurnSseBlock('event: unknown\ndata: {}')).toBeNull();
    expect(parseTurnSseBlock('event: say\ndata: {bad json')).toBeNull();
  });

  it('advances TurnState with capped history, reexplainCount, and usedExamples', () => {
    const s1 = advanceTurnState(INITIAL_TURN_STATE, {
      heard: 'AI kya hota hai?',
      said: 'Soch ek smart dost hai.',
      stage: 'explain',
      exampleId: 'ex-1',
    });
    expect(s1.stage).toBe('explain');
    expect(s1.reexplainCount).toBe(0);
    expect(s1.usedExamples).toEqual(['ex-1']);
    expect(s1.history).toEqual([{ heard: 'AI kya hota hai?', said: 'Soch ek smart dost hai.' }]);

    const s2 = advanceTurnState(s1, {
      heard: 'samajh nahi aaya',
      said: 'Koi baat nahi, phir dekhte hain.',
      stage: 're_explain',
      exampleId: 'ex-1',
    });
    expect(s2.reexplainCount).toBe(1);
    expect(s2.usedExamples).toEqual(['ex-1']);
    expect(s2.history.length).toBe(2);
  });
});
