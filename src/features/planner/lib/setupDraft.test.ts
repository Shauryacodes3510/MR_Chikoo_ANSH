import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDraft, openPicks, readDraft, saveDraft, type SetupDraft } from './setupDraft';

const jee = { key: 'exam-jee', type: 'studies' as const, title: 'Crack JEE', answer: 0, minutes: 75 };
const fit = { key: 'fitness', type: 'fitness' as const, title: 'Get fit ', answer: null, minutes: null };
const draft: SetupDraft = { stage: 'level:0', picks: [jee, fit], days: [1, 2] };

beforeEach(() => {
  const kept = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
    removeItem: (k: string) => void kept.delete(k),
  });
});

describe('setup draft', () => {
  it('comes back for the same person only', () => {
    saveDraft('a', draft);
    expect(readDraft('a')).toEqual(draft);
    expect(readDraft('b')).toBeNull();
    clearDraft('a');
    expect(readDraft('a')).toBeNull();
  });
  it('is not kept without a person or without a dream', () => {
    saveDraft('', draft);
    expect(readDraft('')).toBeNull();
    saveDraft('a', draft);
    saveDraft('a', { ...draft, picks: [] });
    expect(readDraft('a')).toBeNull();
  });
  it('ignores broken data', () => {
    localStorage.setItem('chikoo_planner_setup_a', '{"stage":"level","picks":[null],"days":[]}');
    expect(readDraft('a')).toBeNull();
    localStorage.setItem('chikoo_planner_setup_a', 'oops');
    expect(readDraft('a')).toBeNull();
  });
  it('drops dreams that are goals now, and keeps to the free places', () => {
    expect(openPicks(draft, [{ type: 'fitness', title: 'Get fit' }], 2)).toEqual([jee]);
    expect(openPicks(draft, [], 1)).toEqual([jee]);
    expect(openPicks(null, [], 3)).toEqual([]);
  });
});
