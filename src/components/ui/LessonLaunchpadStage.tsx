import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Rocket, Sparkles, Zap } from 'lucide-react';
import { soundManager } from '../../lib/sounds';

export interface LessonLaunchpadStageProps {
  progress: number;
  tips?: string[];
  tipIndex?: number;
  compact?: boolean;
  className?: string;
}

const DEFAULT_TIPS = [
  'Mission: Unlocking your next AI superpower!',
  '3+ correct answers in a row ignites a Combo Flame!',
  'Every accurate answer earns bonus cookies!',
  'Pro tip: Read the clue carefully before tapping!',
];

const ORBIT_BADGES = [
  { emoji: '🧠', angle: 0, bg: 'bg-sky-100 border-sky-300' },
  { emoji: '🍪', angle: 90, bg: 'bg-amber-100 border-amber-300' },
  { emoji: '⚡', angle: 180, bg: 'bg-indigo-100 border-indigo-300' },
  { emoji: '✨', angle: 270, bg: 'bg-emerald-100 border-emerald-300' },
];

const STAGES = [
  { id: 'warmup', label: 'Warmup', emoji: '🧠', threshold: 10 },
  { id: 'fuel', label: 'Cookie Fuel', emoji: '🍪', threshold: 45 },
  { id: 'launch', label: 'Blast Off!', emoji: '🚀', threshold: 85 },
];

export const LessonLaunchpadStage: React.FC<LessonLaunchpadStageProps> = ({
  progress,
  tips = DEFAULT_TIPS,
  tipIndex = 0,
  compact = false,
  className = '',
}) => {
  const [boostCount, setBoostCount] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);

  const safePct = Math.min(100, Math.max(0, Math.round(progress)));

  const handlePortalBoost = () => {
    setBoostCount((c) => c + 1);
    setIsBoosting(true);
    try {
      soundManager.play('pop');
    } catch (_) {}
    window.setTimeout(() => setIsBoosting(false), 450);
  };

  return (
    <div className={`flex flex-col items-center w-full select-none ${className}`}>
      {/* Interactive Cosmic Warp Portal + Orbiting Badges */}
      <button
        type="button"
        onClick={handlePortalBoost}
        title="Tap Chikoo for a turbo boost!"
        className={`relative flex items-center justify-center cursor-pointer group focus:outline-none ${
          compact ? 'w-36 h-36 mb-2' : 'w-48 h-48 sm:w-52 sm:h-52 mb-3'
        }`}
      >
        {/* Outer Glowing Portal Ring */}
        <motion.div
          animate={{
            rotate: 360,
            scale: isBoosting ? [1, 1.18, 1] : 1,
          }}
          transition={{
            rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
            scale: { duration: 0.35 },
          }}
          className="absolute inset-2 rounded-full border-2 border-dashed border-sky-400/70 dark:border-sky-400/50"
        />

        {/* Inner Cosmic Radial Glow */}
        <motion.div
          animate={{
            scale: isBoosting ? [1, 1.3, 1] : [0.95, 1.08, 0.95],
            opacity: isBoosting ? [0.7, 1, 0.7] : [0.45, 0.75, 0.45],
          }}
          transition={{ duration: isBoosting ? 0.35 : 2.2, repeat: isBoosting ? 0 : Infinity }}
          className="absolute inset-6 rounded-full bg-gradient-to-tr from-sky-400/35 via-amber-300/35 to-indigo-400/35 blur-md pointer-events-none"
        />

        {/* 4 Orbiting Mini-Badges */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 pointer-events-none"
        >
          {ORBIT_BADGES.map((badge) => {
            const rad = (badge.angle * Math.PI) / 180;
            const radiusPct = 44;
            const left = `${50 + Math.cos(rad) * radiusPct}%`;
            const top = `${50 + Math.sin(rad) * radiusPct}%`;
            return (
              <motion.div
                key={badge.emoji}
                style={{ left, top }}
                animate={{ rotate: -360 }}
                transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full border shadow-sm flex items-center justify-center text-xs sm:text-sm ${badge.bg}`}
              >
                {badge.emoji}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Central Custom Animated Space Rocket (zero square background!) */}
        <motion.div
          animate={
            isBoosting
              ? { y: [0, -18, 0], scale: [1, 1.22, 1], rotate: [0, -8, 8, 0] }
              : { y: [0, -8, 0], rotate: [-2, 2, -2] }
          }
          transition={{
            duration: isBoosting ? 0.4 : 1.5,
            repeat: isBoosting ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          <svg
            viewBox="0 0 120 120"
            className={`${
              compact ? 'w-22 h-22' : 'w-28 h-28 sm:w-32 sm:h-32'
            } drop-shadow-[0_12px_24px_rgba(14,165,233,0.35)]`}
          >
            <defs>
              <linearGradient id="rocketBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
              <linearGradient id="rocketNose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
              <linearGradient id="rocketWindow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
            </defs>

            {/* Left & Right Fins */}
            <path d="M36 68 L20 88 L38 84 Z" fill="#F97316" />
            <path d="M84 68 L100 88 L82 84 Z" fill="#F97316" />

            {/* Main Rocket Hull */}
            <path
              d="M60 12 C42 28 36 52 38 82 L82 82 C84 52 78 28 60 12 Z"
              fill="url(#rocketBody)"
              stroke="#0EA5E9"
              strokeWidth="3"
            />

            {/* Nose Cone */}
            <path
              d="M60 12 C51 20 46 28 43 36 L77 36 C74 28 69 20 60 12 Z"
              fill="url(#rocketNose)"
            />

            {/* Porthole Window */}
            <circle cx="60" cy="54" r="12" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
            <circle cx="60" cy="54" r="7.5" fill="url(#rocketWindow)" />
            <circle cx="57" cy="51" r="2.2" fill="#FFFFFF" opacity="0.85" />

            {/* Thruster Nozzle */}
            <rect x="49" y="82" width="22" height="7" rx="3" fill="#475569" />

            {/* Animated Thruster Flame */}
            <motion.path
              d="M52 89 Q60 116 68 89 Z"
              fill="#F97316"
              animate={
                isBoosting
                  ? { scaleY: [1, 1.55, 1.1], opacity: [0.9, 1, 0.9] }
                  : { scaleY: [0.9, 1.18, 0.92], opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 89px' }}
            />
            <motion.path
              d="M55.5 89 Q60 107 64.5 89 Z"
              fill="#FDE047"
              animate={{ scaleY: [0.85, 1.2, 0.85] }}
              transition={{ duration: 0.22, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 89px' }}
            />
          </svg>
        </motion.div>

        {/* Tap-to-Boost Floating Pop */}
        <AnimatePresence>
          {isBoosting && (
            <motion.div
              key={`boost-${boostCount}`}
              initial={{ opacity: 0, y: 0, scale: 0.7 }}
              animate={{ opacity: [0, 1, 0], y: -32, scale: 1.1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute -top-1 z-30 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[11px] font-black shadow-md flex items-center gap-1 pointer-events-none"
            >
              <Zap size={11} className="fill-white" />
              <span>TURBO!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* Tap Hint */}
      <div className="text-[10px] font-black uppercase tracking-widest text-sky-600/80 dark:text-sky-400/80 mb-2.5 flex items-center gap-1">
        <Sparkles size={11} />
        <span>Tap Chikoo to Turbo Boost</span>
      </div>

      {/* 3-Stage Mission Launch Track */}
      <div className="w-full max-w-xs sm:max-w-sm px-1">
        <div className="relative flex items-center justify-between mb-1.5">
          {/* Background Track */}
          <div className="absolute left-5 right-5 top-4 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-500 rounded-full"
              animate={{ width: `${safePct}%` }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            />
          </div>

          {STAGES.map((st) => {
            const active = safePct >= st.threshold;
            return (
              <div key={st.id} className="relative z-10 flex flex-col items-center gap-1">
                <motion.div
                  animate={active ? { scale: [0.85, 1.18, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm shadow-xs transition-colors ${
                    active
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-white shadow-[0_0_12px_rgba(245,158,11,0.55)]'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 opacity-65'
                  }`}
                >
                  {st.emoji}
                </motion.div>
                <span
                  className={`text-[10px] font-black ${
                    active
                      ? 'text-slate-800 dark:text-slate-100'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Mission Briefing Tip Pill */}
        <div className="mt-2.5 bg-white/90 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 rounded-2xl px-3.5 py-2 shadow-xs flex items-center justify-center gap-2">
          <Rocket size={13} className="text-sky-500 shrink-0" />
          <div className="h-4 flex items-center overflow-hidden flex-1 justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={tipIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="text-[11px] font-bold text-slate-600 dark:text-slate-300 text-center truncate"
              >
                {tips[tipIndex % tips.length]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonLaunchpadStage;
