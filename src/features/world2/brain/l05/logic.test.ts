import { describe, expect, it } from 'vitest';
import { briefText, greeting } from '../engine/persona';
import { ALL_RULES, assemble, changedLines, greetingParts, keepsFact, mixedReply, NO_STYLE, rival, showTimes, type Style } from './logic';

const ROLES = ['teacher', 'coach', 'buddy'] as const, LANGS = ['english', 'hinglish'] as const, TONES = ['calm', 'playful'] as const, RULES = ['hint', 'twoLines'] as const;
const ALL: Style[] = ROLES.flatMap(role => LANGS.flatMap(language => TONES.flatMap(tone => RULES.map(rule => ({ role, language, tone, rule })))));

describe('style', () => {
  it('hint mode hides 56 until Show answer, in every style', () => {
    for (const s of ALL.filter(x => x.rule === 'hint')) {
      const p = assemble(s);
      expect(showTimes(p, 8, 7, false)).toMatchObject({ waiting: true });
      expect(showTimes(p, 8, 7, false).lines.join()).not.toMatch(/56|fifty/i);
      expect(showTimes(p, 8, 7, true).lines.join()).toContain('56');
    }
  });
  it('two-line mode shows exactly two lines, with the same answer', () => {
    for (const s of ALL.filter(x => x.rule === 'twoLines')) {
      const r = showTimes(assemble(s), 8, 7, false);
      expect(r.lines).toHaveLength(2);
      expect(r.waiting).toBe(false);
      expect(r.lines.join()).toContain('56');
    }
  });
  it('costume changes the greeting; language and tone keep the fact', () => {
    expect(new Set(ROLES.map(role => greeting(assemble({ ...NO_STYLE, role })))).size).toBe(3);
    ALL.forEach(s => {
      const p = assemble(s), g = greetingParts(p);
      expect(keepsFact(p)).toBe(true);
      expect(`${g.hello} ${g.mood}`).toBe(greeting(p));
      expect(g.mood).not.toBe('');
    });
  });
  it('examples follow the rule, so the saved brief has no mixed message', () => {
    for (const s of ALL) {
      const p = assemble(s);
      expect(p.examples).toHaveLength(2);
      expect(p.examples[0].a.includes('42')).toBe(s.rule === 'twoLines');
      expect(briefText(p)).toHaveLength(6);
    }
  });
});

it('the second style differs by one line and changes the first words, not the maths', () => {
  for (const s of ALL) {
    const a = assemble(s), b = rival(a);
    expect(changedLines(a, b)).toEqual(['role']);
    expect(showTimes(a, 8, 7, true).lines).not.toEqual(showTimes(b, 8, 7, true).lines);
    expect(showTimes(b, 8, 7, true).lines.join()).toContain('56');
  }
});

it('only removing the reveal rule fixes the mixed message', () => {
  const without = (r: string) => mixedReply(ALL_RULES.filter(x => x !== r));
  expect(mixedReply(ALL_RULES)).toMatchObject({ blurted: true });
  expect(mixedReply(ALL_RULES).text).toContain('56');
  expect(without('short').blurted).toBe(true);
  expect(without('clue').blurted).toBe(true);
  expect(without('reveal').blurted).toBe(false);
  expect(without('reveal').text).not.toContain('56');
});
