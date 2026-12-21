// Generic Gemini image job runner. Usage: node scripts/gen-art.mjs <jobs.json> [--only a,b] [--max N]
// jobs: { outDir, jobs: { name: { prompt, ar, refs:[paths], base?: path (edit this image), model? } } }
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { p } from './lib.mjs';
const cfgPath = process.argv[2];
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8').replace(/^﻿/, ''));
const onlyArg = process.argv.indexOf('--only'); const only = onlyArg > 0 ? process.argv[onlyArg + 1].split(',') : null;
const maxArg = process.argv.indexOf('--max'); const MAX = maxArg > 0 ? +process.argv[maxArg + 1] : 99;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const out = p(cfg.outDir); fs.mkdirSync(out, { recursive: true });
const mime = (f) => f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'image/jpeg';
const resolve = (f) => { if (fs.existsSync(p(f))) return f; for (const e of ['.png', '.jpg']) if (fs.existsSync(p(f + e))) return f + e; return null; };
const img = (f0) => { const f = resolve(f0); return { inlineData: { mimeType: mime(f), data: fs.readFileSync(p(f)).toString('base64') } }; };
const exists = (n) => fs.readdirSync(out).some((f) => f.startsWith(n + '.'));
async function draw(name, j) {
  const parts = [...(j.refs || []).map(img)];
  if (j.base) parts.push(img(j.base));
  parts.push({ text: j.prompt });
  const models = j.model ? [j.model] : ['gemini-3.1-flash-lite-image'];  // cheapest image model only (Ansh, 17 Dec 2026). Old: gemini-3.1-flash-image, gemini-3-pro-image
  for (const model of models) for (let a = 0; a < 2; a++) {
    try {
      const res = await ai.models.generateContent({ model, contents: [{ role: 'user', parts }],
        config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: j.ar || '9:16' } } });
      const im = res.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData;
      if (!im) throw new Error(`no image (${res.candidates?.[0]?.finishReason})`);
      fs.writeFileSync(path.join(out, `${name}.${im.mimeType?.includes('jpeg') ? 'jpg' : 'png'}`), Buffer.from(im.data, 'base64'));
      console.log(`ok ${name} ${model}`); return;
    } catch (e) { console.warn(`  ${model} ${name}: ${e.message?.slice(0, 140)}`); }
  }
  console.error(`FAILED ${name}`);
}
// a job whose base is another job's output waits for it
let todo = Object.entries(cfg.jobs).filter(([n]) => (!only || only.includes(n)) && !exists(n));
const ready = ([, j]) => !j.base || resolve(j.base);
todo = todo.filter(ready).slice(0, MAX);
const t0 = Date.now();
for (let i = 0; i < todo.length; i += 5) {
  if (Date.now() - t0 > 120000) break;
  await Promise.all(todo.slice(i, i + 5).map(([n, j]) => draw(n, j)));
}
const left = Object.keys(cfg.jobs).filter((n) => !exists(n));
console.log('LEFT', left.length, left.join(','));
