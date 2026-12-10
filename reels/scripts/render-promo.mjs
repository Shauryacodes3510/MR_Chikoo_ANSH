// Renders the official promo to build/chikoo-promo.mp4 (or review stills with --stills).
// Usage: node scripts/render-promo.mjs [--stills]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { p } from './lib.mjs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = fs.existsSync(CHROME) ? ['--browser-executable', CHROME] : [];
const CLI = p('node_modules', '@remotion', 'cli', 'remotion-cli.js');
const run = (args) => execFileSync(process.execPath, [CLI, ...args, ...browser], { cwd: p(), stdio: 'inherit' });
const ENTRY = 'src/promo/index.ts';

if (!fs.existsSync(p('audio', 'promo', 'music.wav'))) execFileSync(process.execPath, [p('scripts', 'promo-music.mjs')], { stdio: 'inherit' });
fs.mkdirSync(p('build', 'promo'), { recursive: true });

if (process.argv.includes('--stills')) {
  for (const f of [40, 152, 235, 280, 380, 500, 640, 760, 900, 1040]) {
    run(['still', ENTRY, 'chikoo-promo', `build/promo/f${f}.png`, `--frame=${f}`, '--scale=0.4']);
  }
} else {
  run(['render', ENTRY, 'chikoo-promo', 'build/chikoo-promo.mp4', '--codec=h264', '--crf=18', '--audio-codec=aac']);
}
