import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Lock, Wrench } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { buildPageDoc, colorOf, type W2Choice } from '../../../features/world2/pageKit';
import type { PromptPartKey, W2PromptFixConfig } from '../../../features/world2/w2Types';
import { W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Fix the prompt" screen (screen type `w2_prompt_fix`, config key `promptFix`).
 *
 * A prompt is shown as coloured parts. Weak parts glow red. Tap one -> pick the clear
 * replacement. When every weak part is fixed, the "After" page unlocks next to the bland
 * "Before" page. Too many wrong picks -> the right fixes are shown and the screen fails.
 */

interface Props {
  config?: W2PromptFixConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

const PART_STYLE: Record<PromptPartKey, { label: string; seg: string; pill: string }> = {
  goal: { label: 'Goal', seg: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200', pill: 'bg-violet-500 text-white' },
  audience: { label: 'Who', seg: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200', pill: 'bg-sky-500 text-white' },
  style: { label: 'Style', seg: 'bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-200', pill: 'bg-pink-500 text-white' },
  content: { label: 'Content', seg: 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200', pill: 'bg-teal-500 text-white' },
  rules: { label: 'Rules', seg: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200', pill: 'bg-orange-500 text-white' },
};

const DEFAULT_PAGE: W2Choice = { topic: 'pet', color: 'blue', vibe: 'fun' };

/** What a vague prompt gets you: a plain, grey, generic page. */
const BLAND_DOC = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{margin:0;font-family:'Times New Roman',serif;background:#f3f4f6;color:#6b7280;text-align:center}
header{padding:12px;background:#d1d5db}h1{margin:0;font-size:17px;color:#374151;font-weight:normal}
.box{margin:14px auto;width:70%;height:70px;background:#e5e7eb;border:1px dashed #9ca3af;line-height:70px;font-size:11px}
p{font-size:11px;padding:0 14px;line-height:1.3}
button{font:inherit;font-size:11px;padding:3px 8px;border:1px solid #9ca3af;background:#e5e7eb;color:#374151}
</style></head><body><header><h1>Website</h1></header>
<div class="box">image</div>
<p>Welcome to my website. This is my website. Some text goes here.</p>
<button>Click here</button>
<p>Text text text.</p></body></html>`;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Status = 'play' | 'won' | 'lost';

export default function W2PromptFix({ config, isChecked, onSelect }: Props) {
  const segments = config?.segments ?? [];
  const page = config?.page || DEFAULT_PAGE;
  const maxMisses = config?.maxMisses ?? 1;
  const accent = colorOf(page.color).hex;

  const weakIdx = useMemo(() => segments.map((s, i) => (s.weak ? i : -1)).filter(i => i >= 0), [segments]);
  // Fix options are shuffled once per mount.
  const fixOrders = useMemo(
    () => segments.map(s => {
      const list = s.fixes ? [...s.fixes] : [];
      if (s.correctFix && !list.includes(s.correctFix)) list.push(s.correctFix);
      return shuffle(list);
    }),
    [config], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const afterDoc = useMemo(() => buildPageDoc(page, 'js'), [page.topic, page.color, page.vibe]); // eslint-disable-line react-hooks/exhaustive-deps

  const [fixed, setFixed] = useState<Record<number, string>>({});
  const [active, setActive] = useState<number | null>(null);
  const [tried, setTried] = useState<Set<string>>(new Set());
  const [shakes, setShakes] = useState<Record<string, number>>({});
  const [why, setWhy] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [status, setStatus] = useState<Status>('play');
  const finished = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const finish = (ok: boolean) => {
    if (finished.current) return;
    finished.current = true;
    onSelect(ok);
  };

  const frozen = isChecked || status !== 'play';
  const fixedCount = weakIdx.filter(i => fixed[i] !== undefined).length;

  const openSeg = (i: number) => {
    if (frozen || !segments[i]?.weak || fixed[i] !== undefined) return;
    soundManager.play('click');
    haptic('tap');
    setActive(i);
    setWhy(null);
    setTried(new Set());
  };

  const choose = (fix: string) => {
    if (frozen || active === null || finished.current) return;
    const seg = segments[active];
    if (!seg || tried.has(fix)) return;

    if (fix === seg.correctFix) {
      const next = { ...fixed, [active]: fix };
      setFixed(next);
      setWhy(null);
      setTried(new Set());
      const left = weakIdx.filter(i => next[i] === undefined);
      if (left.length === 0) {
        setActive(null);
        setStatus('won');
        soundManager.play('cheer');
        haptic('complete');
        later(() => confetti({ particleCount: 110, spread: 85, origin: { y: 0.6 } }), 300);
        finish(true);
      } else {
        soundManager.play('correct');
        haptic('correct');
        setActive(null);
        const nextWeak = left.find(i => i > active) ?? left[0];
        later(() => setActive(a => (a === null ? nextWeak : a)), 650);
      }
      return;
    }

    soundManager.play('incorrect');
    haptic('wrong');
    setShakes(s => ({ ...s, [fix]: (s[fix] || 0) + 1 }));
    setTried(s => new Set(s).add(fix));
    setWhy(seg.why || 'Still too vague. The AI would have to guess.');
    const m = misses + 1;
    setMisses(m);
    if (m > maxMisses) {
      setStatus('lost');
      setActive(null);
      finish(false);
    }
  };

  const unlocked = status !== 'play';
  const activeSeg = active !== null ? segments[active] : null;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      {/* The prompt, part by part. Weak parts glow red. */}
      <div className="mb-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-1 flex items-center justify-between px-0.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your prompt</span>
          <span className="text-[10px] font-black text-slate-500 dark:text-slate-400">
            Fixed {fixedCount}/{weakIdx.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {segments.map((s, i) => {
            const st = PART_STYLE[s.key];
            const isFixed = fixed[i] !== undefined;
            const isWeak = !!s.weak && !isFixed;
            const shownAnswer = status === 'lost' && isWeak;
            const text = isFixed ? fixed[i] : shownAnswer ? s.correctFix || s.text : s.text;
            const isActive = active === i;
            return (
              <motion.button
                key={i}
                type="button"
                onClick={() => openSeg(i)}
                disabled={frozen || !isWeak}
                animate={
                  isWeak && !shownAnswer && !frozen
                    ? { boxShadow: ['0 0 0 0 rgba(239,68,68,.55)', '0 0 0 6px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0)'] }
                    : { boxShadow: '0 0 0 0 rgba(0,0,0,0)' }
                }
                transition={isWeak && !shownAnswer ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }}
                className={`inline-flex min-h-[36px] max-w-full items-center gap-1.5 rounded-xl border-2 px-2 py-1 text-left text-[12.5px] font-bold leading-snug transition-colors ${
                  isFixed
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : shownAnswer
                    ? 'border-dashed border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200'
                    : isWeak
                    ? `border-red-500 bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-200 ${isActive ? 'ring-2 ring-yellow-300 ring-offset-1 ring-offset-white dark:ring-offset-slate-800' : ''}`
                    : `border-transparent ${st.seg}`
                }`}
              >
                <span className={`shrink-0 rounded px-1 text-[8.5px] font-black uppercase tracking-wider ${isWeak && !shownAnswer ? 'bg-red-500 text-white' : st.pill}`}>
                  {st.label}
                </span>
                <span className="min-w-0">{text}</span>
                {isFixed && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-300" />}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Fix picker */}
      <div className="min-h-[24px]">
        <AnimatePresence mode="wait">
          {activeSeg ? (
            <motion.div key={`a${active}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mb-2">
              <p className="mb-1 flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Wrench className="h-3 w-3" /> Make the {PART_STYLE[activeSeg.key].label} part clear:
              </p>
              <div className="space-y-1.5">
                {fixOrders[active!].map(f => {
                  const isTried = tried.has(f);
                  return (
                    <motion.button
                      key={`${f}-${shakes[f] || 0}`}
                      type="button"
                      onClick={() => choose(f)}
                      disabled={frozen || isTried}
                      animate={shakes[f] && isTried ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                      transition={{ duration: 0.4 }}
                      whileTap={!isTried ? { scale: 0.97 } : undefined}
                      className={`block min-h-[38px] w-full rounded-xl border-2 px-2.5 py-1.5 text-left text-[12.5px] font-bold leading-snug ${
                        isTried
                          ? 'border-red-400 bg-red-50 text-red-600 opacity-70 dark:bg-red-500/15 dark:text-red-300'
                          : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
                      }`}
                    >
                      {f}
                    </motion.button>
                  );
                })}
              </div>
              {why && (
                <motion.p key={why} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 rounded-lg bg-amber-100 px-2 py-1.5 text-[12px] font-bold leading-snug text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
                  🤔 {why}
                </motion.p>
              )}
            </motion.div>
          ) : status === 'won' ? (
            <motion.p key="won" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-2 text-center text-[14px] font-black text-emerald-600 dark:text-emerald-300">
              Clear prompt, great page! 🎉 Try the button 👇
            </motion.p>
          ) : status === 'lost' ? (
            <motion.p key="lost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-2 text-center text-[12.5px] font-extrabold leading-snug text-rose-500">
              Out of tries! The yellow parts show the clear fixes.
            </motion.p>
          ) : (
            <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-2 text-center text-[12.5px] font-extrabold text-slate-500 dark:text-slate-400">
              Tap a <span className="text-red-500">red</span> part to fix it 👆
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Before / After */}
      <div className="flex items-start justify-center gap-4">
        <div className="flex flex-col items-center">
          <span className="mb-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:bg-slate-700 dark:text-slate-300">Before</span>
          <W2Phone className="" doc={BLAND_DOC} width={104} height={150} scale={0.48} interactive={false} />
        </div>
        <div className="flex flex-col items-center">
          <span className={`mb-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${unlocked ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}`}>After</span>
          <div className="relative">
            <motion.div
              initial={false}
              animate={{ filter: unlocked ? 'blur(0px)' : 'blur(5px)', opacity: unlocked ? 1 : 0.7 }}
              transition={{ duration: 0.6 }}
            >
              <W2Phone className="" doc={afterDoc} width={104} height={150} scale={0.48} interactive={unlocked} glow={status === 'won' ? accent : undefined} />
            </motion.div>
            <AnimatePresence>
              {!unlocked && (
                <motion.div
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 1.4 }}
                  className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 shadow-lg">
                    <Lock className="h-4 w-4 text-white" />
                  </span>
                  <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-black text-white">
                    {weakIdx.length - fixedCount} to fix
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
