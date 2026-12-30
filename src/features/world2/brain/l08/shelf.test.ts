import { describe, expect, it } from 'vitest';
import { ALL_CHUNKS, CHUNKS } from '../engine/library';
import { cutIsRight, cutProblem, linkProblem, piecesOf, runSearch, shelve } from './shelf';

describe('cutting', () => {
  it('the paragraph break gives the two real chunks', () => {
    expect(piecesOf([1])).toEqual([CHUNKS.T.text, CHUNKS.L.text]);
    expect(cutIsRight([1])).toBe(true);
    expect(cutProblem(1)).toBeNull();
  });
  it('asks a question after a bad cut, and joining undoes it', () => {
    expect(cutProblem(0)).toBe('Is that when we arrive or leave?');
    expect(cutIsRight([0, 1])).toBe(false);
    expect(piecesOf([])).toEqual([`${CHUNKS.T.text} ${CHUNKS.L.text}`]);
  });
});

describe('storing', () => {
  it('needs the right page and numbers', () => {
    expect(linkProblem('L', 'science', 'L')).toBe('page');
    expect(linkProblem('L', 'picnic', 'G')).toBe('numbers');
    for (const c of ALL_CHUNKS) expect(linkProblem(c, CHUNKS[c].doc, c)).toBeNull();
  });
  it('keeps the page of every stored chunk', () =>
    expect(shelve([], ['E'], ['T'])).toEqual({ chunks: ['T', 'E'], docs: ['picnic', 'timetable'] }));
});

describe('searching', () => {
  it('finds each note by meaning with its supporting line', () => {
    expect(runSearch('Why do things fall down?', 'meaning', ALL_CHUNKS)).toMatchObject({ top: { id: 'G' }, line: 'Gravity pulls objects towards Earth.' });
    expect(runSearch('When is the science test?', 'meaning', ALL_CHUNKS)).toMatchObject({ top: { id: 'E' }, line: 'The science exam is on 15 March.' });
  });
  it('misses “midday meal” by exact words, finds it by meaning, and admits a removed note', () => {
    expect(runSearch('midday meal', 'exact', ALL_CHUNKS)!.hits).toEqual([]);
    expect(runSearch('midday meal', 'meaning', ALL_CHUNKS)!.top!.id).toBe('L');
    expect(runSearch('midday meal', 'meaning', ['T', 'E', 'G'])).toMatchObject({ top: null, line: null });
    expect(runSearch('midday meal', 'meaning', ALL_CHUNKS)!.top!.id).toBe('L');
  });
});
