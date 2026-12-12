import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export interface ProgressSparksProps {
  /** Increment to fire a new burst. 0 = nothing. */
  burstKey: number;
  /** Horizontal position of the emitter, in % of the parent width. */
  leftPct: number;
  /** Bigger, golden burst (used when the bar hits 100%). */
  big?: boolean;
}

const SPARK_COUNT = 7;
const BURST_MS = 650;

/**
 * Tiny burst of spark particles at the progress bar's leading edge.
 * Only transform/opacity are animated; bursts unmount themselves.
 */
export const ProgressSparks: React.FC<ProgressSparksProps> = ({ burstKey, leftPct, big = false }) => {
  const [bursts, setBursts] = useState<{ id: number; left: number; big: boolean }[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!burstKey) return;
    const id = burstKey;
    setBursts((b) => [...b, { id, left: leftPct, big }]);
    const t = setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), BURST_MS + 50);
    timers.current.push(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstKey]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (bursts.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible" aria-hidden>
      {bursts.map((burst) => (
        <span
          key={burst.id}
          className="absolute top-1/2 w-0 h-0"
          style={{ left: `${Math.min(Math.max(burst.left, 2), 98)}%` }}
        >
          {Array.from({ length: SPARK_COUNT }).map((_, i) => {
            // Fan upward/outward; a few go slightly downward.
            const angle = (-200 + (i * 220) / (SPARK_COUNT - 1)) * (Math.PI / 180);
            const dist = (burst.big ? 22 : 15) + (i % 3) * 4;
            return (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: Math.cos(angle) * dist,
                  y: Math.sin(angle) * dist,
                  scale: 0.2,
                  opacity: 0,
                }}
                transition={{ duration: BURST_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute -left-[3px] -top-[3px] w-1.5 h-1.5 rounded-full will-change-transform ${
                  burst.big
                    ? i % 2
                      ? 'bg-amber-300'
                      : 'bg-yellow-200'
                    : i % 2
                    ? 'bg-sky-300'
                    : 'bg-white dark:bg-sky-100'
                }`}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
};

export default ProgressSparks;
