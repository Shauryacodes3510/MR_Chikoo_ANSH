import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Gift,
  Loader2,
  Rocket,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';
import cookiesIcon from '@/cookies.webp';
import RewardsComingSoon from './RewardsComingSoon';
import { QuitLessonConfirmationModal } from './QuitLessonConfirmationModal';
import TopStatusBar from './TopStatusBar';
import { useCookieCollect } from './ui/CookieCollectOverlay';
import { ComboFlameBadge } from './ui/ComboFlameBadge';
import { LessonSkeletonLoader } from './ChikooReachingLoader';
import { DailyStreakAnimation } from './DailyStreakAnimation';
import { InteractiveChestTapClaim } from './InteractiveChestTapClaim';
import { LessonLaunchpadStage } from './ui/LessonLaunchpadStage';
import { LessonWarpLoaderDemo } from './ui/LessonWarpLoader';
import { soundManager } from '../lib/sounds';
import { getUnitHeaderTheme } from './map/unitWorlds';
import UnitDivider from './map/UnitDivider';
import { getUnitDividerTheme } from '../lib/unitThemes';
import ThemedTransition from './transitions/ThemedTransition';
import W2LessonPreview from '../features/world2/W2LessonPreview';
import {
  getTransitionThemeForUnit,
  TRANSITION_THEMES,
  TRANSITION_THEME_LIST,
  TransitionTheme,
} from './transitions/transitionThemes';

const ArenaPage = React.lazy(() => import('../features/arena/pages/ArenaPage'));
const PlayerProfile = React.lazy(() => import('./PlayerProfile'));

const DEMO_SCREENS = [
  { title: 'Story: The Bus Has Stopped', bg: 'from-amber-200 to-orange-300', emoji: '🚌' },
  { title: 'Quiz: Spot the AI', bg: 'from-sky-200 to-indigo-300', emoji: '🤖' },
  { title: 'Match the Pairs', bg: 'from-emerald-200 to-teal-300', emoji: '🧩' },
  { title: 'Lesson Complete!', bg: 'from-pink-200 to-fuchsia-300', emoji: '🏆' },
];

const DEMO_TIPS = [
  'Tip: Answer 3+ in a row for a Streak Combo! 🔥',
  'Fun Fact: AI learns patterns just like you practice lessons!',
  'Tip: Tap carefully—every accurate answer earns bonus cookies 🍪',
  'Chikoo is packing your interactive challenges... ✨',
];

interface AnimationsPlaygroundProps {
  onBackToApp?: () => void;
  onOpenAITest?: () => void;
}

export const AnimationsPlayground: React.FC<AnimationsPlaygroundProps> = ({
  onBackToApp,
  onOpenAITest,
}) => {
  const { triggerCookieCollect, triggerXpCollect } = useCookieCollect();

  // Battle Arena preview (friend duel by invite link). Opens straight away for ?battle=CODE links.
  const [showArena, setShowArena] = useState(() => new URLSearchParams(window.location.search).has('battle') || (() => {
    try { return !!sessionStorage.getItem('chikoo_pending_duel_code'); } catch { return false; }
  })());

  // Profile page preview (the real one needs a login; signed in it shows live data).
  const [showProfile, setShowProfile] = useState(false);

  // Live HUD state
  const [cookies, setCookies] = useState(120);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showRewardsPage, setShowRewardsPage] = useState(false);
  const [streak, setStreak] = useState(4);
  const [xp, setXp] = useState(340);

  // Combo & Streak state
  const [combo, setCombo] = useState(3);
  const [showDailyStreakModal, setShowDailyStreakModal] = useState(false);

  // Lesson Loading preview state
  const [loadingPct, setLoadingPct] = useState(35);
  const [isAutoLoading, setIsAutoLoading] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [showSkeletonOverlay, setShowSkeletonOverlay] = useState(false);

  // Milestone & Answer feedback state
  const [milestonePct, setMilestonePct] = useState(25);
  const [milestoneSpark, setMilestoneSpark] = useState<'50' | '100' | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showFloatingXp, setShowFloatingXp] = useState(false);
  const [showChestModal, setShowChestModal] = useState(false);

  // World screen transitions
  const [transitionTheme, setTransitionTheme] = useState<TransitionTheme>('clouds');
  const [transitionLabel, setTransitionLabel] = useState<string | null>(null);
  const [transitionTitle, setTransitionTitle] = useState<string | null>(null);
  const [isTransitionPlaying, setIsTransitionPlaying] = useState(false);
  const [demoScreenIdx, setDemoScreenIdx] = useState(0);
  const [forceReducedTransition, setForceReducedTransition] = useState(false);
  const [transitionSpeed, setTransitionSpeed] = useState<number>(1.5);

  const INTRO_SAMPLES: Partial<Record<TransitionTheme, { label: string; title: string }>> = {
    jungle: { label: 'Unit 1 · Lesson 1', title: 'What is AI?' },
    cave: { label: 'Unit 2 · Lesson 1', title: 'Signals' },
    bushes: { label: 'Unit 3 · Lesson 1', title: 'Stale Data' },
    space: { label: 'Unit 4 · Lesson 1', title: 'Labels' },
  };
  const playTransition = (theme: TransitionTheme, label: string | null = null) => {
    if (isTransitionPlaying) return;
    setTransitionTheme(theme);
    // The four unit worlds show the lesson-open title card + intro tune (what a real lesson open shows)
    const sample = INTRO_SAMPLES[theme];
    setTransitionLabel(sample ? label || sample.label : label);
    setTransitionTitle(sample ? sample.title : null);
    setIsTransitionPlaying(true);
  };

  const autoLoadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const tipTimer = window.setInterval(() => {
      setTipIndex((p) => (p + 1) % DEMO_TIPS.length);
    }, 2200);
    return () => window.clearInterval(tipTimer);
  }, []);

  useEffect(() => {
    return () => {
      if (autoLoadTimerRef.current) window.clearInterval(autoLoadTimerRef.current);
    };
  }, []);

  const handleFlyCookies = (e: React.MouseEvent<HTMLButtonElement>, amount: number) => {
    triggerCookieCollect({
      amount,
      fromElement: e.currentTarget,
      onImpact: (added) => setCookies((c) => c + added),
    });
  };

  const handleFlyXp = (e: React.MouseEvent<HTMLButtonElement>, amount: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerXpCollect({
      amount,
      fromPoint: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      onImpact: (added) => setXp((x) => x + added),
    });
  };

  const handleFloatingCookiesOnly = (e: React.MouseEvent<HTMLButtonElement>, amount: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerCookieCollect({
      amount,
      fromPoint: { x: rect.left + rect.width / 2, y: rect.top },
      targetSelector: '#non-existent-hud-target-for-local-burst',
    });
  };

  const handleIncrementHudStreak = () => {
    setStreak((s) => s + 1);
    window.dispatchEvent(new CustomEvent('CHIKOO_LESSON_COMPLETED'));
    try {
      soundManager.play('cheer');
    } catch (_) {}
  };

  const startAutoLoader = () => {
    if (autoLoadTimerRef.current) window.clearInterval(autoLoadTimerRef.current);
    setLoadingPct(5);
    setIsAutoLoading(true);
    autoLoadTimerRef.current = window.setInterval(() => {
      setLoadingPct((prev) => {
        if (prev >= 100) {
          if (autoLoadTimerRef.current) window.clearInterval(autoLoadTimerRef.current);
          setIsAutoLoading(false);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 80);
  };

  const triggerMilestone = (pct: 50 | 100) => {
    setMilestonePct(pct);
    setMilestoneSpark(String(pct) as '50' | '100');
    try {
      soundManager.play(pct === 100 ? 'complete' : 'pop');
    } catch (_) {}
    window.setTimeout(() => setMilestoneSpark(null), 950);
  };

  const triggerCorrectAnswer = () => {
    setAnswerState('correct');
    setShowFloatingXp(true);
    setXp((x) => x + 10);
    setCombo((c) => c + 1);
    try {
      soundManager.play('correct');
    } catch (_) {}
    window.setTimeout(() => setShowFloatingXp(false), 900);
    window.setTimeout(() => setAnswerState('idle'), 1100);
  };

  const triggerWrongAnswer = () => {
    setAnswerState('wrong');
    setCombo(0);
    try {
      soundManager.play('incorrect');
    } catch (_) {}
    window.setTimeout(() => setAnswerState('idle'), 700);
  };

  if (showArena) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 flex justify-center">
        <div className="w-full max-w-[430px] h-full flex flex-col overflow-y-auto">
          <React.Suspense fallback={null}>
            <ArenaPage onBack={() => setShowArena(false)} playerName="Tester" />
          </React.Suspense>
        </div>
      </div>
    );
  }

  if (showProfile) {
    const noop = () => {};
    return (
      <div id="app-frame" className="fixed inset-0 z-50 bg-[#F7F8FA] dark:bg-[#191919] flex justify-center overflow-hidden">
        <div className="w-full max-w-[430px] h-full overflow-y-auto px-4 pt-5 pb-10">
          <button type="button" onClick={() => setShowProfile(false)} className="mb-2 text-xs font-bold text-violet-500 cursor-pointer">
            ← Back to playground
          </button>
          <React.Suspense fallback={null}>
            <PlayerProfile
              username="Tester" setUsername={noop} spaceTitle="Solar Cadet" setSpaceTitle={noop}
              spaceMotto="" setSpaceMotto={noop} completedLessons={[]} accuracy={0.84}
              earnedBadges={['b1', 'b2', 'b3']} setEarnedBadges={noop as any} gems={cookies} setGems={noop}
              xp={xp} setXp={noop} streak={streak} bestAnswerStreak={streak} currentLeagueId="bronze"
              selectedAvatarId="robot" setSelectedAvatarId={noop} selectedThemeId="" setSelectedThemeId={noop}
              isPlus={false} sessionUser="" saveProfileUpdates={noop} setView={noop} isDbAdmin={false}
              setIsAdminActive={noop} setShowSignOutConfirm={noop} bookmarkedLessonsData={[]} handleLessonSelect={noop}
              trophies={0} totalChestsClaimed={0} onTakeAITest={() => onOpenAITest?.()}
            />
          </React.Suspense>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FFFDF5] via-amber-50/40 to-sky-50/50 dark:from-[#191919] dark:via-[#191919] dark:to-[#191919] text-slate-900 dark:text-slate-100 pb-20">
      {/* Live Top HUD Bar */}
      <TopStatusBar
        streak={streak}
        gems={cookies}
        energy={25}
        weeklyXp={xp}
        xp={xp}
      />

      <div className="max-w-4xl mx-auto px-4 pt-5 space-y-6">
        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-amber-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px] font-black uppercase tracking-wider mb-1.5">
              <Sparkles size={12} />
              <span>/test Playground • Deployment Branch</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              MR Chikoo Mini-Animations Lab
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Click any button below to test cookie flights, streak combos, lesson loaders, and micro-feedback.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onOpenAITest && (
              <button
                type="button"
                onClick={onOpenAITest}
                className="chikoo-press px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer"
              >
                AI Test View
              </button>
            )}
            {onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                className="chikoo-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to App</span>
              </button>
            )}
          </div>
        </div>


        <W2LessonPreview />

        {/* PACK W: WORLD SCREEN TRANSITIONS */}
        <section className="bg-white/95 dark:bg-slate-900/90 border border-violet-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div>
            <h2 className="font-black text-base">World Screen Transitions</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cover → swap screen → reveal. Watch the mini screen below change while it is covered.
              Each unit's world gets its own wipe; in-lesson transitions use the lesson's unit theme.
            </p>
          </div>

          {/* Mini "screen" that swaps when the transition fully covers */}
          <div
            className={`relative h-28 rounded-2xl bg-gradient-to-br ${DEMO_SCREENS[demoScreenIdx].bg} flex items-center gap-3 px-4 border-2 border-white/70 dark:border-slate-700 shadow-inner`}
            data-testid="transition-demo-screen"
          >
            <span className="text-4xl">{DEMO_SCREENS[demoScreenIdx].emoji}</span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-700/70">
                Screen {demoScreenIdx + 1} / {DEMO_SCREENS.length}
              </p>
              <p className="font-black text-slate-900 text-sm">{DEMO_SCREENS[demoScreenIdx].title}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {TRANSITION_THEME_LIST.map((t) => {
              const units = [1, 2, 3, 4, 5, 6].filter((u) => getTransitionThemeForUnit(u) === t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={isTransitionPlaying}
                  onClick={() => playTransition(t.id, t.id === 'duo' ? 'Unit 2 · Lesson 3' : null)}
                  className="chikoo-press text-left px-3 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 disabled:opacity-50 cursor-pointer"
                >
                  <span className="block text-sm font-black">
                    {t.emoji} {t.label}
                  </span>
                  <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    {units.length ? `Unit${units.length > 1 ? 's' : ''} ${units.join(', ')}` : 'Generic loader'} · {t.blurb}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-black text-slate-500 dark:text-slate-400">Play by unit:</span>
            {[1, 2, 3, 4, 5, 6].map((u) => {
              const th = getTransitionThemeForUnit(u);
              return (
                <button
                  key={u}
                  type="button"
                  disabled={isTransitionPlaying}
                  onClick={() => playTransition(th, `Unit ${u} · Lesson 1`)}
                  className="chikoo-press px-2.5 py-1.5 rounded-xl bg-violet-100 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 font-extrabold text-[11px] disabled:opacity-50 cursor-pointer"
                >
                  U{u} {TRANSITION_THEMES[th].emoji}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceReducedTransition}
              onChange={(e) => setForceReducedTransition(e.target.checked)}
            />
            Preview reduced-motion version (simple fade)
          </label>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>Speed:</span>
            {[1, 1.5, 3].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setTransitionSpeed(sp)}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-black cursor-pointer ${
                  transitionSpeed === sp ? 'bg-sky-500 text-white border-sky-600' : 'bg-white dark:bg-[#242424] border-slate-200 dark:border-white/10'
                }`}
              >
                {sp === 1 ? '1x (real)' : `${sp}x slower`}
              </button>
            ))}
          </div>
        </section>

        {/* Grid of Animation Packs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* PACK 0: BATTLE ARENA / FRIEND DUEL */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-amber-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h2 className="font-black text-base">Battle Arena · Friend Duel</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Open the arena, tap "Dost ko challenge karo", then open the link in another tab or phone.
            </p>
            <button
              type="button"
              onClick={() => setShowArena(true)}
              className="chikoo-press px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-black cursor-pointer"
            >
              Open Battle Arena
            </button>
          </section>
          {/* PACK 0b: NEW PROFILE PAGE */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-violet-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h2 className="font-black text-base">Profile · new design</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sample props here (no login). Signed in, the real profile shows live data.
            </p>
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="chikoo-press px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-black cursor-pointer"
            >
              Open Profile
            </button>
          </section>
          {/* PACK 0a: MAP UNIT DIVIDERS + HEADER COLOURS (the real map needs a login) */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-violet-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h2 className="font-black text-base">Map · unit dividers + header colours</h2>
            <div className="space-y-3">
              {[
                { n: 1, t: 'Unit 1: How AI Learns', bg: '/unit_bgs/unit1_jungle_river.webp' },
                { n: 2, t: 'Unit 2: The Dark Cave', bg: '/unit_bgs/unit2_cave.webp' },
                { n: 3, t: 'Unit 3: The Forest Trail', bg: '/unit_bgs/unit3_forest_trail.webp' },
                { n: 4, t: 'Unit 4: Jadoo ka Dimaag', bg: '/unit_bgs/unit4_ai_galaxy.webp' },
              ].map((u) => {
                const th = getUnitHeaderTheme(u.n - 1);
                return (
                  <div key={u.n} className="relative overflow-hidden rounded-2xl h-[190px]" style={{ backgroundImage: `url(${u.bg})`, backgroundSize: 'cover', backgroundPosition: 'center 30%' }}>
                    <div className="mx-2 mt-2 rounded-[18px] flex items-stretch min-h-[64px] relative" style={{ background: th.bg, border: th.border, boxShadow: th.shadow }}>
                      <div className="flex flex-col justify-center gap-1 flex-1 px-3 py-2">
                        <span className={`text-[11px] font-black tracking-wider uppercase leading-none ${th.kicker}`}>Unit {u.n} • Lesson 1 of 8</span>
                        <span className={`text-[16px] font-black leading-tight ${th.title}`}>{u.t.replace(/^Unit \d+: /, '')}</span>
                      </div>
                      <div className={`w-[2px] ${th.divider}`} />
                      <div className={`w-[56px] grid place-items-center text-[9px] font-black uppercase ${th.notes}`}>Notes</div>
                    </div>
                    <div className="absolute left-0 right-0 bottom-3"><UnitDivider unitNumber={u.n} title={u.t} status={u.n === 4 ? 'locked' : 'available'} theme={getUnitDividerTheme(null, u.n - 1)} /></div>
                  </div>
                );
              })}
            </div>
          </section>
          {/* PACK 0b: REWARDS PAGE + QUIT LESSON POPUP */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-violet-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h2 className="font-black text-base">Rewards page · Quit lesson popup</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setShowRewardsPage(true)} className="chikoo-press px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-black cursor-pointer">Open Rewards page</button>
              <button type="button" onClick={() => setShowQuitModal(true)} className="chikoo-press px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-black cursor-pointer">Open Quit popup</button>
            </div>
          </section>
          {/* PACK 1: COOKIE COLLECTION */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-amber-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={cookiesIcon} alt="Cookies" className="w-7 h-7 object-contain" />
                <div>
                  <h2 className="font-black text-base">1. Cookie Collection</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Flying Bezier cookies + HUD crunch bounce
                  </p>
                </div>
              </div>
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 tabular-nums">
                {cookies} 🍪
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={(e) => handleFlyCookies(e, 25)}
                className="chikoo-press px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-[0_4px_0_#b45309] cursor-pointer"
              >
                Collect +25 Cookies (Fly to HUD)
              </button>
              <button
                type="button"
                onClick={(e) => handleFlyXp(e, 20)}
                className="chikoo-press px-4 py-2.5 rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#4338ca] cursor-pointer"
              >
                Fly +20 XP
              </button>
              <button
                type="button"
                onClick={(e) => handleFlyCookies(e, 100)}
                className="chikoo-press px-4 py-2.5 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-500 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#c2410c] cursor-pointer"
              >
                Jackpot +100 🍪
              </button>
              <button
                type="button"
                onClick={(e) => handleFloatingCookiesOnly(e, 15)}
                className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 font-extrabold text-xs border border-amber-300 dark:border-amber-700 cursor-pointer"
              >
                Floating +15 🍪 Pop (In-Lesson)
              </button>
              <button
                type="button"
                onClick={() => setShowChestModal(true)}
                className="chikoo-press inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs border border-indigo-200 dark:border-indigo-800 cursor-pointer"
              >
                <Gift size={14} />
                <span>3-Tap Chest Blast</span>
              </button>
            </div>
          </section>

          {/* PACK 2: STREAK & COMBO */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-orange-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center text-orange-500">
                  <Flame size={18} className="fill-orange-500" />
                </div>
                <div>
                  <h2 className="font-black text-base">2. Streak & Combo Flame</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    In-lesson combo tiers & HUD flame ignite
                  </p>
                </div>
              </div>
              <div className="min-h-[28px] flex items-center">
                <ComboFlameBadge streak={combo} />
                {combo < 2 && (
                  <span className="text-[11px] font-bold text-slate-400">
                    (Combo &lt; 2 hidden)
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setCombo((c) => c + 1)}
                className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-500 text-white font-black text-xs shadow-[0_4px_0_#c2410c] cursor-pointer"
              >
                +1 Combo ({combo})
              </button>
              <button
                type="button"
                onClick={() => setCombo(5)}
                className="chikoo-press px-3 py-2.5 rounded-2xl bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-200 font-extrabold text-xs border border-orange-300 dark:border-orange-700 cursor-pointer"
              >
                5x Combo 🔥
              </button>
              <button
                type="button"
                onClick={() => setCombo(8)}
                className="chikoo-press px-3 py-2.5 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 font-extrabold text-xs border border-rose-300 dark:border-rose-700 cursor-pointer"
              >
                8x Unstoppable ✨
              </button>
              <button
                type="button"
                onClick={() => setCombo(0)}
                className="chikoo-press p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                title="Reset Combo"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={handleIncrementHudStreak}
                className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-amber-500 text-white font-black text-xs shadow-[0_4px_0_#b45309] cursor-pointer"
              >
                Ignite HUD Streak (+1)
              </button>
              <button
                type="button"
                onClick={() => setShowDailyStreakModal(true)}
                className="chikoo-press px-4 py-2.5 rounded-2xl bg-gradient-to-b from-orange-500 to-amber-500 text-white font-black text-xs shadow-[0_4px_0_#c2410c] cursor-pointer"
              >
                Play Duolingo Streak Ignite 🔥
              </button>
            </div>
          </section>

          {/* PACK 3: LESSON LOADING */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-sky-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-950/60 flex items-center justify-center text-sky-500">
                <Rocket size={18} />
              </div>
              <div>
                <h2 className="font-black text-base">3. Lesson Loading</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Clean Duolingo-style loader: bouncing Chikoo, thick progress bar, rotating tips
                </p>
              </div>
            </div>

            {/* Warp loader preview (same component + timings as the real lesson-open flow) */}
            <LessonWarpLoaderDemo />

            <button
              type="button"
              onClick={() => {
                setShowSkeletonOverlay(true);
                window.setTimeout(() => setShowSkeletonOverlay(false), 2200);
              }}
              className="chikoo-press px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 cursor-pointer"
            >
              Preview Skeleton Loader (2.2s)
            </button>
          </section>

          {/* PACK 4: ANSWER & MILESTONE MICRO-JUICE */}
          <section className="bg-white/95 dark:bg-slate-900/90 border border-emerald-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
                  <Zap size={18} className="fill-emerald-500" />
                </div>
                <div>
                  <h2 className="font-black text-base">4. Answer & Milestone Juice</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Shake on wrong, +XP pop on right, milestone spark
                  </p>
                </div>
              </div>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-300 tabular-nums">
                {xp} XP
              </span>
            </div>

            {/* Interactive Demo Answer Card */}
            <motion.div
              animate={
                answerState === 'wrong'
                  ? { x: [-7, 7, -5, 5, -2, 2, 0] }
                  : answerState === 'correct'
                  ? { scale: [1, 1.03, 1] }
                  : { x: 0, scale: 1 }
              }
              transition={{ duration: 0.38 }}
              className={`relative rounded-2xl p-3.5 border-2 transition-colors ${
                answerState === 'correct'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                  : answerState === 'wrong'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
              }`}
            >
              <AnimatePresence>
                {showFloatingXp && (
                  <motion.span
                    initial={{ opacity: 0, y: 6, scale: 0.8 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -22, scale: 1.05 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.85 }}
                    className="absolute right-3 top-1 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-black shadow-md pointer-events-none"
                  >
                    +10 XP ⚡
                  </motion.span>
                )}
              </AnimatePresence>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {answerState === 'correct'
                  ? 'Spot on! +10 XP earned ✨'
                  : answerState === 'wrong'
                  ? 'Oops! Try again — gentle shake feedback'
                  : 'Tap Correct or Wrong below to see card reaction'}
              </p>
            </motion.div>

            {/* Milestone Progress Bar */}
            <div className="relative pt-1">
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${milestonePct}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                />
              </div>
              <AnimatePresence>
                {milestoneSpark && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5, y: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.6, 1.35, 1], y: -18 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ left: milestoneSpark === '100' ? '92%' : '50%' }}
                    className="absolute -top-2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow-md pointer-events-none"
                  >
                    <Star size={10} className="fill-slate-950" />
                    <span>{milestoneSpark}%!</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={triggerCorrectAnswer}
                className="chikoo-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-500 text-white font-black text-xs shadow-[0_4px_0_#15803d] cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>Correct (+10 XP)</span>
              </button>
              <button
                type="button"
                onClick={triggerWrongAnswer}
                className="chikoo-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-rose-500 text-white font-black text-xs shadow-[0_4px_0_#be123c] cursor-pointer"
              >
                <XCircle size={14} />
                <span>Wrong Shake</span>
              </button>
              <button
                type="button"
                onClick={() => triggerMilestone(50)}
                className="chikoo-press px-3 py-2 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 font-extrabold text-xs cursor-pointer"
              >
                50% Spark
              </button>
              <button
                type="button"
                onClick={() => triggerMilestone(100)}
                className="chikoo-press px-3 py-2 rounded-2xl bg-teal-100 dark:bg-teal-900/40 text-teal-800 dark:text-teal-200 font-extrabold text-xs cursor-pointer"
              >
                100% Spark
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modals & Overlays */}
      <ThemedTransition
        isActive={isTransitionPlaying}
        theme={transitionTheme}
        label={transitionLabel}
        title={transitionTitle}
        reducedMotion={forceReducedTransition ? true : undefined}
        coverMs={transitionSpeed !== 1 ? TRANSITION_THEMES[transitionTheme].coverMs * transitionSpeed : undefined}
        holdMs={transitionSpeed !== 1 ? TRANSITION_THEMES[transitionTheme].holdMs * transitionSpeed : undefined}
        revealMs={transitionSpeed !== 1 ? TRANSITION_THEMES[transitionTheme].revealMs * transitionSpeed : undefined}
        onCovered={() => setDemoScreenIdx((i) => (i + 1) % DEMO_SCREENS.length)}
        onFinished={() => setIsTransitionPlaying(false)}
      />
      {showSkeletonOverlay && (
        <LessonSkeletonLoader text="Demo: Chikoo staggered skeleton loader..." />
      )}
      {showDailyStreakModal && (
        <DailyStreakAnimation
          streakCount={streak}
          onClose={() => setShowDailyStreakModal(false)}
        />
      )}
      {showRewardsPage && (
        <div className="fixed inset-0 z-[1500] flex justify-center bg-black/80">
          <div className="relative h-full w-full max-w-[430px] bg-black">
            <RewardsComingSoon cookies={cookies} onBackToHome={() => setShowRewardsPage(false)} />
          </div>
        </div>
      )}
      <QuitLessonConfirmationModal
        isOpen={showQuitModal}
        currentQuestionIndex={4}
        totalQuestions={14}
        onResume={() => setShowQuitModal(false)}
        onQuit={() => setShowQuitModal(false)}
      />
      {showChestModal && (
        <InteractiveChestTapClaim
          cookieCount={100}
          onClaimComplete={() => {
            setShowChestModal(false);
            setCookies((c) => c + 100);
          }}
        />
      )}
    </div>
  );
};

export default AnimationsPlayground;
