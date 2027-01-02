import { describe, expect, it } from 'vitest';
import { cleanTyped, guessNext, isNewLine, trainTiny, winner } from './tinyGpt';
import u2l2 from './lessons/u2l2.json';

const lines = ['I love cricket with my friends', 'I eat pizza every day', 'I play chess with my family'];

describe('tiny GPT', () => {
  it('counts which word comes next', () => {
    const b = trainTiny(['I love chai', 'I love cricket', 'i Love Chai']);
    expect(guessNext(b, 'love')).toEqual([{ word: 'chai', count: 2 }, { word: 'cricket', count: 1 }]);
    expect(guessNext(b, 'mango')).toEqual([]);
    expect(guessNext(trainTiny([]), 'I')).toEqual([]);
  });
  it('is safe with odd words', () => {
    expect(guessNext(trainTiny(['I constructor toString']), 'constructor')).toEqual([{ word: 'toString', count: 1 }]);
    expect(guessNext(trainTiny(['I love chai']), 'toString')).toEqual([]);
  });
  it('knows a tie is not a win', () => {
    expect(winner([{ word: 'a', count: 2 }, { word: 'b', count: 2 }])).toBeNull();
    expect(winner([{ word: 'a', count: 2 }, { word: 'b', count: 1 }])).toBe('a');
    expect(winner([])).toBeNull();
  });
  it('can mix lines into a new one', () => {
    expect(guessNext(trainTiny(lines), 'my').map(g => g.word)).toEqual(['friends', 'family']);
    expect(isNewLine('I love cricket with my family'.split(' '), lines)).toBe(true);
    expect(isNewLine('I love cricket with my friends'.split(' '), lines)).toBe(false);
  });
  it('cleans what the kid types', () => {
    expect(cleanTyped('  piz<z>a!! ')).toBe('pizza ');
    expect(cleanTyped('क्रिकेट')).toBe('क्रिकेट');
  });
});

describe('lesson 2.2 data', () => {
  it('has 12 screens with their own ids and short questions', () => {
    expect(new Set(u2l2.challenges.map(c => c.id)).size).toBe(12);
    for (const c of u2l2.challenges) expect(c.question.split(' ').length).toBeLessThanOrEqual(18);
  });
  it('starts the balance game with pizza winning', () => {
    const g = (u2l2.challenges as any[]).find(c => c.tinyGpt?.mode === 'balance').tinyGpt;
    expect(winner(guessNext(trainTiny(g.lines), 'love'))).toBe('pizza');
  });
});
