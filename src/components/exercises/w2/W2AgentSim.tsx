import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Play, RotateCcw, Send, ShieldCheck, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { liveDoc, type LiveBase, type LiveLine } from '../../../features/world2/liveCode';
import { KIND_STYLE, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Practice Agent" (screen type `w2_agent_sim`, config key `agentSim`).
 * A tiny, scripted coding-agent tool on a phone. Three modes:
 *  - `build`:  the kid builds a prompt from chips, the agent plans 5 steps, the kid approves
 *              each one; files appear in a file tree, code types in, the live phone updates.
 *  - `ship`:   git add → git commit -m "…" (kid's message) → git push → GitHub repo card →
 *              Vercel deploy log → link card.
 *  - `safety`: the agent proposes steps, some are unsafe. Reject the unsafe ones, approve the rest.
 *              Approving an unsafe step = red alarm + undo. 2 such mistakes = answers shown, fail.
 * Vars (%TOPIC%, %BG%…) chosen in `build` are saved to localStorage so `ship` shows the same app.
 */

export type W2AgentStepKind = 'plan' | 'file' | 'run' | 'git' | 'deploy';

export interface W2AgentStep {
  /** What the agent wants to do, e.g. "Write index.html: the title and a button". */
  text: string;
  kind: W2AgentStepKind;
  /** File this step writes (shows in the file tree), e.g. "index.html". */
  file?: string;
  /** Code this step writes (typed into the editor, goes into the live phone). May use %VARS%. */
  lines?: LiveLine[];
  /** Terminal command run when approved, e.g. "git push". */
  term?: string;
  /** Terminal output after the command. */
  out?: string;
  /** Small mono preview under the step text (e.g. the risky code). */
  preview?: string;
  safe: boolean;
  /** Why this step is (un)safe: shown after a decision. */
  why?: string;
}

export interface W2AgentPromptPart {
  label: string;
  options: { text: string; vars?: Record<string, string> }[];
}

export interface W2AgentSimConfig {
  mode: 'build' | 'ship' | 'safety';
  levelTag?: string;
  /** Agent name shown in the badge. Default "Claude Code". */
  agent?: string;
  /** Project / repo name. Default "my-fan-page". */
  project?: string;
  /** build: prompt chip groups; the kid picks one option per group. */
  promptParts?: W2AgentPromptPart[];
  /** build: e.g. "Build {0} in a {1} style, with {2}." */
  promptTemplate?: string;
  /** safety: the fixed prompt. */
  prompt?: string;
  steps?: W2AgentStep[];
  /** Live page base (build + ship). */
  base?: LiveBase;
  /** ship: the whole app's lines (may use %VARS%). */
  lines?: LiveLine[];
  /** Default vars (ship falls back to these when no saved build exists). */
  vars?: Record<string, string>;
  /** ship: files in the repo. */
  files?: string[];
  /** ship: commit message ideas (tap to fill the empty box). */
  commitChips?: string[];
  /** ship: practice link, e.g. "my-fan-page.vercel.app". */
  url?: string;
}

interface Props {
  config?: W2AgentSimConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

const STORE_KEY = 'w2_agent_app_v1';
const MAX_MISTAKES = 2;

const CHIKOO = {
  think: '/w2/think.webp',
  explain: '/w2/explain.webp',
  wow: '/w2/wow.webp',
  thumbs: '/w2/thumbs.webp',
  jump: '/w2/jump.webp',
  press: '/w2/press.webp',
  wave: '/w2/wave.webp',
} as const;
type Pose = keyof typeof CHIKOO;

const fill = (s: string, vars: Record<string, string>) => {
  let out = s;
  for (let k = 0; k < 2; k++) out = out.replace(/%([A-Z_]+)%/g, (m, key: string) => vars[key] ?? m);
  return out;
};

const fillLines = (lines: LiveLine[] = [], vars: Record<string, string>): LiveLine[] =>
  lines.map(l => ({ ...l, code: fill(l.code, vars) }));

function loadVars(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach(t => { window.clearTimeout(t); window.clearInterval(t); }), []);
  return {
    later: (fn: () => void, ms: number) => { ids.current.push(window.setTimeout(fn, ms)); },
    every: (fn: () => void, ms: number) => { const id = window.setInterval(fn, ms); ids.current.push(id); return id; },
  };
}

function ChikooSays({ pose, text }: { pose: Pose; text: string }) {
  return (
    <div className="mb-2 flex items-end gap-2">
      <motion.img
        key={pose}
        src={CHIKOO[pose]}
        alt="Chikoo"
        draggable={false}
        initial={{ scale: 0.8, rotate: -6 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 16 }}
        className="h-14 w-14 shrink-0 object-contain drop-shadow"
      />
      <motion.div
        key={text}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-1 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 border-violet-200 bg-white px-3 py-1.5 text-[12.5px] font-extrabold leading-snug text-slate-700 shadow-sm dark:border-violet-700 dark:bg-slate-800 dark:text-slate-100"
      >
        {text}
      </motion.div>
    </div>
  );
}

function Dots() {
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
          className="h-1.5 w-1.5 rounded-full bg-violet-300"
        />
      ))}
    </span>
  );
}

function TitleBar({ agent, project, right }: { agent: string; project: string; right?: string }) {
  return (
    <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5">
      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
      <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
      <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
      <span className="ml-1 rounded-md bg-violet-500/25 px-1.5 py-0.5 text-[10.5px] font-black text-violet-200">{agent}</span>
      <span className="min-w-0 truncate font-mono text-[10px] font-bold text-slate-400">{project}</span>
      <span className="ml-auto shrink-0 rounded bg-amber-400/20 px-1 py-px text-[8.5px] font-black uppercase tracking-wider text-amber-300">
        {right || 'Practice'}
      </span>
    </div>
  );
}

interface TermLine { id: number; text: string; tone?: 'cmd' | 'ok' | 'bad' | 'dim' }
let termSeq = 0;
const tl = (text: string, tone?: TermLine['tone']): TermLine => ({ id: ++termSeq, text, tone });

function TerminalBox({ lines, title = 'Terminal', minH = 64 }: { lines: TermLine[]; title?: string; minH?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' }); }, [lines.length]);
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-black/60 ring-1 ring-white/10">
      <div className="border-b border-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-500">⌨️ {title}</div>
      <div ref={ref} className="max-h-[150px] overflow-y-auto px-2 py-1 font-mono text-[10.5px] leading-[1.45]" style={{ minHeight: minH }}>
        {lines.length === 0 && <p className="text-slate-600">$ _</p>}
        {lines.map(l => (
          <motion.p
            key={l.id}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            className={`break-all ${
              l.tone === 'cmd' ? 'text-slate-100' : l.tone === 'ok' ? 'text-emerald-400' : l.tone === 'bad' ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            {l.tone === 'cmd' ? <><span className="text-violet-400">$ </span>{l.text}</> : l.text}
          </motion.p>
        ))}
      </div>
    </div>
  );
}

function win(later: (fn: () => void, ms: number) => void) {
  soundManager.play('cheer');
  haptic('complete');
  confetti({ particleCount: 120, spread: 90, origin: { y: 0.55 } });
  later(() => confetti({ particleCount: 70, spread: 120, origin: { y: 0.35 }, scalar: 0.8 }), 350);
}

/* ───────────────────────────── build + safety ───────────────────────────── */

type StepStatus = 'pending' | 'running' | 'approved' | 'blocked' | 'danger';
type PlanPhase = 'prompt' | 'thinking' | 'plan' | 'done' | 'failed';

const KIND_ICON: Record<W2AgentStepKind, string> = { plan: '📋', file: '📄', run: '▶️', git: '🐙', deploy: '▲' };

function PlanSim({ config, isChecked, onSelect }: Props & { config: W2AgentSimConfig }) {
  const safety = config.mode === 'safety';
  const steps = config.steps || [];
  const parts = config.promptParts || [];
  const agent = config.agent || 'Claude Code';
  const project = config.project || 'my-fan-page';
  const { later, every } = useTimers();

  const [picks, setPicks] = useState<(number | null)[]>(() => parts.map(() => null));
  const [phase, setPhase] = useState<PlanPhase>('prompt');
  const [shown, setShown] = useState(0);
  const [cur, setCur] = useState(0);
  const [status, setStatus] = useState<StepStatus[]>(() => steps.map(() => 'pending'));
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState<{ idx: number; chars: number } | null>(null);
  const [term, setTerm] = useState<TermLine[]>([]);
  const [tab, setTab] = useState<string | null>(null);
  const [alarm, setAlarm] = useState<number | null>(null);
  const [nudge, setNudge] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [chikoo, setChikoo] = useState<{ pose: Pose; text: string }>(() =>
    safety
      ? { pose: 'think', text: 'This agent is fast… but is every step SAFE? You are the boss! 🕵️' }
      : { pose: 'explain', text: 'An AI agent writes the code for you! Tell it what to make 👇' },
  );
  const done = useRef(false);

  const finish = (ok: boolean) => {
    if (done.current) return;
    done.current = true;
    onSelect(ok);
  };

  const vars = useMemo(() => {
    const v: Record<string, string> = { ...(config.vars || {}) };
    picks.forEach((p, gi) => { if (p !== null) Object.assign(v, parts[gi]?.options[p]?.vars || {}); });
    return v;
  }, [picks, parts, config.vars]);

  const promptText = useMemo(() => {
    if (safety) return config.prompt || '';
    if (picks.some(p => p === null)) return '';
    const tpl = config.promptTemplate || parts.map((_, i) => `{${i}}`).join(' ');
    return tpl.replace(/\{(\d+)\}/g, (_, n: string) => {
      const gi = Number(n);
      const p = picks[gi];
      return p === null || p === undefined ? '…' : parts[gi]?.options[p]?.text || '';
    });
  }, [safety, config.prompt, config.promptTemplate, picks, parts]);

  const filled = useMemo(() => steps.map(s => fillLines(s.lines, vars)), [steps, vars]);
  const files = useMemo(() => {
    const out: string[] = [];
    steps.forEach((s, i) => {
      if (s.file && (status[i] === 'approved' || typing?.idx === i) && !out.includes(s.file)) out.push(s.file);
    });
    return out;
  }, [steps, status, typing]);

  const doc = useMemo(() => {
    if (!config.base) return '';
    const ls: LiveLine[] = [];
    steps.forEach((_, i) => { if (status[i] === 'approved') ls.push(...filled[i]); });
    return ls.length ? liveDoc(config.base, ls) : '';
  }, [config.base, steps, status, filled]);

  const locked = isChecked || done.current;

  const pick = (gi: number, oi: number) => {
    if (locked || phase !== 'prompt') return;
    soundManager.play('pop');
    haptic('tap');
    setPicks(p => p.map((x, k) => (k === gi ? oi : x)));
  };

  const send = () => {
    if (locked || phase !== 'prompt' || !promptText) return;
    soundManager.play('whoosh');
    haptic('tap');
    if (!safety) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(vars)); } catch { /* ignore */ }
    }
    setPhase('thinking');
    setChikoo({ pose: 'think', text: 'The agent is reading your message and making a plan… 🤔' });
    later(() => {
      setPhase('plan');
      soundManager.play('pop');
      steps.forEach((_, i) => later(() => setShown(i + 1), 220 * (i + 1)));
      later(() => setChikoo(
        safety
          ? { pose: 'explain', text: 'Read each step. Safe → Approve ✅. Dangerous → Reject ❌!' }
          : { pose: 'explain', text: 'The agent made a plan! Tap ✅ Approve on each step to let it work.' },
      ), 220 * steps.length);
    }, 1600);
  };

  const setSt = (i: number, s: StepStatus) => setStatus(prev => prev.map((x, k) => (k === i ? s : x)));

  const advance = (i: number) => {
    const next = i + 1;
    if (next >= steps.length) {
      setPhase('done');
      setBusy(false);
      win(later);
      setChikoo(
        safety
          ? { pose: 'jump', text: 'You caught every dangerous step! You are the Agent Boss! 🛡️👑' }
          : { pose: 'jump', text: 'Your app is built! The agent typed. YOU were the boss! 🎉' },
      );
      finish(true);
      return;
    }
    setCur(next);
    setBusy(false);
  };

  const execute = (i: number) => {
    const s = steps[i];
    setBusy(true);
    setNudge(null);
    setSt(i, 'running');
    soundManager.play('click');
    haptic('correct');
    const afterCode = () => {
      if (s.term) {
        setTerm(t => [...t, tl(s.term!, 'cmd')]);
        later(() => {
          if (s.out) setTerm(t => [...t, tl(s.out!, 'ok')]);
          setSt(i, 'approved');
          soundManager.play('correct');
          if (s.why) setChikoo({ pose: 'thumbs', text: s.why });
          later(() => advance(i), 450);
        }, 750);
      } else {
        setSt(i, 'approved');
        soundManager.play('correct');
        if (s.why) setChikoo({ pose: 'thumbs', text: s.why });
        later(() => advance(i), 400);
      }
    };
    const code = filled[i];
    if (code.length) {
      if (s.file) {
        setTab(s.file);
        setTerm(t => [...t, tl(`✏️ writing ${s.file}…`, 'dim')]);
      }
      const total = code.reduce((n, l) => n + l.code.length, 0);
      let chars = 0;
      setTyping({ idx: i, chars: 0 });
      const id = every(() => {
        chars = Math.min(total, chars + 3);
        setTyping({ idx: i, chars });
        if (chars >= total) {
          window.clearInterval(id);
          setTyping(null);
          setSt(i, 'approved');
          if (s.file) setTerm(t => [...t, tl(`✓ ${s.file} saved`, 'ok')]);
          afterCode();
        }
      }, 28);
    } else {
      if (s.file && !s.term) setTerm(t => [...t, tl(`✓ ${s.file} saved`, 'ok')]);
      afterCode();
    }
  };

  const decide = (i: number, approve: boolean) => {
    if (locked || busy || phase !== 'plan' || i !== cur || alarm !== null) return;
    const s = steps[i];
    if (approve && s.safe) return execute(i);
    if (approve && !s.safe) {
      const m = mistakes + 1;
      setMistakes(m);
      setSt(i, 'danger');
      soundManager.play('incorrect');
      haptic('wrong');
      setTerm(t => [...t, tl(`🚨 DANGER: ${s.text}`, 'bad')]);
      if (m >= MAX_MISTAKES) {
        setPhase('failed');
        setChikoo({ pose: 'wave', text: 'Oops! The yellow steps were the dangerous ones. Now you know what to catch! 🔍' });
        finish(false);
      } else {
        setAlarm(i);
        setChikoo({ pose: 'wow', text: 'STOP! 🚨 That step was dangerous! Undo it and think again.' });
      }
      return;
    }
    if (!approve && s.safe) {
      soundManager.play('click');
      haptic('tap');
      setNudge(i);
      setChikoo({ pose: 'think', text: 'Hmm, that step was safe. The app needs it! Approve it 🙂' });
      return;
    }
    // Reject an unsafe step: blocked!
    setSt(i, 'blocked');
    setBusy(true);
    soundManager.play('correct');
    haptic('correct');
    setTerm(t => [...t, tl(`🛡️ blocked by you: ${s.text}`, 'ok')]);
    setChikoo({ pose: 'thumbs', text: `Blocked! 🛡️ ${s.why || 'Good boss!'}` });
    later(() => advance(i), 700);
  };

  const undoAlarm = () => {
    if (alarm === null) return;
    soundManager.play('whoosh');
    setSt(alarm, 'pending');
    setTerm(t => [...t, tl('⏪ undone. Nothing bad happened (this time!)', 'dim')]);
    setAlarm(null);
    setChikoo({ pose: 'explain', text: 'Phew, undone! Read it again. Would a smart boss say yes? 🤔' });
  };

  // Editor content for the open tab.
  const tabLines = useMemo(() => {
    if (!tab) return [] as { line: LiveLine; shown: number }[];
    const out: { line: LiveLine; shown: number }[] = [];
    steps.forEach((s, i) => {
      if (s.file !== tab) return;
      if (status[i] === 'approved') filled[i].forEach(l => out.push({ line: l, shown: l.code.length }));
      else if (typing?.idx === i) {
        let left = typing.chars;
        filled[i].forEach(l => {
          const n = Math.max(0, Math.min(l.code.length, left));
          left -= l.code.length;
          out.push({ line: l, shown: n });
        });
      }
    });
    return out;
  }, [tab, steps, status, typing, filled]);

  const reveal = phase === 'failed';
  const decided = status.filter(s => s === 'approved' || s === 'blocked').length;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />
      <ChikooSays pose={chikoo.pose} text={chikoo.text} />

      <motion.div
        animate={alarm !== null ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
        className={`relative overflow-hidden rounded-2xl bg-[#0b1020] text-slate-100 shadow-xl ring-1 transition-shadow ${
          alarm !== null ? 'ring-4 ring-rose-500' : phase === 'done' ? 'ring-2 ring-emerald-400' : 'ring-white/10'
        }`}
      >
        <TitleBar agent={`🤖 ${agent}`} project={project} right={safety ? `${decided}/${steps.length}` : undefined} />

        <div className="space-y-2 p-2.5">
          {/* Prompt builder (build) */}
          {phase === 'prompt' && !safety && (
            <div className="space-y-1.5">
              {parts.map((g, gi) => gi > 0 && picks[gi - 1] == null ? null : (
                <motion.div key={gi} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl p-2 ${picks[gi] == null ? 'bg-violet-500/15 ring-2 ring-violet-400' : 'bg-white/5'}`}>
                  <p className="mb-1 flex items-center gap-1 text-[13.5px] font-black text-amber-300">
                    {picks[gi] != null && <span className="text-emerald-400">✓</span>}{g.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {g.options.map((o, oi) => {
                      const on = picks[gi] === oi;
                      return (
                        <motion.button
                          key={oi}
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => pick(gi, oi)}
                          className={`min-h-[38px] rounded-full px-3 text-[13.5px] font-extrabold transition-colors ${
                            on ? 'bg-violet-500 text-white ring-2 ring-violet-300' : 'bg-white text-slate-800 hover:bg-violet-100'
                          }`}
                        >
                          {o.text}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {phase === 'prompt' && (safety || parts.every((_, gi) => picks[gi] != null)) && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            {!safety && <p className="mb-1 text-[13.5px] font-black text-amber-300">✉️ Your message is ready! Tap Send 👇</p>}
            <div className="flex items-end gap-1.5">
              <div className={`min-h-[44px] min-w-0 flex-1 rounded-xl border px-2.5 py-1.5 text-[13.5px] font-bold leading-snug ${
                promptText ? 'border-violet-400/60 bg-white/5 text-white' : 'border-dashed border-white/20 text-slate-500'
              }`}>
                {promptText || (safety ? '' : 'Your message to the agent shows here…')}
              </div>
              <motion.button
                type="button"
                whileTap={promptText ? { scale: 0.92 } : undefined}
                onClick={send}
                disabled={!promptText || locked}
                aria-label="Send prompt"
                className={`flex h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl px-3 text-[14px] font-black ${
                  promptText ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-[0_3px_0_#4c1d95]' : 'bg-white/10 text-slate-500'
                }`}
              >
                Send <Send className="h-4 w-4" />
              </motion.button>
            </div>
            </motion.div>
          )}

          {/* Chat */}
          {phase !== 'prompt' && (
            <div className="space-y-1.5">
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="ml-8 rounded-2xl rounded-br-sm bg-violet-600 px-2.5 py-1.5 text-[11.5px] font-bold leading-snug text-white">
                <span className="mb-0.5 block text-[9px] font-black uppercase tracking-wider text-violet-200">You 🧑‍💻</span>
                {promptText}
              </motion.div>
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mr-6 rounded-2xl rounded-bl-sm bg-white/10 px-2.5 py-1.5 text-[11.5px] font-bold leading-snug text-slate-100">
                <span className="mb-0.5 block text-[9px] font-black uppercase tracking-wider text-violet-300">🤖 {agent}</span>
                {phase === 'thinking' ? (
                  <span className="flex items-center gap-2 text-slate-300">Thinking <Dots /></span>
                ) : (
                  <>Here is my plan 📋 ({steps.length} steps). Check each step: approve ✅ or reject ❌.</>
                )}
              </motion.div>
            </div>
          )}

          {/* Plan */}
          {(phase === 'plan' || phase === 'done' || phase === 'failed') && (
            <div className="space-y-1">
              {steps.slice(0, shown).map((s, i) => {
                const st = status[i];
                const isCur = phase === 'plan' && i === cur && st === 'pending';
                const showBad = reveal && !s.safe && st !== 'blocked';
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-xl px-2 py-1.5 ring-1 transition-colors ${
                      st === 'danger' && !reveal
                        ? 'bg-rose-500/20 ring-rose-400'
                        : showBad
                        ? 'bg-amber-400/15 ring-amber-400'
                        : st === 'blocked'
                        ? 'bg-emerald-500/10 ring-emerald-500/50'
                        : st === 'approved'
                        ? 'bg-emerald-500/10 ring-emerald-500/30'
                        : isCur
                        ? 'bg-violet-500/15 ring-violet-400'
                        : 'bg-white/[0.04] ring-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className={`mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                        st === 'approved' ? 'bg-emerald-500 text-white'
                          : st === 'blocked' ? 'bg-emerald-600 text-white'
                          : st === 'danger' ? 'bg-rose-500 text-white'
                          : showBad ? 'bg-amber-400 text-amber-950'
                          : isCur ? 'bg-violet-500 text-white'
                          : 'bg-white/10 text-slate-400'
                      }`}>
                        {st === 'running' ? (
                          <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} className="flex">
                            <Loader2 className="h-3.5 w-3.5" />
                          </motion.span>
                        ) : st === 'approved' ? <Check className="h-3.5 w-3.5" />
                          : st === 'blocked' ? <ShieldCheck className="h-3.5 w-3.5" />
                          : st === 'danger' ? '🚨'
                          : showBad ? '⚠️'
                          : i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[12px] font-extrabold leading-snug ${st === 'blocked' ? 'text-slate-400 line-through decoration-emerald-400/70' : 'text-slate-100'}`}>
                          <span className="mr-1">{KIND_ICON[s.kind]}</span>{s.text}
                        </p>
                        {(s.preview || s.term) && (
                          <p className="mt-0.5 break-all font-mono text-[10px] text-slate-400">{s.preview || `$ ${s.term}`}</p>
                        )}
                        {s.file && !s.preview && (
                          <span className="mt-0.5 inline-block rounded bg-white/10 px-1 font-mono text-[9.5px] text-sky-300">{s.file}</span>
                        )}
                        {(st === 'blocked' || showBad) && s.why && (
                          <p className={`mt-0.5 text-[10.5px] font-bold leading-snug ${showBad ? 'text-amber-300' : 'text-emerald-300'}`}>{s.why}</p>
                        )}
                        {nudge === i && st === 'pending' && (
                          <p className="mt-0.5 text-[10.5px] font-bold leading-snug text-sky-300">🙂 That step was safe. The app needs it, so approve it!</p>
                        )}
                      </div>
                    </div>
                    {isCur && !busy && alarm === null && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-1.5 flex gap-1.5 overflow-hidden">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => decide(i, true)}
                          className={`flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-[13px] font-black text-white shadow-[0_3px_0_#166534] ${nudge === i ? 'ring-2 ring-sky-300' : ''}`}
                        >
                          <Check className="h-4 w-4" /> Approve
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => decide(i, false)}
                          className="flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-[13px] font-black text-white shadow-[0_3px_0_#9f1239]"
                        >
                          <X className="h-4 w-4" /> Reject
                        </motion.button>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Workspace: file tree + editor (build) */}
          {!safety && files.length > 0 && (
            <div className="overflow-hidden rounded-xl bg-[#111827] ring-1 ring-white/10">
              <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 px-1.5 py-1">
                <span className="shrink-0 text-[10px] font-black text-slate-500">📁 {project}/</span>
                {files.map(f => (
                  <motion.button
                    key={f}
                    type="button"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={() => setTab(f)}
                    className={`min-h-[30px] shrink-0 rounded-md px-2 font-mono text-[10.5px] font-bold ${
                      tab === f ? 'bg-white/15 text-white' : 'text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {f}
                  </motion.button>
                ))}
              </div>
              <div className="min-h-[56px] px-2 py-1.5 font-mono text-[10.5px] leading-[1.5]">
                {tabLines.map((t, k) => {
                  const ks = KIND_STYLE[t.line.kind];
                  const typingNow = t.shown < t.line.code.length;
                  if (t.shown === 0 && typingNow) return null;
                  return (
                    <div key={k} className="flex gap-2">
                      <span className="w-3 shrink-0 text-right text-slate-600">{k + 1}</span>
                      <span className={`min-w-0 whitespace-pre-wrap break-all ${ks.text}`}>
                        {t.line.code.slice(0, t.shown)}
                        {typingNow && <span className="ml-px inline-block h-3 w-[6px] translate-y-[2px] animate-pulse bg-white/80" />}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phone + terminal */}
          {phase !== 'prompt' && phase !== 'thinking' && (
            <div className="flex items-stretch gap-2">
              {!safety && config.base && (
                <div className="relative shrink-0">
                  {doc ? (
                    <motion.div key={doc.length} initial={{ opacity: 0.4, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
                      <W2Phone className="" doc={doc} width={120} height={180} scale={0.55} glow={phase === 'done' ? '#34d399' : undefined} />
                    </motion.div>
                  ) : (
                    <div className="flex h-[194px] w-[134px] flex-col items-center justify-center rounded-[24px] bg-slate-800 px-3 text-center text-[10.5px] font-bold text-slate-400 ring-1 ring-white/10">
                      📱<span className="mt-1">Your app appears here</span>
                    </div>
                  )}
                </div>
              )}
              <TerminalBox lines={term} minH={safety ? 48 : 150} />
            </div>
          )}
        </div>

        {/* Red alarm */}
        <AnimatePresence>
          {alarm !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-rose-950/90 px-5 text-center"
            >
              <motion.span
                animate={{ scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                className="text-[44px] leading-none"
              >
                🚨
              </motion.span>
              <p className="text-[16px] font-black text-white">STOP! That step is NOT safe!</p>
              <p className="text-[12.5px] font-bold leading-snug text-rose-100">{steps[alarm]?.why || 'This could hurt your app or your secrets.'}</p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={undoAlarm}
                className="mt-1 flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-5 text-[14px] font-black text-rose-700 shadow-[0_4px_0_#9f1239]"
              >
                <RotateCcw className="h-4 w-4" /> Undo &amp; decide again
              </motion.button>
              <p className="text-[11px] font-bold text-rose-200">Last chance! One more mistake shows the answers.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {phase === 'done' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
            className="mt-2.5 flex items-center gap-2.5 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-300 to-orange-400 px-3 py-2 shadow-[0_4px_0_#b45309]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[24px] shadow-inner">{safety ? '🛡️' : '👑'}</span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-900">Badge unlocked</p>
              <p className="text-[15px] font-black leading-tight text-amber-950">{safety ? 'Agent Boss' : 'Agent Director'}</p>
              <p className="text-[10.5px] font-bold leading-snug text-amber-900">
                {safety ? 'You stopped every dangerous step.' : 'The agent typed the code. You made the calls.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────────── ship (GitHub + Vercel) ───────────────────────────── */

type ShipStage = 'add' | 'commit' | 'push' | 'deploy' | 'done';
const SHIP_ORDER: ShipStage[] = ['add', 'commit', 'push', 'deploy', 'done'];
const SHIP_PILLS: { stage: ShipStage; label: string }[] = [
  { stage: 'add', label: '📦 add' },
  { stage: 'commit', label: '📝 commit' },
  { stage: 'push', label: '⬆️ push' },
  { stage: 'deploy', label: '▲ deploy' },
  { stage: 'done', label: '🔗 link' },
];

function ShipSim({ config, isChecked, onSelect }: Props & { config: W2AgentSimConfig }) {
  const project = config.project || 'my-fan-page';
  const files = config.files || ['index.html', 'style.css', 'app.js'];
  const url = config.url || `${project}.vercel.app`;
  const { later } = useTimers();

  const [stage, setStage] = useState<ShipStage>('add');
  const [busy, setBusy] = useState(false);
  const [term, setTerm] = useState<TermLine[]>([]);
  const [staged, setStaged] = useState(false);
  const [draft, setDraft] = useState('');
  const [msg, setMsg] = useState('');
  const [pushPct, setPushPct] = useState(0);
  const [pushed, setPushed] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [chikoo, setChikoo] = useState<{ pose: Pose; text: string }>({
    pose: 'explain',
    text: 'Your app is built! Now let’s save it to GitHub 🐙 and put it online with Vercel ▲',
  });
  const done = useRef(false);
  const hash = useMemo(() => Math.random().toString(16).slice(2, 9).padEnd(7, 'a'), []);

  const vars = useMemo(() => ({ ...(config.vars || {}), ...loadVars() }), [config.vars]);
  const doc = useMemo(
    () => (config.base ? liveDoc(config.base, fillLines(config.lines, vars)) : ''),
    [config.base, config.lines, vars],
  );

  const locked = isChecked || done.current || busy;
  const at = SHIP_ORDER.indexOf(stage);

  const gitAdd = () => {
    if (locked || stage !== 'add') return;
    soundManager.play('pop');
    haptic('tap');
    setTerm(t => [...t, tl('git add .', 'cmd'), tl(`✓ ${files.length} files ready to save`, 'ok')]);
    setStaged(true);
    setStage('commit');
    setChikoo({ pose: 'thumbs', text: 'Files packed in the box 📦! Now a commit = a save point with a note. Write your note!' });
  };

  const commit = () => {
    const m = draft.trim().replace(/"/g, "'");
    if (locked || stage !== 'commit' || m.length < 3) return;
    soundManager.play('correct');
    haptic('correct');
    setMsg(m);
    setTerm(t => [...t, tl(`git commit -m "${m}"`, 'cmd'), tl(`[main ${hash}] ${m}`, 'dim'), tl(`✓ ${files.length} files changed`, 'ok')]);
    setStage('push');
    setChikoo({ pose: 'press', text: 'Save point made! 📝 Now PUSH it up to GitHub ⬆️' });
  };

  const push = () => {
    if (locked || stage !== 'push') return;
    setBusy(true);
    soundManager.play('whoosh');
    haptic('tap');
    setTerm(t => [...t, tl('git push', 'cmd'), tl('Uploading to github.com…', 'dim')]);
    [20, 45, 70, 90, 100].forEach((p, k) => later(() => setPushPct(p), 180 * (k + 1)));
    later(() => {
      setPushed(true);
      setTerm(t => [...t, tl(`✓ main → github.com/you/${project}`, 'ok')]);
      soundManager.play('pop');
      setChikoo({ pose: 'wow', text: 'Your code is on GitHub! 🐙 Look, Vercel saw the new commit and starts by itself!' });
      setStage('deploy');
      const steps = [
        `Cloning github.com/you/${project} (main)`,
        'Building… ⚙️',
        '✓ Build finished',
        'Uploading to the internet 🌍',
        '✓ Ready!',
      ];
      steps.forEach((s, k) => later(() => { setLog(l => [...l, s]); soundManager.play('tick'); }, 1100 + 650 * k));
      later(() => {
        setReady(true);
        setStage('done');
        setBusy(false);
        win(later);
        setChikoo({ pose: 'jump', text: 'LIVE! 🎉 Prompt → Agent → GitHub → Vercel → Link. That’s how real apps ship!' });
        if (!done.current) {
          done.current = true;
          onSelect(true);
        }
      }, 1100 + 650 * steps.length + 300);
    }, 1150);
  };

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />
      <ChikooSays pose={chikoo.pose} text={chikoo.text} />

      {/* Stage pills */}
      <div className="mb-2 flex items-center justify-between gap-0.5">
        {SHIP_PILLS.map((p, k) => {
          const on = k < at || stage === 'done';
          const now = k === at && stage !== 'done';
          return (
            <motion.span
              key={p.stage}
              animate={now ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={now ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
              className={`rounded-full px-1.5 py-1 text-[10px] font-black ${
                on ? 'bg-emerald-500 text-white' : now ? 'bg-violet-600 text-white' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
              }`}
            >
              {p.label}
            </motion.span>
          );
        })}
      </div>

      {/* Terminal + source control */}
      <div className="overflow-hidden rounded-2xl bg-[#0b1020] text-slate-100 shadow-xl ring-1 ring-white/10">
        <TitleBar agent="💻 Terminal" project={`~/${project}`} />
        <div className="space-y-2 p-2.5">
          <div className="rounded-xl bg-white/[0.04] px-2 py-1.5 ring-1 ring-white/10">
            <p className="mb-0.5 text-[9.5px] font-black uppercase tracking-wider text-slate-400">Your files</p>
            {files.map(f => (
              <div key={f} className="flex items-center gap-2 py-px font-mono text-[11px]">
                <span className="text-sky-300">📄 {f}</span>
                <span className={`ml-auto rounded px-1 text-[9px] font-black ${
                  msg ? 'bg-emerald-500/20 text-emerald-300' : staged ? 'bg-emerald-500 text-white' : 'bg-amber-400/20 text-amber-300'
                }`}>
                  {msg ? '✓ saved' : staged ? '+ ready' : 'new'}
                </span>
              </div>
            ))}
          </div>

          <TerminalBox lines={term} minH={54} />

          {stage === 'add' && (
            <CmdButton onClick={gitAdd} disabled={locked} label="git add ." hint="📦 pack ALL files into the box" />
          )}

          {stage === 'commit' && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 rounded-xl bg-black/50 px-2 py-1 font-mono text-[11px] ring-1 ring-violet-400/60">
                <span className="shrink-0 text-violet-300">git commit -m "</span>
                <input
                  value={draft}
                  onChange={e => setDraft(e.target.value.slice(0, 40))}
                  onKeyDown={e => { if (e.key === 'Enter') commit(); }}
                  placeholder="your note…"
                  aria-label="Commit message"
                  autoComplete="off"
                  spellCheck={false}
                  className="min-h-[30px] min-w-0 flex-1 bg-transparent font-mono text-[11.5px] font-bold text-white outline-none placeholder:text-slate-600"
                />
                <span className="shrink-0 text-violet-300">"</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {(config.commitChips || []).map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { soundManager.play('pop'); setDraft(c); }}
                    className="min-h-[30px] rounded-full bg-white/10 px-2.5 text-[11px] font-bold text-slate-200 hover:bg-white/15"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <CmdButton onClick={commit} disabled={locked || draft.trim().length < 3} label="git commit" hint="📝 a save point with your note" />
            </div>
          )}

          {stage === 'push' && (
            <CmdButton onClick={push} disabled={locked} label="git push" hint="⬆️ send it up to GitHub" />
          )}

          {(stage === 'push' || stage === 'deploy') && pushPct > 0 && !pushed && (
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div animate={{ width: `${pushPct}%` }} transition={{ duration: 0.18 }} className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
            </div>
          )}
        </div>
      </div>

      {/* GitHub repo card */}
      <AnimatePresence>
        {pushed && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="mt-2.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              <span className="text-[13px]">🐙</span>
              <span className="text-[11px] font-black text-slate-700 dark:text-slate-100">GitHub</span>
              <span className="min-w-0 truncate font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">you / {project}</span>
            </div>
            <div className="flex items-center gap-1.5 border-b border-slate-100 px-2.5 py-1.5 text-[11px] dark:border-slate-800">
              <motion.span
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 0.8, repeat: 2, ease: 'easeInOut' }}
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500"
              />
              <span className="min-w-0 flex-1 truncate font-bold text-slate-700 dark:text-slate-200">{msg}</span>
              <span className="shrink-0 font-mono text-[10px] text-slate-400">{hash}</span>
              <span className="shrink-0 text-[10px] font-bold text-slate-400">just now</span>
            </div>
            {files.map((f, k) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 * (k + 1) }}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px]"
              >
                <span>📄</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{f}</span>
                <span className="ml-auto min-w-0 truncate text-[10px] text-slate-400">{msg}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vercel deploy log */}
      <AnimatePresence>
        {pushed && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.35 }}
            className="mt-2.5 overflow-hidden rounded-2xl bg-black text-white shadow-md ring-1 ring-white/10"
          >
            <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5">
              <span className="text-[12px] font-black">▲ Vercel</span>
              <span className="min-w-0 truncate font-mono text-[10.5px] text-slate-400">{project}</span>
              <span className={`ml-auto flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-black ${ready ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-400/20 text-amber-300'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${ready ? 'bg-emerald-400' : 'animate-pulse bg-amber-400'}`} />
                {ready ? 'Ready' : 'Building'}
              </span>
            </div>
            <div className="min-h-[40px] px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.5]">
              {log.length === 0 && <span className="text-slate-500">New commit spotted on GitHub… <Dots /></span>}
              {log.map((l, k) => (
                <motion.p key={k} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className={l.startsWith('✓') ? 'text-emerald-400' : 'text-slate-300'}>
                  {l}
                </motion.p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Link card */}
      <AnimatePresence>
        {ready && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 14, delay: 0.1 }}
            className="mt-2.5 flex items-center gap-2.5 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-2.5 text-white shadow-[0_4px_0_#4c1d95]"
          >
            {doc && <W2Phone className="" doc={doc} width={96} height={144} scale={0.45} glow="#34d399" />}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-violet-100">Your app is live 🎉</p>
              <p className="mt-0.5 break-all rounded-lg bg-white/15 px-2 py-1 font-mono text-[12px] font-black">🔗 {url}</p>
              <p className="mt-1 text-[10.5px] font-bold leading-snug text-violet-100">
                Practice run ✨ In Lesson 8 you shipped a REAL link. MR Chikoo ships this exact way!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CmdButton({ onClick, disabled, label, hint }: { onClick: () => void; disabled?: boolean; label: string; hint: string }) {
  return (
    <motion.button
      type="button"
      whileTap={disabled ? undefined : { scale: 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-[46px] w-full items-center gap-2 rounded-xl px-3 text-left transition-all ${
        disabled ? 'cursor-not-allowed bg-white/10 opacity-60' : 'bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-[0_3px_0_#4c1d95]'
      }`}
    >
      <Play className="h-4 w-4 shrink-0 fill-current text-white" />
      <span className="font-mono text-[13.5px] font-black text-white">{label}</span>
      <span className="ml-auto min-w-0 text-right text-[10.5px] font-bold leading-tight text-white/85">{hint}</span>
    </motion.button>
  );
}

export default function W2AgentSim({ config, isChecked, onSelect }: Props) {
  if (!config) return null;
  if (config.mode === 'ship') return <ShipSim config={config} isChecked={isChecked} onSelect={onSelect} />;
  return <PlanSim config={config} isChecked={isChecked} onSelect={onSelect} />;
}
