// Shared building blocks for every arena question screen (AI race + friend duel), drawn in
// Mr Chikoo's own visual language: bright sky backdrop with soft clouds, white rounded cards with
// chunky 3D bottom borders, sky-blue primary, Duolingo-style answer buttons. Dark mode follows the
// rest of the app (#191919 page, #242424 / #303030 surfaces).

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlarmClock, Check, X } from 'lucide-react';
import { URGENT_SECONDS } from '../lib/countdownTick';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { UserAvatar } from '../../../components/UserAvatar';

// ---------------------------------------------------------------------------------- backdrop

const CLOUDS = [
  { left: '-6%', top: '7%', w: 120, delay: 0, dur: 26 },
  { left: '66%', top: '15%', w: 92, delay: 3, dur: 30 },
  { left: '74%', top: '52%', w: 110, delay: 1.5, dur: 28 },
  { left: '-4%', top: '64%', w: 84, delay: 5, dur: 24 },
];

function Cloud({ width }: { width: number }) {
  return (
    <svg width={width} height={width * 0.5} viewBox="0 0 120 60" aria-hidden="true">
      <path
        d="M22 52c-11 0-18-7-18-16s8-16 18-15c3-10 12-17 24-17 11 0 20 6 24 15 3-2 7-3 11-3 12 0 21 8 21 19 0 10-8 17-19 17z"
        className="fill-white/80 dark:fill-white/[0.035]"
      />
    </svg>
  );
}

// Faint "stars" for the in-match backdrop: fixed positions so they don't jump on re-render.
const STARS = Array.from({ length: 26 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { left: `${r(1) * 100}%`, top: `${r(2) * 70}%`, size: r(3) > 0.8 ? 3 : 2, delay: r(4) * 6, dur: 4 + r(5) * 4 };
});

/**
 * Calm in-match backdrop: a deep sky-blue -> indigo gradient with faint stars, a soft blurred
 * planet and a low hill silhouette (Chikoo's world at dusk). Low contrast in both themes so the
 * white question / answer cards carry the screen.
 */
function MatchBackdrop() {
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#3f8fdc] via-[#4a73d1] to-[#5560c4] dark:from-[#14233f] dark:via-[#151c34] dark:to-[#121426]" />
      {/* soft vignette so edges stay quiet */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.10),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_35%,rgba(120,150,255,0.07),transparent_65%)]" />
      {STARS.map((st, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white"
          style={{ left: st.left, top: st.top, width: st.size, height: st.size, opacity: 0.35 }}
          animate={reduce ? undefined : { opacity: [0.15, 0.45, 0.15] }}
          transition={{ duration: st.dur, delay: st.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {/* blurred planet, top right */}
      <div className="absolute -top-10 -right-12 w-44 h-44 rounded-full bg-gradient-to-br from-white/25 to-sky-200/5 dark:from-indigo-300/15 dark:to-transparent blur-[2px]" />
      <div className="absolute top-14 right-1 w-52 h-6 rounded-[50%] border-2 border-white/10 dark:border-indigo-200/10 -rotate-12" />
      {/* hill silhouettes at the bottom */}
      <svg className="absolute bottom-0 left-0 w-full h-40" viewBox="0 0 400 160" preserveAspectRatio="none">
        <path d="M0 110 C 70 70, 140 80, 200 104 S 330 70, 400 92 L400 160 L0 160Z" className="fill-white/[0.07] dark:fill-white/[0.03]" />
        <path d="M0 134 C 90 104, 170 118, 250 132 S 360 116, 400 124 L400 160 L0 160Z" className="fill-[#2c3e9e]/30 dark:fill-black/25" />
      </svg>
    </div>
  );
}

/**
 * Backdrop for every battle screen. `sky` (default) is the bright cloudy Mr Chikoo sky used for
 * the invite / lobby screens; `match` is the calmer backdrop used while a match is running.
 */
export function BattleBackdrop({ variant = 'sky' }: { variant?: 'sky' | 'match' }) {
  const reduce = useReducedMotion();
  if (variant === 'match') return <MatchBackdrop />;
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#7cc8ff] via-[#c4e6ff] to-[#f2f9ff] dark:from-[#1d232b] dark:via-[#1a1c1f] dark:to-[#191919]" />
      {/* faint dot grid for a bit of "arena" texture */}
      <div
        className="absolute inset-0 opacity-[0.18] dark:opacity-[0.05]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.95) 1.2px, transparent 1.4px)',
          backgroundSize: '24px 24px',
        }}
      />
      {CLOUDS.map((c, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: c.left, top: c.top }}
          animate={reduce ? undefined : { x: [0, 26, 0] }}
          transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Cloud width={c.w} />
        </motion.div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------- mascot

/** Official Chikoo artwork: waving head, walking, cheering on a cloud (win), explorer with a magnifier (loss / try again). */
const MASCOT_SRC = {
  wave: '/heading_aibo.webp',
  walk: '/loader-chikoo/chikoo-loader.webp',
  win: '/loader-chikoo/chikoo-clouds.webp',
  // determined explorer with a magnifying glass: the "let's dig in and try again" pose
  think: '/loader-chikoo/chikoo-rocks.webp',
} as const;

export function ChikooMascot({ pose = 'wave', className = '' }: { pose?: keyof typeof MASCOT_SRC; className?: string }) {
  const src = MASCOT_SRC[pose];
  return (
    <img
      src={src}
      alt="Chikoo"
      draggable={false}
      className={`select-none pointer-events-none object-contain drop-shadow-[0_6px_10px_rgba(14,94,160,0.25)] ${className}`}
      onError={e => {
        const img = e.currentTarget;
        if (!img.src.endsWith('/heading_aibo.webp')) img.src = '/heading_aibo.webp';
      }}
    />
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

/** Compact countdown ring (44px by default) that sits inside the HUD. */
export function TimerRing({ secondsLeft, fraction, frozen = false, sweepMs = 1000, size = 44 }: TimerRingProps) {
  const { t } = useTranslation();
  const stroke = 4.5;
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fraction));
  const urgent = !frozen && secondsLeft <= URGENT_SECONDS;
  const warn = !frozen && secondsLeft <= 8;
  const color = frozen ? '#94a3b8' : urgent ? '#ef4444' : warn ? '#f59e0b' : '#1cb0f6';

  return (
    <motion.div
      className="relative shrink-0 rounded-full bg-white dark:bg-[#303030] border-2 border-slate-200 dark:border-[#3d3d3d]"
      style={{ width: size, height: size }}
      animate={urgent ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={urgent ? { duration: 0.5, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
      role="timer"
      aria-label={t('arena.kit.seconds_left', '{n} seconds left', { n: secondsLeft })}
    >
      {urgent && <span className="absolute -inset-0.5 rounded-full border-2 border-red-400/70 animate-ping" aria-hidden="true" />}
      <svg width={size - 4} height={size - 4} viewBox={`0 0 ${size} ${size}`} className="relative -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100 dark:stroke-[#3d3d3d]" />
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
        className={`absolute inset-0 flex items-center justify-center font-display font-black tabular-nums text-[15px] ${frozen ? 'text-slate-400' : ''}`}
        style={frozen ? undefined : { color }}
      >
        {secondsLeft}
      </span>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------------- HUD

export interface HudPlayer {
  name: string;
  score: React.ReactNode;
  /** Image URL, emoji, avatar ID, or nothing (falls back to the first letter of the name). */
  avatarUrl?: string;
  avatarEmoji?: string;
  avatarId?: string;
  tone: 'blue' | 'pink';
  extra?: React.ReactNode;
}

function Avatar({ p }: { p: HudPlayer }) {
  const [broken, setBroken] = useState(false);
  const ring = p.tone === 'blue' ? 'border-sky-400 bg-sky-500' : 'border-rose-400 bg-rose-500';
  return (
    <div className={`w-9 h-9 rounded-[14px] border-2 border-b-[4px] ${ring} flex items-center justify-center overflow-hidden shrink-0`}>
      {p.avatarId ? (
        <UserAvatar avatar={p.avatarId} name={p.name} className="w-full h-full" iconClassName="w-5 h-5 text-white" />
      ) : p.avatarUrl && !broken ? (
        <img src={p.avatarUrl} alt="" className="w-full h-full object-cover bg-white" onError={() => setBroken(true)} referrerPolicy="no-referrer" />
      ) : p.avatarEmoji ? (
        <span className="text-lg leading-none">{p.avatarEmoji}</span>
      ) : (
        <span className="text-white font-display font-black text-base">{(p.name || '?').trim().slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

function PlayerSide({ p, align }: { p: HudPlayer; align: 'left' | 'right' }) {
  const scoreColor = p.tone === 'blue' ? 'text-sky-500 dark:text-sky-300' : 'text-rose-500 dark:text-rose-300';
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
          className={`font-display text-xl font-black tabular-nums leading-none ${scoreColor}`}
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
    <div className="relative rounded-[22px] bg-white dark:bg-[#242424] border-2 border-b-[5px] border-slate-200 dark:border-[#333] px-3 py-2">
      <div className="flex items-center gap-2">
        <PlayerSide p={me} align="left" />
        <div className="shrink-0">{center}</div>
        <PlayerSide p={opponent} align="right" />
      </div>
      {footer && <div className="mt-1.5">{footer}</div>}
    </div>
  );
}

/** "Question x of n" + segmented progress. `marks[i]` colours finished rounds. */
export function ProgressPips({
  current,
  total,
  marks,
  label,
}: {
  current: number;
  total: number;
  marks?: ('me' | 'opp' | 'none' | undefined)[];
  /** Replaces the default "Question n of total" text. */
  label?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[11px] font-black text-white/90 tracking-wide whitespace-nowrap tabular-nums drop-shadow-[0_1px_0_rgba(0,0,0,0.15)]">
        {label ?? t('arena.kit.question_of', 'Question {n} of {total}', { n: Math.min(current + 1, total), total })}
      </span>
      <div className="flex-1 flex gap-1">
        {Array.from({ length: total }, (_, i) => {
          const m = marks?.[i];
          const cls =
            m === 'me'
              ? 'bg-cyan-300'
              : m === 'opp'
                ? 'bg-rose-400'
                : m === 'none' || i < current
                  ? 'bg-white/50 dark:bg-white/30'
                  : i === current
                    ? 'bg-amber-400'
                    : 'bg-white/20 dark:bg-white/10';
          return (
            <motion.span
              key={i}
              className={`h-2 flex-1 rounded-full ${cls}`}
              animate={i === current && !m ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
              transition={i === current && !m ? { duration: 1.2, repeat: Infinity } : undefined}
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
      className="relative rounded-[24px] bg-white dark:bg-[#242424] border-2 border-b-[6px] border-slate-200 dark:border-[#333] px-5 pt-3.5 pb-4 text-center"
    >
      {category && (
        <span className="inline-block mb-2 px-3 py-1 rounded-full bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300 text-[10px] font-black uppercase tracking-wider">
          {category}
        </span>
      )}
      <h2 className="font-display text-[18px] leading-snug font-extrabold text-slate-800 dark:text-slate-50 text-balance">{question}</h2>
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
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ff4b4b] text-white text-xs font-black shadow-[0_3px_0_#d33131]">
      <AlarmClock size={14} strokeWidth={3} /> {t('arena.kit.time_up', "Time's up!")}
    </span>
  );
}

// ---------------------------------------------------------------------------------- answers

export type AnswerState = 'idle' | 'correct' | 'wrong' | 'dim';

const LETTER_COLORS = [
  'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300',
  'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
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
    'group relative w-full min-h-[50px] rounded-[18px] px-3.5 py-2 flex items-center gap-3 text-left font-extrabold text-[15px] leading-snug border-2 border-b-[5px] transition-[transform,border-width,background-color,opacity] duration-100 select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/60';
  const byState: Record<AnswerState, string> = {
    idle:
      'bg-white text-slate-700 border-slate-200 dark:bg-[#303030] dark:text-slate-100 dark:border-[#3d3d3d] enabled:hover:bg-sky-50 enabled:hover:border-sky-300 dark:enabled:hover:bg-[#2e3e5c] enabled:active:translate-y-[3px] enabled:active:border-b-2 cursor-pointer',
    correct: 'bg-[#d7ffb8] text-[#58a700] border-[#58cc02] dark:bg-[#58cc02]/20 dark:text-[#9be15d] dark:border-[#58cc02]',
    wrong: 'bg-[#ffdfe0] text-[#ea2b2b] border-[#ff4b4b] dark:bg-[#ff4b4b]/20 dark:text-[#ff8a8a] dark:border-[#ff4b4b]',
    dim: 'bg-white/80 text-slate-400 border-slate-200 dark:bg-[#2a2a2a] dark:text-slate-500 dark:border-[#333] opacity-70',
  };
  const badge =
    state === 'correct'
      ? 'bg-[#58cc02] text-white'
      : state === 'wrong'
        ? 'bg-[#ff4b4b] text-white'
        : LETTER_COLORS[index % LETTER_COLORS.length];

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
            ? { opacity: 1, y: [0, -6, 0], scale: [1, 1.03, 1] }
            : { opacity: 1, y: 0 }
      }
      transition={
        state === 'wrong' || state === 'correct'
          ? { duration: 0.45 }
          : { delay: 0.05 * index, type: 'spring', stiffness: 420, damping: 26 }
      }
      className={`${base} ${byState[state]} disabled:cursor-default`}
    >
      <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-display font-black shrink-0 ${badge}`}>
        {state === 'correct' ? <Check size={18} strokeWidth={4} /> : state === 'wrong' ? <X size={18} strokeWidth={4} /> : letter}
      </span>
      <span className="flex-1 break-words">{text}</span>
    </motion.button>
  );
}

/** Small rounded status pill under the answers. */
export function StatusPill({ tone, children }: { tone: 'good' | 'bad' | 'neutral' | 'wait'; children: React.ReactNode }) {
  const cls =
    tone === 'good'
      ? 'bg-[#58cc02] text-white shadow-[0_3px_0_#58a700]'
      : tone === 'bad'
        ? 'bg-[#ff4b4b] text-white shadow-[0_3px_0_#d33131]'
        : tone === 'wait'
          ? 'bg-amber-400 text-amber-950 shadow-[0_3px_0_#d97706]'
          : 'bg-white text-sky-700 border-2 border-sky-100 shadow-[0_3px_0_#bae6fd] dark:bg-[#303030] dark:text-slate-200 dark:border-[#3d3d3d] dark:shadow-[0_3px_0_#111]';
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

/** Chunky 3D button in the app's style. */
export function KitButton({
  tone = 'blue',
  className = '',
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'blue' | 'green' | 'white' | 'red' }) {
  const toneCls =
    tone === 'blue'
      ? 'bg-[#1cb0f6] text-white shadow-[0_4px_0_#1899d6] enabled:hover:brightness-105'
      : tone === 'green'
        ? 'bg-[#58cc02] text-white shadow-[0_4px_0_#58a700] enabled:hover:brightness-105'
        : tone === 'red'
          ? 'bg-[#ff4b4b] text-white shadow-[0_4px_0_#d33131] enabled:hover:brightness-105'
          : 'bg-white text-slate-600 border-2 border-slate-200 shadow-[0_4px_0_#e2e8f0] dark:bg-[#303030] dark:text-slate-200 dark:border-[#3d3d3d] dark:shadow-[0_4px_0_#111] enabled:hover:bg-slate-50 dark:enabled:hover:bg-[#2e3e5c]';
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-2xl py-3 px-4 text-sm font-display font-black uppercase tracking-wide transition-all duration-100 enabled:active:translate-y-1 enabled:active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${toneCls} ${className}`}
    >
      {children}
    </button>
  );
}

/** White rounded card used for lobby / result panels. */
export function KitCard({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-[26px] bg-white dark:bg-[#242424] border-2 border-b-[6px] border-slate-200 dark:border-[#333] text-slate-800 dark:text-slate-100 ${className}`}>
      {children}
    </div>
  );
}
