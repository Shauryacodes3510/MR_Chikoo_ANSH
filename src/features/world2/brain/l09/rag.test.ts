import { describe, expect, it } from 'vitest';
import { ALL_CHUNKS } from '../engine/library';
import { editNote, STARTER_DIARY, UNKNOWN_DIARY, type DiaryNote } from '../engine/diary';
import { askMyDiary, BROKEN, BUS_ASK, cricketOf, DAY_ASK, diaryTests, fits, freePlaces, isPacked, repairProblems, repairText, schoolTests, WHERE_ASK } from './rag';

const move = (n: DiaryNote[], place: string | null) => editNote(n, 'note-cricket', { place });

describe('prompt', () => {
  it('rejects notes the search did not bring back', () => {
    expect(fits('T', BUS_ASK, ALL_CHUNKS)).toBe(true);
    for (const c of ['L', 'E', 'G'] as const) expect(fits(c, BUS_ASK, ALL_CHUNKS)).toBe(false);
    expect(isPacked(['question', 'rule'], BUS_ASK, ALL_CHUNKS)).toBe(false);
    expect(isPacked(['question', 'rule', 'T'], BUS_ASK, ALL_CHUNKS)).toBe(true);
  });
});

describe('repair', () => {
  it('checks time, gate and source one by one', () => {
    expect(repairProblems(BROKEN, ALL_CHUNKS)).toEqual(['time', 'gate', 'source']);
    expect(repairProblems({ time: '8:00 am', gate: true, source: 'picnic' }, ALL_CHUNKS)).toEqual(['gate']);
    const fixed = { time: '8:00 am', gate: false, source: 'picnic' } as const;
    expect(repairProblems(fixed, ALL_CHUNKS)).toEqual([]);
    expect(repairText(fixed)).toBe('The bus leaves at 8:00 am.');
  });
});

describe('school tests', () => {
  it('pass on the full shelf and fail when a paper is removed', () => {
    expect(schoolTests(ALL_CHUNKS).map(t => t.ok)).toEqual([true, true, true]);
    const gone = schoolTests(['T', 'L', 'G'])[0];
    expect(gone).toMatchObject({ ok: false, source: null, chunk: null, answer: 'I don’t know from these notes.' });
  });
});

describe('My Diary', () => {
  it('changed twice then removed: never an old venue', () => {
    let n = move(STARTER_DIARY, 'Red Ground');
    expect(askMyDiary(n, 'Where do I play cricket?')).toMatchObject({ value: 'Red Ground', citation: { rev: 2 } });
    n = move(n, 'Blue Ground');
    expect(askMyDiary(n, WHERE_ASK).answer).toContain('Blue Ground');
    expect(cricketOf(n)!.rev).toBe(3);
    n = move(n, null);
    const a = askMyDiary(n, WHERE_ASK);
    expect(a).toMatchObject({ answer: UNKNOWN_DIARY, citation: null, value: null });
    expect(JSON.stringify(a)).not.toMatch(/Ground/);
    expect(askMyDiary(n, DAY_ASK).value).toBe('Friday');
    expect(diaryTests(n)[0].ok).toBe(false);
    const back = freePlaces(n, 'Blue Ground');
    expect(back).toEqual(['Red Ground']);
    expect(diaryTests(move(n, back[0])).every(t => t.ok)).toBe(true);
  });
  it('offers only places no other note uses', () => expect(freePlaces(STARTER_DIARY)).toEqual(['Red Ground']));
});
