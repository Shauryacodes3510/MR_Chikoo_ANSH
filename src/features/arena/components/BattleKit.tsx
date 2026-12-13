// Shared, game-style building blocks for every arena question screen (AI race + friend duel):
// calm animated backdrop, top HUD with avatars/scores and a countdown ring, progress pips,
// a readable question card and chunky 3D answer buttons with correct/wrong feedback.

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlarmClock, Check, X } from 'lucide-react';
import { URGENT_SECONDS } from '../lib/countdownTick';

// ---------------------------------------------------------------------------------- backdrop

const FLOATERS = [
  { left: '8%', top: '14%', size: 54, radius: '18px', delay: 0, dur: 9, rotate: 18 },
  { left: '78%', top: '9%', size: 34, radius: '999px', delay: 1.2, dur: 7, rotate: 0 },
  { left: '84%', top: '46%', size: 60, radius: '20px', delay: 0.6, dur: 11, rotate: -14 },
  { left: '4%', top: '58%', size: 40, radius: '999px', delay: 2, dur: 8, rotate: 0 },
  { left: '62%', top: '80%', size: 46, radius: '16px', delay: 1.6, dur: 10, rotate: 24 },
  { left: '22%', top: '88%', size: 28, radius: '999px', delay: 0.3, dur: 7.5, rotate: 0 },
];

/** Soft gradient "arena" with slow floating shapes. Sits behind content (absolute inset-0). */
export function BattleBackdrop() {
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#4f46e5] via-[#6d4fe0] to-[#8b5cf6] dark:from-[#1c1d3a] dark:via-[#211a38] dark:to-[#191919]" />
      {/* spotlight from the top */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[140%] h-80 rounded-[50%] bg-white/20 dark:bg-indigo-400/10 blur-3xl" />
      {/* faint dot grid */}
      <div
        className="absolute inset-0 opacity-[0.12] dark:opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1.2px)',
          backgroundSize: '22px 22px',
        }}
      />
      {FLOATERS.map((f, i) => (
        <motion.div
          key={i}
          className="absolute bg-white/10 dark:bg-white/[0.04] border border-white/15 dark:border-white/[0.06]"
          style={{ left: f.left, top: f.top, width: f.size, height: f.size, borderRadius: f.radius }}
          initial={{ rotate: f.rotate }}
          animate={reduce ? undefined : { y: [0, -14, 0], rotate: [f.rotate, f.rotate + 10, f.rotate] }}
          transition={{ duration: f.dur, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {/* floor glow */}
      <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[120%] h-56 rounded-[50%] bg-fuchsia-300/25 dark:bg-violet-500/10 blur-3xl" />
    </div>
  );
}

// ---------------------------------------------------------------------------------- timer

interface TimerRingProps {
  secondsLeft: number;
  /** 0..1 of time remaining (lets callers animate smoothly between whole seconds). */
  fraction: number;
  /** Answered / revealed: grey out and stop pulsing. */
  frozen?: boolean;
  /** CSS transition for the ring sweep, matching how often `fraction` updates. */
  sweepMs?: number;
  size?: number;
}

export function TimerRing({ secondsLeft, fraction, frozen = false, sweepMs = 1000, size = 64 }: TimerRingProps) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fraction));
  const urgent = !frozen && secondsLeft <= URGENT_SECONDS;
  const warn = !frozen && secondsLeft <= 8;
  const color = frozen ? '#94a3b8' : urgent ? '#f43f5e' : warn ? '#f59e0b' : '#22c55e';

  return (
    <motion.div
      className="relative shrink-0 rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_0_rgba(30,27,75,0.35)]"
      style={{ width: size, height: size }}
      animate={urgent ? { scale: [1, 1.1, 1] } : { scale: 1 }}
      transition={urgent ? { duration: 0.5, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
      role="timer"
      aria-label={`${secondsLeft} seconds left`}
    >
      {urgent && <span className="absolute inset-0 rounded-full bg-rose-500/40 animate-ping" aria-hidden="true" />}
      <svg width={size} height={size} className="relative -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-slate-700" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - f)}
          style={{ transition: `stroke-dashoffset ${sweepMs}ms linear, stroke 300ms ease` }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-black tabular-nums text-xl"
        style={{ color: frozen ? undefined : color }}
      >
        <span className={frozen ? 'text-slate-400' : ''}>{secondsLeft}</span>
      </span>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------------- HUD

export interface HudPlayer {
  name: string;
  score: React.ReactNode;
  /** Image URL, emoji, or nothing (falls back to the first letter of the name). */
  avatarUrl?: string;
  avatarEmoji?: string;
  tone: 'blue' | 'pink';
  extra?: React.ReactNode;
}

function Avatar({ p }: { p: HudPlayer }) {
  const [broken, setBroken] = useState(false);
  const ring = p.tone === 'blue' ? 'ring-sky-300 bg-sky-500' : 'ring-pink-300 bg-pink-500';
  return (
    <div className={`w-10 h-10 rounded-2xl ring-[3px] ${ring} flex items-center justify-center overflow-hidden shrink-0 shadow-[0_3px_0_rgba(0,0,0,0.25)]`}>
      {p.avatarUrl && !broken ? (
        <img src={p.avatarUrl} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} referrerPolicy="no-referrer" />
      ) : p.avatarEmoji ? (
        <span className="text-xl leading-none">{p.avatarEmoji}</span>
      ) : (
        <span className="text-white font-black text-lg">{(p.name || '?').trim().slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

function PlayerSide({ p, align }: { p: HudPlayer; align: 'left' | 'right' }) {
  const scoreColor = p.tone === 'blue' ? 'text-sky-600 dark:text-sky-300' : 'text-pink-600 dark:text-pink-300';
  return (
    <div className={`flex items-center gap-2 min-w-0 flex-1 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}>
      <Avatar p={p} />
      <div className={`min-w-0 flex flex-col ${align === 'right' ? 'items-end' : 'items-start'}`}>
        <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 truncate max-w-[84px] leading-tight">{p.name}</span>
        <motion.span
          key={String(p.score)}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          className={`text-xl font-black tabular-nums leading-none ${scoreColor}`}
        >
          {p.score}
        </motion.span>
        {p.extra}
      </div>
    </div>
  );
}

/** Compact top bar: you (left) · timer (centre) · opponent (right). */
export function BattleHUD({ me, opponent, center, footer }: { me: HudPlayer; opponent: HudPlayer; center: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="relative rounded-[24px] bg-white/95 dark:bg-slate-900/90 border-b-[5px] border-indigo-900/20 dark:border-black/40 shadow-xl px-3 py-2.5">
      <div className="flex items-center gap-2">
        <PlayerSide p={me} align="left" />
        <div className="-my-5">{center}</div>
        <PlayerSide p={opponent} align="right" />
      </div>
      {footer && <div className="mt-2">{footer}</div>}
    </div>
  );
}

/** "Question x of n" + segmented progress. `marks[i]` colours finished rounds. */
export function ProgressPips({
  current,
  total,
  marks,
}: {
  current: number;
  total: number;
  marks?: ('me' | 'opp' | 'none' | undefined)[];
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[11px] font-black text-white/90 tracking-wide whitespace-nowrap tabular-nums">
        Question {Math.min(current + 1, total)} of {total}
      </span>
      <div className="flex-1 flex gap-1">
        {Array.from({ length: total }, (_, i) => {
          const m = marks?.[i];
          const cls =
            m === 'me'
              ? 'bg-sky-300'
              : m === 'opp'
                ? 'bg-pink-300'
                : m === 'none' || i < current
                  ? 'bg-white/45'
                  : i === current
                    ? 'bg-white'
                    : 'bg-white/20';
          return (
            <motion.span
              key={i}
              className={`h-2 flex-1 rounded-full ${cls}`}
              animate={i === current ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
              transition={i === current ? { duration: 1.2, repeat: Infinity } : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------- question

export function QuestionCard({ category, question, banner }: { category?: string; question: string; banner?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ y: 18, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className="relative rounded-[26px] bg-white dark:bg-slate-900 border-b-[6px] border-indigo-900/20 dark:border-black/45 shadow-xl px-5 pt-3.5 pb-4 text-center"
    >
      {category && (
        <span className="inline-block mb-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-200 text-[10px] font-black uppercase tracking-wider">
          {category}
        </span>
      )}
      <h2 className="text-[18px] leading-snug font-extrabold text-slate-800 dark:text-slate-50 text-balance">{question}</h2>
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ y: 10, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="absolute left-1/2 -bottom-4 -translate-x-1/2 whitespace-nowrap"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function TimeUpBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500 text-white text-xs font-black shadow-[0_3px_0_#9f1239]">
      <AlarmClock size={14} strokeWidth={3} /> Time&apos;s up!
    </span>
  );
}

// ---------------------------------------------------------------------------------- answers

export type AnswerState = 'idle' | 'correct' | 'wrong' | 'dim';

const LETTER_COLORS = [
  'bg-sky-500 shadow-[0_2px_0_#0369a1]',
  'bg-violet-500 shadow-[0_2px_0_#5b21b6]',
  'bg-amber-400 shadow-[0_2px_0_#b45309]',
  'bg-pink-500 shadow-[0_2px_0_#9d174d]',
];

export function AnswerButton({
  index,
  text,
  state,
  disabled,
  onClick,
}: {
  index: number;
  text: string;
  state: AnswerState;
  disabled?: boolean;
  onClick: () => void;
}) {
  const letter = String.fromCharCode(65 + index);
  const base =
    'group relative w-full min-h-[50px] rounded-[18px] px-3.5 py-2 flex items-center gap-3 text-left font-extrabold text-[15px] leading-snug border-2 border-b-[6px] transition-[transform,border-width,background-color,opacity] duration-100 select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60';
  const byState: Record<AnswerState, string> = {
    idle:
      'bg-white text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-950/70 enabled:hover:-translate-y-0.5 enabled:active:translate-y-[4px] enabled:active:border-b-2 cursor-pointer',
    correct: 'bg-emerald-500 text-white border-emerald-700',
    wrong: 'bg-rose-500 text-white border-rose-700',
    dim: 'bg-white/70 text-slate-500 border-slate-200/60 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-950/40 opacity-60',
  };
  const badge =
    state === 'correct'
      ? 'bg-white text-emerald-600'
      : state === 'wrong'
        ? 'bg-white text-rose-600'
        : `${LETTER_COLORS[index % LETTER_COLORS.length]} text-white`;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      initial={{ opacity: 0, y: 14 }}
      animate={
        state === 'wrong'
          ? { opacity: 1, y: 0, x: [0, -9, 9, -6, 6, -2, 0] }
          : state === 'correct'
            ? { opacity: 1, y: [0, -8, 0], scale: [1, 1.04, 1] }
            : { opacity: 1, y: 0 }
      }
      transition={
        state === 'wrong' || state === 'correct'
          ? { duration: 0.45 }
          : { delay: 0.05 * index, type: 'spring', stiffness: 420, damping: 26 }
      }
      className={`${base} ${byState[state]} disabled:cursor-default`}
    >
      <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black shrink-0 ${badge}`}>
        {state === 'correct' ? <Check size={18} strokeWidth={4} /> : state === 'wrong' ? <X size={18} strokeWidth={4} /> : letter}
      </span>
      <span className="flex-1 break-words">{text}</span>
    </motion.button>
  );
}

/** Small rounded status pill under the answers. */
export function StatusPill({ tone, children }: { tone: 'good' | 'bad' | 'neutral'; children: React.ReactNode }) {
  const cls =
    tone === 'good'
      ? 'bg-emerald-400 text-emerald-950 shadow-[0_3px_0_#047857]'
      : tone === 'bad'
        ? 'bg-rose-400 text-rose-950 shadow-[0_3px_0_#be123c]'
        : 'bg-white/20 text-white';
  return (
    <motion.span
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-black ${cls}`}
    >
      {children}
    </motion.span>
  );
}
