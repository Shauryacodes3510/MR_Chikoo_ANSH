import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toBlob } from 'html-to-image';
import { X } from 'lucide-react';
import { ALL_BADGES, LEAGUES } from '../../constants';
import { downloadBlob, isAbortError } from '../../lib/certificateShare';
import { getLeagueStyle } from '../../lib/level';
import { getFrameById } from '../../lib/profileCosmetics';

export interface ProfileShareModalProps {
  open: boolean;
  onClose: () => void;
  username: string;
  spaceTitle: string;
  spaceMotto: string;
  level: number;
  effectiveXp: number;
  streak: number;
  currentLeagueId: string;
  equippedFrameId: string;
  profilePhotoUrl: string | null;
  CurrentAvatarIcon: React.ComponentType<{ className?: string; size?: number }>;
  pinnedBadgeIds: string[];
}

function waitTwoFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

export const ProfileShareModal: React.FC<ProfileShareModalProps> = ({
  open,
  onClose,
  username,
  spaceTitle,
  spaceMotto,
  level,
  effectiveXp,
  streak,
  currentLeagueId,
  equippedFrameId,
  profilePhotoUrl,
  CurrentAvatarIcon,
  pinnedBadgeIds,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);
  const [forceAvatarForExport, setForceAvatarForExport] = useState(false);

  useEffect(() => {
    setPhotoLoadFailed(false);
    setForceAvatarForExport(false);
    setStatusMessage(null);
    setErrorMessage(null);
  }, [open, profilePhotoUrl]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const frame = useMemo(() => getFrameById(equippedFrameId), [equippedFrameId]);
  const leagueStyle = useMemo(() => getLeagueStyle(currentLeagueId), [currentLeagueId]);
  const leagueName = useMemo(
    () => LEAGUES.find((league) => league.id === currentLeagueId)?.name ?? leagueStyle.name,
    [currentLeagueId, leagueStyle.name]
  );

  const pinnedBadges = useMemo(() => {
    const byId = new Map(ALL_BADGES.map((badge) => [badge.id, badge]));
    return pinnedBadgeIds
      .slice(0, 3)
      .map((id) => byId.get(id))
      .filter((badge): badge is (typeof ALL_BADGES)[number] => Boolean(badge));
  }, [pinnedBadgeIds]);

  const displayName = username.trim() || 'AI Explorer';
  const cleanName = useMemo(() => {
    const slug = displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'explorer';
  }, [displayName]);

  const filename = `chikoo-profile-${cleanName}.png`;

  if (!open) return null;

  const shouldShowPhoto = Boolean(profilePhotoUrl && !photoLoadFailed && !forceAvatarForExport);

  const generateCardBlob = async (): Promise<Blob> => {
    if (!cardRef.current) {
      throw new Error('Share card is not ready yet.');
    }

    try {
      const blob = await toBlob(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      if (blob) return blob;
      throw new Error('Failed to render share card image.');
    } catch (err) {
      // Cross-origin profile photos can taint the export canvas; fall back cleanly to the vector avatar.
      if (profilePhotoUrl && !photoLoadFailed && !forceAvatarForExport) {
        setForceAvatarForExport(true);
        await waitTwoFrames();
        try {
          const fallbackBlob = await toBlob(cardRef.current, {
            pixelRatio: 2,
            cacheBust: true,
          });
          if (fallbackBlob) return fallbackBlob;
        } finally {
          setForceAvatarForExport(false);
        }
      }
      throw err;
    }
  };

  const handleSavePng = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const blob = await generateCardBlob();
      downloadBlob(blob, filename);
      setStatusMessage('PNG saved! Ready to share anywhere.');
    } catch (err) {
      console.error('[ProfileShareModal] Save PNG failed:', err);
      setErrorMessage('Could not create the PNG image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareCard = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const blob = await generateCardBlob();
      const file = new File([blob], filename, { type: 'image/png' });
      const shareData: ShareData = {
        files: [file],
        title: `${displayName} on Mr. Chikoo`,
        text: `Check out my AI Explorer card on mrchikoo.com! Level ${level} · ${effectiveXp.toLocaleString()} XP · ${streak}-day streak 🚀`,
      };

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share(shareData);
          setStatusMessage('Shared successfully!');
          return;
        } catch (err) {
          if (isAbortError(err)) {
            return;
          }
          // Fall through to PNG download if native share sheet fails or permission expires.
        }
      }

      downloadBlob(blob, filename);
      setStatusMessage('Image saved! Share it on Instagram Story / WhatsApp');
    } catch (err) {
      console.error('[ProfileShareModal] Share failed:', err);
      setErrorMessage('Could not prepare your share card. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-sm max-h-[95vh] overflow-y-auto rounded-3xl bg-slate-900/95 border border-white/15 p-5 shadow-2xl flex flex-col items-center gap-4">
        <div className="w-full flex items-center justify-between gap-3">
          <div>
            <h2
              id="profile-share-modal-title"
              className="font-display text-base font-bold text-white"
            >
              Share Story Card
            </h2>
            <p className="font-display text-xs text-slate-300">
              Preview your 9:16 AI Explorer card
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 9:16 Instagram Story Card Preview */}
        <div
          ref={cardRef}
          className="relative w-full max-w-[300px] aspect-[9/16] rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-900 to-fuchsia-900 text-white p-5 flex flex-col justify-between shadow-2xl border border-white/20 select-none"
        >
          {/* Decorative cosmic orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full bg-fuchsia-500/25 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-indigo-400/25 blur-2xl"
          />

          {/* Top Bar: Mascot + Brand Watermark */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-2.5 py-1">
              <img
                src="/assets/mascot-mini.webp"
                alt="Mr. Chikoo Mascot"
                crossOrigin="anonymous"
                className="h-6 w-6 rounded-full object-cover"
              />
              <span className="font-display text-xs font-bold tracking-wide text-white">
                Mr. Chikoo
              </span>
            </div>
            <span className="font-display text-xs font-semibold text-purple-200/90">
              mrchikoo.com
            </span>
          </div>

          {/* Center Hero: Avatar Frame, Name, Title, Level, League */}
          <div className="relative z-10 flex flex-col items-center text-center gap-2.5 my-auto py-2">
            <div
              className={`relative h-24 w-24 rounded-full p-1 bg-gradient-to-tr from-purple-500/40 to-indigo-500/40 flex items-center justify-center ${frame.ringClass}`}
            >
              <div className="h-full w-full rounded-full overflow-hidden bg-indigo-950/90 flex items-center justify-center">
                {shouldShowPhoto ? (
                  <img
                    src={profilePhotoUrl!}
                    alt={`${displayName} avatar`}
                    crossOrigin="anonymous"
                    onError={() => setPhotoLoadFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CurrentAvatarIcon className="text-purple-100" size={44} />
                )}
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-slate-900/90 border border-white/25 flex items-center justify-center text-sm shadow"
              >
                {frame.emoji}
              </span>
            </div>

            <div className="space-y-1 max-w-full px-1">
              <h3 className="font-display text-xl font-extrabold tracking-tight text-white truncate">
                {displayName}
              </h3>
              {spaceTitle.trim() && (
                <p className="font-display text-sm font-bold text-amber-300 truncate">
                  {spaceTitle}
                </p>
              )}
              <p className="font-display text-xs font-semibold text-purple-200">
                AI Explorer · Level {level}
              </p>
            </div>

            {spaceMotto.trim() && (
              <p className="font-display text-xs italic text-purple-100/85 line-clamp-2 px-2">
                &ldquo;{spaceMotto.trim()}&rdquo;
              </p>
            )}

            {/* League Pill */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-display text-xs font-bold shadow-sm ${leagueStyle.pillBg} ${leagueStyle.pillText} ${leagueStyle.badgeBorder}`}
            >
              <span>{leagueStyle.emoji}</span>
              <span>{leagueName}</span>
            </div>

            {/* Stats Row: Streak & XP */}
            <div className="w-full grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-2xl bg-white/10 border border-white/15 px-2.5 py-2 flex items-center justify-center">
                <span className="font-display text-xs font-bold text-orange-200 whitespace-nowrap">
                  🔥 {streak}-day streak
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-2.5 py-2 flex items-center justify-center">
                <span className="font-display text-xs font-bold text-amber-200 whitespace-nowrap">
                  ⚡ {effectiveXp.toLocaleString()} XP
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Section: Pinned Badges + Watermark Footer */}
          <div className="relative z-10 space-y-2.5">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5">
              <p className="font-display text-xs font-bold text-purple-200 text-center mb-2">
                Pinned Badges
              </p>
              {pinnedBadges.length > 0 ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {pinnedBadges.map((badge) => {
                    const BadgeIcon = badge.icon;
                    return (
                      <div
                        key={badge.id}
                        className="rounded-xl bg-slate-950/40 border border-white/10 px-1.5 py-2 flex flex-col items-center text-center gap-1"
                      >
                        <div className="h-7 w-7 rounded-full bg-white/95 flex items-center justify-center shadow-sm">
                          <BadgeIcon className={`h-4 w-4 ${badge.color}`} />
                        </div>
                        <span className="font-display text-xs font-semibold text-white leading-tight line-clamp-2">
                          {badge.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="font-display text-xs text-purple-100/80 text-center py-1">
                  Collecting AI Badges ✨
                </p>
              )}
            </div>

            <div className="flex items-center justify-between px-1">
              <span className="font-display text-xs font-semibold text-purple-200/80">
                Learn AI with Mr. Chikoo
              </span>
              <span className="font-display text-xs font-bold text-white/90">
                mrchikoo.com
              </span>
            </div>
          </div>
        </div>

        {/* Status / Feedback Messages */}
        {statusMessage && (
          <div
            role="status"
            className="w-full rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-center font-display text-xs font-semibold text-emerald-200"
          >
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="w-full rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-center font-display text-xs font-semibold text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {/* Action Buttons */}
        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleShareCard}
            disabled={isExporting}
            className="font-display text-sm font-bold rounded-2xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 hover:from-fuchsia-400 hover:to-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-3 shadow-lg transition-all active:scale-[0.98]"
          >
            {isExporting ? 'Preparing...' : 'Share Card 🚀'}
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            disabled={isExporting}
            className="font-display text-sm font-bold rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-3 shadow-lg transition-all active:scale-[0.98]"
          >
            {isExporting ? 'Saving...' : 'Save PNG 📥'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileShareModal;
