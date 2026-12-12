import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface ComboMilestone {
  level: number;
  key: number;
}

const GLOW: Record<number, string> = {
  3: 'inset 0 0 36px 6px rgba(249,115,22,0.38)',
  5: 'inset 0 0 56px 12px rgba(249,115,22,0.5)',
  10: 'inset 0 0 72px 18px rgba(239,68,68,0.5), inset 0 0 28px 6px rgba(251,191,36,0.55)',
};

/**
 * Orange inner glow around the screen edges at combo milestones.
 * The box-shadow is static; only opacity animates (cheap on low-end devices).
 */
export const ComboEdgeGlow: React.FC<{ milestone: ComboMilestone | null }> = ({ milestone }) => {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {milestone && (
        <motion.div
          key={milestone.key}
          aria-hidden
          className="fixed inset-0 pointer-events-none z-[80] will-change-[opacity]"
          style={{ boxShadow: GLOW[milestone.level] ?? GLOW[3] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: reduced ? [0, 0.7, 0] : [0, 1, 0.85, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, times: reduced ? [0, 0.4, 1] : [0, 0.2, 0.55, 1], ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  );
};

export default ComboEdgeGlow;
