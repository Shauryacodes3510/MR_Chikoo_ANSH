// Chikoo's voice for promo v2 (Gemini TTS, voice Puck — same as the app).
// Usage: node scripts/promo-voice.mjs [index] [--force]
import fs from 'node:fs';
import os from 'node:os';
import { GoogleGenAI } from '@google/genai';
import { p, ffmpeg, durationSec } from './lib.mjs';

const VOICE = 'Puck';
const MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-3.8-flash-tts'];
const LINES = JSON.parse(fs.readFileSync(p('audio','l1-story','lines.json'),'utf8')); const _OLD = [
  ['Say this like a curious, playful Indian kid asking the viewer a question, in Hinglish:', 'AI seekhna hai? Par shuru kahaan se karein?'],
  ['Say this teasingly, like a quiz-master challenging a friend, in Hinglish:', 'ChatGPT sochta kaise hai? Pata hai?'],
  ['Say this with huge excitement and swagger, like a hero arriving, in Hinglish:', 'Tension mat lo! Main hoon na — Mister Chikoo!'],
  ['Say this cheerfully and fast, in Hinglish:', 'Chhote-chhote lessons, bilkul game jaise!'],
  ['Say this energetically, like a game announcer, in Hinglish:', 'Quiz khelo, cookies aur XP kamao!'],
  ['Say this pumped up and competitive, in Hinglish:', 'Streak banao, leaderboard pe chha jao!'],
  ['Say this proudly and excited, in Hinglish:', 'Free AI test do, aur certificate paao!'],
  ['Say this with big warm excitement at a quick, lively pace, in Hinglish:', 'AI seekhne ka sabse mazedaar tareeka — Mister Chikoo!'],
  ['Say this as an urgent, super excited call to action, in Hinglish:', 'Abhi download karo, Google Play par!'],
];
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function tts(text) {
  let lastErr;
  for (const model of MODELS) for (let a = 0; a < 3; a++) {
    try {
      const res = await ai.models.generateContent({ model, contents: [{ parts: [{ text }] }],
        config: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } } });
      const part = res.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!part?.data) throw new Error('no audio');
      return { buf: Buffer.from(part.data, 'base64'), mime: part.mimeType || '' };
    } catch (e) { lastErr = e; console.error(model, e.message?.slice(0, 200)); await new Promise((r) => setTimeout(r, 2000 * (a + 1))); }
  }
  throw lastErr;
}
const dir = p('audio', 'l1-story');
fs.mkdirSync(dir, { recursive: true });
for (const [i, [dirn, line]] of LINES.entries()) {
  if (only !== undefined && String(i) !== only) continue;
  const wav = `${dir}/${i}.wav`;
  if (!force && fs.existsSync(wav)) continue;
  const { buf, mime } = await tts(`${dirn} ${line}`);
  const rate = /rate=(\d+)/.exec(mime)?.[1] || '24000';
  const tmp = `${os.tmpdir()}/chikoo-${i}.raw`; fs.writeFileSync(tmp, buf);
  if (/L16|pcm/i.test(mime)) ffmpeg(['-f', 's16le', '-ar', rate, '-ac', '1', '-i', tmp, wav]); else ffmpeg(['-i', tmp, wav]);
  fs.unlinkSync(tmp);
  console.log(i, durationSec(wav).toFixed(2), line);
}
