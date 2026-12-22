import { memo } from 'react';
import { Bookmark, Check, Crown, Lock, Play, Zap } from 'lucide-react';
import { mixHex } from '../../lib/unitBackgrounds';

export type MapLessonState = 'current' | 'completed' | 'unlocked' | 'locked';

interface MapLessonNodeProps {
  state: MapLessonState;
  /** The unit's lesson colour. */
  color: string;
  title: string;
  isChest?: boolean;
  isChallenge?: boolean;
  isBonus?: boolean;
  bookmarked?: boolean;
  chestIconUrl?: string;
  onClick: () => void;
}

const SIZE: Record<MapLessonState, number> = { current: 68, completed: 58, unlocked: 58, locked: 56 };
const CHALLENGE_SIZE = 62;
const CHEST_SIZE = 64;
const CHALLENGE_COLOR = '#8B3DFF';
const LOCKED_GREY = '#7C8496';

/** Round lesson button on the adventure map. Only the current lesson is animated. */
const MapLessonNode = memo(function MapLessonNode({
  state, color, title, isChest, isChallenge, isBonus, bookmarked, chestIconUrl, onClick,
}: MapLessonNodeProps) {
  const isLocked = state === 'locked';
  const isCurrent = state === 'current';
  const size = isChest ? CHEST_SIZE : isChallenge ? CHALLENGE_SIZE : SIZE[state];
  const base = isChallenge ? CHALLENGE_COLOR : color;
  const fill = isLocked && !isChallenge ? mixHex(base, LOCKED_GREY, 0.65) : base;
  const badge = (isChest || isChallenge) && (isLocked || state === 'completed');

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}${isLocked ? ' (locked)' : state === 'completed' ? ' (done)' : ''}`}
      className={`map-node relative flex items-center justify-center rounded-full cursor-pointer outline-none ${isCurrent ? 'map-node-current' : ''}`}
      style={{
        width: size,
        height: size,
        color: base,
        opacity: isLocked && !isChest && !isChallenge ? 0.6 : 1,
        WebkitTapHighlightColor: 'transparent',
        ...(isChest ? null : {
          backgroundColor: fill,
          border: '3px solid rgba(255,255,255,0.9)',
          boxShadow: `inset 0 -5px 0 rgba(0,0,0,0.16)${isCurrent ? `, 0 0 18px ${base}99` : ''}`,
        }),
      }}
    >
      {isChest ? (
        <img
          src={chestIconUrl || '/Chest.webp'}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          onError={(e) => { if (!e.currentTarget.src.endsWith('/Chest.webp')) e.currentTarget.src = '/Chest.webp'; }}
          className="w-full h-full object-contain"
        />
      ) : isChallenge ? (
        <Zap className="w-7 h-7 text-white fill-white stroke-[2.5px]" />
      ) : state === 'completed' ? (
        <Check className="w-7 h-7 text-white stroke-[4.5px]" />
      ) : isLocked ? (
        <Lock className="w-5 h-5 text-white stroke-[2.75px]" />
      ) : isBonus ? (
        <Crown className="w-7 h-7 text-white fill-white/20 stroke-[2.5px]" />
      ) : (
        <Play className={`${isCurrent ? 'w-8 h-8' : 'w-7 h-7'} text-white fill-white translate-x-0.5 stroke-[2.5px]`} />
      )}

      {badge && (
        <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${isLocked ? 'bg-slate-600' : 'bg-emerald-500'}`}>
          {isLocked ? <Lock className="w-3 h-3 text-white stroke-[3px]" /> : <Check className="w-3.5 h-3.5 text-white stroke-[4px]" />}
        </span>
      )}
      {bookmarked && (
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-pink-500 rounded-full border-2 border-white flex items-center justify-center">
          <Bookmark size={11} className="text-white fill-current" />
        </span>
      )}
    </button>
  );
});

export default MapLessonNode;
