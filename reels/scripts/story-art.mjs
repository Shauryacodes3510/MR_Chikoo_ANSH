// Layered art for the Lesson 1 story video (backgrounds + green-screen sprites).
// Usage: node scripts/story-art.mjs [name] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { p } from './lib.mjs';

const MODELS = ['gemini-3-pro-image', 'gemini-3.1-flash-image'];
const cfg = JSON.parse(fs.readFileSync(p('src', 'scenes.json'), 'utf8').replace(/^﻿/, ''));
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const out = p('assets', 'story');
const img = (f, mime = 'image/png') => ({ inlineData: { mimeType: mime, data: fs.readFileSync(f).toString('base64') } });
const refs = [img(p('assets/scenes/_ref_frame2.png')), img(p('assets/scenes/_ref_auth_mascot.png')), img(p('assets/scenes/lost_closeup.jpg'), 'image/jpeg')];
const styleRef = [img(p('assets/scenes/storm_bus.jpg'), 'image/jpeg')];
const GREEN = 'Place the subject alone on a perfectly flat, uniform pure chroma-key green background (#00FF00) that fills everything around it. No ground, no shadow, no scenery, no other objects. Show the whole subject with some empty green margin on every side. Crisp clean edges.';
const PAINT = 'Polished kids\' animated-film illustration, soft painterly shading, vibrant colours, cinematic lighting, matching the painted style of the reference images. Absolutely no text, letters, numbers, logos or watermarks.';

const JOBS = {
  bg_road: { ar: '9:16', chikoo: false, d: `An empty muddy jungle road receding into the distance through a dense tropical jungle during a monsoon storm at dusk, seen from road level in the middle of the road. Giant monstera and banana leaves on both sides, tall trees, hanging vines, dark purple-blue storm clouds, a faint lightning glow, puddles and wet reflections on the road. No vehicles, no characters, no animals. The painted scene fills the entire vertical 9:16 frame edge to edge. ${PAINT}` },
  bg_clearing: { ar: '9:16', chikoo: false, d: `A small clearing beside a muddy jungle road just after heavy rain, gentle drizzle, misty blue-green light with soft light shafts through the canopy, giant leaves, ferns, puddles on the ground, a few clear animal-like footprints in the mud in the foreground. Lower third of the frame is open muddy ground where a character could stand. No characters, no animals, no vehicles. The painted scene fills the entire vertical 9:16 frame edge to edge. ${PAINT}` },
  bus: { ar: '1:1', chikoo: false, d: `A classic yellow school bus seen from directly behind at a slight three-quarter angle, rear windows, glowing red tail lights, wet with rain drops, mud on the wheels. ${GREEN} ${PAINT}` },
  c_look: { ar: '3:4', chikoo: true, d: `Chikoo standing, full body, three-quarter view facing left, one paw raised flat above his eyes shielding them as he peers far into the distance, the other paw holding a backpack strap, focused searching expression, hoodie wet from rain. ${GREEN} ${PAINT}` },
  c_listen: { ar: '3:4', chikoo: true, d: `Chikoo standing, full body, front view, head tilted, eyes closed in concentration, one paw cupped behind his round ear to listen carefully, headphones resting around his neck, small curious smile. ${GREEN} ${PAINT}` },
  c_clue: { ar: '3:4', chikoo: true, d: `Chikoo crouching low, full body, side view facing right, holding a big round magnifying glass in one paw close to the ground, one eye enlarged behind the glass, amazed curious expression. ${GREEN} ${PAINT}` },
  c_think: { ar: '3:4', chikoo: true, d: `Chikoo standing, full body, front view, one paw on his chin, eyes looking up to the side, thinking hard, determined little smile. ${GREEN} ${PAINT}` },
  c_call: { ar: '3:4', chikoo: true, d: `Chikoo standing, full body, front view, both paws cupped around his mouth calling out loudly for his friends, worried eyebrows, wet fur and hoodie from rain. ${GREEN} ${PAINT}` },
  c_back: { ar: '3:4', chikoo: true, d: `Chikoo standing, full body, seen from behind (back view), backpack visible, tail visible, head slightly turned to one side looking around nervously. ${GREEN} ${PAINT}` },
};

async function draw(name, job) {
  const prompt = job.chikoo ? `${cfg.character}\n\n${job.d}` : job.d;
  const parts = [...(job.chikoo ? refs : styleRef), { text: prompt }];
  let lastErr;
  for (const model of MODELS) for (let a = 0; a < 2; a++) {
    try {
      const res = await ai.models.generateContent({ model, contents: [{ role: 'user', parts }],
        config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: job.ar } } });
      const im = res.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData;
      if (!im) throw new Error(`no image (${res.candidates?.[0]?.finishReason})`);
      const ext = im.mimeType?.includes('jpeg') ? 'jpg' : 'png';
      fs.writeFileSync(path.join(out, `${name}.${ext}`), Buffer.from(im.data, 'base64'));
      console.log(`ok ${name} ${model}`);
      return;
    } catch (e) { lastErr = e; console.warn(`  ${model} ${name}: ${e.message?.slice(0, 160)}`); }
  }
  console.error(`FAILED ${name}`);
}
const todo = Object.entries(JOBS).filter(([n]) => (!only || n === only) && (force || !fs.readdirSync(out).some((f) => f.startsWith(n + '.'))));
for (let i = 0; i < todo.length; i += 3) await Promise.all(todo.slice(i, i + 3).map(([n, j]) => draw(n, j)));
console.log('DONE');
