import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, Lock } from 'lucide-react';

/** Shared look for the profile screens (the app's own palette: #191919 / #242424 in dark, white cards in light). */
export const CARD =
  'rounded-2xl bg-white dark:bg-[#242424] border border-[#E8ECF3] dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none';
export const PAGE_BG = 'bg-[#F7F8FA] dark:bg-[#191919]';
export const MUTED = 'text-[#718096] dark:text-slate-400';

/* ── Badge medal ─────────────────────────────────────────────────────────── */

const BADGE_COLORS: Record<string, [string, string]> = {
  b1: ['#60a5fa', '#1d4ed8'],
  b2: ['#34d399', '#047857'],
  b3: ['#c084fc', '#6d28d9'],
  b4: ['#fb923c', '#c2410c'],
  b5: ['#818cf8', '#3730a3'],
  b6: ['#fb7185', '#be123c'],
  b7: ['#38bdf8', '#0369a1'],
  b8: ['#fcd34d', '#b45309'],
};

const HEX = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(' ');

/** Hexagon medal with laurels: coloured when earned, grey with a lock when not. */
export function BadgeMedal({
  badge,
  earned,
  size = 64,
}: {
  badge: { id: string; icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }> };
  earned: boolean;
  size?: number;
}) {
  const [light, dark] = earned ? BADGE_COLORS[badge.id] ?? ['#a78bfa', '#5b21b6'] : ['#64748b', '#334155'];
  const Icon = badge.icon;
  const gid = `medal-${badge.id}-${earned ? 'on' : 'off'}`;
  const leaf = earned ? '#facc15' : '#64748b';
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={light} />
            <stop offset="100%" stopColor={dark} />
          </linearGradient>
        </defs>
        {/* laurels */}
        {[-1, 1].map((side) =>
          [0, 1, 2, 3].map((i) => {
            const deg = 118 + i * 21; // lower-left arc, bottom → up
            const rad = (deg * Math.PI) / 180;
            const lx = 50 + 41 * Math.cos(rad);
            const x = side < 0 ? lx : 100 - lx;
            const y = 50 + 38 * Math.sin(rad);
            return (
              <ellipse
                key={`${side}-${i}`}
                cx={x}
                cy={y}
                rx={3.6}
                ry={8}
                fill={leaf}
                opacity={earned ? 0.95 : 0.5}
                transform={`rotate(${side < 0 ? deg : -deg} ${x} ${y})`}
              />
            );
          })
        )}
        <polygon points={HEX(50, 44, 33)} fill={earned ? '#fde68a' : '#475569'} opacity={earned ? 0.9 : 0.6} />
        <polygon points={HEX(50, 44, 30)} fill={`url(#${gid})`} />
        <polygon points={HEX(50, 44, 23)} fill="rgba(0,0,0,0.18)" />
        {earned && (
          <polygon
            points="50,82 53,88.5 60,89 54.6,93.4 56.4,100 50,96.2 43.6,100 45.4,93.4 40,89 47,88.5"
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="1"
            transform="translate(0,-8)"
          />
        )}
      </svg>
      <div className="absolute inset-x-0 flex justify-center" style={{ top: size * 0.27 }}>
        <Icon size={size * 0.3} strokeWidth={2.4} className={earned ? 'text-white drop-shadow' : 'text-slate-300/70'} />
      </div>
      {!earned && (
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-slate-600 border-2 border-white dark:border-[#242424] flex items-center justify-center"
          style={{ bottom: size * 0.04, width: size * 0.28, height: size * 0.28 }}
        >
          <Lock size={size * 0.15} className="text-white" strokeWidth={3} />
        </span>
      )}
    </div>
  );
}

/* ── Full-screen sub-page (Achievements, Statistics, Certificate, Friends) ─────── */

function useFrame() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById('app-frame') ?? document.body);
  }, []);
  return target;
}

export function ProfileSubPage({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const target = useFrame();
  const reduced = !!useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!target) return null;
  const inFrame = target.id === 'app-frame';
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="profile-sub-page"
          role="dialog"
          aria-modal="true"
          initial={reduced ? { opacity: 0 } : { x: '100%' }}
          animate={reduced ? { opacity: 1 } : { x: 0 }}
          exit={reduced ? { opacity: 0 } : { x: '100%' }}
          transition={reduced ? { duration: 0.15 } : { type: 'spring', damping: 34, stiffness: 340 }}
          className={`${inFrame ? 'absolute' : 'fixed'} inset-0 z-[590] flex flex-col ${PAGE_BG} text-[#172033] dark:text-white text-left font-display`}
        >
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
            <div
              className="w-full max-w-md mx-auto px-4"
              style={{
                paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
                paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 28px)',
              }}
            >
              <header className="flex items-center gap-2.5 mb-4">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Back"
                  className={`w-9 h-9 shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition ${CARD}`}
                >
                  <ChevronLeft size={19} />
                </button>
                <h1 className="text-[20px] font-black tracking-tight">{title}</h1>
              </header>
              {children}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    target
  );
}

/* ── Level progress card ─────────────────────────────────────────────────── */

export function LevelCard({
  level,
  xpIntoLevel,
  threshold,
  xpToNext,
  ratio,
}: {
  level: number;
  xpIntoLevel: number;
  threshold: number;
  xpToNext: number;
  ratio: number;
}) {
  return (
    <section className={`${CARD} px-3.5 py-3`}>
      <div className="flex items-baseline justify-between">
        <span className="text-[15px] font-black">Level {level}</span>
        <span className={`text-[12px] font-semibold tabular-nums ${MUTED}`}>
          {xpIntoLevel.toLocaleString()} / {threshold.toLocaleString()} XP
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-[#333333] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(3, ratio * 100)}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
        />
      </div>
      <p className={`mt-1.5 text-[12px] font-semibold ${MUTED}`}>
        {xpToNext.toLocaleString()} XP to Level {level + 1}
      </p>
    </section>
  );
}
