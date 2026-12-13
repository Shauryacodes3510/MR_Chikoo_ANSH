import { memo, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Zap } from 'lucide-react';
import { soundManager } from '../lib/sounds';
import type { AutoNodeState, AutoRevisionType } from '../lib/autoRevisionNodes';
import goldenChestImg from '@/chest1.webp';

/** Decoration theme for the treasure chest, matching the unit's biome background. */
export type ChestBiome = 'snow' | 'jungle' | 'space' | 'rocks' | 'default';

// Chest art is 384x322; the SVG decorations below are drawn in the same coordinate space.
const CHEST_W = 74;
const CHEST_H = Math.round((CHEST_W * 322) / 384); // 62

const CHEST_TINT: Record<ChestBiome, { color: string; opacity: number } | null> = {
  snow: { color: '#bae6fd', opacity: 0.38 },
  jungle: { color: '#4ade80', opacity: 0.16 },
  space: { color: '#6366f1', opacity: 0.24 },
  rocks: { color: '#78716c', opacity: 0.2 },
  default: null,
};

const CHEST_GLOW: Record<ChestBiome, { ping: string; halo: string }> = {
  snow: { ping: 'bg-sky-300/40', halo: 'bg-sky-200/60' },
  jungle: { ping: 'bg-emerald-400/35', halo: 'bg-lime-300/45' },
  space: { ping: 'bg-cyan-400/35', halo: 'bg-violet-400/45' },
  rocks: { ping: 'bg-amber-400/30', halo: 'bg-stone-300/50' },
  default: { ping: 'bg-amber-400/35', halo: 'bg-amber-300/50' },
};

/** Little 4-point sparkle, centred on (x, y). */
const sparkle = (x: number, y: number, r: number, fill: string, key?: string) => (
  <path
    key={key}
    d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`}
    fill={fill}
  />
);

const leaf = (x: number, y: number, rot: number, size = 1, key?: string) => (
  <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
    <path d="M 0 0 C 8 -12, 30 -12, 38 0 C 30 12, 8 12, 0 0 Z" fill="#22c55e" stroke="#14532d" strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M 3 0 L 32 0" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

/** Biome-specific decorations layered over the chest art (viewBox matches the 384x322 image). */
function ChestDecorations({ biome }: { biome: ChestBiome }) {
  if (biome === 'snow') {
    return (
      <svg viewBox="0 0 384 322" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden>
        {/* Icicles under the side bands */}
        {[[48, 196, 30], [70, 198, 20], [92, 198, 26], [292, 198, 26], [314, 198, 20], [336, 196, 30]].map(([x, y, l]) => (
          <path key={`ic-${x}`} d={`M ${x - 9} ${y} L ${x + 9} ${y} L ${x} ${y + l} Z`} fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="3" strokeLinejoin="round" />
        ))}
        {/* Snow cap on the lid with a wavy, drippy edge */}
        <path
          d="M 62 78 C 64 46, 90 24, 126 22 L 258 22 C 294 24, 320 46, 322 78 C 316 88, 304 80, 296 86 C 288 96, 274 92, 268 82 C 260 76, 252 86, 252 100 C 250 110, 236 110, 236 98 C 234 84, 220 78, 208 84 C 196 90, 184 78, 172 80 C 160 82, 162 98, 150 100 C 138 102, 140 86, 128 80 C 116 76, 106 88, 94 84 C 82 80, 72 90, 62 78 Z"
          fill="#ffffff"
          stroke="#93c5fd"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M 96 44 C 120 32, 180 30, 214 32" stroke="#e0f2fe" strokeWidth="8" strokeLinecap="round" fill="none" />
        {/* Snow drift at the base */}
        <path
          d="M 18 304 C 30 274, 84 276, 116 290 C 156 272, 224 272, 264 290 C 300 274, 354 274, 366 304 C 330 318, 56 318, 18 304 Z"
          fill="#ffffff"
          stroke="#93c5fd"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {sparkle(24, 50, 16, '#ffffff', 's1')}
        {sparkle(366, 132, 13, '#e0f2fe', 's2')}
        {sparkle(352, 30, 9, '#ffffff', 's3')}
      </svg>
    );
  }

  if (biome === 'jungle') {
    return (
      <svg viewBox="0 0 384 322" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden>
        {/* Vine draped over the lid and down the left side */}
        <path
          d="M 50 214 C 40 170, 66 130, 70 98 C 112 54, 170 128, 214 78 C 246 44, 288 86, 330 62"
          stroke="#15803d"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 50 214 C 40 170, 66 130, 70 98 C 112 54, 170 128, 214 78 C 246 44, 288 86, 330 62"
          stroke="#4ade80"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        {leaf(118, 82, -30, 0.9, 'l1')}
        {leaf(176, 104, 30, 0.85, 'l2')}
        {leaf(236, 62, -40, 0.9, 'l3')}
        {leaf(290, 76, 20, 0.8, 'l4')}
        {leaf(58, 150, 150, 0.85, 'l5')}
        {leaf(52, 196, 200, 0.75, 'l6')}
        {/* Leafy cluster on the lid's top-left corner */}
        {leaf(76, 52, -150, 1.15, 'c1')}
        {leaf(78, 50, -100, 1.2, 'c2')}
        {leaf(82, 52, -55, 1.1, 'c3')}
        {/* Bush tufts at the base */}
        <g stroke="#14532d" strokeWidth="4" strokeLinejoin="round">
          <circle cx="36" cy="292" r="24" fill="#16a34a" />
          <circle cx="66" cy="300" r="20" fill="#22c55e" />
          <circle cx="16" cy="304" r="15" fill="#22c55e" />
          <circle cx="348" cy="292" r="24" fill="#16a34a" />
          <circle cx="318" cy="302" r="18" fill="#22c55e" />
          <circle cx="370" cy="306" r="14" fill="#22c55e" />
        </g>
        <g fill="#bbf7d0" opacity="0.8">
          <circle cx="30" cy="282" r="5" />
          <circle cx="342" cy="282" r="5" />
        </g>
        <g fill="#f472b6" stroke="#9d174d" strokeWidth="2">
          <circle cx="58" cy="288" r="6" />
          <circle cx="330" cy="292" r="5" />
        </g>
      </svg>
    );
  }

  if (biome === 'space') {
    return (
      <svg
        viewBox="0 0 384 322"
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        style={{ filter: 'drop-shadow(0 0 2px rgba(34,211,238,0.9))' }}
        aria-hidden
      >
        {/* Neon trim along the lid */}
        <path d="M 74 76 C 110 40, 274 40, 310 76" stroke="#c084fc" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M 74 76 C 110 40, 274 40, 310 76" stroke="#f5d0fe" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Circuit traces on the front */}
        <g stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 116 236 H 150 L 162 222 H 176" />
          <path d="M 268 256 H 236 L 224 270 H 196" />
          <path d="M 116 266 H 140" />
        </g>
        <g fill="#67e8f9">
          <circle cx="176" cy="222" r="6" />
          <circle cx="196" cy="270" r="6" />
          <circle cx="140" cy="266" r="5" />
        </g>
        {/* Glowing keyhole */}
        <circle cx="192" cy="172" r="16" fill="#22d3ee" opacity="0.45" />
        {sparkle(26, 44, 16, '#fef08a', 'st1')}
        {sparkle(362, 64, 12, '#e0e7ff', 'st2')}
        {sparkle(366, 250, 10, '#fef08a', 'st3')}
        {sparkle(14, 210, 9, '#e0e7ff', 'st4')}
        <circle cx="338" cy="22" r="5" fill="#ffffff" />
        <circle cx="46" cy="300" r="4" fill="#ffffff" />
      </svg>
    );
  }

  if (biome === 'rocks') {
    return (
      <svg viewBox="0 0 384 322" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden>
        {/* Crack in the lid */}
        <path d="M 150 64 L 162 86 L 152 102 L 168 124" stroke="#7c2d12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* Stone resting on the lid corner */}
        <path d="M 278 54 L 292 28 L 320 20 L 342 42 L 332 62 L 298 66 Z" fill="#a8a29e" stroke="#44403c" strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M 292 28 L 320 20 L 316 40 L 296 44 Z" fill="#d6d3d1" />
        {/* Rock piles at the base */}
        <g stroke="#44403c" strokeWidth="4.5" strokeLinejoin="round">
          <path d="M 2 310 L 12 260 L 50 238 L 90 252 L 104 294 L 84 316 Z" fill="#a8a29e" />
          <path d="M 290 314 L 300 272 L 340 254 L 378 278 L 380 314 Z" fill="#a8a29e" />
          <path d="M 84 314 L 92 296 L 118 292 L 128 312 Z" fill="#78716c" />
          <path d="M 268 314 L 276 300 L 298 298 L 302 314 Z" fill="#78716c" />
        </g>
        <g fill="#e7e5e4">
          <path d="M 12 260 L 50 238 L 56 260 L 22 276 Z" />
          <path d="M 300 272 L 340 254 L 342 274 L 308 284 Z" />
        </g>
        <ellipse cx="146" cy="312" rx="12" ry="6" fill="#a8a29e" stroke="#44403c" strokeWidth="3" />
      </svg>
    );
  }

  // default: plain golden chest with a couple of glints
  return (
    <svg viewBox="0 0 384 322" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden>
      {sparkle(30, 40, 16, '#fef9c3', 'd1')}
      {sparkle(360, 96, 11, '#fef9c3', 'd2')}
    </svg>
  );
}

/** Golden chest art + biome texture (tint masked to the chest silhouette) + decorations. */
function ThemedChest({ biome, isLocked, isDone }: { biome: ChestBiome; isLocked: boolean; isDone: boolean }) {
  const tint = CHEST_TINT[biome];
  const imgFilter =
    biome === 'space'
      ? 'drop-shadow(0 0 2px rgba(34,211,238,0.95)) drop-shadow(0 0 5px rgba(168,85,247,0.8))'
      : 'drop-shadow(0 2px 1.5px rgba(0,0,0,0.25))';
  return (
    <div className="relative flex items-end justify-center" style={{ width: CHEST_W + 4, height: CHEST_H + 8 }}>
      {/* Soft ground shadow (no pedestal) */}
      <span
        className="absolute left-1/2 -translate-x-1/2 bottom-[1px] rounded-[50%] bg-black/25 blur-[2px] pointer-events-none"
        style={{ width: CHEST_W * 0.82, height: 10 }}
      />
      <div
        className={`relative transition-[filter,opacity] duration-300 ${
          isLocked ? 'grayscale opacity-60' : isDone ? 'opacity-90 saturate-[0.8]' : ''
        }`}
        style={{ width: CHEST_W, height: CHEST_H, marginBottom: 4 }}
      >
        <img
          src={goldenChestImg}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full"
          style={{ filter: imgFilter }}
        />
        {tint && (
          <span
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: tint.color,
              opacity: tint.opacity,
              maskImage: `url(${goldenChestImg})`,
              WebkitMaskImage: `url(${goldenChestImg})`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
            }}
          />
        )}
        <ChestDecorations biome={biome} />
      </div>
    </div>
  );
}

interface AutoRevisionPathNodeProps {
  type: AutoRevisionType;
  state: AutoNodeState;
  nodeId: string;
  /** Number of lessons the kid still has to finish (shown in the locked hint). */
  lessonsCovered: number;
  /** Small "Challenge" / "Treasure" tag under the node. */
  showLabel?: boolean;
  /** Unit biome: themes the treasure chest's texture/decorations (ignored for the Challenge node). */
  biome?: ChestBiome;
  onOpen: (nodeId: string) => void;
}

/**
 * Path node for the automatic revision stops: a purple "bolt" Challenge Pack and a golden
 * Treasure Chest. Locked nodes shake and show a hint; an unlocked node pulses (with a pop when it
 * unlocks while on screen); a done node shows a check.
 */
const AutoRevisionPathNode = memo(function AutoRevisionPathNode({
  type,
  state,
  nodeId,
  lessonsCovered,
  showLabel = true,
  biome = 'default',
  onOpen,
}: AutoRevisionPathNodeProps) {
  const [shake, setShake] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const prevState = useRef<AutoNodeState>(state);
  const hintTimer = useRef<number | null>(null);

  useEffect(() => {
    if (prevState.current === 'locked' && state === 'unlocked') {
      setJustUnlocked(true);
      const t = window.setTimeout(() => setJustUnlocked(false), 1600);
      prevState.current = state;
      return () => window.clearTimeout(t);
    }
    prevState.current = state;
  }, [state]);

  useEffect(() => () => {
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
  }, []);

  const isChest = type === 'treasure';
  const isLocked = state === 'locked';
  const isDone = state === 'done';
  const isOpen = state === 'unlocked';

  const handleClick = () => {
    if (isLocked) {
      soundManager.play('pop');
      setShake(true);
      setShowHint(true);
      window.setTimeout(() => setShake(false), 500);
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setShowHint(false), 2200);
      return;
    }
    soundManager.play('click');
    onOpen(nodeId);
  };

  const label = isChest ? 'Treasure Chest' : 'Challenge Pack';
  const hint = isChest
    ? 'Finish the 4 lessons and the pack above to unlock!'
    : `Finish the ${lessonsCovered} lessons above to unlock!`;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${shake ? 'animate-shake' : ''}`}
      data-auto-revision-node={type}
      data-auto-revision-state={state}
    >
      {/* Attention ring for an unlocked node */}
      {isOpen && (
        <span
          className={`absolute rounded-full pointer-events-none animate-ping ${isChest ? CHEST_GLOW[biome].ping : 'bg-violet-500/30'}`}
          style={{ width: 64, height: 64, animationDuration: '1.8s' }}
        />
      )}
      {isOpen && (
        <span
          className={`absolute rounded-full blur-xl pointer-events-none ${isChest ? CHEST_GLOW[biome].halo : 'bg-fuchsia-400/40'}`}
          style={{ width: isChest ? 78 : 84, height: isChest ? 78 : 84 }}
        />
      )}

      <motion.button
        type="button"
        aria-label={`${label}${isLocked ? ' (locked)' : isDone ? ' (done)' : ''}`}
        onClick={handleClick}
        initial={false}
        animate={
          justUnlocked
            ? { scale: [1, 1.35, 0.92, 1.08, 1], rotate: [0, -8, 8, -4, 0] }
            : isOpen
              ? { y: [0, -4, 0] }
              : { scale: 1, y: 0 }
        }
        transition={
          justUnlocked
            ? { duration: 0.9, ease: 'easeOut' }
            : isOpen
              ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.2 }
        }
        whileTap={{ scale: 0.92 }}
        className="relative cursor-pointer outline-none"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        {isChest ? (
          <ThemedChest biome={biome} isLocked={isLocked} isDone={isDone} />
        ) : (
          <div className="relative w-16 h-16">
            {/* 3D base */}
            <div
              className={`absolute inset-0 rounded-full translate-y-[5px] ${
                isLocked ? 'bg-slate-400' : isDone ? 'bg-violet-800/80' : 'bg-violet-800'
              }`}
            />
            <div
              className={`relative w-full h-full rounded-full border-2 flex items-center justify-center overflow-hidden rotate-0 ${
                isLocked
                  ? 'bg-gradient-to-b from-slate-200 to-slate-300 border-white'
                  : isDone
                    ? 'bg-gradient-to-b from-violet-400 to-purple-600 border-violet-200'
                    : 'bg-gradient-to-b from-fuchsia-400 via-violet-500 to-purple-700 border-white'
              }`}
              style={{
                boxShadow: isLocked
                  ? 'inset 0 2px 4px rgba(255,255,255,0.8)'
                  : '0 8px 20px rgba(124,58,237,0.35), inset 0 2px 6px rgba(255,255,255,0.55)',
              }}
            >
              {isOpen && (
                <div
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 pointer-events-none"
                  style={{ animation: 'env-shimmer-sweep 3.5s ease-in-out infinite' }}
                />
              )}
              <Zap
                className={`relative w-8 h-8 stroke-[2.5px] ${
                  isLocked ? 'text-slate-400 fill-slate-400/40' : 'text-white fill-yellow-300 drop-shadow-[0_2px_3px_rgba(76,29,149,0.6)]'
                }`}
              />
            </div>
          </div>
        )}

        {/* Corner badge: lock / check */}
        {isLocked && (
          <span className="absolute -bottom-1 -right-1 z-10 w-6 h-6 rounded-full bg-slate-600 border-2 border-white flex items-center justify-center shadow">
            <Lock className="w-3 h-3 text-white stroke-[3px]" />
          </span>
        )}
        {isDone && (
          <span className="absolute -bottom-1 -right-1 z-10 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow">
            <Check className="w-3.5 h-3.5 text-white stroke-[4px]" />
          </span>
        )}
      </motion.button>

      {/* Short label under the node */}
      {showLabel && <span
        className={`absolute top-[calc(100%+4px)] left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-[1px] rounded-full text-[9px] font-black uppercase tracking-wider pointer-events-none ${
          isLocked
            ? 'bg-white/80 text-slate-400 border border-slate-200'
            : isChest
              ? 'bg-amber-100 text-amber-700 border border-amber-300'
              : 'bg-violet-100 text-violet-700 border border-violet-300'
        }`}
      >
        {isChest ? 'Treasure' : 'Challenge'}
      </span>}

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 z-[60] w-[170px] px-3 py-2 rounded-2xl bg-slate-800 text-white text-[11px] font-bold leading-snug text-center shadow-xl pointer-events-none"
          >
            {hint}
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-slate-800" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default AutoRevisionPathNode;
