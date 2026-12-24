import { memo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Trophy, Check, Play, Bookmark, Leaf, Lock, Puzzle, Flag, BookOpen, Gift, Zap, Star, HelpCircle, Bot, Crown } from 'lucide-react';
import { soundManager } from '../lib/sounds';
import chestImg from '@/Chest.webp';

interface EnvironmentLessonNodeProps {
  biomeIdx: number;
  state: 'locked' | 'active' | 'completed';
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  isChest?: boolean;
  isChallenge?: boolean;
  isBonus?: boolean;
  isPuzzle?: boolean;
  isCheckpoint?: boolean;
  isStory?: boolean;
  bookmarked?: boolean;
  difficulty?: string;
  selectedDifficulty?: string;
  chestIconUrl?: string;
  chest_icon_url?: string;
  /** False = same look, standing still. The map moves only the current lesson: dozens of looping buttons made it lag. */
  animated?: boolean;
}

/**
 * Soft light around a button: the falloff of a blurred disc, painted as a gradient. A real CSS blur has to be
 * worked out again for every piece of the map that scrolls in, so on phones the buttons came in late.
 */
const GLOWS = {
  soft: { inset: 'calc(-1.25rem - 26px)', falloff: [1, 1, 0.99, 0.96, 0.87, 0.72, 0.5, 0.28, 0.13, 0.04, 0] },
  wide: { inset: 'calc(-1rem - 53px)', falloff: [0.76, 0.73, 0.66, 0.55, 0.42, 0.29, 0.18, 0.1, 0.05, 0.02, 0] },
  halo: { inset: 'calc(-2rem - 88px)', falloff: [0.6, 0.58, 0.51, 0.42, 0.32, 0.22, 0.14, 0.08, 0.04, 0.02, 0] },
};

function Glow({ kind, rgb, alpha, pulse }: { kind: keyof typeof GLOWS; rgb: string; alpha: number; pulse?: boolean }) {
  const { inset, falloff } = GLOWS[kind];
  const stops = falloff.map((f, i) => `rgba(${rgb},${(f * alpha).toFixed(3)}) ${i * 10}%`).join(',');
  return (
    <div
      className={`absolute -z-10 pointer-events-none ${pulse ? 'animate-pulse' : ''}`}
      style={{ inset, background: `radial-gradient(closest-side,${stops})` }}
    />
  );
}

const EnvironmentLessonNode = memo(function EnvironmentLessonNode({
  biomeIdx,
  state,
  onClick,
  className = '',
  size = 'md',
  isChest = false,
  isChallenge = false,
  isBonus = false,
  isPuzzle = false,
  isCheckpoint = false,
  isStory = false,
  bookmarked = false,
  difficulty = 'All',
  selectedDifficulty = 'All',
  chestIconUrl,
  chest_icon_url,
  animated = true
}: EnvironmentLessonNodeProps) {
  /** An endless animation, only on a button that may move. */
  const run = (animation: string) => (animated ? animation : undefined);

  const isSpaceBiome = biomeIdx === 3;
  const currentBiome = biomeIdx % 3; // 0: Snow Valley, 1: Emerald Forest, 2: Alpine Mountains
  const actualBiomeIdx = biomeIdx % 5;
  const DEFAULT_DATABASE_CHEST_URL = '/Chest.webp';
  const currentChestImg = chestIconUrl || chest_icon_url || DEFAULT_DATABASE_CHEST_URL;

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20'
  };

  const handlePress = () => {
    console.log(`[EnvironmentLessonNode] Press/Click triggered: biomeIdx=${biomeIdx}, state="${state}", isChest=${isChest}, isChallenge=${isChallenge}, isBonus=${isBonus}`);
    soundManager.play('click');
    if (onClick) onClick();
  };

  // Helper to render the inner icon based on lesson type & state
  const renderInnerIcon = () => {
    if (isChest) {
      return (
        <div className="relative flex items-center justify-center">
          <img 
            src={currentChestImg} 
            alt="Chest" 
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/Chest.webp'; }}
            className={`w-10 h-10 object-contain drop-shadow-[0_2.5px_5px_rgba(0,0,0,0.25)] ${state === 'locked' ? 'opacity-40 grayscale' : animated ? 'animate-bounce' : ''}`}
            style={{ animationDuration: state === 'locked' ? '0s' : '3.5s' }}
            referrerPolicy="no-referrer"
          />
          {state === 'completed' && (
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 border border-white shadow-sm flex items-center justify-center z-20">
              <Check className="w-3.5 h-3.5 text-white stroke-[4px]" />
            </div>
          )}
          {state === 'locked' && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <Lock className="w-4.5 h-4.5 text-slate-800 fill-slate-600/20 stroke-[3px] drop-shadow-sm" />
            </div>
          )}
        </div>
      );
    }

    if (state === 'completed') {
      return <Check className="w-8 h-8 text-white stroke-[4.5px] drop-shadow-[0_1.5px_3px_rgba(255,255,255,0.15)]" />;
    }

    if (isChallenge) {
      const iconClass = size === 'sm' ? "w-6 h-6 text-white stroke-[2.5px]" : size === 'md' ? "w-8 h-8 text-white stroke-[2.5px]" : "w-11 h-11 text-white stroke-[2.5px]";
      return <Zap className={`${iconClass} fill-white`} />;
    }

    if (state === 'locked') {
      const lockSize = size === 'sm' ? "w-4.5 h-4.5" : size === 'md' ? "w-5.5 h-5.5" : "w-6.5 h-6.5";
      const isWhiteLock = actualBiomeIdx === 1 || actualBiomeIdx === 2 || actualBiomeIdx === 3 || actualBiomeIdx === 4;
      return (
        <Lock 
          className={`${lockSize} ${
            isWhiteLock 
              ? 'text-white/95 fill-white/25' 
              : 'text-slate-700/95 dark:text-slate-200 fill-slate-600/40 dark:fill-slate-300/30'
          } stroke-[2.5px] drop-shadow-sm`} 
        />
      );
    }

    // Centered, large, minimal, and highly legible icons for active nodes
    const iconClass = size === 'sm' ? "w-6 h-6 text-white stroke-[2.5px]" : size === 'md' ? "w-8 h-8 text-white stroke-[2.5px]" : "w-11 h-11 text-white stroke-[2.5px]";

    if (isBonus) {
      return <Crown className={`${iconClass} fill-white/20`} />;
    }

    if (isCheckpoint) {
      return <HelpCircle className={`${iconClass} fill-white/20`} />;
    }

    if (isPuzzle || isStory) {
      return <Bot className={`${iconClass} fill-white/10`} />;
    }

    // Default: Play icon for active lesson
    return <Play className={`${iconClass} fill-white translate-x-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]`} />;
  };



  if (isChest) {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <motion.div
          whileHover={{ scale: 1.10 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClick ? handlePress : undefined}
          className="relative flex items-center justify-center cursor-pointer"
        >
          {/* Render the chest image: increased size (w-28 h-28) without any pedestal base */}
          <div className="relative flex items-center justify-center">
            <img 
              src={currentChestImg} 
              alt="Chest" 
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/Chest.webp'; }}
              className={`w-28 h-28 object-contain transition-transform duration-300 ${
                state === 'locked' ? 'opacity-40 grayscale' : ''
              }`}
              referrerPolicy="no-referrer"
            />
            {state === 'completed' && (
              <div className="absolute bottom-2 right-2 bg-emerald-500 rounded-full p-1 border-2 border-white shadow-md flex items-center justify-center z-20">
                <Check className="w-4 h-4 text-white stroke-[4.5px]" />
              </div>
            )}
            {state === 'locked' && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="bg-slate-900/60 rounded-full p-2 backdrop-blur-[1.5px] border border-white/20 shadow-lg">
                  <Lock className="w-5 h-5 text-white stroke-[3px]" />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Bookmark Ribbon Widget (Shared across all biomes) */}
        {bookmarked && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 z-30 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center shadow-lg"
          >
            <Bookmark size={11} className="text-white fill-current" />
          </motion.div>
        )}
      </div>
    );
  }

  if (isChallenge) {
    const isCompleted = state === 'completed';
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>

        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]} ${state === 'active' && animated ? 'animate-env-breathe-slow' : ''}`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {isCompleted ? (
            <>
              {/* Clean golden completion glow */}
              <Glow kind="wide" rgb="251,191,36" alpha={0.25} />
              <div className="absolute -inset-2.5 rounded-full border border-amber-300/40 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-slate-300/40 translate-y-[6px] -z-20 pointer-events-none" />
              <div className="absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 bg-amber-700" />
              <button
                onClick={onClick ? handlePress : undefined}
                className="w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] border-amber-200 bg-gradient-to-b from-amber-300 via-amber-400 to-yellow-500 text-white shadow-[0_6px_20px_rgba(245,158,11,0.45),inset_0_2px_6px_rgba(255,255,255,0.75)]"
              >
                <span className="relative z-10 flex items-center justify-center">
                  <Check className={`${size === 'sm' ? "w-6 h-6" : size === 'md' ? "w-8 h-8" : "w-11 h-11"} text-white stroke-[4.5px] drop-shadow-[0_2px_4px_rgba(180,83,9,0.5)]`} />
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Active & Inactive/Locked State for Challenge Pack Node:
                  Keep active state design (strike icon + golden yellow color + energetic aura) even when locked */}
              {/* Soft Rotating Energy Ring */}
              <div 
                className={`absolute -inset-4 rounded-full border-2 border-amber-400/50 border-dashed pointer-events-none ${animated ? 'animate-env-rotate-clockwise' : ''}`}
              />
              <div 
                className={`absolute -inset-6 rounded-full border border-amber-300/30 pointer-events-none ${animated ? 'animate-env-rotate-counter' : ''}`}
              />
              {/* Soft breathing background glow */}
              <Glow kind="halo" rgb="251,191,36" alpha={0.25} pulse={animated} />
              {/* Orbiting particles - GPU CSS accelerated */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div 
                    className="absolute w-1.5 h-1.5 bg-amber-200 rounded-full shadow-xs"
                    style={{ animation: 'cosmic-orbit-1 6s linear infinite' }}
                  />
                  <div 
                    className="absolute w-1 h-1 bg-white rounded-full shadow-xs"
                    style={{ animation: 'cosmic-orbit-2 8s linear infinite' }}
                  />
                </div>
              )}

              {/* Base Container Button Structure with 3D physical checkpoint style */}
              <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-slate-300/40 translate-y-[6px] -z-20 pointer-events-none" />
              <div className="absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 bg-amber-700" />
              <button
                onClick={onClick ? handlePress : undefined}
                className="w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] border-white bg-gradient-to-b from-amber-300 via-amber-400 to-yellow-500 text-white shadow-[0_8px_24px_rgba(245,158,11,0.4),inset_0_2px_6px_rgba(255,255,255,0.7)]"
              >
                {/* Shimmer sweep */}
                {animated && <div 
                  className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                  style={{
                    animation: 'env-shimmer-slide 4s ease-in-out infinite backwards',
                    animationDelay: '1.5s'
                  }}
                />}

                {/* Inner Content Icon: Strike (Zap) */}
                <span className="relative z-10 flex items-center justify-center">
                  <Zap className={`${size === 'sm' ? "w-6 h-6" : size === 'md' ? "w-8 h-8" : "w-11 h-11"} text-white stroke-[2.5px] fill-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]`} />
                </span>
              </button>
            </>
          )}
        </motion.div>

        {/* Bookmark Ribbon Widget */}
        {bookmarked && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 z-30 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center shadow-lg"
          >
            <Bookmark size={11} className="text-white fill-current" />
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>

      {/* -----------------------------------------------------------------
          UNIT 1 — SNOW VALLEY (currentBiome === 0)
          ----------------------------------------------------------------- */}
      {!isSpaceBiome && currentBiome === 0 && (
        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]}`}
          style={{
            animation: state === 'active' && animated ? 'env-breathe-slow 3.5s ease-in-out infinite' : 'none'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Active Specific Elements */}
          {state === 'active' && (
            <>
              {/* Soft Rotating Energy Ring */}
              <div 
                className="absolute -inset-4 rounded-full border-2 border-sky-400/40 border-dashed pointer-events-none"
                style={{ animation: run('env-rotate-clockwise 22s linear infinite') }}
              />
              <div 
                className="absolute -inset-6 rounded-full border border-sky-300/20 pointer-events-none"
                style={{ animation: run('env-rotate-counter 30s linear infinite') }}
              />
              {/* Soft breathing background glow */}
              <Glow kind="halo" rgb="56,189,248" alpha={0.25} pulse={animated} />
              {/* Orbiting snow particles - GPU CSS accelerated */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div 
                    className="absolute w-1.5 h-1.5 bg-white rounded-full shadow-xs"
                    style={{ animation: 'cosmic-orbit-1 7s linear infinite' }}
                  />
                  <div 
                    className="absolute w-1 h-1 bg-sky-200 rounded-full shadow-xs"
                    style={{ animation: 'cosmic-orbit-2 9s linear infinite' }}
                  />
                </div>
              )}
            </>
          )}

          {/* Locked Specific Elements */}
          {state === 'locked' && (
            <>
              {/* Winter fog wrapper & frost background */}
              <Glow kind="soft" rgb="255,255,255" alpha={0.1} />
              {/* Static clean outer frost ring */}
              <div className="absolute -inset-3 rounded-full border border-white/25 pointer-events-none" />
            </>
          )}

          {/* Completed Specific Elements */}
          {state === 'completed' && (
            <>
              {/* Clean completion glow */}
              <Glow kind="wide" rgb="52,211,153" alpha={0.1} />
            </>
          )}

          {/* Base Container Button Structure with 3D physical checkpoint style */}
          <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-slate-300/40 dark:bg-slate-800/40 translate-y-[6px] -z-20 pointer-events-none" />
          <div className={`absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 ${
            state === 'completed'
              ? 'bg-emerald-600'
              : state === 'active'
                ? 'bg-sky-700'
                : 'bg-slate-300/80 dark:bg-[#242424]'
          }`} />
          <button
            onClick={onClick ? handlePress : undefined}
            className={`w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] ${
              state === 'completed' 
                ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.6)]' 
                : state === 'active'
                  ? 'border-white bg-gradient-to-b from-sky-400 via-sky-500 to-blue-600 text-white shadow-[0_8px_24px_rgba(14,165,233,0.35),inset_0_2px_6px_rgba(255,255,255,0.65)]'
                  : 'border-slate-200 dark:border-slate-700/60 bg-gradient-to-b from-slate-100 to-slate-200/95 dark:from-[#303030] dark:to-[#242424] text-slate-400 dark:text-slate-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]'
            }`}
          >
            {/* Ice Shimmer effect for Active only */}
            {state === 'active' && animated && (
              <div 
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                style={{
                  animation: 'env-shimmer-slide 4s ease-in-out infinite backwards',
                  animationDelay: '1.5s'
                }}
              />
            )}

            {/* Frost on Edges for Locked State */}
            {state === 'locked' && (
              <div className="absolute inset-0 border border-sky-200/25 rounded-full pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,rgba(224,242,254,0.2)_100%)]" />
            )}

            {/* Inner Content Icon */}
            <span className="relative z-10 flex items-center justify-center">
              {renderInnerIcon()}
            </span>

            {/* Custom Snowflake Vector embedded inside Snow node */}
            {state === 'completed' && !isChest && !isChallenge && !isBonus && (
              <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none">
                <svg className="w-12 h-12 text-sky-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2v20M17 5L7 19M19 12H5M19 17L5 7" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </button>
        </motion.div>
      )}

      {/* -----------------------------------------------------------------
          UNIT 2 — SAKURA FOREST (actualBiomeIdx === 1)
          ----------------------------------------------------------------- */}
      {actualBiomeIdx === 1 && (
        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]}`}
          style={{
            animation: state === 'active' && animated ? 'env-breathe-slow 3.8s ease-in-out infinite' : 'none'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Active Specific Elements */}
          {state === 'active' && (
            <>
              {/* Soft Rotating Cherry Ring */}
              <div 
                className="absolute -inset-4 rounded-full border border-pink-400/35 pointer-events-none"
                style={{ animation: run('env-rotate-clockwise 26s linear infinite') }}
              />
              <div 
                className="absolute -inset-6 rounded-full border border-pink-300/15 pointer-events-none"
                style={{ animation: run('env-rotate-counter 32s linear infinite') }}
              />
              {/* Glowing blossom energy ring */}
              <Glow kind="halo" rgb="236,72,153" alpha={0.15} />
              {/* Orbiting glowing cherry blossoms - GPU CSS accelerated */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div 
                    className="absolute text-[11px] select-none"
                    style={{ animation: 'cosmic-orbit-1 7s linear infinite' }}
                  >
                    🌸
                  </div>
                  <div 
                    className="absolute w-1 h-1 bg-pink-200 rounded-full shadow-[0_0_4px_#ec4899]"
                    style={{ animation: 'cosmic-orbit-2 9s linear infinite' }}
                  />
                </div>
              )}
            </>
          )}

          {/* Locked Specific Elements */}
          {state === 'locked' && (
            <>
              <Glow kind="soft" rgb="80,7,36" alpha={0.05} />
              <div className="absolute inset-[-4px] pointer-events-none z-20">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full overflow-visible">
                  <path
                    d="M 15 50 C 15 30, 30 15, 50 15 C 70 15, 85 30, 85 50 C 85 70, 70 85, 50 85 Z"
                    stroke="#db2777"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </>
          )}

          {/* Completed Specific Elements */}
          {state === 'completed' && (
            <>
              <div className="absolute inset-[-6px] pointer-events-none z-10">
                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                  <circle cx="50" cy="8" r="3.5" fill="#db2777" />
                  <circle cx="50" cy="8" r="1" fill="#fbcfe8" />
                  <circle cx="20" cy="20" r="3" fill="#ec4899" />
                  <circle cx="80" cy="20" r="3" fill="#f472b6" />
                </svg>
              </div>
            </>
          )}

          {/* Base Container Button Structure with 3D physical checkpoint style */}
          <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-pink-950/20 translate-y-[6px] -z-20 pointer-events-none" />
          <div className={`absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 ${
            state === 'completed'
              ? 'bg-emerald-700'
              : state === 'active'
                ? 'bg-pink-700'
                : 'bg-pink-900/40'
          }`} />
          <button
            onClick={onClick ? handlePress : undefined}
            className={`w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] ${
              state === 'completed' 
                ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.6)]' 
                : state === 'active'
                  ? 'border-white bg-gradient-to-b from-pink-400 via-pink-500 to-rose-600 text-white shadow-[0_8px_24px_rgba(236,72,153,0.35),inset_0_2px_6px_rgba(255,255,255,0.65)]'
                  : 'border-pink-950/60 bg-gradient-to-b from-pink-900/40 to-pink-950/50 text-pink-700/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.15)]'
            }`}
          >
            {state === 'active' && animated && (
              <div 
                className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-transparent via-pink-200/20 to-transparent pointer-events-none"
                style={{
                  animation: 'env-shimmer-slide 5s ease-in-out infinite backwards'
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              {renderInnerIcon()}
            </span>
          </button>
        </motion.div>
      )}

      {/* -----------------------------------------------------------------
          UNIT 3 — LOST DESERT (actualBiomeIdx === 2)
          ----------------------------------------------------------------- */}
      {actualBiomeIdx === 2 && (
        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]}`}
          style={{
            animation: state === 'active' && animated ? 'env-breathe-slow 3.6s ease-in-out infinite' : 'none'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Active Specific Elements */}
          {state === 'active' && (
            <>
              <div 
                className="absolute -inset-4 rounded-full border border-yellow-400/35 pointer-events-none"
                style={{ animation: run('env-rotate-clockwise 24s linear infinite') }}
              />
              <div 
                className="absolute -inset-6 rounded-full border border-amber-300/15 pointer-events-none"
                style={{ animation: run('env-rotate-counter 28s linear infinite') }}
              />
              <Glow kind="halo" rgb="245,158,11" alpha={0.15} pulse={animated} />
              {/* Orbiting glowing dust - GPU CSS accelerated */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div 
                    className="absolute text-[10px] select-none"
                    style={{ animation: 'cosmic-orbit-1 7s linear infinite' }}
                  >
                    🌵
                  </div>
                </div>
              )}
            </>
          )}

          {/* Locked Specific Elements */}
          {state === 'locked' && (
            <>
              <Glow kind="soft" rgb="69,26,3" alpha={0.05} />
              <div className="absolute inset-[-4px] pointer-events-none z-20 opacity-60">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                  <polygon points="50,15 75,30 70,52 50,38" fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.3)" strokeWidth="0.8" />
                  <polygon points="50,15 25,30 30,52 50,38" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.3)" strokeWidth="0.8" />
                </svg>
              </div>
            </>
          )}

          {/* Completed Specific Elements */}
          {state === 'completed' && (
            <>
              <Glow kind="wide" rgb="120,53,15" alpha={0.05} />
            </>
          )}

          {/* Base Container Button Structure with 3D physical checkpoint style */}
          <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-amber-950/25 translate-y-[6px] -z-20 pointer-events-none" />
          <div className={`absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 ${
            state === 'completed'
              ? 'bg-emerald-600'
              : state === 'active'
                ? 'bg-yellow-700'
                : 'bg-yellow-950/40'
          }`} />
          <button
            onClick={onClick ? handlePress : undefined}
            className={`w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] ${
              state === 'completed' 
                ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.6)]' 
                : state === 'active'
                  ? 'border-white bg-gradient-to-b from-amber-400 via-yellow-500 to-amber-600 text-white shadow-[0_8px_24px_rgba(245,158,11,0.35),inset_0_2px_6px_rgba(255,255,255,0.65)]'
                  : 'border-yellow-900/60 bg-gradient-to-b from-yellow-900/40 to-yellow-950/50 text-yellow-700/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.15)]'
            }`}
          >
            {state === 'active' && animated && (
              <div 
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
                style={{
                  animation: 'env-shimmer-slide 4.5s ease-in-out infinite backwards'
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              {renderInnerIcon()}
            </span>
          </button>
        </motion.div>
      )}

      {/* -----------------------------------------------------------------
          UNIT 4 — MAGMA FORGE (actualBiomeIdx === 3)
          ----------------------------------------------------------------- */}
      {actualBiomeIdx === 3 && (
        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]}`}
          style={{
            animation: state === 'active' && animated ? 'env-breathe-slow 3.4s ease-in-out infinite' : 'none'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Active Specific Elements */}
          {state === 'active' && (
            <>
              <div 
                className="absolute -inset-4 rounded-full border border-red-500/30 border-dashed pointer-events-none"
                style={{ animation: run('env-rotate-clockwise 18s linear infinite') }}
              />
              <div 
                className="absolute -inset-6 rounded-full border border-orange-500/15 pointer-events-none"
                style={{ animation: run('env-rotate-counter 24s linear infinite') }}
              />
              <Glow kind="halo" rgb="220,38,38" alpha={0.2} pulse={animated} />
              {/* Hot ash sparks - GPU CSS accelerated */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div 
                    className="absolute w-1.5 h-1.5 bg-orange-400 rounded-full shadow-[0_0_6px_#ea580c]"
                    style={{ animation: 'cosmic-orbit-1 6s linear infinite' }}
                  />
                </div>
              )}
            </>
          )}

          {/* Locked Specific Elements */}
          {state === 'locked' && (
            <>
              <Glow kind="wide" rgb="69,10,10" alpha={0.1} />
            </>
          )}

          {/* Completed Specific Elements */}
          {state === 'completed' && (
            <>
              <Glow kind="wide" rgb="239,68,68" alpha={0.1} />
            </>
          )}

          {/* Base Container Button Structure with 3D physical checkpoint style */}
          <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-stone-950/60 translate-y-[6px] -z-20 pointer-events-none" />
          <div className={`absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 ${
            state === 'completed'
              ? 'bg-emerald-600'
              : state === 'active'
                ? 'bg-red-950'
                : 'bg-stone-900/80'
          }`} />
          <button
            onClick={onClick ? handlePress : undefined}
            className={`w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] ${
              state === 'completed' 
                ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.6)]' 
                : state === 'active'
                  ? 'border-red-500 bg-gradient-to-tr from-stone-950 via-red-900 to-orange-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4),inset_0_2px_6px_rgba(255,255,255,0.45)]'
                  : 'border-stone-850 bg-gradient-to-tr from-stone-900 via-stone-850 to-stone-900 text-stone-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]'
            }`}
          >
            {state === 'active' && animated && (
              <div 
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-red-400/20 to-transparent pointer-events-none"
                style={{
                  animation: 'env-shimmer-slide 4.5s ease-in-out infinite backwards'
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              {renderInnerIcon()}
            </span>
          </button>
        </motion.div>
      )}

      {/* -----------------------------------------------------------------
          UNIT 5 — GALAXY NEXUS (actualBiomeIdx === 4)
          ----------------------------------------------------------------- */}
      {actualBiomeIdx === 4 && (
        <motion.div
          onTap={handlePress}
          onClick={handlePress}
          className={`relative rounded-full flex items-center justify-center ${sizeClasses[size]}`}
          style={{
            animation: state === 'active' && animated ? 'cosmic-breathe 4s ease-in-out infinite' : 'none'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Active Specific Elements */}
          {state === 'active' && (
            <>
              <div 
                className="absolute -inset-4 rounded-full border border-purple-400/30 border-dashed pointer-events-none"
                style={{ animation: run('cosmic-halo-rotate 16s linear infinite') }}
              />
              <div 
                className="absolute -inset-5 rounded-full border border-cyan-400/15 pointer-events-none"
                style={{ animation: run('env-rotate-counter 24s linear infinite') }}
              />
              <Glow kind="halo" rgb="168,85,247" alpha={0.2} />
              {/* Orbiting sparkles */}
              {animated && (
                <div className="absolute inset-0 pointer-events-none">
                  <div 
                    className="absolute w-1.5 h-1.5 bg-cyan-300 rounded-full blur-[0.5px]" 
                    style={{ animation: 'cosmic-orbit-1 6s linear infinite' }} 
                  />
                  <div 
                    className="absolute w-1 h-1 bg-purple-300 rounded-full blur-[0.5px]" 
                    style={{ animation: 'cosmic-orbit-2 8s linear infinite' }} 
                  />
                </div>
              )}
            </>
          )}

          {/* Locked Specific Elements */}
          {state === 'locked' && (
            <>
              <Glow kind="wide" rgb="99,102,241" alpha={0.1} />
            </>
          )}

          {/* Completed Specific Elements */}
          {state === 'completed' && (
            <>
              <div className="absolute -inset-2.5 rounded-full border border-purple-400/20 pointer-events-none" />
              <Glow kind="wide" rgb="168,85,247" alpha={0.1} />
              <div className="absolute -top-1.5 -right-1.5 z-20 pointer-events-none" style={{ animation: run('cosmic-sparkle 7s ease-in-out infinite') }}>
                <Sparkles className="w-4 h-4 text-purple-300" />
              </div>
            </>
          )}

          {/* Base Container Button Structure with 3D physical checkpoint style */}
          <div className="absolute inset-x-0 bottom-0 h-full rounded-full bg-indigo-950/50 translate-y-[6px] -z-20 pointer-events-none" />
          <div className={`absolute inset-0 rounded-full translate-y-[5px] -z-10 transition-colors duration-300 ${
            state === 'completed'
              ? 'bg-emerald-600'
              : state === 'active'
                ? 'bg-indigo-900'
                : 'bg-indigo-950/80'
          }`} />
          <button
            onClick={onClick ? handlePress : undefined}
            className={`w-full h-full rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 relative overflow-hidden border-2 active:translate-y-[4px] ${
              state === 'completed' 
                ? 'border-emerald-300 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.6)]' 
                : state === 'active'
                  ? 'border-purple-400 bg-gradient-to-tr from-indigo-950 via-purple-900 to-indigo-700 text-purple-200 shadow-[0_0_20px_rgba(168,85,247,0.5),inset_0_2px_8px_rgba(255,255,255,0.55)]'
                  : 'border-indigo-900/50 bg-gradient-to-tr from-indigo-950/40 via-slate-900/40 to-indigo-950/30 text-indigo-500/40 shadow-[inset_0_2px_4px_rgba(0,0,0,0.25)]'
            }`}
          >
            {state === 'active' && animated && (
              <div 
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
                style={{
                  animation: 'env-shimmer-slide 4.5s ease-in-out infinite backwards'
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              {renderInnerIcon()}
            </span>
          </button>
        </motion.div>
      )}

      {/* Bookmark Ribbon Widget (Shared across all biomes) */}
      {bookmarked && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 z-30 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center shadow-lg"
        >
          <Bookmark size={11} className="text-white fill-current" />
        </motion.div>
      )}


    </div>
  );
});

export default EnvironmentLessonNode;
