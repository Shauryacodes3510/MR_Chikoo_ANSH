import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { KIND_STYLE, W2LevelTag } from './W2Parts';

/**
 * World 2 "Tap Chikoo" mini game (type `w2_tap_game`, config key `tapGame`).
 * Two real-looking code lines set the game: `let time = 10;` and `let points = 1;`.
 * The kid can tap a number and type a new one (that's state!), then play: Chikoo jumps around,
 * every tap is an event that adds `points` to the score. Reach the target score to pass.
 */
export interface W2TapGameConfig {
  levelTag?: string;
  /** Score needed to win. Default 30. */
  target?: number;
  time?: number;
  points?: number;
}

type Key = 'time' | 'points';
const LIMITS: Record<Key, { min: number; max: number; note: string }> = {
  time: { min: 5, max: 30, note: 'how many seconds you play' },
  points: { min: 1, max: 10, note: 'points for each tap' },
};

const ARENA_H = 210;

export default function W2TapGame({ config, isChecked, onSelect }: {
  config?: W2TapGameConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const target = config?.target ?? 30;
  const [vals, setVals] = useState<Record<Key, number>>({ time: config?.time ?? 10, points: config?.points ?? 1 });
  const [editing, setEditing] = useState<Key | null>(null);
  const [draft, setDraft] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over' | 'won'>('ready');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(0);
  const [best, setBest] = useState(0);
  const [games, setGames] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [pops, setPops] = useState<{ id: number; x: number; y: number; n: number }[]>([]);
  const scoreRef = useRef(0);
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  const tick = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    timers.current.forEach(t => window.clearTimeout(t));
    if (tick.current) window.clearInterval(tick.current);
  }, []);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const locked = isChecked || phase === 'playing';

  const jump = () => setPos({ x: 12 + Math.random() * 76, y: 14 + Math.random() * 68 });

  const openEdit = (k: Key) => {
    if (locked) return;
    soundManager.play('click');
    haptic('tap');
    setDraft('');
    setErr(null);
    setEditing(e => (e === k ? null : k));
  };

  const saveEdit = () => {
    if (!editing) return;
    const { min, max } = LIMITS[editing];
    const n = Number(draft.trim());
    if (!/^\d{1,3}$/.test(draft.trim()) || n < min || n > max) {
      setErr(`Type a number from ${min} to ${max}.`);
      soundManager.play('incorrect');
      haptic('wrong');
      return;
    }
    soundManager.play('pop');
    setVals(v => ({ ...v, [editing]: n }));
    setEditing(null);
    setErr(null);
  };

  const end = () => {
    if (tick.current) window.clearInterval(tick.current);
    tick.current = null;
    const s = scoreRef.current;
    setBest(b => Math.max(b, s));
    setGames(g => g + 1);
    if (s >= target) {
      setPhase('won');
      soundManager.play('cheer');
      haptic('complete');
      confetti({ particleCount: 130, spread: 95, origin: { y: 0.55 } });
      if (!done.current) { done.current = true; onSelect(true); }
    } else {
      setPhase('over');
      soundManager.play('incorrect');
      haptic('wrong');
    }
  };

  const start = () => {
    if (locked) return;
    setEditing(null);
    soundManager.play('whoosh');
    haptic('tap');
    scoreRef.current = 0;
    setScore(0);
    setPops([]);
    jump();
    const endAt = Date.now() + vals.time * 1000;
    setLeft(vals.time);
    setPhase('playing');
    let lastJump = Date.now();
    tick.current = window.setInterval(() => {
      const now = Date.now();
      setLeft(Math.max(0, Math.ceil((endAt - now) / 1000)));
      if (now - lastJump > 900) { lastJump = now; jump(); }
      if (now >= endAt) end();
    }, 100);
  };

  const tap = () => {
    if (phase !== 'playing') return;
    scoreRef.current += vals.points;
    setScore(scoreRef.current);
    soundManager.play('pop');
    haptic('tap');
    const id = Date.now() + Math.random();
    setPops(p => [...p.slice(-4), { id, x: pos.x, y: pos.y, n: vals.points }]);
    timers.current.push(window.setTimeout(() => setPops(p => p.filter(q => q.id !== id)), 650));
    // Reaching the target wins right away.
    if (scoreRef.current >= target) { end(); return; }
    jump();
  };

  const st = KIND_STYLE.js;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      {/* The game's code */}
      <div className="rounded-2xl bg-[#111827] p-2 font-mono text-[12px] leading-[1.45] ring-1 ring-white/5">
        {(['time', 'points'] as Key[]).map(k => (
          <div key={k} className="rounded-lg px-1.5 py-[3px]">
            <div className="flex items-center gap-2">
              <span className={`shrink-0 rounded px-1 text-[9px] font-black ${st.pill}`}>{st.label}</span>
              <span className={`min-w-0 flex-1 ${st.text}`}>
                let {k} ={' '}
                <motion.button
                  type="button"
                  onClick={() => openEdit(k)}
                  disabled={locked}
                  animate={!locked && games > 0 && editing !== k ? { boxShadow: ['0 0 0 0 rgba(253,224,71,0)', '0 0 0 4px rgba(253,224,71,.35)', '0 0 0 0 rgba(253,224,71,0)'] } : {}}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className={`mx-0.5 inline-block min-h-[30px] min-w-[40px] rounded-lg bg-yellow-300/20 px-2 py-0.5 text-center text-[15px] font-bold text-yellow-100 underline decoration-yellow-300 decoration-dashed decoration-2 underline-offset-[3px] ${editing === k ? 'ring-2 ring-yellow-300' : ''}`}
                >
                  {vals[k]}
                </motion.button>
                ;
              </span>
            </div>
            <p className="ml-[34px] mt-0.5 font-sans text-[10.5px] font-bold leading-tight text-slate-400">↳ {LIMITS[k].note}</p>
          </div>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {editing && (
          <motion.div key={editing} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-black ${st.pill}`}>{editing}:</span>
              <input
                ref={inputRef}
                value={draft}
                onChange={e => { setDraft(e.target.value.slice(0, 3)); setErr(null); }}
                onKeyDown={e => { if (e.key === 'Enter') saveEdit(); }}
                inputMode="numeric"
                placeholder={`${LIMITS[editing].min} to ${LIMITS[editing].max}`}
                className={`min-h-[40px] min-w-0 flex-1 rounded-xl border-2 bg-white px-2.5 font-mono text-[14px] font-bold text-slate-900 outline-none placeholder:font-sans placeholder:text-slate-400 ${err ? 'border-rose-400' : 'border-violet-400'}`}
              />
              <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={saveEdit}
                className="min-h-[40px] shrink-0 rounded-xl bg-violet-600 px-3 text-[15px] font-black text-white shadow-[0_3px_0_#4c1d95]">
                ✓
              </motion.button>
            </div>
            {err && <p className="mt-1 text-[11.5px] font-bold text-rose-500">{err}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score bar */}
      <div className="mt-2 flex items-center justify-between px-1 text-[13px] font-black">
        <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-white">🎯 Win: {target}</span>
        <span className="text-slate-700 dark:text-white">Score: {score}</span>
        <span className={`rounded-full px-2.5 py-0.5 ${phase === 'playing' && left <= 3 ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100'}`}>
          ⏱ {phase === 'playing' ? left : vals.time}s
        </span>
      </div>

      {/* Arena */}
      <div className="relative mt-1.5 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-400 to-violet-500 ring-1 ring-white/10" style={{ height: ARENA_H }}>
        {phase === 'playing' ? (
          <>
            <motion.button
              type="button"
              onPointerDown={tap}
              animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="absolute h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 touch-none"
              aria-label="Tap Chikoo"
            >
              <img src="/w2/jump.webp" alt="" draggable={false} className="h-full w-full object-contain drop-shadow-lg" />
            </motion.button>
            <AnimatePresence>
              {pops.map(p => (
                <motion.span key={p.id} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -36 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute -translate-x-1/2 text-[18px] font-black text-yellow-200 drop-shadow"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                  +{p.n}
                </motion.span>
              ))}
            </AnimatePresence>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <img src={phase === 'won' ? '/w2/wow.webp' : '/w2/jump.webp'} alt="" className="h-20 w-20 object-contain" />
            <p className="text-[15px] font-black text-white drop-shadow">
              {phase === 'won' ? `You won! Score ${score} 🎉` : phase === 'over' ? `Time up! Score ${score}` : 'Tap Chikoo as fast as you can!'}
            </p>
            {phase === 'over' && (
              <p className="text-[12.5px] font-bold leading-snug text-white/90">
                {games >= 1 ? 'Psst… change the numbers in the code 😉' : ''}
              </p>
            )}
            {!isChecked && phase !== 'won' && (
              <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={start}
                className="mt-1 flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-5 text-[15px] font-black text-violet-700 shadow-[0_4px_0_rgba(0,0,0,.2)]">
                <Play className="h-4 w-4 fill-current" /> {phase === 'ready' ? 'Play' : 'Play again'}
              </motion.button>
            )}
          </div>
        )}
      </div>
      {best > 0 && <p className="mt-1 text-center text-[11.5px] font-bold text-slate-500 dark:text-slate-400">Your best: {best}</p>}
    </div>
  );
}
