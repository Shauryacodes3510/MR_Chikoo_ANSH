import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Edit3, Settings2, Share2, X } from 'lucide-react';
import { ALL_BADGES } from '../../constants';
import { cleanPlayerName, validatePlayerName } from '../../lib/certificateIdentity';
import { getLeagueStyle, getLevelInfo } from '../../lib/level';
import { getFrameById } from '../../lib/profileCosmetics';
import { soundManager } from '../../lib/sounds';

export interface ProfileHeroCardProps {
  username: string;
  onSaveName: (newName: string) => void;
  spaceTitle: string;
  spaceMotto: string;
  onSaveMotto: (newMotto: string) => void;
  isPlus: boolean;
  effectiveXp: number;
  currentLeagueId: string;
  equippedFrameId: string;
  profilePhotoUrl: string | null;
  showPhoto: boolean;
  onPhotoError: () => void;
  CurrentAvatarIcon: React.ComponentType<{ className?: string; size?: number }>;
  onAvatarClick: () => void;
  onTitleClick: () => void;
  onSettingsClick: () => void;
  onShareClick: () => void;
  createdAtIso?: string | null;
  pinnedBadgeIds: string[];
  earnedBadges: string[];
}

const RING_RADIUS = 36;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const MOTTO_MAX_LENGTH = 50;

function formatMemberSince(createdAtIso?: string | null): string {
  if (createdAtIso) {
    const parsed = new Date(createdAtIso);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = parsed.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      });
      return `Member since ${formatted}`;
    }
  }
  return 'New AI Explorer';
}

export default function ProfileHeroCard({
  username,
  onSaveName,
  spaceTitle,
  spaceMotto,
  onSaveMotto,
  isPlus,
  effectiveXp,
  currentLeagueId,
  equippedFrameId,
  profilePhotoUrl,
  showPhoto,
  onPhotoError,
  CurrentAvatarIcon,
  onAvatarClick,
  onTitleClick,
  onSettingsClick,
  onShareClick,
  createdAtIso,
  pinnedBadgeIds,
  earnedBadges,
}: ProfileHeroCardProps) {
  const levelInfo = useMemo(() => getLevelInfo(effectiveXp), [effectiveXp]);
  const leagueStyle = useMemo(() => getLeagueStyle(currentLeagueId), [currentLeagueId]);
  const equippedFrame = useMemo(() => getFrameById(equippedFrameId), [equippedFrameId]);
  const memberSinceLabel = useMemo(() => formatMemberSince(createdAtIso), [createdAtIso]);

  // Inline name editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(username);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditingName) {
      setNameDraft(username);
      setNameError(null);
    }
  }, [username, isEditingName]);

  // Inline motto editing
  const [isEditingMotto, setIsEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(spaceMotto);

  useEffect(() => {
    if (!isEditingMotto) {
      setMottoDraft(spaceMotto);
    }
  }, [spaceMotto, isEditingMotto]);

  // Level-up confetti micro-animation (fires only when level increases mid-session)
  const prevLevelRef = useRef<number>(levelInfo.level);
  useEffect(() => {
    if (levelInfo.level > prevLevelRef.current) {
      try {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.4 },
        });
      } catch {
        // Ignore confetti errors in environments without canvas support
      }
    }
    prevLevelRef.current = levelInfo.level;
  }, [levelInfo.level]);

  const handleSaveName = () => {
    const cleaned = cleanPlayerName(nameDraft);
    const validationError = validatePlayerName(cleaned);
    if (validationError) {
      setNameError(validationError);
      return;
    }
    soundManager.play('complete');
    setNameError(null);
    setIsEditingName(false);
    onSaveName(cleaned);
  };

  const handleCancelName = () => {
    setNameDraft(username);
    setNameError(null);
    setIsEditingName(false);
  };

  const handleSaveMotto = () => {
    soundManager.play('complete');
    const trimmed = mottoDraft.trim().slice(0, MOTTO_MAX_LENGTH);
    setIsEditingMotto(false);
    onSaveMotto(trimmed);
  };

  const handleCancelMotto = () => {
    setMottoDraft(spaceMotto);
    setIsEditingMotto(false);
  };

  const sanitizedHandle = (username || 'explorer')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9_]/g, '') || 'explorer';

  const progressDashOffset = RING_CIRCUMFERENCE * (1 - levelInfo.progressRatio);
  const ringStartColor =
    equippedFrame.id !== 'frame_default' ? equippedFrame.previewColors[0] : leagueStyle.ringColor;
  const ringEndColor =
    equippedFrame.id !== 'frame_default' ? equippedFrame.previewColors[1] : leagueStyle.ringEndColor;

  const badgeMap = useMemo(() => {
    return new Map(ALL_BADGES.map((badge) => [badge.id, badge]));
  }, []);

  return (
    <section
      id="profile-hero-card"
      aria-label="AI Explorer ID Card"
      className="bg-white dark:bg-[#242424] text-[#172033] dark:text-slate-100 rounded-2xl p-3.5 pt-4 shadow-sm border border-[#E8ECF3] dark:border-slate-800 relative overflow-hidden font-display"
    >
      {/* Subtle league-colored top accent bar */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1"
        style={{
          background: `linear-gradient(90deg, ${ringStartColor}, ${ringEndColor})`,
        }}
      />

      {/* Subtle mascot watermark */}
      <img
        src="/assets/mascot-mini.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-1 -right-1 w-14 h-14 object-contain opacity-15"
      />

      {/* 1. Compact Header Row */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${leagueStyle.pillBg} ${leagueStyle.pillText} ${leagueStyle.badgeBorder}`}
          >
            <span aria-hidden="true">{leagueStyle.emoji}</span>
            <span>{leagueStyle.name}</span>
          </span>
          <span className="text-[11px] font-semibold text-[#718096] dark:text-slate-400 truncate">
            {memberSinceLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onShareClick();
            }}
            className="h-8 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[#172033] dark:text-slate-100 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
            aria-label="Share Explorer Card"
          >
            <Share2 size={13} />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onSettingsClick();
            }}
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[#172033] dark:text-slate-100 inline-flex items-center justify-center cursor-pointer active:scale-95 transition-all"
            aria-label="Profile Settings"
            id="profile-settings-btn"
          >
            <Settings2 size={15} />
          </button>
        </div>
      </div>

      {/* 2. Avatar + Identity Row */}
      <div className="relative z-10 flex items-center gap-3.5 mt-3">
        {/* Avatar / Photo + Frame + SVG Circular XP Ring */}
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 80 80"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heroXpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={ringStartColor} />
                <stop offset="100%" stopColor={ringEndColor} />
              </linearGradient>
            </defs>
            <circle
              cx={40}
              cy={40}
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth={4}
            />
            <circle
              cx={40}
              cy={40}
              r={RING_RADIUS}
              fill="none"
              stroke="url(#heroXpGrad)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={progressDashOffset}
              transform="rotate(-90 40 40)"
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>

          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onAvatarClick();
            }}
            className={`relative w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden cursor-pointer active:scale-95 transition-transform ${equippedFrame.ringClass}`}
            aria-label="Change avatar, photo, or frame"
            title="Change avatar, photo, or frame"
          >
            {showPhoto && profilePhotoUrl ? (
              <img
                src={profilePhotoUrl}
                alt={`${username}'s profile photo`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={onPhotoError}
              />
            ) : (
              <CurrentAvatarIcon className="w-8 h-8 text-[#172033] dark:text-slate-100" size={32} />
            )}
          </button>

          {/* Edit dot */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-900 dark:bg-slate-200 border-2 border-white dark:border-[#242424] text-white dark:text-slate-900 flex items-center justify-center shadow-xs"
          >
            <Edit3 size={10} />
          </span>

          {/* Overlapping bottom LVL pill */}
          <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 font-black text-[11px] leading-none px-2 py-0.5 rounded-full border-2 border-white dark:border-[#242424] shadow-xs whitespace-nowrap">
            LV {levelInfo.level}
          </span>
        </div>

        {/* Name, Handle, Title & Motto */}
        <div className="flex-1 min-w-0">
          {isEditingName ? (
            <div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') handleCancelName();
                  }}
                  maxLength={40}
                  autoFocus
                  id="edit-username-input"
                  aria-label="Explorer name"
                  className="w-full min-w-0 bg-slate-50 dark:bg-slate-800 border border-amber-400 text-[#172033] dark:text-white text-sm font-bold px-2.5 py-1 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="p-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer active:scale-95 transition-colors shrink-0"
                  aria-label="Save Name"
                >
                  <Check size={14} className="stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelName}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer active:scale-95 transition-colors shrink-0"
                  aria-label="Cancel Name Edit"
                >
                  <X size={14} />
                </button>
              </div>
              {nameError && (
                <p role="alert" className="text-[11px] font-bold text-rose-500 mt-1">
                  {nameError}
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <h2 className="text-base font-black text-[#172033] dark:text-white line-clamp-2 break-words tracking-tight leading-snug">
                {username}
              </h2>
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  setNameDraft(username);
                  setNameError(null);
                  setIsEditingName(true);
                }}
                className="p-1 text-[#718096] dark:text-slate-400 hover:text-[#172033] dark:hover:text-white rounded-lg cursor-pointer active:scale-95 transition-colors shrink-0"
                aria-label="Edit display name"
                title="Edit display name"
              >
                <Edit3 size={12} />
              </button>
              {isPlus && (
                <span className="text-[11px] font-black text-amber-950 bg-gradient-to-r from-amber-300 to-yellow-200 px-2 py-0.5 rounded-full shrink-0">
                  ★ PLUS
                </span>
              )}
            </div>
          )}

          {/* @handle + Title Pill inline */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="text-xs font-semibold text-[#718096] dark:text-slate-400 truncate">
              @{sanitizedHandle}
            </span>
            <button
              type="button"
              onClick={() => {
                soundManager.play('click');
                onTitleClick();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200/80 dark:border-amber-700/50 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full cursor-pointer active:scale-95 transition-all max-w-full"
              aria-label="Change equipped title"
            >
              <span aria-hidden="true">🏆</span>
              <span className="truncate">{spaceTitle || 'AI Explorer'}</span>
            </button>
          </div>

          {/* Inline Editable Motto */}
          {isEditingMotto ? (
            <div className="flex items-center gap-1.5 mt-1.5">
              <input
                type="text"
                value={mottoDraft}
                onChange={(e) => setMottoDraft(e.target.value.slice(0, MOTTO_MAX_LENGTH))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveMotto();
                  if (e.key === 'Escape') handleCancelMotto();
                }}
                maxLength={MOTTO_MAX_LENGTH}
                placeholder="Write your AI motto..."
                autoFocus
                aria-label="Explorer motto"
                className="w-full min-w-0 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-[#172033] dark:text-white text-xs font-semibold px-2.5 py-1 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="button"
                onClick={handleSaveMotto}
                className="p-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer active:scale-95 transition-colors shrink-0"
                aria-label="Save Motto"
              >
                <Check size={13} className="stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={handleCancelMotto}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer active:scale-95 transition-colors shrink-0"
                aria-label="Cancel Motto Edit"
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 mt-1 min-w-0">
              <p className="text-xs font-medium text-[#718096] dark:text-slate-300 italic truncate">
                “{spaceMotto || 'Exploring the AI universe!'}”
              </p>
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  setMottoDraft(spaceMotto);
                  setIsEditingMotto(true);
                }}
                className="p-1 text-[#718096] dark:text-slate-400 hover:text-[#172033] dark:hover:text-white rounded-lg cursor-pointer active:scale-95 transition-colors shrink-0"
                aria-label="Edit motto"
                title="Edit motto"
              >
                <Edit3 size={11} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Slim XP Bar */}
      <div className="relative z-10 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-[#172033] dark:text-slate-200">
            Level {levelInfo.level}
            <span className="font-semibold text-[#718096] dark:text-slate-400 ml-1.5 tabular-nums">
              · {levelInfo.xpIntoLevel}/{levelInfo.nextLevelThreshold} XP
            </span>
          </span>
          <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {levelInfo.xpToNext} XP left
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(4, levelInfo.progressRatio * 100)}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${ringStartColor}, ${ringEndColor})`,
            }}
          />
        </div>
      </div>

      {/* 4. Compact Pinned Badges Row (only shown when pinned) */}
      {pinnedBadgeIds.length > 0 && (
        <div className="relative z-10 mt-2.5 flex flex-wrap items-center gap-1.5">
          {pinnedBadgeIds.slice(0, 3).map((badgeId) => {
            const badge = badgeMap.get(badgeId);
            if (!badge) return null;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={`pinned-pill-${badge.id}`}
                title={badge.requirement}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1"
              >
                <BadgeIcon size={13} className={badge.color} />
                <span className="text-[11px] font-bold text-[#172033] dark:text-slate-100">
                  {badge.name}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
