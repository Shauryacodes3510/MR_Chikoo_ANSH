import { describe, expect, it } from 'vitest';
import { applyPatch, emptyState } from '../engine/store';
import { ASK_NAME, ASK_SPORT, bagReply, buildContext, knowsAce, NICK_ASK, NICK_LINE, nickReply, picnicReply, retrieve, SPORT_ASK, sportReply, toggleCard, type BagCard } from './memory';

const p = { language: 'english', tone: 'calm' } as const;

describe('backpack', () => {
  it('knows Ace only when the clue is sent', () => {
    expect(knowsAce(nickReply([NICK_LINE, NICK_ASK]))).toBe(true);
    expect(nickReply([NICK_ASK])).toBe(ASK_NAME);
  });
  it('can be overfilled, but not sent until a card is left out', () => {
    const full = (['nick', 'question', 'canteen'] as BagCard[]).reduce<BagCard[]>(toggleCard, []);
    expect(full).toHaveLength(3);
    expect(bagReply(full)).toBeNull();
    expect(bagReply(toggleCard(full, 'nick'))).toBe(ASK_NAME);
    expect(knowsAce(bagReply(toggleCard(full, 'canteen'))!)).toBe(true);
    expect(knowsAce(bagReply(toggleCard(full, 'question'))!)).toBe(false);
  });
});

describe('drawer', () => {
  const ask = (s: ReturnType<typeof emptyState>) => {
    const fact = retrieve(s.memory, 'sport');
    return { context: buildContext(SPORT_ASK, [fact]).join('\n'), reply: sportReply(p, fact) };
  };
  it('follows save, change and forget with nothing left behind', () => {
    let s = emptyState();
    expect(ask(s).reply).toBe(ASK_SPORT);
    s = applyPatch(s, { memory: { ...s.memory, sport: 'cricket' } });
    expect(ask(s).reply).toContain('six');
    s = applyPatch(s, { memory: { ...s.memory, sport: 'football' } });
    expect(ask(s).reply).toContain('football');
    expect(ask(s).context).not.toContain('cricket');
    s = applyPatch(s, { memory: { ...s.memory, sport: null } });
    expect(ask(s)).toEqual({ context: SPORT_ASK, reply: ASK_SPORT });
    expect(JSON.stringify(s)).not.toMatch(/football|cricket/);
  });
  it('a language fact is never used as a sport', () =>
    expect(sportReply(p, retrieve({ sport: null, language: 'hinglish' }, 'language'))).toBe(ASK_SPORT));
  it('admits the picnic time is missing in both languages', () => {
    for (const l of ['english', 'hinglish'] as const) expect(picnicReply(l)).not.toMatch(/\d/);
  });
});
