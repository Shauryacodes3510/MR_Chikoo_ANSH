// Shared helpers for the Chikoo reel pipeline.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(ROOT, '..', '.env'), quiet: true });

export const FPS = 30;
export const p = (...xs) => path.join(ROOT, ...xs);

export function loadReels(only) {
  const dir = p('src', 'reels');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, '')))
    .filter((r) => !only || r.id === only);
}

export function ffmpeg(args) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
}

export function durationSec(file) {
  const out = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ]).toString();
  return parseFloat(out);
}

/** Per-video-frame loudness (0..1) of a wav, used for mouth flaps. */
export function loudnessPerFrame(wavFile) {
  const raw = execFileSync('ffmpeg', [
    '-v', 'error', '-i', wavFile, '-ac', '1', '-ar', '16000', '-f', 's16le', '-',
  ], { maxBuffer: 1 << 28 });
  const samples = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2);
  const per = Math.round(16000 / FPS);
  const out = [];
  for (let i = 0; i < samples.length; i += per) {
    let sum = 0;
    const end = Math.min(samples.length, i + per);
    for (let j = i; j < end; j++) sum += (samples[j] / 32768) ** 2;
    out.push(Math.sqrt(sum / Math.max(1, end - i)));
  }
  const max = Math.max(...out, 1e-6);
  return out.map((v) => +(v / max).toFixed(3));
}

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
