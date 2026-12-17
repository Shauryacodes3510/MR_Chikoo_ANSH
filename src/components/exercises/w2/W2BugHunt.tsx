import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bug, CheckCircle2, Lightbulb, Play, RotateCcw, Search, Timer } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { liveDoc, swapToken, type LiveBase, type LiveLine } from '../../../features/world2/liveCode';
import { KIND_STYLE, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Bug Hunt" (screen type `w2_bug_hunt`, config key `bugHunt`).
 * A few lines of the kid's Quiz App with hidden bugs (no red marks) and a timer.
 * Tap a line you think is broken: a bug turns red and a box opens to type the fix;
 * a line that is fine shakes and costs 5 seconds. Fix every bug before time runs out.
 * Time up -> "Try again" (a fresh run). After 2 lost runs the bugs are shown and the screen fails.
 * The phone preview is the real page (liveDoc), so every fix really changes it.
 */

export interface W2BugHuntBug {
  /** Index in `lines`. */
  line: number;
  /** The broken text inside that line (first occurrence), e.g. "buttn". */
  bad: string;
  /** Accepted fixes (case, quotes and a trailing `;` are ignored); the first is canonical. */
  answers: string[];
  /** Shown after a wrong fix. */
  hint?: string;
}

export interface W2BugHuntConfig {
  levelTag?: string;
  /** Mission line, e.g. "Find the 3 bugs in your Quiz App!". */
  goal?: string;
  base: LiveBase;
  lines: LiveLine[];
  bugs: W2BugHuntBug[];
  /** Seconds per run. Default 60. */
  time?: number;
}

interface Props {
  config?: W2BugHuntConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

type Phase = 'ready' | 'hunt' | 'lost' | 'won' | 'failed';
type BugState = 'hidden' | 'found' | 'fixed';

const PENALTY_MS = 5000;
const MAX_RUNS = 2;

const CHIKOO: Record<string, string> = {
  think: '/w2/think.webp',
  explain: '/w2/explain.webp',
  wow: '/w2/wow.webp',
  thumbs: '/w2/thumbs.webp',
  jump: '/w2/jump.webp',
  wave: '/w2/wave.webp',
};

const norm = (s: string) =>
  s.trim().toLowerCase().replace(/^["'`]+|["'`]+$/g, '').replace(/;+$/, '').replace(/\(\)$/, '').trim();

const DEFAULT_HINT: Record<LiveLine['kind'], string> = {
  html: 'Check the spelling of the tag. Look at the end of the line!',
  css: 'The browser only knows real colour words. Check the spelling!',
  js: 'Check the spelling. Computers need it exactly right!',
};

export default function W2BugHunt({ config, isChecked, onSelect }: Props) {
  const lines0: LiveLine[] = config?.lines || [];
  const bugs: W2BugHuntBug[] = config?.bugs || [];
  const totalMs = Math.max(10, config?.time ?? 60) * 1000;

  const [phase, setPhase] = useState<Phase>('ready');
  const [bugState, setBugState] = useState<BugState[]>(() => bugs.map(() => 'hidden'));
  const [misses, setMisses] = useState<number[]>(() => bugs.map(() => 0));
  const [active, setActive] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [leftMs, setLeftMs] = useState(totalMs);
  const [lostRuns, setLostRuns] = useState(0);
  const [shake, setShake] = useState<{ line: number; n: number }>({ line: -1, n: 0 });
  const [pops, setPops] = useState<number[]>([]);
  const [fixShake, setFixShake] = useState(0);
  const [renderKey, setRenderKey] = useState(0);
  const [chikoo, setChikoo] = useState<{ img: keyof typeof CHIKOO; text: string }>({
    img: 'think',
    text: `${bugs.length} bugs are hiding in your Quiz App! Can you catch them? 🐞`,
  });

  const done = useRef(false);
  const endAt = useRef(0);
  const tick = useRef<number | null>(null);
  const timers = useRef<number[]>([]);
  const lostRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const bugAtLine = useMemo(() => {
    const m = new Map<number, number>();
    bugs.forEach((b, i) => m.set(b.line, i));
    return m;
  }, [bugs]);

  const stopTick = useCallback(() => {
    if (tick.current) window.clearInterval(tick.current);
    tick.current = null;
  }, []);

  useEffect(() => () => {
    stopTick();
    timers.current.forEach(t => window.clearTimeout(t));
  }, [stopTick]);

  useEffect(() => { if (active !== null) inputRef.current?.focus(); }, [active, fixShake]);

  const reveal = phase === 'failed';

  // The real page: fixed bugs (or all bugs, once revealed) are swapped for the right word.
  const lines = useMemo<LiveLine[]>(
    () =>
      lines0.map((ln, li) => {
        const bi = bugAtLine.get(li);
        if (bi === undefined) return ln;
        const b = bugs[bi];
        return bugState[bi] === 'fixed' || reveal ? { ...ln, code: swapToken(ln.code, b.bad, b.answers[0] ?? b.bad) } : ln;
      }),
    [lines0, bugs, bugAtLine, bugState, reveal],
  );
  const doc = useMemo(() => (config ? liveDoc(config.base, lines) : ''), [config, lines]);

  const finish = (ok: boolean) => {
    if (done.current) return;
    done.current = true;
    onSelect(ok);
  };

  const timeUp = () => {
    stopTick();
    setActive(null);
    setLeftMs(0);
    const n = lostRef.current + 1;
    lostRef.current = n;
    setLostRuns(n);
    soundManager.play('incorrect');
    haptic('wrong');
    if (n >= MAX_RUNS) {
      setPhase('failed');
      setRenderKey(k => k + 1);
      setChikoo({ img: 'wave', text: 'These were the bugs. Now you know where they hide! 🔍' });
      finish(false);
    } else {
      setPhase('lost');
      setChikoo({ img: 'think', text: 'Time up! ⏰ The bugs are still there. One more try?' });
    }
  };
  // The interval reads the latest timeUp through a ref (no stale state).
  const timeUpRef = useRef(timeUp);
  timeUpRef.current = timeUp;

  const startRun = () => {
    if (isChecked || done.current) return;
    soundManager.play('whoosh');
    haptic('tap');
    setBugState(bugs.map(() => 'hidden'));
    setMisses(bugs.map(() => 0));
    setActive(null);
    setDraft('');
    setPops([]);
    setRenderKey(k => k + 1);
    endAt.current = Date.now() + totalMs;
    setLeftMs(totalMs);
    setPhase('hunt');
    setChikoo({ img: 'explain', text: 'Look at the phone. What looks wrong? Tap that line! 👆' });
    stopTick();
    tick.current = window.setInterval(() => {
      const rem = endAt.current - Date.now();
      setLeftMs(Math.max(0, rem));
      if (rem <= 0) timeUpRef.current();
    }, 200);
  };

  const locked = isChecked || done.current || phase !== 'hunt';

  const tapLine = (li: number) => {
    if (locked) return;
    const bi = bugAtLine.get(li);
    if (bi === undefined) {
      // Not a bug: shake and lose 5 seconds.
      endAt.current -= PENALTY_MS;
      setLeftMs(Math.max(0, endAt.current - Date.now()));
      setShake(s => ({ line: li, n: s.n + 1 }));
      const id = Date.now() + Math.random();
      setPops(p => [...p.slice(-3), id]);
      timers.current.push(window.setTimeout(() => setPops(p => p.filter(x => x !== id)), 900));
      soundManager.play('incorrect');
      haptic('wrong');
      setChikoo({ img: 'think', text: 'That line is fine! −5 seconds ⏱' });
      if (endAt.current - Date.now() <= 0) timeUp();
      return;
    }
    if (bugState[bi] === 'fixed') return;
    if (bugState[bi] === 'hidden') {
      soundManager.play('pop');
      haptic('correct');
      setBugState(s => s.map((x, k) => (k === bi ? 'found' : x)));
      setChikoo({ img: 'wow', text: `Bug found! 🐞 Now type the fix for “${bugs[bi].bad}”.` });
    } else {
      soundManager.play('click');
      haptic('tap');
    }
    if (active !== bi) setDraft(bugs[bi].bad);
    setActive(bi);
  };

  const submitFix = () => {
    if (locked || active === null || !draft.trim()) return;
    const b = bugs[active];
    const ok = b.answers.some(a => norm(a) === norm(draft));
    if (!ok) {
      setMisses(m => m.map((x, k) => (k === active ? x + 1 : x)));
      setFixShake(n => n + 1);
      soundManager.play('incorrect');
      haptic('wrong');
      setChikoo({ img: 'think', text: 'Still broken! Read the hint and try again.' });
      return;
    }
    const next = bugState.map((x, k) => (k === active ? 'fixed' : x)) as BugState[];
    setBugState(next);
    setActive(null);
    setDraft('');
    setRenderKey(k => k + 1);
    const left = next.filter(x => x !== 'fixed').length;
    if (left === 0) {
      stopTick();
      setPhase('won');
      soundManager.play('cheer');
      haptic('complete');
      setChikoo({ img: 'jump', text: 'ALL bugs squashed! You are a real Bug Hunter! 🏆' });
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.55 } });
      timers.current.push(window.setTimeout(() => confetti({ particleCount: 70, spread: 120, origin: { y: 0.35 }, scalar: 0.8 }), 350));
      finish(true);
    } else {
      soundManager.play('correct');
      haptic('correct');
      setChikoo({ img: 'thumbs', text: `Squashed! 🔨 ${left} more ${left === 1 ? 'bug' : 'bugs'} to go. Test it in the phone!` });
    }
  };

  if (!config) return null;

  const fixedCount = bugState.filter(x => x === 'fixed').length;
  const secs = Math.ceil(leftMs / 1000);
  const pct = Math.max(0, Math.min(1, leftMs / totalMs));
  const lowTime = phase === 'hunt' && secs <= 10;
  const glow = phase === 'won' ? '#34d399' : phase === 'failed' ? '#fbbf24' : undefined;
  const activeBug = active !== null ? bugs[active] : null;
  const activeMiss = active !== null ? misses[active] : 0;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />

      {/* Chikoo + speech bubble */}
      <div className="mb-2 flex items-end gap-2">
        <motion.img
          key={chikoo.img}
          src={CHIKOO[chikoo.img]}
          alt="Chikoo"
          draggable={false}
          initial={{ scale: 0.8, rotate: -6 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16 }}
          className="h-14 w-14 shrink-0 object-contain drop-shadow"
        />
        <motion.div
          key={chikoo.text}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-1 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 border-violet-200 bg-white px-3 py-1.5 text-[12.5px] font-extrabold leading-snug text-slate-700 shadow-sm dark:border-violet-700 dark:bg-slate-800 dark:text-slate-100"
        >
          {chikoo.text}
        </motion.div>
      </div>

      {/* Timer + bug counter */}
      <div className="mb-1.5 flex items-center gap-2">
        <div className="relative flex min-w-0 flex-1 items-center gap-1.5">
          <motion.span
            animate={lowTime ? { scale: [1, 1.12, 1] } : { scale: 1 }}
            transition={lowTime ? { duration: 0.6, repeat: Infinity } : undefined}
            className={`flex h-[30px] shrink-0 items-center gap-1 rounded-full px-2.5 text-[13px] font-black tabular-nums ${
              lowTime ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100'
            }`}
          >
            <Timer className="h-3.5 w-3.5" /> {phase === 'ready' ? Math.round(totalMs / 1000) : secs}s
          </motion.span>
          <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${lowTime ? 'bg-rose-500' : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'}`}
              style={{ width: `${(phase === 'ready' ? 1 : pct) * 100}%` }}
            />
          </div>
          <AnimatePresence>
            {pops.map(id => (
              <motion.span
                key={id}
                initial={{ opacity: 1, y: 0, scale: 0.8 }}
                animate={{ opacity: 0, y: -22, scale: 1.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85 }}
                className="pointer-events-none absolute left-2 top-0 text-[15px] font-black text-rose-500 drop-shadow"
              >
                −5s
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 items-center gap-0.5" aria-label={`${fixedCount} of ${bugs.length} bugs fixed`}>
          {bugs.map((_, i) => {
            const st = bugState[i] === 'fixed' ? 'fixed' : reveal ? 'reveal' : bugState[i];
            return (
              <motion.span
                key={`${i}-${st}`}
                initial={st === 'fixed' ? { scale: 0.3, rotate: -30 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-full text-[15px] ${
                  st === 'fixed'
                    ? 'bg-emerald-500 text-white'
                    : st === 'found'
                    ? 'bg-rose-500 text-white'
                    : st === 'reveal'
                    ? 'bg-amber-400 text-amber-950'
                    : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
                }`}
              >
                {st === 'fixed' ? '✓' : st === 'hidden' ? '?' : '🐞'}
              </motion.span>
            );
          })}
        </div>
      </div>

      {/* Editor */}
      <div className="relative">
        <div
          className={`rounded-2xl bg-[#111827] p-2 font-mono text-[11px] leading-[1.4] shadow-inner ring-1 ring-white/5 transition-[filter] ${
            phase === 'ready' || phase === 'lost' ? 'blur-[3px]' : ''
          }`}
        >
          <div className="mb-1 flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
            <span className="ml-auto font-sans text-[9.5px] font-black uppercase tracking-wider text-slate-500">quiz-app</span>
          </div>
          {lines0.map((ln, li) => {
            const st = KIND_STYLE[ln.kind];
            const bi = bugAtLine.get(li);
            const b = bi !== undefined ? bugs[bi] : null;
            const bs: BugState = bi !== undefined ? bugState[bi] : 'hidden';
            const isFound = !!b && bs === 'found' && !reveal;
            const isFixed = !!b && bs === 'fixed';
            const isReveal = !!b && reveal && !isFixed;
            const isActive = bi !== undefined && bi === active && isFound;
            // Only lines without a bug shake (a bug line keeps its key so its input stays focused).
            const shaking = bi === undefined && shake.line === li && shake.n > 0;
            const at = b ? ln.code.indexOf(b.bad) : -1;
            return (
              <motion.div
                key={bi === undefined ? `l-${li}-${shake.line === li ? shake.n : 0}` : `l-${li}`}
                role="button"
                tabIndex={locked ? -1 : 0}
                onClick={() => tapLine(li)}
                onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !isActive) { e.preventDefault(); tapLine(li); } }}
                animate={shaking ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}
                className={`my-0.5 flex min-h-[32px] w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors ${
                  isFixed
                    ? 'bg-emerald-500/25 ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.4)]'
                    : isReveal
                    ? 'bg-amber-400/20 ring-2 ring-amber-400'
                    : isFound
                    ? 'bg-red-500/25 ring-2 ring-red-400'
                    : !locked
                    ? 'cursor-pointer hover:bg-white/10 active:bg-white/15'
                    : ''
                }`}
              >
                <span className={`shrink-0 rounded px-1 text-[9px] font-black ${st.pill}`}>{st.label}</span>
                <span className={`min-w-0 flex-1 break-all ${isFixed ? 'text-emerald-200' : isFound ? 'text-red-200' : isReveal ? 'text-amber-100' : st.text}`}>
                  {isFound && at >= 0 ? (
                    <>
                      {ln.code.slice(0, at)}
                      {isActive ? (
                        <input
                          ref={inputRef}
                          value={draft}
                          onChange={e => setDraft(e.target.value.slice(0, 20))}
                          onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') submitFix(); }}
                          onClick={e => e.stopPropagation()}
                          placeholder={activeBug?.bad || '____'}
                          onFocus={e => { const el = e.currentTarget; const n = el.value.length; el.setSelectionRange(n, n); }}
                          autoCapitalize="off"
                          autoCorrect="off"
                          autoComplete="off"
                          spellCheck={false}
                          aria-label={`Type the fix for ${b!.bad}`}
                          className="mx-0.5 inline-block rounded-md border-2 border-white bg-white px-1 py-0 font-mono text-[12px] font-bold text-slate-900 outline-none placeholder:text-slate-400"
                          style={{ width: `${Math.max(5, draft.length + 1.5)}ch` }}
                        />
                      ) : (
                        <span className="mx-0.5 inline-block rounded-md bg-red-500 px-1.5 py-[2px] text-[12px] font-bold text-white underline decoration-white/70 decoration-wavy underline-offset-[3px]">
                          {b!.bad}
                        </span>
                      )}
                      {ln.code.slice(at + b!.bad.length)}
                    </>
                  ) : isFixed || isReveal ? (
                    lines[li].code
                  ) : (
                    ln.code
                  )}
                  {isReveal && (
                    <span className="block font-sans text-[10.5px] font-bold leading-tight text-amber-300">
                      🐞 was “{b!.bad}” → “{b!.answers[0]}”
                    </span>
                  )}
                </span>
                {isFixed && (
                  <span className="shrink-0 rounded-md bg-emerald-400 px-1.5 py-0.5 font-sans text-[9px] font-black text-emerald-950">✓ fixed</span>
                )}
                {isFound && !isActive && (
                  <span className="shrink-0 rounded-md bg-red-500 px-1.5 py-0.5 font-sans text-[9px] font-black text-white">🐞 bug</span>
                )}
              </motion.div>
            );
          })}

          {/* Fix row for the open bug */}
          <AnimatePresence initial={false}>
            {activeBug && phase === 'hunt' && (
              <motion.div
                key={`fix-${active}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 flex items-center gap-1.5 font-sans">
                  <motion.p
                    key={`hint-${fixShake}`}
                    animate={fixShake ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="min-w-0 flex-1 text-[11.5px] font-bold leading-snug text-slate-300"
                  >
                    {activeMiss === 0 ? (
                      <>⌨️ <span className="font-mono text-red-300">{activeBug.bad}</span> has a mistake. Fix the spelling!</>
                    ) : (
                      <span className="flex items-start gap-1 text-amber-300">
                        <Lightbulb className="mt-px h-3.5 w-3.5 shrink-0" />
                        {activeMiss >= 2 && (activeBug.answers[0]?.length ?? 0) >= 3
                          ? `It starts with “${activeBug.answers[0].slice(0, 2)}…”`
                          : activeBug.hint || DEFAULT_HINT[lines0[activeBug.line]?.kind ?? 'html']}
                      </span>
                    )}
                  </motion.p>
                  <motion.button
                    type="button"
                    whileTap={draft.trim() ? { scale: 0.93 } : undefined}
                    onClick={submitFix}
                    disabled={!draft.trim()}
                    className={`flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl px-3 text-[13px] font-black text-white transition-all ${
                      draft.trim() ? 'bg-gradient-to-br from-emerald-500 to-green-600 shadow-[0_3px_0_#166534]' : 'cursor-not-allowed bg-slate-600 opacity-60'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Fix
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Start / try again cover */}
        <AnimatePresence>
          {(phase === 'ready' || phase === 'lost') && !isChecked && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-slate-900/55 px-4 text-center"
            >
              {phase === 'ready' ? (
                <>
                  <p className="text-[14px] font-black leading-snug text-white drop-shadow">
                    🔍 {bugs.length} bugs are hiding. No red marks!
                  </p>
                  <p className="text-[11.5px] font-bold leading-snug text-white/85">
                    Tap a broken line, then type the fix. A wrong tap costs 5 seconds.
                  </p>
                </>
              ) : (
                <p className="text-[14px] font-black leading-snug text-white drop-shadow">⏰ Time up! New run, fresh clock.</p>
              )}
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={startRun}
                className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 px-5 text-[15px] font-black text-white shadow-[0_4px_0_#4c1d95]"
              >
                {phase === 'ready' ? <Play className="h-4 w-4 fill-current" /> : <RotateCcw className="h-4 w-4" />}
                {phase === 'ready' ? 'Start the hunt' : 'Try again'}
              </motion.button>
              {phase === 'lost' && (
                <p className="text-[11px] font-bold text-white/80">Last try! Run {lostRuns + 1} of {MAX_RUNS}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Phone + side panel */}
      <div className="mt-2.5 flex items-start gap-2.5">
        <motion.div
          key={renderKey}
          initial={renderKey ? { opacity: 0.35, scale: 0.97 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative shrink-0"
        >
          <W2Phone className="" doc={doc} width={150} height={214} scale={0.64} glow={glow} interactive />
          <AnimatePresence>
            {phase === 'won' && (
              <motion.span
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: -4 }}
                className="absolute -left-1 -top-1 rounded-xl bg-emerald-500 px-2 py-0.5 text-[11px] font-black text-white shadow-lg"
              >
                Bug-free! ✨
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
          {config.goal && phase !== 'won' && phase !== 'failed' && (
            <p className="flex items-start gap-1.5 text-[11.5px] font-extrabold leading-snug text-violet-700 dark:text-violet-200">
              <Search className="mt-px h-3.5 w-3.5 shrink-0" />
              {config.goal}
            </p>
          )}

          {phase === 'hunt' && (
            <div className="rounded-xl bg-amber-400/15 px-2 py-1.5 text-[11.5px] font-bold leading-snug text-amber-800 ring-1 ring-amber-400/50 dark:text-amber-200">
              <p>👀 Look at the phone</p>
              <p>🤔 Guess the builder</p>
              <p>🔨 Fix the line</p>
              <p>👆 Test it in the phone</p>
            </div>
          )}

          <AnimatePresence>
            {phase === 'won' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.15 }}
                className="flex flex-col items-center gap-1 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-300 to-orange-400 px-2 py-2.5 text-center shadow-[0_4px_0_#b45309]"
              >
                <motion.span
                  animate={{ rotate: [0, -12, 12, -8, 8, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.2 }}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[28px] shadow-inner"
                >
                  🐞
                </motion.span>
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-900">Badge unlocked</p>
                <p className="text-[16px] font-black leading-none text-amber-950">Bug Hunter</p>
                <p className="text-[10.5px] font-bold text-amber-900">{Math.max(0, secs)}s left on the clock</p>
              </motion.div>
            )}
          </AnimatePresence>

          {phase === 'failed' && (
            <div className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-2 py-1.5 dark:bg-amber-500/15">
              <Bug className="mt-px h-3.5 w-3.5 shrink-0 text-amber-600" />
              <p className="text-[11.5px] font-bold leading-snug text-amber-800 dark:text-amber-200">
                The yellow lines were the bugs. The phone shows the fixed app. Try it!
              </p>
            </div>
          )}

          {(phase === 'ready' || phase === 'lost') && (
            <p className="text-[11.5px] font-bold leading-snug text-slate-500 dark:text-slate-400">
              {phase === 'ready' ? '👈 This is your app with bugs. Tap around in the phone first!' : `Bugs fixed last run: ${fixedCount}/${bugs.length}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
