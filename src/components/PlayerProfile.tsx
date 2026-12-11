import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings2, X, Lock, Sparkles, Moon, Sun,
  Globe, Music, Bell, Shield, Clock, HelpCircle,
  LogOut, Building2, ChevronRight, Award,
  Smartphone, Star, Camera, Trash2, Volume2
} from 'lucide-react';
import { soundManager } from '../lib/sounds';
import { AVATARS, ALL_BADGES } from '../constants';
import { useProfileProgress } from '../hooks/useProfileProgress';
import { useTranslation } from '../lib/translation/TranslationContext';
import { NARRATION_LANGUAGES } from '../lib/translation/languages';
import type { NarrationPreference } from '../lib/translation/TranslationContext';
import { getWeeklyActivitySummary } from '../lib/streakCalendarStorage';
import { uploadCertificatePhoto, removeProfilePhoto } from '../lib/certificateIdentity';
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
import ProfileHeroCard from './profile/ProfileHeroCard';
import { ProfileCertificateCard } from './profile/ProfileCertificateCard';
import { ProfileStatsBento } from './profile/ProfileStatsBento';
import ProfileConsistencyChart from './ProfileConsistencyChart';
import ProfileBadgesSection from './profile/ProfileBadgesSection';
import { ProfileShareModal } from './profile/ProfileShareModal';
import SchoolTestEntryCard from './schooltest/SchoolTestEntryCard';
import ProfileIdentityCard from '../features/hierarchy/ProfileIdentityCard';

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

  // Navigation tab: 'stats' or 'achievements'
  const [profileTab, setProfileTab] = useState<'stats' | 'achievements'>('stats');

  // Modals state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showTitlePicker, setShowTitlePicker] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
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
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [privacyEnabled, setPrivacyEnabled] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [showCacheCleared, setShowCacheCleared] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = soundManager.subscribe(() => {
      setIsMusicEnabled(soundManager.isMusicEnabled());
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

  const weeklySummary = useMemo(
    () => getWeeklyActivitySummary(sessionUser, effectiveStreak),
    [sessionUser, effectiveStreak]
  );

  const currentAvatar = useMemo(() => {
    return AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];
  }, [selectedAvatarId]);

  // Next badge to unlock
  const nextMilestoneBadge = useMemo(() => {
    return ALL_BADGES.find(b => !earnedBadges.includes(b.id)) || null;
  }, [earnedBadges]);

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

  return (
    <div 
      className="w-full max-w-md mx-auto min-h-full pb-28 text-[#172033] dark:text-slate-100 font-sans select-none transition-colors duration-200"
      id="player-profile-screen"
    >
      <div className="space-y-3">
        {/* HERO CARD */}
        <ProfileHeroCard
          username={username}
          onSaveName={(newName) => {
            setUsername(newName);
            saveProfileUpdates({ username: newName });
          }}
          spaceTitle={spaceTitle}
          spaceMotto={localMotto}
          onSaveMotto={handleSaveMotto}
          isPlus={isPlus}
          effectiveXp={effectiveXp}
          currentLeagueId={_currentLeagueId}
          equippedFrameId={equippedFrameId}
          profilePhotoUrl={profilePhotoUrl}
          showPhoto={showPhoto}
          onPhotoError={() => setPhotoBroken(true)}
          CurrentAvatarIcon={currentAvatar.icon}
          onAvatarClick={() => {
            soundManager.play('click');
            setShowAvatarPicker(true);
          }}
          onTitleClick={() => {
            soundManager.play('click');
            setShowTitlePicker(true);
          }}
          onSettingsClick={() => {
            soundManager.play('click');
            setShowSettingsModal(true);
          }}
          onShareClick={() => {
            soundManager.play('click');
            setShowShareModal(true);
          }}
          createdAtIso={liveProfile?.created_at ?? null}
          pinnedBadgeIds={validPinnedBadgeIds}
          earnedBadges={earnedBadges}
        />

        {/* WHO AM I: Student ID / school / class, or staff role + dashboard, or "Join your class" */}
        <ProfileIdentityCard
          onOpenDashboard={() => {
            soundManager.play('click');
            // App.tsx has its own path state; popstate makes it re-read the URL (no full reload).
            window.history.pushState(null, '', '/dashboard');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        />

        {/* SCHOOL TEST (team members only) */}
        <SchoolTestEntryCard />

        {/* CERTIFICATE CARD */}
        <ProfileCertificateCard
          email={sessionUser}
          onOpenCertificatePaywall={onOpenCertificatePaywall ?? (() => {})}
          onTakeAITest={onTakeAITest ?? (() => {})}
        />

        {/* STREAK & 28-DAY CONSISTENCY HEATMAP */}
        <ProfileConsistencyChart
          streak={effectiveStreak}
          bestStreak={effectiveBestStreak}
          sessionUser={sessionUser}
        />
      </div>

      {/* TWO TABS BAR */}
      <div className="flex border-b border-[#E8ECF3] dark:border-slate-800 mt-4 mb-3" id="profile-tabs-bar">
        <button
          onClick={() => {
            soundManager.play('click');
            setProfileTab('stats');
          }}
          className={`flex-1 py-2 text-center text-sm font-bold transition-colors relative cursor-pointer ${
            profileTab === 'stats' 
              ? 'text-[#172033] dark:text-white' 
              : 'text-[#718096] dark:text-slate-400 hover:text-[#172033] dark:hover:text-white'
          }`}
          id="tab-btn-stats"
        >
          Stats
          {profileTab === 'stats' && (
            <motion.span 
              layoutId="profileTabLine"
              className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#8B35E8] rounded-full" 
            />
          )}
        </button>

        <button
          onClick={() => {
            soundManager.play('click');
            setProfileTab('achievements');
          }}
          className={`flex-1 py-2 text-center text-sm font-bold transition-colors relative cursor-pointer ${
            profileTab === 'achievements' 
              ? 'text-[#172033] dark:text-white' 
              : 'text-[#718096] dark:text-slate-400 hover:text-[#172033] dark:hover:text-white'
          }`}
          id="tab-btn-achievements"
        >
          Achievements
          {profileTab === 'achievements' && (
            <motion.span 
              layoutId="profileTabLine"
              className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#8B35E8] rounded-full" 
            />
          )}
        </button>
      </div>

      {/* STATS TAB */}
      {profileTab === 'stats' && (
        <div className="space-y-3 animate-in fade-in duration-200" id="stats-tab-content">
          <ProfileStatsBento
            effectiveXp={effectiveXp}
            weeklyXp={effectiveWeeklyXp}
            userRank={userRank}
            gems={effectiveGems}
            lessonsCount={effectiveCompletedLessons.length}
            totalLessonsCount={totalLessonsCount}
            accuracyPercent={Math.round(effectiveAccuracy * 100)}
            bestStreak={effectiveBestStreak}
            chestsOpened={effectiveChestsOpened}
            trophies={effectiveTrophies}
            lessonsThisWeek={weeklySummary.lessonsThisWeek}
            isSundayInIST={weeklySummary.isSundayInIST}
            nextMilestoneBadge={nextMilestoneBadge}
            earnedBadgesCount={earnedBadges.length}
            streak={effectiveStreak}
            bookmarksCount={effectiveBookmarksCount}
          />

          {/* Active Honor Title Equip Card */}
          <div className="bg-white dark:bg-[#13192b] border border-[#E8ECF3] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-[#8B35E8] dark:text-purple-400 shrink-0">
                <Award size={16} />
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096] dark:text-slate-400 block leading-tight">
                  Active Title
                </span>
                <span className="text-sm font-black text-[#172033] dark:text-white block mt-0.5">
                  {spaceTitle || 'AI Explorer'}
                </span>
              </div>
            </div>

            <button 
              onClick={() => {
                soundManager.play('click');
                setShowTitlePicker(true);
              }}
              className="px-3 py-1.5 text-xs font-bold text-[#8B35E8] dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 rounded-lg transition-colors cursor-pointer active:scale-95"
            >
              Change
            </button>
          </div>

          {/* Chikoo Story Video Replay Card */}
          <button
            onClick={() => {
              soundManager.play('click');
              window.dispatchEvent(new CustomEvent('chikoo:play_welcome_video'));
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-[#E8ECF3] dark:border-slate-800/60 text-[#172033] dark:text-slate-200 transition-all text-left cursor-pointer active:scale-[0.99]"
            id="chikoo-story-replay-btn"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-100/60 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <Sparkles size={15} />
              </div>
              <div>
                <span className="text-sm font-black text-[#172033] dark:text-white block leading-tight">
                  Chikoo's Story Video
                </span>
                <span className="text-xs text-[#718096] dark:text-slate-400 block mt-0.5">
                  Watch Chikoo building the snowman animation
                </span>
              </div>
            </div>
            <ChevronRight size={15} className="text-[#718096] dark:text-slate-400 shrink-0" />
          </button>
        </div>
      )}

      {/* ACHIEVEMENTS TAB */}
      {profileTab === 'achievements' && (
        <div className="animate-in fade-in duration-200" id="achievements-tab-content">
          <ProfileBadgesSection
            earnedBadges={earnedBadges}
            pinnedBadgeIds={validPinnedBadgeIds}
            onTogglePinBadge={handleTogglePinBadge}
            stats={{
              completedCount: effectiveCompletedLessons.length,
              accuracy: effectiveAccuracy,
              xp: effectiveXp,
              streak: effectiveStreak,
              bestStreak: effectiveBestStreak,
              chests: effectiveChestsOpened,
              bookmarksCount: effectiveBookmarksCount,
            }}
            onInspectBadge={setSelectedBadge}
          />
        </div>
      )}

      {/* AVATAR PICKER MODAL */}
      <AnimatePresence>
        {showAvatarPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm max-h-[85vh] overflow-y-auto bg-white dark:bg-[#13192b] rounded-3xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 text-left"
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TITLE PICKER MODAL */}
      <AnimatePresence>
        {showTitlePicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm max-h-[85vh] overflow-y-auto bg-white dark:bg-[#13192b] rounded-3xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 text-left"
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BADGE INSPECTION / UNLOCK MODAL */}
      <AnimatePresence>
        {selectedBadge && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm bg-white dark:bg-[#13192b] rounded-3xl p-5 shadow-xl border border-slate-200 dark:border-slate-800 text-center space-y-4"
            >
              {(() => {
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SETTINGS MODAL */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              id="profile-settings"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-settings-title"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white dark:bg-[#13192b] text-[#172033] dark:text-white rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <h3 id="profile-settings-title" className="text-base font-black text-[#172033] dark:text-white">{t('settings.title', 'Settings')}</h3>
                <button 
                  onClick={() => setShowSettingsModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 max-h-[75vh] overflow-y-auto space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
                
                {/* Account info */}
                <div className="flex items-center justify-between pt-1">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{t('settings.account', 'Account')}</span>
                    <span className="text-[11px] text-[#718096] dark:text-slate-400 block truncate max-w-[190px]">{sessionUser}</span>
                  </div>
                  <button 
                    onClick={handleCopyEmail}
                    className="px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0 cursor-pointer active:scale-95"
                  >
                    {showCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                {/* Theme Selection: Light, Dark, System */}
                <div className="pt-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {themePreference === 'dark' ? (
                        <Moon size={15} className="text-purple-400" />
                      ) : themePreference === 'light' ? (
                        <Sun size={15} className="text-amber-500" />
                      ) : (
                        <Smartphone size={15} className="text-blue-500" />
                      )}
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('settings.theme', 'Theme')}</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {themePreference === 'system' ? 'System Default' : `${themePreference} Mode`}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => selectTheme('light')}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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

                {/* App Language — switches the whole app UI */}
                <div className="pt-3 flex flex-col gap-2" id="profile-settings-app-language">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe size={15} className="text-[#8B35E8]" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('settings.app_language', 'App Language')}</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#718096] dark:text-slate-400 -mt-1">
                    {t('settings.app_language_hint', 'Changes all menus and text in the app')}
                  </span>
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
                          className={`flex items-center justify-center py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                <div className="pt-3 flex flex-col gap-2" id="profile-settings-narration-language">
                  <div className="flex items-center gap-2">
                    <Volume2 size={15} className="text-blue-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('settings.narration_language', 'Narration Language')}</span>
                  </div>
                  <span className="text-[11px] text-[#718096] dark:text-slate-400 -mt-1">
                    {t('settings.narration_language_hint', 'Language of the lesson voice (audio)')}
                  </span>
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
                          className={`flex items-center justify-center py-1.5 px-1 rounded-lg text-[11px] leading-tight text-center font-bold transition-all cursor-pointer ${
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

                {/* Lesson Music */}
                <div className="pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Music size={15} className="text-emerald-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('settings.music', 'Music')}</span>
                  </div>
                  <button 
                    onClick={() => {
                      const nextState = !isMusicEnabled;
                      soundManager.setMusicEnabled(nextState);
                    }}
                    className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer ${
                      isMusicEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.75 shadow-xs transition-transform ${
                      isMusicEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Study Reminders */}
                <div className="pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell size={15} className="text-sky-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Reminders</span>
                  </div>
                  <button 
                    onClick={() => {
                      setNotificationsEnabled(!notificationsEnabled);
                      soundManager.play('click');
                    }}
                    className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer ${
                      notificationsEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.75 shadow-xs transition-transform ${
                      notificationsEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Private Profile */}
                <div className="pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={15} className="text-indigo-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Private Profile</span>
                  </div>
                  <button 
                    onClick={() => {
                      setPrivacyEnabled(!privacyEnabled);
                      soundManager.play('click');
                    }}
                    className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer ${
                      privacyEnabled ? 'bg-[#8B35E8]' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.75 shadow-xs transition-transform ${
                      privacyEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Clear Cache */}
                <div className="pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-amber-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Reset Cache</span>
                  </div>
                  <button 
                    onClick={handleClearCache}
                    className="px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg cursor-pointer active:scale-95"
                  >
                    {showCacheCleared ? 'Cleared!' : 'Reset'}
                  </button>
                </div>

                {/* School Admin */}
                {isSchoolAccount && schoolInfo && onOpenSchoolAdmin && (
                  <div className="pt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 size={15} className="text-emerald-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">School Admin</span>
                    </div>
                    <button 
                      onClick={() => {
                        soundManager.play('complete');
                        setShowSettingsModal(false);
                        onOpenSchoolAdmin();
                      }}
                      className="px-2.5 py-1 bg-emerald-600 text-white text-[11px] font-bold rounded-lg cursor-pointer"
                    >
                      Launch
                    </button>
                  </div>
                )}

                {/* Legal & Account Privacy Links */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <a
                    href="https://play.google.com/store/apps/details?id=com.learn.chikoo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 py-0.5"
                  >
                    <div className="flex items-center gap-2">
                      <Star size={15} className="text-amber-500 fill-amber-500/20" />
                      <span>Rate Chikoo on Play Store</span>
                    </div>
                    <ChevronRight size={13} className="text-slate-400" />
                  </a>

                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-sky-500"
                  >
                    <div className="flex items-center gap-2">
                      <Shield size={15} className="text-sky-500" />
                      <span>Privacy Policy</span>
                    </div>
                    <ChevronRight size={13} className="text-slate-400" />
                  </a>

                  <a
                    href="/delete-account"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-xs font-bold text-red-500 hover:text-red-600"
                  >
                    <div className="flex items-center gap-2">
                      <LogOut size={15} className="text-red-500" />
                      <span>Delete Account & Data</span>
                    </div>
                    <ChevronRight size={13} className="text-slate-400" />
                  </a>
                </div>

                {/* FAQ */}
                <div className="pt-3">
                  <div 
                    onClick={() => {
                      soundManager.play('click');
                      setActiveFAQ(activeFAQ === 1 ? null : 1);
                    }}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle size={15} className="text-slate-400" />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">FAQ</span>
                    </div>
                    <ChevronRight size={13} className={`text-slate-400 transition-transform ${activeFAQ === 1 ? 'rotate-90' : ''}`} />
                  </div>
                  <AnimatePresence>
                    {activeFAQ === 1 && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5 pt-2"
                      >
                        <p><strong>Q: How do I earn Cookies?</strong><br />A: Complete lessons and quizzes to collect cookies.</p>
                        <p><strong>Q: What does Level signify?</strong><br />A: Every 300 Cookies levels up your character.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sign Out & Admin */}
                <div className="pt-3 space-y-2">
                  {isDbAdmin && (
                    <button 
                      onClick={() => {
                        soundManager.play('complete');
                        setShowSettingsModal(false);
                        setIsAdminActive(true);
                      }}
                      className="w-full py-2 px-3 bg-purple-50 dark:bg-purple-950/40 text-[#8B35E8] dark:text-purple-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Settings2 size={13} />
                      <span>Creator Database Controls</span>
                    </button>
                  )}

                  <button 
                    onClick={() => {
                      soundManager.play('click');
                      setShowSettingsModal(false);
                      setShowSignOutConfirm(true);
                    }}
                    className="w-full py-2 px-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut size={13} />
                    <span>Sign Out</span>
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SHARE STORY CARD MODAL */}
      <ProfileShareModal
        open={showShareModal}
        onClose={() => setShowShareModal(false)}
        username={username}
        spaceTitle={spaceTitle || 'AI Explorer'}
        spaceMotto={localMotto}
        level={levelInfo.level}
        effectiveXp={effectiveXp}
        streak={effectiveStreak}
        currentLeagueId={_currentLeagueId}
        equippedFrameId={equippedFrameId}
        profilePhotoUrl={showPhoto ? profilePhotoUrl : null}
        CurrentAvatarIcon={currentAvatar.icon}
        pinnedBadgeIds={validPinnedBadgeIds}
      />

    </div>
  );
}
