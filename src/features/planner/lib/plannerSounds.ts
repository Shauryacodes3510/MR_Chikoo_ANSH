import { soundManager } from '../../../lib/sounds';
import type { GoalType } from '../plannerTypes';

/**
 * The planner's own small sounds, made on the phone (no files to load).
 * Every dream has its own: a coin for saving, a door bell for home, a rocket for your own dream.
 * They follow the app's sound switch and the planner's own one on the Me tab.
 */
type Tone = { f: number; to?: number; at?: number; len?: number; vol?: number; wave?: OscillatorType };
type Noise = { hiss: number; to?: number; at?: number; len?: number; vol?: number };
type Recipe = (Tone | Noise)[];

const run = (notes: number[], gap: number, len = 0.4, wave: OscillatorType = 'triangle', from = 0): Tone[] =>
  notes.map((f, i) => ({ f, at: from + i * gap, len, wave }));

const DREAMS: Record<GoalType, Recipe> = {
  // Shop till: ka-ching.
  startup: [{ hiss: 3200, len: 0.05, vol: 0.5 }, { f: 1319, at: 0.07, len: 0.12, wave: 'square', vol: 0.3 }, { f: 1760, at: 0.14, len: 0.6 }, { f: 2637, at: 0.14, len: 0.5, vol: 0.4 }],
  // A page turns, then an idea.
  studies: [{ hiss: 1400, to: 4200, len: 0.16, vol: 0.45 }, ...run([659, 988], 0.11, 0.45, 'triangle', 0.18)],
  // Camera shutter.
  content: [{ hiss: 4200, len: 0.035, vol: 0.9 }, { hiss: 2400, at: 0.09, len: 0.05, vol: 0.9 }, { f: 1175, at: 0.2, len: 0.3 }],
  // Drum steps.
  fitness: [...[0, 0.16, 0.32].flatMap((at): Recipe => [{ f: 170, to: 60, at, len: 0.13, wave: 'sine', vol: 1.6 }, { hiss: 900, at, len: 0.04, vol: 0.35 }]), { f: 784, at: 0.46, len: 0.35, wave: 'sine', vol: 1.6 }],
  // Coin.
  money: [{ f: 988, len: 0.08, wave: 'square', vol: 0.4 }, { f: 1319, at: 0.08, len: 0.5, wave: 'square', vol: 0.4 }],
  // Up the stairs.
  career: run([392, 440, 494, 587, 784], 0.085, 0.3),
  // A plane passes.
  travel: [{ hiss: 500, to: 2600, len: 0.55, vol: 0.55 }, { f: 1047, at: 0.4, len: 0.5, wave: 'sine' }, { f: 784, at: 0.58, len: 0.6, wave: 'sine' }],
  // Clapping hands.
  stage: Array.from({ length: 12 }, (_, i) => ({ hiss: 1300 + ((i * 397) % 900), at: i * 0.05, len: 0.04, vol: 0.35 + (i % 3) * 0.12 })),
  // Door bell.
  home: [{ f: 659, len: 0.55, wave: 'sine', vol: 1.3 }, { f: 523, at: 0.3, len: 0.8, wave: 'sine', vol: 1.3 }],
  // A warm chord.
  family: [349, 440, 523, 698].map((f, i) => ({ f, at: i * 0.045, len: 0.9, wave: 'sine' as const, vol: 0.8 })),
  // Temple bell.
  give: [{ f: 880, len: 1.2, wave: 'sine' }, { f: 1766, len: 0.8, wave: 'sine', vol: 0.45 }, { f: 2640, len: 0.4, wave: 'sine', vol: 0.25 }],
  // Beep beep, off we go.
  ride: [{ f: 494, len: 0.09, wave: 'square', vol: 0.45 }, { f: 494, at: 0.15, len: 0.12, wave: 'square', vol: 0.45 }, { f: 90, to: 260, at: 0.32, len: 0.5, wave: 'sawtooth', vol: 0.45 }],
  // Lift off.
  custom: [{ hiss: 300, to: 3000, len: 0.6, vol: 0.5 }, { f: 220, to: 1100, len: 0.55, wave: 'sine' }, ...run([1319, 1568, 2093], 0.07, 0.35, 'sine', 0.55)],
};

/** The piano of the first design: one soft key after another, going up as more is chosen. */
const KEYS = [523, 587, 659, 698, 784, 880, 988, 1047];
const piano = (notes: number[], from = 0): Tone[] => notes.flatMap((f, i): Tone[] => [
  { f, at: from + i * 0.09, len: 0.55, vol: 1.25 },
  { f: f * 2, at: from + i * 0.09, len: 0.3, wave: 'sine', vol: 0.3 },
]);

const MOMENTS = {
  /** One task done. */
  task: run([659, 880], 0.08, 0.35),
  /** Colour rises on the board. */
  part: [{ f: 262, to: 1047, len: 0.7, wave: 'sine', vol: 0.7 }, ...run([523, 659, 784, 1047, 1319], 0.1, 0.55, 'triangle', 0.25)],
  /** Everything for today is done. */
  all: [...run([523, 659, 784], 0.1, 0.3), ...[523, 784, 1047, 1319].map((f) => ({ f, at: 0.32, len: 0.9 }))],
  /** The board comes alive. */
  alive: [{ hiss: 700, to: 5000, len: 0.7, vol: 0.3 }, ...run([392, 523, 659, 784, 1047, 1319], 0.12, 0.6, 'sine', 0.1)],
  /** A star drops into the jar. */
  win: [{ f: 1568, to: 1047, len: 0.16, wave: 'sine' }, ...run([1319, 1760], 0.09, 0.4, 'sine', 0.17)],
  /** The letter is sealed. */
  seal: [{ hiss: 1800, to: 600, len: 0.2, vol: 0.5 }, { f: 150, to: 70, at: 0.2, len: 0.14, wave: 'sine', vol: 1.6 }, { f: 784, at: 0.36, len: 0.6, wave: 'sine' }],
  timerStart: run([587, 784], 0.1, 0.22, 'sine'),
  timerEnd: [...run([880, 880, 1175], 0.2, 0.4, 'sine'), ...run([880, 880, 1175], 0.2, 0.4, 'sine', 0.8)],
} satisfies Record<string, Recipe>;

export type PlannerMoment = keyof typeof MOMENTS;

const KEY = 'chikoo_planner_sounds';
export function plannerSoundsOn(): boolean {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setPlannerSounds(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode: only for now */ }
}

const LOUD = 0.13;
let ac: AudioContext | null = null;
let out: GainNode | null = null;
let hissBuffer: AudioBuffer | null = null;

function play(recipe: Recipe): void {
  if (!plannerSoundsOn() || !soundManager.isEnabled()) return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ac ??= new Ctor();
    if (ac.state === 'suspended') void ac.resume().catch(() => {});
    // A new sound fades the last one out, so fast taps never pile up.
    const now = ac.currentTime + 0.01;
    out?.gain.setTargetAtTime(0, now, 0.03);
    const bus = ac.createGain();
    bus.connect(ac.destination);
    out = bus;
    for (const note of recipe) {
      const start = now + (note.at ?? 0);
      const len = note.len ?? 0.3;
      const env = ac.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(LOUD * (note.vol ?? 1), start + Math.min(0.012, len / 4));
      env.gain.exponentialRampToValueAtTime(0.0001, start + len);
      env.connect(bus);
      if ('hiss' in note) {
        if (!hissBuffer) {
          hissBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
          const data = hissBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        const src = ac.createBufferSource();
        src.buffer = hissBuffer;
        const band = ac.createBiquadFilter();
        band.type = 'bandpass';
        band.Q.value = 0.9;
        band.frequency.setValueAtTime(note.hiss, start);
        if (note.to) band.frequency.exponentialRampToValueAtTime(note.to, start + len);
        src.connect(band).connect(env);
        src.start(start);
        src.stop(start + len + 0.02);
      } else {
        const osc = ac.createOscillator();
        osc.type = note.wave ?? 'triangle';
        osc.frequency.setValueAtTime(note.f, start);
        if (note.to) osc.frequency.exponentialRampToValueAtTime(note.to, start + len);
        osc.connect(env);
        osc.start(start);
        osc.stop(start + len + 0.02);
      }
    }
  } catch { /* a missing sound must never break a tap */ }
}

export const playDream = (type: GoalType): void => play(DREAMS[type] ?? DREAMS.custom);
/** One key for one tap. step 0 is C, every next answer is a key higher. */
export const playKey = (step: number): void => play(piano([KEYS[Math.max(0, Math.min(KEYS.length - 1, step))]]));
/** A dream joins the board: 1 key, then 2, and all of them together for the third. */
export const playPick = (count: number): void => play(piano(count >= 3 ? [523, 659, 784, 1047] : count === 2 ? [659, 784] : [523, 659]));
/** A dream leaves the board. */
export const playUnpick = (): void => play(piano([659, 523]));
/** The plans are ready. */
export const playReady = (): void => play(piano([523, 659, 784, 1047]));
export const playMoment = (moment: PlannerMoment): void => play(MOMENTS[moment]);
