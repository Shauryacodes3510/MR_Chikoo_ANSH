// Turns the Christmas and New Year look on or off, in the app and on the website together.
//   npm run holiday:on   |   npm run holiday:off
import { readFileSync, writeFileSync } from 'node:fs';

const state = process.argv[2];
if (state !== 'on' && state !== 'off') {
  console.error('Use: node scripts/holiday.mjs on|off');
  process.exit(1);
}
const line = /(HOLIDAY_THEME: boolean = )(true|false)/;
const files = ['src/lib/holiday.ts', 'web/src/lib/holiday.ts'].map((f) => new URL(`../${f}`, import.meta.url));
const texts = files.map((f) => readFileSync(f, 'utf8'));
if (!texts.every((x) => line.test(x))) throw new Error('HOLIDAY_THEME was not found in both files. Nothing was changed.');
files.forEach((f, i) => writeFileSync(f, texts[i].replace(line, `$1${state === 'on'}`)));
console.log(`Holiday look is ${state} in the app and on the website. Build and deploy both to show it.`);
