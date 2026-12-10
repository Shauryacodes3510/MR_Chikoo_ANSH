// Generic Gemini image jobs: node scripts/gen-jobs.mjs <jobs.json> <outDir> [--only a,b]
import fs from 'node:fs'; import path from 'node:path';
import { GoogleGenAI } from '@google/genai'; import { p } from './lib.mjs';
const [jobsFile, outDir] = process.argv.slice(2);
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const only = onlyArg ? onlyArg.slice(7).split(',') : null;
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
const cfg = JSON.parse(fs.readFileSync(p('src', 'scenes.json'), 'utf8').replace(/^﻿/, ''));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const img = (f) => ({ inlineData: { mimeType: f.endsWith('.jpg') ? 'image/jpeg' : f.endsWith('.webp') ? 'image/webp' : 'image/png', data: fs.readFileSync(f).toString('base64') } });
const painted = [p('assets/scenes/_ref_frame2.png'), p('assets/scenes/_ref_auth_mascot.png'), p('assets/scenes/lost_closeup.jpg'), p('assets/scenes/storm_bus.jpg')];
const STYLE = 'Polished kids\' animated-film illustration, soft painterly shading, vibrant colours, cinematic lighting and composition, depth of field. Vertical 9:16 frame, the painted scene fills the entire frame edge to edge. Absolutely no text, letters, numbers, logos or watermarks.';
fs.mkdirSync(outDir, { recursive: true });
const exists = (n) => fs.readdirSync(outDir).some((f) => f.startsWith(n + '.'));
async function run(name, j) {
  let parts;
  if (j.base) {
    const base = path.isAbsolute(j.base) ? j.base : (fs.existsSync(path.join(outDir, j.base)) ? path.join(outDir, j.base) : p(j.base));
    if (!fs.existsSync(base)) return console.log('skip (no base yet)', name);
    parts = [img(base), { text: `Edit this image. ${j.prompt} Keep everything else exactly identical: same framing, same camera, same background, same character size and position, same colours and art style. No text.` }];
  } else {
    parts = [...painted.map(img), { text: `${cfg.character}\n\nScene: ${j.prompt}\n\n${STYLE}` }];
  }
  for (const model of ['gemini-3-pro-image', 'gemini-3.1-flash-image']) for (let a = 0; a < 2; a++) {
    try {
      const res = await ai.models.generateContent({ model, contents: [{ role: 'user', parts }],
        config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: j.ar || '9:16' } } });
      const im = res.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData;
      if (!im) throw new Error('no image ' + res.candidates?.[0]?.finishReason);
      fs.writeFileSync(path.join(outDir, `${name}.${im.mimeType?.includes('jpeg') ? 'jpg' : 'png'}`), Buffer.from(im.data, 'base64'));
      return console.log('ok', name, model);
    } catch (e) { console.log('  retry', name, model, e.message?.slice(0, 120)); }
  }
  console.log('FAILED', name);
}
const todo = Object.entries(jobs).filter(([n, j]) => (!only || only.includes(n)) && !exists(n));
const t0 = Date.now();
for (let i = 0; i < todo.length; i += 4) {
  if (Date.now() - t0 > 120000) { console.log('time budget hit, rerun to continue'); break; }
  await Promise.all(todo.slice(i, i + 4).map(([n, j]) => run(n, j)));
}
console.log('remaining', Object.keys(jobs).filter((n) => !exists(n)).length);
