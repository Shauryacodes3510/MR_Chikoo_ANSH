// Small keyframe helpers for puppet animation.
import { Easing, interpolate } from 'remotion';
import { LEAD } from '../consts';
import { basePose, Pose } from './Chikoo';

const ease = Easing.inOut(Easing.cubic);

/** Piecewise eased keyframes: kf(f, [[0, 10], [20, 40]]) */
export function kf(f: number, keys: Array<[number, number]>) {
  if (keys.length === 1) return keys[0][1];
  return interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), {
    easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
}

/** Natural blinking every ~2.5s, with a per-character offset. */
export function blink(f: number, seed = 0) {
  const t = (f + seed * 37) % 78;
  return t < 3 ? [0.5, 1, 0.5][t] : 0;
}

/** Mouth openness for frame f of a scene, from the voice loudness track. */
export function lip(f: number, loudness: number[]) {
  const i = f - LEAD;
  if (i < 0 || i >= loudness.length) return 0;
  const v = Math.max(loudness[i] ?? 0, (loudness[i - 1] ?? 0) * 0.6);
  return v < 0.12 ? 0 : Math.min(1, (v - 0.1) * 1.4);
}

/** Frame where a voice cue (seconds after the voice starts) lands. */
export const at = (sec: number) => LEAD + Math.round(sec * 30);

export function pose(p: Partial<Pose>): Pose {
  return { ...basePose, ...p };
}

/** Idle breathing + tail sway that every pose gets on top. */
export function alive(f: number, p: Pose): Pose {
  return {
    ...p,
    bob: p.bob + Math.sin(f / 9) * 3,
    tail: p.tail + Math.sin(f / 7) * 8,
    blink: Math.max(p.blink, blink(f)),
  };
}

/** Walk cycle while `walking` is 1 (blend 0..1). */
export function walk(f: number, p: Pose, walking: number): Pose {
  const s = Math.sin(f / 3.2);
  return {
    ...p,
    legs: [s * 22 * walking, -s * 22 * walking],
    bob: p.bob - Math.abs(s) * 14 * walking,
    la: [p.la[0] - s * 18 * walking, p.la[1]],
    ra: [p.ra[0] + s * 18 * walking, p.ra[1]],
    lean: p.lean + 4 * walking,
  };
}
