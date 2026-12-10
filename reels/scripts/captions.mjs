// Word-level caption timings with whisper.cpp, matched back onto the script text.
// Usage: node scripts/captions.mjs [reelId]
import fs from 'node:fs';
import { transcribe, toCaptions } from '@remotion/install-whisper-cpp';
import { p, loadReels, ffmpeg, writeJson } from './lib.mjs';
import { WHISPER_DIR, WHISPER_VERSION, WHISPER_MODEL } from './setup-whisper.mjs';

const only = process.argv[2];
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Gives each script word a start/end, using whisper's timings where the words line up. */
function align(scriptWords, heard, total) {
  const out = [];
  let h = 0;
  for (let i = 0; i < scriptWords.length; i++) {
    const want = norm(scriptWords[i]);
    let hit = -1;
    for (let k = h; k < Math.min(heard.length, h + 4); k++) {
      if (norm(heard[k].text) === want) { hit = k; break; }
    }
    if (hit >= 0) {
      out.push({ text: scriptWords[i], start: heard[hit].startMs, end: heard[hit].endMs, exact: true });
      h = hit + 1;
    } else out.push({ text: scriptWords[i], start: null, end: null, exact: false });
  }
  // Fill words whisper did not match by spreading them between their matched neighbours.
  for (let i = 0; i < out.length; i++) {
    if (out[i].start !== null) continue;
    let j = i;
    while (j < out.length && out[j].start === null) j++;
    const from = i === 0 ? heard[0]?.startMs ?? 0 : out[i - 1].end;
    const to = j < out.length ? out[j].start : heard.at(-1)?.endMs ?? total;
    const lens = out.slice(i, j).map((w) => w.text.length + 2);
    const sum = lens.reduce((a, b) => a + b, 0);
    let t = from;
    for (let k = i; k < j; k++) {
      const d = ((to - from) * lens[k - i]) / sum;
      out[k].start = t;
      out[k].end = t + d;
      t += d;
    }
    i = j - 1;
  }
  return out.map(({ text, start, end }) => ({ text, startMs: Math.round(start), endMs: Math.round(end) }));
}

for (const reel of loadReels(only)) {
  const timing = JSON.parse(fs.readFileSync(p('audio', reel.id, 'timing.json'), 'utf8'));
  const all = [];
  for (const [i, scene] of reel.scenes.entries()) {
    if (!timing[i].audio) { all.push([]); continue; }
    const src = p(timing[i].audio);
    const wav16 = src.replace(/\.wav$/, '.16k.wav');
    ffmpeg(['-i', src, '-ar', '16000', '-ac', '1', wav16]);
    const res = await transcribe({
      inputPath: wav16,
      whisperPath: WHISPER_DIR,
      whisperCppVersion: WHISPER_VERSION,
      model: WHISPER_MODEL,
      tokenLevelTimestamps: true,
      printOutput: false,
    });
    fs.unlinkSync(wav16);
    const { captions } = toCaptions({ whisperCppOutput: res });
    const heard = captions.filter((c) => norm(c.text));
    const words = scene.line.split(/\s+/).filter(Boolean);
    all.push(align(words, heard, timing[i].seconds * 1000));
    console.log(`captions ${reel.id}#${i}: heard "${heard.map((c) => c.text.trim()).join(' ')}"`);
  }
  writeJson(p('audio', reel.id, 'captions.json'), all);
}
