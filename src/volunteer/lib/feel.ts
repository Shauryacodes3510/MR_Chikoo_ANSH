import confetti from 'canvas-confetti';

const COLORS = ['#6d18cc', '#a45ee5', '#ffb35c', '#ffcda0'];

/** One small burst. Skipped for people who asked for less motion. */
export function celebrate() {
  void confetti({ particleCount: 70, spread: 75, startVelocity: 34, ticks: 130, origin: { y: 0.35 }, colors: COLORS, scalar: 0.9, disableForReducedMotion: true });
}

export function buzz(pattern: number | number[] = 10) {
  try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
}

/** Two soft notes. Browsers may block sound; that is fine. */
export function chime() {
  try {
    const ctx = new AudioContext();
    if (ctx.state !== 'running') { void ctx.close(); return; }
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = ctx.currentTime + i * 0.12;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.12, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.5);
    });
    setTimeout(() => void ctx.close(), 900);
  } catch { /* no sound */ }
}
