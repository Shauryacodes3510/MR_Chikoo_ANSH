// Turns frames of the official Chikoo animation into clean, high-res mascot cutouts.
// Gemini only redraws the SAME frame on a flat green screen (no props, no background);
// ffmpeg then keys the green out. Usage: node scripts/poses.mjs [pose] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { p, ffmpeg } from './lib.mjs';

const MODELS = ['gemini-3-pro-image', 'gemini-3.1-flash-image'];
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const frames = p('assets', 'promo', 'frames');
const out = p('assets', 'promo', 'poses');
fs.mkdirSync(out, { recursive: true });

const img = (f) => ({ inlineData: { mimeType: 'image/png', data: fs.readFileSync(f).toString('base64') } });
const detail = img(path.join(frames, '_detail.png'));

const PROMPT = `Image 1 is a frame from the official animation of our mascot CHIKOO. Image 2 is a close-up of the same character for fine detail only.
Redraw image 1's character EXACTLY: same pose, same facial expression, same camera angle, same proportions, same colours (royal-blue fur, cream muzzle and belly, red hoodie with dark drawstrings, black headphones with glowing cyan ear cups showing a small blue otter logo, brown backpack, thick blue tail). Do not redesign, restyle, simplify or "improve" him; it must look like the same frame, just crisp and high resolution.
Remove EVERYTHING that is not the character: no books, gears, globes, phones, question marks, sparkles, swirls, shadows, ground or background.
Place him whole (head to feet and tail, nothing cropped) centred on a perfectly flat, uniform pure chroma-green background (#00FF00) with no gradient, no floor shadow and no green tint on the character. No text.`;

async function draw(name) {
  const dst = path.join(out, `${name}.png`);
  if (!force && fs.existsSync(dst)) return;
  let lastErr;
  for (const model of MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [img(path.join(frames, `${name}.png`)), detail, { text: PROMPT }] }],
        config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '3:4' } },
      });
      const part = res.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData;
      if (!part) throw new Error(`no image (${res.candidates?.[0]?.finishReason})`);
      const raw = path.join(out, `${name}.green.png`);
      fs.writeFileSync(raw, Buffer.from(part.data, 'base64'));
      // Key the green, kill green spill on the fur edges, then trim to the character.
      ffmpeg(['-i', raw, '-vf',
        'format=rgba,chromakey=0x00FF00:0.16:0.06,despill=type=green:mix=0.6:expand=0.2,format=rgba',
        dst]);
      console.log(`pose ${name} (${model})`);
      return;
    } catch (e) {
      lastErr = e;
      console.warn(`  ${model} failed for ${name}: ${e.message?.slice(0, 160)}`);
    }
  }
  throw lastErr;
}

const names = fs.readdirSync(frames).filter((f) => !f.startsWith('_')).map((f) => f.replace('.png', ''))
  .filter((n) => !only || n === only);
for (let i = 0; i < names.length; i += 4) await Promise.all(names.slice(i, i + 4).map(draw));
