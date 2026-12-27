import { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense, startTransition } from 'react';
import { syncGoogleIdentityToProfile } from './lib/googleIdentity';
import type { UserTestResult } from './typesLandingTest';
import { certFlowDoneKey, markCertificateFlowDone, recordQuizAttempt } from './lib/certificate';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Award, Home, BarChart2, User, CheckCircle2, Target, Settings2, Palette, Image as ImageIcon, ChevronRight, Zap, Diamond, Sparkles, Brain, Lock, LogOut, Gift, Building2, Heart, X } from 'lucide-react';
import { SchoolProvider, useSchool } from './features/student/context/SchoolContext';
import { NavigationProvider } from './features/student/context/NavigationContext';
import { LessonProvider } from './features/student/context/LessonContext';
import Header from './components/Header';
import SplashScreen from './components/SplashScreen';
import ChikooReachingLoader from './components/ChikooReachingLoader';
import ErrorBoundary from './components/ErrorBoundary';
import ErrorView from './components/ui/ErrorView';
import ChestIcon from './components/ui/ChestIcon';
import ChikooHomescreen from './components/ChikooHomescreen';
// Lesson-open transition (+ its theme layers / warp loader): not needed for the home screen's
// first paint. Prefetched in idle time below so the first lesson tap doesn't wait on it.
const loadLessonTransition = () => import('./components/LessonTransition');
const LessonTransition = lazy(loadLessonTransition);
import PWAInstallPrompt from './components/PWAInstallPrompt';
import { biomeChannel } from './lib/biomeChannel';
import { bootMark, bootMeasure, bootSummary } from './lib/bootMetrics';
import { useBootProgress, setStep as setBootStep } from './lib/bootProgress';
import { ModuleListSkeleton } from './components/ui/Skeletons';
import { useViewport } from './features/student/hooks/useViewport';
import { useNavigation } from './features/student/hooks/useNavigation';
import { useNavigationContext } from './features/student/context/NavigationContext';
import { useLessonContext } from './features/student/context/LessonContext';

// Lazy-loaded components for smart preloading and code splitting
const LessonSession = lazy(() => import('./components/LessonSession'));
const AchievementsGrid = lazy(() => import('./components/AchievementsGrid'));
const ProfileConsistencyChart = lazy(() => import('./components/ProfileConsistencyChart'));
const LessonStudyHub = lazy(() => import('./components/LessonStudyHub'));
const AssessmentHub = lazy(() => import('./components/AssessmentHub'));
const CurriculumStudio = lazy(() => import('./components/CurriculumStudio'));
const CelebrationOverlay = lazy(() => import('./components/CelebrationOverlay'));
const Leaderboard = lazy(() => import('./components/Leaderboard'));
const QuestsView = lazy(() => import('./components/QuestsView'));
const PlayerProfile = lazy(() => import('./components/PlayerProfile'));
const PracticeArenaDashboard = lazy(() => import('./components/PracticeArenaDashboard'));
const ArenaPage = lazy(() => import('./features/arena/pages/ArenaPage'));
const RewardsStore = lazy(() => import('./components/RewardsStore'));
import RewardsComingSoon from './components/RewardsComingSoon';
import { REWARDS_ENABLED } from './lib/features';
import { isAndroidApp } from './lib/appPlatform';
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const SchoolAdminDashboard = lazy(() => import('./components/SchoolAdminDashboard'));
const AuthScreen = lazy(() => import('./components/AuthScreen'));
const ChikooCinematicModal = lazy(() => import('./components/ChikooCinematicModal'));
const CookieWheel = lazy(() => import('./components/CookieWheel'));
const DesktopLandingPage = lazy(() => import('./components/desktop/DesktopLandingPage'));
const AITestView = lazy(() => import('./components/AITestView'));
const TeamOnlyRoute = lazy(() => import('./components/schooltest/TeamOnlyRoute'));
const SchoolTestPage = lazy(() => import('./components/schooltest/SchoolTestPage'));
const CertificatePaywallScreen = lazy(() => import('./components/certificate/CertificatePaywallScreen'));
const InvitePage = lazy(() => import('./features/invite/InvitePage'));
const StaffDashboardPage = lazy(() => import('./features/hierarchy/StaffDashboardPage'));
const ChikooTalkPage = lazy(() => import('./components/ChikooTalkPage'));
const PlannerApp = lazy(() => import('./features/planner/PlannerApp'));
const ShowcasePage = lazy(() => import('./features/showcase/ShowcasePage'));
import { inviteTokenFromPath, readPendingInviteToken } from './features/invite/pendingInvite';
// Desktop side panels are hidden below `lg` (the phone column), so load them only on wide screens.
const DesktopLeftSidebar = lazy(() => import('./components/desktop/DesktopLeftSidebar').then(m => ({ default: m.DesktopLeftSidebar })));
const DesktopRightPanel = lazy(() => import('./components/desktop/DesktopRightPanel').then(m => ({ default: m.DesktopRightPanel })));
import { useMediaQuery, LG_MEDIA_QUERY } from './hooks/useMediaQuery';
import { generateSpinReference, rpcSyncEnergy, rpcAdjustEnergy } from './lib/supabaseRewards';
// Public SEO/legal pages (+ seoRegistry) are only needed on those routes.
const SeoPageRouter = lazy(() => import('./components/seo/SeoPageRouter'));
import { schoolService, School } from './lib/schoolService';
import { useLearningPathsAndPacksQuery } from './hooks/useLearningPathsAndPacksQuery';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { getBattlePoolsAsync, getChallengePacksAsync, getPuzzlePacksAsync, getRankFromTrophies, getChallengePacks, getPuzzlePacks, ChallengePack, PuzzlePack, DEFAULT_CHALLENGE_PACKS, ensureUuid, mapChallengePackToLesson } from './lib/practiceStoreNew';
import { getChapter, fetchProductionCurriculum, fetchLessonContentById, USE_LIGHT_CURRICULUM } from './lib/curriculumLoader';
import { getFifteenPremiumChallenges } from './lib/premiumChallengesGenerator';
import { AI_CURRICULUM, Lesson, PRACTICE_CURRICULUM, Challenge, getAdventureNodesForModule, buildCurriculumFromRaw } from './lib/content';
import { DAILY_CHALLENGES, syncDailyChallengesWithSupabase, getRequiredWorld1DailyChallenges } from './lib/dailyChallenges';
import { trackQuizResult } from './lib/questionService';
import { trackEvent, startSession, endSession, sendHeartbeat, syncUserProfileToServer } from './lib/intelligence';
import { assertUniqueKeys } from './lib/errorUtils';
import { CelebrationProvider, useCelebration } from './components/CelebrationProvider';
import { CookieCollectProvider, useCookieCollect } from './components/ui/CookieCollectOverlay';
const AnimationsPlayground = lazy(() => import('./components/AnimationsPlayground'));
import { AuthProvider, useAuth } from './components/AuthProvider';
import { isLearnHostWeb, goToMainSite, isMainHostWeb, goToLearnApp } from './lib/mainSite';
import GoToWebsite from './components/GoToWebsite';
import { setSharedLoggedIn } from './lib/sharedLoginCookie';
import { hasStoredAuthSession } from './lib/authStorage';
import { SessionProvider, useSession } from './components/SessionProvider';
import { TranslationProvider } from './lib/translation/TranslationContext';
import { UserPerformance } from './lib/sessionGenerator';
import { soundManager } from './lib/sounds';
import { AVATARS, THEMES, ALL_BADGES, LEAGUES, MAX_ENERGY } from './constants';
import { LeaderboardEntry, DailyChallenge } from './types';
import { 
  isSupabaseConfigured, 
  getProfile, 
  updateProfile, 
  SupabaseUserProfile, 
  supabase, 
  getAllUserProfiles, 
  getWeeklyLeaderboard,
  invalidateWeeklyLeaderboardCache,
  getNextMondayIST,
  logChallengeCompletion, 
  getModuleLearningPath, 
  ModuleLearningPathNode, 
  getWorlds, 
  getUserWorldProgress, 
  World, 
  UserWorldProgress, 
  saveUserWorldProgress, 
  WORLD_1_UUID, 
  WORLD_2_UUID, 
  WORLD_3_UUID,
  getLightCurriculumCachedSync
} from './lib/supabase';
import { progressService } from './lib/progressService';

/** ?from=main|learn on the first URL of this page load: set when the other host just redirected here. */
const INITIAL_HOST_HOP_FROM = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('from') : null;
// Modals/overlays that are never visible at first paint: loaded on demand (prefetched when idle).
const loadDailyStreakAnimation = () => import('./components/DailyStreakAnimation');
const loadAppExitConfirmationModal = () => import('./components/AppExitConfirmationModal');
const loadConfettiEffect = () => import('./components/ConfettiEffect');
const DailyStreakAnimation = lazy(() => loadDailyStreakAnimation().then(m => ({ default: m.DailyStreakAnimation })));
const AppExitConfirmationModal = lazy(() => loadAppExitConfirmationModal().then(m => ({ default: m.AppExitConfirmationModal })));
const ConfettiEffect = lazy(loadConfettiEffect);
import { useAppBackNavigation } from './features/student/hooks/useAppBackNavigation';
import { rewardService } from './lib/rewardService';
import { getISTDateString, isSameISTDay } from './lib/questConfig';
import { getRewardsAsync } from './lib/rewardsStore';
import { preloadNextLesson } from './lib/lessonPreloader';
import { preloadCriticalHomepageAssets } from './lib/homepagePreloader';
import { 
  getStoredCompletedLessonIds, 
  saveStoredCompletedLessonsBatch, 
  saveStoredLessonCompletion,
  onLessonProgressUpdated 
} from './lib/lessonProgressStorage';
import { recordActiveDayInStorageAndCookies } from './lib/streakCalendarStorage';

// Bottom Navbar WebP Icons for Universal Compatibility
import homeIcon from '@/home_icon.webp';
import practiceIcon from '@/practice_icon.webp';
import questIcon from '@/Quest.webp';
import ranksIcon from '@/leaderboard_icon.webp';
import XpCapNotice from './components/XpCapNotice';
import DailyLessonLimitModal from './components/DailyLessonLimitModal';
import { countsAsNewLesson, isDailyLessonLimitReached } from './lib/dailyLessonLimit';
import { XP_GRANTED_EVENT, isClaimForLesson, type XpGranted } from './lib/xpCapNotice';
import rewardsIcon from '@/chest1.webp';
import avatarIcon from '@/avatar.webp';
import { getActiveLessonIdx } from './lib/lessonProgress';
import { captureDuelInviteFromUrl, hasPendingDuelCode } from './features/arena/lib/duelInvite';
import { captureFriendInviteFromUrl, peekPendingFriendCode } from './lib/friends';
import { useFriendNotifications } from './hooks/useFriendNotifications';
import { useProfileProgress } from './hooks/useProfileProgress';

// Keep a friend's ?battle=CODE duel invite and ?friend=CODE friend link through the login screens.
captureDuelInviteFromUrl();
captureFriendInviteFromUrl();
import { isAutoRevisionNodeId, loadAutoRevisionLesson, parseAutoRevisionNodeId, TREASURE_CHEST_BONUS_COOKIES } from './lib/autoRevisionNodes';
import { isAppAdminEmail } from './lib/appAdmins';

const REGEN_TIME_PER_UNIT = 60 * 60 * 1000; // 1 hour per energy unit
/** Fields that show up in the UI; `joinedDate` etc. are ignored so identical refetches don't re-render. */
function leaderboardSignature(entries: LeaderboardEntry[]): string {
  return entries
    .map(e => `${e.id}|${e.name}|${e.xp}|${e.weekly_xp ?? ''}|${e.rank}|${e.isCurrentUser ? 1 : 0}|${e.avatar ?? ''}|${e.streak ?? ''}`)
    .join('\n');
}
const ENERGY_SYNC_MIN_GAP_MS = 30 * 1000; // at most one energy-sync RPC per 30s
const ENERGY_GAIN_REWARD = 5;
const COST_PER_QUESTION = 1;
const REFILL_GEM_COST = 500;
const STREAK_BONUS = 2;
const MIN_STREAK_FOR_BONUS = 3;

interface Badge {
  id: string;
  name: string;
  requirement: string;
  icon: any;
  color: string;
}

const BADGES: Badge[] = [
  { id: 'b1', name: 'AI Explorer', requirement: 'Complete all Grade 6 lessons', icon: Star, color: 'text-chikoo-blue-500' },
  { id: 'b2', name: 'Algorithm Ace', requirement: 'Sort 10 sequences correctly', icon: Award, color: 'text-chikoo-red-500' },
  { id: 'b3', name: 'Data Detective', requirement: 'Complete all 4 data unit lessons', icon: BarChart2, color: 'text-chikoo-blue-400' },
  { id: 'b4', name: 'Ethics Champion', requirement: 'Complete all Scenario Quests', icon: CheckCircle2, color: 'text-duo-green' },
  { id: 'b5', name: 'AI Master', requirement: 'Complete the Final Quiz', icon: Trophy, color: 'text-yellow-500' }
];

const isUserAdmin = (email: string | null) => {
  if (!email) return false;
  const lower = email.toLowerCase().trim();
  return lower === 'shaurya@leapstartup.com' || 
         lower === 'shauryagaikwad514@gmail.com';
};

/** Patch 3: if the user finished the quiz but has not finished (unlocked/continued or skipped) the certificate step, resume it. */
function loadCertResume(): { result: UserTestResult; identity: { name: string; photoUrl: string | null } | null } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const email = (localStorage.getItem('CHIKOO_SESSION_USER') || '').toLowerCase().trim();
    if (!email) return null;
    if (localStorage.getItem(certFlowDoneKey(email)) === 'true') return null;
    const rawResult = localStorage.getItem(`chikoo_ai_test_result_${email}`);
    if (!rawResult) return null;
    const result = JSON.parse(rawResult) as UserTestResult;
    if (typeof result?.scorePercent !== 'number') return null;
    const rawIdentity = localStorage.getItem(`chikoo_cert_identity_${email}`);
    const identity = rawIdentity ? JSON.parse(rawIdentity) : null;
    return { result, identity: identity?.name ? identity : null };
  } catch (_) {
    return null;
  }
}


/** Delay between the cookie flight and the weekly XP bolts when both are awarded together. */
const XP_FLIGHT_DELAY_MS = 250;

function splitFlightOrigin(
  origin?: HTMLElement | { x: number; y: number } | null
): { fromElement?: HTMLElement; fromPoint?: { x: number; y: number } } {
  if (origin && typeof (origin as HTMLElement).getBoundingClientRect === 'function') {
    return { fromElement: origin as HTMLElement };
  }
  if (origin && typeof (origin as { x?: unknown }).x === 'number') {
    return { fromPoint: origin as { x: number; y: number } };
  }
  return {};
}

/** The lesson completion screen's reward cards: cookies card, and the XP card right after it. */
/** The signed-in student's own photo for the leaderboard (https links only). */
function myLeaderboardPhoto(url?: string | null): string | undefined {
  return url && /^https:\/\//i.test(url.trim()) ? url.trim() : undefined;
}

function getLessonRewardOrigins(): { cookies: HTMLElement | null; xp: HTMLElement | null } {
  if (typeof document === 'undefined') return { cookies: null, xp: null };
  const cookies = document.querySelector('[data-cookie-source="lesson-complete"]') as HTMLElement | null;
  const xp = (cookies?.nextElementSibling as HTMLElement | null) ?? cookies;
  return { cookies, xp };
}

export default function App() {
  return (
    <AuthProvider>
      <CelebrationProvider>
        <SchoolProvider>
          <NavigationProvider>
            <LessonProvider>
              <SessionProvider>
                <TranslationProvider>
                  <CookieCollectProvider>
                    <div className="w-full min-h-[100dvh] h-full">
                      <AppContentWrapper />
                    </div>
                  </CookieCollectProvider>
                </TranslationProvider>
              </SessionProvider>
            </LessonProvider>
          </NavigationProvider>
        </SchoolProvider>
      </CelebrationProvider>
    </AuthProvider>
  );
}

function AppContentWrapper() {
  return <AppContent />;
}

function AppContent() {
  const { activeCelebration, triggerCelebration, addSocialActivity } = useCelebration();
  const { sessionUser, authUserId, setSessionUser, isRestoringSession, logout } = useAuth();
  const { isOffline, isSlowConnection, justReconnected } = useNetworkStatus();

  // Patch 1: copy Google name + photo into profiles (only fills empty fields, never overwrites edits)
  useEffect(() => {
    if (!authUserId || isRestoringSession) return;
    syncGoogleIdentityToProfile().catch(() => {});
  }, [authUserId, isRestoringSession]);
  const { showOnboarding, setShowOnboarding, showWelcomeCinematic, setShowWelcomeCinematic } = useSession();
  const { isSchoolAdminActive, setIsSchoolAdminActive, schoolInfo, setSchoolInfo, isSchoolAccount, setIsSchoolAccount } = useSchool();
  const [isDbAdmin, setIsDbAdmin] = useState<boolean>(false);
  const [onboardingVersion, setOnboardingVersion] = useState(0);

  const isDesktop = useViewport();
  const { currentPath, navigateTo } = useNavigation();

  // Invite links (/invite/:token): after Google OAuth (which returns to the site root) or an email
  // sign-in detour, send the user back to the invite they were accepting (token kept in sessionStorage).
  useEffect(() => {
    if (isRestoringSession || !authUserId) return;
    if (inviteTokenFromPath(currentPath)) return;
    const pendingInviteToken = readPendingInviteToken();
    if (pendingInviteToken) navigateTo(`/invite/${encodeURIComponent(pendingInviteToken)}`);
  }, [authUserId, isRestoringSession, currentPath, navigateTo]);

  // Patch 2: quiz result waiting for the user to confirm name + photo for the certificate
  const [certResult, setCertResult] = useState<UserTestResult | null>(() => loadCertResume()?.result ?? null);
  const [certIdentity, setCertIdentity] = useState<{ name: string; photoUrl: string | null } | null>(() => loadCertResume()?.identity ?? null);
  const [showAITest, setShowAITest] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const cleanEmail = (localStorage.getItem('CHIKOO_SESSION_USER') || '').toLowerCase().trim();
    if (!cleanEmail) return false;
    const isTestDone = localStorage.getItem(`chikoo_ai_test_done_${cleanEmail}`) === 'true';
    const isNew = localStorage.getItem(`chikoo_new_signup_${cleanEmail}`) === 'true';
    if (loadCertResume()) return true; // finished quiz but certificate step not finished yet
    return isNew && !isTestDone;
  });

  const isSeoPath = (pathname: string) => {
    const p = pathname.toLowerCase().split('?')[0].replace(/\/+$/, '') || '/';
    return p === '/what-is-chikoo' || p === '/about' || p === '/privacy-policy' || p === '/delete-account' || p === '/terms' || p === '/refund-policy' || p === '/contact' || p === '/about-us' || p.startsWith('/units') || p.startsWith('/features') || p.startsWith('/learn');
  };

  // Sync school context for teacher / school admin
  // STRICT RULE: Only authenticated Supabase user with a matching record in public.schools where:
  // schools.auth_user_id = auth.uid() AND schools.status = 'active'.
  // Do NOT use profiles.is_admin, profiles.role, username, email format, or LocalStorage.
  useEffect(() => {
    let isMounted = true;
    async function checkSchoolContext() {
      if (!sessionUser || !authUserId) {
        if (isMounted) {
          setSchoolInfo(null);
          setIsSchoolAccount(false);
          setIsSchoolAdminActive(false);
        }
        return;
      }
      try {
        const matched = await schoolService.getSchoolByAuthUserId(authUserId);
        if (!isMounted) return;

        if (matched && matched.auth_user_id === authUserId && matched.status === 'active') {
          setSchoolInfo(matched);
          setIsSchoolAccount(true);
        } else {
          setSchoolInfo(null);
          setIsSchoolAccount(false);
          setIsSchoolAdminActive(false);
        }
      } catch (err) {
        console.warn('Could not sync school context:', err);
        if (isMounted) {
          setSchoolInfo(null);
          setIsSchoolAccount(false);
          setIsSchoolAdminActive(false);
        }
      }
    }
    checkSchoolContext();
    return () => { isMounted = false; };
  }, [sessionUser, authUserId]);

  // Route & URL Guard: prevent manual portal URL / hash bypass if not an authorized active school account
  useEffect(() => {
    const handleUrlCheck = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const isPortalRouteRequested = hash.includes('school-portal') || hash.includes('school-admin') || params.get('portal') === 'school' || params.get('view') === 'school';
      
      if (isPortalRouteRequested) {
        if (isSchoolAccount && schoolInfo && schoolInfo.status === 'active') {
          // Old school portal links now open the new dashboard.
          window.history.replaceState(null, '', '/dashboard');
          window.dispatchEvent(new PopStateEvent('popstate'));
        } else {
          setIsSchoolAdminActive(false);
          if (hash.includes('school')) {
            window.location.hash = '';
          }
          if (params.has('portal') || params.get('view') === 'school') {
            params.delete('portal');
            if (params.get('view') === 'school') params.delete('view');
            const newSearch = params.toString();
            const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '') + window.location.hash;
            window.history.replaceState(null, '', newUrl);
          }
        }
      }
    };

    handleUrlCheck();
    window.addEventListener('hashchange', handleUrlCheck);
    window.addEventListener('popstate', handleUrlCheck);
    return () => {
      window.removeEventListener('hashchange', handleUrlCheck);
      window.removeEventListener('popstate', handleUrlCheck);
    };
  }, [isSchoolAccount, schoolInfo]);

  // Pre-warm critical interaction chunks in idle time so "Start Lesson" encounters zero JS compilation delay.
  // Only once signed in: on the sign-up / log-in screen this was ~300 KB of lesson code competing with the
  // screen the student is actually looking at. Signed-in users still get it before they can tap a lesson.
  const isSignedIn = !!sessionUser;
  useEffect(() => {
    if (!isSignedIn) return;
    const prewarmChunks = () => {
      import('./components/LessonSession');
      loadLessonTransition().catch(() => {});
      // Small on-demand overlays: fetch now so they open instantly later (Android back, streak, confetti).
      loadAppExitConfirmationModal().catch(() => {});
      loadDailyStreakAnimation().catch(() => {});
      loadConfettiEffect().catch(() => {});
    };
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(prewarmChunks, { timeout: 2500 });
      } else {
        setTimeout(prewarmChunks, 1200);
      }
    }
  }, [isSignedIn]);

  const handleLoginSuccess = useCallback((email: string, isNewSignup?: boolean) => {
    const cleanEmail = email.toLowerCase().trim();
    // A brand-new signup still has to onboard: marking it complete here made mrchikoo.com send the
    // student to learn.mrchikoo.com, which (no such local marker, profile not onboarded) sent them
    // straight back - an endless redirect loop.
    if (!isNewSignup) localStorage.setItem(`chikoo_onboarding_completed_${cleanEmail}`, 'true');
    if (isNewSignup) {
      localStorage.setItem(`chikoo_new_signup_${cleanEmail}`, 'true');
      setShowWelcomeCinematic(false);
    }
    localStorage.setItem('CHIKOO_SESSION_USER', cleanEmail);
    setSessionUser(cleanEmail);
    setOnboardingVersion(prev => prev + 1);

    const isTestDone = localStorage.getItem(`chikoo_ai_test_done_${cleanEmail}`) === 'true';
    if (isNewSignup && !isTestDone) {
      setCertResult(null);
      setCertIdentity(null);
      setShowAITest(true);
      navigateTo('/test?mode=ai');
    } else {
      // Existing user in DB -> Direct into App!
      setView('home');
      navigateTo('/app');
    }
  }, [setSessionUser, navigateTo]);

  const handleWelcomeVideoComplete = useCallback(async () => {
    setShowWelcomeCinematic(false);
    const cleanEmail = (sessionUser || '').toLowerCase().trim();
    if (cleanEmail) {
      localStorage.setItem(`chikoo_welcome_video_seen_${cleanEmail}`, 'true');
      localStorage.removeItem(`chikoo_new_signup_${cleanEmail}`);
      try {
        await progressService.recordFirstInteraction(cleanEmail);
        await progressService.recordUserInteraction('welcome_video_complete');
        await updateProfile(cleanEmail, { welcome_video_seen: true });
      } catch (e) {
        console.warn("Could not persist welcome_video_seen in database:", e);
      }
    }
  }, [sessionUser]);

  // Proactively record the very first user interaction in Supabase for new signups
  useEffect(() => {
    const handleFirstInteraction = () => {
      const email = sessionUser || (typeof localStorage !== 'undefined' ? localStorage.getItem('CHIKOO_SESSION_USER') : null);
      if (email) {
        const cleanEmail = email.toLowerCase().trim();
        const isNewSignup = typeof localStorage !== 'undefined' && (
          localStorage.getItem(`chikoo_new_signup_${cleanEmail}`) === 'true' ||
          !localStorage.getItem(`chikoo_first_interaction_recorded_${cleanEmail}`)
        );
        if (isNewSignup) {
          progressService.recordFirstInteraction(cleanEmail);
        }
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { capture: true, once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { capture: true, once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
    };
  }, [sessionUser]);

  // Allow replaying or testing the welcome video anytime
  useEffect(() => {
    const handleReplay = () => setShowWelcomeCinematic(true);
    window.addEventListener('chikoo:play_welcome_video', handleReplay);
    return () => window.removeEventListener('chikoo:play_welcome_video', handleReplay);
  }, []);

  // Synchronize and validate with live Supabase session on mount (deferred)
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        syncDailyChallengesWithSupabase();
      } catch (e) {
        console.warn("Could not sync daily challenges during app mount:", e);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const [curriculumVersion, setCurriculumVersion] = useState(0);
  const [isAdminActive, setIsAdminActive] = useState(() => {
    return typeof window !== 'undefined' && (window.location.hash.toLowerCase().includes('admin') || new URLSearchParams(window.location.search).has('admin'));
  });

  useEffect(() => {
    const handleAdminRoute = () => {
      if (typeof window !== 'undefined' && (window.location.hash.toLowerCase().includes('admin') || new URLSearchParams(window.location.search).has('admin'))) {
        setIsAdminActive(true);
      }
    };
    window.addEventListener('hashchange', handleAdminRoute);
    window.addEventListener('popstate', handleAdminRoute);
    return () => {
      window.removeEventListener('hashchange', handleAdminRoute);
      window.removeEventListener('popstate', handleAdminRoute);
    };
  }, []);

  // Realtime dynamic curriculum state updates (deferred channel setup)
  useEffect(() => {
    const handleCurriculumChange = () => {
      setCurriculumVersion(prev => prev + 1);
      const len = AI_CURRICULUM.length || 5;
      const ops = new Array(len).fill(0);
      if (ops.length > 0) ops[0] = 1;
      biomeChannel.emit(ops);
    };
    window.addEventListener('curriculumChanged', handleCurriculumChange);

    let modulesChannel: any = null;
    let lessonsChannel: any = null;
    let realtimeDebounceTimer: ReturnType<typeof setTimeout> | null = null;

    const getSig = () =>
      AI_CURRICULUM
        .flatMap(m => (m.lessons || []).map(l => `${l.id}:${l.title}:${l.order_index ?? l.orderIndex ?? 0}`))
        .join('|');

    const scheduleRealtimeSync = (source: string) => {
      if (realtimeDebounceTimer) clearTimeout(realtimeDebounceTimer);
      realtimeDebounceTimer = setTimeout(async () => {
        try {
          const prevSig = getSig();
          await fetchProductionCurriculum({ light: USE_LIGHT_CURRICULUM });
          if (getSig() !== prevSig) {
            setCurriculumVersion(v => v + 1);
          }
        } catch (e) {
          console.error(`Realtime ${source} update failed`, e);
        }
      }, 1500);
    };

    const timer = setTimeout(() => {
      if (isSupabaseConfigured && supabase) {
        modulesChannel = supabase
          .channel('modules-realtime-sync')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'modules' }, () => {
            scheduleRealtimeSync('modules');
          })
          .subscribe();

        lessonsChannel = supabase
          .channel('lessons-realtime-sync')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'lessons' }, () => {
            scheduleRealtimeSync('lessons');
          })
          .subscribe();
      }
    }, 1200);

    return () => {
      clearTimeout(timer);
      if (realtimeDebounceTimer) clearTimeout(realtimeDebounceTimer);
      window.removeEventListener('curriculumChanged', handleCurriculumChange);
      if (modulesChannel && supabase) {
        supabase.removeChannel(modulesChannel);
      }
      if (lessonsChannel && supabase) {
        supabase.removeChannel(lessonsChannel);
      }
    };
  }, []);

  const { view, setView } = useNavigationContext();

  // A friend's battle invite link (?battle=CODE, captured at load): open the arena once signed in.
  useEffect(() => {
    if (isRestoringSession || !sessionUser) return;
    if (hasPendingDuelCode()) setView('arena');
    else if (peekPendingFriendCode()) setView('profile');
  }, [isRestoringSession, sessionUser, setView]);

  // Friend requests / challenges: red badge on the Profile tab (live).
  const { profile: navProfile } = useProfileProgress();
  const { unread: friendUnread } = useFriendNotifications(sessionUser ? navProfile?.id : null);

  // Arriving from learn.mrchikoo.com's profile ("get certificate") as /app?open=certificate:
  // open the profile, where the "Unlock Verified Certificate · ₹9" button is.
  // The ref keeps the student on mrchikoo.com (no hand-off to learn) while they pay.
  const stayOnMainForCertificateRef = useRef(false);
  // Same for the planner's offer, off sale for now (/app?open=planner-offer): stays here until the student leaves the planner.
  const stayOnMainForPlannerRef = useRef(false);
  const [plannerOfferOpen, setPlannerOfferOpen] = useState(false);
  useEffect(() => {
    if (isRestoringSession || !sessionUser) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const open = params.get('open');
      if (open !== 'certificate' && open !== 'planner-offer') return;
      params.delete('open');
      const qs = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
      if (open === 'planner-offer') {
        stayOnMainForPlannerRef.current = true;
        setPlannerOfferOpen(true);
        setView('planner');
        return;
      }
      stayOnMainForCertificateRef.current = true;
      setView('profile');
    } catch {
      /* ignore */
    }
  }, [isRestoringSession, sessionUser, setView]);

  // React Query-style caching and memoized data layer for learning paths and challenge/puzzle packs
  const {
    dbLearningPaths,
    challengePacks,
    puzzlePacks
  } = useLearningPathsAndPacksQuery(AI_CURRICULUM, curriculumVersion, {
    staleTime: 5 * 60 * 1000,
    deferRemainingMs: 300
  });

  // Merge standard curriculum lessons, challenges, treasures, and boss battles into a continuous adventure list
  const adventureModules = useMemo(() => {
    return AI_CURRICULUM.map(m => {
      const rawLessons = getAdventureNodesForModule(m, dbLearningPaths[m.id], challengePacks, puzzlePacks);
      assertUniqueKeys(rawLessons, l => l.id, `AdventureModule(${m.id})`);
      // Keep the first node per id: repeated ids render as duplicate React keys on the path.
      const seenLessonIds = new Set<string>();
      const lessons = rawLessons.filter(l => {
        if (!l?.id) return true;
        if (seenLessonIds.has(l.id)) return false;
        seenLessonIds.add(l.id);
        return true;
      });
      return {
        ...m,
        lessons
      };
    });
  }, [curriculumVersion, dbLearningPaths, challengePacks, puzzlePacks]);
  const [isInBattleRecap, setIsInBattleRecap] = useState(false);
  // True while an arena race / friend duel is on screen (the arena lobby itself keeps the bottom nav).
  const [arenaInMatch, setArenaInMatch] = useState(false);
  const [isPracticeActivityActive, setIsPracticeActivityActive] = useState(false);
  const handleBattleStageChange = useCallback((stage: 'lobby' | 'matchmaking' | 'combat' | 'recap') => {
    setIsInBattleRecap(stage !== 'lobby');
  }, []);
  const [profileSubView, setProfileSubView] = useState<'main' | 'customize'>('main');
  const [showDossier, setShowDossier] = useState(false);
  const [xp, setXp] = useState(0);
  const [weeklyXp, setWeeklyXp] = useState(0);
  const [gems, setGems] = useState(0);
  const [streak, setStreak] = useState(0);
  const [trophies, setTrophies] = useState(0);
  const [energy, setEnergy] = useState(MAX_ENERGY);
  const [lastEnergyRefill, setLastEnergyRefill] = useState<number>(Date.now());
  const energyRef = useRef<number>(MAX_ENERGY);
  energyRef.current = energy;
  const energySyncingRef = useRef(false);
  const lastEnergySyncAttemptRef = useRef(0);
  const [accuracy, setAccuracy] = useState(1.0); // Default to 100%
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    return getStoredCompletedLessonIds(null);
  });
  const [bookmarkedLessons, setBookmarkedLessons] = useState<string[]>([]);
  const [completedDailyChallenges, setCompletedDailyChallenges] = useState<string[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const { activeLesson, setActiveLesson, activeStudyLesson, setActiveStudyLesson } = useLessonContext();
  const [loadingLesson, setLoadingLesson] = useState<Lesson | null>(null);
  const isUnlockingWorld2Ref = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__IS_LESSON_ACTIVE = !!activeLesson;
    }
  }, [activeLesson]);

  // Daily limit on new lessons. App admins skip it so they can test.
  const lessonGateRef = useRef<{ completed: string[]; bypass: boolean }>({ completed: [], bypass: false });
  const lessonLimitCheckRef = useRef(false);
  const [showLessonLimitModal, setShowLessonLimitModal] = useState(false);
  const openLessonWithPreload = useCallback((lesson: Lesson | null) => {
    if (!lesson) {
      console.log("[openLessonWithPreload] Resetting active/loading lesson to null");
      setActiveLesson(null);
      setLoadingLesson(null);
      return;
    }
    console.log(`[openLessonWithPreload] Initiating lesson load: ID="${lesson.id}", Title="${lesson.title}", ChallengesCount=${lesson.challenges?.length || 0}`);
    const { completed, bypass } = lessonGateRef.current;
    if (bypass || !countsAsNewLesson(lesson, completed)) {
      setLoadingLesson(lesson);
      return;
    }
    if (lessonLimitCheckRef.current) return;
    lessonLimitCheckRef.current = true;
    isDailyLessonLimitReached().then((reached) => {
      if (reached) setShowLessonLimitModal(true);
      else setLoadingLesson(lesson);
    }).finally(() => { lessonLimitCheckRef.current = false; });
  }, []);
  const [adventureLauncher, setAdventureLauncher] = useState<{
    type: 'challenge' | 'treasure' | 'guardian';
    moduleId: string;
    nodeId: string;
  } | null>(null);
  const [lastXpEarned, setLastXpEarned] = useState(0);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [bestAnswerStreak, setBestAnswerStreak] = useState(0);
  const [lastChestClaimedAt, setLastChestClaimedAt] = useState<string | null>(null);
  const dailyChestClaimed = useMemo(() => {
    return isSameISTDay(lastChestClaimedAt);
  }, [lastChestClaimedAt]);
  const [totalChestsClaimed, setTotalChestsClaimed] = useState(0);
  const [chargingAnimation, setChargingAnimation] = useState<{ text: string; id: number } | null>(null);
  const [isRegeneratingEnergy, setIsRegeneratingEnergy] = useState(false);
  const [showGlobalConfetti, setShowGlobalConfetti] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showCookieWheelModal, setShowCookieWheelModal] = useState(false);
  const [isWheelSpinning, setIsWheelSpinning] = useState(false);
  const [showEnergyRefillModal, setShowEnergyRefillModal] = useState(false);
  const [showDailyStreakAnimation, setShowDailyStreakAnimation] = useState(false);
  // Stable openers so memoized children (DesktopRightPanel) don't re-render on every App render.
  const openCookieWheelModal = useCallback(() => setShowCookieWheelModal(true), []);
  const openEnergyRefillModal = useCallback(() => setShowEnergyRefillModal(true), []);
  // Stable: ConfettiEffect restarts its burst whenever onComplete's identity changes.
  const hideGlobalConfetti = useCallback(() => setShowGlobalConfetti(false), []);
  // Desktop side panels are `hidden` below lg; only mount (and load) them on wide screens.
  const isLargeScreen = useMediaQuery(LG_MEDIA_QUERY);
  // Home's "current lesson" id: computed once per data change instead of on every App render.
  const homeCurrentLessonId = useMemo(() => {
    const flat = adventureModules.flatMap(m => m.lessons || []);
    return flat[getActiveLessonIdx(flat, completedLessons)]?.id || flat[0]?.id || '';
  }, [adventureModules, completedLessons]);

  useEffect(() => {
    const handleTestStreakEvent = () => {
      setShowDailyStreakAnimation(true);
    };
    window.addEventListener('chikooTestStreakAnimation', handleTestStreakEvent);
    return () => window.removeEventListener('chikooTestStreakAnimation', handleTestStreakEvent);
  }, []);

  // Reward animations: cookies fly into the HUD counter. Every call holds the HUD counter on
  // its old value until the cookies land (see CookieCollectOverlay). `queueUntilVisible` makes
  // the flight wait while a lesson / celebration / modal hides the HUD.
  const { triggerCookieCollect, triggerXpCollect } = useCookieCollect();
  const flyCookiesToHud = useCallback((
    amount: number,
    origin?: HTMLElement | { x: number; y: number } | null
  ) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    triggerCookieCollect({ amount, ...splitFlightOrigin(origin), queueUntilVisible: true });
  }, [triggerCookieCollect]);
  // Weekly XP: lightning bolts fly into the HUD XP counter (held until they land), starting a
  // moment after the cookies so both flights are visible.
  const flyXpToHud = useCallback((
    amount: number,
    origin?: HTMLElement | { x: number; y: number } | null
  ) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    triggerXpCollect({
      amount,
      ...splitFlightOrigin(origin),
      queueUntilVisible: true,
      delayMs: XP_FLIGHT_DELAY_MS,
    });
  }, [triggerXpCollect]);
  // Cookies / weekly XP granted by a lesson's auto-save; they fly into the HUD when the kid taps Continue.
  const pendingLessonCookiesRef = useRef<{ attemptKey: string; amount: number; xpAmount: number } | null>(null);
  // Fly only the XP the server really gave (the daily/weekly cap can trim it).
  useEffect(() => {
    const onGranted = (e: Event) => {
      const { claimId, xp: granted } = (e as CustomEvent<XpGranted>).detail;
      const pending = pendingLessonCookiesRef.current;
      if (pending && isClaimForLesson(claimId, pending.attemptKey.replace(/_\d+$/, ''))) pending.xpAmount = granted;
    };
    window.addEventListener(XP_GRANTED_EVENT, onGranted);
    return () => window.removeEventListener(XP_GRANTED_EVENT, onGranted);
  }, []);

  // Daily streak celebration: queued when the streak goes up after a lesson, played once the
  // kid is back on the home screen (after the lesson completion flow).
  const [pendingStreakCelebration, setPendingStreakCelebration] = useState<{ streak: number; celebrate: boolean } | null>(null);
  const growHudFlameAfterStreakModalRef = useRef(false);
  const dispatchHudFlameGrowth = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('CHIKOO_STREAK_INCREASED'));
  }, []);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [isProfileReady, setIsProfileReady] = useState(false);
  const [curriculumLoaded, setCurriculumLoaded] = useState(false);
  const [localCurriculumError, setLocalCurriculumError] = useState<any>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [retryBootNonce, setRetryBootNonce] = useState(0);
  const [lessonAttempt, setLessonAttempt] = useState(0);
  const autoSavedLessonAttemptRef = useRef<string | null>(null);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [showAppSplash, setShowAppSplash] = useState(false);
  const [isQuestDetailsOpen, setIsQuestDetailsOpen] = useState(false);
  const isCompletingLessonRef = useRef<string | null>(null);

  // Android Hardware Back Button & Browser Back/Forward Navigation Handler
  const { showExitModal, handleStay, handleConfirmExit } = useAppBackNavigation({
    view,
    setView,
    activeLesson,
    onCloseLesson: () => {
      setActiveLesson(null);
      setLoadingLesson(null);
    },
    activeModals: {
      isAdminActive,
      setIsAdminActive,
      showEnergyRefillModal,
      setShowEnergyRefillModal,
      showCookieWheelModal,
      setShowCookieWheelModal,
      adventureLauncher,
      setAdventureLauncher,
      showDailyStreakAnimation,
      setShowDailyStreakAnimation,
      isQuestDetailsOpen,
      setIsQuestDetailsOpen,
      showSignOutConfirm,
      setShowSignOutConfirm
    }
  });

  useEffect(() => {
    const handleCurriculumError = () => {
      import('./lib/content').then(({ curriculumLoadError }) => {
        if (curriculumLoadError) {
          setLocalCurriculumError(curriculumLoadError);
        }
      });
    };
    window.addEventListener('curriculumError', handleCurriculumError);
    return () => {
      window.removeEventListener('curriculumError', handleCurriculumError);
    };
  }, []);

  // Worlds State
  const [worlds, setWorlds] = useState<World[]>([]);
  const [selectedWorldId, setSelectedWorldId] = useState<string>(WORLD_1_UUID);
  const [userWorldProgress, setUserWorldProgress] = useState<UserWorldProgress[]>([]);
  const [isLoadingWorlds, setIsLoadingWorlds] = useState<boolean>(true);

  // App admins (fixed email list or profiles.is_admin) can open every world, unit and lesson.
  const canBypassLocks = isDbAdmin || isAppAdminEmail(sessionUser);
  lessonGateRef.current = { completed: completedLessons, bypass: canBypassLocks };
  // Worlds still being built have status 'draft' in the DB: only app admins see them.
  // (The DB's RLS also hides draft worlds from non-admin accounts.)
  const visibleWorlds = useMemo<World[]>(
    // 'archived' worlds (e.g. the old World 2, kept in the DB) never show in the world switcher, not even for admins.
    () => worlds.filter(w => w.status !== 'archived' && (canBypassLocks || w.status !== 'draft')),
    [canBypassLocks, worlds]
  );
  // UI-only view of world progress: for admins every world shows as unlocked (never written to the DB).
  const displayWorldProgress = useMemo<UserWorldProgress[]>(() => {
    if (!canBypassLocks) return userWorldProgress;
    return worlds.map(w => {
      const existing = userWorldProgress.find(p => p.world_id === w.id);
      return existing
        ? { ...existing, unlocked: true }
        : { user_id: sessionUser || 'admin', world_id: w.id, unlocked: true };
    });
  }, [canBypassLocks, userWorldProgress, worlds, sessionUser]);

  useEffect(() => {
    let isMounted = true;
    async function loadWorldData() {
      setIsLoadingWorlds(true);
      try {
        const [fetchedWorlds, fetchedProgress] = await Promise.all([
          getWorlds(),
          getUserWorldProgress(authUserId || undefined)
        ]);
        if (isMounted) {
          setWorlds(fetchedWorlds);
          setUserWorldProgress(fetchedProgress);
          if (fetchedWorlds && fetchedWorlds.length > 0) {
            const w1 = fetchedWorlds.find(w => w.world_number === 1 || w.id === WORLD_1_UUID) || fetchedWorlds[0];
            setSelectedWorldId(prev => (prev && fetchedWorlds.some(w => w.id === prev)) ? prev : w1.id);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch world data:', err);
      } finally {
        if (isMounted) setIsLoadingWorlds(false);
      }
    }
    loadWorldData();
    return () => { isMounted = false; };
  }, [sessionUser, authUserId]);

  // Real boot progress driven by actual step completions
  const { progress: realProgress, statusText: bootStatusText } = useBootProgress();

  // Preload critical homepage assets (Unit 1 backdrop, dock icons, status icons, fonts)
  useEffect(() => {
    let active = true;
    setBootStep('assets', 'active', 0);
    preloadCriticalHomepageAssets((assetPct) => {
      if (active) {
        setBootStep('assets', 'active', assetPct / 100);
      }
    }).then(() => {
      if (active) {
        setBootStep('assets', 'done', 1);
        setAssetsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Synchronize profile readiness progress with auth & session state
  useEffect(() => {
    if (isRestoringSession) {
      setBootStep('profile', 'active');
      return;
    }
    if (!sessionUser) {
      // Guest or unauthenticated user - profile is immediately complete
      setBootStep('server', 'done');
      setBootStep('profile', 'done');
      setBootStep('curriculum', 'done');
      setDataLoaded(true);
      setIsProfileReady(true);
      return;
    }
    if (isProfileReady) {
      setBootStep('server', 'done');
      setBootStep('profile', 'done');
    } else {
      setBootStep('profile', 'active');
    }
  }, [isRestoringSession, sessionUser, isProfileReady]);

  // Synchronize curriculum readiness
  useEffect(() => {
    if (curriculumLoaded) {
      setBootStep('curriculum', 'done');
    } else if (sessionUser) {
      setBootStep('curriculum', 'active');
    }
  }, [curriculumLoaded, sessionUser]);

  // Monotonically non-decreasing display progress for smooth presentation
  const [splashProgress, setSplashProgress] = useState(0);
  useEffect(() => {
    setSplashProgress(prev => Math.max(prev, realProgress));
  }, [realProgress]);

  // Real readiness gate: 100% real readiness or all core elements verified
  const isSplashReady = useMemo(() => {
    if (isRestoringSession) return false;
    if (sessionUser) {
      return isProfileReady && ((realProgress >= 100) || (assetsLoaded && dataLoaded && curriculumLoaded));
    }
    return (realProgress >= 100) || assetsLoaded;
  }, [isRestoringSession, sessionUser, isProfileReady, realProgress, assetsLoaded, dataLoaded, curriculumLoaded]);

  // Context-aware real status text shown on splash bar
  const splashStatusText = useMemo(() => {
    if (isSplashReady || realProgress >= 98) return "Ready to explore!";
    return bootStatusText;
  }, [isSplashReady, realProgress, bootStatusText]);

  const prefetchNextLessonWithContent = useCallback((lesson: Lesson | undefined | null) => {
    if (!lesson || !lesson.id) return;
    if (!lesson.isLight && Array.isArray(lesson.challenges) && lesson.challenges.length > 0) {
      preloadNextLesson(lesson);
      return;
    }
    fetchLessonContentById(lesson.id)
      .then((full) => preloadNextLesson(full))
      .catch(() => {});
  }, []);

  // Background loading of next lesson: strictly runs AFTER splash is dismissed
  useEffect(() => {
    if (isSignedIn && !showAppSplash && curriculumLoaded && dataLoaded && adventureModules.length > 0) {
      const activeUncompleted = adventureModules
        .flatMap(m => m.lessons || [])
        .find(l => l && !completedLessons.includes(l.id));
      if (activeUncompleted) {
        const timeout = setTimeout(() => {
          prefetchNextLessonWithContent(activeUncompleted);
        }, 1200);
        return () => clearTimeout(timeout);
      }
    }
  }, [isSignedIn, showAppSplash, curriculumLoaded, dataLoaded, completedLessons.length, adventureModules.length, prefetchNextLessonWithContent]);

  // Synchronize Unit 2 (morning.mp3) background ambient loops
  useEffect(() => {
    if (activeLesson) {
      const isUnit2Lesson = activeLesson.id.includes('unit_2') || 
                            activeLesson.id.includes('unit2') || 
                            activeLesson.id.includes('lesson-2') ||
                            adventureModules[1]?.lessons?.some(l => l.id === activeLesson.id);
      soundManager.updateUnit2Ambient(!!isUnit2Lesson, isUnit2Lesson ? 1 : 0);
      return;
    }

    if (activeStudyLesson) {
      const isUnit2Study = activeStudyLesson.id.includes('unit_2') || 
                           activeStudyLesson.id.includes('unit2') || 
                           adventureModules[1]?.lessons?.some(l => l.id === activeStudyLesson.id);
      soundManager.updateUnit2Ambient(!!isUnit2Study, isUnit2Study ? 1 : 0);
      return;
    }

    if (view === 'home' && !isAdminActive && !showSignOutConfirm && !isInBattleRecap && !isPracticeActivityActive && !showWelcomeCinematic) {
      const ops = biomeChannel.getOpacities();
      const unit2Opacity = ops[1] !== undefined ? ops[1] : 0;
      soundManager.updateUnit2Ambient(true, unit2Opacity);
    } else {
      soundManager.updateUnit2Ambient(false, 0);
    }
  }, [view, activeLesson, activeStudyLesson, isAdminActive, showSignOutConfirm, isInBattleRecap, isPracticeActivityActive, adventureModules, showWelcomeCinematic]);
  const [isPlus, setIsPlus] = useState(() => {
    try {
      const saved = localStorage.getItem('CHIKOO_IS_PLUS');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const handleTogglePlus = () => {
    const nextVal = !isPlus;
    setIsPlus(nextVal);
    try {
      localStorage.setItem('CHIKOO_IS_PLUS', String(nextVal));
    } catch {}
  };

  // Leaderboard & Leagues State
  const [currentLeagueId, setCurrentLeagueId] = useState('bronze');
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const cached = localStorage.getItem('CHIKOO_CACHED_LEADERBOARD');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [resetsAt, setResetsAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem('CHIKOO_LEADERBOARD_RESETS_AT');
    } catch {
      return null;
    }
  });
  const [allProfiles, setAllProfiles] = useState<SupabaseUserProfile[]>([]);
  
  const userRank = useMemo(() => {
    const sorted = [...weeklyLeaderboard].sort((a, b) => b.xp - a.xp);
    const idx = sorted.findIndex(e => e.isCurrentUser);
    return idx !== -1 ? idx + 1 : 0;
  }, [weeklyLeaderboard]);
  
  // Customization State
  const [selectedAvatarId, setSelectedAvatarId] = useState('user');
  const [selectedThemeId, setSelectedThemeId] = useState('blue');
  const [totalStepsClaimed, setTotalStepsClaimed] = useState(0);

  // Dynamic User Personalizations States
  const [username, setUsername] = useState<string>('Shaurya Talks');
  const [spaceMotto, setSpaceMotto] = useState<string>('Ready to learn AI concepts across the galaxies! 🪐');
  const [spaceTitle, setSpaceTitle] = useState<string>('Solar Cadet');
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isEditingMotto, setIsEditingMotto] = useState(false);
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

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('CHIKOO_THEME_MODE');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)')?.matches || false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const updateTheme = () => {
      let isDark = false;
      if (themePreference === 'dark') {
        isDark = true;
      } else if (themePreference === 'light') {
        isDark = false;
      } else {
        isDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)')?.matches || false;
      }

      setIsDarkMode(isDark);
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
      }
    };

    updateTheme();

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemChange = () => {
        if (themePreference === 'system') {
          updateTheme();
        }
      };
      mediaQuery.addEventListener('change', handleSystemChange);
      return () => mediaQuery.removeEventListener('change', handleSystemChange);
    }
  }, [themePreference]);

  useEffect(() => {
    const handleThemeChange = (e: any) => {
      const pref = e.detail?.preference || (e.detail?.mode === 'dark' ? 'dark' : 'light');
      if (pref === 'light' || pref === 'dark' || pref === 'system') {
        setThemePreference(pref);
      }
    };
    window.addEventListener('chikoo:theme_change', handleThemeChange);
    return () => window.removeEventListener('chikoo:theme_change', handleThemeChange);
  }, []);

  // Apply theme classes/variables
  useEffect(() => {
    const theme = THEMES.find(t => t.id === selectedThemeId) || THEMES[0];
    document.documentElement.style.setProperty('--theme-primary', theme.primary);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondary);
    document.documentElement.style.setProperty('--theme-shadow', theme.shadow);
  }, [selectedThemeId]);

  // If navigating away from practice, reset battle recap so dock stays active
  useEffect(() => {
    if (view !== 'practice') {
      setIsInBattleRecap(false);
    }
  }, [view]);

  const currentAvatar = useMemo(() => 
    AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0]
  , [selectedAvatarId]);

  // Subscribe to real-time progress updates from progressService
  useEffect(() => {
    if (!sessionUser) return;
       const unsubscribe = progressService.subscribe((profile) => {
      setXp(profile.xp || 0);
      setWeeklyXp(profile.weekly_xp);
      setGems(profile.gems);
      setStreak(profile.streak);
      setAccuracy(profile.accuracy);

      // Energy: server calculates hourly regen (sync_energy). Show profile value first, then confirm from server.
      setEnergy(profile.energy ?? MAX_ENERGY);
      rpcSyncEnergy().then(res => {
        if (res.success) {
          setEnergy(res.energy);
          setLastEnergyRefill(res.lastEnergyRefillAt ?? Date.now());
        } else {
          setLastEnergyRefill(Date.now());
        }
      });
      const localStored = getStoredCompletedLessonIds(sessionUser);
      const combinedCompleted = [...new Set([
        ...localStored,
        ...(profile.completed_lessons || []),
      ])];
      saveStoredCompletedLessonsBatch(combinedCompleted, sessionUser);
      setCompletedLessons(combinedCompleted);
      setBookmarkedLessons(profile.bookmarked_lessons);
      setCompletedDailyChallenges(profile.completed_daily_challenges);
      setProfileId(profile.id ?? null);
      setSelectedAvatarId(profile.avatar_id);
      setSelectedThemeId(profile.theme_id);
      setBestAnswerStreak(profile.best_streak);
      setTotalChestsClaimed(profile.total_chests_claimed);
      setLastChestClaimedAt(profile.last_chest_claimed_at ?? null);
      setTotalStepsClaimed(profile.total_steps_claimed);
      setTrophies(profile.trophies ?? 0);
      setIsDbAdmin(!!profile.is_admin);
      setUsername(profile.username || 'Shaurya Talks');

      // Hydrate earned badges from claimed_rewards ('badge_b1'..) and local storage
      try {
        const cleanEmail = (sessionUser || '').toLowerCase().trim();
        const storedRaw = cleanEmail ? localStorage.getItem(`CHIKOO_EARNED_BADGES_${cleanEmail}`) : null;
        const storedBadges = storedRaw ? JSON.parse(storedRaw) : [];
        const rewardBadges = (profile.claimed_rewards || [])
          .filter((r: string) => typeof r === 'string' && r.startsWith('badge_'))
          .map((r: string) => r.slice(6));
        const mergedBadges = Array.from(new Set([
          ...(Array.isArray(storedBadges) ? storedBadges : []),
          ...rewardBadges,
        ])).filter((id): id is string => typeof id === 'string' && id.length > 0);
        if (mergedBadges.length > 0) {
          setEarnedBadges((prev) => Array.from(new Set([...(prev || []), ...mergedBadges])));
        }
      } catch {
        // Ignore storage errors
      }

      // Keep leaderboard entry in sync with confirmed profile weekly_xp
      setWeeklyLeaderboard(prev => {
        const next = prev.map(entry => 
          entry.isCurrentUser 
            ? { ...entry, xp: Number(profile.weekly_xp ?? 0), weekly_xp: Number(profile.weekly_xp ?? 0), name: profile.username || entry.name }
            : entry
        );
        next.sort((a, b) => b.xp - a.xp);
        const ranked = next.map((e, idx) => ({ ...e, rank: idx + 1 }));
        // Profile updates fire often; keep the same array (no re-render) when nothing visible changed.
        return leaderboardSignature(ranked) === leaderboardSignature(prev) ? prev : ranked;
      });
    });
    return unsubscribe;
  }, [sessionUser]);

  // Synchronize completed lessons from local storage immediately on mount/session switch
  useEffect(() => {
    if (sessionUser) {
      const stored = getStoredCompletedLessonIds(sessionUser);
      if (stored && stored.length > 0) {
        setCompletedLessons(prev => Array.from(new Set([...prev, ...stored])));
      }
    }
  }, [sessionUser]);

  // Listen to window event for lesson progress updates across components/tabs
  useEffect(() => {
    return onLessonProgressUpdated(({ email, completedLessons: updatedLessons }) => {
      if (!sessionUser || email === sessionUser.toLowerCase().trim() || email === 'guest') {
        setCompletedLessons(prev => Array.from(new Set([...prev, ...updatedLessons])));
      }
    });
  }, [sessionUser]);

  // Load profile from Supabase dynamically on login / load via ProgressService
  useEffect(() => {
    if (isRestoringSession) {
      // Hold bootstrap sequence until Supabase auth restoration has determined sessionUser state
      return;
    }

    if (!sessionUser) {
      console.log("[DATA_INIT] bootstrap: Guest mode (no session user). UI initialized.");
      setDataLoaded(true);
      setCurriculumLoaded(true);
      return;
    }

    let isMounted = true;
    const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
    const screenDim = typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown';
    console.log(`[DATA_INIT] bootstrap sequence started for ${sessionUser} | platform: ${isMobile ? 'mobile' : 'desktop'} (${screenDim})`);
    
    // Optimistically keep dataLoaded and isProfileReady true if we already have a loaded profile in progressService
    const existingProfile = progressService.getProfile();
    const hasCachedData = existingProfile && existingProfile.email === sessionUser;
    if (!hasCachedData) {
      setDataLoaded(false);
      setIsProfileReady(false);
    } else {
      setIsProfileReady(true);
    }

    // Failsafe timer: if cached data exists, proceed; otherwise surface Retry UI (never mark curriculumLoaded when empty)
    const fallbackTimer = setTimeout(() => {
      if (isMounted) {
        if (AI_CURRICULUM.length > 0) {
          setCurriculumLoaded(true);
        } else {
          setBootError('Loading is taking longer than expected. Please check your connection and try again.');
        }
        setDataLoaded(true);
      }
    }, 8000);

    const getCurriculumSignature = (mods: typeof AI_CURRICULUM) =>
      mods
        .flatMap(m => (m.lessons || []).map(l => `${l.id}:${l.title}:${l.order_index ?? l.orderIndex ?? 0}`))
        .join('|');

    async function loadData() {
      bootMark('boot:start');
      setBootError(null);
      setBootStep('server', 'active');

      // Cache-first: hydrate home synchronously before any await if cached light curriculum exists
      let cachedSignature: string | null = null;
      if (USE_LIGHT_CURRICULUM) {
        const cachedLight = getLightCurriculumCachedSync();
        if (cachedLight && cachedLight.modules.length > 0) {
          const { aiModules, pracModules } = buildCurriculumFromRaw(cachedLight.modules, cachedLight.lessons || []);
          if (aiModules.length > 0) {
            AI_CURRICULUM.splice(0, AI_CURRICULUM.length, ...aiModules);
            PRACTICE_CURRICULUM.splice(0, PRACTICE_CURRICULUM.length, ...pracModules);
            cachedSignature = getCurriculumSignature(AI_CURRICULUM);
            if (isMounted) {
              setCurriculumLoaded(true);
              setBootStep('curriculum', 'done');
              setCurriculumVersion(prev => prev + 1);
            }
          }
        }
      }

      const curriculumPromise = fetchProductionCurriculum({ light: USE_LIGHT_CURRICULUM });
      try {
        if (!authUserId) {
          console.log(`[DATA_INIT] No authUserId (preview/offline fallback). Loading local profile & curriculum.`);
          try {
            await curriculumPromise;
          } catch (_) {}
          if (isMounted) {
            setIsProfileReady(true);
            setDataLoaded(true);
            if (AI_CURRICULUM.length > 0) setCurriculumLoaded(true);
          }
          return;
        }

        // Step 1: Initialize profile from Supabase with verified session.user.id (authUserId)
        let profile: SupabaseUserProfile;
        try {
          profile = await progressService.initProfile(sessionUser!, !hasCachedData, authUserId);
        } catch (pErr) {
          console.warn("[App] initProfile error or missing auth user id:", pErr);
          try {
            await curriculumPromise;
          } catch (_) {}
          if (isMounted) {
            setIsProfileReady(true);
            setDataLoaded(true);
            if (AI_CURRICULUM.length > 0) setCurriculumLoaded(true);
          }
          return;
        }

        if (!profile || !profile.id || profile.id !== authUserId) {
          console.log(`[DATA_INIT] profileReady fallback reached: using local profile data`);
          try {
            await curriculumPromise;
          } catch (_) {}
          if (isMounted) {
            setIsProfileReady(true);
            setDataLoaded(true);
            if (AI_CURRICULUM.length > 0) setCurriculumLoaded(true);
          }
          return;
        }

        if (isMounted) {
          setIsProfileReady(true);
          console.log(`[DATA_INIT] profileReady reached: true | session.user.id (${authUserId}) -> profiles.id (${profile.id}) | match: true | gems: ${profile.gems} | completed: ${profile.completed_lessons?.length || 0}`);
        }
        bootMark('profile:done');
        setBootStep('server', 'done');

        // Step 2: Await parallel curriculum fetch started at boot:start
        try {
          await curriculumPromise;
          const nextSignature = getCurriculumSignature(AI_CURRICULUM);
          if (!cachedSignature || nextSignature !== cachedSignature) {
            setCurriculumVersion(prev => prev + 1);
          }
          if (AI_CURRICULUM.length > 0) {
            setCurriculumLoaded(true);
            setBootStep('curriculum', 'done');
          } else {
            setBootStep('curriculum', 'failed');
            setBootError('Unable to load curriculum. Please check your connection and try again.');
          }
          bootMark('curriculum:done');
        } catch (syncErr: any) {
          console.error("Critical: Curriculum database fetch failed:", syncErr);
          if (AI_CURRICULUM.length === 0) {
            setBootStep('curriculum', 'failed');
            setBootError('Unable to load curriculum. Please check your connection and try again.');
          }
          setLocalCurriculumError(syncErr);
        }

        // Non-critical preloads moved off critical path: fire-and-forget after home readiness
        void getRewardsAsync()
          .then(() => bootMark('rewards:done'))
          .catch((rErr) => console.warn("Rewards background preload failed:", rErr));

        void Promise.allSettled([
          getChallengePacksAsync(),
          getPuzzlePacksAsync()
        ])
          .then(() => bootMark('packs:done'))
          .catch((packErr) => console.warn("Challenge/Puzzle packs background preload failed:", packErr));

        if (isMounted) {
          // Check onboarding status for returning vs new users
          const cleanEmail = profile.email.toLowerCase().trim();
          const hasNickname = !!localStorage.getItem(`CHIKOO_USER_NICKNAME_${cleanEmail}`);
          const hasGrade = !!localStorage.getItem(`CHIKOO_USER_GRADE_${cleanEmail}`);
          const hasReason = !!localStorage.getItem(`CHIKOO_USER_REASON_${cleanEmail}`);
          const hasOnboardingData = !!localStorage.getItem(`CHIKOO_ONBOARDING_DATA_${cleanEmail}`);
          const isCompleted = localStorage.getItem(`chikoo_onboarding_completed_${cleanEmail}`) === 'true' || profile.onboarding_completed === true;
          const hasCompletedLessons = Array.isArray(profile.completed_lessons) && profile.completed_lessons.length > 0;
          const hasXp = typeof profile.xp === 'number' && profile.xp > 0;
          const hasStreak = typeof profile.streak === 'number' && profile.streak > 0;
          
          // For returning database users who already completed onboarding or have actual learning activity
          if (isCompleted || (hasNickname && hasGrade && hasReason) || hasOnboardingData || hasCompletedLessons || hasXp || hasStreak) {
            localStorage.setItem(`chikoo_onboarding_completed_${cleanEmail}`, 'true');
            if (!hasNickname && profile.username) {
              localStorage.setItem(`CHIKOO_USER_NICKNAME_${cleanEmail}`, profile.username);
            }
          }

          const storedMotto = localStorage.getItem(`CHIKOO_USER_MOTTO_${profile.email.toLowerCase()}`);
          if (storedMotto) setSpaceMotto(storedMotto);
          const storedTitle = localStorage.getItem(`CHIKOO_USER_TITLE_${profile.email.toLowerCase()}`);
          if (storedTitle) setSpaceTitle(storedTitle);

          // Daily Streak Animation on load: only when the streak went up since we last celebrated it
          // and it hasn't been shown today (e.g. a lesson finished on another device). The normal
          // trigger is the first completed lesson of the day (see handleLessonComplete).
          if (profile.streak && profile.streak > 0) {
            const todayStr = new Date().toLocaleDateString('en-CA');
            const storageKey = `CHIKOO_STREAK_ANIMATION_RECORD_${cleanEmail}`;
            try {
              const raw = localStorage.getItem(storageKey);
              const record = raw ? JSON.parse(raw) : null;
              if (!record) {
                // First visit on this device: remember the current streak without celebrating it
                localStorage.setItem(storageKey, JSON.stringify({ date: '', streak: profile.streak }));
              } else if (record.date !== todayStr && typeof record.streak === 'number' && record.streak < profile.streak) {
                setTimeout(() => {
                  setShowDailyStreakAnimation(true);
                }, 1600);
              }
            } catch (e) {
              // ignore storage errors
            }
          }

          // One-time post-signup welcome video check
          const isNewSignup = localStorage.getItem(`chikoo_new_signup_${cleanEmail}`) === 'true';
          const hasSeenVideoInStorage = localStorage.getItem(`chikoo_welcome_video_seen_${cleanEmail}`) === 'true';
          const hasSeenVideoInProfile = profile.welcome_video_seen === true;

          if (!hasSeenVideoInProfile && !hasSeenVideoInStorage && isNewSignup) {
            setShowWelcomeCinematic(true);
          } else if (hasSeenVideoInProfile) {
            localStorage.setItem(`chikoo_welcome_video_seen_${cleanEmail}`, 'true');
            localStorage.removeItem(`chikoo_new_signup_${cleanEmail}`);
          }

          // Hydrate weekly leaderboard for the user via getWeeklyLeaderboard
          try {
            const leaderboardRes = await getWeeklyLeaderboard(100);
            if (leaderboardRes && Array.isArray(leaderboardRes.entries)) {
              if (leaderboardRes.resetsAt) {
                setResetsAt(leaderboardRes.resetsAt);
                try {
                  localStorage.setItem('CHIKOO_LEADERBOARD_RESETS_AT', leaderboardRes.resetsAt);
                } catch {}
              }

              const userWeeklyXp = Number(profile.weekly_xp ?? 0);
              let foundMe = false;
              let mapped: LeaderboardEntry[] = leaderboardRes.entries.map((entry) => {
                const isMe = Boolean(
                  entry.isCurrentUser ||
                  (profile.id && entry.id === profile.id) ||
                  (cleanEmail && entry.id === cleanEmail)
                );
                if (isMe) {
                  foundMe = true;
                  return {
                    ...entry,
                    isCurrentUser: true,
                    name: usernameRef.current || profile.username || entry.name,
                    xp: userWeeklyXp,
                    weekly_xp: userWeeklyXp,
                  };
                }
                return {
                  ...entry,
                  xp: Number(entry.xp ?? entry.weekly_xp ?? 0),
                  weekly_xp: Number(entry.weekly_xp ?? entry.xp ?? 0)
                };
              });

              if (!foundMe && sessionUser) {
                mapped.push({
                  id: profile.id || cleanEmail,
                  name: profile.username || usernameRef.current || cleanEmail.split('@')[0],
                  xp: userWeeklyXp,
                  weekly_xp: userWeeklyXp,
                  rank: mapped.length + 1,
                  isCurrentUser: true,
                  joinedDate: Date.now()
                });
              }

              mapped.sort((a, b) => b.xp - a.xp);
              mapped = mapped.map((e, idx) => ({ ...e, rank: idx + 1 }));
              setWeeklyLeaderboard(mapped);
              try {
                localStorage.setItem('CHIKOO_CACHED_LEADERBOARD', JSON.stringify(mapped));
              } catch {}
            }
          } catch (leadErr) {
            console.warn("Leaderboard preload in loadData error:", leadErr);
          }

          console.log(`[DATA_INIT] bootstrap sequence completed successfully for ${sessionUser}. UI hydrated.`);
        }
      } catch (err: any) {
        console.error("[DATA_INIT] error: Supabase profile load failed:", err);
        if (err?.message === 'USER_DELETED_OR_NOT_AUTHENTICATED' || err?.message?.includes('unauthenticated')) {
          console.warn("[App] Active user was deleted or not authenticated in Supabase Auth. Logging out.");
          logout();
          return;
        }
        try {
          await curriculumPromise;
        } catch (syncErr: any) {
          console.error("Critical: Curriculum database fetch failed in fallback:", syncErr);
          setLocalCurriculumError(syncErr);
        }
      } finally {
        clearTimeout(fallbackTimer);
        if (isMounted) {
          if (AI_CURRICULUM.length > 0) {
            setCurriculumLoaded(true);
          }
          setDataLoaded(true);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
    };
  }, [sessionUser, isRestoringSession, authUserId, retryBootNonce]);

  // Ensure admin panel always has full lesson challenges loaded
  useEffect(() => {
    if (!isAdminActive) return;
    fetchProductionCurriculum()
      .then(() => {
        setCurriculumVersion(v => v + 1);
        // AdminPanel copies AI_CURRICULUM on mount (often still the light, screen-less copy)
        // and only refreshes on this event, so tell it the full curriculum has arrived.
        window.dispatchEvent(new Event('curriculumChanged'));
      })
      .catch(err => console.warn('[App] Admin full curriculum load failed:', err));
  }, [isAdminActive]);

  // Real-time Student Intelligence & Analytics tracking effects
  useEffect(() => {
    if (sessionUser) {
      startSession(sessionUser);
      return () => {
        endSession(sessionUser);
      };
    }
  }, [sessionUser]);

  // User Profile metadata synchronization to backend analytics (debounced after initial mount)
  useEffect(() => {
    if (!sessionUser) return;
    const timer = setTimeout(() => {
      syncUserProfileToServer({
        email: sessionUser,
        username: username,
        isPlus: true, // Mark active dashboard testers as Premium
        learningStyle: localStorage.getItem(`CHIKOO_PREFERENCE_LEARNING_STYLE_${sessionUser.toLowerCase()}`) || 'Visual',
        country: 'United States',
        school: 'Pinecrest Academy',
        className: 'Grade 8'
      });
    }, 3000);
    return () => clearTimeout(timer);
  }, [sessionUser, username]);

  // Periodic active user heartbeat interval to server (starts smoothly after initial render)
  useEffect(() => {
    if (!sessionUser) return;

    const initialTimer = setTimeout(() => {
      sendHeartbeat(sessionUser, window.location.pathname, `Viewing ${view || 'Dashboard'}`, 'Web / Desktop', 'Chrome');
    }, 4000);

    const interval = setInterval(() => {
      sendHeartbeat(sessionUser, window.location.pathname, `Viewing ${view || 'Dashboard'}`, 'Web / Desktop', 'Chrome');
    }, 35000); // 35 seconds heartbeat interval

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [sessionUser, view]);

  useEffect(() => {
    if (view && sessionUser) {
      const screenLabel = view.charAt(0).toUpperCase() + view.slice(1) + ' Opened';
      trackEvent(screenLabel, {
        screen_visit_count: 1,
        most_visited_screen: view,
      }, sessionUser);
    }
  }, [view, sessionUser]);

  useEffect(() => {
    if (activeLesson && sessionUser) {
      trackEvent('Lesson Started', {
        lesson_name: activeLesson.title,
        lesson_id: activeLesson.id,
      }, sessionUser);
    }
  }, [activeLesson, sessionUser]);

  const gemsRef = useRef(gems);
  const streakRef = useRef(streak);
  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);
  const usernameRef = useRef(username);
  const weeklyXpRef = useRef(weeklyXp);
  useEffect(() => {
    gemsRef.current = gems;
  }, [gems]);
  useEffect(() => {
    usernameRef.current = username;
  }, [username]);
  useEffect(() => {
    weeklyXpRef.current = weeklyXp;
  }, [weeklyXp]);

  // Realtime subscription and initial load for leaderboard data via getWeeklyLeaderboard
  useEffect(() => {
    let isMounted = true;

    async function loadRealtimeLeaderboard(forceRefresh: boolean = false) {
      try {
        if (forceRefresh) {
          invalidateWeeklyLeaderboardCache();
        }
        const leaderboardRes = await getWeeklyLeaderboard(100);
        const currentProfile = progressService.getProfile();
        const currentWeeklyXp = Number(currentProfile?.weekly_xp ?? weeklyXpRef.current ?? 0);
        const currentEmail = sessionUser ? sessionUser.toLowerCase().trim() : '';

        if (isMounted && leaderboardRes && Array.isArray(leaderboardRes.entries)) {
          if (leaderboardRes.resetsAt) {
            setResetsAt(leaderboardRes.resetsAt);
            try {
              localStorage.setItem('CHIKOO_LEADERBOARD_RESETS_AT', leaderboardRes.resetsAt);
            } catch {}
          }

          let foundMe = false;
          // Drop repeated ids (they caused duplicate React keys in leaderboard lists).
          const seenIds = new Set<string>();
          const uniqueEntries = leaderboardRes.entries.filter((entry) => {
            const id = String(entry.id ?? '');
            if (!id) return true;
            if (seenIds.has(id)) return false;
            seenIds.add(id);
            return true;
          });
          let mapped: LeaderboardEntry[] = uniqueEntries.map((entry) => {
            const isMe = Boolean(
              entry.isCurrentUser ||
              (currentProfile?.id && entry.id === currentProfile.id) ||
              (currentEmail && entry.id === currentEmail)
            );
            if (isMe) {
              foundMe = true;
              return {
                ...entry,
                name: usernameRef.current || currentProfile?.username || entry.name,
                xp: currentWeeklyXp,
                weekly_xp: currentWeeklyXp,
                avatar: currentProfile?.avatar_id || entry.avatar || selectedAvatarId,
                photoUrl: myLeaderboardPhoto(currentProfile?.avatar_url) || entry.photoUrl,
                isDemo: false,
                isCurrentUser: true,
              };
            }
            return {
              ...entry,
              xp: Number(entry.xp ?? entry.weekly_xp ?? 0),
              weekly_xp: Number(entry.weekly_xp ?? entry.xp ?? 0)
            };
          });

          // Ensure authenticated user is included in the leaderboard with their confirmed weekly XP
          if (sessionUser && !foundMe) {
            mapped.push({
              id: currentProfile?.id || sessionUser,
              name: currentProfile?.username || usernameRef.current || sessionUser.split('@')[0],
              xp: currentWeeklyXp,
              weekly_xp: currentWeeklyXp,
              avatar: currentProfile?.avatar_id || selectedAvatarId,
              photoUrl: myLeaderboardPhoto(currentProfile?.avatar_url),
              rank: mapped.length + 1,
              isCurrentUser: true,
              joinedDate: Date.now()
            });
          }

          // Sort by weekly XP descending and re-assign clean ranks
          mapped.sort((a, b) => b.xp - a.xp);
          mapped = mapped.map((m, idx) => ({ ...m, rank: idx + 1 }));

          // Only update state (and re-render the app) when the visible board actually changed.
          const sig = leaderboardSignature(mapped);
          setWeeklyLeaderboard(prev => (leaderboardSignature(prev) === sig ? prev : mapped));
          try {
            localStorage.setItem('CHIKOO_CACHED_LEADERBOARD', JSON.stringify(mapped));
          } catch {}
        }
      } catch (err) {
        console.error("Error loading weekly database leaderboard:", err);
      }
    }

    loadRealtimeLeaderboard();

    // Re-fetch confirmed leaderboard immediately on window focus, reward grant, profile update, or XP earning events
    const handleRefresh = () => {
      loadRealtimeLeaderboard(true);
    };
    window.addEventListener('focus', handleRefresh);
    window.addEventListener('chikooRewardGranted', handleRefresh);
    window.addEventListener('chikooProfileUpdated', handleRefresh);
    window.addEventListener('chikooXpEarned', handleRefresh);

    // Schedule check for weekly reset
    let resetTimer: any = null;
    const scheduleReset = () => {
      try {
        const nextResetMs = getNextMondayIST().getTime();
        const delay = Math.max(1000, nextResetMs - Date.now() + 1000);
        if (delay < 0x7fffffff) {
          resetTimer = setTimeout(() => {
            invalidateWeeklyLeaderboardCache();
            loadRealtimeLeaderboard(true);
            scheduleReset();
          }, delay);
        }
      } catch (err) {
        console.warn('Failed to schedule leaderboard reset timer:', err);
      }
    };
    scheduleReset();

    // Setup real-time postgres changes subscription on the public.profiles table
    let channel: any = null;
    let realtimeRefreshTimer: ReturnType<typeof setTimeout> | null = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel('profiles-realtime-leaderboard')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
          // Any student's profile change fires this: coalesce bursts into one refetch.
          if (realtimeRefreshTimer) clearTimeout(realtimeRefreshTimer);
          realtimeRefreshTimer = setTimeout(() => {
            realtimeRefreshTimer = null;
            if (isMounted) loadRealtimeLeaderboard(true);
          }, 1500);
        })
        .subscribe();
    }

    // fallback interval to guarantee updates
    const fallbackInterval = setInterval(() => {
      loadRealtimeLeaderboard();
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(fallbackInterval);
      if (resetTimer) clearTimeout(resetTimer);
      if (realtimeRefreshTimer) clearTimeout(realtimeRefreshTimer);
      window.removeEventListener('focus', handleRefresh);
      window.removeEventListener('chikooRewardGranted', handleRefresh);
      window.removeEventListener('chikooProfileUpdated', handleRefresh);
      window.removeEventListener('chikooXpEarned', handleRefresh);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [sessionUser]);

  // Setup real-time postgres changes subscription on user_challenge_progress table
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !sessionUser) return;

    console.log("📡 Subscribing to user_challenge_progress real-time updates");
    const challengeChannel = supabase
      .channel('public:user_challenge_progress_feed')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen for inserts or updates (like a user changing status from started to completed)
          schema: 'public',
          table: 'user_challenge_progress'
        },
        (payload) => {
          const record = payload.new as any;
          
          if (record && record.status === 'completed') {
            console.log("🎉 Challenge Completed Event Intercepted!", record?.challenge_id);
            
            const isMyProgress = profileId && record.user_id === profileId;
            const challengeId = record.challenge_id || '';

            if (isMyProgress) {
              // 1. Dispatch global state change to refresh current UI components
              setCompletedDailyChallenges(prev => {
                if (prev.includes(challengeId)) return prev;
                return [...prev, challengeId];
              });
              
              // 2. NO celebration here. The client that completed the challenge already shows its own
              // popup (handleDailyChallengeComplete etc). This realtime echo fires on every INSERT/UPDATE
              // of a completed row (including app-open syncs) and used to show a duplicate popup with a
              // made-up "+50 Cookies" fallback.
            } else {
              // Social notification for other users completing challenges
              const cleanChalName = challengeId.replace('challenge_', '').replace(/_/g, ' ').toUpperCase();
              addSocialActivity(
                `A fellow Cadet completed: ${cleanChalName}! 🚀`,
                'challenge',
                'SpaceCadet'
              );
            }
          }
        }
      )
      .subscribe((status) => {
        console.log(`📡 Realtime challenge channel status: ${status}`);
      });

    return () => {
      supabase.removeChannel(challengeChannel);
    };
  }, [sessionUser, profileId, addSocialActivity]);

  // Synchronize completed daily challenges / dynamic nodes into completedLessons state
  useEffect(() => {
    if (completedDailyChallenges && completedDailyChallenges.length > 0) {
      const challengeIds = completedDailyChallenges.filter(id => 
        id.startsWith('challenge_') || 
        id.startsWith('treasure_') || 
        id.startsWith('guardian_') ||
        id.startsWith('practice_')
      );
      if (challengeIds.length > 0) {
        setCompletedLessons(prev => {
          const missing = challengeIds.filter(id => !prev.includes(id));
          if (missing.length > 0) {
            return [...prev, ...missing];
          }
          return prev;
        });
      }
    }
  }, [completedDailyChallenges]);

  // World 2 Auto-unlock listener based on World 1 Daily Challenges completion
  useEffect(() => {
    if (!adventureModules || adventureModules.length === 0) return;
    
    // Identify World 1 module IDs
    const world1Modules = adventureModules.filter(m => !m.world_id || m.world_id === 'world_1' || m.world_id === WORLD_1_UUID);
    const world1ModuleIds = world1Modules.map(m => m.id);
    
    // Get required challenges
    const requiredChallenges = getRequiredWorld1DailyChallenges(DAILY_CHALLENGES, world1ModuleIds);
    if (requiredChallenges.length === 0) return;
    
    const allCompleted = requiredChallenges.every(dc => completedDailyChallenges.includes(dc.id));
    if (allCompleted) {
      const world2Record = userWorldProgress.find(p => p.world_id === WORLD_2_UUID || p.world_id === 'world_2');
      if (!world2Record || !world2Record.unlocked) {
        if (isUnlockingWorld2Ref.current) return;
        isUnlockingWorld2Ref.current = true;
        console.log("🔓 All World 1 Daily Challenges are completed! Automatically unlocking World 2...");
        saveUserWorldProgress(authUserId || profileId || 'default_user', WORLD_2_UUID, true).then(newRecord => {
          setUserWorldProgress(prev => {
            const filtered = prev.filter(p => p.world_id !== WORLD_2_UUID && p.world_id !== 'world_2');
            return [...filtered, newRecord];
          });
          
          triggerCelebration('challenge_complete', {
            title: '🪐 World 2 Unlocked!',
            description: 'Incredible job! You have successfully completed all World 1 Daily Challenges and unlocked World 2 (Intermediate Level)!',
            rewardText: 'New Units, Intermediate Decision Trees & Advanced ML are now available!'
          });
          try {
            soundManager.play('cheer');
          } catch (_) {}
        }).catch(err => {
          console.error("Failed to auto unlock world 2:", err);
        }).finally(() => {
          isUnlockingWorld2Ref.current = false;
        });
      }
    }
  }, [completedDailyChallenges, adventureModules, userWorldProgress, sessionUser, triggerCelebration]);

  // Profile save sync helper via ProgressService
  const saveProfileUpdates = useCallback(async (updates: Partial<SupabaseUserProfile>) => {
    if (!sessionUser) return;
    // Strip privileged fields to prevent silent trigger reverts on the backend
    const { xp: _xp, weekly_xp: _wxp, gems: _gems, trophies: _trophies, ...safeUpdates } = updates;

    // Optimistically apply local state updates immediately so UI never waits for backend
    if (safeUpdates.streak !== undefined) setStreak(safeUpdates.streak);
    if (safeUpdates.energy !== undefined) setEnergy(safeUpdates.energy);
    if (safeUpdates.accuracy !== undefined) setAccuracy(safeUpdates.accuracy);
    if (safeUpdates.completed_lessons !== undefined && Array.isArray(safeUpdates.completed_lessons)) {
      setCompletedLessons(safeUpdates.completed_lessons);
      saveStoredCompletedLessonsBatch(safeUpdates.completed_lessons, sessionUser);
    }

    try {
      const confirmed = await progressService.updateProfileData(safeUpdates);
      if (confirmed) {
        if (safeUpdates.streak !== undefined) setStreak(confirmed.streak);
        if (safeUpdates.energy !== undefined) setEnergy(confirmed.energy);
        if (safeUpdates.accuracy !== undefined) setAccuracy(confirmed.accuracy);
        if (confirmed.completed_lessons && Array.isArray(confirmed.completed_lessons)) {
          setCompletedLessons(confirmed.completed_lessons);
          saveStoredCompletedLessonsBatch(confirmed.completed_lessons, sessionUser);
        }
      }
    } catch (e) {
      console.warn("Failed syncing profile via ProgressService:", e);
    }
  }, [sessionUser]);

  const handleProfileUpdatedOutside = (email: string, updates: Partial<SupabaseUserProfile>) => {
    if (!sessionUser || email.toLowerCase() !== sessionUser.toLowerCase()) return;
    
    if (updates.gems !== undefined) setGems(updates.gems);
    if (updates.xp !== undefined) setXp(updates.xp);
    if (updates.streak !== undefined) setStreak(updates.streak);
    if (updates.trophies !== undefined) setTrophies(updates.trophies);
    if (updates.energy !== undefined) setEnergy(updates.energy);
    if (updates.accuracy !== undefined) setAccuracy(updates.accuracy);
    if (updates.is_admin !== undefined) setIsDbAdmin(!!updates.is_admin);
    if (updates.completed_lessons !== undefined && Array.isArray(updates.completed_lessons)) {
      setCompletedLessons(prev => Array.from(new Set([...prev, ...updates.completed_lessons!])));
      saveStoredCompletedLessonsBatch(updates.completed_lessons, email);
    }
    
    if (updates.weekly_xp !== undefined || updates.username !== undefined) {
      setWeeklyLeaderboard(prev => {
        const next = prev.map(entry => 
          entry.isCurrentUser 
            ? { 
                ...entry, 
                xp: updates.weekly_xp !== undefined ? updates.weekly_xp : entry.xp, 
                weekly_xp: updates.weekly_xp !== undefined ? updates.weekly_xp : entry.weekly_xp,
                name: updates.username !== undefined ? updates.username : entry.name 
              }
            : entry
        );
        next.sort((a, b) => b.xp - a.xp);
        const ranked = next.map((e, idx) => ({ ...e, rank: idx + 1 }));
        return leaderboardSignature(ranked) === leaderboardSignature(prev) ? prev : ranked;
      });
    }
  };


  // Celebrations armed flag: observers below must NOT fire while the app is still hydrating
  // (cached profile -> fresh profile, cached leaderboard -> fresh leaderboard). Otherwise every
  // app open looks like a "Level Up" / "Rank Promotion".
  const celebrationsArmedRef = useRef(false);
  useEffect(() => {
    celebrationsArmedRef.current = false;
    if (!dataLoaded || !isProfileReady) return;
    const t = setTimeout(() => { celebrationsArmedRef.current = true; }, 4000);
    return () => clearTimeout(t);
  }, [dataLoaded, isProfileReady, sessionUser]);

  // Observer: Level up tracker
  const lastLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!dataLoaded) return;
    const currentLvl = Math.max(1, Math.floor((xp) / 1000));
    if (lastLevel.current !== null && currentLvl > lastLevel.current && celebrationsArmedRef.current) {
      triggerCelebration('level_up', {
        title: `🚀 Level Up!`,
        description: `Stellar work Cadet! You've successfully achieved Level ${currentLvl}!`,
        rewardText: `Unlocked New Sector Challenges (Level ${currentLvl})`
      });
    }
    lastLevel.current = currentLvl;
  }, [xp, dataLoaded, triggerCelebration]);

  // Observer: when weeklyXp changes (XP earning event), keep current user on leaderboard in sync
  useEffect(() => {
    if (!dataLoaded) return;
    setWeeklyLeaderboard(prev => {
      let updated = false;
      const next = prev.map(entry => {
        if (entry.isCurrentUser) {
          updated = true;
          return { ...entry, xp: weeklyXp, weekly_xp: weeklyXp, name: usernameRef.current || entry.name };
        }
        return entry;
      });
      if (!updated) return prev;
      next.sort((a, b) => b.xp - a.xp);
      const ranked = next.map((e, idx) => ({ ...e, rank: idx + 1 }));
      return leaderboardSignature(ranked) === leaderboardSignature(prev) ? prev : ranked;
    });
  }, [weeklyXp, dataLoaded]);

  // Observer: Leaderboard Rank tracker
  const lastRank = useRef<number | null>(null);
  useEffect(() => {
    if (!dataLoaded) return;
    if (lastRank.current !== null && userRank > 0 && lastRank.current > 0 && userRank < lastRank.current && celebrationsArmedRef.current) {
      const placesGained = lastRank.current - userRank;
      triggerCelebration('new_rank', {
        title: `🥇 Rank Promotion!`,
        description: `You've jumped ${placesGained} place${placesGained > 1 ? 's' : ''} on the leaderboard!`,
        rewardText: `Current Rank: #${userRank} in Elite Division`
      });
    }
    if (userRank > 0) lastRank.current = userRank;
  }, [userRank, dataLoaded, triggerCelebration]);

  // Observer: Auto-sync objective achievements (b1..b6, b8) so badges never stay locked at 100%
  const grantedBadgesSessionRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!dataLoaded || !sessionUser) return;
    const uniqueCount = new Set(
      (completedLessons || [])
        .map((id) => String(id).replace(/^practice_/, ''))
        .filter((id) => (
          id.length > 0 &&
          !id.startsWith('treasure_') &&
          !id.startsWith('chest_') &&
          !id.startsWith('challenge_') &&
          !id.startsWith('guardian_') &&
          !id.startsWith('daily_')
        ))
    ).size;
    const maxStreak = Math.max(streak || 0, bestAnswerStreak || 0);
    const objectiveChecks: Array<[string, boolean]> = [
      ['b1', uniqueCount >= 3],
      ['b2', maxStreak >= 5],
      ['b3', uniqueCount >= 10],
      ['b4', uniqueCount >= 5 && (accuracy ?? 0) >= 0.8],
      ['b5', Math.max(xp || 0, uniqueCount * 100) >= 1000],
      ['b6', (totalChestsClaimed || 0) >= 3],
      ['b8', (bookmarkedLessons || []).length >= 5],
    ];

    const missing = objectiveChecks
      .filter(([id, met]) => met && !(earnedBadges || []).includes(id))
      .map(([id]) => id);

    if (missing.length === 0) return;

    const nextBadges = Array.from(new Set([...(earnedBadges || []), ...missing]));
    setEarnedBadges(nextBadges);
    try {
      const cleanEmail = sessionUser.toLowerCase().trim();
      localStorage.setItem(`CHIKOO_EARNED_BADGES_${cleanEmail}`, JSON.stringify(nextBadges));
    } catch {
      // Ignore storage errors
    }

    missing.forEach(async (badgeId) => {
      if (grantedBadgesSessionRef.current.has(badgeId) || rewardService.isClaimed(`badge_${badgeId}`)) return;
      grantedBadgesSessionRef.current.add(badgeId);
      const claimRes = await rewardService.grantReward({
        claimId: `badge_${badgeId}`,
        amount: 100,
        xpReward: 100,
        rewardType: 'badge',
        metadata: { badgeId },
      });
      if (claimRes.granted) {
        if (claimRes.newBalance !== undefined) setGems(claimRes.newBalance);
        flyCookiesToHud(100);
        if (typeof (claimRes as any).xp === 'number') setXp((claimRes as any).xp);
        if (typeof (claimRes as any).weekly_xp === 'number') setWeeklyXp((claimRes as any).weekly_xp);
      }
    });
  }, [dataLoaded, sessionUser, completedLessons, streak, bestAnswerStreak, accuracy, xp, totalChestsClaimed, bookmarkedLessons, earnedBadges]);

  // Energy Regeneration Logic
  useEffect(() => {
    if (energy >= MAX_ENERGY) {
      return;
    }
    const checkEnergy = () => {
      const timePassed = Date.now() - lastEnergyRefill;
      if (timePassed < REGEN_TIME_PER_UNIT || energySyncingRef.current) return;
      // If the server answers with an unchanged refill time, don't hit the RPC again every 2.5s.
      if (Date.now() - lastEnergySyncAttemptRef.current < ENERGY_SYNC_MIN_GAP_MS) return;
      lastEnergySyncAttemptRef.current = Date.now();
      energySyncingRef.current = true;
      rpcSyncEnergy().then(res => {
        if (res.success) {
          if (res.energy > energyRef.current) {
            setIsRegeneratingEnergy(true);
            setTimeout(() => setIsRegeneratingEnergy(false), 2000);
          }
          setEnergy(res.energy);
          setLastEnergyRefill(res.lastEnergyRefillAt ?? Date.now());
        } else {
          // Server unreachable: retry after a full interval instead of every 2.5s
          setLastEnergyRefill(Date.now());
        }
      }).finally(() => { energySyncingRef.current = false; });
    };

    const timer = setInterval(checkEnergy, 2500);
    return () => clearInterval(timer);
  }, [energy, lastEnergyRefill]);

  const userPerformance: UserPerformance = useMemo(() => ({
    accuracy,
    averageTimePerChallenge: 15,
    streak,
    completedLessonIds: completedLessons
  }), [accuracy, streak, completedLessons]);

  const bookmarkedLessonsData = useMemo(() => {
    const list: Lesson[] = [];
    const allModules = [...AI_CURRICULUM, ...PRACTICE_CURRICULUM];
    for (const m of allModules) {
      if (!m.lessons) continue;
      for (const l of m.lessons) {
        if (bookmarkedLessons.includes(l.id)) {
          list.push(l);
        }
      }
    }
    return list;
  }, [bookmarkedLessons]);

  const nextEnergyIn = energy < MAX_ENERGY 
    ? Math.max(0, REGEN_TIME_PER_UNIT - (Date.now() - lastEnergyRefill))
    : null;

  const handleToggleBookmark = useCallback((lessonId: string) => {
    const nextBookmarks = bookmarkedLessons.includes(lessonId)
      ? bookmarkedLessons.filter(id => id !== lessonId)
      : [...bookmarkedLessons, lessonId];
    setBookmarkedLessons(nextBookmarks);
    saveProfileUpdates({ bookmarked_lessons: nextBookmarks });
    soundManager.play('click');
  }, [bookmarkedLessons, saveProfileUpdates]);

  const handleAdminClick = useCallback(() => {
    setIsAdminActive(true);
  }, []);

  const handleGemsChange = useCallback((v: number) => {
    const gained = typeof v === 'number' ? v - gemsRef.current : 0;
    setGems(v);
    if (gained > 0) flyCookiesToHud(gained);
  }, [flyCookiesToHud]);

  const handleXpChange = useCallback((v: number) => {
    setXp(v);
  }, []);

  const handleBackToHome = useCallback(() => {
    setView('home');
  }, []);

  const handleClaimGems = useCallback((amount: number, newBalance?: number) => {
    const nextGems = typeof newBalance === 'number' ? newBalance : gems + amount;
    setGems(nextGems);
    progressService.updateProfileLocally({
      gems: nextGems
    });
    // Fly from the button that was tapped (quest "Claim" button etc.) when we can tell
    const active = typeof document !== 'undefined' ? document.activeElement as HTMLElement | null : null;
    const origin = active && active !== document.body && active.tagName === 'BUTTON' ? active : null;
    flyCookiesToHud(amount > 0 ? amount : nextGems - gemsRef.current, origin);
  }, [gems, flyCookiesToHud]);

  const handleClaimDailyChest = useCallback(async () => {
    try {
      const todayDate = getISTDateString();
      const res = await rewardService.claimDailyChest(50);
      if (res.granted) {
        setGems(res.newBalance);
        flyCookiesToHud(50);
        setLastChestClaimedAt(new Date().toISOString());
        soundManager.play('complete');
        triggerCelebration('reward_box_opened', {
          title: 'Daily Mystery Chest!',
          description: "You unlocked today's sweet cookie stash!",
          rewardText: `+50 Cookies 🍪 • +5 Energy`,
          claimId: `daily_chest_${todayDate}`
        });
      }
      return res;
    } catch (err) {
      console.error("Error claiming treasure chest:", err);
    }
  }, [triggerCelebration, flyCookiesToHud]);

  const handleStartAssessment = useCallback((lesson: any) => {
    openLessonWithPreload(lesson);
  }, [openLessonWithPreload]);

  const handleStudyLesson = useCallback((lesson: any) => {
    let lessonObject: Lesson | null = null;
    for (const module of [...AI_CURRICULUM, ...PRACTICE_CURRICULUM]) {
      const found = module.lessons.find(l => l.id === lesson.id);
      if (found) {
        lessonObject = { ...found };
        break;
      }
    }
    if (!lessonObject && (window as any).customLessonsArray) {
      const found = (window as any).customLessonsArray.find((l: any) => l.id === lesson.id);
      if (found) {
        lessonObject = { ...found };
      }
    }
    if (!lessonObject) {
      lessonObject = {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description || '',
        difficulty: lesson.difficulty || "Easy",
        xpReward: lesson.xpReward || 30,
        isChallenge: lesson.isChallenge,
        challenges: lesson.challenges || []
      };
    } else if (lesson.isChallenge) {
      lessonObject.isChallenge = true;
    }
    openLessonWithPreload(lessonObject);
  }, [openLessonWithPreload]);

  const handleChallengeComplete = useCallback((packId: string, xpEarned: number) => {
    if (!packId) return;
    const practiceId = `practice_${packId}`;
    setCompletedLessons(prev => {
      if (prev.includes(practiceId) && prev.includes(packId)) return prev;
      const updated = [...new Set([...prev, practiceId, packId])];
      saveStoredCompletedLessonsBatch(updated, sessionUser);
      saveProfileUpdates({ completed_lessons: updated });
      return updated;
    });
    if (xpEarned > 0) {
      rewardService.grantReward({
        claimId: practiceId,
        amount: 0,
        xpReward: xpEarned,
        rewardType: 'practice',
        metadata: { packId }
      }).then(res => {
        if (res.granted) {
          if (typeof (res as any).xp === 'number') {
            setXp((res as any).xp);
          } else {
            setXp(prev => prev + xpEarned);
          }
          const practiceWeeklyXpGain = typeof (res as any).weekly_xp === 'number'
            ? Number((res as any).weekly_xp) - weeklyXpRef.current
            : xpEarned;
          if (typeof (res as any).weekly_xp === 'number') {
            setWeeklyXp((res as any).weekly_xp);
          } else {
            setWeeklyXp(prev => prev + xpEarned);
          }
          if (res.newBalance !== undefined && res.amount > 0) {
            setGems(res.newBalance);
            flyCookiesToHud(res.amount);
          }
          flyXpToHud(practiceWeeklyXpGain);
        }
      }).catch(err => {
        console.warn('[handleChallengeComplete] Error awarding practice XP:', err);
      });
    }
  }, [saveProfileUpdates, sessionUser, flyCookiesToHud, flyXpToHud]);

  const handleAdventureComplete = useCallback((type: 'challenge' | 'treasure' | 'guardian', passed: boolean, xpEarned: number, gemsEarned: number, packId?: string) => {
    if (adventureLauncher) {
      const nodeId = adventureLauncher.nodeId;
      const alreadyCompleted = completedLessons.includes(nodeId);
      const actualGemsEarned = alreadyCompleted ? 0 : gemsEarned;
      const actualXpEarned = alreadyCompleted ? 0 : xpEarned;
      
      let uniqueCompleted = completedLessons;
      
      if (passed && !alreadyCompleted) {
        // Generate list of lessons to mark complete
        const newCompleted = [...new Set([...completedLessons, nodeId])];
        
        // Mark associated Practice lesson complete if a Challenge was finished!
        if (type === 'challenge') {
          const modNumStr = adventureLauncher.moduleId.replace(/^\D+/g, '');
          const packIdx = modNumStr ? parseInt(modNumStr, 10) - 1 : 0;
          const practiceId = `practice_chal_pack_${(packIdx % 3) + 1}`;
          newCompleted.push(practiceId);
          if (packId) {
            newCompleted.push(`practice_${packId}`);
            newCompleted.push(packId);
          }
        } else if (type === 'treasure') {
          const modNumStr = adventureLauncher.moduleId.replace(/^\D+/g, '');
          const packIdx = modNumStr ? parseInt(modNumStr, 10) - 1 : 0;
          const practiceId = `practice_puz_pack_${(packIdx % 3) + 1}`;
          newCompleted.push(practiceId);
        } else if (type === 'guardian') {
          const modNumStr = adventureLauncher.moduleId.replace(/^\D+/g, '');
          const packIdx = modNumStr ? parseInt(modNumStr, 10) - 1 : 0;
          const practiceId = `practice_battle_pool_${(packIdx % 3) + 1}`;
          newCompleted.push(practiceId);
        }
        uniqueCompleted = [...new Set(newCompleted)];
        saveStoredLessonCompletion(nodeId, {
          score: 100,
          xpEarned: actualXpEarned,
          cookiesEarned: actualGemsEarned,
          completedAt: new Date().toISOString()
        }, sessionUser);
        saveStoredCompletedLessonsBatch(uniqueCompleted, sessionUser);
        setCompletedLessons(uniqueCompleted);
        saveProfileUpdates({ completed_lessons: uniqueCompleted });
      }

      // Grant XP & Gems and persist to Supabase immediately (ONE-TIME ONLY)
      if (passed && !alreadyCompleted && (actualGemsEarned > 0 || actualXpEarned > 0)) {
        rewardService.grantReward({
          claimId: `adventure_${nodeId}`,
          amount: actualGemsEarned,
          xpReward: actualXpEarned,
          rewardType: 'adventure',
          metadata: { nodeId, type }
        }).then(res => {
          if (res.granted) {
            if (res.newBalance !== undefined) {
              setGems(res.newBalance);
            }
            if (actualGemsEarned > 0) {
              flyCookiesToHud(actualGemsEarned);
            }
            if (actualXpEarned > 0) {
              if (typeof (res as any).xp === 'number') {
                setXp((res as any).xp);
              } else {
                setXp(prev => prev + actualXpEarned);
              }
              if (typeof (res as any).weekly_xp === 'number') {
                flyXpToHud(Number((res as any).weekly_xp) - weeklyXpRef.current);
                setWeeklyXp((res as any).weekly_xp);
              } else {
                flyXpToHud(actualXpEarned);
                setWeeklyXp(prev => prev + actualXpEarned);
              }
            }
          }
        }).catch(err => {
          console.warn('[AdventureComplete] Reward sync notice:', err);
        });
      }

      // Trigger celebration if passed for the first time
      if (passed && !alreadyCompleted && (actualGemsEarned > 0 || actualXpEarned > 0)) {
        triggerCelebration('challenge_complete', {
          title: type === 'treasure' ? '🎁 Secret Treasure Claimed!' : type === 'guardian' ? '🤖 Boss Guardian Defeated!' : '🎉 AI Challenge Mastered!',
          description: type === 'treasure' ? 'You unlocked the secret rewards container and found golden cookies!' : type === 'guardian' ? 'You conquered the arena defender and claimed your cookie bounty!' : 'You mastered the module assessment and earned delicious cookies!',
          rewardText: actualGemsEarned > 0 ? `+${actualGemsEarned} Cookies 🍪` : `+${actualXpEarned} XP ⭐`
        });
        setShowGlobalConfetti(true);
      }
    }
    
    // Reset states and return home
    setAdventureLauncher(null);
    setView('home');
  }, [adventureLauncher, completedLessons, saveProfileUpdates, triggerCelebration, sessionUser, flyCookiesToHud, flyXpToHud]);

  const handleAdventureCancel = useCallback(() => {
    setAdventureLauncher(null);
    setView('home');
  }, []);

  const autoRevisionLoadingRef = useRef<string | null>(null);
  const handleLessonSelect = useCallback((lessonId: string) => {
    const rawTargetId = (lessonId || '').trim();
    const cleanTargetId = rawTargetId.toLowerCase();

    console.log(`[handleLessonSelect] Node clicked with ID: "${rawTargetId}"`);
    console.log(`[handleLessonSelect] User session: "${sessionUser || 'guest'}" | Current Energy: ${energy} | Completed Lessons Count: ${completedLessons.length}`);

    soundManager.play('click');

    const cleanEmail = (sessionUser || '').toLowerCase().trim();
    if (cleanEmail) {
      progressService.recordFirstInteraction(cleanEmail);
      progressService.recordLessonStart(rawTargetId);
    }

    const isCompletedLesson = completedLessons.includes(rawTargetId) || completedLessons.some(id => id.toLowerCase() === cleanTargetId);

    if (energy <= 0 && !isCompletedLesson) {
      console.warn(`[handleLessonSelect] Energy exhausted (0). Opening energy refill dialog.`);
      setShowEnergyRefillModal(true);
      return;
    }

    // Automatic revision stops (Challenge Pack / Treasure Chest): build a synthetic lesson from
    // the covered lessons' question screens and play it through the normal lesson session.
    if (isAutoRevisionNodeId(rawTargetId)) {
      if (autoRevisionLoadingRef.current) return;
      autoRevisionLoadingRef.current = rawTargetId;
      loadAutoRevisionLesson(
        adventureModules,
        rawTargetId,
        (id) => fetchLessonContentById(id),
        // A fresh random mix of questions (and option order) every time it's opened.
        { salt: String(Date.now()) }
      ).then((autoLesson) => {
        if (autoLesson) {
          openLessonWithPreload(autoLesson);
        } else {
          console.warn(`[handleLessonSelect] No question screens found for auto node "${rawTargetId}"`);
          soundManager.play('pop');
        }
      }).catch((err) => {
        console.warn(`[handleLessonSelect] Could not build auto node "${rawTargetId}":`, err);
      }).finally(() => {
        autoRevisionLoadingRef.current = null;
      });
      return;
    }

    // Flexible ID matcher
    const matchesId = (idCandidate?: string) => {
      if (!idCandidate) return false;
      const c = idCandidate.trim().toLowerCase();
      if (c === cleanTargetId) return true;
      if (ensureUuid(c) === ensureUuid(cleanTargetId)) return true;
      return false;
    };

    // Find the lesson and its parent module from all curriculum collections
    let matchedNode: Lesson | undefined;
    let parentModule: any | undefined;
    
    for (const mod of [...adventureModules, ...AI_CURRICULUM, ...PRACTICE_CURRICULUM]) {
      const found = mod.lessons?.find((l: any) => l && (matchesId(l.id) || l.id === rawTargetId));
      if (found) {
        matchedNode = found;
        parentModule = mod;
        break;
      }
    }

    if (matchedNode) {
      console.log(`[handleLessonSelect] Matched node in module "${parentModule?.title || parentModule?.id}": Title="${matchedNode.title}", ID="${matchedNode.id}", isChallenge=${!!matchedNode.isChallenge}, isChest=${!!matchedNode.isChest}`);

      if (matchedNode.isChallenge || cleanTargetId.startsWith('challenge_')) {
        console.log(`[handleLessonSelect] Processing Challenge Pack flow for node "${rawTargetId}"`);
        const chalPacks = challengePacks.length > 0 ? challengePacks : getChallengePacks();
        let pack = chalPacks.find(p => p && (matchesId(p.id) || cleanTargetId.includes(p.id.toLowerCase()) || p.id.toLowerCase().includes(cleanTargetId)));
        if (!pack && parentModule?.id) {
          pack = chalPacks.find(p => p && (p.linked_unit_id === parentModule.id || p.linkedUnitId === parentModule.id));
        }
        if (!pack) {
          const modNumStr = parentModule?.id ? parentModule.id.replace(/^\D+/g, '') : '1';
          const packIdx = modNumStr ? Math.max(0, parseInt(modNumStr, 10) - 1) : 0;
          pack = chalPacks[packIdx % chalPacks.length] || DEFAULT_CHALLENGE_PACKS[0];
        }

        const mappedLesson = mapChallengePackToLesson(
          pack,
          rawTargetId,
          pack?.topic || matchedNode.title || 'AI Challenge',
          pack?.description || matchedNode.description
        );

        console.log(`[handleLessonSelect] Mapped challenge pack to lesson: Title="${mappedLesson.title}", ChallengesCount=${mappedLesson.challenges?.length || 0}`);
        openLessonWithPreload(mappedLesson);
        return;
      }

      if (matchedNode.isChest || cleanTargetId.startsWith('treasure_')) {
        console.log(`[handleLessonSelect] Claiming Treasure Chest reward for node "${rawTargetId}"`);
        if (completedLessons.includes(rawTargetId)) {
          // Already claimed: just a soft sound. A celebration here showed the tap-to-open chest UI with
          // the template's default "+150 Cookies" even though nothing is granted.
          soundManager.play('pop');
          return;
        }
        const xpEarned = 150;
        const gemsEarned = 50;
        const newCompleted = [...new Set([...completedLessons, rawTargetId])];
        saveStoredCompletedLessonsBatch(newCompleted, sessionUser);
        setCompletedLessons(newCompleted);

        rewardService.grantReward({
          claimId: `chest_${rawTargetId}`,
          amount: gemsEarned,
          xpReward: xpEarned,
          rewardType: 'treasure_chest',
          metadata: { nodeId: rawTargetId }
        }).then(res => {
          if (res.granted) {
            if (res.newBalance !== undefined) {
              setGems(res.newBalance);
            }
            flyCookiesToHud(gemsEarned);
            if (typeof (res as any).xp === 'number') {
              setXp((res as any).xp);
            } else {
              setXp(prev => prev + xpEarned);
            }
            if (typeof (res as any).weekly_xp === 'number') {
              setWeeklyXp((res as any).weekly_xp);
            } else {
              setWeeklyXp(prev => prev + xpEarned);
            }
            setTotalChestsClaimed(prev => prev + 1);
            soundManager.play('complete');
            triggerCelebration('reward_box_opened', {
              title: '🎁 Secret Treasure Unlocked!',
              description: `You discovered golden cookies! +${xpEarned} XP & +${gemsEarned} Cookies claimed!`,
              rewardText: `+${gemsEarned} Cookies 🍪`
            });
            saveProfileUpdates({
              completed_lessons: newCompleted,
              total_chests_claimed: (totalChestsClaimed || 0) + 1
            });
          } else {
            saveProfileUpdates({ completed_lessons: newCompleted });
          }
        }).catch(err => {
          console.warn('[TreasureChest] Error persisting reward:', err);
          saveProfileUpdates({ completed_lessons: newCompleted });
        });
        return;
      }
    } else {
      console.log(`[handleLessonSelect] Node "${rawTargetId}" not pre-matched in memory arrays.`);
    }

    if (cleanTargetId.startsWith('guardian_')) {
      console.log(`[handleLessonSelect] Processing Arena Guardian node for "${rawTargetId}"`);
      const parts = rawTargetId.split('_');
      const module = AI_CURRICULUM.find(m => m.lessons?.some(l => matchesId(l.id)))
        || AI_CURRICULUM.find(m => m.id === parts[1])
        || AI_CURRICULUM.find(m => m.id === parts.slice(1).join('_'));

      const lessonObject: Lesson = {
        id: rawTargetId,
        title: `Arena Guardian`,
        description: `Defeat the ultimate boss guardian of ${module?.title || 'this Unit'}! Requires 80% accuracy to pass.`,
        difficulty: 'Hard',
        xpReward: 300,
        isBonus: true,
        challenges: getFifteenPremiumChallenges(rawTargetId, `Arena Guardian: ${module?.title || 'Unit'}`).slice(0, 8)
      };
      console.log(`[handleLessonSelect] Launching Arena Guardian: Title="${lessonObject.title}", ChallengesCount=${lessonObject.challenges.length}`);
      openLessonWithPreload(lessonObject);
      return;
    }

    if (matchedNode) {
      const lessonObject = { ...matchedNode };
      console.log(`[handleLessonSelect] Launching matched lesson: Title="${lessonObject.title}", ID="${lessonObject.id}", ChallengesCount=${lessonObject.challenges?.length || 0}, isLight=${!!lessonObject.isLight}`);
      openLessonWithPreload(lessonObject);
      return;
    }

    // Fallback: If node wasn't matched in memory, delegate to LessonTransition loader for async lookup & generation
    const fallbackTitle = rawTargetId.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    console.log(`[handleLessonSelect] Delegating node "${rawTargetId}" to LessonTransition for async loading. Fallback Title="${fallbackTitle}"`);
    openLessonWithPreload({
      id: rawTargetId,
      title: fallbackTitle || 'AI Journey Stage',
      description: 'Explore and master this interactive lesson.',
      difficulty: 'Easy',
      xpReward: 50,
      challenges: []
    });
  }, [energy, adventureModules, completedLessons, openLessonWithPreload, challengePacks, sessionUser, saveProfileUpdates, triggerCelebration, flyCookiesToHud]);

  const handleRestoreEnergy = useCallback((amount: number, streakCount: number) => {
    // 5 in a row gives 1 full heart (5 energy units out of 25)
    const bonus = Math.min(5, Math.max(5, amount));
    const nextEnergy = Math.min(MAX_ENERGY, energyRef.current + bonus);
    energyRef.current = nextEnergy;
    setEnergy(nextEnergy);
    if (sessionUser) {
      rpcAdjustEnergy(bonus, 'streak_bonus').then(res => {
        if (res.success) { setEnergy(res.energy); if (res.lastEnergyRefillAt) setLastEnergyRefill(res.lastEnergyRefillAt); }
        else rpcSyncEnergy().then(r => { if (r.success) setEnergy(r.energy); });
      });
    }
    startTransition(() => {
      // Streak Bonus: +5 Cookies & +1 Heart for every 5 correct answers in a row
      if (streakCount % 5 === 0) {
        setChargingAnimation({ 
          text: `${streakCount} Streak! +5 Cookies & +1 Heart ❤️`, 
          id: Date.now() 
        });
        rewardService.grantReward({
          claimId: `streak_bonus_${Date.now()}_${streakCount}`,
          amount: 5,
          xpReward: 5,
          rewardType: 'streak_bonus',
          metadata: { streakCount }
        }).then(res => {
          if (res.granted) {
            if (res.newBalance !== undefined) {
              setGems(res.newBalance);
            }
            // HUD is hidden during the lesson: this queues and flies on return home
            flyCookiesToHud(5);
            if (typeof (res as any).xp === 'number') {
              setXp((res as any).xp);
            } else {
              setXp(prev => prev + 5);
            }
            if (typeof (res as any).weekly_xp === 'number') {
              setWeeklyXp((res as any).weekly_xp);
            } else {
              setWeeklyXp(prev => prev + 5);
            }
          }
        }).catch(err => {
          console.warn('[handleRestoreEnergy] Streak bonus sync notice:', err);
        });
      } else {
        setChargingAnimation({ 
          text: `Streak Bonus! +1 Heart ❤️`, 
          id: Date.now() 
        });
      }
    });
    
    setTimeout(() => setChargingAnimation(null), 3000);
  }, [sessionUser, saveProfileUpdates, flyCookiesToHud]);

  const handleQuestionAnswered = useCallback((isCorrect: boolean) => {
    if (sessionUser) {
      progressService.recordUserInteraction('question_answered', {
        is_correct: isCorrect,
        lesson_title: activeLesson?.title || 'Unknown'
      });

      setTimeout(() => {
        trackEvent('Question Attempted', {
          is_correct: isCorrect,
          lesson_name: activeLesson?.title || 'Unknown'
        }, sessionUser);

        trackEvent(isCorrect ? 'Question Correct' : 'Question Wrong', {
          lesson_name: activeLesson?.title || 'Unknown',
          thinking_time: 8,
          hint_used: false,
          retry_count: isCorrect ? 0 : 1
        }, sessionUser);
      }, 0);
    }

    if (!isCorrect) {
      // 1 mistake = 1 heart lost (5 units out of 25 max energy)
      const nextEnergy = Math.max(0, energyRef.current - 5);
      energyRef.current = nextEnergy;
      setEnergy(nextEnergy);
      if (nextEnergy <= 0) {
        setShowEnergyRefillModal(true);
      }
      if (sessionUser) {
        rpcAdjustEnergy(-5, 'wrong_answer').then(res => {
          if (res.success) { setEnergy(res.energy); if (res.lastEnergyRefillAt) setLastEnergyRefill(res.lastEnergyRefillAt); }
          else rpcSyncEnergy().then(r => { if (r.success) setEnergy(r.energy); });
        });
      }
    }
  }, [sessionUser, activeLesson?.title, saveProfileUpdates]);

  const refillEnergy = useCallback(async () => {
    try {
      if (gems < REFILL_GEM_COST) {
        soundManager.play('incorrect');
        alert(`You need at least ${REFILL_GEM_COST} Cookies to refill your hearts! Complete lessons, quests, or spin the wheel to earn more cookies.`);
        return;
      }
      const updated = await progressService.spendCookies(REFILL_GEM_COST, 'Hearts Refill', 'energy_refill');
      if (updated && typeof updated.gems === 'number') {
        setGems(updated.gems);
      }
      setEnergy(MAX_ENERGY);
      if (sessionUser) {
        try {
          localStorage.setItem(`CHIKOO_ENERGY_${sessionUser.toLowerCase().trim()}`, String(MAX_ENERGY));
        } catch (_) {}
      }
      soundManager.play('complete');
      setIsRegeneratingEnergy(true);
      setTimeout(() => setIsRegeneratingEnergy(false), 2000);
      setShowEnergyRefillModal(false);
    } catch (err) {
      console.error("Error refilling energy:", err);
      setShowEnergyRefillModal(false);
    }
  }, [gems, sessionUser]);

  // Stable props for the memoized <Header/> (it ignores nextChargingIn's exact value, so only
  // refresh it when energy state changes instead of on every App render).
  const headerNextEnergyIn = useMemo(() => nextEnergyIn,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [energy, lastEnergyRefill]);
  const handleHeaderProfileClick = useCallback(() => {
    setView('profile');
    soundManager.play('click');
  }, [setView]);

  // Play the queued daily streak celebration once the lesson flow is over and the home screen is
  // showing (after the reward cookies had time to fly into the HUD). If it was already shown
  // today, just grow the HUD flame.
  useEffect(() => {
    if (!pendingStreakCelebration) return;
    if (activeLesson || activeCelebration || showDailyStreakAnimation) return;
    const pending = pendingStreakCelebration;
    const timer = window.setTimeout(() => {
      setPendingStreakCelebration(null);
      if (pending.celebrate) {
        growHudFlameAfterStreakModalRef.current = true;
        setShowDailyStreakAnimation(true);
      } else {
        dispatchHudFlameGrowth();
      }
    }, 2100);
    return () => window.clearTimeout(timer);
  }, [pendingStreakCelebration, activeLesson, activeCelebration, showDailyStreakAnimation, dispatchHudFlameGrowth]);

  // Auto Treasure Chest: once its bonus round is cleared and the kid is back home, grant the
  // chest's bonus cookies (idempotent claim id) and play the tap-to-open chest celebration.
  const [pendingAutoTreasureChest, setPendingAutoTreasureChest] = useState<string | null>(null);
  useEffect(() => {
    if (!pendingAutoTreasureChest) return;
    if (activeLesson || activeCelebration || showDailyStreakAnimation) return;
    const nodeId = pendingAutoTreasureChest;
    const timer = window.setTimeout(() => {
      setPendingAutoTreasureChest(null);
      rewardService.grantReward({
        claimId: `chest_${nodeId}`,
        amount: TREASURE_CHEST_BONUS_COOKIES,
        xpReward: 0,
        rewardType: 'treasure_chest',
        metadata: { nodeId, source: 'auto_revision' }
      }).then(res => {
        if (!res.granted) return;
        if (res.newBalance !== undefined) setGems(res.newBalance);
        flyCookiesToHud(TREASURE_CHEST_BONUS_COOKIES);
        const nextChests = (totalChestsClaimed || 0) + 1;
        setTotalChestsClaimed(nextChests);
        saveProfileUpdates({ total_chests_claimed: nextChests });
        triggerCelebration('reward_box_opened', {
          title: 'Treasure Chest Opened!',
          description: 'You cleared the bonus round! Tap the chest 3 times to crack it open.',
          rewardText: `+${TREASURE_CHEST_BONUS_COOKIES} Cookies 🍪`
        });
      }).catch(err => {
        console.warn('[AutoTreasureChest] Reward sync notice:', err);
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [pendingAutoTreasureChest, activeLesson, activeCelebration, showDailyStreakAnimation, totalChestsClaimed, flyCookiesToHud, saveProfileUpdates, triggerCelebration]);

  const handleLessonComplete = useCallback((
    earnedXp: number,
    sessionAccuracy: number,
    finalStreak: number,
    options?: { persistOnly?: boolean }
  ) => {
    if (!activeLesson) {
      console.warn('[handleLessonComplete] Called with null activeLesson');
      return;
    }
    const currentLesson = activeLesson;
    const lessonId = String(currentLesson.id || '');
    const attemptKey = `${lessonId}_${lessonAttempt}`;
    const persistOnly = options?.persistOnly === true;

    // If Continue is clicked after auto-save already persisted this attempt, close cleanly right away
    if (!persistOnly && autoSavedLessonAttemptRef.current === attemptKey) {
      autoSavedLessonAttemptRef.current = null;
      // Cookies were granted by the auto-save: fly them from the completion screen's cookie
      // card into the HUD (queued until the home HUD is visible again).
      const pendingCookies = pendingLessonCookiesRef.current;
      pendingLessonCookiesRef.current = null;
      if (pendingCookies && pendingCookies.attemptKey === attemptKey) {
        const origins = getLessonRewardOrigins();
        flyCookiesToHud(pendingCookies.amount, origins.cookies);
        flyXpToHud(pendingCookies.xpAmount, origins.xp);
      }
      setActiveLesson(null);
      setLoadingLesson(null);
      setLessonAttempt(0);
      setShowGlobalConfetti(true);
      soundManager.play('complete');
      return;
    }

    if (persistOnly && autoSavedLessonAttemptRef.current === attemptKey) {
      return;
    }

    // Idempotency: Prevent concurrent/rapid in-flight executions for the same lesson
    if (isCompletingLessonRef.current === lessonId) return;
    isCompletingLessonRef.current = lessonId;

    if (import.meta.env.DEV) console.time('[handleLessonComplete]');
    try {
      // Regular lesson
      const isChallengeNode = currentLesson.isChallenge;
      const isGuardianNode = currentLesson.isBonus;
      const requiresPassRule = isChallengeNode || isGuardianNode;
      const didPass = sessionAccuracy >= 0.6; // 60% passing rule for challenges and guardians

      if (requiresPassRule && !didPass) {
        if (!persistOnly) {
          // Failed to meet the passing rule, close session cleanly and do not mark completed
          setActiveLesson(null);
          setLoadingLesson(null);
        }
        return;
      }

      if (persistOnly) {
        autoSavedLessonAttemptRef.current = attemptKey;
      }

      // Auto revision stops (challenge_auto_* / treasure_auto_*) are built from lesson screens,
      // not CMS packs: no practice_ mirror ids and no extra pack XP for them.
      const isAutoRevisionNode = isAutoRevisionNodeId(lessonId);
      const rawPackId = lessonId.startsWith('practice_') 
        ? lessonId.replace('practice_', '') 
        : lessonId.startsWith('challenge_') && !isAutoRevisionNode
        ? lessonId 
        : null;

      // Find any matched challenge pack from CMS
      const chalPacks = (challengePacks && challengePacks.length > 0) ? challengePacks : getChallengePacks();
      const matchedPack = isAutoRevisionNode ? undefined : (chalPacks || []).find(p => {
        if (!p || !p.id) return false;
        const pIdStr = String(p.id);
        return pIdStr === lessonId || 
               ensureUuid(pIdStr) === ensureUuid(lessonId) || 
               lessonId.includes(pIdStr) || 
               pIdStr.includes(lessonId);
      });

      const cleanCompleted = (completedLessons || []).map(id => String(id || '')).filter(Boolean);
      const isReplay = cleanCompleted.includes(lessonId) ||
        Boolean(rawPackId && cleanCompleted.includes(rawPackId)) ||
        Boolean(matchedPack && (cleanCompleted.includes(String(matchedPack.id)) || cleanCompleted.includes(`practice_${matchedPack.id}`)));

      const newCompleted = [
        ...new Set([
          ...cleanCompleted, 
          lessonId, 
          ...(rawPackId ? [rawPackId] : []),
          ...(matchedPack?.id ? [String(matchedPack.id), `practice_${matchedPack.id}`] : [])
        ])
      ];
      setCompletedLessons(newCompleted); // Update local state immediately for fast response

      // Treasure round cleared for the first time: open the chest on the home screen.
      if (isAutoRevisionNode && !isReplay && parseAutoRevisionNodeId(lessonId)?.type === 'treasure') {
        setPendingAutoTreasureChest(lessonId);
      }

      if (rawPackId || matchedPack) {
        handleChallengeComplete(matchedPack?.id || rawPackId!, earnedXp || 50);
      }
      if (adventureLauncher) {
        setAdventureLauncher(null);
      }

      // Intelligently preload the next uncompleted lesson so tapping it opens immediately
      const safeModules = adventureModules || [];
      const nextUpcomingLesson = safeModules
        .flatMap(m => m?.lessons || [])
        .find(l => l && l.id && !newCompleted.includes(String(l.id)));
      if (nextUpcomingLesson) {
        prefetchNextLessonWithContent(nextUpcomingLesson);
      }

      let bonusXp = 0;
      let masteryClaimId: string | null = null;

      const currentModule = safeModules.find(m => (m?.lessons || []).some((l: any) => l && String(l.id) === lessonId));
      if (currentModule) {
        const allLessonsInCurriculum = safeModules.flatMap(m => (m?.lessons || []).map((l: any) => String(l?.id || '')).filter(Boolean));
        const wasCurriculumFinishedBefore = allLessonsInCurriculum.length > 0 && allLessonsInCurriculum.every(id => cleanCompleted.includes(id));
        const isCurriculumFinishedNow = allLessonsInCurriculum.length > 0 && allLessonsInCurriculum.every(id => newCompleted.includes(id));

        const allModuleLessons = (currentModule.lessons || []).map((l: any) => String(l?.id || '')).filter(Boolean);
        const wasCompletedBefore = allModuleLessons.length > 0 && allModuleLessons.every(id => cleanCompleted.includes(id));
        const isCompletedNow = allModuleLessons.length > 0 && allModuleLessons.every(id => newCompleted.includes(id));

        if (isCurriculumFinishedNow && !wasCurriculumFinishedBefore) {
          // Entire Course / Level Completion: +200 XP & Cookies bonus
          bonusXp = 200;
          masteryClaimId = `unit_mastery_course_${currentModule.id}`;
        } else if (isCompletedNow && !wasCompletedBefore) {
          // Unit / Module Completion: +50 XP & Cookies bonus
          bonusXp = 50;
          masteryClaimId = `unit_mastery_${currentModule.id}`;
        }
      }

      const configuredBaseReward = Number(currentLesson.xpReward || (currentLesson as any).xp_reward || 100);
      const totalEarnedXp = configuredBaseReward + bonusXp;

      // Save lesson completion into platform local storage & cache
      saveStoredLessonCompletion(lessonId, {
        score: Math.round(sessionAccuracy * 100),
        xpEarned: totalEarnedXp,
        cookiesEarned: totalEarnedXp,
        completedAt: new Date().toISOString()
      }, sessionUser);
      saveStoredCompletedLessonsBatch(newCompleted, sessionUser);
      recordActiveDayInStorageAndCookies(new Date(), sessionUser, totalEarnedXp);

      if (sessionUser) {
        try {
          trackEvent('Lesson Completed', {
            lesson_id: lessonId,
            lesson_name: currentLesson.title,
            xp_earned: totalEarnedXp,
            coins_earned: Math.floor(totalEarnedXp / 5),
            score: Math.round(sessionAccuracy * 100),
          }, sessionUser);

          if (bonusXp > 0) {
            trackEvent('Quest Completed', {
              quest_name: 'Bonus Quest',
              xp_reward: bonusXp
            }, sessionUser);
          }
        } catch (_) {}
      }

      setLastXpEarned(isReplay ? 15 : totalEarnedXp);
      // Optimistically update XP and Gems locally so the top status bar counter updates instantly
      if (!isReplay) {
        setXp(prev => prev + configuredBaseReward);
        setWeeklyXp(prev => prev + configuredBaseReward);
        setGems(prev => prev + totalEarnedXp);
      } else {
        setXp(prev => prev + 15);
        setWeeklyXp(prev => prev + 15);
        setGems(prev => prev + 15);
      }
      const lessonCookiesEarned = isReplay ? 15 : totalEarnedXp;
      const lessonWeeklyXpEarned = isReplay ? 15 : configuredBaseReward;
      if (persistOnly) {
        // Still on the completion screen: fly them when the kid taps Continue. The HUD is
        // unmounted during the lesson and the hold is placed on Continue, before it comes back.
        pendingLessonCookiesRef.current = { attemptKey, amount: lessonCookiesEarned, xpAmount: lessonWeeklyXpEarned };
      } else {
        pendingLessonCookiesRef.current = null;
        const origins = getLessonRewardOrigins();
        flyCookiesToHud(lessonCookiesEarned, origins.cookies);
        flyXpToHud(lessonWeeklyXpEarned, origins.xp);
      }
      const streakBeforeLesson = streakRef.current;

      // Save progression synchronously through ProgressService (RPC idempotent)
      progressService.recordLessonCompletion(lessonId, totalEarnedXp).then((updatedProfile) => {
        if (updatedProfile) {
          if (typeof updatedProfile.gems === 'number') {
            setGems(updatedProfile.gems);
          }
          if (typeof updatedProfile.xp === 'number') {
            setXp(updatedProfile.xp);
          }
          if (typeof updatedProfile.weekly_xp === 'number') {
            setWeeklyXp(updatedProfile.weekly_xp);
          }
          if (typeof updatedProfile.streak === 'number') {
            setStreak(updatedProfile.streak);
          }
          if (typeof updatedProfile.best_streak === 'number') {
            setBestAnswerStreak(updatedProfile.best_streak);
          }

          // Daily streak went up (first completed lesson of the day): queue the streak
          // celebration. It plays after the lesson completion flow, back on the home screen
          // (see the pendingStreakCelebration effect), at most once per day.
          if (typeof updatedProfile.streak === 'number' && updatedProfile.streak > 0) {
            const newStreak = updatedProfile.streak;
            const cleanEmail = (sessionUser || '').toLowerCase().trim();
            const todayStr = new Date().toLocaleDateString('en-CA');
            const storageKey = `CHIKOO_STREAK_ANIMATION_RECORD_${cleanEmail}`;
            let record: { date?: string; streak?: number } | null = null;
            try {
              const raw = localStorage.getItem(storageKey);
              record = raw ? JSON.parse(raw) : null;
            } catch (_) {
              record = null;
            }
            const shownToday = !!record && record.date === todayStr;
            const increased = newStreak > (streakBeforeLesson || 0);
            // Streak restarted at 1 after a break: still the first streak day of today
            const restarted = newStreak === 1 && streakBeforeLesson !== 1 && !shownToday;
            if (increased || restarted) {
              const celebrate = !shownToday || (typeof record?.streak === 'number' && record.streak < newStreak);
              setPendingStreakCelebration({ streak: newStreak, celebrate });
            }
          }
        }
        progressService.updateProfileData({
          accuracy: (accuracy + sessionAccuracy) / 2
        });
      }).catch(err => {
        console.error("Error recording lesson completion:", err);
      });

      if (bonusXp > 0 && masteryClaimId && currentModule) {
        rewardService.grantReward({
          claimId: masteryClaimId,
          amount: 0,
          xpReward: bonusXp,
          rewardType: 'unit_mastery',
          metadata: { moduleId: currentModule.id }
        }).then((res) => {
          if (res?.granted) {
            if (typeof (res as any).xp === 'number') {
              setXp((res as any).xp);
            }
            if (typeof (res as any).weekly_xp === 'number') {
              flyXpToHud(Number((res as any).weekly_xp) - weeklyXpRef.current);
              setWeeklyXp((res as any).weekly_xp);
            }
          }
        }).catch(err => {
          console.error("Error granting unit mastery reward:", err);
        });
      }

      // Persist results from randomized quizzes, revisions, or exams locally via Question Service
      if (lessonId.startsWith('assess_') || lessonId.startsWith('practice_blitz_')) {
        const totalQ = currentLesson.challenges?.length || 5;
        const correctQ = Math.round(totalQ * sessionAccuracy);
        const passed = sessionAccuracy >= 0.6;
        trackQuizResult({
          assessmentId: lessonId,
          score: correctQ,
          totalQuestions: totalQ,
          passed,
          timestamp: Date.now(),
          answers: {}
        });
      }

      // Unmount the lesson component immediately to release memory & return to Adventure (unless auto-saving in background)
      if (!persistOnly) {
        setActiveLesson(null);
        setLoadingLesson(null);
        setShowGlobalConfetti(true);
        soundManager.play('complete');
      }

      // Dispatch global event for streak flame growth animation in header
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('CHIKOO_LESSON_COMPLETED', {
          detail: { lessonId, xpEarned: totalEarnedXp, streak: finalStreak }
        }));
      }

      if (bonusXp > 0) {
        setChargingAnimation({ 
          text: `Mastery Bonus! +${bonusXp} XP ⭐`, 
          id: Date.now() 
        });
        setTimeout(() => setChargingAnimation(null), 3000);
      }

      // Check for badges
      const newBadges = [...(earnedBadges || [])];
      const newlyEarned: string[] = [];

      const checkBadge = (id: string, condition: boolean) => {
        if (condition && !newBadges.includes(id)) {
          newBadges.push(id);
          newlyEarned.push(id);
        }
      };

      const nextStreak = (streak || 0) + 1;
      const uniqueCompletedCount = new Set(
        newCompleted
          .map((id) => String(id).replace(/^practice_/, ''))
          .filter((id) => (
            id.length > 0 &&
            !id.startsWith('treasure_') &&
            !id.startsWith('chest_') &&
            !id.startsWith('challenge_') &&
            !id.startsWith('guardian_') &&
            !id.startsWith('daily_')
          ))
      ).size;
      const nextAvgAccuracy = ((accuracy || 1) + sessionAccuracy) / 2;

      checkBadge('b1', uniqueCompletedCount >= 3);
      checkBadge('b2', Math.max(nextStreak, bestAnswerStreak || 0) >= 5);
      checkBadge('b3', uniqueCompletedCount >= 10);
      checkBadge('b4', uniqueCompletedCount >= 5 && nextAvgAccuracy >= 0.8);
      checkBadge('b5', Math.max(xp || 0, uniqueCompletedCount * 100) >= 1000);
      checkBadge('b6', (totalChestsClaimed || 0) >= 3);
      checkBadge('b7', sessionAccuracy === 1);
      checkBadge('b8', (bookmarkedLessons || []).length >= 5);

      if (newlyEarned.length > 0) {
        setEarnedBadges(newBadges);
        try {
          const cleanEmail = (sessionUser || '').toLowerCase().trim();
          if (cleanEmail) {
            localStorage.setItem(`CHIKOO_EARNED_BADGES_${cleanEmail}`, JSON.stringify(newBadges));
          }
        } catch {
          // Ignore storage errors
        }
        newlyEarned.forEach(async (badgeId) => {
          const badgeDetails = ALL_BADGES.find(b => b.id === badgeId);
          if (badgeDetails) {
            const claimRes = await rewardService.grantReward({
              claimId: `badge_${badgeId}`,
              amount: 100,
              xpReward: 100,
              rewardType: 'badge',
              metadata: { badgeId }
            });
            if (claimRes.granted) {
              if (claimRes.newBalance !== undefined) {
                setGems(claimRes.newBalance);
              }
              flyCookiesToHud(100);
              if (typeof (claimRes as any).xp === 'number') {
                setXp((claimRes as any).xp);
              } else {
                setXp(prev => prev + 100);
              }
              if (typeof (claimRes as any).weekly_xp === 'number') {
                setWeeklyXp((claimRes as any).weekly_xp);
              } else {
                setWeeklyXp(prev => prev + 100);
              }
              triggerCelebration('achievement_earned', {
                title: '🏆 Achievement Earned!',
                description: `You've unlocked the "${badgeDetails.name}" Badge: ${badgeDetails.requirement}!`,
                rewardText: `+100 Cookies 🍪 • Badge Unlocked`
              });
            }
          }
        });
      }

      // Check for streak milestones (daily learning streak)
      if (nextStreak % 5 === 0 || nextStreak === 33) {
        rewardService.grantReward({
          claimId: `streak_milestone_${nextStreak}`,
          amount: 50,
          rewardType: 'streak_milestone'
        }).then(res => {
          if (res.granted) {
            setGems(res.newBalance);
            flyCookiesToHud(50);
            triggerCelebration('challenge_complete', {
              title: `🔥 ${nextStreak}-Day Streak Milestone!`,
              description: `Outstanding dedication Cadet! You've successfully completed lessons ${nextStreak} days in a row!`,
              rewardText: `+50 Cookies 🍪 Streak Multiplier Active`
            });
          }
        });
      }
    } catch (err) {
      console.error('[handleLessonComplete] Error finishing lesson:', err);
      // Ensure the lesson is ALWAYS unmounted even if error occurs
      setActiveLesson(null);
      setLoadingLesson(null);
    } finally {
      if (import.meta.env.DEV) console.timeEnd('[handleLessonComplete]');
      if (!persistOnly) {
        setLessonAttempt(0);
      }
      // Release in-flight lock on next tick
      setTimeout(() => {
        isCompletingLessonRef.current = null;
      }, 500);
    }
  }, [activeLesson, lessonAttempt, completedLessons, adventureModules, adventureLauncher, sessionUser, accuracy, streak, earnedBadges, totalChestsClaimed, bookmarkedLessons, xp, triggerCelebration, preloadNextLesson, handleChallengeComplete, saveProfileUpdates, flyCookiesToHud, flyXpToHud]);

  const handleDailyChallengeComplete = useCallback(async (challenge: DailyChallenge) => {
    const claimId = `daily_challenge_${challenge.id}`;
    if (completedDailyChallenges.includes(challenge.id) || rewardService.isClaimed(claimId)) return;
    
    const nextDailyCompletions = [...completedDailyChallenges, challenge.id];

    const res = await rewardService.grantReward({
      claimId,
      amount: challenge.xpReward,
      xpReward: challenge.xpReward,
      rewardType: 'daily_challenge',
      metadata: { challengeId: challenge.id, title: challenge.title }
    });

    if (res.granted) {
      setCompletedDailyChallenges(nextDailyCompletions);
      if (typeof (res as any).xp === 'number') {
        setXp((res as any).xp);
      } else {
        setXp(prev => prev + challenge.xpReward);
      }
      if (typeof (res as any).weekly_xp === 'number') {
        flyXpToHud(Number((res as any).weekly_xp) - weeklyXpRef.current);
        setWeeklyXp((res as any).weekly_xp);
      } else {
        flyXpToHud(challenge.xpReward);
        setWeeklyXp(prev => prev + challenge.xpReward);
      }
      setLastXpEarned(challenge.xpReward);
      if (res.newBalance !== undefined) {
        setGems(res.newBalance);
      }
      flyCookiesToHud(challenge.xpReward);
      triggerCelebration('challenge_complete', {
        title: '🎉 Challenge Complete!',
        description: `You solved the Daily Challenge: ${challenge.title}!`,
        rewardText: `+${challenge.xpReward} Cookies 🍪`
      });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('CHIKOO_LESSON_COMPLETED', {
          detail: { challengeId: challenge.id }
        }));
      }

      logChallengeCompletion(sessionUser, challenge.id, 100, challenge.xpReward);

      saveProfileUpdates({
        completed_daily_challenges: nextDailyCompletions
      });
    }
  }, [completedDailyChallenges, sessionUser, saveProfileUpdates, triggerCelebration, flyCookiesToHud, flyXpToHud]);

  const renderView = () => {
    switch (view) {
      case 'home':
        if (adventureModules.length === 0 && (bootError || !curriculumLoaded)) {
          return (
            <div key="home-loading-view" className="flex flex-col items-center justify-start h-full overflow-y-auto py-8 px-4">
              {bootError && (
                <div className="mb-6 max-w-md w-full rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 p-4 text-center space-y-3">
                  <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{bootError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setBootError(null);
                      setRetryBootNonce(n => n + 1);
                    }}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm transition-colors"
                  >
                    Retry
                  </button>
                </div>
              )}
              <ModuleListSkeleton />
            </div>
          );
        }
        return (
          <motion.div 
            key="home-view"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className="flex flex-col h-full bg-transparent"
          >
            <ChikooHomescreen 
              xp={xp}
              gems={gems}
              streak={streak}
              rank={userRank}
              energy={energy}
              completedLessons={completedLessons}
              bookmarkedLessons={bookmarkedLessons}
              onToggleBookmark={handleToggleBookmark}
              onLessonSelect={handleLessonSelect}
              currentLessonId={homeCurrentLessonId}
              setView={setView}
              modules={adventureModules}
              isAdmin={isDbAdmin}
              unlockAll={canBypassLocks}
              onAdminClick={handleAdminClick}
              completedDailyChallenges={completedDailyChallenges}
              onCompleteDailyChallenge={handleDailyChallengeComplete}
              profiles={allProfiles}
              selectedAvatarId={selectedAvatarId}
              username={username}
              worlds={visibleWorlds}
              selectedWorldId={selectedWorldId}
              userWorldProgress={displayWorldProgress}
              onSelectWorld={setSelectedWorldId}
              isLoadingWorlds={isLoadingWorlds}
            />
          </motion.div>
        );
      case 'arena':
      case 'knowledge-arena':
      case 'practice':
        return (
          <motion.div
            key="arena-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className="flex-1 flex flex-col h-full bg-transparent overflow-hidden"
          >
            <Suspense fallback={<ChikooReachingLoader />}>
              <ArenaPage onBack={() => setView('home')} playerName={username} onInMatchChange={setArenaInMatch} />
            </Suspense>
          </motion.div>
        );
      case 'leaderboard':
        return (
          <motion.div 
            key="leaderboard-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className="h-full"
          >
            <Leaderboard 
              leaderboardData={weeklyLeaderboard.map(entry => 
                entry.isCurrentUser ? { ...entry, xp: weeklyXp, weekly_xp: weeklyXp, name: username || entry.name } : entry
              )} 
              resetsAt={resetsAt}
            />
          </motion.div>
        );
      case 'quests':
        return (
          <motion.div 
            key="quests-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className="h-full"
          >
            <QuestsView 
              lastChestClaimedAt={lastChestClaimedAt}
              onClaimGems={handleClaimGems}
              onClaimChest={handleClaimDailyChest}
              onQuestDetailsToggle={setIsQuestDetailsOpen}
              onNavigateTab={(tab) => {
                // "Go to Lessons" skips the map: opening animation, then the student's next lesson.
                if (tab === 'home' && homeCurrentLessonId) handleLessonSelect(homeCurrentLessonId);
                else setView(tab as any);
              }}
            />
          </motion.div>
        );

      case 'profile':
        return (
          <motion.div 
            key="profile-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className={`h-full flex flex-col ${isDarkMode ? 'bg-[#191919]' : 'bg-[#F7F8FA]'}`}
          >
            {/* No app header on the profile (it has its own title bar); bottom clears the nav. */}
            <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
              <PlayerProfile
                username={username}
                setUsername={setUsername}
                spaceTitle={spaceTitle}
                setSpaceTitle={setSpaceTitle}
                spaceMotto={spaceMotto}
                setSpaceMotto={setSpaceMotto}
                completedLessons={completedLessons}
                accuracy={accuracy}
                earnedBadges={earnedBadges}
                setEarnedBadges={setEarnedBadges}
                gems={gems}
                setGems={setGems}
                xp={xp}
                setXp={setXp}
                streak={streak}
                bestAnswerStreak={bestAnswerStreak}
                currentLeagueId={currentLeagueId}
                selectedAvatarId={selectedAvatarId}
                setSelectedAvatarId={setSelectedAvatarId}
                selectedThemeId={selectedThemeId}
                setSelectedThemeId={setSelectedThemeId}
                isPlus={isPlus}
                sessionUser={sessionUser}
                saveProfileUpdates={saveProfileUpdates}
                setView={setView}
                isDbAdmin={isDbAdmin}
                setIsAdminActive={setIsAdminActive}
                setShowSignOutConfirm={setShowSignOutConfirm}
                bookmarkedLessonsData={bookmarkedLessonsData}
                handleLessonSelect={handleLessonSelect}
                isSchoolAccount={isSchoolAccount}
                schoolInfo={isSchoolAccount ? schoolInfo : null}
                onOpenSchoolAdmin={isSchoolAccount && schoolInfo ? () => navigateTo('/dashboard') : undefined}
                userRank={userRank}
                weeklyXp={weeklyXp}
                trophies={trophies}
                totalChestsClaimed={totalChestsClaimed}
                totalLessonsCount={adventureModules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0)}
                onOpenCertificatePaywall={(result) => {
                  // Web browser on learn.mrchikoo.com: certificate payment happens on mrchikoo.com.
                  if (isLearnHostWeb()) { goToMainSite('/app?open=certificate'); return; }
                  setCertIdentity(null); setCertResult(result); setShowAITest(true); navigateTo('/test?mode=ai');
                }}
                onTakeAITest={() => {
                  if (isLearnHostWeb()) { goToMainSite('/test?mode=ai'); return; }
                  setCertIdentity(null); setCertResult(null); setShowAITest(true); navigateTo('/test?mode=ai');
                }}
              />
            </div>
          </motion.div>
        );
      case 'rewards_store':
        return (
          <motion.div 
            key="rewards-store-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12, ease: "easeIn" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            className="flex flex-col h-full bg-transparent overflow-hidden"
          >
            {REWARDS_ENABLED ? (
            <RewardsStore 
              xp={xp}
              gems={gems}
              isPlus={isPlus}
              togglePlus={handleTogglePlus}
              userEmail={sessionUser}
              username={username}
              selectedAvatarId={selectedAvatarId}
              onProfileClick={() => {
                setView('profile');
                soundManager.play('click');
              }}
              onGemsChange={handleGemsChange}
              onXpChange={handleXpChange}
              onBackToHome={handleBackToHome}
            />
            ) : (
              <RewardsComingSoon cookies={gems} onBackToHome={handleBackToHome} />
            )}
          </motion.div>
        );
      case 'planner':
        return (
          <div key="planner-view" className="h-full">
            <PlannerApp
              initialOffer={plannerOfferOpen}
              onExit={() => {
                stayOnMainForPlannerRef.current = false;
                setPlannerOfferOpen(false);
                setView('home');
              }}
            />
          </div>
        );
      default:
        return <div key="coming-soon-view" className="pt-24 text-center text-gray-400 font-display font-bold">Coming Soon!</div>;
    }
  };

  // Check if onboarding is completely finished for this email
  const isOnboardingComplete = useMemo(() => {
    if (!sessionUser) return false;
    const cleanEmail = sessionUser.toLowerCase().trim();
    
    // 1. Direct local storage completion marker
    if (localStorage.getItem(`chikoo_onboarding_completed_${cleanEmail}`) === 'true') {
      return true;
    }

    // 2. Profile record from Supabase / progressService
    const profile = progressService.getProfile();
    if (profile && profile.email === cleanEmail) {
      if (profile.onboarding_completed === true) return true;
      
      // Returning legacy user with actual learning activity.
      // NOTE: gems/trophies are NOT checked - a brand new profile starts with gems=50, trophies=45,
      // which wrongly made new email signups look like existing users and skipped onboarding + AI test.
      const hasCompletedLessons = Array.isArray(profile.completed_lessons) && profile.completed_lessons.length > 0;
      const hasXp = typeof profile.xp === 'number' && profile.xp > 0;
      const hasStreak = typeof profile.streak === 'number' && profile.streak > 0;
      if (hasCompletedLessons || hasXp || hasStreak) {
        localStorage.setItem(`chikoo_onboarding_completed_${cleanEmail}`, 'true');
        return true;
      }
    }

    // 3. Onboarding reason or structured onboarding data
    const hasReason = !!localStorage.getItem(`CHIKOO_USER_REASON_${cleanEmail}`);
    const hasOnboardingData = !!localStorage.getItem(`CHIKOO_ONBOARDING_DATA_${cleanEmail}`);
    if (hasReason || hasOnboardingData) return true;

    return false;
  }, [sessionUser, dataLoaded, isProfileReady, onboardingVersion]);

  // Onboarding done according to the SERVER profile. learn.mrchikoo.com has its own localStorage, so
  // mrchikoo.com must only hand a student over when this is true, or learn bounces them straight back.
  const isOnboardingConfirmedOnServer = useMemo(() => {
    if (!sessionUser) return false;
    const p = progressService.getProfile();
    if (!p || p.email !== sessionUser.toLowerCase().trim()) return false;
    return p.onboarding_completed === true
      || (Array.isArray(p.completed_lessons) && p.completed_lessons.length > 0)
      || (typeof p.xp === 'number' && p.xp > 0);
  }, [sessionUser, dataLoaded, isProfileReady, onboardingVersion]);

  // -------------------------------------------------------------------------
  // Two hosts (web browsers only; the Android app is never moved):
  //  - mrchikoo.com: signup, onboarding, the AI test and the ₹9 payment. When a
  //    signed-in student is done with those and lands on /app, send them to the app
  //    on learn.mrchikoo.com.
  //  - learn.mrchikoo.com: the app. A student who still has to onboard goes back to
  //    mrchikoo.com/app; a logged-out visitor goes to mrchikoo.com.
  // Only when the session is in the shared .mrchikoo.com cookie (authStorage.ts), so a
  // browser that blocks cookies just stays where it is instead of losing its login.
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (typeof window === 'undefined' || isRestoringSession) return;
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(window.location.search);
    const statusKnown = !sessionUser || isOnboardingComplete || (isProfileReady && dataLoaded);
    if (!statusKnown) return;

    // Loop breaker: a hop that just came from the other host never bounces straight back.
    // Read once per page load (the param is stripped below, and this effect re-runs).
    const cameFrom = INITIAL_HOST_HOP_FROM;
    if (params.get('from') === 'main' || params.get('from') === 'learn') {
      params.delete('from');
      const qs = params.toString();
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
    }

    if (isMainHostWeb()) {
      if (path !== '/app' || !sessionUser || !isOnboardingComplete) return;
      if (cameFrom === 'learn') return; // learn.mrchikoo.com just sent us here to onboard
      // Only move to learn.mrchikoo.com when the SERVER agrees onboarding is done: learn has its own
      // localStorage, so a local-only marker here would get the student bounced straight back.
      if (!isOnboardingConfirmedOnServer) return;
      if (showAITest || showWelcomeCinematic) return; // test / certificate step still open
      if (params.get('open') === 'certificate' || params.get('open') === 'planner-offer') return;
      if (stayOnMainForPlannerRef.current) return; // paying for the planner here
      if (stayOnMainForCertificateRef.current && view === 'profile') return; // paying for the certificate here
      if (!hasStoredAuthSession()) return;
      goToLearnApp();
      return;
    }

    if (isLearnHostWeb()) {
      if (!sessionUser) {
        if (path === '/' || path === '/app' || path === '/landing' || path === '/home') {
          // No session here: drop the stale "logged in" hint and tell mrchikoo.com not to send us back (loop breaker).
          setSharedLoggedIn(false);
          goToMainSite('/?from=learn');
        }
        return;
      }
      if (cameFrom === 'main') return; // mrchikoo.com just sent us here: never bounce straight back
      if (!isOnboardingComplete && hasStoredAuthSession()) goToMainSite('/app?from=learn');
    }
  }, [isRestoringSession, sessionUser, isOnboardingComplete, isOnboardingConfirmedOnServer, isProfileReady, dataLoaded, showAITest, showWelcomeCinematic, view, currentPath]);

  // If visitor is browsing public SEO curriculum, features, or knowledge hub routes
  if (isSeoPath(currentPath)) {
    return (
      <div 
        className="fixed inset-0 w-full h-full bg-[#FAF9F5] text-slate-800 selection:bg-amber-400 selection:text-slate-900 overflow-y-auto overflow-x-hidden overscroll-y-contain z-10"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <Suspense fallback={null}>
        <SeoPageRouter
          dynamicModules={adventureModules.length > 0 ? adventureModules : AI_CURRICULUM}
          onLaunchApp={(target) => {
            window.history.pushState(null, '', '/');
            navigateTo('/');
            if (target?.view) {
              setView(target.view as any);
            }
            if (target?.unitId || target?.lessonId) {
              const allLessons = (adventureModules.length > 0 ? adventureModules : AI_CURRICULUM).flatMap(m => m.lessons || []);
              const targetLesson = allLessons.find(l => l.id === target.lessonId || (target.unitId && l.id.startsWith(target.unitId)));
              if (targetLesson) {
                openLessonWithPreload(targetLesson);
              }
            }
          }}
        />
        </Suspense>
      </div>
    );
  }

  // Unified single-root application render:
  // 1. SplashScreen overlays everything at z-[999999] while loading
  // 2. Either AuthScreen or the complete Learning Path shell is rendered underneath from the very start
  // 3. When splash reaches 100% and isReady, it fades out instantly with zero layout re-mounting or spinner
  const isCheckingUserStatus = !isRestoringSession && !!sessionUser && !isOnboardingComplete && (!isProfileReady || !dataLoaded);
  const showAuthView = !isRestoringSession && !isCheckingUserStatus && (!sessionUser || !isOnboardingComplete);

  // =========================================================================
  // DESKTOP-FIRST ENTRY & PLATFORM ROUTING
  // -------------------------------------------------------------------------
  // Routing specification:
  // 1. /landing or /home -> New Chikoo Landing Page (Navbar, Hero, Features, etc.)
  // 2. /signup or /login -> AuthScreen (direct signup / login flow)
  //    - If user cache exists in localStorage: Loading screen -> App opens directly!
  //    - If no cache exists: Shows AuthScreen in signup or login mode
  // =========================================================================
  const cleanPath = currentPath.toLowerCase().split('?')[0].replace(/\/+$/, '') || '/';

  const hasLocalUserCache = useMemo(() => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
    try {
      if (sessionUser && sessionUser.trim().length > 0) return true;
      if (hasStoredAuthSession()) return true; // session in the shared .mrchikoo.com cookie
      const savedUser = localStorage.getItem('CHIKOO_SESSION_USER');
      if (savedUser && savedUser.trim().length > 0) return true;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.startsWith('sb-') && k.endsWith('-auth-token')) {
          const val = localStorage.getItem(k);
          if (val && val.includes('access_token')) return true;
        }
        if (k.startsWith('chikoo_onboarding_completed_') || k.startsWith('CHIKOO_LESSON_PROGRESS_')) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }, [sessionUser]);

  // Android app: never the marketing landing page. Logged-out users get login/signup, logged-in users the app.
  const inAndroidApp = isAndroidApp();
  const isLandingRoute = cleanPath === '/landing' || cleanPath === '/home';
  const shouldShowLandingPage = !inAndroidApp && (isLandingRoute || (cleanPath === '/' && !hasLocalUserCache));

  // Live sites: the landing page is the website (web/), never the old in-app copy below, which now only
  // shows on localhost and the internal preview. On learn, the two-hosts effect above moves logged-out visitors.
  if (shouldShowLandingPage && (isMainHostWeb() || isLearnHostWeb())) {
    return <GoToWebsite ready={isMainHostWeb() || (!isRestoringSession && !!sessionUser)} />;
  }

  if (shouldShowLandingPage) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div className="fixed inset-0 w-full h-full bg-[#FCFDFE]" />}>
          <DesktopLandingPage
            onStartAdventure={() => {
              if (!showAuthView && hasLocalUserCache && sessionUser) {
                // Existing user already logged in -> Go straight into App!
                navigateTo('/app');
              } else {
                // New user -> Go to Signup flow
                navigateTo('/signup');
              }
            }}
            onSignIn={() => {
              navigateTo('/login');
            }}
            onContinueToApp={() => {
              // Existing user -> Go straight into App!
              navigateTo('/app');
            }}
            isAuthenticated={!showAuthView && !isCheckingUserStatus && !!sessionUser}
            username={username || sessionUser || 'Explorer'}
            onNavigateSeo={(path) => navigateTo(path)}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Invite link from an email or a school/class share: preview, sign in, accept (see features/invite).
  const inviteToken = inviteTokenFromPath(currentPath);
  if (inviteToken) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <InvitePage
            key={inviteToken}
            token={inviteToken}
            onGoToApp={() => navigateTo('/app')}
            onSignInWithEmail={() => navigateTo('/login')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Org admin / principal / teacher dashboard (pyramid hierarchy). RLS decides what each person sees.
  if (cleanPath === '/dashboard') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <StaffDashboardPage onBack={() => navigateTo('/app')} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // World 2 Lesson 1.8: gallery of apps kids shipped (admins also get the Review tab).
  if (cleanPath === '/showcase') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <ShowcasePage
            isAdmin={isDbAdmin}
            onBuild={() => navigateTo('/app')}
            onBack={() => navigateTo(hasLocalUserCache ? '/app' : '/')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Chikoo Talk live voice page (P4 shell, gated behind feature flag for entry button)
  if (cleanPath === '/chikoo') {
    // The internal Vercel link leaked (20 Dec 2026): /chikoo is closed there, send people to the real app.
    if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
      window.location.replace('https://learn.mrchikoo.com');
      return null;
    }
    return (
      <ErrorBoundary>
        <Suspense fallback={null}>
          <ChikooTalkPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Team-only school test. Anyone who is not profiles.is_team_member sees a 404 (URL unchanged).
  if (cleanPath === '/school-test') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div className="fixed inset-0 z-[999] bg-[#FFFDF5]" />}>
          <TeamOnlyRoute
            isRestoringSession={isRestoringSession}
            onGoHome={() => navigateTo(hasLocalUserCache ? '/app' : '/')}
          >
            <SchoolTestPage onExit={() => navigateTo('/app')} />
          </TeamOnlyRoute>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The /test animation playground is a dev/Deployment-preview tool only. On the live sites
  // (mrchikoo.com, learn.mrchikoo.com) and in the Android app, /test is always the kids' AI test.
  const isLiveHost = typeof window !== 'undefined' && ['mrchikoo.com', 'www.mrchikoo.com', 'learn.mrchikoo.com'].includes(window.location.hostname);
  const playgroundAllowed = !isLiveHost && !isAndroidApp();
  if (playgroundAllowed && cleanPath === '/test' && !showAITest && new URLSearchParams(window.location.search).get('mode') !== 'ai') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <AnimationsPlayground
            onBackToApp={() => navigateTo('/app')}
            onOpenAITest={() => setShowAITest(true)}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (showAITest || cleanPath === '/test') {
    const cleanEmail = (sessionUser || (typeof localStorage !== 'undefined' ? localStorage.getItem('CHIKOO_SESSION_USER') : null) || 'explorer@chikoo.ai').toLowerCase().trim();
    const currentName = username || (typeof localStorage !== 'undefined' ? localStorage.getItem(`CHIKOO_USER_NICKNAME_${cleanEmail}`) : '') || cleanEmail.split('@')[0];
    return (
      <ErrorBoundary>
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <div className="fixed inset-0 w-full h-full bg-[#FFFDF5] text-[#172033] bg-dots-pattern overflow-y-auto z-[999]">
            {!certResult ? (
              <AITestView
                user={{
                  name: currentName,
                  email: cleanEmail,
                }}
                onFinishTest={(result) => {
                  // Count this test in the DB (score checked + role derived server-side). Never blocks the flow.
                  recordQuizAttempt(result.correctCount, result.totalQuestions);
                  localStorage.setItem(`chikoo_ai_test_done_${cleanEmail}`, 'true');
                  localStorage.setItem(`chikoo_ai_test_result_${cleanEmail}`, JSON.stringify(result));
                  setCertIdentity(null);
                  setCertResult(result);
                }}
                onExit={() => {
                  localStorage.setItem(`chikoo_ai_test_done_${cleanEmail}`, 'true');
                  setShowAITest(false);
                  setView('home');
                  navigateTo('/app');
                }}
              />
            ) : (
              <CertificatePaywallScreen
                email={cleanEmail}
                result={certResult}
                identity={certIdentity}
                fallbackName={currentName}
                onIdentityConfirmed={(identity) => {
                  // Confirmed name becomes the player name everywhere
                  setUsername(identity.name);
                  try {
                    localStorage.setItem(`chikoo_cert_identity_done_${cleanEmail}`, 'true');
                  } catch (_) {}
                  setCertIdentity(identity);
                }}
                onContinue={() => {
                  markCertificateFlowDone(cleanEmail);
                  setCertResult(null);
                  setCertIdentity(null);
                  setShowAITest(false);
                  setView('home');
                  navigateTo('/app');
                }}
                onSkip={() => {
                  // Patch 4: the "Do you really wanna skip?" dialog now sits in front of this (skipped_at is saved there)
                  // TODO(Patch 4, item 7 'return later'): add a "Get your certificate" entry on home/profile that re-sets
                  // certResult/certIdentity from localStorage (chikoo_ai_test_result_{email}, chikoo_cert_identity_{email}).
                  // Skipped for now: it touches the profile/home screens.
                  markCertificateFlowDone(cleanEmail);
                  setCertResult(null);
                  setCertIdentity(null);
                  setShowAITest(false);
                  setView('home');
                  navigateTo('/app');
                }}
              />
            )}
          </div>
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (cleanPath === '/login' || cleanPath === '/signup') {
    if (isRestoringSession || isCheckingUserStatus) {
      return (
        <ErrorBoundary>
          <ChikooReachingLoader fullScreen={true} />
        </ErrorBoundary>
      );
    }
    if (!showAuthView && hasLocalUserCache) {
      // Existing user session already exists -> Direct into App!
      navigateTo('/app');
    } else {
      return (
        <ErrorBoundary>
          <div className="fixed inset-0 w-full h-full bg-slate-900 overflow-y-auto">
            <Suspense fallback={<div className="fixed inset-0 bg-slate-950" />}>
              <AuthScreen 
                key={cleanPath}
                initialMode={cleanPath === '/login' ? 'login' : 'signup'}
                onLoginSuccess={(email, isNew) => {
                  handleLoginSuccess(email, isNew);
                }} 
                onboardingEmail={sessionUser || undefined}
                onBackToLanding={inAndroidApp ? undefined : () => navigateTo('/landing')}
              />
            </Suspense>
          </div>
        </ErrorBoundary>
      );
    }
  }

  if (cleanPath === '/' || cleanPath === '/app' || cleanPath.startsWith('/app') || (inAndroidApp && isLandingRoute)) {
    if (isRestoringSession || isCheckingUserStatus) {
      return (
        <ErrorBoundary>
          <ChikooReachingLoader fullScreen={true} />
        </ErrorBoundary>
      );
    }
    const isHandingOffToLearnApp =
      typeof window !== 'undefined' &&
      isMainHostWeb() &&
      cleanPath === '/app' &&
      window.location.pathname.toLowerCase().replace(/\/+$/, '') === '/app' &&
      !!sessionUser &&
      isOnboardingComplete &&
      isOnboardingConfirmedOnServer &&
      INITIAL_HOST_HOP_FROM !== 'learn' &&
      !showAITest &&
      !showWelcomeCinematic &&
      new URLSearchParams(window.location.search).get('open') !== 'certificate' &&
      new URLSearchParams(window.location.search).get('open') !== 'planner-offer' &&
      !stayOnMainForPlannerRef.current &&
      !(stayOnMainForCertificateRef.current && view === 'profile') &&
      hasStoredAuthSession();
    if (isHandingOffToLearnApp) {
      return (
        <ErrorBoundary>
          <ChikooReachingLoader fullScreen={true} />
        </ErrorBoundary>
      );
    }
    if (showAuthView || !hasLocalUserCache) {
      return (
        <ErrorBoundary>
          <div className="fixed inset-0 w-full h-full bg-slate-900 overflow-y-auto">
            <Suspense fallback={<div className="fixed inset-0 bg-slate-950" />}>
              <AuthScreen 
                initialMode={cleanPath === '/login' ? 'login' : 'signup'}
                onLoginSuccess={(email, isNew) => {
                  handleLoginSuccess(email, isNew);
                }} 
                onboardingEmail={sessionUser || undefined}
                onBackToLanding={inAndroidApp ? undefined : () => navigateTo('/landing')}
              />
            </Suspense>
          </div>
        </ErrorBoundary>
      );
    }
  }

  if (localCurriculumError) {
    return (
      <ErrorView 
        title="Chikoo failed to Load!"
        error={localCurriculumError}
        onRetry={() => window.location.reload()}
        isFullScreen={true}
      />
    );
  }

  return (
    <ErrorBoundary>
      {/* 1. Chikoo unified splash screen overlay driven by real readiness metrics */}
      <AnimatePresence>
        {showAppSplash && (
          <SplashScreen
            key="chikoo-splash"
            progress={splashProgress}
            statusText={splashStatusText}
            isReady={isSplashReady}
            onFinish={() => {
              bootMark('splash:hidden');
              bootMeasure('boot-to-splash-hide', 'boot:start', 'splash:hidden');
              bootSummary();
              setShowAppSplash(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* 2. Sub-surface content pre-rendered and painted beneath the splash */}
      {isAdminActive ? (
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <AdminPanel 
            onClose={() => {
              setIsAdminActive(false);
              if (window.location.hash.toLowerCase().includes('admin')) {
                window.location.hash = '';
              }
            }} 
            currentUserEmail={sessionUser || 'admin@chikoo.ai'} 
            isDbAdmin={isDbAdmin}
            onProfileUpdated={handleProfileUpdatedOutside} 
          />
        </Suspense>
      ) : isCheckingUserStatus ? (
        <ChikooReachingLoader fullScreen={true} />
      ) : showAuthView ? (
        <Suspense fallback={<ChikooReachingLoader fullScreen={true} />}>
          <AuthScreen 
            initialMode={cleanPath === '/login' ? 'login' : 'signup'}
            onLoginSuccess={handleLoginSuccess} 
            onboardingEmail={sessionUser || undefined}
          />
        </Suspense>
      ) : (
        <>
          <AnimatePresence>
            {isAdminActive && (
              <Suspense fallback={null}>
                <AdminPanel 
                  onClose={() => setIsAdminActive(false)} 
                  currentUserEmail={sessionUser} 
                  isDbAdmin={isDbAdmin} 
                  onProfileUpdated={handleProfileUpdatedOutside} 
                />
              </Suspense>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {isSchoolAdminActive && isSchoolAccount && schoolInfo && schoolInfo.status === 'active' && (
              <Suspense fallback={null}>
                <SchoolAdminDashboard 
                  school={schoolInfo} 
                  onClose={() => {
                    setIsSchoolAdminActive(false);
                    if (window.location.hash.includes('school')) {
                      window.location.hash = '';
                    }
                  }} 
                  onNotification={(msg, type) => {
                    if (triggerCelebration) {
                      triggerCelebration('quest_complete', { title: msg, description: type === 'error' ? 'School Alert' : 'School Update' });
                    }
                  }} 
                />
              </Suspense>
            )}
          </AnimatePresence>
          <div id="app-frame" className={`relative w-full max-w-[430px] h-[100dvh] sm:h-[844px] lg:max-w-none lg:w-screen lg:h-screen lg:my-0 lg:rounded-none lg:border-0 overflow-hidden flex flex-col lg:flex-row mx-auto sm:shadow-sm sm:rounded-3xl sm:my-4 border-0 sm:border transition-colors duration-300 ${
            (view as string) === 'rewards_store' || (view as string) === 'rewards'
              ? 'bg-black border-slate-900 sm:border-slate-800'
              : view === 'home'
                ? 'bg-transparent border-slate-200/50 dark:border-slate-800'
                : isDarkMode
                  ? 'bg-[#191919] border-slate-800 sm:border-slate-800 text-slate-100'
                  : 'bg-white ambient-ai-gradient sm:border-slate-200/50'
          }`}>
            {/* 1. DESKTOP LEFT SIDEBAR (ALWAYS OPEN ON DESKTOP) */}
            {isLargeScreen && (
            <Suspense fallback={<div className="hidden lg:flex lg:w-64 xl:w-72 shrink-0" />}>
            <DesktopLeftSidebar
              view={view}
              setView={setView}
              username={sessionUser || 'Space Cadet'}
              selectedAvatarId={selectedAvatarId}
              spaceTitle={`Rank #${userRank}`}
              isDbAdmin={isDbAdmin}
              onAdminClick={() => setIsAdminActive(true)}
              isSchoolAccount={isSchoolAccount}
              schoolInfo={schoolInfo}
              onOpenSchoolAdmin={() => navigateTo('/dashboard')}
              onSignOutClick={() => setShowSignOutConfirm(true)}
              hasUnclaimedDailyChallenge={DAILY_CHALLENGES.some(dc => !completedLessons.includes(dc.id))}
              hasUnclaimedDailyChest={!isSameISTDay(lastChestClaimedAt)}
              onVisitLanding={() => navigateTo('/')}
              className="hidden lg:flex lg:w-64 xl:w-72 shrink-0"
            />
            </Suspense>
            )}

            {/* 2. CENTER STAGE (HERO LEARNING PATH / ACTIVE VIEW) */}
            <div className="flex-1 min-w-0 h-full flex flex-col relative overflow-hidden">
              {!activeLesson && <CelebrationOverlay />}
              {showGlobalConfetti && (
                <Suspense fallback={null}>
                  <ConfettiEffect active={showGlobalConfetti} onComplete={hideGlobalConfetti} />
                </Suspense>
              )}
              
              <motion.div 
                className="flex-1 flex flex-col overflow-hidden relative w-full h-full"
                animate={{
                  scale: (activeCelebration && !activeLesson) ? 0.985 : 1,
                  filter: (activeCelebration && !activeLesson) ? 'blur(3.5px) saturate(0.8)' : 'none'
                }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
        
        {/* Custom state-based Sign Out Confirmation Dialog (handles iframe constraints perfectly) */}
        <AnimatePresence>
          {showSignOutConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[500] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="w-full max-w-[320px] bg-white rounded-3xl border border-slate-200 p-6 text-center shadow-2xl relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 to-pink-500" />
                
                <div className="w-14 h-14 bg-rose-50 border border-rose-100 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 mt-1">
                  <LogOut size={28} className="translate-x-0.5" />
                </div>

                <h3 className="text-lg font-display font-black text-slate-800 mb-1.5 leading-tight">
                  Sign Out of Space Hub?
                </h3>
                <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                  You are currently logged in as <span className="font-semibold text-slate-700 font-mono text-[10px] break-all">{sessionUser}</span>. Are you sure you want to end your space session?
                </p>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={async () => {
                      soundManager.play('click');
                      await logout();
                      setIsProfileReady(false);
                      progressService.clear();
                      setIsDbAdmin(false);
                      setShowSignOutConfirm(false);
                      if (window.innerWidth >= 1024) {
                        window.history.pushState(null, '', '/');
                        navigateTo('/');
                      }
                    }}
                    className="w-full bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white font-black uppercase text-[10px] tracking-wider py-3 px-4 rounded-xl transition-all shadow-[0_4px_12px_rgba(239,68,68,0.2)] hover:shadow-none"
                  >
                    Yes, Sign Out
                  </button>
                  <button
                    onClick={() => {
                      soundManager.play('click');
                      setShowSignOutConfirm(false);
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase text-[10px] tracking-wider py-3 px-4 rounded-xl transition-all"
                  >
                    Stay in Hub
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {isDbAdmin && view !== 'home' && view !== 'planner' && (
          <button
            onClick={() => {
              soundManager.play('complete');
              setIsAdminActive(true);
            }}
            className="absolute top-4 right-4 z-[350] bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black text-[9px] px-3 py-1 rounded-full shadow-[0_4px_12px_rgba(124,58,237,0.35)] border border-violet-400/20 uppercase tracking-wider flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-2.5 h-2.5 text-amber-300 fill-current animate-pulse" />
            Creator Mode
          </button>
        )}
        {!isInBattleRecap && !activeLesson && !isPracticeActivityActive && !activeCelebration && !isQuestDetailsOpen && view !== 'arena' && view !== 'knowledge-arena' && view !== 'profile' && view !== 'planner' && (view as string) !== 'rewards_store' && (view as string) !== 'rewards' && (() => {
          const activeRank = getRankFromTrophies(trophies);
          return (
            <Header 
              xp={xp} weeklyXp={weeklyXp} 
              gems={gems}
              rank={userRank}
              charging={energy} 
              nextChargingIn={headerNextEnergyIn} 
              onRefillRequest={refillEnergy}
              isRegenerating={isRegeneratingEnergy}
              avatarId={selectedAvatarId}
              onProfileClick={handleHeaderProfileClick}
              streak={streak}
              isPracticeView={(view as string) === 'practice'}
              activeRankName={activeRank.name}
              worlds={visibleWorlds}
              selectedWorldId={selectedWorldId}
              userWorldProgress={displayWorldProgress}
              onSelectWorld={setSelectedWorldId}
              isOffline={isOffline}
              isSlowConnection={isSlowConnection}
              justReconnected={justReconnected}
            />
          );
        })()}

        <main className="flex-1 overflow-hidden relative z-10">
          {/* AnimatePresence's direct child must be the keyed view so exit animations run on tab switch. */}
          <Suspense fallback={<ChikooReachingLoader fullScreen={false} />}>
            <AnimatePresence mode="wait">
              {renderView()}
            </AnimatePresence>
          </Suspense>
        </main>

        {/* Lesson Session Overlay */}
        <AnimatePresence>
          {activeStudyLesson && (
            <LessonStudyHub
              lessonId={activeStudyLesson.id}
              lessonTitle={activeStudyLesson.title}
              lessonDescription={activeStudyLesson.description}
              onClose={() => setActiveStudyLesson(null)}
              onEarnXp={async (amt, kind) => {
                try {
                  const res = await rewardService.grantReward({
                    claimId: `studyhub_${activeStudyLesson.id}_${kind}`,
                    amount: 0,
                    xpReward: amt,
                    rewardType: 'studyhub'
                  });
                  if (res?.granted) {
                    if (typeof res.xp === 'number') {
                      setXp(res.xp);
                    }
                    if (typeof res.weekly_xp === 'number') {
                      setWeeklyXp(res.weekly_xp);
                    }
                  }
                  return Boolean(res?.granted || res?.alreadyClaimed);
                } catch (err) {
                  console.error("Error granting studyhub reward:", err);
                  return false;
                }
              }}
              onStartQuiz={() => {
                const lessonId = activeStudyLesson.id;
                let lessonObject: Lesson | null = null;
                
                // Search in pre-defined curriculum first
                for (const module of AI_CURRICULUM) {
                  const found = module.lessons.find(l => l.id === lessonId);
                  if (found) {
                    lessonObject = { ...found };
                    break;
                  }
                }
                
                // If not found, look inside dynamically generated customLessons state
                if (!lessonObject && (window as any).customLessonsArray) {
                  const found = (window as any).customLessonsArray.find((l: any) => l.id === lessonId);
                  if (found) {
                    lessonObject = { ...found };
                  }
                }
                
                if (lessonObject) {
                  openLessonWithPreload(lessonObject);
                }
                setActiveStudyLesson(null);
              }}
            />
          )}

          {/* Cinematic Game-Style Cloud Transition */}
          <AnimatePresence>
            {loadingLesson && (
              <Suspense key={`loading_${loadingLesson.id}`} fallback={null}>
              <LessonTransition
                lessonId={loadingLesson.id}
                lesson={loadingLesson}
                onReady={(fullLesson) => {
                  setLessonAttempt(0);
                  setActiveLesson(fullLesson);
                }}
                onFinished={() => {
                  setLoadingLesson(null);
                }}
                onCancel={() => {
                  setLoadingLesson(null);
                }}
              />
              </Suspense>
            )}
          </AnimatePresence>

          {/* Active Lesson Session */}
          <AnimatePresence mode="wait">
            {activeLesson && (
              <motion.div
                key={`lesson_${activeLesson.id}_${lessonAttempt}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 z-[400]"
              >
                <LessonSession 
                  lesson={activeLesson}
                  performance={userPerformance}
                  onClose={() => {
                    setActiveLesson(null);
                    setLoadingLesson(null);
                    setLessonAttempt(0);
                  }}
                  onRetryLesson={() => {
                    autoSavedLessonAttemptRef.current = null;
                    setLessonAttempt(a => a + 1);
                  }}
                  onAutoSave={(earnedXp, acc, st) => handleLessonComplete(earnedXp, acc, st, { persistOnly: true })}
                  onComplete={handleLessonComplete}
                  onStreakRestore={handleRestoreEnergy}
                  onQuestionAnswered={(correct) => {
                    const lid = String(activeLesson?.id || '');
                    const isFreeReplay =
                      lid === 'recharge_quest' ||
                      lid.startsWith('practice') ||
                      completedLessons.some(id => String(id).toLowerCase() === lid.toLowerCase());
                    if (!isFreeReplay) {
                      handleQuestionAnswered(correct);
                    }
                  }}
                  skipHeartCheck={(() => {
                    const lid = String(activeLesson?.id || '');
                    return lid === 'recharge_quest' ||
                      lid.startsWith('practice') ||
                      completedLessons.some(id => String(id).toLowerCase() === lid.toLowerCase());
                  })()}
                  isReplay={(() => {
                    const lid = String(activeLesson?.id || '');
                    return lid === 'recharge_quest' ||
                      lid.startsWith('practice') ||
                      completedLessons.some(id => String(id).toLowerCase() === lid.toLowerCase());
                  })()}
                  isLessonCompletedBefore={completedLessons.some(id => String(id).toLowerCase() === String(activeLesson?.id || '').toLowerCase())}
                  onRefillEnergy={() => setShowEnergyRefillModal(true)}
                  canSkip={canBypassLocks}
                  energy={energy}
                  nextEnergyIn={nextEnergyIn}
                />
              </motion.div>
            )}
          </AnimatePresence>


        </AnimatePresence>

        {/* Charging Restoration Animation */}
        <AnimatePresence>
          {chargingAnimation && (
            <motion.div
              key={chargingAnimation.id}
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: -150, scale: 1.1 }}
              exit={{ opacity: 0, scale: 1.2, transition: { duration: 0.2 } }}
              className="absolute left-1/2 -translate-x-1/2 bottom-0 z-[600] pointer-events-none"
            >
              <div className="bg-emerald-500 text-white px-8 py-4 rounded-full font-display font-black shadow-[0_8px_20px_rgba(16,185,129,0.3)] border-4 border-white flex items-center justify-center gap-3 whitespace-nowrap">
                <Zap className="w-6 h-6 fill-current text-white" />
                <span className="text-xl uppercase tracking-tight">{chargingAnimation.text}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Standard Bottom Navigation Bar (Mobile / Tablet Only) */}
        <div style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }} className={`fixed left-4 right-4 sm:left-auto sm:right-auto sm:w-[360px] sm:mx-auto z-[399] transition-all duration-300 ${
          isInBattleRecap || activeLesson || isPracticeActivityActive || activeCelebration || isQuestDetailsOpen || view === 'planner' || ((view === 'arena' || view === 'knowledge-arena' || view === 'practice') && arenaInMatch) ? 'translate-y-20 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        } pointer-events-none lg:hidden`}>
          {(() => {
            const isRewardsView = (view as string) === 'rewards_store' || (view as string) === 'rewards';
            return (
              <nav 
                className={`w-full rounded-full border transition-colors duration-300 pointer-events-auto backdrop-blur-2xl shadow-2xl overflow-hidden ${
                  isRewardsView
                    ? 'bg-black/90 border-white/[0.15] shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                    : isDarkMode
                      ? 'bg-[#172033]/95 border-[rgba(226,232,240,0.14)] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                      : 'bg-white/70 border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.1)]'
                }`}
              >
                <div className="w-full max-w-md mx-auto h-[62px] grid grid-cols-6 items-stretch justify-items-center relative px-1">
              {/* 1. Home Button */}
              <button 
                id="tour-home"
                onClick={() => {
                  setView('home');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {view === 'home' && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDarkMode
                          ? 'bg-sky-400/20 border border-sky-400/40 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                          : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <motion.img 
                    src={homeIcon} 
                    alt="Home" 
                    className="w-[28px] h-[28px] object-contain"
                    animate={view === 'home' ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  />
                </div>
              </button>

              {/* 2. Battle Arena / Practice Button */}
              <button 
                id="tour-practice"
                onClick={() => {
                  setView('arena');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {(view === 'practice' || view === 'arena' || view === 'knowledge-arena') && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDarkMode
                          ? 'bg-sky-400/20 border border-sky-400/40 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                          : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <div className="relative">
                    <motion.img 
                      src={practiceIcon} 
                      alt="Battle Arena" 
                      className="w-[28px] h-[28px] object-contain"
                      animate={(view === 'practice' || view === 'arena' || view === 'knowledge-arena') ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    />
                  </div>
                </div>
              </button>

              {/* 3. Leagues/Leaderboard Button */}
              <button 
                id="tour-leaderboard"
                onClick={() => {
                  setView('leaderboard');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {view === 'leaderboard' && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDarkMode
                          ? 'bg-sky-400/20 border border-sky-400/40 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                          : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <motion.img 
                    src={ranksIcon} 
                    alt="Ranks" 
                    className="w-[28px] h-[28px] object-contain"
                    animate={view === 'leaderboard' ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  />
                </div>
              </button>

              {/* 4. Rewards Button */}
              <button 
                id="tour-rewards"
                onClick={() => {
                  setView('rewards_store');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {(view as string) === 'rewards_store' && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isRewardsView 
                          ? 'bg-purple-600/30 border border-purple-400/50 shadow-[0_0_12px_rgba(168,85,247,0.35)]' 
                          : isDarkMode
                            ? 'bg-purple-500/20 border border-purple-400/40 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                            : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <motion.img 
                    src={rewardsIcon} 
                    alt="Rewards" 
                    className="w-[28px] h-[28px] object-contain"
                    animate={(view as string) === 'rewards_store' ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  />
                </div>
              </button>

              {/* 5. Quests Button */}
              <button 
                id="tour-quests"
                onClick={() => {
                  setView('quests');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {view === 'quests' && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDarkMode
                          ? 'bg-sky-400/20 border border-sky-400/40 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                          : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <div className="relative">
                    <motion.img 
                      src={questIcon} 
                      alt="Quests" 
                      className="w-[28px] h-[28px] object-contain"
                      animate={view === 'quests' ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    />
                    {!dailyChestClaimed && view !== 'quests' && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-pink-500 rounded-full ring-2 ring-white animate-pulse z-10" />
                    )}
                  </div>
                </div>
              </button>

              {/* 6. Profile Button */}
              <button 
                id="tour-profile"
                onClick={() => {
                  setView('profile');
                  soundManager.play('click');
                }}
                className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
              >
                <div className="relative flex flex-col items-center justify-center rounded-full w-[86%] h-[44px] transition-all duration-200">
                  {view === 'profile' && (
                    <motion.div
                      layoutId="navActiveBg"
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDarkMode
                          ? 'bg-purple-400/20 border border-purple-400/40 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                          : 'bg-sky-500/10 border border-sky-400/20 shadow-[0_2px_8px_rgba(14,165,233,0.06)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                    />
                  )}
                  
                  <motion.img 
                    src={myLeaderboardPhoto(navProfile?.avatar_url) || avatarIcon} 
                    alt="Profile" 
                    referrerPolicy="no-referrer"
                    onError={(e) => { const img = e.currentTarget as HTMLImageElement; if (!img.src.includes('avatar')) img.src = avatarIcon; }}
                    className={`w-[28px] h-[28px] rounded-full ${myLeaderboardPhoto(navProfile?.avatar_url) ? 'object-cover ring-2 ring-white/80' : 'object-contain'}`}
                    animate={view === 'profile' ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  />
                  {friendUnread > 0 && (
                    <span className="absolute top-0.5 right-[22%] min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-[#191919]">
                      {friendUnread > 9 ? '9+' : friendUnread}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </nav>
            );
          })()}
        </div>

        {/* PWA 1-Tap Install Banner for Android / Desktop / Safari */}
        <PWAInstallPrompt />
        <XpCapNotice />

        {/* Post-Signup Fullscreen Chikoo Cinematic Moment */}
        <AnimatePresence>
          {showWelcomeCinematic && (
            <Suspense fallback={null}>
              <ChikooCinematicModal
                videoId="piyTaGRJp7s"
                onComplete={handleWelcomeVideoComplete}
                onSkip={handleWelcomeVideoComplete}
                allowSkip={true}
              />
            </Suspense>
          )}
        </AnimatePresence>

        </motion.div>
      </div>

      {/* 3. DESKTOP RIGHT SIDEBAR (REWARDS + QUESTS ON HOME SCREEN) */}
      {isLargeScreen && (view === 'home' || view === 'leaderboard') && (
        <Suspense fallback={<div className="hidden lg:flex lg:w-[320px] xl:w-[360px] shrink-0" />}>
        <DesktopRightPanel
          gems={gems}
          streak={streak}
          energy={energy}
          xp={xp}
          weeklyXp={weeklyXp}
          userRank={userRank}
          leaderboardData={weeklyLeaderboard}
          accuracy={accuracy}
          completedCount={completedLessons.length}
          bestAnswerStreak={bestAnswerStreak}
          lastChestClaimedAt={lastChestClaimedAt}
          onClaimGems={handleClaimGems}
          onClaimChest={handleClaimDailyChest}
          setView={setView}
          onOpenCookieWheel={openCookieWheelModal}
          onRefillEnergy={openEnergyRefillModal}
          className="hidden lg:flex lg:w-[320px] xl:w-[360px] shrink-0"
        />
        </Suspense>
      )}

      {/* Lucky Cookie Wheel Modal */}
      <AnimatePresence>
        {showCookieWheelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[650] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => { if (!isWheelSpinning) setShowCookieWheelModal(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative max-w-lg w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {!isWheelSpinning && (
                <button
                  type="button"
                  aria-label="Close Lucky Cookie Wheel"
                  onClick={() => setShowCookieWheelModal(false)}
                  className="absolute -top-3 -right-3 z-50 w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-lg flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              )}
              <Suspense fallback={<div className="text-white text-center py-8 font-black">Loading Wheel...</div>}>
                <CookieWheel
                  title="Lucky Cookie Wheel"
                  subtitle="Spin to win bonus rewards!"
                  showInternalModal={true}
                  onSpinStart={() => setIsWheelSpinning(true)}
                  onClaimReward={async (amount) => {
                    const spinRef = generateSpinReference();
                    const claimRes = await rewardService.claimWheelSpin(spinRef, amount);
                    if (claimRes.granted) {
                      setGems(claimRes.newBalance);
                      // Queued behind the "Lucky Wheel!" celebration; flies once the HUD is back
                      flyCookiesToHud(amount);
                      soundManager.play('complete');
                      // Use a non-chest trigger: 'reward_box_opened' renders the tap-to-open chest UI,
                      // which is wrong for a wheel win (cookies are already granted).
                      triggerCelebration('challenge_complete', {
                        heading: 'Lucky Wheel!',
                        title: 'Lucky Wheel Spin!',
                        description: 'Fortune smiles upon your cosmic journey!',
                        rewardText: `+${amount} Cookies 🍪 Won!`,
                        cookiesEarned: amount,
                        claimId: `wheel_spin_${spinRef}`
                      });
                    }
                    setIsWheelSpinning(false);
                    setShowCookieWheelModal(false);
                  }}
                />
              </Suspense>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLessonLimitModal && (
          <DailyLessonLimitModal
            onClose={() => setShowLessonLimitModal(false)}
            onPractice={() => { setShowLessonLimitModal(false); setView('practice'); }}
          />
        )}
      </AnimatePresence>

      {/* Energy / Hearts Refill Modal */}
      <AnimatePresence>
        {showEnergyRefillModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[650] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            onClick={() => {
              setShowEnergyRefillModal(false);
              if (activeLesson && energy <= 0) {
                setActiveLesson(null);
                setLoadingLesson(null);
                setView('home');
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative max-w-md w-full bg-slate-900 border-2 border-rose-500/40 rounded-3xl p-6 text-center text-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-3xl shadow-inner">
                ❤️
              </div>

              <h3 className="text-2xl font-black text-rose-300 tracking-wide mb-2">
                Out of Hearts!
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-6 font-medium">
                You ran out of hearts (<span className="text-rose-400 font-bold">{Math.min(5, Math.ceil(energy / 5))} / 5 ❤️</span>)!
                Refill your hearts with cookies to continue learning, or review completed lessons for free!
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    refillEnergy();
                  }}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-black text-base shadow-lg shadow-rose-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Heart className="w-5 h-5 fill-white" />
                  <span>Refill Hearts (500 Cookies)</span>
                </button>

                <button
                  onClick={() => {
                    setShowEnergyRefillModal(false);
                    if (activeLesson) {
                      setActiveLesson(null);
                      setLoadingLesson(null);
                    }
                    setView('home');
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-bold text-sm border border-slate-700 active:scale-98 transition-all cursor-pointer"
                >
                  📚 Review Completed Lessons (Free)
                </button>
              </div>

              <button
                onClick={() => {
                  setShowEnergyRefillModal(false);
                  if (activeLesson && energy <= 0) {
                    setActiveLesson(null);
                    setLoadingLesson(null);
                    setView('home');
                  }
                }}
                className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                {activeLesson && energy <= 0 ? 'Quit Lesson' : 'Close Window'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Streak Celebration Animation Modal */}
      {showDailyStreakAnimation && (
        <Suspense fallback={null}>
          <DailyStreakAnimation
          streakCount={Math.max(1, streak)}
          onClose={() => {
            const cleanEmail = (sessionUser || '').toLowerCase().trim();
            const todayStr = new Date().toLocaleDateString('en-CA');
            const storageKey = `CHIKOO_STREAK_ANIMATION_RECORD_${cleanEmail}`;
            try {
              localStorage.setItem(storageKey, JSON.stringify({
                date: todayStr,
                streak: streak
              }));
            } catch (e) {}
            setShowDailyStreakAnimation(false);
            // Streak went up: let the HUD flame grow once the modal has faded out
            if (growHudFlameAfterStreakModalRef.current) {
              growHudFlameAfterStreakModalRef.current = false;
              window.setTimeout(dispatchHudFlameGrowth, 450);
            }
          }}
        />
        </Suspense>
      )}

      {/* Android Hardware Back & In-App Exit Confirmation Modal */}
      {showExitModal && (
        <Suspense fallback={null}>
          <AppExitConfirmationModal
            isOpen={showExitModal}
            streak={streak}
            onStay={handleStay}
            onExit={handleConfirmExit}
          />
        </Suspense>
      )}

    </div>
        </>
      )}
    </ErrorBoundary>
  );
}
