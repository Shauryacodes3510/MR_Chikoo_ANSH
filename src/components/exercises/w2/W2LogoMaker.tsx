import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2_COLORS, colorOf, type W2Color } from '../../../features/world2/pageKit';
import type { LogoStyle, LogoSubject, W2LogoMakerConfig } from '../../../features/world2/w2Types';
import { W2LevelTag } from './W2Parts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 "Logo Maker" screen (screen type `w2_logo_maker`).
 *
 *   free:  pick subject + style + colour -> the image prompt writes itself -> Generate ->
 *          a logo and a round avatar appear. First generate passes.
 *   match: a target logo is shown; make the same one in `maxTries` tries.
 */

const DEFAULT_SUBJECTS: LogoSubject[] = [
  { id: 'otter', emoji: '🦦', label: 'Otter' },
  { id: 'rocket', emoji: '🚀', label: 'Rocket' },
  { id: 'cricket', emoji: '🏏', label: 'Cricket' },
  { id: 'chai', emoji: '☕', label: 'Chai' },
];

const STYLES: { id: LogoStyle; label: string; emoji: string; phrase: string }[] = [
  { id: 'cartoon', label: 'Cartoon', emoji: '🖍️', phrase: 'cartoon' },
  { id: '3d', label: '3D', emoji: '🧊', phrase: '3D' },
  { id: 'pixel', label: 'Pixel', emoji: '👾', phrase: 'pixel-art' },
  { id: 'flat', label: 'Flat', emoji: '⬛', phrase: 'flat' },
];

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => {
    const out = amt >= 0 ? v + (255 - v) * amt : v * (1 + amt);
    return Math.max(0, Math.min(255, Math.round(out)));
  };
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function promptText(subject: LogoSubject | undefined, style: LogoStyle | null, color: W2Color | null): string {
  const st = style ? `${STYLES.find(s => s.id === style)?.phrase} ` : '';
  const sub = subject ? `${subject.label.toLowerCase()} ` : '';
  const col = color ? `, ${color}` : '';
  return `a ${st}${sub}logo${col}, centred`.replace(/\s+/g, ' ');
}

/** The emoji drawn on a tiny canvas, then scaled up with hard pixel edges. */
function PixelEmoji({ emoji, size }: { emoji: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const N = 18;
    ctx.clearRect(0, 0, N, N);
    ctx.font = '15px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, N / 2, N / 2 + 1);
    try {
      // Hard alpha: every pixel is either on or off, like real pixel art.
      const img = ctx.getImageData(0, 0, N, N);
      for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 90 ? 255 : 0;
      ctx.putImageData(img, 0, 0);
    } catch {
      /* ignore */
    }
  }, [emoji]);
  return <canvas ref={ref} width={18} height={18} style={{ width: size, height: size, imageRendering: 'pixelated' }} />;
}

/** A logo drawn fully in code. Each style looks clearly different. */
export function LogoArt({
  emoji, style, color, size, round,
}: { emoji: string; style: LogoStyle; color: W2Color; size: number; round?: boolean }) {
  const hex = colorOf(color).hex;
  const radius = round ? '50%' : style === 'pixel' ? 0 : style === 'flat' ? size * 0.18 : size * 0.24;
  const emojiSize = size * 0.56;

  if (style === 'flat') {
    return (
      <div className="flex shrink-0 items-center justify-center" style={{ width: size, height: size, borderRadius: radius, background: hex }}>
        <span style={{ fontSize: emojiSize, lineHeight: 1 }}>{emoji}</span>
      </div>
    );
  }

  if (style === 'cartoon') {
    const bw = Math.max(3, size * 0.05);
    return (
      <div
        className="flex shrink-0 items-center justify-center"
        style={{
          width: size, height: size, borderRadius: radius,
          background: shade(hex, 0.25),
          border: `${bw}px solid #111827`,
          boxShadow: `${bw * 1.4}px ${bw * 1.4}px 0 #111827, inset 0 0 0 ${bw * 0.9}px #fff`,
          transform: 'rotate(-5deg)',
        }}
      >
        <motion.span
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          style={{
            fontSize: emojiSize, lineHeight: 1, display: 'inline-block',
            filter: 'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 0 1px #111)',
          }}
        >
          {emoji}
        </motion.span>
      </div>
    );
  }

  if (style === '3d') {
    return (
      <div style={{ perspective: size * 4 }} className="shrink-0">
        <div
          className="relative flex items-center justify-center overflow-hidden"
          style={{
            width: size, height: size, borderRadius: radius,
            background: `radial-gradient(circle at 30% 25%, ${shade(hex, 0.55)} 0%, ${hex} 45%, ${shade(hex, -0.55)} 100%)`,
            boxShadow: `0 ${size * 0.1}px ${size * 0.16}px rgba(0,0,0,.5), inset 0 -${size * 0.06}px ${size * 0.1}px rgba(0,0,0,.35), inset 0 ${size * 0.03}px ${size * 0.05}px rgba(255,255,255,.5)`,
            transform: 'rotateX(14deg) rotateY(-12deg)',
          }}
        >
          <div
            className="pointer-events-none absolute"
            style={{
              left: '12%', top: '6%', width: '70%', height: '38%', borderRadius: '50%',
              background: 'linear-gradient(180deg, rgba(255,255,255,.65), rgba(255,255,255,0))',
            }}
          />
          <span
            style={{
              fontSize: emojiSize, lineHeight: 1, position: 'relative',
              filter: `drop-shadow(0 ${size * 0.04}px ${size * 0.03}px rgba(0,0,0,.55))`,
              transform: `translateZ(${size * 0.1}px)`,
            }}
          >
            {emoji}
          </span>
        </div>
      </div>
    );
  }

  // pixel
  const cell = Math.max(4, Math.round(size / 16));
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden"
      style={{
        width: size, height: size, borderRadius: radius,
        backgroundColor: hex,
        backgroundImage: `linear-gradient(rgba(0,0,0,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.16) 1px, transparent 1px)`,
        backgroundSize: `${cell}px ${cell}px`,
        boxShadow: round ? undefined : `inset 0 0 0 ${cell}px ${shade(hex, -0.4)}, inset 0 0 0 ${cell * 2}px ${shade(hex, 0.3)}`,
      }}
    >
      <PixelEmoji emoji={emoji} size={size * 0.62} />
    </div>
  );
}

type Phase = 'pick' | 'paint' | 'done';

export default function W2LogoMaker({ config, isChecked, onSelect }: {
  config?: W2LogoMakerConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const mode = config?.mode === 'match' && config.target ? 'match' : 'free';
  const subjects = config?.subjects?.length ? config.subjects : DEFAULT_SUBJECTS;
  const target = config?.target;
  const targetSubject = target ? subjects.find(s => s.id === target.subject) : undefined;
  const maxTries = Math.max(1, config?.maxTries ?? 2);

  const [subject, setSubject] = useState<string | null>(null);
  const [style, setStyle] = useState<LogoStyle | null>(null);
  const [color, setColor] = useState<W2Color | null>(null);
  const [phase, setPhase] = useState<Phase>('pick');
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [result, setResult] = useState<'pass' | 'fail' | null>(null);
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const subj = subjects.find(s => s.id === subject);
  const ready = !!subj && !!style && !!color;
  const locked = isChecked || result === 'fail' || (mode === 'match' && result === 'pass');
  const canGenerate = ready && !locked && phase === 'pick';

  const finish = (ok: boolean) => {
    if (done.current) return;
    done.current = true;
    onSelect(ok);
  };

  const pick = (fn: () => void) => {
    if (locked || phase !== 'pick') return;
    soundManager.play('pop');
    haptic('tap');
    setMsg(null);
    fn();
  };

  const generate = () => {
    if (!canGenerate || !style || !color || !subj) return;
    soundManager.play('whoosh');
    haptic('tap');
    setPhase('paint');
    later(() => {
      setPhase('done');
      soundManager.play('flash');
      if (mode === 'free') {
        if (!done.current) {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 }, scalar: 0.85 });
          soundManager.play('correct');
          haptic('correct');
        }
        setResult('pass');
        finish(true);
        return;
      }
      const next = tries + 1;
      setTries(next);
      const wrong = target
        ? [subj.id !== target.subject, style !== target.style, color !== target.color].filter(Boolean).length
        : 0;
      if (wrong === 0) {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
        soundManager.play('cheer');
        haptic('complete');
        setResult('pass');
        setMsg('Perfect match! 🎯');
        finish(true);
        return;
      }
      soundManager.play('incorrect');
      haptic('wrong');
      // Name what is different, so a beginner knows what to change.
      const diff = target
        ? [subj.id !== target.subject && 'subject', style !== target.style && 'style', color !== target.color && 'colour'].filter(Boolean) as string[]
        : [];
      const things = diff.length
        ? `The ${diff.length > 1 ? diff.slice(0, -1).join(', ') + ' and ' + diff[diff.length - 1] + ' are' : diff[0] + ' is'} different`
        : `${wrong} thing${wrong > 1 ? 's are' : ' is'} different`;
      if (next >= maxTries) {
        setResult('fail');
        setMsg(`So close! ${things}.`);
        finish(false);
      } else {
        const left = maxTries - next;
        setMsg(`Almost! ${things}. ${left} ${left > 1 ? 'tries' : 'try'} left.`);
      }
    }, 1500);
  };

  const again = () => {
    if (locked) return;
    soundManager.play('click');
    setPhase('pick');
  };

  useW2FooterAction(
    locked
      ? null
      : phase === 'pick'
      ? { label: '🖌️ Generate', onPress: generate, disabled: !canGenerate, hint: ready ? null : 'Pick a subject, a style and a colour.' }
      : phase === 'done' && mode === 'match'
      ? { label: '🔁 Try again', onPress: again }
      : null,
  );

  const hex = color ? colorOf(color).hex : '#7c3aed';

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      {mode === 'match' && target && targetSubject && (
        <div className="mb-2.5 flex items-center gap-3 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 p-2.5 dark:border-violet-700 dark:bg-violet-950/40">
          <div className="flex h-[64px] w-[64px] items-center justify-center">
            <LogoArt emoji={targetSubject.emoji} style={target.style} color={target.color} size={56} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-violet-600 dark:text-violet-300">Your mission</p>
            <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Make this logo</p>
            <div className="mt-1.5 flex gap-1">
              {Array.from({ length: maxTries }, (_, i) => (
                <span key={i} className={`h-2 w-6 rounded-full ${i < tries ? 'bg-rose-400' : 'bg-violet-300 dark:bg-violet-600'}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* The image prompt writes itself. */}
      <div className="mb-3 flex items-start gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
        <p className="min-h-[20px] text-[13.5px] font-bold text-slate-700 dark:text-slate-100">
          {subj || style || color ? promptText(subj, style, color) : <span className="text-slate-400">Your image prompt appears here…</span>}
          {phase === 'pick' && !locked && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-violet-500" />}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'pick' && (
          <motion.div key="pick" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
            <Row label="Subject">
              {subjects.map(s => (
                <Pill key={s.id} on={subject === s.id} onClick={() => pick(() => setSubject(s.id))}>
                  <span className="text-base leading-none">{s.emoji}</span> {s.label}
                </Pill>
              ))}
            </Row>
            <Row label="Style">
              {STYLES.map(s => (
                <Pill key={s.id} on={style === s.id} onClick={() => pick(() => setStyle(s.id))}>
                  <span className="text-base leading-none">{s.emoji}</span> {s.label}
                </Pill>
              ))}
            </Row>
            <Row label="Colour">
              {W2_COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  onClick={() => pick(() => setColor(c.id))}
                  className={`h-9 w-9 rounded-full border-[3px] transition-transform ${color === c.id ? 'scale-110 border-slate-900 dark:border-white' : 'border-white dark:border-slate-700'}`}
                  style={{ background: c.hex, boxShadow: color === c.id ? `0 0 0 3px ${c.hex}55` : undefined }}
                />
              ))}
            </Row>
            {msg && <p className="text-center text-[12.5px] font-extrabold text-rose-500">{msg}</p>}
          </motion.div>
        )}

        {phase === 'paint' && (
          <motion.div key="paint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-3 pt-2">
            <div className="relative h-[140px] w-[140px] overflow-hidden rounded-[32px] bg-slate-200 dark:bg-slate-700">
              <motion.div
                className="absolute inset-y-0 w-1/2"
                style={{ background: `linear-gradient(90deg, transparent, ${hex}99, transparent)` }}
                animate={{ x: [-80, 160] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
              />
              <motion.div className="absolute inset-0 flex items-center justify-center text-4xl" animate={{ rotate: [-12, 12, -12] }} transition={{ repeat: Infinity, duration: 0.6 }}>
                🖌️
              </motion.div>
            </div>
            <p className="text-sm font-extrabold text-slate-600 dark:text-slate-300">AI is painting…</p>
          </motion.div>
        )}

        {phase === 'done' && subj && style && color && (
          <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3 pt-1">
            <div className="flex items-end justify-center gap-5 rounded-3xl bg-slate-100 px-5 py-5 dark:bg-slate-800/70">
              <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} className="flex flex-col items-center gap-1.5">
                <LogoArt emoji={subj.emoji} style={style} color={color} size={140} />
                <span className="mt-2 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Logo</span>
              </motion.div>
              <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.2 }} className="flex flex-col items-center gap-1.5">
                <LogoArt emoji={subj.emoji} style={style} color={color} size={64} round />
                <span className="mt-2 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Avatar</span>
              </motion.div>
            </div>
            <p className={`text-center text-[13px] font-extrabold ${mode === 'match' && result !== 'pass' ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200'}`}>
              {mode === 'free' ? 'Your logo is ready! Same prompt, two sizes.' : msg}
            </p>
            {result === 'fail' && target && targetSubject && (
              <p className="rounded-xl bg-emerald-50 px-3 py-1.5 text-center text-[12.5px] font-extrabold leading-snug text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
                ✅ Right answer: {targetSubject.emoji} {targetSubject.label}, {STYLES.find(s => s.id === target.style)?.label}, {W2_COLORS.find(c => c.id === target.color)?.label}
              </p>
            )}
            {mode === 'free' && !isChecked && (
              <button type="button" onClick={again} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-black text-white shadow">
                <RotateCcw className="h-4 w-4" /> Make another
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={`flex min-h-[38px] items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-[13px] font-extrabold transition-colors ${
        on
          ? 'border-violet-600 bg-violet-600 text-white shadow-[0_3px_0_#4c1d95]'
          : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:shadow-[0_3px_0_#0f172a]'
      }`}
    >
      {children}
    </motion.button>
  );
}
