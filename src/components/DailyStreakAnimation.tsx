import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Trophy, ArrowRight, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import streakIcon from '@/streak.webp';
import { soundManager } from '../lib/sounds';

interface DailyStreakAnimationProps {
  streakCount: number;
  onClose: () => void;
}

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// Twinkling sparkles scattered around the card (fixed positions so they don't jump).
const SPARKLES = [
  { left: '8%', top: '10%', size: 14, delay: 0.2 },
  { left: '86%', top: '14%', size: 10, delay: 0.9 },
  { left: '14%', top: '42%', size: 9, delay: 1.5 },
  { left: '90%', top: '46%', size: 13, delay: 0.5 },
  { left: '6%', top: '76%', size: 11, delay: 1.1 },
  { left: '88%', top: '80%', size: 9, delay: 1.8 },
];

function Sparkle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill="currentColor" />
    </svg>
  );
}

function playStreakIgniteSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Warm ascending triad chord for Duolingo-style streak ignite
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      const start = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch (_) {}
}

export const DailyStreakAnimation: React.FC<DailyStreakAnimationProps> = ({
  streakCount,
  onClose,
}) => {
  const targetStreak = Math.max(1, Number(streakCount) || 1);
  const [displayStreak, setDisplayStreak] = useState(
    targetStreak > 1 ? Math.max(1, targetStreak - 1) : 1
  );
  const [ignited, setIgnited] = useState(false);

  const nextMilestone =
    targetStreak <= 5
      ? 5
      : targetStreak <= 10
      ? 10
      : Math.ceil(targetStreak / 5) * 5;
  const progressPercent = Math.min(
    100,
    Math.round((targetStreak / nextMilestone) * 100)
  );

  // Determine today's index (0=Mon .. 6=Sun)
  const jsDay = new Date().getDay();
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const activeDaysCount = Math.min(7, targetStreak);

  useEffect(() => {
    // Stage 1 -> Stage 2 ignition after 260ms
    const igniteTimer = window.setTimeout(() => {
      setIgnited(true);
      setDisplayStreak(targetStreak);
      playStreakIgniteSound();

      try {
        soundManager.play('cheer');
      } catch (_) {}

      try {
        confetti({
          particleCount: 65,
          spread: 75,
          origin: { y: 0.48 },
          colors: ['#f97316', '#fbbf24', '#ffedd5', '#f59e0b', '#ea580c'],
        });
      } catch (_) {}
    }, 260);

    return () => {
      window.clearTimeout(igniteTimer);
    };
  }, [targetStreak]);

  const handleContinue = () => {
    try {
      soundManager.play('click');
    } catch (_) {}
    onClose();
  };

  const streakQuote =
    targetStreak === 1
      ? 'You lit your streak flame! Come back tomorrow to keep it burning.'
      : targetStreak < 5
      ? `${targetStreak} days in a row! You're building an unstoppable habit.`
      : targetStreak < 10
      ? `${targetStreak} days on fire! Your AI learning streak is blazing!`
      : `Legendary ${targetStreak}-day streak! You're an unstoppable AI master!`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex items-center justify-center bg-slate-950/70 backdrop-blur-md px-4 overflow-hidden select-none"
      >
        {/* warm fire glow behind the card */}
        <motion.div
          aria-hidden="true"
          className="absolute w-[520px] h-[520px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(251,146,60,0.55)_0%,rgba(250,204,21,0.18)_38%,transparent_68%)]"
          animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Main Duolingo-inspired Streak Card with micro-shake on blast */}
        <motion.div
          initial={{ scale: 0.88, y: 24, opacity: 0 }}
          animate={
            ignited
              ? {
                  scale: 1,
                  y: 0,
                  opacity: 1,
                  x: [0, -5, 5, -3, 3, 0],
                }
              : { scale: 1, y: 0, opacity: 1, x: 0 }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-md w-full bg-gradient-to-b from-[#fff4e0] via-white to-[#fff7ed] dark:from-[#4a2410] dark:via-[#2b170c] dark:to-[#1f140d] border-2 border-b-[6px] border-orange-300 dark:border-orange-500/60 rounded-[32px] p-6 sm:p-8 shadow-[0_28px_70px_rgba(249,115,22,0.45),0_0_0_6px_rgba(251,146,60,0.15)] text-center flex flex-col items-center overflow-hidden"
        >
          {/* inner glow + sparkles */}
          <div aria-hidden="true" className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.45),transparent_65%)] dark:bg-[radial-gradient(circle,rgba(249,115,22,0.45),transparent_65%)] pointer-events-none" />
          {SPARKLES.map((sp, i) => (
            <motion.span
              key={`sparkle-${i}`}
              aria-hidden="true"
              className="absolute text-amber-400 dark:text-yellow-300 pointer-events-none"
              style={{ left: sp.left, top: sp.top }}
              initial={{ scale: 0, opacity: 0 }}
              animate={ignited ? { scale: [0, 1.2, 0.6, 1, 0], opacity: [0, 1, 0.7, 1, 0], rotate: [0, 45, 90] } : { scale: 0, opacity: 0 }}
              transition={{ duration: 2.4, delay: sp.delay, repeat: Infinity, repeatDelay: 0.6 }}
            >
              <Sparkle size={sp.size} />
            </motion.span>
          ))}
          {/* Close button */}
          <button
            type="button"
            onClick={handleContinue}
            className="absolute top-4 right-4 z-30 p-2 rounded-full text-slate-400 dark:text-orange-200/60 hover:text-slate-600 dark:hover:text-orange-50 hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Ignition Hero Stage */}
          <div className="relative w-44 h-44 flex items-center justify-center mb-2">
            {/* Rotating Sunburst Rays on Ignite */}
            <AnimatePresence>
              {ignited && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
                  animate={{ opacity: 0.35, scale: 1.15, rotate: 360 }}
                  transition={{
                    opacity: { duration: 0.35 },
                    scale: { duration: 0.45, ease: 'easeOut' },
                    rotate: { duration: 18, repeat: Infinity, ease: 'linear' },
                  }}
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, rgba(251,146,60,0.45) 0deg 15deg, transparent 15deg 30deg)',
                    maskImage:
                      'radial-gradient(circle, black 35%, transparent 72%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, black 35%, transparent 72%)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* Double Expanding Shockwave Rings on Blast */}
            {ignited && (
              <>
                <motion.div
                  initial={{ scale: 0.3, opacity: 1 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="absolute w-24 h-24 rounded-full border-4 border-orange-500 pointer-events-none"
                />
                <motion.div
                  initial={{ scale: 0.3, opacity: 0.9 }}
                  animate={{ scale: 3.1, opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.08, ease: 'easeOut' }}
                  className="absolute w-24 h-24 rounded-full border-2 border-yellow-400 pointer-events-none"
                />
              </>
            )}

            {/* 14 Radial Fire Sparks blasting 360° */}
            {ignited &&
              Array.from({ length: 14 }).map((_, i) => {
                const angle = (i / 14) * Math.PI * 2;
                const dist = 78 + (i % 3) * 22;
                return (
                  <motion.span
                    key={`blast-spark-${i}`}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist,
                      scale: [0.8, 1.35, 0],
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                    className={`absolute rounded-full pointer-events-none ${
                      i % 2 === 0
                        ? 'w-2.5 h-2.5 bg-orange-500 shadow-[0_0_8px_#f97316]'
                        : 'w-2 h-2 bg-yellow-300 shadow-[0_0_8px_#fde047]'
                    }`}
                  />
                );
              })}

            {/* Rising Embers */}
            {ignited &&
              [0, 1, 2, 3, 4, 5].map((i) => (
                <motion.span
                  key={`duo-ember-${i}`}
                  initial={{ opacity: 0, y: 10, x: (i - 2.5) * 14, scale: 0.4 }}
                  animate={{
                    opacity: [0, 1, 0],
                    y: [-10, -70 - (i % 3) * 18],
                    x: [(i - 2.5) * 12, (i - 2.5) * 24],
                    scale: [0.5, 1.1, 0.2],
                  }}
                  transition={{
                    duration: 1.4 + (i % 3) * 0.25,
                    repeat: Infinity,
                    delay: i * 0.22,
                    ease: 'easeOut',
                  }}
                  className="absolute w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f97316] pointer-events-none"
                />
              ))}

            {/* Flame Core: Dormant -> EXPLOSIVE BLAST using crisp streak.webp */}
            <motion.div
              animate={
                ignited
                  ? {
                      scale: [0.25, 1.5, 0.88, 1.12, 1],
                      rotate: [0, -10, 8, -4, 0],
                    }
                  : { scale: 0.72, rotate: 0 }
              }
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-200 ${
                ignited
                  ? 'bg-gradient-to-t from-orange-500/25 via-amber-400/20 to-yellow-300/25 shadow-[0_0_55px_rgba(249,115,22,0.75)] ring-4 ring-orange-300/80'
                  : 'bg-orange-100 dark:bg-orange-950/60 ring-4 ring-orange-200 dark:ring-orange-900'
              }`}
            >
              <motion.img
                src={streakIcon}
                alt="Streak Flame"
                draggable={false}
                animate={ignited ? { scale: [1, 1.08, 0.98, 1.05, 1] } : undefined}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className={`w-24 h-24 object-contain select-none pointer-events-none transition-all duration-200 ${
                  ignited
                    ? 'drop-shadow-[0_8px_20px_rgba(249,115,22,0.75)]'
                    : 'grayscale opacity-45'
                }`}
              />
            </motion.div>

            {/* Mini Chikoo Mascot peeking with badge */}
            <motion.img
              src="/heading_aibo.webp"
              alt="Chikoo"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                if (target.src !== '/auth_mascot.webp') {
                  target.src = '/auth_mascot.webp';
                }
              }}
              initial={{ x: -18, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.38, type: 'spring', stiffness: 260, damping: 18 }}
              className="absolute -left-2 bottom-2 w-16 h-16 object-contain drop-shadow-md z-20 pointer-events-none"
            />
          </div>

          {/* Big Bold Streak Number */}
          <motion.div
            key={displayStreak}
            initial={ignited ? { scale: 0.3, y: 14 } : false}
            animate={ignited ? { scale: [0.3, 1.35, 0.92, 1.06, 1], y: 0 } : { scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-1"
          >
            <div className="font-display text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-b from-yellow-300 via-orange-500 to-orange-600 dark:from-yellow-200 dark:via-amber-400 dark:to-orange-500 bg-clip-text text-transparent leading-none drop-shadow-[0_4px_14px_rgba(249,115,22,0.55)]">
              {displayStreak}
            </div>
            <div className="text-sm sm:text-base font-black uppercase tracking-widest text-orange-600 dark:text-amber-300 mt-1">
              {displayStreak === 1 ? 'Day Streak!' : 'Day Streak!'}
            </div>
          </motion.div>

          {/* Duolingo-style 7-Day Week Pill Strip */}
          <div className="relative w-full bg-orange-50/90 dark:bg-orange-950/40 border-2 border-orange-200/80 dark:border-orange-800/60 rounded-2xl px-3 py-3.5 my-4">
            <div className="grid grid-cols-7 gap-1.5">
              {WEEK_DAYS.map((day, idx) => {
                const isToday = idx === todayIdx;
                // Mark previous (activeDaysCount - 1) days up to today as active
                const distFromToday = (todayIdx - idx + 7) % 7;
                const isLit = distFromToday < activeDaysCount;

                return (
                  <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`text-[11px] font-black ${
                        isToday
                          ? 'text-orange-600 dark:text-amber-300'
                          : 'text-slate-400 dark:text-orange-200/50'
                      }`}
                    >
                      {day}
                    </span>
                    <motion.div
                      initial={isToday ? { scale: 0.4, opacity: 0 } : { scale: 0.9 }}
                      animate={
                        isToday && ignited
                          ? { scale: [0.4, 1.32, 1], opacity: 1 }
                          : { scale: 1, opacity: 1 }
                      }
                      transition={{
                        delay: isToday ? 0.45 : idx * 0.04,
                        duration: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                        isLit
                          ? 'bg-gradient-to-b from-orange-400 to-orange-500 border-orange-300 text-white shadow-[0_3px_10px_rgba(249,115,22,0.35)]'
                          : 'bg-white dark:bg-[#2a1a10] border-slate-200 dark:border-orange-900/70 text-transparent'
                      } ${isToday && ignited ? 'ring-4 ring-orange-300/60' : ''}`}
                    >
                      {isLit && <Check size={15} strokeWidth={3.5} />}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Motivational Quote */}
          <p className="relative text-xs sm:text-sm text-slate-600 dark:text-orange-100/85 font-semibold mb-4 leading-relaxed max-w-sm">
            {streakQuote}
          </p>

          {/* Next Milestone Mini Bar */}
          <div className="relative w-full bg-amber-50/80 dark:bg-amber-950/40 border-2 border-amber-200/70 dark:border-amber-800/50 rounded-2xl p-3 mb-5 text-left">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-orange-50 mb-1.5">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Next Milestone: {nextMilestone} Days</span>
              </div>
              <span className="text-orange-600 dark:text-amber-300 font-black">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-amber-200/60 dark:bg-amber-900/40 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.85, ease: 'easeOut', delay: 0.45 }}
                className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 rounded-full"
              />
            </div>
          </div>

          {/* Duolingo-style 3D Continue Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            className="w-full py-3.5 sm:py-4 px-6 bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-black text-sm sm:text-base uppercase tracking-wider rounded-2xl shadow-[0_5px_0_#c2410c] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 font-display"
          >
            <span>Continue</span>
            <ArrowRight className="w-5 h-5 stroke-[3]" />
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DailyStreakAnimation;
