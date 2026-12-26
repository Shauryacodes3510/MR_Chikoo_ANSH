import { describe, expect, it } from 'vitest';
import { dayLabel, initials, inr, istDay, msToIstMidnight, percent1, progress } from '../lib/format';
import { parsePeople, toCsv } from '../admin/csv';

it('formats rupees the Indian way, with paise only when needed', () => {
  expect([14650000, 30000000, 34700, 34750, 0].map(inr)).toEqual(['₹1,46,500', '₹3,00,000', '₹347', '₹347.50', '₹0']);
});
it('initials match the design', () => {
  expect(['Akshat', 'Neha S.', null, 'Priya', '  '].map(initials)).toEqual(['AK', 'NS', 'AN', 'PR', 'AN']);
});
it('uses the Indian calendar day whatever the phone is set to', () => {
  const beforeMidnight = Date.parse('2026-12-27T18:29:59Z');
  expect(istDay(beforeMidnight)).toBe('2026-12-27');
  expect(istDay(beforeMidnight + 1000)).toBe('2026-12-28');
  expect(msToIstMidnight(beforeMidnight)).toBe(1000);
  expect(dayLabel('2026-12-27T18:29:59Z', beforeMidnight + 1000)).toBe('Yesterday');
});
it('progress passes 100% in words but not in the ring', () => {
  expect(progress(250000, 200000)).toEqual({ ratio: 1, percent: 125, done: true });
  expect(progress(120000, 200000)).toEqual({ ratio: 0.6, percent: 60, done: false });
  expect(progress(100, null)).toEqual({ ratio: 0, percent: 0, done: false });
  expect(percent1(14650000, 30000000)).toBe('48.8%');
  expect(percent1(29999900, 30000000)).toBe('99.9%');
});
describe('csv', () => {
  it('reads people from pasted text', () => {
    expect(parsePeople('Name,Email,Phone\nNeha Sharma, neha@x.in, +91 98765 43210\n"Rao, Vikram"\tvik@x.in\n\nno email here')).toEqual([
      { name: 'Neha Sharma', email: 'neha@x.in', phone: '+91 98765 43210' }, { name: 'Rao, Vikram', email: 'vik@x.in', phone: '' }]);
  });
  it('never lets a donor name become a spreadsheet formula', () => {
    expect(toCsv([['=HYPERLINK("x")', 'a,b']])).toBe(`"'=HYPERLINK(""x"")","a,b"`);
  });
});
