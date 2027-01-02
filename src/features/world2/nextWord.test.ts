import { describe, expect, it } from 'vitest';
import { askedEnough, cutWord, drawWord, likeliest } from './nextWord';
import u2l1 from './lessons/u2l1.json';

const fruit = [{ word: 'mango', chance: 50 }, { word: 'banana', chance: 30 }, { word: 'apple', chance: 20 }];

describe('next word', () => {
  it('draws by chance', () => {
    expect([0, 0.49, 0.5, 0.79, 0.8, 0.999].map(x => drawWord(fruit, () => x).word)).toEqual(['mango', 'mango', 'banana', 'banana', 'apple', 'apple']);
    expect(likeliest(fruit).word).toBe('mango');
  });
  it('always lets the kid finish asking', () => {
    expect(askedEnough(['a', 'b'])).toBe(false);
    expect(askedEnough(['a', 'a', 'a'])).toBe(false);
    expect(askedEnough(['a', 'a', 'b'])).toBe(true);
    expect(askedEnough(Array(6).fill('a'))).toBe(true);
  });
  it('cuts any word without losing a letter', () => {
    for (const w of ['watermelon', 'Chikoo', 'unbelievable', 'hi', 'Shreyansh', 'क्रिकेट', 'playing', 'abcde']) expect(cutWord(w).join('')).toBe(w);
    expect(cutWord('')).toEqual([]);
    expect(cutWord('watermelon')).toEqual(['water', 'melon']);
    expect(cutWord('unbelievable')).toEqual(['un', 'believ', 'able']);
    expect(cutWord('playing')).toEqual(['play', 'ing']);
  });
});

describe('lesson 2.1 data', () => {
  it('has 12 screens with their own ids, and chances that add up to 100', () => {
    expect(new Set(u2l1.challenges.map(c => c.id)).size).toBe(12);
    for (const c of u2l1.challenges as any[]) for (const r of c.nextWord?.rounds ?? []) expect(r.words.reduce((a: number, w: any) => a + w.chance, 0)).toBe(100);
  });
  it('keeps every question short', () => {
    for (const c of u2l1.challenges) expect(c.question.split(' ').length).toBeLessThanOrEqual(18);
  });
});
