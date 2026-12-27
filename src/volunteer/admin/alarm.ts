// The loud sound for an SOS. Browsers allow sound only after a tap, so an admin switches it on once per visit.
const KEY = 'volunteer-alarm';
let ctx: AudioContext | null = null;
let timer = 0;

export const alarmWanted = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
export const alarmReady = () => ctx?.state === 'running';

/** Call from a tap. */
export async function enableAlarm(): Promise<boolean> {
  try {
    ctx ??= new AudioContext();
    await ctx.resume();
    try { localStorage.setItem(KEY, 'on'); } catch { /* private mode */ }
  } catch { return false; }
  return alarmReady();
}

function siren() {
  if (!ctx || ctx.state !== 'running') return;
  const at = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(0.7, at + 0.03);
  gain.gain.setValueAtTime(0.7, at + 1.3);
  gain.gain.linearRampToValueAtTime(0.0001, at + 1.4);
  const osc = ctx.createOscillator();
  osc.type = 'square';
  for (let i = 0; i < 4; i++) osc.frequency.setValueAtTime(i % 2 ? 740 : 980, at + i * 0.35);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + 1.45);
}

function once() {
  siren();
  try { navigator.vibrate?.([400, 150, 400]); } catch { /* not supported */ }
}
export function startAlarm() { if (timer) return; once(); timer = window.setInterval(once, 1800); }
export function stopAlarm() { window.clearInterval(timer); timer = 0; try { navigator.vibrate?.(0); } catch { /* not supported */ } }
export async function testAlarm(): Promise<boolean> { const ok = await enableAlarm(); once(); return ok; }
