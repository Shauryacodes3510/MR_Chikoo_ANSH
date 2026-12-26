import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXAMS } from '../lib/exams';
import { GOAL_TYPES } from '../plannerTypes';
import { artKey } from './goalArt';

describe('goal illustrations', () => {
  it('has a file for every dream and exam', () => {
    for (const key of [...GOAL_TYPES, 'custom', ...EXAMS.map((e) => e.id)]) expect(existsSync(`public/planner_art/${key}.webp`), key).toBe(true);
  });
  it('uses the exam in the title', () => {
    expect(artKey('studies', 'Crack JEE')).toBe('jee');
    expect(artKey('studies', 'Finally understand maths')).toBe('studies');
    for (const e of EXAMS) for (const title of e.titles) expect(artKey('studies', title), title).toBe(e.id);
  });
});
