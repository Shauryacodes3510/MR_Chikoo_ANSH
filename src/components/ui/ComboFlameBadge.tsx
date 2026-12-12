import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Sparkles } from 'lucide-react';

export interface ComboFlameBadgeProps {
  streak: number;
  className?: string;
  /** Combo milestone (3 / 5 / 10 in a row): bigger pop + "On fire!" label. Defaults to auto-detect. */
  milestone?: boolean;
}

export const COMBO_MILESTONES = [3, 5, 10];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const ComboFlameBadge: React.FC<ComboFlameBadgeProps> = ({
  streak,
  className = '',
  milestone,
}) => {
  const reduced = prefersReducedMotion();
  if (streak < 2) return null;
  const isMilestone = milestone ?? COMBO_MILESTONES.includes(streak);

  const isGodlike = streak >= 6;
  const isHot = streak >= 4 && streak < 6;

  const label = isMilestone
    ? `🔥 On fire! ${streak}x`
    : isGodlike
    ? `${streak}x Unstoppable!`
    : isHot
    ? `${streak}x Combo!`
    : `${streak} in a row`;

  const containerStyle = isMilestone
    ? 'bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 text-white border-amber-200/80 shadow-[0_4px_16px_rgba(249,115,22,0.5)]'
    : isGodlike
    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-amber-200/80 shadow-[0_4px_16px_rgba(245,158,11,0.45)]'
    : isHot
    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-200/70 shadow-[0_3px_12px_rgba(249,115,22,0.35)]'
    : 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-600/50 shadow-xs';

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={streak}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: isMilestone ? 0.5 : 0.72, y: 4 }}
        animate={
          reduced
            ? { opacity: 1 }
            : isMilestone
            ? { opacity: 1, scale: [0.5, 1.4, 0.92, 1.06, 1], rotate: [0, -6, 4, 0, 0], y: 0 }
            : { opacity: 1, scale: [0.85, 1.12, 1], y: 0 }
        }
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: isMilestone ? 0.6 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] sm:text-xs font-black tracking-tight select-none overflow-visible ${containerStyle} ${className}`}
      >
        {/* Rising micro-sparks on 6x+ */}
        {!reduced && (isGodlike || isMilestone) && (
          <div className="absolute inset-0 pointer-events-none overflow-visible">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={`combo-spark-${streak}-${i}`}
                initial={{ opacity: 0, y: 2, x: (i - 1) * 8, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 0],
                  y: [-2, -16 - i * 3],
                  x: [(i - 1) * 6, (i - 1) * 12],
                  scale: [0.4, 1, 0.3],
                }}
                transition={{
                  duration: 0.9 + i * 0.15,
                  repeat: 2,
                  delay: i * 0.2,
                  ease: 'easeOut',
                }}
                className="absolute left-3 top-0 w-1.5 h-1.5 rounded-full bg-yellow-200 shadow-[0_0_6px_#fde047]"
              />
            ))}
          </div>
        )}

        {!isMilestone && (
        <motion.span
          animate={
            reduced
              ? undefined
              : isHot || isGodlike
              ? { rotate: [0, -10, 10, -5, 0], scale: [1, 1.18, 1] }
              : { scale: [1, 1.12, 1] }
          }
          transition={{ duration: 0.75, repeat: isGodlike ? 1 : 0, repeatDelay: 0.4 }}
          className="inline-flex items-center justify-center"
        >
          {isGodlike ? (
            <Sparkles size={13} className="fill-yellow-200 text-yellow-100" />
          ) : (
            <Flame
              size={13}
              className={
                isHot
                  ? 'fill-yellow-200 text-yellow-100'
                  : 'fill-orange-500 text-orange-600 dark:text-orange-400'
              }
            />
          )}
        </motion.span>
        )}
        <span>{label}</span>
      </motion.div>
    </AnimatePresence>
  );
};

export default ComboFlameBadge;
