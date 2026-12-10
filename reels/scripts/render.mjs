// Renders every reel (or one) to build/<id>.mp4 with the locally installed Chrome.
// Usage: node scripts/render.mjs [reelId] [--stills]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { p, loadReels } from './lib.mjs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const stills = process.argv.includes('--stills');
const browser = fs.existsSync(CHROME) ? ['--browser-executable', CHROME] : [];
fs.mkdirSync(p('build'), { recursive: true });

// Remotion serves public/; link our asset folders into it (junctions need no admin rights on Windows).
fs.mkdirSync(p('public'), { recursive: true });
for (const d of ['audio', 'sfx', 'assets']) {
  if (!fs.existsSync(p('public', d))) fs.symlinkSync(p(d), p('public', d), 'junction');
}

// Call the CLI through node (no shell), so paths with spaces survive on Windows.
const CLI = p('node_modules', '@remotion', 'cli', 'remotion-cli.js');
const run = (args) => execFileSync(process.execPath, [CLI, ...args, ...browser], { cwd: p(), stdio: 'inherit' });

for (const reel of loadReels(only)) {
  if (stills) {
    for (const frame of [20, 120, 260, 420]) {
      run(['still', 'src/index.ts', reel.id, `build/${reel.id}-f${frame}.png`, `--frame=${frame}`, '--scale=0.5']);
    }
  } else {
    run(['render', 'src/index.ts', reel.id, `build/${reel.id}.mp4`, '--codec=h264', '--crf=18', '--audio-codec=aac']);
  }
}
