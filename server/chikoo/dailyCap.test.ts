import { describe, it, expect } from 'vitest';
import { InMemoryDailySeconds, turnSeconds } from './dailyCap';

describe('daily talk time (10 min/day)', () => {
  it('counts down and stops at zero', () => {
    const t = new InMemoryDailySeconds(() => Date.UTC(2026, 11, 16, 6));
    expect(t.left('a', 600)).toBe(600);
    t.add('a', 590);
    expect(t.left('a', 600)).toBe(10);
    t.add('a', 30);
    expect(t.left('a', 600)).toBe(0);
    expect(t.left('b', 600)).toBe(600);
  });
  it('resets at IST midnight', () => {
    let now = Date.UTC(2026, 11, 16, 18, 0); // 23:30 IST
    const t = new InMemoryDailySeconds(() => now);
    t.add('a', 600);
    expect(t.left('a', 600)).toBe(0);
    now = Date.UTC(2026, 11, 16, 18, 31); // 00:01 IST next day
    expect(t.left('a', 600)).toBe(600);
  });
  it('charges student speech + Chikoo audio; typed text by reading time (min 2s)', () => {
    expect(turnSeconds({ studentAudioSec: 4, chikooAudioSec: 10 })).toBe(14);
    expect(turnSeconds({ typedText: 'AI kya hai', chikooAudioSec: 0 })).toBe(2);
    expect(turnSeconds({ typedText: 'one two three four five six seven eight nine ten', chikooAudioSec: 5 })).toBe(9);
  });
});
