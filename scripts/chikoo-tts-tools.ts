/**
 * Chikoo Talk — P3 tools. Needs a PAID-tier key in env GEMINI_API_KEY. Never prints the key.
 *
 *   npx tsx scripts/chikoo-tts-tools.ts fillers [--model <id>] [--voice <name>]
 *       -> public/audio/chikoo/filler-N.wav + manifest.json   (edit FILLERS below first)
 *   npx tsx scripts/chikoo-tts-tools.ts ab [--models a,b] [--voices Puck,Kore,...]
 *       -> scripts/out/chikoo-tts-ab/<model>__<voice>__<n>.wav  + timing table. Listen, then decide.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeGeminiTts } from '../server/chikoo/ttsClient';
import { styledText } from '../server/chikoo/tts';
import { pcmToWav, wavDurationMs } from '../server/chikoo/wav';
import type { Emotion } from '../server/chikoo/turnState';

const DEFAULT_PRIMARY = 'gemini-3.8-flash-lite-tts';
const DEFAULT_FALLBACK = 'gemini-3.8-flash-tts';
const DEFAULT_VOICE = 'Puck';

// 4-6 short "thinking" clips. Edit freely, then re-run `fillers`.
const FILLERS: { text: string; emotion: Emotion }[] = [
  { text: 'Hmm... ruk ruk.', emotion: 'neutral' },
  { text: 'Ek second, sochne de.', emotion: 'neutral' },
  { text: 'Accha accha... interesting.', emotion: 'wink' },
  { text: 'Arey wah, mast sawaal.', emotion: 'sarcastic' },
  { text: 'Haan haan, bata raha hoon.', emotion: 'neutral' },
];

// Hinglish stress-test lines for the A/B (English terms, numbers, questions, a long one).
const AB_LINES: { text: string; emotion: Emotion }[] = [
  { text: 'Arey bhai, AI robot nahi hota, wo bas ek smart software hai.', emotion: 'sarcastic' },
  { text: 'Netflix tumhari pasand dekh ke next show suggest karta hai, wahi to hai machine learning.', emotion: 'neutral' },
  { text: 'Calculator AI hai ya nahi? Soch ke bata.', emotion: 'wink' },
  { text: 'Kya baat hai, ek dum sahi jawab! Ab mujhe roast karne ka mann kar raha hai.', emotion: 'shock' },
  { text: 'Google Maps traffic dekh ke raasta badalta hai, matlab data se seekhta hai aur khud decision leta hai, bina har step likhe.', emotion: 'neutral' },
  { text: 'Phone ka face unlock 2 second mein tumhara chehra pehchan leta hai.', emotion: 'neutral' },
];

function arg(name: string, def: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
}

async function main() {
  const mode = process.argv[2];
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY env var set karo (PowerShell: $env:GEMINI_API_KEY="...")');
  const tts = makeGeminiTts({ apiKey });

  if (mode === 'fillers') {
    const model = arg('model', DEFAULT_PRIMARY);
    const voice = arg('voice', DEFAULT_VOICE);
    const dir = join('public', 'audio', 'chikoo');
    mkdirSync(dir, { recursive: true });
    const clips: { file: string; text: string; emotion: Emotion; durationMs: number }[] = [];
    for (let i = 0; i < FILLERS.length; i++) {
      const f = FILLERS[i];
      const a = await tts({ model, voice, text: styledText(f.text, f.emotion) });
      const wav = a.container === 'wav' ? a.data : pcmToWav(a.data, a.sampleRate);
      const file = `filler-${i + 1}.wav`;
      writeFileSync(join(dir, file), wav);
      clips.push({ file, text: f.text, emotion: f.emotion, durationMs: wavDurationMs(wav) });
      console.log(`ok ${file}  ${wavDurationMs(wav)}ms  "${f.text}"`);
    }
    writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ model, voice, clips }, null, 2));
    console.log(`\n${clips.length} clips -> ${dir} (manifest.json bhi bana). Sun ke check karo, phir commit.`);
    return;
  }

  if (mode === 'ab') {
    const models = arg('models', `${DEFAULT_PRIMARY},${DEFAULT_FALLBACK}`).split(',').map((s) => s.trim()).filter(Boolean);
    const voices = arg('voices', DEFAULT_VOICE).split(',').map((s) => s.trim()).filter(Boolean);
    const dir = join('scripts', 'out', 'chikoo-tts-ab');
    mkdirSync(dir, { recursive: true });
    console.log('model | voice | line | latency ms | audio ms | status');
    for (const model of models) {
      for (const voice of voices) {
        for (let i = 0; i < AB_LINES.length; i++) {
          const l = AB_LINES[i];
          const t0 = Date.now();
          try {
            const a = await tts({ model, voice, text: styledText(l.text, l.emotion) });
            const wav = a.container === 'wav' ? a.data : pcmToWav(a.data, a.sampleRate);
            writeFileSync(join(dir, `${model}__${voice}__${i + 1}.wav`), wav);
            console.log(`${model} | ${voice} | ${i + 1} | ${Date.now() - t0} | ${wavDurationMs(wav)} | ok`);
          } catch (e: any) {
            console.log(`${model} | ${voice} | ${i + 1} | ${Date.now() - t0} | - | FAIL ${e?.status ?? e?.message}`);
          }
        }
      }
    }
    console.log(`\nFiles: ${dir}  (scripts/out/ ko .gitignore mein daal dena)`);
    console.log('Sunte waqt dekho: Hinglish accent, English words (Netflix/AI), style prefix bola to nahi ("Say in a..."), emotion fark.');
    return;
  }

  console.log('Usage: tsx scripts/chikoo-tts-tools.ts <fillers|ab> [--model X] [--voice Y] [--models a,b] [--voices A,B]');
  process.exitCode = 1;
}

main().catch((e) => {
  console.error('FAILED:', e?.status ? `http ${e.status}` : e?.message ?? e);
  process.exit(1);
});
