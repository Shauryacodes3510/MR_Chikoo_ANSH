import { beforeEach, describe, expect, it } from 'vitest';
import { getBrain, patchBrain, reloadBrain, resetBrainLesson } from '../engine/store';
import { countEndings, MAX_EXAMPLES, pizzaMission, predict, STARTER_EXAMPLES, train } from '../engine/predictor';
import { addEnding, biggest, checkPizza, drawTicket, removeAt, rivalsAdded, signature, sourceCards, topChances, trainStep } from './logic';
import lesson from './lesson';

const pizza = 'I love pizza', cricket = 'I love cricket';

describe('2.2 editing', () => {
  it('adds one clean word, refuses bad input and stops at 30', () => {
    expect(addEnding(STARTER_EXAMPLES, ' Mango! ')).toEqual({ examples: [...STARTER_EXAMPLES, 'I love mango'] });
    expect(addEnding(STARTER_EXAMPLES, '  ')).toHaveProperty('error');
    expect(addEnding(STARTER_EXAMPLES, 'two words')).toHaveProperty('error');
    expect(addEnding(Array(MAX_EXAMPLES).fill(pizza), 'cricket')).toHaveProperty('error');
    expect(removeAt([cricket, pizza, cricket], 1)).toEqual([cricket, cricket]);
  });
  it('names the biggest pile to thin out, leaving pizza alone', () => {
    expect(biggest({ pizza: 9, cricket: 3, dosa: 1 }, 'pizza')).toBe('cricket');
    expect(biggest({ pizza: 2 }, 'pizza')).toBeNull();
  });
});

describe('2.2 chances', () => {
  it('shows the biggest four, and always keeps pizza', () => {
    const c = { pizza: 5, a: 30, b: 25, d: 20, e: 20 };
    expect(Object.keys(topChances(c))).toEqual(['a', 'b', 'd', 'e']);
    expect(Object.keys(topChances(c, 'pizza'))).toEqual(['a', 'b', 'd', 'pizza']);
    expect(topChances({ cricket: 75, pizza: 25 }, 'pizza')).toEqual({ cricket: 75, pizza: 25 });
  });
});

describe('2.2 training and drawing', () => {
  const m = train(STARTER_EXAMPLES);
  it('adds one count per card and ends at 75% and 25%', () => {
    expect(trainStep(STARTER_EXAMPLES, 0)).toEqual({ counts: {}, total: 0, chances: {} });
    expect(trainStep(STARTER_EXAMPLES, 2).counts).toEqual({ cricket: 2 });
    expect(trainStep(STARTER_EXAMPLES, 4)).toEqual({ counts: { cricket: 3, pizza: 1 }, total: 4, chances: { cricket: 75, pizza: 25 } });
  });
  it('forced common and rare draws trace back to a real card', () => {
    expect(drawTicket(m, STARTER_EXAMPLES, () => 0)).toEqual({ word: 'cricket', source: 0 });
    expect(drawTicket(m, STARTER_EXAMPLES, () => 0.6)).toEqual({ word: 'cricket', source: 2 });
    expect(drawTicket(m, STARTER_EXAMPLES, () => 0.99)).toEqual({ word: 'pizza', source: 3 });
  });
  it('every ticket can be drawn once, also when the cards are mixed up', () => {
    const cards = [pizza, cricket, 'I love dosa', cricket, pizza, cricket];
    const got = cards.map((_, i) => drawTicket(train(cards), cards, () => (i + 0.5) / cards.length)!);
    expect(got.map(t => t.source).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    for (const t of got) expect(sourceCards(cards, t.word)).toContain(t.source);
  });
  it('draws leave the counts alone, and an edit blocks drawing', () => {
    drawTicket(m, STARTER_EXAMPLES, () => 0.99);
    expect(m.counts).toEqual({ cricket: 3, pizza: 1 });
    expect(drawTicket(m, [...STARTER_EXAMPLES, pizza])).toBeNull();
    expect(drawTicket(null, STARTER_EXAMPLES)).toBeNull();
  });
});

describe('2.2 Pizza Takeover', () => {
  const start = pizzaMission(STARTER_EXAMPLES);
  const plus = (n: number) => [...start, ...Array(n).fill(pizza)];
  it('needs a change, a retrain and a strict lead', () => {
    expect(checkPizza(start, start, train(start))).toBe('same');
    expect(checkPizza(start, plus(3), train(start))).toBe('stale');
    expect(checkPizza(start, plus(3), null)).toBe('stale');
    expect(checkPizza(start, plus(1), train(plus(1)))).toBe('behind');
    expect(checkPizza(start, plus(2), train(plus(2)))).toBe('tie');
    expect(checkPizza(start, plus(3), train(plus(3)))).toBe('win');
  });
  it('winning does not depend on the draw', () => {
    const now = plus(3), m = train(now);
    expect(drawTicket(m, now, () => 0)!.word).toBe('cricket');
    expect(drawTicket(m, now, () => 0.99)!.word).toBe('pizza');
    expect(checkPizza(start, now, m)).toBe('win');
  });
  it('removing rivals also works', () => {
    const now = [pizza, cricket, pizza];
    expect(checkPizza(start, now, train(now))).toBe('win');
  });
  it('a learner whose pizza already leads starts on a tied copy', () => {
    const own = [pizza, pizza, pizza, cricket];
    const copy = pizzaMission(own);
    expect(countEndings(copy)).toEqual({ pizza: 3, cricket: 3 });
    expect(rivalsAdded(own, copy)).toBe(2);
    expect(signature(own)).toBe(signature([pizza, pizza, pizza, cricket]));
  });
});

describe('2.2 saving', () => {
  const box = new Map<string, string>();
  beforeEach(() => {
    box.clear();
    (globalThis as any).localStorage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => { box.set(k, v); }, removeItem: (k: string) => { box.delete(k); } };
    resetBrainLesson(2);
  });
  it('comes back after a reload with the same counts and only knows its pattern', () => {
    const examples = [...STARTER_EXAMPLES, 'I love mango'];
    patchBrain({ predictor: { examples, trained: train(examples) } });
    reloadBrain();
    const p = getBrain().predictor!;
    expect(p.trained!.counts).toEqual({ cricket: 3, pizza: 1, mango: 1 });
    expect(predict(p.trained, 'I love …', () => 0)).toBe('cricket');
    expect(predict(p.trained, 'The capital of India is …')).toBeNull();
  });
  it('has 10 screens', () => expect(lesson.challenges).toHaveLength(10));
});
