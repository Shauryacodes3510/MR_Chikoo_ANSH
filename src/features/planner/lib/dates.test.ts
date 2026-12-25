import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, istToday, mondayOf, monthStart, weekday } from './dates';

describe('planner dates (IST)', () => {
  it('changes day exactly at Indian midnight (18:30 UTC)', () => {
    expect(istToday(Date.parse('2026-12-31T18:29:59.999Z'))).toBe('2026-12-31');
    expect(istToday(Date.parse('2026-12-31T18:30:00.000Z'))).toBe('2027-01-01');
  });
  it('adds days over months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(daysBetween('2026-12-27', '2027-01-03')).toBe(7);
    expect(daysBetween('2027-01-03', '2026-12-27')).toBe(-7);
  });
  it('uses ISO weekdays: Monday 1, Sunday 7', () => {
    expect(weekday('2026-12-28')).toBe(1);
    expect(weekday('2027-01-03')).toBe(7);
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
    expect(mondayOf('2026-12-28')).toBe('2026-12-28');
    expect(monthStart('2027-01-31')).toBe('2027-01-01');
  });
});
