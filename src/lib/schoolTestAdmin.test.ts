import { describe, expect, it } from 'vitest';
import { buildSchoolCsv, type SchoolStudentRow } from './schoolTestAdmin';

const row = (over: Partial<SchoolStudentRow> = {}): SchoolStudentRow => ({
  id: '1', name: 'Aarav', classLevel: 8, phone: '9876543210', correct: 9, total: 15,
  scorePercent: 60, certIssued: false, certCode: 'CHK-1', createdAt: '2026-12-01T21:34:46Z', ...over,
});

describe('buildSchoolCsv', () => {
  it('has BOM, header and one line per student', () => {
    const csv = buildSchoolCsv('DPS', [row(), row({ id: '2', name: 'Diya', certIssued: true })]);
    const lines = csv.replace('\uFEFF', '').split('\r\n');
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('Certificate issued');
    expect(lines[1]).toContain('DPS,Aarav,8,9876543210,9,15,60,No');
    expect(lines[2]).toContain(',Yes,');
  });

  it('quotes commas/quotes and neutralises spreadsheet formulas', () => {
    const csv = buildSchoolCsv('St. Mary\'s, "North"', [row({ name: '=HYPERLINK("x")' })]);
    expect(csv).toContain('"St. Mary\'s, ""North"""');
    expect(csv).toContain("\"'=HYPERLINK(\"\"x\"\")\"");
  });
});
