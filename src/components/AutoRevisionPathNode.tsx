import { memo, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Zap } from 'lucide-react';
import { soundManager } from '../lib/sounds';
import type { AutoNodeState, AutoRevisionType } from '../lib/autoRevisionNodes';

interface AutoRevisionPathNodeProps {
  type: AutoRevisionType;
  state: AutoNodeState;
  nodeId: string;
  /** Number of lessons the kid still has to finish (shown in the locked hint). */
  lessonsCovered: number;
  /** Small "Challenge" / "Treasure" tag under the node. */
  showLabel?: boolean;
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
          className={`absolute rounded-full pointer-events-none animate-ping ${isChest ? 'bg-amber-400/35' : 'bg-violet-500/30'}`}
          style={{ width: 58, height: 58, animationDuration: '1.8s' }}
        />
      )}
      {isOpen && (
        <span
          className={`absolute rounded-full blur-xl pointer-events-none ${isChest ? 'bg-amber-300/50' : 'bg-fuchsia-400/40'}`}
          style={{ width: 84, height: 84 }}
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
          <div className="relative w-[60px] h-[60px] flex items-center justify-center">
            {/* Golden pedestal */}
            <div
              className={`absolute inset-x-1 bottom-0 h-[22px] rounded-[50%] ${
                isLocked ? 'bg-slate-300/80' : 'bg-gradient-to-b from-amber-300 to-amber-500'
              }`}
              style={{ boxShadow: isLocked ? 'none' : '0 4px 0 #b45309, 0 8px 16px rgba(245,158,11,0.35)' }}
            />
            <img
              src="/Chest.webp"
              alt=""
              draggable={false}
              className={`relative w-[58px] h-[58px] object-contain -translate-y-1.5 drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)] transition-[filter,opacity] duration-300 ${
                isLocked ? 'grayscale opacity-55' : isDone ? 'opacity-90 saturate-[0.8]' : ''
              }`}
            />
          </div>
        ) : (
          <div className="relative w-[58px] h-[58px]">
            {/* 3D base */}
            <div
              className={`absolute inset-0 rounded-[18px] translate-y-[5px] ${
                isLocked ? 'bg-slate-400' : isDone ? 'bg-violet-800/80' : 'bg-violet-800'
              }`}
            />
            <div
              className={`relative w-full h-full rounded-[18px] border-2 flex items-center justify-center overflow-hidden rotate-0 ${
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
