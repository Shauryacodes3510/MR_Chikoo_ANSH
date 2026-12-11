// Synthesises the promo soundtrack (128 BPM, drop on Chikoo's landing) and an "impact" hit.
// Pure code: nothing downloaded, no licensing questions. Usage: node scripts/promo-music.mjs
import fs from 'node:fs';
import { p } from './lib.mjs';

const R = 44100;
const LEN = 35.5;
const DROP = 145 / 30; // T.land in Promo.tsx
const BPM = 128;
const B = 60 / BPM;
const N = Math.ceil(LEN * R);
const L = new Float32Array(N), Rr = new Float32Array(N);
const duck = new Float32Array(N).fill(1);

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (t0, dur, fn, gain = 1, pan = 0) => {
  const s0 = Math.floor(t0 * R), n = Math.floor(dur * R);
  const gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
  for (let i = 0; i < n && s0 + i < N; i++) {
    if (s0 + i < 0) continue;
    const v = fn(i / R);
    L[s0 + i] += v * gl; Rr[s0 + i] += v * gr;
  }
};
// band-limited saw from a few harmonics (warm, not buzzy)
const saw = (f, t, h = 7) => { let v = 0; for (let k = 1; k <= h; k++) v += Math.sin(2 * Math.PI * f * k * t) / k; return v * 0.6; };

const kick = (t0, g = 1) => {
  add(t0, 0.4, (t) => Math.sin(2 * Math.PI * (45 * t + 110 * (1 - Math.exp(-t * 28)) / 28)) * Math.exp(-t * 7) * 1.0, g);
  const s0 = Math.floor(t0 * R);
  for (let i = 0; i < 0.25 * R && s0 + i < N; i++) if (s0 + i >= 0) duck[s0 + i] = Math.min(duck[s0 + i], 1 - 0.55 * Math.exp(-i / R * 12));
};
const clap = (t0, g = 0.5) => { let prev = 0; add(t0, 0.25, (t) => { const n = rnd(); const hp = n - prev; prev = n; return hp * (Math.exp(-t * 25) + 0.4 * Math.exp(-((t - 0.012) ** 2) * 1e5)); }, g); };
const hat = (t0, g = 0.16, open = false) => { let prev = 0; add(t0, open ? 0.2 : 0.06, (t) => { const n = rnd(); const hp = n - prev; prev = n; return hp * Math.exp(-t * (open ? 18 : 70)); }, g, 0.3); };
const bass = (t0, m, dur, g = 0.35) => add(t0, dur, (t) => saw(hz(m), t, 4) * Math.min(1, t * 200) * Math.exp(-t * 3), g);
const stab = (t0, notes, dur = 0.35, g = 0.12) => notes.forEach((m, j) =>
  add(t0, dur, (t) => (saw(hz(m) * 1.003, t, 6) + saw(hz(m) * 0.997, t, 6)) * Math.min(1, t * 300) * Math.exp(-t * 5), g, j % 2 ? 0.4 : -0.4));
const pluck = (t0, m, g = 0.1, pan = 0) => add(t0, 0.3, (t) => (Math.sin(2 * Math.PI * hz(m) * t) + 0.3 * Math.sin(4 * Math.PI * hz(m) * t)) * Math.exp(-t * 14), g, pan);
const pad = (t0, notes, dur, g = 0.05) => notes.forEach((m, j) =>
  add(t0, dur, (t) => saw(hz(m), t, 5) * Math.min(1, t / 1.2) * Math.min(1, (dur - t) / 0.6), g, j % 2 ? 0.5 : -0.5));

// C – G – Am – F, one chord per bar
const CH = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]];
const ROOT = [36, 43, 45, 41];

// Intro: pad swell + filtered rise + heartbeat kicks
pad(0, CH[0].map((m) => m + 12), DROP, 0.035);
let lp = 0;
add(0.8, DROP - 0.8, (t) => { const k = 0.01 + 0.25 * (t / (DROP - 0.8)) ** 2; lp += k * (rnd() - lp); return lp * (t / (DROP - 0.8)) * 1.3; }, 0.6);
for (let t = DROP - 8 * B; t < DROP - 0.01; t += B) if (t > 1.2) kick(t, 0.35 + 0.4 * ((t - 1.2) / DROP));
for (let i = 0; i < 8; i++) clap(DROP - B + (i * B) / 8, 0.12 + i * 0.03); // snare roll into the drop

// Main groove from the drop
const bars = Math.floor((LEN - DROP - 3) / (4 * B));
for (let bar = 0; bar < bars; bar++) {
  const t0 = DROP + bar * 4 * B, c = bar % 4;
  for (let b = 0; b < 4; b++) {
    const tb = t0 + b * B;
    kick(tb);
    if (b % 2) clap(tb, 0.45);
    hat(tb + B / 2, 0.18, b === 3);
    hat(tb + B / 4, 0.07); hat(tb + (3 * B) / 4, 0.07);
    bass(tb + B / 2, ROOT[c], B / 2, 0.32);
    bass(tb, ROOT[c] + 12, B / 4, 0.12);
  }
  stab(t0, CH[c].map((m) => m + 12), 0.35, 0.10);
  stab(t0 + 1.5 * B, CH[c].map((m) => m + 12), 0.25, 0.08);
  stab(t0 + 3 * B, CH[c].map((m) => m + 12), 0.25, 0.08);
  const arp = [...CH[c], CH[c][0] + 12].map((m) => m + 12);
  for (let s = 0; s < 16; s++) pluck(t0 + (s * B) / 4, arp[(s * 3) % 4] + (s % 8 === 7 ? 12 : 0), 0.07, s % 2 ? 0.5 : -0.5);
}
// Finale: big chord + crash-ish noise
const END = DROP + bars * 4 * B;
kick(END, 1.1);
stab(END, [48, 60, 64, 67, 72], 3, 0.12);
pad(END, [60, 64, 67, 72], LEN - END, 0.05);
add(END, 2.5, (t) => rnd() * Math.exp(-t * 2.2), 0.12);

// Mix: duck everything but the kick under the kick, soft-clip, normalise.
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * duck[i] * 1.1); Rr[i] = Math.tanh(Rr[i] * duck[i] * 1.1);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i]));
}
const fade = (i) => Math.min(1, (N - i) / (R * 1.2));
function wav(file, chans) {
  const n = chans[0].length, buf = Buffer.alloc(44 + n * chans.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * chans.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(chans.length, 22); buf.writeUInt32LE(R, 24);
  buf.writeUInt32LE(R * 2 * chans.length, 28); buf.writeUInt16LE(2 * chans.length, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * chans.length * 2, 40);
  for (let i = 0; i < n; i++) chans.forEach((c, k) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, c[i])) * 32767), 44 + (i * chans.length + k) * 2));
  fs.writeFileSync(file, buf);
}
const g = 0.9 / peak;
fs.mkdirSync(p('audio', 'promo'), { recursive: true });
wav(p('audio', 'promo', 'music.wav'), [L.map((v, i) => v * g * fade(i)), Rr.map((v, i) => v * g * fade(i))]);

// Impact: sub drop + noise burst + short tail
const IN = Math.floor(1.6 * R), imp = new Float32Array(IN);
for (let i = 0; i < IN; i++) {
  const t = i / R;
  imp[i] = 0.9 * Math.sin(2 * Math.PI * (38 * t + 140 * (1 - Math.exp(-t * 18)) / 18)) * Math.exp(-t * 3.2) + 0.45 * rnd() * Math.exp(-t * 14) + 0.12 * rnd() * Math.exp(-t * 3);
}
wav(p('sfx', 'impact.wav'), [imp.map((v) => Math.tanh(v * 1.3) * 0.9)]);
console.log(`music.wav ${LEN}s, drop at ${DROP.toFixed(2)}s, ${bars} bars; impact.wav`);
