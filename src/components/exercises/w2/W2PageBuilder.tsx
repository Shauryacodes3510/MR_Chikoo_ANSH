import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import {
  W2_COLORS, W2_TOPICS, W2_VIBES, buildPageDoc, codeLinesFor, colorOf, loadLastBuild, promptFor,
  saveLastBuild, sameChoice,
  type W2Choice, type W2Color, type W2Stage, type W2Topic, type W2Vibe,
} from '../../../features/world2/pageKit';
import { W2CodePanel, W2LayerTracker, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Build with AI" screen (screen type `w2_page_builder`).
 *
 *   free:  pick what / colour / vibe -> Build -> the code types out -> the page grows
 *          HTML (plain) -> CSS (styled) -> JS (the button works). Always correct.
 *   remix: starts from the kid's last build; only the vibe can change. Changed code
 *          lines are highlighted, so the kid sees that the look lives in CSS.
 *   match: a target page is shown; build the same page in `maxTries` tries.
 *
 * Screen data:
 *   { "type": "w2_page_builder", "question": "...",
 *     "pageBuilder": { "mode": "free" | "remix" | "match", "levelTag": "LEVEL 2 · BUILD IT",
 *                      "target": { "topic": "cricket", "color": "purple", "vibe": "cool" }, "maxTries": 2 } }
 */

export interface W2PageBuilderConfig {
  mode?: 'free' | 'remix' | 'match';
  levelTag?: string;
  target?: W2Choice;
  maxTries?: number;
}

interface Props {
  config?: W2PageBuilderConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

type Phase = 'pick' | 'build' | 'done';
const DEFAULT_BASE: W2Choice = { topic: 'pet', color: 'blue', vibe: 'fun' };
const TYPE_MS = 14;

export default function W2PageBuilder({ config, isChecked, onSelect }: Props) {
  const mode = config?.mode || 'free';
  const maxTries = Math.max(1, config?.maxTries ?? 2);
  const target = config?.target;
  const base = useMemo<W2Choice>(() => (mode === 'remix' ? loadLastBuild() || DEFAULT_BASE : DEFAULT_BASE), [mode]);

  const [topic, setTopic] = useState<W2Topic | null>(mode === 'remix' ? base.topic : null);
  const [color, setColor] = useState<W2Color | null>(mode === 'remix' ? base.color : null);
  const [vibe, setVibe] = useState<W2Vibe | null>(null);
  const [phase, setPhase] = useState<Phase>('pick');
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<W2Stage | null>(null);
  const [tries, setTries] = useState(0);
  const [miss, setMiss] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const choice: W2Choice | null = topic && color && vibe ? { topic, color, vibe } : null;
  const remixBlocked = mode === 'remix' && vibe === base.vibe;
  const canBuild = !!choice && !remixBlocked && !isChecked;
  const lines = useMemo(() => (choice ? codeLinesFor(choice) : []), [choice?.topic, choice?.color, choice?.vibe]);
  const totalChars = lines.reduce((s, l) => s + l.code.length, 0);
  const changed = useMemo(() => {
    if (mode !== 'remix' || !choice) return [];
    const before = codeLinesFor(base);
    return lines.map((l, i) => (l.code !== before[i]?.code ? i : -1)).filter(i => i >= 0);
  }, [mode, base, lines, choice]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const pick = (fn: () => void) => {
    if (isChecked || phase !== 'pick') return;
    soundManager.play('pop');
    haptic('tap');
    setMiss(null);
    fn();
  };

  const build = () => {
    if (!canBuild || !choice) return;
    soundManager.play('whoosh');
    haptic('tap');
    setPhase('build');
    setStage(null);
    setTyped(0);
    // Code types out, then the page grows layer by layer.
    const typeMs = Math.min(2200, totalChars * TYPE_MS);
    const steps = 24;
    for (let i = 1; i <= steps; i++) later(() => setTyped(Math.ceil((totalChars * i) / steps)), (typeMs * i) / steps);
    later(() => { setStage('html'); soundManager.play('pop'); }, typeMs + 250);
    later(() => { setStage('css'); soundManager.play('flash'); }, typeMs + 1250);
    later(() => { setStage('js'); soundManager.play('pop'); }, typeMs + 2250);
    later(() => finish(choice), typeMs + 2700);
  };

  const finish = (c: W2Choice) => {
    setPhase('done');
    if (mode !== 'match') {
      saveLastBuild(c);
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.65 }, scalar: 0.8 });
      onSelect(true);
      return;
    }
    const nextTries = tries + 1;
    setTries(nextTries);
    if (target && sameChoice(c, target)) {
      saveLastBuild(c);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
      onSelect(true);
      return;
    }
    haptic('wrong');
    const wrong = target ? (['topic', 'color', 'vibe'] as const).filter(k => c[k] !== target[k]).length : 1;
    if (nextTries >= maxTries) {
      setMiss(`So close! ${wrong} thing${wrong > 1 ? 's were' : ' was'} different.`);
      onSelect(false);
    } else {
      setMiss(`Almost! ${wrong} thing${wrong > 1 ? 's are' : ' is'} different. ${maxTries - nextTries} try left.`);
    }
  };

  const retry = () => {
    if (isChecked) return;
    soundManager.play('click');
    setPhase('pick');
    setStage(null);
    setTyped(0);
  };

  const accent = choice ? colorOf(choice.color).hex : '#7c3aed';
  const matched = mode === 'match' && phase === 'done' && target && choice && sameChoice(choice, target);

  return (
    <div className="w-full max-w-[400px] mx-auto select-none">
      <W2LevelTag text={config?.levelTag} />

      {mode === 'match' && target && phase === 'pick' && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 p-2.5 dark:border-violet-700 dark:bg-violet-950/40">
          <W2Phone className="" doc={buildPageDoc(target, 'js')} width={104} height={160} scale={0.47} interactive={false} />
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-violet-600 dark:text-violet-300">Your mission</p>
            <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Build this exact page</p>
            <div className="mt-1.5 flex gap-1">
              {Array.from({ length: maxTries }, (_, i) => (
                <span key={i} className={`h-2 w-6 rounded-full ${i < tries ? 'bg-rose-400' : 'bg-violet-300 dark:bg-violet-600'}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* The prompt writes itself from the kid's choices. */}
      <div className="mb-3 flex items-start gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
        <p className="min-h-[20px] text-[13.5px] font-bold text-slate-700 dark:text-slate-100">
          {topic || color || vibe ? promptFor({ topic: topic || undefined, color: color || undefined, vibe: vibe || undefined }) : <span className="text-slate-400">Your prompt appears here…</span>}
          {phase === 'pick' && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse bg-violet-500" />}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'pick' ? (
          <motion.div key="pick" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
            <Row label="What?" locked={mode === 'remix'}>
              {W2_TOPICS.map(t => (
                <Chip key={t.id} on={topic === t.id} locked={mode === 'remix'} onClick={() => pick(() => setTopic(t.id))}>
                  <span className="text-base leading-none">{t.emoji}</span> {t.label}
                </Chip>
              ))}
            </Row>
            <Row label="Colour" locked={mode === 'remix'}>
              {W2_COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  disabled={mode === 'remix'}
                  onClick={() => pick(() => setColor(c.id))}
                  className={`h-9 w-9 rounded-full border-[3px] transition-transform ${color === c.id ? 'scale-110 border-slate-900 dark:border-white' : 'border-white dark:border-slate-700'} ${mode === 'remix' && color !== c.id ? 'opacity-30' : ''}`}
                  style={{ background: c.hex, boxShadow: color === c.id ? `0 0 0 3px ${c.hex}55` : undefined }}
                />
              ))}
            </Row>
            <Row label="Vibe">
              {W2_VIBES.map(v => (
                <Chip key={v.id} on={vibe === v.id} dim={mode === 'remix' && v.id === base.vibe} onClick={() => pick(() => setVibe(v.id))}>
                  <span className="text-base leading-none">{v.emoji}</span> {v.label}
                  {mode === 'remix' && v.id === base.vibe && <span className="text-[9px] font-black opacity-70">(now)</span>}
                </Chip>
              ))}
            </Row>
            {miss && <p className="text-center text-[12.5px] font-extrabold text-rose-500">{miss}</p>}
            {remixBlocked && <p className="text-center text-[12px] font-bold text-amber-600">Pick a different vibe to remix it!</p>}
            <motion.button
              type="button"
              whileTap={canBuild ? { scale: 0.96 } : undefined}
              onClick={build}
              disabled={!canBuild}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black text-white transition-all ${
                canBuild ? 'shadow-[0_5px_0_rgba(0,0,0,.25)]' : 'cursor-not-allowed opacity-40'
              }`}
              style={{ background: canBuild ? `linear-gradient(135deg, ${accent}, #7c3aed)` : '#94a3b8' }}
            >
              <Wand2 className="h-5 w-5" /> {mode === 'remix' ? 'Remix it' : 'Build it'}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div key="build" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
            <W2CodePanel compact lines={lines} typedChars={typed} highlight={phase === 'done' ? changed : []} />
            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                {stage ? (
                  <motion.div key={stage} initial={{ opacity: 0.4, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
                    <W2Phone doc={buildPageDoc(choice!, stage)} width={150} height={232} scale={0.68} glow={phase === 'done' ? accent : undefined} interactive={stage === 'js'} />
                  </motion.div>
                ) : (
                  <div className="flex h-[246px] w-[164px] items-center justify-center rounded-[28px] bg-slate-900">
                    <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}>
                      <Sparkles className="h-8 w-8 text-violet-400" />
                    </motion.span>
                  </div>
                )}
                {stage === 'html' && phase === 'build' && <Callout>Plain! Only HTML</Callout>}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
                <W2LayerTracker vertical stage={stage} />
                {phase === 'done' && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    {mode === 'match' && !matched ? (
                      <>
                        <p className="text-[12.5px] font-extrabold leading-snug text-rose-500">{miss}</p>
                        {!isChecked && (
                          <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-sm font-black text-white shadow">
                            <RotateCcw className="h-4 w-4" /> Try again
                          </button>
                        )}
                      </>
                    ) : (
                      <p className="text-[12.5px] font-extrabold leading-snug text-slate-600 dark:text-slate-300">
                        {mode === 'remix' ? 'Same page, new look! Only the CSS lines changed.' : mode === 'match' ? 'Perfect match! 🎯' : 'You built it! Tap the button on your page 👈'}
                      </p>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, locked, children }: { label: string; locked?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label} {locked && <Lock className="h-3 w-3" />}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ on, locked, dim, onClick, children }: { on: boolean; locked?: boolean; dim?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={locked ? undefined : { scale: 0.92 }}
      disabled={locked}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-[13px] font-extrabold transition-colors ${
        on
          ? 'border-violet-600 bg-violet-600 text-white shadow-[0_3px_0_#4c1d95]'
          : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:shadow-[0_3px_0_#0f172a]'
      } ${locked && !on ? 'opacity-30' : ''} ${dim && !on ? 'opacity-60' : ''}`}
    >
      {children}
    </motion.button>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute -top-1 right-1 rotate-3 rounded-xl bg-orange-500 px-2.5 py-1 text-[11px] font-black text-white shadow-lg"
    >
      {children}
    </motion.div>
  );
}
