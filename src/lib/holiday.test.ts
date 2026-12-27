import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HOLIDAY_THEME } from './holiday';

it('the app and the website agree on the holiday look', () => {
  const web = readFileSync(new URL('../../web/src/lib/holiday.ts', import.meta.url), 'utf8');
  expect(web).toContain(`HOLIDAY_THEME: boolean = ${HOLIDAY_THEME};`);
});
