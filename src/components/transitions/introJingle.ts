import { soundManager } from '../../lib/sounds';
import { getMuted } from '../../utils/soundFx';
import type { TransitionTheme } from './transitionThemes';

/**
 * Lesson-open intro music (~3 s), one per unit world, synthesised with Web Audio (no files):
 *   jungle (Unit 1): whoosh, bus horn "honk honk", brassy "ta-ta-ta-DAAA!" + timpani + sparkle
 *   cave   (Unit 2): deep echoing drone, water drips, bat flutter, mysterious chord that resolves bright
 *   bushes (Unit 3): leafy rustle, bird tweets, bouncy marimba tune, "ta-da!"
 *   space  (Unit 4): rising laser sweep, twinkling arpeggio with echo, sub boom + shimmer
 * The big hit always lands around 1.35 s, when the lesson title card finishes popping in.
 * Respects the app's sound switches.
 */
let ctx: AudioContext | null = null;
let lastPlayed = 0;

type Kit = {
  c: AudioContext;
  out: GainNode;
  noise: AudioBuffer;
};

const env = (g: GainNode, at: number, peak: number, attack: number, dur: number) => {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
};

const tone = (k: Kit, type: OscillatorType, freq: number, at: number, dur: number, vol: number, dest: AudioNode = k.out) => {
  const o = k.c.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = k.c.createGain(); env(g, at, vol, 0.01, dur);
  o.connect(g); g.connect(dest); o.start(at); o.stop(at + dur + 0.05);
  return o;
};

const noiseHit = (k: Kit, at: number, dur: number, vol: number, type: BiquadFilterType, f: number, f2?: number, q = 1) => {
  const src = k.c.createBufferSource(); src.buffer = k.noise;
  const flt = k.c.createBiquadFilter(); flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f, at);
  if (f2) flt.frequency.exponentialRampToValueAtTime(f2, at + dur);
  const g = k.c.createGain(); env(g, at, vol, Math.min(0.2, dur * 0.4), dur);
  src.connect(flt); flt.connect(g); g.connect(k.out); src.start(at); src.stop(at + dur + 0.05);
};

const boom = (k: Kit, at: number, from = 130, to = 50, vol = 0.55) => {
  const o = k.c.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + 0.5);
  const g = k.c.createGain(); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
  o.connect(g); g.connect(k.out); o.start(at); o.stop(at + 0.75);
};

const glock = (k: Kit, notes: number[], at: number, step = 0.07, vol = 0.12) => {
  notes.forEach((fr, i) => {
    const t = at + i * step;
    tone(k, 'sine', fr, t, 0.5, vol);
    tone(k, 'sine', fr * 2.76, t, 0.25, vol * 0.25);
  });
};

/** Feedback echo send: returns a node to connect sounds into. */
const echo = (k: Kit, time = 0.22, fb = 0.45, wet = 0.5) => {
  const inp = k.c.createGain();
  const d = k.c.createDelay(1); d.delayTime.value = time;
  const f = k.c.createGain(); f.gain.value = fb;
  const w = k.c.createGain(); w.gain.value = wet;
  const lp = k.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2500;
  inp.connect(k.out); inp.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(w); w.connect(k.out);
  return inp;
};

const brass = (k: Kit, freq: number, at: number, dur: number, vol = 0.22) => {
  const c = k.c;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(500, at); lp.frequency.linearRampToValueAtTime(2600, at + 0.05); lp.frequency.linearRampToValueAtTime(1400, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.025);
  g.gain.setValueAtTime(vol * 0.8, at + Math.max(0.03, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.08);
  lp.connect(g); g.connect(k.out);
  [-7, 7].forEach((cents) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = cents;
    if (dur > 0.3) {
      const lfo = c.createOscillator(); lfo.frequency.value = 5.5;
      const lg = c.createGain(); lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(freq * 0.012, at + 0.25);
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(at); lfo.stop(at + dur + 0.1);
    }
    o.connect(lp); o.start(at); o.stop(at + dur + 0.1);
  });
};

const HIT = 1.35;

function jungle(k: Kit, t0: number) {
  noiseHit(k, t0, 0.55, 0.5, 'bandpass', 300, 3200, 1.2); // whoosh
  const honk = (at: number) => {
    const lp = k.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
    const g = k.c.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16, at + 0.015);
    g.gain.setValueAtTime(0.16, at + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
    lp.connect(g); g.connect(k.out);
    [349, 440].forEach((f) => { const o = k.c.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(lp); o.start(at); o.stop(at + 0.2); });
  };
  honk(t0 + 0.5); honk(t0 + 0.72);
  const hit = t0 + HIT; const beat = 0.14; const f = hit - beat * 3;
  [0, 1, 2].forEach((i) => { brass(k, 392, f + i * beat, 0.09); noiseHit(k, f + i * beat, 0.1, 0.12, 'highpass', 1800); });
  tone(k, 'triangle', 98, f, 0.22, 0.3); tone(k, 'triangle', 130.8, f + beat * 2, 0.22, 0.3);
  brass(k, 523.25, hit, 0.9, 0.2); brass(k, 659.25, hit, 0.9, 0.14); brass(k, 783.99, hit, 0.9, 0.12);
  tone(k, 'triangle', 65.4, hit, 0.3, 0.3);
  for (let i = 0; i < 6; i++) noiseHit(k, hit - 0.2 + i * 0.033, 0.08, 0.06 + i * 0.02, 'highpass', 1800);
  boom(k, hit);
  glock(k, [1046.5, 1318.5, 1568, 2093], hit + 0.18);
}

function cave(k: Kit, t0: number) {
  const wet = echo(k, 0.28, 0.5, 0.6);
  // deep drone (two detuned saws through a dark filter) swelling in
  const lp = k.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const dg = k.c.createGain(); dg.gain.setValueAtTime(0.0001, t0); dg.gain.exponentialRampToValueAtTime(0.22, t0 + 0.6); dg.gain.setValueAtTime(0.22, t0 + HIT); dg.gain.exponentialRampToValueAtTime(0.0001, t0 + HIT + 1.2);
  lp.connect(dg); dg.connect(k.out);
  [55, 55.6, 82.4].forEach((f) => { const o = k.c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t0); o.stop(t0 + HIT + 1.3); });
  noiseHit(k, t0, 0.8, 0.25, 'lowpass', 900, 200); // rumble as the walls close
  // water drips with echo
  [[0.35, 1568], [0.62, 1318], [0.9, 1760], [1.1, 1175]].forEach(([d, f]) => {
    const o = k.c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f * 0.6, t0 + d); o.frequency.exponentialRampToValueAtTime(f, t0 + d + 0.05);
    const g = k.c.createGain(); env(g, t0 + d, 0.16, 0.005, 0.18);
    o.connect(g); g.connect(wet); o.start(t0 + d); o.stop(t0 + d + 0.25);
  });
  // bat flutter
  for (let i = 0; i < 7; i++) noiseHit(k, t0 + 0.75 + i * 0.045, 0.04, 0.08, 'bandpass', 2400, undefined, 3);
  // mysterious minor chord -> bright major on the hit
  [220, 261.6, 329.6].forEach((f) => tone(k, 'triangle', f, t0 + 0.7, 0.65, 0.07, wet));
  const hit = t0 + HIT;
  boom(k, hit, 110, 40, 0.6);
  [261.6, 329.6, 392, 523.25].forEach((f) => tone(k, 'triangle', f, hit, 1.1, 0.09, wet));
  glock(k, [1046.5, 1318.5, 1568, 2093, 2637], hit + 0.1, 0.06, 0.1);
}

function bushes(k: Kit, t0: number) {
  noiseHit(k, t0, 0.5, 0.35, 'bandpass', 2500, 5000, 0.8); // leaves rustle
  noiseHit(k, t0 + 0.15, 0.35, 0.25, 'bandpass', 3500, 1800, 0.8);
  // bird tweets
  const tweet = (at: number, f: number) => {
    const o = k.c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 1.5, at + 0.05); o.frequency.exponentialRampToValueAtTime(f * 0.9, at + 0.09);
    const g = k.c.createGain(); env(g, at, 0.09, 0.008, 0.1);
    o.connect(g); g.connect(k.out); o.start(at); o.stop(at + 0.12);
  };
  [0.3, 0.42, 0.95, 1.05].forEach((d, i) => tweet(t0 + d, i % 2 ? 2600 : 3100));
  // bouncy marimba tune (C major pentatonic)
  const mar = (f: number, at: number) => { tone(k, 'sine', f, at, 0.25, 0.16); tone(k, 'sine', f * 4, at, 0.06, 0.04); };
  const tune = [523.25, 587.3, 659.25, 784, 659.25, 784, 880];
  tune.forEach((f, i) => mar(f, t0 + 0.45 + i * 0.12));
  [130.8, 196, 130.8, 196].forEach((f, i) => tone(k, 'triangle', f, t0 + 0.45 + i * 0.24, 0.2, 0.22));
  const hit = t0 + HIT;
  // "ta-da!"
  [523.25, 659.25, 784].forEach((f) => { tone(k, 'triangle', f, hit - 0.12, 0.1, 0.09); tone(k, 'triangle', f * 2, hit, 0.8, 0.07); });
  boom(k, hit, 120, 55, 0.45);
  tone(k, 'triangle', 65.4, hit, 0.4, 0.3);
  glock(k, [1568, 2093, 2637], hit + 0.15, 0.08, 0.1);
}

function space(k: Kit, t0: number) {
  const wet = echo(k, 0.19, 0.55, 0.55);
  // rising laser sweep
  {
    const o = k.c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(1760, t0 + 0.7);
    const lp = k.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t0); lp.frequency.exponentialRampToValueAtTime(4000, t0 + 0.7); lp.Q.value = 6;
    const g = k.c.createGain(); env(g, t0, 0.12, 0.3, 0.8);
    o.connect(lp); lp.connect(g); g.connect(k.out); o.start(t0); o.stop(t0 + 0.85);
  }
  // twinkly arpeggio with echo (A minor -> C major)
  const arp = [440, 523.25, 659.25, 880, 659.25, 523.25, 523.25, 659.25, 784, 1046.5];
  arp.forEach((f, i) => tone(k, i % 2 ? 'triangle' : 'square', f, t0 + 0.4 + i * 0.09, 0.12, 0.05, wet));
  // soft pad
  [220, 329.6, 440].forEach((f) => tone(k, 'sine', f, t0 + 0.3, 1.1, 0.06));
  const hit = t0 + HIT;
  boom(k, hit, 90, 32, 0.65);
  noiseHit(k, hit, 1.2, 0.18, 'highpass', 6000, 9000); // shimmer
  [261.6, 392, 523.25, 659.25].forEach((f) => tone(k, 'sine', f, hit, 1.2, 0.08, wet));
  glock(k, [2093, 2637, 3136, 4186], hit + 0.1, 0.06, 0.07);
}

const SCORES: Partial<Record<TransitionTheme, (k: Kit, t0: number) => void>> = { jungle, cave, bushes, space };

export function playLessonIntro(theme: TransitionTheme): void {
  if (typeof window === 'undefined') return;
  const score = SCORES[theme];
  if (!score) return;
  try {
    if (!soundManager.isEnabled() || getMuted()) return;
  } catch { /* sound settings unavailable: play anyway */ }
  // never stack two intros (StrictMode double mount, quick re-open)
  const now = performance.now();
  if (now - lastPlayed < 1500) return;
  lastPlayed = now;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const c = ctx;
    const out = c.createGain();
    out.gain.value = 0.32;
    const comp = c.createDynamicsCompressor();
    out.connect(comp); comp.connect(c.destination);
    const noise = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    score({ c, out, noise }, c.currentTime + 0.03);
  } catch (err) {
    console.warn('[introJingle] could not play', err);
  }
}

/** @deprecated use playLessonIntro('jungle') */
export const playBusIntroJingle = () => playLessonIntro('jungle');
