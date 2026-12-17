import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Lightbulb, Target } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { liveDoc, swapToken, type LiveLine } from '../../../features/world2/liveCode';
import type { W2CodeFixConfig } from '../../../features/world2/w2Types';
import { KIND_STYLE, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Red -> Green" fixer (screen type `w2_code_fix`, config key `codeFix`).
 * One code line is broken (red). The kid taps a fix; the line is swapped in and the real
 * page re-renders, so a wrong fix visibly still doesn't work. Right fix -> green + confetti.
 * Typing mode (`answers`): the kid taps the red word and types the fix in its place.
 */

interface Props {
  config?: W2CodeFixConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

type Status = 'broken' | 'wrong' | 'fixed' | 'failed';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function W2CodeFix({ config, isChecked, onSelect }: Props) {
  const lines0: LiveLine[] = config?.lines || [];
  const fixLine = config?.fixLine ?? 0;
  const correct = config?.correct ?? '';
  const maxMisses = Math.max(0, config?.maxMisses ?? 1);
  const options = useMemo(() => shuffle(config?.options || []), [config]);

  const [current, setCurrent] = useState<string>(lines0[fixLine]?.code ?? '');
  const [status, setStatus] = useState<Status>('broken');
  const [misses, setMisses] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [shakeKey, setShakeKey] = useState(0);
  const [renderKey, setRenderKey] = useState(0);
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  // Typing mode
  const answers = config?.answers || [];
  const typed = answers.length > 0 && !!config?.badWord;
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [lastTyped, setLastTyped] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (typing) inputRef.current?.focus(); }, [typing]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  const lines = useMemo(() => lines0.map((l, i) => (i === fixLine ? { ...l, code: current } : l)), [lines0, fixLine, current]);
  const doc = useMemo(() => (config ? liveDoc(config.base, lines) : ''), [config, lines]);

  if (!config) return null;

  const locked = isChecked || done.current;

  const norm = (s: string) => s.trim().toLowerCase().replace(/;+$/, '').replace(/\(\)$/, '').trim();

  const submitTyped = () => {
    if (locked || !draft.trim()) return;
    const v = draft.trim();
    const ok = answers.some(a => norm(a) === norm(v));
    setLastTyped(ok ? answers[0] : v);
    setTyping(false);
    judge(swapToken(lines0[fixLine].code, config.badWord!, ok ? answers[0] : v), ok);
  };

  const pick = (opt: string) => judge(opt, opt.trim() === correct.trim());

  const judge = (opt: string, ok: boolean) => {
    if (locked) return;
    haptic('tap');
    setCurrent(opt);
    setRenderKey(k => k + 1);
    if (ok) {
      done.current = true;
      setStatus('fixed');
      soundManager.play('correct');
      haptic('correct');
      timers.current.push(window.setTimeout(() => confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, scalar: 0.85 }), 150));
      onSelect(true);
      return;
    }
    const n = misses + 1;
    setMisses(n);
    setTried(t => (t.includes(opt) ? t : [...t, opt]));
    setShakeKey(k => k + 1);
    soundManager.play('incorrect');
    haptic('wrong');
    if (n > maxMisses) {
      done.current = true;
      setStatus('failed');
      // Let the kid see the wrong page for a moment, then show the real fix.
      timers.current.push(
        window.setTimeout(() => {
          setCurrent(typed ? swapToken(lines0[fixLine].code, config.badWord!, answers[0]) : correct);
          if (typed) setLastTyped(answers[0]);
          setRenderKey(k => k + 1);
        }, 900),
      );
      onSelect(false);
    } else {
      setStatus('wrong');
    }
  };

  const green = status === 'fixed' || (status === 'failed' && current === correct);
  const red = !green;
  const glow = status === 'fixed' ? '#34d399' : status === 'failed' && green ? '#34d39988' : status === 'wrong' ? '#f87171' : undefined;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />

      {/* Goal */}
      <div className="mb-2 flex items-center gap-1.5 rounded-full border border-violet-300 bg-violet-50 px-3 py-1.5 dark:border-violet-700 dark:bg-violet-950/50">
        <Target className="h-3.5 w-3.5 shrink-0 text-violet-500 dark:text-violet-300" />
        <p className="min-w-0 text-[12px] font-extrabold leading-tight text-violet-800 dark:text-violet-100">{config.goal}</p>
      </div>
      {config.clue && !green && (
        <p className="mb-2 flex items-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-1.5 text-[12px] font-extrabold leading-tight text-amber-800 ring-1 ring-amber-400/50 dark:text-amber-200">
          <span>🔍</span>{config.clue}
        </p>
      )}

      {/* Editor */}
      <div className="rounded-2xl bg-[#111827] p-2 font-mono text-[11px] leading-[1.4] shadow-inner ring-1 ring-white/5">
        <div className="mb-1 flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        </div>
        {lines.map((ln, i) => {
          const st = KIND_STYLE[ln.kind];
          const isFix = i === fixLine;
          return (
            <motion.div
              key={isFix ? `fix-${shakeKey}` : i}
              animate={isFix && shakeKey > 0 && red ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className={`relative flex items-center gap-2 rounded-lg px-1.5 py-[3px] transition-colors ${
                isFix
                  ? green
                    ? 'my-0.5 bg-emerald-500/25 py-1.5 ring-2 ring-emerald-400 shadow-[0_0_14px_rgba(52,211,153,.45)]'
                    : 'my-0.5 bg-red-500/25 py-1.5 ring-2 ring-red-400'
                  : ''
              }`}
            >
              <span className={`shrink-0 rounded px-1 text-[9px] font-black ${st.pill}`}>{st.label}</span>
              <span className={`min-w-0 flex-1 break-all ${isFix ? (green ? 'text-emerald-200' : 'text-red-200') : st.text}`}>
                {isFix && typed && !green ? (
                  (() => {
                    const base = lines0[fixLine].code;
                    const at = base.indexOf(config.badWord!);
                    return (
                      <>
                        {base.slice(0, at)}
                        {typing ? (
                          <input
                            ref={inputRef}
                            value={draft}
                            onChange={e => setDraft(e.target.value.slice(0, 20))}
                            onKeyDown={e => { if (e.key === 'Enter') submitTyped(); }}
                            placeholder={config.badWord || '____'}
                            onFocus={e => { const el = e.currentTarget; const n = el.value.length; el.setSelectionRange(n, n); }}
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            className="mx-0.5 inline-block rounded-md border-2 border-white bg-white px-1 py-0 font-mono text-[12px] font-bold text-slate-900 outline-none placeholder:text-slate-400"
                            style={{ width: `${Math.max(5, draft.length + 1.5)}ch` }}
                          />
                        ) : (
                          <motion.button
                            type="button"
                            onClick={() => { if (locked) return; soundManager.play('click'); haptic('tap'); setDraft(lastTyped ?? config.badWord ?? ''); setTyping(true); }}
                            animate={{ boxShadow: ['0 0 0 0 rgba(248,113,113,0)', '0 0 0 4px rgba(248,113,113,.45)', '0 0 0 0 rgba(248,113,113,0)'] }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                            className="mx-0.5 inline-block min-h-[26px] min-w-[36px] rounded-md bg-red-500 px-1.5 py-[3px] text-center text-[12.5px] font-bold text-white underline decoration-white/70 decoration-wavy underline-offset-[3px]"
                          >
                            {lastTyped ?? config.badWord}
                          </motion.button>
                        )}
                        {base.slice(at + config.badWord!.length)}
                      </>
                    );
                  })()
                ) : isFix && !green && config.badWord && ln.code.includes(config.badWord) ? (
                  <>
                    {ln.code.slice(0, ln.code.indexOf(config.badWord))}
                    <span className="rounded bg-yellow-300/25 px-0.5 text-yellow-200 underline decoration-yellow-300 decoration-wavy decoration-2 underline-offset-[3px]">{config.badWord}</span>
                    {ln.code.slice(ln.code.indexOf(config.badWord) + config.badWord.length)}
                  </>
                ) : ln.code}
                {ln.note && <span className="block font-sans text-[10.5px] font-bold leading-tight text-slate-400">↳ {ln.note}</span>}
              </span>
              {isFix && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-sans text-[9px] font-black ${
                    green ? 'bg-emerald-400 text-emerald-950' : 'bg-red-500 text-white'
                  }`}
                >
                  {green ? '✓ fixed' : '⚠ broken'}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Page + fixes */}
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
            {status === 'fixed' && (
              <motion.span
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: -4 }}
                className="absolute -left-1 -top-1 rounded-xl bg-emerald-500 px-2 py-0.5 text-[11px] font-black text-white shadow-lg"
              >
                It works! ✨
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-[10.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {status === 'fixed' ? 'Fixed!' : status === 'failed' ? 'The right fix' : typed ? 'Fix it yourself' : 'Pick the fix'}
          </p>
          {typed && !locked && (
            <>
              <p className="rounded-xl bg-amber-400/15 px-2 py-1.5 text-[12px] font-extrabold leading-snug text-amber-800 ring-1 ring-amber-400/50 dark:text-amber-200">
                {typing ? <>⌨️ <span className="font-mono">{config.badWord}</span> has a mistake. Fix the spelling, then tap Fix it.</> : '👆 Tap the red word in the code.'}
              </p>
              <motion.button
                type="button"
                whileTap={typing && draft.trim() ? { scale: 0.95 } : undefined}
                onClick={submitTyped}
                disabled={!typing || !draft.trim()}
                className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl text-[15px] font-black text-white transition-all ${
                  typing && draft.trim() ? 'bg-gradient-to-br from-emerald-500 to-green-600 shadow-[0_4px_0_#166534]' : 'cursor-not-allowed bg-slate-400 opacity-50 dark:bg-slate-600'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" /> Fix it
              </motion.button>
            </>
          )}
          {!typed && options.map(opt => {
            const isRight = opt.trim() === correct.trim();
            const wasTried = tried.includes(opt);
            const showRight = isRight && (status === 'fixed' || status === 'failed');
            return (
              <motion.button
                key={opt}
                type="button"
                whileTap={locked ? undefined : { scale: 0.95 }}
                disabled={locked || wasTried}
                onClick={() => pick(opt)}
                className={`min-h-[38px] w-full rounded-xl border-2 px-2 py-1.5 text-left font-mono text-[10.5px] font-bold leading-snug break-all transition-colors ${
                  showRight
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : wasTried
                    ? 'border-red-300 bg-red-50 text-red-400 line-through opacity-70 dark:border-red-500/60 dark:bg-red-500/10 dark:text-red-300'
                    : locked
                    ? 'border-slate-200 bg-white text-slate-400 opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                    : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] active:translate-y-[2px] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
                }`}
              >
                {opt}
              </motion.button>
            );
          })}

          <AnimatePresence mode="wait">
            {status === 'wrong' && (
              <motion.div key="hint" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-2 py-1.5 dark:bg-amber-500/15">
                <Lightbulb className="mt-px h-3.5 w-3.5 shrink-0 text-amber-500" />
                <p className="text-[11px] font-bold leading-snug text-amber-800 dark:text-amber-200">
                  {typed && misses >= 2 && answers[0].length >= 3
                    ? `It starts with “${answers[0].slice(0, 2)}…”`
                    : config.hint || 'Still broken! Look closely at the red line.'}
                </p>
              </motion.div>
            )}
            {status === 'fixed' && (
              <motion.div key="ok" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <p className="text-[11px] font-bold leading-snug text-slate-600 dark:text-slate-300">Red to green! Try your page 👈</p>
              </motion.div>
            )}
            {status === 'failed' && (
              <motion.div key="fail" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-1.5">
                <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0 text-rose-500" />
                <p className="text-[11px] font-bold leading-snug text-slate-600 dark:text-slate-300">This is the line that makes it work.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
