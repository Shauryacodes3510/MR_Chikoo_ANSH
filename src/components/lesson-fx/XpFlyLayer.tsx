import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

export interface XpFlyToken {
  id: number;
  amount: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface XpFlyLayerProps {
  tokens: XpFlyToken[];
  onArrive: (id: number) => void;
}

/**
 * Fixed-position portal layer for "+N XP" tokens that fly from the feedback
 * panel up to the progress bar. Positions are viewport coords (getBoundingClientRect).
 */
export const XpFlyLayer: React.FC<XpFlyLayerProps> = ({ tokens, onArrive }) => {
  if (typeof document === 'undefined' || tokens.length === 0) return null;
  return createPortal(
    <div className="fixed inset-0 pointer-events-none z-[90]" aria-hidden>
      {tokens.map((t) => {
        const dx = t.to.x - t.from.x;
        const dy = t.to.y - t.from.y;
        return (
          <div key={t.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: t.from.x, top: t.from.y }}>
            <motion.div
              className="will-change-transform"
              initial={{ x: 0, y: 0, scale: 0.9, opacity: 0 }}
              animate={{
                x: [0, dx * 0.15, dx],
                y: [0, dy * 0.35 - 18, dy],
                scale: [0.9, 1.15, 0.55],
                opacity: [0, 1, 0.15],
              }}
              transition={{ duration: 0.7, times: [0, 0.3, 1], ease: 'easeInOut' }}
              onAnimationComplete={() => onArrive(t.id)}
            >
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-slate-900 dark:bg-amber-300 text-xs font-black shadow-[0_2px_0_#d97706] whitespace-nowrap">
                <Zap className="w-3 h-3 fill-current" /> +{t.amount} XP
              </span>
            </motion.div>
          </div>
        );
      })}
    </div>,
    document.body
  );
};

export default XpFlyLayer;
