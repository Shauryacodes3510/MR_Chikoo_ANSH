import { motion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import type { WordChance } from '../../../features/world2/nextWord';

/** Timers that stop when the screen closes, and a `pass` that can only fire once. */
export function useGame({ isChecked, onSelect }: { isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const timers = useRef<number[]>([]);
  const passed = useRef(isChecked);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  return {
    later: (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); },
    pass: () => {
      if (passed.current) return;
      passed.current = true;
      soundManager.play('correct'); haptic('correct');
      onSelect(true);
    },
  };
}

export const CARD = 'rounded-2xl border-2 bg-white font-display font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-100';
export const IDLE = 'border-slate-200 shadow-[0_3px_0_#e2e8f0] dark:border-slate-600 dark:shadow-[0_3px_0_#0f172a]';
/** A sentence as words for `ChikooBubble`; words starting with `hot` are marked. */
export const say = (s: string, hot?: string) => s.split(' ').map(text => ({ text, hot: !!hot && text.startsWith(hot) }));

/** A white card to tap. `state` colours it after the tap. */
export function PickCard({ children, onClick, disabled, state = 'idle', className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; state?: 'idle' | 'on' | 'right' | 'wrong'; className?: string }) {
  const tone = { idle: IDLE, on: 'border-violet-500 shadow-[0_4px_0_#7c3aed]', right: 'border-emerald-500 !bg-emerald-50 dark:!bg-emerald-900', wrong: 'border-amber-400 opacity-70' }[state];
  return (
    <motion.button type="button" disabled={disabled} onClick={onClick} whileTap={disabled ? undefined : { scale: 0.96 }} animate={state === 'wrong' ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}
      className={`min-h-[50px] w-full px-3 py-2 text-[14.5px] leading-tight ${CARD} ${tone} ${className}`}>{children}</motion.button>
  );
}

/** Chikoo's chat inside a phone. Same dark frame as `W2Phone`, drawn in React so words can pop in one by one. */
export function ChatPhone({ children, width = 172, height = 262, glow, title = 'Chikoo' }: { children: ReactNode; width?: number; height?: number; glow?: string; title?: string }) {
  return (
    <div className="relative shrink-0 rounded-[28px] bg-slate-900 p-[7px] font-display" style={{ width: width + 14, boxShadow: `${glow ? `0 0 0 3px ${glow}, ` : ''}0 12px 30px rgba(0,0,0,.25)` }}>
      <div className="absolute left-1/2 top-[3px] h-[4px] w-10 -translate-x-1/2 rounded-full bg-slate-700" />
      <div className="flex flex-col overflow-hidden rounded-[22px] bg-gradient-to-b from-sky-50 to-violet-100" style={{ width, height }}>
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-fuchsia-500 px-2.5 py-2">
          <img src="/logo.webp" alt="" className="h-6 w-6 rounded-full bg-white object-cover" />
          <span className="truncate text-[13px] font-extrabold text-white">{title}</span>
          <span className="ml-auto h-2 w-2 rounded-full bg-emerald-300" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2 p-2.5">{children}</div>
      </div>
    </div>
  );
}

export const KidBubble = ({ children }: { children: ReactNode }) => (
  <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-violet-600 px-2.5 py-1.5 text-[13px] font-bold leading-snug text-white">{children}</p>
);

/** Chikoo's reply. Each word pops in; `waiting` shows the empty place of the next word. */
export function ChikooBubble({ words, waiting }: { words: { text: string; hot?: boolean }[]; waiting?: boolean }) {
  return (
    <p aria-live="polite" className="mr-auto max-w-[94%] rounded-2xl rounded-bl-md bg-white px-2.5 py-2 text-[14.5px] font-extrabold leading-[1.65] text-slate-800 shadow-sm">
      {words.map((w, i) => (
        <span key={i}>
          <motion.span initial={{ opacity: 0, y: 8, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            className={`inline-block ${w.hot ? 'rounded-md bg-amber-200 px-1 text-amber-950' : ''}`}>{w.text}</motion.span>{' '}
        </span>
      ))}
      {waiting && <span className="inline-block h-[20px] w-[42px] animate-pulse rounded-md border-2 border-dashed border-violet-400 bg-violet-50 align-middle"><span className="sr-only">next word</span></span>}
    </p>
  );
}

/** The word cards beside the phone. With `open`, each card fills up like a bar to show its chance. */
export function WordCards({ words, open, picked, wrong = [], best, disabled, onPick }: {
  words: WordChance[]; open?: boolean; picked?: string | null; wrong?: string[]; best?: string; disabled?: boolean; onPick?: (w: WordChance) => void;
}) {
  return (
    <div className="grid gap-2.5">
      {words.map(w => {
        const isBest = open && best === w.word;
        const isWrong = wrong.includes(w.word);
        return (
          <motion.button key={w.word} type="button" disabled={disabled || !onPick || isWrong} onClick={() => onPick?.(w)} aria-pressed={picked === w.word}
            animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }} whileTap={onPick && !disabled ? { scale: 0.96 } : undefined}
            className={`relative flex min-h-[52px] w-full items-center gap-1.5 overflow-hidden rounded-2xl border-2 px-2 text-left font-display text-[14.5px] font-extrabold text-slate-800 shadow-[0_3px_0_#e2e8f0] dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a] ${
              isBest ? 'border-emerald-500' : isWrong ? 'border-amber-400' : picked === w.word ? 'border-violet-500' : 'border-slate-200 dark:border-slate-600'} bg-white dark:bg-slate-800`}>
            {open && <motion.span aria-hidden initial={{ width: 0 }} animate={{ width: `${w.chance}%` }} transition={{ duration: 0.6 }} className={`absolute inset-y-0 left-0 ${isBest ? 'bg-emerald-200 dark:bg-emerald-700' : 'bg-violet-100 dark:bg-violet-800'}`} />}
            {w.emoji && <span aria-hidden className="relative text-[20px] leading-none">{w.emoji}</span>}
            <span className="relative min-w-0 flex-1 leading-tight">{w.word}</span>
            {open && <span className="relative text-[12px] font-extrabold tabular-nums">{w.chance}%</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

/** One short line under the game. Keeps its height, so nothing jumps. */
export const Say = ({ children, tone = 'plain' }: { children?: ReactNode; tone?: 'plain' | 'win' | 'hint' }) => (
  <p role="status" className={`mt-5 min-h-[44px] text-center font-display text-[15px] font-extrabold leading-snug ${tone === 'win' ? 'text-emerald-600 dark:text-emerald-300' : tone === 'hint' ? 'text-amber-700 dark:text-amber-300' : 'text-slate-500 dark:text-slate-400'}`}>{children}</p>
);
