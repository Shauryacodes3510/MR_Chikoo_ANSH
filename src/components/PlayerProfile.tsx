import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings2, X, Lock, Sparkles, Moon, Sun,
  Globe, Music, Bell, Shield, Clock, HelpCircle,
  LogOut, Building2, ChevronRight, Award,
  Smartphone, Star, Camera, Trash2, Volume2,
  ChevronLeft, UserRound, Settings, BookOpen, Trophy, Flame,
  Check, BarChart3, FileBadge, Users, CalendarDays, Edit3
} from 'lucide-react';
import { soundManager } from '../lib/sounds';
import { AVATARS, ALL_BADGES } from '../constants';
import { useProfileProgress } from '../hooks/useProfileProgress';
import { useTranslation } from '../lib/translation/TranslationContext';
import { NARRATION_LANGUAGES } from '../lib/translation/languages';
import type { NarrationPreference } from '../lib/translation/TranslationContext';
import { uploadCertificatePhoto, removeProfilePhoto } from '../lib/certificateIdentity';
import { syncCertificatePhoto } from '../lib/certificate';
import { getEffectiveXp, getLevelInfo } from '../lib/level';
import {
  SHOP_AVATAR_FRAMES,
  SHOP_HONOR_TITLES,
  getOwnedCosmetics,
  getEquippedFrameId,
  setEquippedFrameId,
  getPinnedBadges,
  setPinnedBadges,
  getSavedMotto,
  setSavedMotto,
} from '../lib/profileCosmetics';
import { BadgeMedal, CARD, LevelCard, MUTED, ProfileSubPage } from './profile/ProfileUi';
import ProfileAchievementsPage from './profile/ProfileAchievementsPage';
import ProfileStatsPage from './profile/ProfileStatsPage';
import ProfileCertificatePage, { useMyCertificate } from './profile/ProfileCertificatePage';
import { useActivityHistory, useActivityStats } from '../hooks/useActivityHistory';
import { getLeagueStyle } from '../lib/level';
import { cleanPlayerName, validatePlayerName } from '../lib/certificateIdentity';
import SchoolTestEntryCard from './schooltest/SchoolTestEntryCard';
import ProfileIdentityCard from '../features/hierarchy/ProfileIdentityCard';
import JoinClassByCode from '../features/invite/JoinClassByCode';
import FriendsPage from './profile/FriendsPage';
import { useFriendNotifications } from '../hooks/useFriendNotifications';
import { peekPendingFriendCode } from '../lib/friends';
import {
  ProfileCenteredModal,
  ProfileFullScreenSheet,
  SettingsSection,
  SettingsIcon,
} from './profile/ProfileOverlay';

/** Shared layout for a single iOS-style settings row. */
const SETTINGS_ROW = 'flex items-center gap-3 px-3 min-h-[52px] py-2';

interface PlayerProfileProps {
  username: string;
  setUsername: (name: string) => void;
  spaceTitle: string;
  setSpaceTitle: (title: string) => void;
  spaceMotto: string;
  setSpaceMotto: (motto: string) => void;
  completedLessons: string[];
  accuracy: number;
  earnedBadges: string[];
  setEarnedBadges: React.Dispatch<React.SetStateAction<string[]>>;
  gems: number;
  setGems: (gems: number) => void;
  xp: number;
  setXp: (xp: number) => void;
  streak: number;
  bestAnswerStreak: number;
  currentLeagueId: string;
  selectedAvatarId: string;
  setSelectedAvatarId: (id: string) => void;
  selectedThemeId: string;
  setSelectedThemeId: (id: string) => void;
  isPlus: boolean;
  sessionUser: string;
  saveProfileUpdates: (updates: any) => void;
  setView: (view: any) => void;
  isDbAdmin: boolean;
  setIsAdminActive: (active: boolean) => void;
  setShowSignOutConfirm: (show: boolean) => void;
  bookmarkedLessonsData: any[];
  handleLessonSelect: (lessonId: string) => void;
  isSchoolAccount?: boolean;
  schoolInfo?: { id: string; name: string; school_code: string; status: 'active' | 'inactive' } | null;
  onOpenSchoolAdmin?: () => void;
  isSchoolInactive?: boolean;
  userRank?: number;
  totalLessonsCount?: number;
  weeklyXp?: number;
  trophies?: number;
  totalChestsClaimed?: number;
  onOpenCertificatePaywall?: (result: any) => void;
  onTakeAITest?: () => void;
}

export default function PlayerProfile({
  username,
  setUsername,
  spaceTitle,
  setSpaceTitle,
  spaceMotto: _spaceMotto,
  setSpaceMotto: _setSpaceMotto,
  completedLessons,
  accuracy,
  earnedBadges,
  setEarnedBadges: _setEarnedBadges,
  gems,
  setGems: _setGems,
  xp,
  setXp: _setXp,
  streak,
  bestAnswerStreak,
  currentLeagueId: _currentLeagueId,
  selectedAvatarId,
  setSelectedAvatarId,
  selectedThemeId: _selectedThemeId,
  setSelectedThemeId: _setSelectedThemeId,
  isPlus,
  sessionUser,
  saveProfileUpdates,
  setView: _setView,
  isDbAdmin,
  setIsAdminActive,
  setShowSignOutConfirm,
  bookmarkedLessonsData: _bookmarkedLessonsData,
  handleLessonSelect: _handleLessonSelect,
  isSchoolAccount,
  schoolInfo,
  onOpenSchoolAdmin,
  isSchoolInactive: _isSchoolInactive,
  userRank = 0,
  totalLessonsCount = 0,
  weeklyXp: weeklyXpProp,
  trophies: trophiesProp,
  totalChestsClaimed: totalChestsProp,
  onOpenCertificatePaywall,
  onTakeAITest,
}: PlayerProfileProps) {
  const {
    t,
    language,
    setLanguage,
    languages,
    narrationPreference,
    setNarrationPreference,
  } = useTranslation();

  // Sub-pages opened from the profile menu
  const [subPage, setSubPage] = useState<null | 'achievements' | 'stats' | 'certificate' | 'friends'>(null);
  const openSub = (page: NonNullable<typeof subPage>) => {
    soundManager.play('click');
    setSubPage(page);
  };

  // Modals state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showTitlePicker, setShowTitlePicker] = useState(false);
  const [showJoinClass, setShowJoinClass] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<any | null>(null);

  // Profile photo (optional). undefined = follow the saved profile; string/null = just changed here.
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoOverride, setPhotoOverride] = useState<string | null | undefined>(undefined);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Cosmetics & Profile Identity state
  const [equippedFrameId, setEquippedFrameIdState] = useState<string>(() => getEquippedFrameId(sessionUser));
  const [cosmeticRefreshKey, setCosmeticRefreshKey] = useState(0);
  const [pinnedBadgeIds, setPinnedBadgeIds] = useState<string[]>(() => getPinnedBadges(sessionUser));
  const [localMotto, setLocalMotto] = useState<string>(() => getSavedMotto(sessionUser, _spaceMotto));

  // Sync cosmetics and motto when sessionUser changes or window regains focus
  useEffect(() => {
    setEquippedFrameIdState(getEquippedFrameId(sessionUser));
    setPinnedBadgeIds(getPinnedBadges(sessionUser));
    setLocalMotto(getSavedMotto(sessionUser, _spaceMotto));
    setCosmeticRefreshKey((k) => k + 1);
  }, [sessionUser, _spaceMotto]);

  useEffect(() => {
    const handleFocus = () => {
      setEquippedFrameIdState(getEquippedFrameId(sessionUser));
      setCosmeticRefreshKey((k) => k + 1);
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [sessionUser]);

  // Dark Mode State & Synchronization (Light | Dark | System)
  type ThemePreference = 'light' | 'dark' | 'system';

  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('CHIKOO_THEME_MODE');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
      return 'system';
    } catch {
      return 'system';
    }
  });

  const selectTheme = (pref: ThemePreference) => {
    setThemePreference(pref);
    try {
      localStorage.setItem('CHIKOO_THEME_MODE', pref);
    } catch (e) {
      console.warn('Could not save theme to localStorage', e);
    }

    let isDark = false;
    if (pref === 'dark') {
      isDark = true;
    } else if (pref === 'light') {
      isDark = false;
    } else {
      isDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)')?.matches || false;
    }

    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }

    window.dispatchEvent(new CustomEvent('chikoo:theme_change', { detail: { preference: pref, mode: isDark ? 'dark' : 'light' } }));
    soundManager.play('click');
  };

  useEffect(() => {
    if (themePreference === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemChange = (e: MediaQueryListEvent) => {
        if (e.matches) {
          document.documentElement.classList.add('dark');
          document.body.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
          document.body.classList.remove('dark');
        }
      };
      mediaQuery.addEventListener('change', handleSystemChange);
      return () => mediaQuery.removeEventListener('change', handleSystemChange);
    }
  }, [themePreference]);

  // Settings toggles
  const [isMusicEnabled, setIsMusicEnabled] = useState(() => soundManager.isMusicEnabled());
  const [isAutoReadOn, setIsAutoReadOn] = useState(() => soundManager.isAutoReadPreferred());
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [privacyEnabled, setPrivacyEnabled] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [showCacheCleared, setShowCacheCleared] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = soundManager.subscribe(() => {
      setIsMusicEnabled(soundManager.isMusicEnabled());
      setIsAutoReadOn(soundManager.isAutoReadPreferred());
    });
    return unsubscribe;
  }, []);

  // Real-time Supabase profile sync
  const { profile: liveProfile } = useProfileProgress();
  const profilePhotoUrl = photoOverride !== undefined ? photoOverride : (liveProfile?.avatar_url ?? null);
  const showPhoto = !!profilePhotoUrl && !photoBroken;

  const ownedCosmetics = useMemo(
    () => getOwnedCosmetics(sessionUser, liveProfile?.claimed_rewards),
    [sessionUser, liveProfile?.claimed_rewards, cosmeticRefreshKey]
  );

  const validPinnedBadgeIds = useMemo(
    () => pinnedBadgeIds.filter((id) => earnedBadges.includes(id)).slice(0, 3),
    [pinnedBadgeIds, earnedBadges]
  );

  const handleTogglePinBadge = (badgeId: string) => {
    if (!earnedBadges.includes(badgeId)) return;
    setPinnedBadgeIds((prev) => {
      const earnedSet = new Set(earnedBadges);
      const validPrev = prev.filter((id) => earnedSet.has(id));
      const isAlreadyPinned = validPrev.includes(badgeId);
      const next = isAlreadyPinned
        ? validPrev.filter((id) => id !== badgeId)
        : validPrev.length >= 3
          ? validPrev
          : [...validPrev, badgeId];
      return setPinnedBadges(sessionUser, next);
    });
  };

  const handleSaveMotto = (motto: string) => {
    setSavedMotto(sessionUser, motto);
    setLocalMotto(motto);
    _setSpaceMotto(motto);
    saveProfileUpdates({ space_motto: motto });
  };

  const effectiveCompletedLessons = useMemo(() => {
    const source = (liveProfile?.completed_lessons && liveProfile.completed_lessons.length > 0)
      ? liveProfile.completed_lessons
      : (completedLessons || []);
    const uniqueSet = new Set(
      source
        .map((id: string) => id.replace(/^practice_/, ''))
        .filter((id: string) => (
          id.length > 0 &&
          !id.startsWith('treasure_') &&
          !id.startsWith('chest_') &&
          !id.startsWith('challenge_') &&
          !id.startsWith('guardian_') &&
          !id.startsWith('daily_')
        ))
    );
    return Array.from(uniqueSet);
  }, [liveProfile?.completed_lessons, completedLessons]);

  const effectiveGems = liveProfile ? liveProfile.gems : gems;
  const effectiveWeeklyXp = weeklyXpProp !== undefined ? weeklyXpProp : (liveProfile?.weekly_xp ?? 0);
  const effectiveChestsOpened = totalChestsProp !== undefined ? totalChestsProp : (liveProfile?.total_chests_claimed ?? 0);
  const effectiveTrophies = trophiesProp !== undefined ? trophiesProp : (liveProfile?.trophies ?? 0);
  const effectiveBookmarksCount = _bookmarkedLessonsData?.length ?? 0;
  const effectiveStreak = liveProfile ? liveProfile.streak : streak;
  const effectiveBestStreak = liveProfile?.best_streak !== undefined ? liveProfile.best_streak : bestAnswerStreak;
  const effectiveAccuracy = liveProfile?.accuracy !== undefined ? liveProfile.accuracy : accuracy;

  // Level calculations: Based on non-depleting XP / Lessons (spending cookies will never decrease level!)
  const resolvedXp = Math.max(xp || 0, liveProfile?.xp || 0);
  const effectiveXp = useMemo(
    () => getEffectiveXp(resolvedXp, effectiveCompletedLessons.length),
    [resolvedXp, effectiveCompletedLessons.length]
  );
  const levelInfo = useMemo(() => getLevelInfo(effectiveXp), [effectiveXp]);

  // Day-by-day activity (Supabase user_daily_activity, live) for streak "today" and the stats page.
  const { rows: activityRows, loaded: activityLoaded } = useActivityHistory(liveProfile?.id, liveProfile?.created_at);
  const activityStats = useActivityStats(activityRows, liveProfile?.created_at);
  const { state: certState, refresh: refreshCertificate } = useMyCertificate(sessionUser);
  const friendNotes = useFriendNotifications(liveProfile?.id);
  const friendRequestCount = friendNotes.items.filter((n) => n.kind === 'friend_request' && n.relation === 'incoming').length;
  // Someone's friend link (/app?friend=CODE): open Friends with the "Accept" card on top.
  const [pendingFriendCode] = useState(() => peekPendingFriendCode());
  useEffect(() => {
    if (pendingFriendCode) setSubPage('friends');
  }, [pendingFriendCode]);
  const leagueStyle = useMemo(() => getLeagueStyle(_currentLeagueId), [_currentLeagueId]);
  const joinedLabel = useMemo(() => {
    const d = liveProfile?.created_at ? new Date(liveProfile.created_at) : null;
    return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null;
  }, [liveProfile?.created_at]);
  const handle = (username || 'explorer').toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9_]/g, '') || 'explorer';
  const badgeById = useMemo(() => new Map(ALL_BADGES.map((b) => [b.id, b])), []);

  // Inline name editing on the profile card
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(username);
  const [nameError, setNameError] = useState<string | null>(null);
  const saveName = (raw: string) => {
    const cleaned = cleanPlayerName(raw);
    const problem = validatePlayerName(cleaned);
    if (problem) {
      setNameError(problem);
      return;
    }
    soundManager.play('complete');
    setEditingName(false);
    setNameError(null);
    setUsername(cleaned);
    // One name everywhere: profile, certificate name and this device's caches.
    saveProfileUpdates({ username: cleaned, display_name: cleaned });
    try {
      const key = (sessionUser || '').toLowerCase().trim();
      if (key) {
        localStorage.setItem(`CHIKOO_USER_NICKNAME_${key}`, cleaned);
        const rawIdentity = localStorage.getItem(`chikoo_cert_identity_${key}`);
        if (rawIdentity) {
          localStorage.setItem(`chikoo_cert_identity_${key}`, JSON.stringify({ ...JSON.parse(rawIdentity), name: cleaned }));
        }
      }
    } catch (_) {}
  };

  const currentAvatar = useMemo(() => {
    return AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];
  }, [selectedAvatarId]);


  // Honor titles
  const AVAILABLE_TITLES = useMemo(() => [
    { id: 'cadet', name: 'AI Explorer', requirement: 'Unlocked', unlocked: true, emoji: '🧭' },
    { id: 'explorer', name: 'Idea Explorer', requirement: '3+ Lessons', unlocked: effectiveCompletedLessons.length >= 3, emoji: '💡' },
    { id: 'architect', name: 'Brain Builder', requirement: '85%+ Score', unlocked: effectiveAccuracy >= 0.85, emoji: '🧠' },
    { id: 'guardian', name: 'Knowledge Hero', requirement: '3+ Badges', unlocked: earnedBadges.length >= 3, emoji: '🛡️' },
    { id: 'legend', name: 'Quiz Champion', requirement: '1,000+ XP', unlocked: effectiveXp >= 1000, emoji: '🏆' }
  ], [effectiveCompletedLessons, effectiveAccuracy, earnedBadges, effectiveXp]);

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const url = await uploadCertificatePhoto(file);
      setPhotoBroken(false);
      setPhotoOverride(url);
      saveProfileUpdates({ avatar_url: url });
      if (await syncCertificatePhoto(sessionUser, url)) void refreshCertificate();
      soundManager.play('cheer');
      setShowAvatarPicker(false);
    } catch (err: any) {
      setPhotoError(err?.message || 'Could not upload photo');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      await removeProfilePhoto();
      setPhotoOverride(null);
      setPhotoBroken(false);
      saveProfileUpdates({ avatar_url: null });
      if (await syncCertificatePhoto(sessionUser, null)) void refreshCertificate();
      soundManager.play('click');
      setShowAvatarPicker(false);
    } catch (err: any) {
      setPhotoError(err?.message || 'Could not remove photo');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSelectTitle = (titleName: string) => {
    soundManager.play('cheer');
    setSpaceTitle(titleName);
    saveProfileUpdates({ space_title: titleName });
    setShowTitlePicker(false);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(sessionUser);
    setShowCopied(true);
    soundManager.play('click');
    setTimeout(() => setShowCopied(false), 2000);
  };

  const handleClearCache = async () => {
    soundManager.play('cheer');
    setShowCacheCleared(true);
    localStorage.clear();
    sessionStorage.clear();
    if ('caches' in window) {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      } catch (e) {
        console.error('Cache deletion failed:', e);
      }
    }
    if ('serviceWorker' in navigator) {
      try {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map(reg => reg.unregister()));
      } catch (e) {
        console.error('Service worker unregistration failed:', e);
      }
    }
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  const renderAvatar = (size: number) => {
    const Icon = currentAvatar.icon;
    return (
      <div
        className="relative shrink-0 rounded-[18px] overflow-hidden flex items-center justify-center bg-gradient-to-br from-violet-400 to-violet-700"
        style={{ width: size, height: size }}
      >
        {showPhoto && profilePhotoUrl ? (
          <img
            src={profilePhotoUrl}
            alt={`${username}'s profile photo`}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={() => setPhotoBroken(true)}
          />
        ) : (
          <Icon size={size * 0.48} className="text-white" />
        )}
      </div>
    );
  };

  const identityBlock = (
    <section className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => {
          soundManager.play('click');
          setShowAvatarPicker(true);
        }}
        className="relative shrink-0 cursor-pointer active:scale-95 transition"
        aria-label="Change avatar or photo"
      >
        {renderAvatar(68)}
        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#172033] dark:bg-white text-white dark:text-[#172033] border-2 border-[#F7F8FA] dark:border-[#191919] flex items-center justify-center">
          <Camera size={10} />
        </span>
      </button>

      <div className="flex-1 min-w-0 pt-0.5">
        {editingName ? (
          <div>
            <div className="flex items-center gap-1.5">
              <input
                value={nameDraft}
                onChange={(e) => {
                  setNameDraft(e.target.value);
                  setNameError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveName(nameDraft);
                  if (e.key === 'Escape') setEditingName(false);
                }}
                maxLength={40}
                autoFocus
                aria-label="Your name"
                className="w-full min-w-0 rounded-xl px-2.5 py-1.5 text-[15px] font-bold bg-white dark:bg-[#242424] border border-amber-400 outline-none"
              />
              <button type="button" onClick={() => saveName(nameDraft)} className="p-1.5 rounded-lg bg-emerald-500 text-white cursor-pointer" aria-label="Save name">
                <Check size={14} strokeWidth={3} />
              </button>
              <button type="button" onClick={() => setEditingName(false)} className="p-1.5 rounded-lg bg-slate-200 dark:bg-[#2e2e2e] cursor-pointer" aria-label="Cancel">
                <X size={14} />
              </button>
            </div>
            {nameError && <p className="mt-1 text-[11px] font-bold text-rose-500" role="alert">{nameError}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              setNameDraft(username);
              setNameError(null);
              setEditingName(true);
            }}
            className="flex items-center gap-1.5 max-w-full text-left cursor-pointer"
            aria-label="Edit your name"
          >
            <span className="text-[19px] leading-tight font-black truncate">{username}</span>
            <Edit3 size={12} className={`shrink-0 ${MUTED}`} />
          </button>
        )}
        <span className={`block text-[13px] font-semibold truncate ${MUTED}`}>@{handle}</span>
        {joinedLabel && (
          <span className={`mt-0.5 flex items-center gap-1 text-[12px] font-semibold ${MUTED}`}>
            <CalendarDays size={12} /> Joined {joinedLabel}
          </span>
        )}
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-orange-300 dark:border-orange-800 bg-orange-50 dark:bg-[#2b1d14] text-orange-800 dark:text-orange-300">
            <span aria-hidden>{leagueStyle.emoji}</span> {leagueStyle.name}
          </span>
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              setShowTitlePicker(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-amber-400 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-transparent cursor-pointer active:scale-95"
            aria-label="Change your title"
          >
            <Sun size={12} /> {spaceTitle || 'AI Explorer'}
          </button>
        </div>
        {validPinnedBadgeIds.length > 0 && (
          <div className="mt-2 flex items-center gap-1">
            {validPinnedBadgeIds.map((id) => {
              const b = badgeById.get(id);
              return b ? (
                <button
                  key={id}
                  type="button"
                  title={b.name}
                  onClick={() => setSelectedBadge(b)}
                  className="cursor-pointer active:scale-95"
                >
                  <BadgeMedal badge={b} earned size={32} />
                </button>
              ) : null;
            })}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div
      className="w-full max-w-md mx-auto min-h-full text-[#172033] dark:text-slate-100 font-display select-none"
      id="player-profile-screen"
    >
      {/* HEADER */}
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-[24px] font-black tracking-tight">{t('profile.title', 'Profile')}</h1>
        <button
          type="button"
          onClick={() => {
            soundManager.play('click');
            setShowSettingsModal(true);
          }}
          className={`w-9 h-9 flex items-center justify-center cursor-pointer active:scale-95 transition ${CARD}`}
          aria-label={t('settings.title', 'Settings')}
          id="profile-settings-btn"
        >
          <Settings size={18} />
        </button>
      </header>

      <div className="space-y-3">
        {identityBlock}

        <LevelCard
          level={levelInfo.level}
          xpIntoLevel={levelInfo.xpIntoLevel}
          threshold={levelInfo.nextLevelThreshold}
          xpToNext={levelInfo.xpToNext}
          ratio={levelInfo.progressRatio}
        />

        {/* COOKIES · LESSONS · TROPHIES */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: <span className="text-[18px] leading-none">🍪</span>, value: effectiveGems, label: 'Cookies' },
            { icon: <BookOpen size={18} className="text-violet-500" />, value: effectiveCompletedLessons.length, label: 'Lessons' },
            { icon: <Trophy size={18} className="text-amber-500 fill-amber-400/30" />, value: effectiveTrophies, label: 'Trophies' },
          ].map((tile) => (
            <div key={tile.label} className={`${CARD} px-3 py-2.5 min-w-0`}>
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 flex">{tile.icon}</span>
                <span className={`text-[12px] font-semibold ${MUTED}`}>{tile.label}</span>
              </div>
              <span className="mt-1 block text-[17px] leading-tight font-black tabular-nums truncate">
                {Number(tile.value || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* STREAK */}
        <section className="rounded-2xl px-3.5 py-3 flex items-center gap-2.5 border border-orange-300/70 dark:border-orange-900/70 bg-gradient-to-r from-orange-50 to-white dark:from-[#2b1d14] dark:to-[#242424]">
          <Flame size={26} className="text-orange-500 fill-orange-400/50 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[15px] font-black leading-tight">{effectiveStreak}-day streak</span>
            <span className={`block text-[12px] font-semibold ${MUTED}`}>Best: {effectiveBestStreak}d</span>
          </div>
          <span className="ml-auto h-8 w-px bg-orange-200 dark:bg-orange-900/60 shrink-0" />
          {activityStats.today.lessons > 0 ? (
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              <Check size={12} strokeWidth={3} />
              {activityStats.today.lessons} {activityStats.today.lessons === 1 ? 'lesson' : 'lessons'} today
            </span>
          ) : (
            <span className={`shrink-0 px-2 py-1 rounded-full border border-slate-300 dark:border-slate-600 text-[11px] font-bold ${MUTED}`}>
              No lesson yet today
            </span>
          )}
        </section>

        {/* MENU */}
        {([
          {
            id: 'achievements' as const,
            icon: <Award size={20} className="text-violet-500" />,
            label: 'Achievements',
            hint: `${earnedBadges.filter((id) => badgeById.has(id)).length}/${ALL_BADGES.length} unlocked`,
          },
          {
            id: 'stats' as const,
            icon: <BarChart3 size={20} className="text-teal-500" />,
            label: 'Detailed statistics',
            hint: `${activityStats.week.xp.toLocaleString()} XP this week`,
          },
          {
            id: 'certificate' as const,
            icon: <FileBadge size={20} className="text-sky-500" />,
            label: 'AI Certificate',
            hint:
              certState.kind === 'unlocked'
                ? 'Unlocked ✓'
                : certState.kind === 'pending'
                  ? `Scored ${certState.score}% · ready to unlock`
                  : certState.kind === 'locked'
                    ? 'Locked · take the test'
                    : '',
          },
          {
            id: 'friends' as const,
            icon: <Users size={20} className="text-violet-500" />,
            label: 'Friends',
            hint:
              friendNotes.unread > 0
                ? `${friendNotes.unread} new notification${friendNotes.unread === 1 ? '' : 's'}`
                : friendRequestCount > 0
                  ? `${friendRequestCount} friend request${friendRequestCount === 1 ? '' : 's'}`
                  : 'Add friends, challenge them, see their progress',
            badge: friendNotes.unread,
          },
        ]).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openSub(item.id)}
            className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left cursor-pointer active:scale-[0.99] transition ${CARD}`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-1.5 text-[14px] font-extrabold">
                {item.label}
                {'badge' in item && !!item.badge && (
                  <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </span>
              {item.hint && <span className={`block text-[11.5px] font-semibold truncate ${MUTED}`}>{item.hint}</span>}
            </span>
            <ChevronRight size={17} className={MUTED} />
          </button>
        ))}

        {/* WHO AM I (school students / staff) and SCHOOL TEST: render nothing for other users */}
        <ProfileIdentityCard
          hideJoinPrompt
          onOpenDashboard={() => {
            soundManager.play('click');
            window.history.pushState(null, '', '/dashboard');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        />
        <SchoolTestEntryCard />
      </div>

      {/* SUB-PAGES */}
      <ProfileSubPage open={subPage === 'achievements'} title="Achievements" onClose={() => setSubPage(null)}>
        <ProfileAchievementsPage
          identity={identityBlock}
          levelCard={
            <LevelCard
              level={levelInfo.level}
              xpIntoLevel={levelInfo.xpIntoLevel}
              threshold={levelInfo.nextLevelThreshold}
              xpToNext={levelInfo.xpToNext}
              ratio={levelInfo.progressRatio}
            />
          }
          earnedBadges={earnedBadges}
          pinnedBadgeIds={validPinnedBadgeIds}
          onTogglePin={handleTogglePinBadge}
          onInspect={setSelectedBadge}
          progressStats={{
            completedCount: effectiveCompletedLessons.length,
            accuracy: effectiveAccuracy,
            earnedBadgesCount: earnedBadges.length,
            xp: effectiveXp,
            streak: effectiveStreak,
            bestStreak: effectiveBestStreak,
            chests: effectiveChestsOpened,
            bookmarksCount: effectiveBookmarksCount,
            isEarned: false,
          }}
        />
      </ProfileSubPage>

      <ProfileSubPage open={subPage === 'stats'} title="Detailed statistics" onClose={() => setSubPage(null)}>
        <ProfileStatsPage
          avatar={renderAvatar(60)}
          username={username}
          level={levelInfo.level}
          xpIntoLevel={levelInfo.xpIntoLevel}
          threshold={levelInfo.nextLevelThreshold}
          ratio={levelInfo.progressRatio}
          stats={activityStats}
          loaded={activityLoaded}
          totalXp={effectiveXp}
          totalLessons={effectiveCompletedLessons.length}
          accuracyPercent={Math.round((effectiveAccuracy <= 1 ? effectiveAccuracy * 100 : effectiveAccuracy))}
          streak={effectiveStreak}
          bestStreak={effectiveBestStreak}
          trophies={effectiveTrophies}
          cookies={effectiveGems}
          chestsOpened={effectiveChestsOpened}
        />
      </ProfileSubPage>

      <ProfileSubPage open={subPage === 'certificate'} title="AI Certificate" onClose={() => setSubPage(null)}>
        <ProfileCertificatePage
          email={sessionUser}
          username={username}
          state={certState}
          onTakeTest={() => {
            setSubPage(null);
            onTakeAITest?.();
          }}
          onUnlock={(result) => {
            setSubPage(null);
            onOpenCertificatePaywall?.(result);
          }}
        />
      </ProfileSubPage>

      <ProfileSubPage open={subPage === 'friends'} title="Friends" onClose={() => setSubPage(null)}>
        <FriendsPage
          viewerHandle={handle}
          notifications={friendNotes.items}
          unread={friendNotes.unread}
          refreshNotifications={friendNotes.refresh}
          pendingFriendCode={pendingFriendCode}
          onOpenArena={() => {
            setSubPage(null);
            _setView('arena');
          }}
          onJoinDuel={(code) => {
            try {
              sessionStorage.setItem('chikoo_pending_duel_code', code);
            } catch (_) {}
            setSubPage(null);
            _setView('arena');
          }}
        />
      </ProfileSubPage>

      {/* JOIN YOUR CLASS (from Settings) */}
      <ProfileCenteredModal
        open={showJoinClass}
        onClose={() => setShowJoinClass(false)}
        closeOnBackdrop
        cardClassName="w-full max-w-sm bg-white dark:bg-[#242424] rounded-3xl p-4 shadow-xl border border-[#E8ECF3] dark:border-slate-800 text-left"
      >
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-base font-black text-[#172033] dark:text-white">Join your class</h3>
          <button type="button" onClick={() => setShowJoinClass(false)} className="p-1 text-slate-400 rounded-full cursor-pointer" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <JoinClassByCode
          onJoined={() => {
            soundManager.play('cheer');
            window.setTimeout(() => setShowJoinClass(false), 1600);
          }}
        />
      </ProfileCenteredModal>

      {/* AVATAR PICKER MODAL */}
      <ProfileCenteredModal
        open={showAvatarPicker}
        onClose={() => setShowAvatarPicker(false)}
        cardClassName="w-full max-w-sm bg-white dark:bg-[#242424] rounded-3xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 text-left"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-black text-[#172033] dark:text-white">Choose Avatar</h3>
          <button 
            onClick={() => setShowAvatarPicker(false)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoSelected}
        />
        <div className="flex gap-2 pt-3.5">
          <button
            disabled={photoBusy}
            onClick={() => photoInputRef.current?.click()}
            className="flex-1 py-2 px-3 bg-[#8B35E8] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-60"
          >
            <Camera size={14} />
            <span>{photoBusy ? 'Please wait...' : 'Upload photo'}</span>
          </button>
          {showPhoto && (
            <button
              disabled={photoBusy}
              onClick={handleRemovePhoto}
              className="py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-60"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          )}
        </div>
        {photoError && (
          <p className="mt-2 text-[11px] font-bold text-rose-500" role="alert">{photoError}</p>
        )}
        <p className="mt-2 text-[11px] text-[#718096] dark:text-slate-400">
          Your photo is only used on your profile and certificate.
        </p>

        {/* Avatar Frames (Cookie Shop) */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-black text-slate-800 dark:text-slate-200">
            Avatar Frames (Cookie Shop)
          </p>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {SHOP_AVATAR_FRAMES.map((frame) => {
              const isOwned = Boolean(frame.free) || ownedCosmetics.includes(frame.id);
              const isEquipped = equippedFrameId === frame.id;

              return (
                <button
                  key={`picker-frame-${frame.id}`}
                  type="button"
                  onClick={() => {
                    if (isOwned) {
                      soundManager.play('cheer');
                      setEquippedFrameId(sessionUser, frame.id);
                      setEquippedFrameIdState(frame.id);
                    } else {
                      soundManager.play('click');
                      setShowAvatarPicker(false);
                      _setView('rewards_store');
                    }
                  }}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-95 ${
                    isEquipped
                      ? 'bg-purple-50 dark:bg-purple-950/50 border-[#8B35E8] text-[#8B35E8] dark:text-purple-200'
                      : isOwned
                        ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/50 text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 shadow-xs border border-white/60"
                    style={{
                      background: `linear-gradient(135deg, ${frame.previewColors[0]}, ${frame.previewColors[1]})`,
                    }}
                  >
                    {frame.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold block truncate">
                      {frame.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold block ${
                        isEquipped
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isOwned
                            ? 'text-[#718096] dark:text-slate-400'
                            : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isEquipped ? 'Equipped ✓' : isOwned ? 'Equip' : `${frame.cost} 🍪`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
          {showPhoto ? 'Characters (shown when you have no photo)' : 'Or pick a character'}
        </p>
        <div className="grid grid-cols-5 gap-2.5 pt-2">
          {AVATARS.map((av) => {
            const isCurrent = av.id === selectedAvatarId;
            const AvIcon = av.icon;

            return (
              <button
                key={`picker-avatar-${av.id}`}
                onClick={() => {
                  soundManager.play('cheer');
                  setSelectedAvatarId(av.id);
                  saveProfileUpdates({ avatar_id: av.id });
                  setShowAvatarPicker(false);
                }}
                className={`flex flex-col items-center p-2 rounded-xl transition-all cursor-pointer active:scale-95 ${
                  isCurrent 
                    ? 'bg-purple-100 dark:bg-purple-950/60 text-[#8B35E8] dark:text-purple-300 ring-2 ring-[#8B35E8]' 
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                }`}
              >
                <AvIcon size={24} />
                <span className="text-[11px] font-bold mt-1 truncate max-w-full">{av.label}</span>
              </button>
            );
          })}
        </div>
      </ProfileCenteredModal>

      {/* TITLE PICKER MODAL */}
      <ProfileCenteredModal
        open={showTitlePicker}
        onClose={() => setShowTitlePicker(false)}
        cardClassName="w-full max-w-sm bg-white dark:bg-[#242424] rounded-3xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 text-left"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-black text-[#172033] dark:text-white">Equip Title</h3>
          <button 
            onClick={() => setShowTitlePicker(false)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-1.5 pt-3">
          {AVAILABLE_TITLES.map((tItem) => {
            const isCurrent = spaceTitle === tItem.name || (!spaceTitle && tItem.id === 'cadet');

            return (
              <button
                key={`title-${tItem.id}`}
                disabled={!tItem.unlocked}
                onClick={() => handleSelectTitle(tItem.name)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors ${
                  isCurrent 
                    ? 'bg-purple-50 dark:bg-purple-950/50 text-[#8B35E8] dark:text-purple-300 font-bold' 
                    : tItem.unlocked 
                      ? 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer' 
                      : 'opacity-40 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                }`}
              >
                <span>{tItem.emoji} {tItem.name}</span>
                <span className="text-[11px] text-[#718096] dark:text-slate-400">
                  {isCurrent ? '✓ Equipped' : !tItem.unlocked ? `🔒 ${tItem.requirement}` : 'Equip'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cookie Shop Titles */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-black text-slate-800 dark:text-slate-200 mb-2">
            Cookie Shop Titles
          </p>
          <div className="space-y-1.5">
            {SHOP_HONOR_TITLES.map((tItem) => {
              const isOwned = ownedCosmetics.includes(tItem.id);
              const isCurrent = spaceTitle === tItem.name;

              return (
                <button
                  key={`shop-title-${tItem.id}`}
                  type="button"
                  onClick={() => {
                    if (isOwned) {
                      handleSelectTitle(tItem.name);
                    } else {
                      soundManager.play('click');
                      setShowTitlePicker(false);
                      _setView('rewards_store');
                    }
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-purple-50 dark:bg-purple-950/50 text-[#8B35E8] dark:text-purple-300 font-bold'
                      : isOwned
                        ? 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : 'bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 border border-amber-200/60 dark:border-amber-800/40'
                  }`}
                >
                  <span>{tItem.emoji} {tItem.name}</span>
                  <span
                    className={`text-[11px] font-bold ${
                      isCurrent
                        ? 'text-[#8B35E8] dark:text-purple-300'
                        : isOwned
                          ? 'text-[#718096] dark:text-slate-400'
                          : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {isCurrent ? '✓ Equipped' : isOwned ? 'Equip' : `🍪 ${tItem.cost}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </ProfileCenteredModal>

      {/* BADGE INSPECTION / UNLOCK MODAL */}
      <ProfileCenteredModal
        open={!!selectedBadge}
        onClose={() => setSelectedBadge(null)}
        closeOnBackdrop
        cardClassName="w-full max-w-sm bg-white dark:bg-[#242424] rounded-3xl p-5 shadow-xl border border-slate-200 dark:border-slate-800 text-center space-y-4"
      >
        {selectedBadge && (() => {
          const isEarned = earnedBadges.includes(selectedBadge.id);
          const BIcon = selectedBadge.icon;

          return (
            <>
              <div className="flex justify-end">
                <button 
                  onClick={() => setSelectedBadge(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col items-center">
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-3 ${
                  isEarned 
                    ? 'bg-purple-100 dark:bg-purple-950/60 text-[#8B35E8] border border-purple-200' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}>
                  {isEarned ? <BIcon size={36} /> : <Lock size={32} />}
                </div>

                <span className={`text-[11px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full ${
                  isEarned 
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200' 
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200'
                }`}>
                  {isEarned ? '✓ Unlocked Milestone' : '🔒 Locked Goal'}
                </span>

                <h3 className="text-lg font-black text-[#172033] dark:text-white mt-2">
                  {selectedBadge.name}
                </h3>
                <p className="text-xs text-[#718096] dark:text-slate-400 mt-1">
                  {selectedBadge.requirement}
                </p>
              </div>

              <div className="pt-2">
                {!isEarned ? (
                  <div className="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl text-center border border-slate-200 dark:border-slate-700">
                    🔒 {selectedBadge.requirement}
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedBadge(null)}
                    className="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-[#172033] dark:text-white font-bold text-xs rounded-xl cursor-pointer active:scale-95 transition-colors"
                  >
                    Close
                  </button>
                )}
              </div>
            </>
          );
        })()}
      </ProfileCenteredModal>

      {/* SETTINGS — full-screen sheet (portaled above status bar / bottom nav) */}
      <ProfileFullScreenSheet
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        id="profile-settings"
        titleId="profile-settings-title"
        title={t('settings.title', 'Settings')}
        backIcon={<ChevronLeft size={24} />}
      >
        {/* ACCOUNT */}
        <SettingsSection label={t('settings.account', 'Account')}>
          {/* Account info */}
          <div className={SETTINGS_ROW}>
            <SettingsIcon className="bg-purple-100 dark:bg-purple-950/60 text-[#8B35E8] dark:text-purple-300">
              <UserRound size={16} />
            </SettingsIcon>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">{t('settings.account', 'Account')}</span>
              <span className="text-[11px] text-[#718096] dark:text-slate-400 block truncate">{sessionUser}</span>
            </div>
            <button
              onClick={handleCopyEmail}
              className="px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0 cursor-pointer active:scale-95"
            >
              {showCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          {/* Join your class (class code from the teacher) */}
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              setShowJoinClass(true);
            }}
            className={`${SETTINGS_ROW} w-full text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60`}
          >
            <SettingsIcon className="bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300">
              <Users size={16} />
            </SettingsIcon>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">Join your class</span>
              <span className="text-[11px] text-[#718096] dark:text-slate-400 block">Have a class code from your teacher?</span>
            </div>
            <ChevronRight size={16} className="text-slate-400" />
          </button>

          {/* School Admin */}
          {isSchoolAccount && schoolInfo && onOpenSchoolAdmin && (
            <div className={SETTINGS_ROW}>
              <SettingsIcon className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Building2 size={16} />
              </SettingsIcon>
              <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">School Admin</span>
              <button
                onClick={() => {
                  soundManager.play('complete');
                  setShowSettingsModal(false);
                  onOpenSchoolAdmin();
                }}
                className="px-3 py-1.5 bg-emerald-600 text-white text-[11px] font-bold rounded-lg cursor-pointer active:scale-95"
              >
                Launch
              </button>
            </div>
          )}

          {/* Private Profile */}
          <div className={SETTINGS_ROW}>
            <SettingsIcon className="bg-indigo-100 dark:bg-indigo-950/50 text-indigo-500 dark:text-indigo-300">
              <Shield size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Private Profile</span>
            <button
              role="switch"
              aria-checked={privacyEnabled}
              aria-label="Private Profile"
              onClick={() => {
                setPrivacyEnabled(!privacyEnabled);
                soundManager.play('click');
              }}
              className={`w-11 h-6 shrink-0 rounded-full transition-colors relative cursor-pointer ${
                privacyEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-xs transition-transform ${
                privacyEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </SettingsSection>

        {/* APPEARANCE */}
        <SettingsSection label="Appearance">
          {/* Theme Selection: Light, Dark, System */}
          <div className="px-3 py-3 flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <SettingsIcon className="bg-slate-100 dark:bg-slate-800">
                {themePreference === 'dark' ? (
                  <Moon size={16} className="text-purple-400" />
                ) : themePreference === 'light' ? (
                  <Sun size={16} className="text-amber-500" />
                ) : (
                  <Smartphone size={16} className="text-blue-500" />
                )}
              </SettingsIcon>
              <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">{t('settings.theme', 'Theme')}</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {themePreference === 'system' ? 'System Default' : `${themePreference} Mode`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <button
                type="button"
                onClick={() => selectTheme('light')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themePreference === 'light'
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sun size={13} />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => selectTheme('dark')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themePreference === 'dark'
                    ? 'bg-white dark:bg-slate-700 text-purple-600 dark:text-purple-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Moon size={13} />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => selectTheme('system')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themePreference === 'system'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Smartphone size={13} />
                <span>System</span>
              </button>
            </div>
          </div>
        </SettingsSection>

        {/* LANGUAGE */}
        <SettingsSection label="Language">
          {/* App Language — switches the whole app UI */}
          <div className="px-3 py-3 flex flex-col gap-2" id="profile-settings-app-language">
            <div className="flex items-center gap-3">
              <SettingsIcon className="bg-purple-100 dark:bg-purple-950/60 text-[#8B35E8] dark:text-purple-300">
                <Globe size={16} />
              </SettingsIcon>
              <div className="min-w-0 flex-1">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">{t('settings.app_language', 'App Language')}</span>
                <span className="text-[11px] text-[#718096] dark:text-slate-400 block">
                  {t('settings.app_language_hint', 'Changes all menus and text in the app')}
                </span>
              </div>
            </div>
            <div
              role="radiogroup"
              aria-label={t('settings.app_language', 'App Language')}
              className="grid gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/60"
              style={{ gridTemplateColumns: `repeat(${languages.length}, minmax(0, 1fr))` }}
            >
              {languages.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-no-translate="true"
                    title={lang.name}
                    onClick={() => {
                      if (active) return;
                      soundManager.play('click');
                      setLanguage(lang.code);
                    }}
                    className={`flex items-center justify-center py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-[#8B35E8] dark:text-purple-300 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <span data-no-translate="true">{lang.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Narration Language — lesson audio only */}
          <div className="px-3 py-3 flex flex-col gap-2" id="profile-settings-narration-language">
            <div className="flex items-center gap-3">
              <SettingsIcon className="bg-blue-100 dark:bg-blue-950/50 text-blue-500 dark:text-blue-300">
                <Volume2 size={16} />
              </SettingsIcon>
              <div className="min-w-0 flex-1">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">{t('settings.narration_language', 'Narration Language')}</span>
                <span className="text-[11px] text-[#718096] dark:text-slate-400 block">
                  {t('settings.narration_language_hint', 'Language of the lesson voice (audio)')}
                </span>
              </div>
            </div>
            <div
              role="radiogroup"
              aria-label={t('settings.narration_language', 'Narration Language')}
              className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/60"
            >
              {([
                { code: 'same' as NarrationPreference, label: t('settings.same_as_app', 'Same as app'), native: false },
                ...NARRATION_LANGUAGES.map((l) => ({ code: l.code as NarrationPreference, label: l.nativeName, native: true })),
              ]).map((opt) => {
                const active = narrationPreference === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    {...(opt.native ? { 'data-no-translate': 'true' } : {})}
                    onClick={() => {
                      if (active) return;
                      soundManager.play('click');
                      setNarrationPreference(opt.code);
                    }}
                    className={`flex items-center justify-center py-2 px-1 rounded-lg text-[11px] leading-tight text-center font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <span {...(opt.native ? { 'data-no-translate': 'true' } : {})}>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SettingsSection>

        {/* SOUND & NOTIFICATIONS */}
        <SettingsSection label="Sound & Notifications">
          {/* Lesson Music */}
          <div className={SETTINGS_ROW}>
            <SettingsIcon className="bg-emerald-100 dark:bg-emerald-950/50 text-emerald-500 dark:text-emerald-400">
              <Music size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">{t('settings.music', 'Music')}</span>
            <button
              role="switch"
              aria-checked={isMusicEnabled}
              aria-label={t('settings.music', 'Music')}
              onClick={() => {
                const nextState = !isMusicEnabled;
                soundManager.setMusicEnabled(nextState);
              }}
              className={`w-11 h-6 shrink-0 rounded-full transition-colors relative cursor-pointer ${
                isMusicEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-xs transition-transform ${
                isMusicEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* Auto-read: Chikoo speaks each lesson screen / question by himself */}
          <div className={SETTINGS_ROW} id="profile-settings-auto-read">
            <SettingsIcon className="bg-amber-100 dark:bg-amber-950/50 text-amber-500 dark:text-amber-300">
              <Volume2 size={16} />
            </SettingsIcon>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">{t('settings.auto_read', 'Auto-read questions')}</span>
              <span className="text-[11px] text-[#718096] dark:text-slate-400 block">
                {t('settings.auto_read_hint', 'Chikoo reads each screen aloud by himself')}
              </span>
            </div>
            <button
              role="switch"
              aria-checked={isAutoReadOn}
              aria-label={t('settings.auto_read', 'Auto-read questions')}
              onClick={() => {
                soundManager.setAutoReadEnabled(!isAutoReadOn);
                soundManager.play('click');
              }}
              className={`w-11 h-6 shrink-0 rounded-full transition-colors relative cursor-pointer ${
                isAutoReadOn ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-xs transition-transform ${
                isAutoReadOn ? 'translate-x-5.5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* Study Reminders */}
          <div className={SETTINGS_ROW}>
            <SettingsIcon className="bg-sky-100 dark:bg-sky-950/50 text-sky-500 dark:text-sky-300">
              <Bell size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Reminders</span>
            <button
              role="switch"
              aria-checked={notificationsEnabled}
              aria-label="Reminders"
              onClick={() => {
                setNotificationsEnabled(!notificationsEnabled);
                soundManager.play('click');
              }}
              className={`w-11 h-6 shrink-0 rounded-full transition-colors relative cursor-pointer ${
                notificationsEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-xs transition-transform ${
                notificationsEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </SettingsSection>

        {/* STORAGE */}
        <SettingsSection label="Storage">
          {/* Clear Cache */}
          <div className={SETTINGS_ROW}>
            <SettingsIcon className="bg-amber-100 dark:bg-amber-950/50 text-amber-500 dark:text-amber-300">
              <Clock size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Reset Cache</span>
            <button
              onClick={handleClearCache}
              className="px-3 py-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg cursor-pointer active:scale-95"
            >
              {showCacheCleared ? 'Cleared!' : 'Reset'}
            </button>
          </div>
        </SettingsSection>

        {/* HELP & SUPPORT */}
        <SettingsSection label="Help & Support">
          {/* FAQ */}
          <div>
            <div
              role="button"
              tabIndex={0}
              aria-expanded={activeFAQ === 1}
              onClick={() => {
                soundManager.play('click');
                setActiveFAQ(activeFAQ === 1 ? null : 1);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  soundManager.play('click');
                  setActiveFAQ(activeFAQ === 1 ? null : 1);
                }
              }}
              className={`${SETTINGS_ROW} cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60`}
            >
              <SettingsIcon className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300">
                <HelpCircle size={16} />
              </SettingsIcon>
              <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">FAQ</span>
              <ChevronRight size={16} className={`text-slate-400 transition-transform ${activeFAQ === 1 ? 'rotate-90' : ''}`} />
            </div>
            <AnimatePresence>
              {activeFAQ === 1 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5 px-4 pb-3"
                >
                  <p><strong>Q: How do I earn Cookies?</strong><br />A: Complete lessons and quizzes to collect cookies.</p>
                  <p><strong>Q: What does Level signify?</strong><br />A: Every 300 Cookies levels up your character.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a
            href="https://play.google.com/store/apps/details?id=com.learn.chikoo"
            target="_blank"
            rel="noopener noreferrer"
            className={`${SETTINGS_ROW} active:bg-slate-50 dark:active:bg-slate-800/60`}
          >
            <SettingsIcon className="bg-amber-100 dark:bg-amber-950/50">
              <Star size={16} className="text-amber-500 fill-amber-500/20" />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Rate Chikoo on Play Store</span>
            <ChevronRight size={16} className="text-slate-400" />
          </a>
        </SettingsSection>

        {/* PRIVACY & LEGAL */}
        <SettingsSection label="Privacy & Legal">
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className={`${SETTINGS_ROW} active:bg-slate-50 dark:active:bg-slate-800/60`}
          >
            <SettingsIcon className="bg-sky-100 dark:bg-sky-950/50 text-sky-500 dark:text-sky-300">
              <Shield size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Privacy Policy</span>
            <ChevronRight size={16} className="text-slate-400" />
          </a>

          <a
            href="/delete-account"
            target="_blank"
            rel="noopener noreferrer"
            className={`${SETTINGS_ROW} active:bg-slate-50 dark:active:bg-slate-800/60`}
          >
            <SettingsIcon className="bg-red-100 dark:bg-red-950/50 text-red-500">
              <Trash2 size={16} />
            </SettingsIcon>
            <span className="flex-1 text-sm font-bold text-red-500">Delete Account & Data</span>
            <ChevronRight size={16} className="text-slate-400" />
          </a>
        </SettingsSection>

        {/* ADMIN */}
        {isDbAdmin && (
          <SettingsSection label="Admin">
            <button
              onClick={() => {
                soundManager.play('complete');
                setShowSettingsModal(false);
                setIsAdminActive(true);
              }}
              className={`${SETTINGS_ROW} w-full text-left cursor-pointer active:bg-slate-50 dark:active:bg-slate-800/60`}
            >
              <SettingsIcon className="bg-purple-100 dark:bg-purple-950/60 text-[#8B35E8] dark:text-purple-300">
                <Settings2 size={16} />
              </SettingsIcon>
              <span className="flex-1 text-sm font-bold text-[#8B35E8] dark:text-purple-300">Creator Database Controls</span>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          </SettingsSection>
        )}

        {/* SIGN OUT */}
        <div className="px-4 pt-6">
          <button
            onClick={() => {
              soundManager.play('click');
              setShowSettingsModal(false);
              setShowSignOutConfirm(true);
            }}
            className="w-full min-h-[52px] py-3 px-4 bg-white dark:bg-[#242424] border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 font-black text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </ProfileFullScreenSheet>

    </div>
  );
}
