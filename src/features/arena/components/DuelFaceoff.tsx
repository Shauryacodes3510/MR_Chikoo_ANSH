import React from 'react';
import { motion } from 'framer-motion';

/**
 * Lobby hero: Chikoo vs Minkuu face-off art (both fighters, eye-lasers and VS baked in)
 * with live glows on top: the eyes flicker and the VS clash pulses and throws sparks.
 * The lobby stacks title + this art + buttons at the bottom (next to the nav bar), so any
 * spare height sits up top under the stage lights instead of between the pieces.
 */

const ART = { src: '/arena/faceoff_hero.webp', aspect: 1044 / 768 };
// The art is drawn this much wider than the lobby (~7.5% per side, clipped by the lobby):
// that only trims the feathered background edge, never the fighters.
const MAX_ZOOM = 1.15;
// Hot spots in the art, as fractions of its box.
const CHIKOO_EYE = { x: 0.316, y: 0.39 };
const MINKUU_EYE = { x: 0.775, y: 0.39 };
const VS = { x: 0.527, y: 0.41 };

const pct = (p: { x: number; y: number }) => ({ left: `${p.x * 100}%`, top: `${p.y * 100}%` });

export default function DuelFaceoff() {
  return (
    <div className="relative shrink-0 mt-2 mb-3 -mx-4 flex justify-center select-none pointer-events-none">
      <motion.div
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative shrink-0"
        style={{ width: `${MAX_ZOOM * 100}%`, aspectRatio: String(ART.aspect) }}
      >
        <img src={ART.src} alt="Chikoo vs Minkuu" draggable={false} className="absolute inset-0 w-full h-full" />

        {/* eye flicker */}
        {[
          { p: CHIKOO_EYE, c: 'rgba(56,189,248,0.9)' },
          { p: MINKUU_EYE, c: 'rgba(239,68,68,0.9)' }
        ].map(({ p, c }, i) => (
          <motion.span
            key={i}
            className="absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full"
            style={{ ...pct(p), background: `radial-gradient(circle, #fff 0%, ${c} 35%, transparent 70%)`, mixBlendMode: 'screen' }}
            animate={{ opacity: [0.55, 1, 0.6, 0.95, 0.55], scale: [0.9, 1.15, 0.95, 1.1, 0.9] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.3 + i * 0.1 }}
          />
        ))}

        {/* VS clash: pulsing hot core */}
        <motion.span
          className="absolute w-24 h-24 -ml-12 -mt-12 rounded-full"
          style={{ ...pct(VS), background: 'radial-gradient(circle, rgba(255,240,200,0.6) 0%, rgba(251,146,60,0.35) 35%, rgba(168,85,247,0.12) 60%, transparent 72%)', mixBlendMode: 'screen' }}
          animate={{ opacity: [0.4, 0.85, 0.4], scale: [0.9, 1.12, 0.9] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.5 }}
        />
        {/* shock rings, one per team colour */}
        {['rgba(56,189,248,0.9)', 'rgba(239,68,68,0.9)'].map((c, i) => (
          <motion.span
            key={c}
            className="absolute w-16 h-16 -ml-8 -mt-8 rounded-full border-2"
            style={{ ...pct(VS), borderColor: c }}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0.9, 0], scale: [0.3, 1.6] }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.6 + i * 0.5, ease: 'easeOut' }}
          />
        ))}
        {/* sparks */}
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.2;
          const d = 34 + (i % 3) * 10;
          return (
            <motion.span
              key={i}
              className="absolute w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full"
              style={{ ...pct(VS), background: i % 2 ? '#fca5a5' : '#7dd3fc', boxShadow: `0 0 6px ${i % 2 ? '#ef4444' : '#38bdf8'}` }}
              animate={{ x: [0, Math.cos(a) * d], y: [0, Math.sin(a) * d], opacity: [1, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.2 + (i % 3) * 0.15, delay: 0.7 + (i % 4) * 0.12, ease: 'easeOut' }}
            />
          );
        })}
      </motion.div>
    </div>
  );
}
