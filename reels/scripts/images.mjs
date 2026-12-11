// Draws Chikoo scene images with Gemini, from the reference frames in src/scenes.json.
// Usage: node scripts/images.mjs [sceneName] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { p, ffmpeg } from './lib.mjs';

const MODELS = ['gemini-3-pro-image', 'gemini-3.1-flash-image'];
const cfg = JSON.parse(fs.readFileSync(p('src', 'scenes.json'), 'utf8'));
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const outDir = p('assets', 'scenes');
fs.mkdirSync(outDir, { recursive: true });

// Reference images go to the model as PNG.
const refs = cfg.references.map((rel) => {
  const src = p(rel);
  const png = path.join(outDir, `_ref_${path.basename(rel).replace(/\.\w+$/, '')}.png`);
  if (!fs.existsSync(png)) ffmpeg(['-i', src, png]);
  return { inlineData: { mimeType: 'image/png', data: fs.readFileSync(png).toString('base64') } };
});

async function draw(name, description) {
  const prompt = `${cfg.character}\n\nScene: ${description}\n\n${cfg.style}`;
  let lastErr;
  for (const model of MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [...refs, { text: prompt }] }],
        config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '9:16' } },
      });
      const img = res.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData;
      if (!img) throw new Error(`no image (${res.candidates?.[0]?.finishReason})`);
      const ext = img.mimeType?.includes('jpeg') ? 'jpg' : 'png';
      const tmp = path.join(outDir, `${name}.tmp.${ext}`);
      fs.writeFileSync(tmp, Buffer.from(img.data, 'base64'));
      ffmpeg(['-i', tmp, '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920', '-q:v', '2', path.join(outDir, `${name}.jpg`)]);
      fs.unlinkSync(tmp);
      console.log(`image ${name} (${model})`);
      return;
    } catch (e) {
      lastErr = e;
      console.warn(`  ${model} failed for ${name}: ${e.message?.slice(0, 160)}`);
    }
  }
  throw lastErr;
}

const todo = Object.entries(cfg.scenes).filter(
  ([n]) => (!only || n === only) && (force || !fs.existsSync(path.join(outDir, `${n}.jpg`))),
);
// A few at a time, to stay inside rate limits.
for (let i = 0; i < todo.length; i += 3) {
  await Promise.all(todo.slice(i, i + 3).map(([n, d]) => draw(n, d)));
}
