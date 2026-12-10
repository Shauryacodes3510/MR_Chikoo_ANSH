// Generates Chikoo's voice for every scene with the same Gemini TTS voice the app uses (Puck).
// Usage: node scripts/voice.mjs [reelId] [--force]
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import { p, loadReels, ffmpeg, durationSec, loudnessPerFrame, writeJson } from './lib.mjs';

const VOICE = 'Puck'; // same as DEFAULT_TTS_VOICE in server.app.ts
const MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-3.8-flash-tts'];
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function tts(text) {
  let lastErr;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: [{ parts: [{ text }] }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
          },
        });
        const part = res.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!part?.data) throw new Error('no audio returned');
        return { buf: Buffer.from(part.data, 'base64'), mime: part.mimeType || '' };
      } catch (e) {
        lastErr = e;
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

for (const reel of loadReels(only)) {
  const dir = p('audio', reel.id);
  fs.mkdirSync(dir, { recursive: true });
  const timing = [];
  for (const [i, scene] of reel.scenes.entries()) {
    const wav = `${dir}/${i}.wav`;
    if (scene.line && (force || !fs.existsSync(wav))) {
      // Optional delivery direction, e.g. "Say it in a scared whisper:"
      const prompt = scene.direction ? `${scene.direction} ${scene.line}` : scene.line;
      const { buf, mime } = await tts(prompt);
      const rate = /rate=(\d+)/.exec(mime)?.[1] || '24000';
      const tmp = `${dir}/${i}.raw`;
      fs.writeFileSync(tmp, buf);
      if (/L16|pcm/i.test(mime)) ffmpeg(['-f', 's16le', '-ar', rate, '-ac', '1', '-i', tmp, wav]);
      else ffmpeg(['-i', tmp, wav]);
      fs.unlinkSync(tmp);
      console.log(`voice ${reel.id}#${i}: ${scene.line.slice(0, 50)}`);
    }
    timing.push(
      scene.line && fs.existsSync(wav)
        ? { audio: `audio/${reel.id}/${i}.wav`, seconds: durationSec(wav), loudness: loudnessPerFrame(wav) }
        : { audio: null, seconds: scene.seconds || 2, loudness: [] },
    );
  }
  writeJson(p('audio', reel.id, 'timing.json'), timing);
}
