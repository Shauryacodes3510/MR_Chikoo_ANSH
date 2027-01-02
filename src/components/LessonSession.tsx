import { XP_GRANTED_EVENT, isClaimForLesson, type XpGranted } from '../lib/xpCapNotice';
import { useState, useEffect, useMemo, memo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion, useAnimationControls, type Variants } from 'framer-motion';
import { haptic } from '../lib/haptics';
import ProgressSparks from './lesson-fx/ProgressSparks';
import XpFlyLayer, { type XpFlyToken } from './lesson-fx/XpFlyLayer';
import ComboEdgeGlow, { type ComboMilestone } from './lesson-fx/ComboEdgeGlow';
import { X, CheckCircle2, AlertCircle, Star, Trophy, Zap, Flame, Music, Volume2, Loader2, ChevronLeft, ChevronRight, ChevronDown, Lightbulb, RotateCcw, Play, Clapperboard, Sparkles, CircleHelp, Cookie } from 'lucide-react';
import { QuitLessonConfirmationModal } from './QuitLessonConfirmationModal';
import { 
  Lesson, 
  Challenge, 
  isInteractiveScreen, 
  isStoryScreen, 
  shouldUseCloudTransition 
} from '../lib/content';
import { toNarrationLanguage, pickLocalizedExplanationText } from '../lib/translation/localizedContent';
import { normalizeChallengeShape } from '../lib/challengeShape';
import { useTranslation } from '../lib/translation/TranslationContext';
import { domTranslator } from '../lib/translation/domTranslator';
import { preloadNextChallengeAssets, preloadChallengeAssets } from '../lib/lessonPreloader';
import { CloudTransition } from './CloudTransition';
import chikooSneak from '@/Aibo_sneak.webp';
import EnergyIndicator from './ui/EnergyIndicator';
import ComboFlameBadge, { COMBO_MILESTONES } from './ui/ComboFlameBadge';
import ChestIcon from './ui/ChestIcon';
import SpotTheAI from './exercises/SpotTheAI';
import AnalogyCard from './exercises/AnalogyCard';
import DragAndDrop from './exercises/DragAndDrop';
import FillInBlank from './exercises/FillInBlank';
import MatchPairs from './exercises/MatchPairs';
import SortSequence from './exercises/SortSequence';
import BuildAConcept from './exercises/BuildAConcept';
import ScenarioQuest from './exercises/ScenarioQuest';
import RapidFire from './exercises/RapidFire';
import BeforeAfterExperiment from './exercises/BeforeAfterExperiment';
import MysteryConcept from './exercises/MysteryConcept';
import StepDebugger from './exercises/StepDebugger';
import ArgumentBuilder from './exercises/ArgumentBuilder';
import LinkBuilder from './exercises/LinkBuilder';
import TapRightAnswer from './exercises/TapRightAnswer';
import OpenResponse from './exercises/OpenResponse';
import ImageReveal from './exercises/ImageReveal';
import AIVsHuman from './exercises/AIVsHuman';
import TapCorrectArea from './exercises/TapCorrectArea';
import MemoryFlipCards from './exercises/MemoryFlipCards';
import EmojiConcepts from './exercises/EmojiConcepts';
import AchievementDiscovery from './exercises/AchievementDiscovery';
import AIToolPicker from './exercises/AIToolPicker';
import PromptBattle from './exercises/PromptBattle';
import { 
  MainLessonCompletionScreen, 
  isInteractiveCScreen, 
  CHIKOO_INTERACTIVE_COMPLETION_MASCOT_URL, 
  CHIKOO_COMPLETION_MASCOT_URL 
} from './MainLessonCompletionScreen';
import BeforeAfterAI from './exercises/BeforeAfterAI';
import AIForSchool from './exercises/AIForSchool';
import ToolMatch from './exercises/ToolMatch';
import ResultRanker from './exercises/ResultRanker';
import PromptFixer from './exercises/PromptFixer';
import AIMythFact from './exercises/AIMythFact';
import StudentMission from './exercises/StudentMission';
import DailyLifeAI from './exercises/DailyLifeAI';
import AIPrediction from './exercises/AIPrediction';
import WhichOutputBetter from './exercises/WhichOutputBetter';
import AIAssistantBuilder from './exercises/AIAssistantBuilder';
import HiddenAI from './exercises/HiddenAI';
import MemeScreen from './exercises/MemeScreen';
import GIFExplainer from './exercises/GIFExplainer';
import ComicStory from './exercises/ComicStory';
import FunFact from './exercises/FunFact';
import VisualAnalogy from './exercises/VisualAnalogy';
import ImageExplainer from './exercises/ImageExplainer';
import AIAroundYou from './exercises/AIAroundYou';
import MythBuster from './exercises/MythBuster';
import BeforeAfterStory from './exercises/BeforeAfterStory';
import StudentStory from './exercises/StudentStory';
import InteractiveReveal from './exercises/InteractiveReveal';
import WhyShouldICare from './exercises/WhyShouldICare';
import VisualLessonScreen from './exercises/VisualLessonScreen';
import LessonVideoScreen from './exercises/LessonVideoScreen';
import { getLessonConcept } from '../data/unitQuickNotes';
import { getLessonBackgroundForUnit } from '../lib/lessonBackgrounds';
import { getActiveLessonUnit } from './transitions/transitionThemes';
import { pickStoryVideo, getStoryVideo, getVideoContinueLabel, getVideoScreenText, dropScreensCoveredByVideo } from '../lib/lessonVideo';
import {
  C7SequenceBuilder,
  C8TapCorrectObject,
  C9TrueFalse,
  C10SwipeLeftRight,
  C11ImageClassification,
  C12LabelDiagram,
  C13HotspotQuestion,
  C15DragToCompleteDiagram,
  C16EliminateWrongAnswers,
  C17ArrangeImages,
  C18AudioQuiz
} from './exercises/CategoryCExercises';
import W2PageBuilder from './exercises/w2/W2PageBuilder';
import W2LayerReveal from './exercises/w2/W2LayerReveal';
import W2CodePeek from './exercises/w2/W2CodePeek';
import W2RobotBoot from './exercises/w2/W2RobotBoot';
import W2CodeFix from './exercises/w2/W2CodeFix';
import W2LiveEdit from './exercises/w2/W2LiveEdit';
import W2PromptLadder from './exercises/w2/W2PromptLadder';
import W2PromptFix from './exercises/w2/W2PromptFix';
import W2LogoMaker from './exercises/w2/W2LogoMaker';
import W2SpotProblems from './exercises/w2/W2SpotProblems';
import W2MockupMatch from './exercises/w2/W2MockupMatch';
import W2PromptWrite from './exercises/w2/W2PromptWrite';
import W2MockupDraw from './exercises/w2/W2MockupDraw';
import W2MockupSend from './exercises/w2/W2MockupSend';
import W2TapGame from './exercises/w2/W2TapGame';
import W2QuizApp from './exercises/w2/W2QuizApp';
import W2BugHunt from './exercises/w2/W2BugHunt';
import W2ProjectMaker from './exercises/w2/W2ProjectMaker';
import W2Publish from './exercises/w2/W2Publish';
import W2AgentSim from './exercises/w2/W2AgentSim';
import W2HomeBuilder from './exercises/w2/W2HomeBuilder';
import W2NextWord from './exercises/w2/W2NextWord';
import W2TokenCut from './exercises/w2/W2TokenCut';
import W2TinyGpt from './exercises/w2/W2TinyGpt';
import W2Verdict from './exercises/w2/W2Verdict';
import W2KeyTrap from './exercises/w2/W2KeyTrap';
import W2ApiFlow from './exercises/w2/W2ApiFlow';
import W2BotLab from './exercises/w2/W2BotLab';
import W2Memory from './exercises/w2/W2Memory';
import W2Library from './exercises/w2/W2Library';
import W2BrainBoss from './exercises/w2/W2BrainBoss';
import { W2FooterContext, type W2FooterSlot } from './exercises/w2/w2Footer';
import { correctAnswerFor } from '../features/world2/correctAnswer';
/** World 2 screens: each reports `true` (or false) itself once the kid finishes it. */
const W2_SELF_CHECK_TYPES = ['w2_next_word', 'w2_token_cut', 'w2_tiny_gpt', 'w2_verdict', 'w2_key_trap', 'w2_api_flow', 'w2_bot_lab', 'w2_memory', 'w2_library', 'w2_brain_boss', 'w2_page_builder', 'w2_layer_reveal', 'w2_code_peek', 'w2_robot_boot', 'w2_code_fix', 'w2_live_edit', 'w2_prompt_ladder', 'w2_prompt_fix', 'w2_logo_maker', 'w2_spot_problems', 'w2_mockup_match', 'w2_prompt_write', 'w2_mockup_draw', 'w2_mockup_send', 'w2_tap_game', 'w2_quiz_app', 'w2_bug_hunt', 'w2_project_maker', 'w2_publish', 'w2_agent_sim', 'w2_home_builder'];
import { generateAdaptiveSession, UserPerformance } from '../lib/sessionGenerator';
import { soundManager, enterFullscreen, exitFullscreen, isStorylineLesson } from '../lib/sounds';
import ChikooExplanationOverlay from './ChikooExplanationOverlay';
import { useScreenAudio, prefetchScreenAudio } from '../hooks/useScreenAudio';
import { signalLessonMounted } from './transitions/lessonMountSignal';

/**
 * Runs non-critical work when the browser is idle (or after `timeoutMs` at the latest), so it
 * never competes with the first paint of a screen / the lesson-open transition. Returns a cancel fn.
 */
function scheduleIdle(cb: () => void, timeoutMs = 600): () => void {
  if (typeof window === 'undefined') {
    cb();
    return () => {};
  }
  const w = window as any;
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(cb, { timeout: timeoutMs });
    return () => w.cancelIdleCallback?.(id);
  }
  const t = setTimeout(cb, Math.min(timeoutMs, 200));
  return () => clearTimeout(t);
}

// Memoize exercise components to prevent re-renders when parent state (progress, etc) changes
const MemoizedDragAndDrop = memo(DragAndDrop);
const MemoizedBuildAConcept = memo(BuildAConcept);
const MemoizedSortSequence = memo(SortSequence);
const MemoizedMatchPairs = memo(MatchPairs);

interface LessonSessionProps {
  lesson: Lesson;
  performance: UserPerformance;
  onClose: () => void;
  onComplete: (xpEarned: number, accuracy: number, finalStreak: number) => void;
  onAutoSave?: (xpEarned: number, accuracy: number, finalStreak: number) => void;
  onStreakRestore?: (amount: number, streak: number) => void;
  onQuestionAnswered?: (isCorrect: boolean) => void;
  onRefillEnergy?: () => void;
  skipHeartCheck?: boolean; // free replay / practice / recharge: never block on hearts
  isReplay?: boolean; // whether this level is being replayed/revised
  /** Kid finished this lesson in an earlier session (story videos: Continue + seeking unlocked). Defaults to isReplay. */
  isLessonCompletedBefore?: boolean;
  energy?: number;
  nextEnergyIn?: number | null;
  onRetryLesson?: () => void;
  /** App admins: skip videos, questions or the whole lesson. */
  canSkip?: boolean;
}

/** Challenge and guardian lessons need this share of right answers. An admin's skip counts as a pass. */
const PASS_ACCURACY = 0.6;

const POSITIVE_PHRASES = ['Bravo!', 'Correct!', 'Kudos!', 'Brilliant!', 'Amazing!', 'Spot On!', 'Keep it up!'];

const PURE_READING_TYPES = [
  'content_screen',
  'contentScreen',
  'visual_lesson_screen',
  'story_scene',
  'hero_scene',
  'dialogue_strip_scene',
  'cinematic_scene',
  'story_intro',
  'story_outro',
  'celebration_scene',
  'new_concept',
  'concept_screen',
  'concept_intro',
  'concept_explainer',
  'meme_screen',
  'gif_explainer',
  'comic_story',
  'fun_fact',
  'visual_analogy',
  'image_explainer',
  'ai_around_you',
  'before_after_story',
  'student_story',
  'interactive_reveal',
  'why_should_i_care',
  'surprise'
];

/**
 * The text in Chikoo's question bubble: the challenge's `question`. It is the ONLY place the
 * question is shown (exercise components below render just the options), so a fill-in-the-blank
 * sentence keeps its gap visible: "[BLANK]" markers become a readable "_____".
 */
export const getBubbleQuestion = (challenge?: any): string => {
  const q = typeof challenge?.question === 'string' ? challenge.question : '';
  return q.replace(/\[BLANK\]/gi, '_____');
};

export const isReadingChallenge = (challenge?: any): boolean => {
  if (!challenge) return false;
  const rawType = challenge.type || '';
  const t = String(rawType).toLowerCase();

  // Interactive challenge types MUST NEVER be treated as reading screens
  const interactiveTypes = [
    'mcq', 'fill_blank', 'true_false', 'matching', 'drag_drop', 'image_quiz',
    'challenge', 'practice', 'sentence_builder',
    'c1_multiple_choice', 'c2_fill_in_blank', 'c3_sentence_builder', 'c4_concept_matcher',
    'c5_bucket_sort', 'c6_timeline_sort', 'c7_sequence_builder', 'c8_tap_correct_object',
    'c9_true_false', 'c10_swipe_left_right', 'c11_image_classification', 'c12_label_diagram',
    'c13_hotspot_question', 'c14_memory_flip_cards', 'c15_drag_complete_diagram',
    'c16_eliminate_wrong', 'c17_arrange_images', 'c18_audio_quiz', 'multiple_choice',
    'match_pairs', 'fill_in_blank', 'build_concept', 'mystery_concept', 'emoji_concepts',
    'sort_sequence', 'rapid_fire', 'tool_match', 'link_builder', 'drag_and_drop',
    'tap_right_answer', 'tap_correct_area', 'step_debugger', 'open_response',
    'ai_myth_fact', 'myth_buster', 'ai_vs_human', 'ai_tool_picker', 'spot_the_ai',
    'truth_or_hype', 'model_playground', 'prompt_fixer', 'concept_matcher',
    ...W2_SELF_CHECK_TYPES
  ];

  if (interactiveTypes.includes(rawType) || interactiveTypes.includes(t)) {
    return false;
  }

  // If challenge has interactive pairs, options, chips, items, or buckets, it's NOT a reading screen
  if (
    (Array.isArray(challenge.pairs) && challenge.pairs.length > 0) ||
    (Array.isArray(challenge.matchingPairs) && challenge.matchingPairs.length > 0) ||
    (Array.isArray(challenge.conceptPairs) && challenge.conceptPairs.length > 0) ||
    (Array.isArray(challenge.chipsCorrect) && challenge.chipsCorrect.length > 0) ||
    challenge.mystery ||
    challenge.linkBuilder
  ) {
    return false;
  }

  return (
    PURE_READING_TYPES.includes(rawType) ||
    PURE_READING_TYPES.includes(t) ||
    t === 'concept_screen' ||
    t === 'concept_intro' ||
    t === 'concept_explainer' ||
    t.includes('content') ||
    t.includes('reading') ||
    t.includes('story') ||
    t.includes('visual') ||
    !!challenge.contentScreen
  );
};


export default function LessonSession({ 
  lesson, 
  performance, 
  onClose, 
  onComplete, 
  onAutoSave,
  onStreakRestore, 
  onQuestionAnswered,
  onRefillEnergy,
  skipHeartCheck = false,
  isReplay = false,
  isLessonCompletedBefore,
  energy = 25,
  nextEnergyIn = null,
  onRetryLesson,
  canSkip = false
}: LessonSessionProps) {
  // Generate challenges once when the session starts to prevent re-shuffling on every render
  const [adaptiveChallenges] = useState(() => {
    console.log(`[LessonSession] Initializing session for Lesson ID="${lesson?.id}", Title="${lesson?.title}", BaseChallengesCount=${lesson?.challenges?.length || 0}`);
    const raw = dropScreensCoveredByVideo(
      generateAdaptiveSession(lesson, performance),
      typeof navigator === 'undefined' || navigator.onLine !== false
    );
    const filtered = raw.filter(c => c && c.type !== 'achievement_discovery');
    const safeList = filtered.length > 0 
      ? filtered 
      : lesson.challenges.filter(c => c && c.type !== 'achievement_discovery');
    const idMap = new Map<string, number>();
    const sanitized = safeList.map((c, i) => {
      const baseId = c.id || `ch_${i}`;
      const count = idMap.get(baseId) || 0;
      idMap.set(baseId, count + 1);
      return {
        ...normalizeChallengeShape(c),
        id: count === 0 ? baseId : `${baseId}_${count}_${i}`
      };
    });

    console.log(`[LessonSession] Final active challenges count=${sanitized.length} for Lesson "${lesson?.title}"`);

    if (process.env.NODE_ENV !== 'production') {
      const seenKeys = new Set<string>();
      sanitized.forEach((ch, idx) => {
        const key = ch.id || `${lesson.id}-${idx}`;
        if (seenKeys.has(key)) {
          console.warn(
            `Duplicate lesson screen key detected: ${key}\nLesson: ${lesson.id}\nScreen index: ${idx}`
          );
        }
        seenKeys.add(key);
      });
    }

    return sanitized;
  });

  useEffect(() => {
    console.log(`[CHALLENGE PACK] Pack ID: ${lesson.id} | Configured questions: ${lesson.challenges.length} | Fetched questions: ${lesson.challenges.length} | Session questions: ${adaptiveChallenges.length} | Rendered questions: ${adaptiveChallenges.length}`);
    if (lesson.challenges.length !== adaptiveChallenges.length) {
      console.warn(`[CHALLENGE PACK AUDIT MISMATCH] Pack ID: ${lesson.id} has mismatch! Configured: ${lesson.challenges.length} Fetched: ${lesson.challenges.length} Session: ${adaptiveChallenges.length} Rendered: ${adaptiveChallenges.length}. This should only happen for non-challenge adaptive sessions.`);
    }
  }, [lesson, adaptiveChallenges]);

  // Tell the lesson-open transition (LessonTransition) that the lesson is in the DOM, so it can
  // start revealing it.
  useEffect(() => {
    signalLessonMounted(lesson?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [positiveFeedback, setPositiveFeedback] = useState('Well Done!');
  /** XP earned by the last correct answer, shown as a small "+N XP" pill in the feedback bar. */
  const [lastXpGain, setLastXpGain] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  // Start screen + video sheet: which AI idea this lesson teaches, and a sneak-peek clip.
  const lessonConcept = useMemo(() => getLessonConcept(lesson), [lesson.id, lesson.title]);
  // Unit world art behind question screens (jungle / cave / forest / space); null -> plain background.
  const lessonBg = useMemo(() => getLessonBackgroundForUnit(lessonConcept?.unitNumber ?? getActiveLessonUnit()), [lessonConcept]);
  // Question-header Chikoo, themed to the unit (jungle / cave / forest / space): thinking while the
  // question is asked, happy on a right answer, crying on a wrong one. Waving Chikoo otherwise.
  const questionUnit = useMemo(() => {
    const n = lessonConcept?.unitNumber ?? getActiveLessonUnit();
    return n && n >= 1 && n <= 4 ? n : null;
  }, [lessonConcept]);
  useEffect(() => {
    if (!questionUnit) return;
    ['ask', 'right', 'wrong'].forEach((m) => { const i = new Image(); i.src = `/mascot/questions/u${questionUnit}_${m}.webp`; });
  }, [questionUnit]);
  const [previewDuration, setPreviewDuration] = useState(0);
  const previewVideo = useMemo(() => {
    for (const c of adaptiveChallenges) {
      const v = getStoryVideo(c);
      if (v) return v;
    }
    return null;
  }, [adaptiveChallenges]);
  const questionCount = useMemo(
    () => adaptiveChallenges.filter((c: any) => !isReadingChallenge(c)).length,
    [adaptiveChallenges]
  );
  const [xpEarned, setXpEarned] = useState(0);
  // XP the server really gave for this level (a daily/weekly cap can make it less than the level's XP).
  const [grantedXp, setGrantedXp] = useState<number | null>(null);
  useEffect(() => {
    setGrantedXp(null);
    const onGranted = (e: Event) => {
      const { claimId, xp } = (e as CustomEvent<XpGranted>).detail;
      if (isClaimForLesson(claimId, String(lesson.id))) setGrantedXp(xp);
    };
    window.addEventListener(XP_GRANTED_EVENT, onGranted);
    return () => window.removeEventListener(XP_GRANTED_EVENT, onGranted);
  }, [lesson.id]);
  const [correctCount, setCorrectCount] = useState(0);
  const [attempts, setAttempts] = useState<{ [index: number]: number }>({});
  const [sessionStreak, setSessionStreak] = useState(0);
  const [maxSessionStreak, setMaxSessionStreak] = useState(0);

  // ---- Lesson micro-animation FX (progress shine/sparks, XP fly, combo glow) ----
  const reduceMotion = useReducedMotion();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const xpChipRef = useRef<HTMLSpanElement>(null);
  const feedbackPanelRef = useRef<HTMLDivElement>(null);
  // World 2: the screen's own main button ("Fix it", "Run"…) sits in the footer instead of "Check answer".
  const [w2Slot, setW2Slot] = useState<W2FooterSlot | null>(null);
  const questionScrollRef = useRef<HTMLDivElement>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const progressBarControls = useAnimationControls();
  const prevProgressRef = useRef(0);
  const [shineKey, setShineKey] = useState(0);
  const [sparkBurst, setSparkBurst] = useState({ key: 0, big: false });
  const [xpFlyKey, setXpFlyKey] = useState(0);
  const [xpTokens, setXpTokens] = useState<XpFlyToken[]>([]);
  const [comboMilestone, setComboMilestone] = useState<ComboMilestone | null>(null);

  useEffect(() => {
    const prev = prevProgressRef.current;
    prevProgressRef.current = progress;
    if (progress <= prev) return;
    if (!reduceMotion) setShineKey((k) => k + 1);
    if (reduceMotion) return;
    if (prev < 100 && progress >= 100) setSparkBurst((b) => ({ key: b.key + 1, big: true }));
    else if (prev < 50 && progress >= 50) setSparkBurst((b) => ({ key: b.key + 1, big: false }));
  }, [progress, reduceMotion]);

  const pulseProgressBar = useCallback(() => {
    progressBarControls.start({ scale: [1, 1.05, 1], transition: { duration: 0.3, ease: 'easeOut' } });
  }, [progressBarControls]);

  // Fly a "+N XP" token from the feedback panel to the progress bar's leading edge.
  useEffect(() => {
    if (!xpFlyKey || lastXpGain <= 0) return;
    const amount = lastXpGain;
    const t = setTimeout(() => {
      const bar = progressBarRef.current?.getBoundingClientRect();
      const src = (xpChipRef.current ?? feedbackPanelRef.current)?.getBoundingClientRect();
      if (!bar || !src || reduceMotion) {
        pulseProgressBar();
        return;
      }
      const pct = Math.min(Math.max(prevProgressRef.current, 4), 100) / 100;
      setXpTokens((list) => [
        ...list,
        {
          id: xpFlyKey,
          amount,
          from: { x: src.left + src.width / 2, y: src.top + src.height / 2 },
          to: { x: bar.left + bar.width * pct, y: bar.top + bar.height / 2 },
        },
      ]);
    }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xpFlyKey]);

  const handleXpArrive = useCallback((id: number) => {
    setXpTokens((list) => list.filter((tk) => tk.id !== id));
    pulseProgressBar();
  }, [pulseProgressBar]);

  useEffect(() => {
    if (!comboMilestone) return;
    const t = setTimeout(() => setComboMilestone(null), 1250);
    return () => clearTimeout(t);
  }, [comboMilestone]);

  const cardVariants = useMemo<Variants>(() => reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.18 } },
        exit: { opacity: 0, transition: { duration: 0.12 } },
      }
    : {
        initial: { x: 60, scale: 1, opacity: 0 },
        animate: {
          x: 0, scale: 1, opacity: 1,
          transition: {
            x: { type: 'spring', stiffness: 320, damping: 30 },
            opacity: { duration: 0.16 },
            staggerChildren: 0.04,
            delayChildren: 0.02,
          },
        },
        exit: { x: -60, scale: 0.96, opacity: 0, transition: { duration: 0.14, ease: 'easeIn' } },
      }, [reduceMotion]);

  const cardItemVariants = useMemo<Variants>(() => reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
      }, [reduceMotion]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showRapidFireWarning, setShowRapidFireWarning] = useState(false);
  const [hasStartedRapidFire, setHasStartedRapidFire] = useState(false);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [adminSkipped, setAdminSkipped] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const pendingIndexRef = useRef<number | null>(null);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [userComment, setUserComment] = useState("");

  const [displayCookies, setDisplayCookies] = useState(0);
  const [displayAccuracy, setDisplayAccuracy] = useState(0);
  const [displayStreak, setDisplayStreak] = useState(0);

  // Lesson history and navigation state for reviewing previous screens and quit confirmation
  const isReplayLevel = Boolean(isReplay || skipHeartCheck);
  const [highestReachedIndex, setHighestReachedIndex] = useState(0);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [screenHistory, setScreenHistory] = useState<{
    [index: number]: {
      selectedOption: any;
      isChecked: boolean;
      isCorrect: boolean;
      feedback?: 'correct' | 'incorrect' | null;
    };
  }>({});
  const screenHistoryRef = useRef(screenHistory);
  screenHistoryRef.current = screenHistory;

  // Listen to Android hardware back button and browser back arrow
  useEffect(() => {
    const handleQuitPrompt = () => {
      setShowQuitConfirm(true);
    };
    window.addEventListener('CHIKOO_PROMPT_QUIT_LESSON', handleQuitPrompt);
    return () => {
      window.removeEventListener('CHIKOO_PROMPT_QUIT_LESSON', handleQuitPrompt);
    };
  }, []);

  const handleRequestClose = useCallback(() => {
    soundManager.play('click');
    setShowQuitConfirm(true);
  }, []);

  const handleConfirmQuit = useCallback(() => {
    setShowQuitConfirm(false);
    exitFullscreen();
    onClose();
    soundManager.play('click');
  }, [onClose]);

  // App language drives what is displayed; narration language (Settings, defaults to "same as app")
  // drives which pre-recorded lesson audio is played.
  const { language, narrationLanguage, setNarrationPreference } = useTranslation();
  const handleNarrationLanguageChange = useCallback((newLang: string) => {
    const next = toNarrationLanguage(newLang);
    // Picking the app language again means "follow the app language".
    setNarrationPreference(next === language ? 'same' : next);
  }, [language, setNarrationPreference]);

  const currentChallenge = adaptiveChallenges[currentIndex];

  // Direct Screen-Text Voice Narration hook (speaks exact displayed text directly without any LLM rewriting)
  const isCurrentScreenStory = isStoryScreen(currentChallenge);

  // Story video (Hinglish only for now): replaces the image + narration screen.
  // Any load error / no network marks the screen failed and the image screen comes back.
  const [failedVideoScreenIds, setFailedVideoScreenIds] = useState<Set<string>>(() => new Set());
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  const currentStoryVideo = isCurrentScreenStory
    ? pickStoryVideo(currentChallenge, {
        narrationLanguage,
        isOnline,
        hasFailed: !!currentChallenge?.id && failedVideoScreenIds.has(currentChallenge.id),
      })
    : null;
  // "Completed before" is fixed when the session opens: finishing the lesson now (auto-save
  // adds it to completedLessons) must not change it mid-session.
  const [completedBeforeSession] = useState(() => Boolean(isLessonCompletedBefore ?? isReplay));
  const handleStoryVideoFail = useCallback((screenId: string, reason: string) => {
    console.warn('[LessonSession] story video fallback to image:', screenId, reason);
    setFailedVideoScreenIds(prev => new Set(prev).add(screenId));
  }, []);

  // Chikoo reads every screen / question aloud by himself (in the narration language) ~400ms after
  // it appears. Narration is held back — and any playing narration stopped — while the screen isn't
  // "live": start screen, cloud transition, answer checked, explanation / quit / rapid-fire overlay,
  // lesson finished. Video screens carry their own voice, so never narrate over them.
  const isNarrationSuspended =
    !isStarted ||
    isTransitioning ||
    isSessionFinished ||
    showExplanation ||
    showQuitConfirm ||
    showRapidFireWarning ||
    !!currentStoryVideo ||
    (isChecked && !isReadingChallenge(currentChallenge));

  const screenAudio = useScreenAudio({
    lessonId: lesson.id,
    screenId: currentChallenge?.id,
    challenge: currentChallenge,
    language: narrationLanguage,
    autoPlay: !currentStoryVideo,
    suspended: isNarrationSuspended,
    autoPlayDelayMs: 400
  });

  // Warm the next screen's narration (resolve URL + buffer audio) so auto-read starts without lag.
  useEffect(() => {
    const next = adaptiveChallenges[currentIndex + 1];
    if (!next?.id || getStoryVideo(next)) return;
    // Off the critical path: idle time, so it never delays a screen's first paint.
    return scheduleIdle(() => {
      prefetchScreenAudio({
        lessonId: lesson.id,
        screenId: next.id,
        language: narrationLanguage,
        narrations: (next as any).audioNarrations
      });
    });
  }, [currentIndex, adaptiveChallenges, lesson.id, narrationLanguage]);

  // Typewriter logic for questions
  const [displayedQuestion, setDisplayedQuestion] = useState("");
  const [isQuestionTypingComplete, setIsQuestionTypingComplete] = useState(false);

  useEffect(() => {
    const activeChallenge = adaptiveChallenges[currentIndex];
    const bubbleText = getBubbleQuestion(activeChallenge);
    // In Hindi/Marathi the question is machine-translated in the DOM; typing it out letter by letter
    // would send every partial string for translation, so show it whole.
    if (!bubbleText || isReadingChallenge(activeChallenge) || language !== 'en') {
      setDisplayedQuestion(bubbleText);
      setIsQuestionTypingComplete(true);
      return;
    }

    const fullText = bubbleText;
    setDisplayedQuestion("");
    setIsQuestionTypingComplete(false);

    let i = 0;
    let timeoutId: any;

    const typeCharacter = () => {
      if (i >= fullText.length) {
        setIsQuestionTypingComplete(true);
        return;
      }

      const currentChar = fullText[i];
      setDisplayedQuestion((prev) => prev + currentChar);
      i++;

      // Natural speed variation: standard letters are printed with short random jitter,
      // but punctuation marks introduce a dramatic, professional cadence pause.
      let nextDelay = 15 + Math.random() * 20; // 15ms - 35ms standard jitter

      if (currentChar === ',' || currentChar === ';') {
        nextDelay = 180; // short pause for mid-sentence punctuation
      } else if (currentChar === '.' || currentChar === '?' || currentChar === '!') {
        nextDelay = 350; // slightly longer pause at the end of a sentence
      } else if (currentChar === ' ') {
        nextDelay = 25 + Math.random() * 10; // word boundaries feel slightly slower/organic
      }

      timeoutId = setTimeout(typeCharacter, nextDelay);
    };

    // Kickstart recursive timeouts
    timeoutId = setTimeout(typeCharacter, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [currentIndex, adaptiveChallenges, language]);

  // Automatically trigger dynamic on-screen translation for all lesson content (questions, options, explanations, prompts)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      domTranslator.debouncedTranslateScreen(15);
    }
  }, [currentIndex, isQuestionTypingComplete, showExplanation, feedback, displayedQuestion]);

  const [isMusicEnabled, setIsMusicEnabled] = useState(() => soundManager.isMusicEnabled());

  useEffect(() => {
    const unsubscribe = soundManager.subscribe(() => {
      setIsMusicEnabled(soundManager.isMusicEnabled());
    });
    return unsubscribe;
  }, []);

  // Manage Chikoo background lesson music lifecycle for storyline lessons
  useEffect(() => {
    const isStory = isStorylineLesson(lesson);
    if (isStory && !isSessionFinished) {
      soundManager.startLessonMusic(lesson?.id);
    } else {
      soundManager.stopLessonMusic(true);
    }

    return () => {
      soundManager.stopLessonMusic(true);
    };
  }, [lesson, isSessionFinished]);

  // Completion submission lock to prevent duplicate completion events
  const isCompletingRef = useRef(false);
  const hasAutoSavedRef = useRef(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Synchronized count-up animation for lesson completion metrics
  useEffect(() => {
    if (isSessionFinished) {
      // Clear any remaining in-lesson timers immediately
      if (autoContinueTimerRef.current) {
        clearTimeout(autoContinueTimerRef.current);
        autoContinueTimerRef.current = null;
      }
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }

      // Filter only real interactive question challenges for score/accuracy (exclude slides & reading explainers)
      const interactiveQuestions = adaptiveChallenges.filter(c => !isReadingChallenge(c));
      const totalQuestionCount = interactiveQuestions.length > 0 ? interactiveQuestions.length : adaptiveChallenges.length;
      const answeredAccuracy = totalQuestionCount > 0 ? Math.min(1, correctCount / totalQuestionCount) : 1;
      const finalAccuracy = adminSkipped ? Math.max(PASS_ACCURACY, answeredAccuracy) : answeredAccuracy;
      const accuracyPct = isNaN(finalAccuracy) ? 100 : Math.round(finalAccuracy * 100);
      const isChallengeOrGuardian = lesson.isChallenge || lesson.isBonus;
      const didPass = !isChallengeOrGuardian || finalAccuracy >= 0.6;

      if (didPass && !hasAutoSavedRef.current && onAutoSave) {
        hasAutoSavedRef.current = true;
        onAutoSave(
          Number(lesson.xpReward || (lesson as any).xp_reward || 100),
          isNaN(finalAccuracy) ? 1.0 : finalAccuracy,
          maxSessionStreak || 1
        );
      }
      
      if (didPass) {
        soundManager.play('complete');
        haptic('complete');
      } else {
        soundManager.play('incorrect');
        haptic('wrong');
      }

      const configuredReward = Number(lesson.xpReward || (lesson as any).xp_reward || 100);
      const targetCookies = configuredReward;
      const targetAccuracy = accuracyPct;
      const targetStreak = maxSessionStreak || 1;

      const prefersReducedMotion = typeof window !== 'undefined' && 
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      if (prefersReducedMotion) {
        setDisplayCookies(targetCookies);
        setDisplayAccuracy(targetAccuracy);
        setDisplayStreak(targetStreak);
        return;
      }

      // Consolidated single count-up animation loop for lesson completion metrics
      const duration = 1200; // ms
      const startTime = window.performance.now();

      let animFrameId: number;
      const updateMetrics = (now: number) => {
        const elapsed = now - startTime;
        const progressPct = Math.min(elapsed / duration, 1);
        const easedPct = progressPct * (2 - progressPct); // easeOutQuad

        setDisplayCookies(Math.floor(easedPct * targetCookies));
        setDisplayAccuracy(Math.floor(progressPct * targetAccuracy));
        setDisplayStreak(Math.floor(progressPct * targetStreak));

        if (progressPct < 1) {
          animFrameId = requestAnimationFrame(updateMetrics);
        }
      };
      animFrameId = requestAnimationFrame(updateMetrics);

      return () => {
        if (animFrameId) {
          cancelAnimationFrame(animFrameId);
        }
      };
    }
  }, [isSessionFinished, xpEarned, lesson.xpReward, correctCount, adaptiveChallenges.length, maxSessionStreak]);

  const autoContinueTimerRef = useRef<any>(null);
  const feedbackTimerRef = useRef<any>(null);

  // Automatically translate dynamic lesson interactions and completion screens
  useEffect(() => {
    if (domTranslator.getActiveLanguage() !== 'en') {
      domTranslator.debouncedTranslateScreen(40);
    }
  }, [currentIndex, isChecked, isSessionFinished, showExplanation, showRapidFireWarning]);

  useEffect(() => {
    if (lesson.id.startsWith('practice_')) {
      const prevPrimary = document.documentElement.style.getPropertyValue('--theme-primary') || '#2196f3';
      const prevSecondary = document.documentElement.style.getPropertyValue('--theme-secondary') || '#e3f2fd';
      const prevShadow = document.documentElement.style.getPropertyValue('--theme-shadow') || '#1e88e5';

      // Set orange/amber practice theme variables dynamically
      document.documentElement.style.setProperty('--theme-primary', '#f59e0b');
      document.documentElement.style.setProperty('--theme-secondary', '#fffbeb');
      document.documentElement.style.setProperty('--theme-shadow', '#d97706');

      return () => {
        document.documentElement.style.setProperty('--theme-primary', prevPrimary);
        document.documentElement.style.setProperty('--theme-secondary', prevSecondary);
        document.documentElement.style.setProperty('--theme-shadow', prevShadow);
      };
    }
  }, [lesson.id]);

  useEffect(() => {
    return () => {
      if (autoContinueTimerRef.current) clearTimeout(autoContinueTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const canGoPrevious = currentIndex > 0;
  const canGoNext = isReplayLevel
    ? currentIndex < adaptiveChallenges.length - 1
    : currentIndex < highestReachedIndex;

  const switchToIndex = useCallback((targetIndex: number) => {
    if (isTransitioning) return;
    if (targetIndex < 0 || targetIndex >= adaptiveChallenges.length) return;
    if (!isReplayLevel && targetIndex > highestReachedIndex) return;

    soundManager.play('click');
    setFeedback(null);
    setShowExplanation(false);
    setCurrentIndex(targetIndex);
  }, [adaptiveChallenges.length, highestReachedIndex, isReplayLevel, isTransitioning]);

  const handleGoToPrevious = useCallback(() => {
    if (canGoPrevious) {
      switchToIndex(currentIndex - 1);
    }
  }, [canGoPrevious, currentIndex, switchToIndex]);

  const handleGoToNext = useCallback(() => {
    if (canGoNext) {
      switchToIndex(currentIndex + 1);
    } else if (isChecked && currentIndex < adaptiveChallenges.length - 1) {
      handleContinue();
    }
  }, [canGoNext, currentIndex, isChecked, adaptiveChallenges.length, switchToIndex]);

  const handleCloudCovered = useCallback(() => {
    if (pendingIndexRef.current !== null) {
      const nextIdx = pendingIndexRef.current;
      pendingIndexRef.current = null;
      setHighestReachedIndex(prev => Math.max(prev, nextIdx));
      setCurrentIndex(nextIdx);
    }
  }, []);

  const handleCloudFinished = useCallback(() => {
    setIsTransitioning(false);
  }, []);

  const handleContinue = useCallback((forceSkip: boolean = false) => {
    if (isTransitioning) return; // Prevent double-triggering while transition is active

    if (autoContinueTimerRef.current) {
      clearTimeout(autoContinueTimerRef.current);
      autoContinueTimerRef.current = null;
    }
    
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }

    const currentChallenge = adaptiveChallenges[currentIndex];
    const isReading = isReadingChallenge(currentChallenge);

    if (!isChecked && !isReading && !forceSkip) return;
    
    // Save reading screen completion into history
    if (isReading) {
      setScreenHistory(prev => ({
        ...prev,
        [currentIndex]: {
          selectedOption: true,
          isChecked: true,
          isCorrect: true,
          feedback: 'correct'
        }
      }));
    }

    soundManager.play('click');
    setFeedback(null);

    // If currently reviewing a past question, simply step forward smoothly
    if (currentIndex < highestReachedIndex) {
      switchToIndex(currentIndex + 1);
      return;
    }

    if (currentIndex < adaptiveChallenges.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextChallenge = adaptiveChallenges[nextIndex];
      setHighestReachedIndex(prev => Math.max(prev, nextIndex));

      // CORE NAVIGATION RULE:
      // ONLY show the cloud transition when:
      // CURRENT SCREEN = INTERACTIVE and NEXT SCREEN = STORY / CONTENT
      // ("Challenge completed → back to the adventure/story.")
      if (shouldUseCloudTransition(currentChallenge, nextChallenge)) {
        // 1. Queue the next index to switch precisely when clouds cover the screen
        pendingIndexRef.current = nextIndex;
        
        // 2. Start preloading the critical story asset while cloud animation begins
        preloadChallengeAssets(nextChallenge, 1200);

        // 3. Start cloud transition
        setIsTransitioning(true);
      } else {
        // Normal fast, lightweight transition for all other cases:
        // Story → Story (no cloud)
        // Story → Interaction (no cloud)
        // Interaction → Interaction (no cloud)
        pendingIndexRef.current = null;
        setIsTransitioning(false);
        setCurrentIndex(nextIndex);
      }
    } else {
      setIsSessionFinished(true);
      soundManager.play('complete');
      haptic('complete');
      enterFullscreen();
    }
  }, [isChecked, isTransitioning, currentIndex, adaptiveChallenges, correctCount, onComplete, xpEarned, maxSessionStreak, highestReachedIndex, switchToIndex]);

  const handleSkipQuestion = useCallback(() => {
    if (isTransitioning) return;
    if (!isChecked) setAdminSkipped(true);
    handleContinue(true);
  }, [isTransitioning, isChecked, handleContinue]);

  const handleSkipLesson = useCallback(() => {
    if (isTransitioning) return;
    setShowQuitConfirm(false);
    setShowExplanation(false);
    setAdminSkipped(true);
    setIsSessionFinished(true);
  }, [isTransitioning]);

  useEffect(() => {
    setProgress(((currentIndex + 1) / adaptiveChallenges.length) * 100);
    // Robustly reset or restore state when challenge changes
    const isReadingScreen = isReadingChallenge(currentChallenge);
    const saved = screenHistoryRef.current[currentIndex];

    if (saved) {
      setSelectedOption(saved.selectedOption);
      setIsChecked(saved.isChecked);
      setIsCorrect(saved.isCorrect);
      setFeedback(saved.feedback ?? (saved.isCorrect ? 'correct' : 'incorrect'));
    } else {
      setSelectedOption(isReadingScreen ? true : null);
      setIsChecked(isReadingScreen ? true : false);
      setIsCorrect(isReadingScreen ? true : false);
      setFeedback(null);
    }
    setShowExplanation(false);
    
    if (currentChallenge?.type === 'rapid_fire' && !hasStartedRapidFire) {
      setShowRapidFireWarning(true);
    }
  }, [currentIndex, adaptiveChallenges.length, hasStartedRapidFire, currentChallenge]);

  // Preload next challenge assets/images to eliminate visual latency and keep layout warm
  useEffect(() => {
    if (currentIndex < adaptiveChallenges.length - 1) {
      return scheduleIdle(() => preloadNextChallengeAssets(adaptiveChallenges, currentIndex + 1));
    }
  }, [currentIndex, adaptiveChallenges]);

  const handleCheck = useCallback((manualOption?: any) => {
    if (isChecked || !currentChallenge) return;
    
    // Out of hearts check: if hearts/energy are depleted on an interactive question, block & prompt refill
    if (!skipHeartCheck && energy <= 0 && !isReadingChallenge(currentChallenge)) {
      soundManager.play('incorrect');
      haptic('wrong');
      onRefillEnergy?.();
      return;
    }
    
    // Ensure selectedOption is updated if manually provided (e.g., from RapidFire or StepDebugger)
    // Safeguard against React MouseEvent or other DOM events being captured as manualOption
    const isEvent = manualOption && (manualOption.nativeEvent || manualOption.preventDefault || manualOption.target);
    const optionToUse = (manualOption !== undefined && !isEvent) ? manualOption : selectedOption;
    if (manualOption !== undefined && !isEvent) {
      setSelectedOption(manualOption);
    }

    let correct = false;

    switch (currentChallenge.type) {
      case 'image_reveal':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.correctAnswer).trim().toLowerCase();
        break;
      case 'ai_tool_picker': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const tool = currentChallenge.toolPicker?.tools?.find((t: any) => t.id === optionToUse);
          correct = tool?.isCorrect === true;
        }
        break;
      }
      case 'prompt_battle': {
        const correctAns = currentChallenge.promptBattle?.correctAnswer || '';
        correct = String(optionToUse).trim().toUpperCase() === String(correctAns).trim().toUpperCase();
        break;
      }
      case 'before_after_ai': {
        const correctAns = currentChallenge.beforeAfterAi?.correctAnswer || '';
        correct = String(optionToUse).trim().toLowerCase() === String(correctAns).trim().toLowerCase();
        break;
      }
      case 'ai_for_school': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isBest === true;
        } else {
          const approach = currentChallenge.aiForSchool?.approaches?.find((a: any) => a.id === optionToUse);
          correct = approach?.isBest === true;
        }
        break;
      }
      case 'tool_match':
        correct = optionToUse === true;
        break;
      case 'result_ranker': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const out = currentChallenge.resultRanker?.outputs?.find((o: any) => o.id === optionToUse);
          correct = out?.isCorrect === true;
        }
        break;
      }
      case 'prompt_fixer': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const opt = currentChallenge.promptFixer?.options?.find((o: any) => o.text === optionToUse);
          correct = opt?.isCorrect === true;
        }
        break;
      }
      case 'ai_myth_fact': {
        const selectedStr = String(optionToUse).trim().toLowerCase();
        const isFactChoice = selectedStr === 'fact';
        const isMythChoice = selectedStr === 'myth';
        const statementIsFact = currentChallenge.aiMythFact?.isFact === true;
        correct = (statementIsFact && isFactChoice) || (!statementIsFact && isMythChoice);
        break;
      }
      case 'student_mission': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const step = currentChallenge.studentMission?.steps?.find((s: any) => s.id === optionToUse);
          correct = step?.isCorrect === true;
        }
        break;
      }
      case 'daily_life_ai': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const opt = currentChallenge.dailyLifeAi?.options?.find((o: any) => o.id === optionToUse);
          correct = opt?.isCorrect === true;
        }
        break;
      }
      case 'ai_prediction': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrect === true;
        } else {
          const choice = currentChallenge.aiPrediction?.choices?.find((c: any) => c.id === optionToUse);
          correct = choice?.isCorrect === true;
        }
        break;
      }
      case 'which_output_better': {
        const correctAns = currentChallenge.whichOutputBetter?.betterOption || '';
        correct = String(optionToUse).trim().toUpperCase() === String(correctAns).trim().toUpperCase();
        break;
      }
      case 'ai_assistant_builder':
        correct = true; // Any creative config is valid!
        break;
      case 'hidden_ai': {
        if (optionToUse && typeof optionToUse === 'object') {
          correct = optionToUse.isCorrectSpot === true;
        } else {
          const area = currentChallenge.hiddenAi?.areas?.find((a: any) => a.id === optionToUse);
          correct = area?.isCorrectSpot === true;
        }
        break;
      }
      case 'ai_vs_human':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.correctAnswer).trim().toLowerCase();
        break;
      case 'tap_correct_area':
        const correctSpotObj = currentChallenge.hotspots?.find((h: any) => h.isCorrectSpot);
        correct = (optionToUse as string) === correctSpotObj?.id;
        break;
      case 'memory_flip_cards':
        correct = optionToUse === true;
        break;
      case 'emoji_concepts':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.correctAnswer).trim().toLowerCase();
        break;
      case 'achievement_discovery':
        correct = optionToUse === true;
        break;
      case 'drag_and_drop':
        const assignments = (optionToUse as { [itemId: string]: string }) || {};
        const items = currentChallenge.items || [];
        correct = items.every(item => assignments[item.id] === item.correct_bucket);
        break;
      case 'c1_multiple_choice':
      case 'c8_tap_correct_object':
      case 'c9_true_false':
      case 'c10_swipe_left_right':
      case 'c15_drag_complete_diagram':
      case 'c18_audio_quiz':
        correct = String(optionToUse || '').trim().toLowerCase() === String(currentChallenge.correctAnswer || '').trim().toLowerCase();
        break;
      case 'c2_fill_in_blank':
        correct = String(optionToUse || '').trim().toLowerCase() === String(currentChallenge.correctAnswer || '').trim().toLowerCase();
        break;
      case 'c3_sentence_builder': {
        const sc = (optionToUse as string[]) || [];
        correct = sc.length === currentChallenge.chipsCorrect?.length &&
                  sc.every((chip, idx) => chip === currentChallenge.chipsCorrect?.[idx]);
        break;
      }
      case 'c4_concept_matcher':
      case 'c14_memory_flip_cards':
      case 'c16_eliminate_wrong':
      case 'w2_next_word':
      case 'w2_token_cut':
      case 'w2_tiny_gpt':
      case 'w2_verdict':
      case 'w2_key_trap':
      case 'w2_api_flow':
      case 'w2_bot_lab':
      case 'w2_memory':
      case 'w2_library':
      case 'w2_brain_boss':
      case 'w2_page_builder':
      case 'w2_layer_reveal':
      case 'w2_code_peek':
      case 'w2_robot_boot':
      case 'w2_code_fix':
      case 'w2_live_edit':
      case 'w2_prompt_ladder':
      case 'w2_prompt_fix':
      case 'w2_logo_maker':
      case 'w2_spot_problems':
      case 'w2_mockup_match':
      case 'w2_prompt_write':
      case 'w2_mockup_draw':
      case 'w2_mockup_send':
      case 'w2_tap_game':
      case 'w2_project_maker':
      case 'w2_publish':
      case 'w2_agent_sim':
      case 'w2_home_builder':
      case 'w2_bug_hunt':
      case 'w2_quiz_app':
        correct = optionToUse === true;
        break;
      case 'c5_bucket_sort':
      case 'c11_image_classification':
      case 'c12_label_diagram': {
        const ass = (optionToUse as { [itemId: string]: string }) || {};
        const its = currentChallenge.items || [];
        correct = its.every(item => ass[item.id] === item.correct_bucket);
        break;
      }
      case 'c6_timeline_sort':
      case 'c7_sequence_builder':
      case 'c17_arrange_images': {
        const ord = (optionToUse as string[]) || [];
        correct = ord.length === currentChallenge.correctOrder?.length && 
                  ord.every((id, idx) => id === currentChallenge.correctOrder?.[idx]);
        break;
      }
      case 'c13_hotspot_question': {
        const hSpotObj = currentChallenge.hotspots?.find((h: any) => h.isCorrectSpot);
        correct = (optionToUse as string) === hSpotObj?.id;
        break;
      }
      case 'fill_in_blank':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.correctAnswer).trim().toLowerCase();
        break;
      case 'spot_the_ai':
        const aiIds = currentChallenge.items?.filter(i => i.has_ai).map(i => i.id) || [];
        const selectedIds = (optionToUse as string[]) || [];
        correct = aiIds.length === selectedIds.length && aiIds.every(id => selectedIds.includes(id));
        break;
      case 'scenario_quest':
        correct = (optionToUse as any)?.is_best || false;
        break;
      case 'match_pairs':
        correct = optionToUse === true;
        break;
      case 'sort_sequence':
        const order = (optionToUse as string[]) || [];
        correct = order.length === currentChallenge.correctOrder?.length && 
                  order.every((id, idx) => id === currentChallenge.correctOrder?.[idx]);
        break;
      case 'build_concept':
        const selectedChips = (optionToUse as string[]) || [];
        correct = selectedChips.length === currentChallenge.chipsCorrect?.length &&
                  selectedChips.every((chip, idx) => chip === currentChallenge.chipsCorrect?.[idx]);
        break;
      case 'rapid_fire':
        // Update handling of rapid fire success
        correct = (optionToUse as number) > 0;
        break;
      case 'analogy_card':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.correctAnswer).trim().toLowerCase();
        break;
      case 'before_after_exp':
        correct = String(optionToUse).trim().toLowerCase() === String(currentChallenge.experiment?.reflectionQuestions[0].correctAnswer).trim().toLowerCase();
        break;
      case 'mystery_concept':
        correct = (optionToUse as string)?.toLowerCase().trim() === currentChallenge.mystery?.concept.toLowerCase().trim();
        break;
      case 'step_debugger':
        // Always mark as correct/success when finished as per user request
        correct = true;
        break;
      case 'argument_builder':
        const argAssignments = (optionToUse as { [key: number]: 'for' | 'against' }) || {};
        const argCards = currentChallenge.argument?.cards || [];
        correct = Object.keys(argAssignments).length === argCards.length && 
                  Object.entries(argAssignments).every(([idx, side]) => argCards[parseInt(idx)].side === side);
        break;
      case 'link_builder':
        const linkIndices = (optionToUse as number[]) || [];
        const linkPool = currentChallenge.linkBuilder?.pool || [];
        correct = linkPool.every((item, idx) => item.belongs === linkIndices.includes(idx));
        break;
      case 'open_response':
        correct = true; // Open response questions are reflective and always marked correct upon submission
        break;
      case 'myth_buster': {
        const selectedStr = String(optionToUse).trim().toLowerCase();
        const isFactChoice = selectedStr === 'fact';
        const isMythChoice = selectedStr === 'myth';
        const statementIsFact = currentChallenge.mythBuster?.isFact === true;
        correct = (statementIsFact && isFactChoice) || (!statementIsFact && isMythChoice);
        break;
      }
      case 'meme_screen':
      case 'gif_explainer':
      case 'comic_story':
      case 'fun_fact':
      case 'visual_analogy':
      case 'image_explainer':
      case 'ai_around_you':
      case 'before_after_story':
      case 'student_story':
      case 'interactive_reveal':
      case 'why_should_i_care':
      case 'content_screen':
      case 'visual_lesson_screen':
        correct = true;
        break;
      default:
        // Use flexible comparison for generic types
        const expected = String(currentChallenge.correctAnswer || '').trim().toLowerCase();
        const actual = String(optionToUse || '').trim().toLowerCase();
        correct = actual === expected;
    }

    setIsCorrect(correct);
    setIsChecked(true);

    const answerRecord = {
      selectedOption: optionToUse,
      isChecked: true,
      isCorrect: correct,
      feedback: (correct ? 'correct' : 'incorrect') as 'correct' | 'incorrect',
    };
    setScreenHistory(prev => ({ ...prev, [currentIndex]: answerRecord }));
    setHighestReachedIndex(prev => Math.max(prev, currentIndex));
    
    if (correct) {
      setFeedback('correct');
      setPositiveFeedback(POSITIVE_PHRASES[Math.floor(Math.random() * POSITIVE_PHRASES.length)]);
      onQuestionAnswered?.(true);

      const attemptCount = (attempts[currentIndex] || 0) + 1;
      const xpReward = attemptCount === 1 ? 5 : 2;
      
      setXpEarned(prev => prev + xpReward);
      setLastXpGain(xpReward);
      setCorrectCount(prev => prev + 1);
      const nextStreak = sessionStreak + 1;
      setSessionStreak(nextStreak);
      setMaxSessionStreak(m => Math.max(m, nextStreak));
      
      // Restore 1 full heart (5 energy units) every 5 correct answers in a row
      if (nextStreak > 0 && nextStreak % 5 === 0 && onStreakRestore) {
        onStreakRestore(5, nextStreak);
      }
      
      soundManager.play('correct');
      if (COMBO_MILESTONES.includes(nextStreak)) {
        haptic('combo');
        setComboMilestone({ level: nextStreak, key: Date.now() });
      } else {
        haptic('correct');
      }
      if (xpReward > 0) setXpFlyKey((k) => k + 1);
      
      // Feedback overlay disappears after 3 seconds
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
      }, 3000);
    } else {
      onQuestionAnswered?.(false);
      setAttempts(prev => ({ ...prev, [currentIndex]: (prev[currentIndex] || 0) + 1 }));
      setSessionStreak(0);
      setFeedback('incorrect');
      soundManager.play('incorrect');
      haptic('wrong');
    }
  }, [isChecked, currentChallenge, selectedOption, sessionStreak, onStreakRestore, onQuestionAnswered, attempts, currentIndex, energy, onRefillEnergy, skipHeartCheck]);

  const handleSelect = useCallback((option: any) => {
    if (isChecked) return;
    setSelectedOption(option);
    soundManager.play('click');
    
    // Auto-trigger check for single-select/quiz style exercises and complex auto-checking exercises
    const immediateCheckTypes = [
      'tap_right_answer', 'c1_multiple_choice', 'c9_true_false', 'c10_swipe_left_right',
      'ai_myth_fact', 'myth_buster', 'ai_vs_human', 'emoji_concepts', 'ai_tool_picker',
      'prompt_battle', 'before_after_ai', 'ai_for_school', 'result_ranker', 'prompt_fixer',
      'student_mission', 'daily_life_ai', 'ai_prediction', 'which_output_better',
      'analogy_card', 'before_after_exp', 'c18_audio_quiz', 'rapid_fire', 'step_debugger',
      'memory_flip_cards', 'achievement_discovery', ...W2_SELF_CHECK_TYPES
    ];

    if (currentChallenge && immediateCheckTypes.includes(currentChallenge.type)) {
       handleCheck(option);
    }
  }, [isChecked, currentChallenge, handleCheck]);

  const isW2Question = String(lesson?.id || '').startsWith('les_w4') && !!currentChallenge && !isReadingChallenge(currentChallenge);
  const isW2SelfCheck = isW2Question && W2_SELF_CHECK_TYPES.includes(currentChallenge.type);
  const w2RightAnswer = isW2Question && isChecked && !isCorrect ? correctAnswerFor(currentChallenge) : null;

  // World 2: a soft fade and a small arrow while there is more below (the button is at the end).
  const updateMoreBelow = useCallback(() => {
    const el = questionScrollRef.current;
    setMoreBelow(!!el && el.scrollHeight - el.scrollTop - el.clientHeight > 28);
  }, []);
  useEffect(() => {
    const el = questionScrollRef.current;
    if (!isW2Question || !el) { setMoreBelow(false); return; }
    el.scrollTop = 0;
    updateMoreBelow();
    const ro = new ResizeObserver(updateMoreBelow);
    ro.observe(el);
    Array.from(el.children).forEach(child => ro.observe(child));
    return () => ro.disconnect();
  }, [isW2Question, currentIndex, isSessionFinished, updateMoreBelow]);
  // After the answer: bring the result (and the right answer) into view.
  useEffect(() => {
    if (!isW2Question || !isChecked) return;
    const t = window.setTimeout(() => {
      const el = questionScrollRef.current;
      el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }, 250);
    return () => window.clearTimeout(t);
  }, [isW2Question, isChecked, currentIndex]);

  const renderExercise = () => {
    switch (currentChallenge.type) {
      case 'tap_right_answer':
        return (
          <TapRightAnswer 
            options={currentChallenge.options || []}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
            correctAnswer={currentChallenge.correctAnswer as string}
          />
        );
      case 'spot_the_ai':
        return (
          <SpotTheAI 
            items={currentChallenge.items || []}
            onSelect={handleSelect} 
            isChecked={isChecked}
          />
        );
      case 'analogy_card':
        return (
          <AnalogyCard 
            analogy={currentChallenge.analogy!}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            correctAnswer={currentChallenge.correctAnswer as string}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'drag_and_drop':
        return (
          <MemoizedDragAndDrop 
            buckets={currentChallenge.buckets || []}
            items={currentChallenge.items as any || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'fill_in_blank':
        return (
          <FillInBlank 
            sentence={currentChallenge.question}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer as string}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'match_pairs':
        return (
          <MemoizedMatchPairs 
            pairs={currentChallenge.pairs || (currentChallenge as any).matchingPairs || (currentChallenge as any).conceptPairs || (currentChallenge as any).options || (currentChallenge as any).items || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'sort_sequence':
        return (
          <MemoizedSortSequence 
            steps={currentChallenge.steps || []}
            correctOrder={currentChallenge.correctOrder || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'build_concept':
        return (
          <MemoizedBuildAConcept 
            targetSentence={currentChallenge.targetSentence || ''}
            chipsCorrect={currentChallenge.chipsCorrect || []}
            chipsDistractor={currentChallenge.chipsDistractor || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'scenario_quest':
        return (
          <ScenarioQuest 
            scenario={currentChallenge.scenario || ''}
            studentRole={currentChallenge.studentRole || ''}
            decisionPrompt={currentChallenge.decisionPrompt || ''}
            options={currentChallenge.scenarioOptions || []}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'rapid_fire':
        return (
          <RapidFire 
            questions={currentChallenge.questions || []}
            onComplete={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'before_after_exp':
        return (
          <BeforeAfterExperiment 
            conditionA={currentChallenge.experiment!.conditionA}
            conditionB={currentChallenge.experiment!.conditionB}
            reflectionQuestions={currentChallenge.experiment!.reflectionQuestions}
            onSelect={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'mystery_concept':
        return (
          <MysteryConcept 
            concept={currentChallenge.mystery!.concept}
            clues={currentChallenge.mystery!.clues}
            hotKeywords={currentChallenge.mystery!.hotKeywords}
            warmKeywords={currentChallenge.mystery!.warmKeywords}
            onSelect={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'step_debugger':
        return (
          <StepDebugger 
            processName={currentChallenge.question}
            steps={currentChallenge.steps as any || []}
            onSelect={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'argument_builder':
        return (
          <ArgumentBuilder 
            statement={currentChallenge.argument!.statement}
            cards={currentChallenge.argument!.cards}
            onSelect={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'link_builder':
        return (
          <LinkBuilder 
            centralConcept={currentChallenge.linkBuilder!.centralConcept}
            pool={currentChallenge.linkBuilder!.pool}
            onSelect={handleSelect}
            isChecked={isChecked}
          />
        );
      case 'open_response':
        return (
          <OpenResponse 
            question={currentChallenge.question}
            onSelect={handleSelect}
            isChecked={isChecked}
            value={selectedOption}
          />
        );
      case 'image_reveal':
        return (
          <ImageReveal 
            imageUrl={currentChallenge.imageUrl || ''}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer as string}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'ai_vs_human':
        return (
          <AIVsHuman 
            outputs={currentChallenge.outputs as any || []}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'tap_correct_area':
        return (
          <TapCorrectArea 
            imageUrl={currentChallenge.imageUrl || ''}
            hotspots={currentChallenge.hotspots || []}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'memory_flip_cards':
        return (
          <MemoryFlipCards 
            cards={currentChallenge.cards || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'emoji_concepts':
        return (
          <EmojiConcepts 
            emojiClue={currentChallenge.emojiClue || ''}
            options={currentChallenge.options || []}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
            correctAnswer={currentChallenge.correctAnswer as string}
          />
        );
      case 'achievement_discovery':
        return (
          <AchievementDiscovery 
            rewards={currentChallenge.rewards || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'ai_tool_picker':
        return (
          <AIToolPicker 
            toolPicker={currentChallenge.toolPicker}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'prompt_battle':
        return (
          <PromptBattle 
            promptBattle={currentChallenge.promptBattle}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'before_after_ai':
        return (
          <BeforeAfterAI 
            beforeAfterAi={currentChallenge.beforeAfterAi}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'ai_for_school':
        return (
          <AIForSchool 
            aiForSchool={currentChallenge.aiForSchool}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'tool_match':
        return (
          <ToolMatch 
            toolMatch={currentChallenge.toolMatch}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'result_ranker':
        return (
          <ResultRanker 
            resultRanker={currentChallenge.resultRanker}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'prompt_fixer':
        return (
          <PromptFixer 
            promptFixer={currentChallenge.promptFixer}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'ai_myth_fact':
        return (
          <AIMythFact 
            aiMythFact={currentChallenge.aiMythFact}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'student_mission':
        return (
          <StudentMission 
            studentMission={currentChallenge.studentMission}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'daily_life_ai':
        return (
          <DailyLifeAI 
            dailyLifeAi={currentChallenge.dailyLifeAi}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'ai_prediction':
        return (
          <AIPrediction 
            aiPrediction={currentChallenge.aiPrediction}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'which_output_better':
        return (
          <WhichOutputBetter 
            whichOutputBetter={currentChallenge.whichOutputBetter}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'ai_assistant_builder':
        return (
          <AIAssistantBuilder 
            aiAssistantBuilder={currentChallenge.aiAssistantBuilder}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'hidden_ai':
        return (
          <HiddenAI 
            hiddenAi={currentChallenge.hiddenAi}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'meme_screen':
        return (
          <MemeScreen 
            memeScreen={currentChallenge.memeScreen}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'gif_explainer':
        return (
          <GIFExplainer 
            gifExplainer={currentChallenge.gifExplainer}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'comic_story':
        return (
          <ComicStory 
            comicStory={currentChallenge.comicStory}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'fun_fact':
        return (
          <FunFact 
            funFact={currentChallenge.funFact}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'visual_analogy':
        return (
          <VisualAnalogy 
            visualAnalogy={currentChallenge.visualAnalogy}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'image_explainer':
        return (
          <ImageExplainer 
            imageExplainer={currentChallenge.imageExplainer}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'ai_around_you':
        return (
          <AIAroundYou 
            aiAroundYou={currentChallenge.aiAroundYou}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'myth_buster':
        return (
          <MythBuster 
            mythBuster={currentChallenge.mythBuster}
            bubbleQuestion={getBubbleQuestion(currentChallenge)}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'before_after_story':
        return (
          <BeforeAfterStory 
            beforeAfterStory={currentChallenge.beforeAfterStory}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'student_story':
        return (
          <StudentStory 
            studentStory={currentChallenge.studentStory}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'interactive_reveal':
        return (
          <InteractiveReveal 
            interactiveReveal={currentChallenge.interactiveReveal}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'why_should_i_care':
        return (
          <WhyShouldICare 
            whyShouldICare={currentChallenge.whyShouldICare}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
          />
        );
      case 'c1_multiple_choice':
        return (
          <TapRightAnswer 
            options={currentChallenge.options || []}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
            correctAnswer={currentChallenge.correctAnswer as string}
          />
        );
      case 'c2_fill_in_blank':
        return (
          <FillInBlank 
            sentence={currentChallenge.question}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer as string}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            isChecked={isChecked}
            isCorrect={isCorrect}
          />
        );
      case 'c3_sentence_builder':
        return (
          <MemoizedBuildAConcept 
            targetSentence={currentChallenge.targetSentence || ''}
            chipsCorrect={currentChallenge.chipsCorrect || []}
            chipsDistractor={currentChallenge.chipsDistractor || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c4_concept_matcher':
        return (
          <MemoizedMatchPairs 
            pairs={currentChallenge.pairs || (currentChallenge as any).matchingPairs || (currentChallenge as any).conceptPairs || (currentChallenge as any).options || (currentChallenge as any).items || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c5_bucket_sort':
        return (
          <MemoizedDragAndDrop 
            buckets={currentChallenge.buckets || []}
            items={currentChallenge.items as any || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c6_timeline_sort':
        return (
          <MemoizedSortSequence 
            steps={currentChallenge.steps || []}
            correctOrder={currentChallenge.correctOrder || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c7_sequence_builder':
        return (
          <C7SequenceBuilder 
            steps={currentChallenge.steps || []}
            correctOrder={currentChallenge.correctOrder || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c8_tap_correct_object':
        return (
          <C8TapCorrectObject 
            question={currentChallenge.question}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer || ''}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
            items={currentChallenge.items || (currentChallenge as any).images}
          />
        );
      case 'c9_true_false':
        return (
          <C9TrueFalse 
            correctAnswer={currentChallenge.correctAnswer || ''}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
          />
        );
      case 'c10_swipe_left_right':
        return (
          <C10SwipeLeftRight 
            question={currentChallenge.question}
            correctAnswer={currentChallenge.correctAnswer || ''}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
          />
        );
      case 'c11_image_classification':
        return (
          <C11ImageClassification 
            items={currentChallenge.items as any || []}
            buckets={currentChallenge.buckets || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c12_label_diagram':
        return (
          <C12LabelDiagram 
            imageUrl={currentChallenge.imageUrl || ''}
            hotspots={currentChallenge.hotspots || []}
            items={currentChallenge.items as any || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c13_hotspot_question':
        return (
          <C13HotspotQuestion 
            imageUrl={currentChallenge.imageUrl || ''}
            hotspots={currentChallenge.hotspots || []}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
          />
        );
      case 'c14_memory_flip_cards':
        return (
          <MemoryFlipCards 
            cards={currentChallenge.cards || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c15_drag_complete_diagram':
        return (
          <C15DragToCompleteDiagram 
            steps={currentChallenge.steps || []}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer || ''}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
          />
        );
      case 'c16_eliminate_wrong':
        return (
          <C16EliminateWrongAnswers 
            question={currentChallenge.question}
            options={currentChallenge.options as any || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c17_arrange_images':
        return (
          <C17ArrangeImages 
            items={currentChallenge.items as any || []}
            correctOrder={currentChallenge.correctOrder || []}
            isChecked={isChecked}
            onSelect={handleSelect}
          />
        );
      case 'c18_audio_quiz':
        return (
          <C18AudioQuiz 
            audioUrl={currentChallenge.audioUrl}
            options={currentChallenge.options || []}
            correctAnswer={currentChallenge.correctAnswer || ''}
            isChecked={isChecked}
            isCorrect={isCorrect}
            onSelect={handleSelect}
            selectedOption={selectedOption}
          />
        );
      case 'w2_next_word':
        return <W2NextWord key={currentChallenge.id} config={(currentChallenge as any).nextWord} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_token_cut':
        return <W2TokenCut key={currentChallenge.id} config={(currentChallenge as any).tokenCut} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_tiny_gpt':
        return <W2TinyGpt key={currentChallenge.id} config={(currentChallenge as any).tinyGpt} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_verdict':
        return <W2Verdict key={currentChallenge.id} config={(currentChallenge as any).verdict} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_key_trap':
        return <W2KeyTrap key={currentChallenge.id} config={(currentChallenge as any).keyTrap} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_api_flow':
        return <W2ApiFlow key={currentChallenge.id} config={(currentChallenge as any).apiFlow} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_bot_lab':
        return <W2BotLab key={currentChallenge.id} config={(currentChallenge as any).botLab} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_memory':
        return <W2Memory key={currentChallenge.id} config={(currentChallenge as any).memory} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_library':
        return <W2Library key={currentChallenge.id} config={(currentChallenge as any).library} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_brain_boss':
        return <W2BrainBoss key={currentChallenge.id} config={(currentChallenge as any).brainBoss} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_page_builder':
        return <W2PageBuilder key={currentChallenge.id} config={(currentChallenge as any).pageBuilder} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_layer_reveal':
        return <W2LayerReveal key={currentChallenge.id} config={(currentChallenge as any).layerReveal} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_code_peek':
        return <W2CodePeek key={currentChallenge.id} config={(currentChallenge as any).codePeek} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_robot_boot':
        return <W2RobotBoot key={currentChallenge.id} config={(currentChallenge as any).robotBoot} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_code_fix':
        return <W2CodeFix key={currentChallenge.id} config={(currentChallenge as any).codeFix} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_live_edit':
        return <W2LiveEdit key={currentChallenge.id} config={(currentChallenge as any).liveEdit} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_prompt_ladder':
        return <W2PromptLadder key={currentChallenge.id} config={(currentChallenge as any).promptLadder} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_prompt_fix':
        return <W2PromptFix key={currentChallenge.id} config={(currentChallenge as any).promptFix} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_logo_maker':
        return <W2LogoMaker key={currentChallenge.id} config={(currentChallenge as any).logoMaker} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_spot_problems':
        return <W2SpotProblems key={currentChallenge.id} config={(currentChallenge as any).spotProblems} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_mockup_match':
        return <W2MockupMatch key={currentChallenge.id} config={(currentChallenge as any).mockupMatch} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_mockup_draw':
        return <W2MockupDraw key={currentChallenge.id} config={(currentChallenge as any).mockupDraw} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_tap_game':
        return <W2TapGame key={currentChallenge.id} config={(currentChallenge as any).tapGame} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_home_builder':
        return <W2HomeBuilder key={currentChallenge.id} config={(currentChallenge as any).homeBuilder} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_agent_sim':
        return <W2AgentSim key={currentChallenge.id} config={(currentChallenge as any).agentSim} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_project_maker':
        return <W2ProjectMaker key={currentChallenge.id} config={(currentChallenge as any).projectMaker} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_publish':
        return <W2Publish key={currentChallenge.id} config={(currentChallenge as any).publish} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_bug_hunt':
        return <W2BugHunt key={currentChallenge.id} config={(currentChallenge as any).bugHunt} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_quiz_app':
        return <W2QuizApp key={currentChallenge.id} config={(currentChallenge as any).quizApp} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_mockup_send':
        return <W2MockupSend key={currentChallenge.id} config={(currentChallenge as any).mockupSend} isChecked={isChecked} onSelect={handleSelect} />;
      case 'w2_prompt_write':
        return <W2PromptWrite key={currentChallenge.id} config={(currentChallenge as any).promptWrite} isChecked={isChecked} onSelect={handleSelect} />;
      case 'content_screen':
      case 'visual_lesson_screen': {
        return null;
      }
      default:
        return <div>Exercise type {currentChallenge.type} not implemented yet.</div>;
    }
  };

  if (isSessionFinished) {
    const interactiveQuestions = adaptiveChallenges.filter(c => !isReadingChallenge(c));
    const totalQuestionCount = interactiveQuestions.length > 0 ? interactiveQuestions.length : adaptiveChallenges.length;
    const answeredAccuracy = totalQuestionCount > 0 ? Math.min(1, correctCount / totalQuestionCount) : 1;
    const finalAccuracy = adminSkipped ? Math.max(PASS_ACCURACY, answeredAccuracy) : answeredAccuracy;
    const isChallengeOrGuardian = lesson.isChallenge || lesson.isBonus;
    const requiredAccuracy = isChallengeOrGuardian ? 0.6 : 0;
    const didPass = !isChallengeOrGuardian || finalAccuracy >= 0.6;
    const sessionMascotUrl = '/heading_aibo.webp';

    return (
      <MainLessonCompletionScreen
        title={
          !didPass
            ? (lesson.isBonus ? 'Guardian Defeated You!' : 'Challenge Not Cleared!')
            : 'Lesson Completed'
        }
        correctCount={correctCount}
        totalQuestions={totalQuestionCount}
        earnedCookies={displayCookies || Number(lesson.xpReward || (lesson as any).xp_reward || 100)}
        earnedXp={grantedXp ?? Number(lesson.xpReward || (lesson as any).xp_reward || 100)}
        streak={maxSessionStreak || 1}
        requiredAccuracy={adminSkipped ? 0 : PASS_ACCURACY}
        userRating={userRating}
        onRatingChange={(rating) => setUserRating(rating)}
        isSubmitting={isCompleting}
        onRetry={() => {
          if (isCompletingRef.current) return;
          isCompletingRef.current = true;
          setTimeout(() => { isCompletingRef.current = false; }, 2000);
          if (onRetryLesson) {
            onRetryLesson();
            return;
          }
          setIsCompleting(true);
          exitFullscreen();
          try {
            onComplete(0, finalAccuracy, maxSessionStreak || 1);
          } catch (err) {
            console.error('[LessonSession] onRetry error:', err);
            onClose();
          }
        }}
        onProceed={() => {
          if (isCompletingRef.current) return;
          isCompletingRef.current = true;
          setTimeout(() => { isCompletingRef.current = false; }, 2000);
          setIsCompleting(true);
          requestAnimationFrame(() => {
            exitFullscreen();
            try {
              onComplete(Number(lesson.xpReward || (lesson as any).xp_reward || 100), isNaN(finalAccuracy) ? 1.0 : finalAccuracy, maxSessionStreak || 1);
            } catch (err) {
              console.error('[LessonSession] onProceed error:', err);
              onClose();
            }
          });
        }}
        lessonId={lesson.id}
        screenId={currentChallenge?.id || 'completion'}
        language={narrationLanguage}
        fallbackNarrations={currentChallenge?.audioNarrations}
        challenges={adaptiveChallenges}
        mascotUrl={sessionMascotUrl}
      />
    );
  }

  if (!isStarted) {
    const startLesson = () => {
      setIsStarted(true);
      soundManager.play('click');
    };
    const posterUrl = previewVideo?.posterUrl;
    return (
      <div className="absolute inset-0 z-[400] flex flex-col overflow-hidden select-none text-white bg-[radial-gradient(120%_70%_at_50%_0%,#4c1d95_0%,#2e1065_45%,#140a2e_100%)]">
        {/* Blurred backdrop from the first video's poster */}
        {posterUrl && (
          <img src={posterUrl} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 pointer-events-none" />
        )}

        <div className="relative z-10 flex items-center px-4 pt-[max(env(safe-area-inset-top),0.9rem)]">
          <button
            onClick={onClose}
            aria-label="Close lesson"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          {lessonConcept && (
            <span className="px-3 h-8 inline-flex items-center rounded-full bg-white/10 border border-white/10 text-[11px] font-display font-black tracking-wide">
              Unit {lessonConcept.unitNumber} · Lesson {lessonConcept.lessonNumber}
            </span>
          )}
        </div>

        <div className="relative z-10 flex-1 min-h-0 flex flex-col px-5 pt-4 pb-[max(env(safe-area-inset-bottom),1.25rem)] max-w-md w-full mx-auto">
          {/* Sneak peek: the lesson's first video, muted and looping */}
          <motion.button
            type="button"
            onClick={startLesson}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 160, damping: 18 }}
            aria-label="Start lesson"
            className="relative flex-1 min-h-[180px] self-center max-w-full aspect-[9/16] rounded-[28px] overflow-hidden bg-black/50 ring-1 ring-white/15 shadow-[0_18px_40px_rgba(10,0,40,0.55)] cursor-pointer"
          >
            {previewVideo ? (
              <video
                src={previewVideo.url}
                poster={posterUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : lesson.isChest ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <ChestIcon isLocked={false} isCurrent={true} isOpen={false} className="w-28 h-28" />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Star size={88} className="text-amber-300 fill-amber-300 drop-shadow-[0_6px_20px_rgba(251,191,36,0.5)]" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30 pointer-events-none" />
            {previewVideo && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] font-black uppercase tracking-[0.14em]">
                <Clapperboard className="w-3 h-3" /> Sneak peek
              </span>
            )}
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/95 text-violet-700 flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
            >
              <Play className="w-7 h-7 ml-1 fill-current" />
            </motion.span>
            <div className="absolute inset-x-0 bottom-0 p-4 text-left">
              <h2 className="font-display font-black text-[26px] leading-[1.08] tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                {lesson.title}
              </h2>
              {lesson.description && (
                <p className="mt-1 text-[13px] font-semibold text-white/80 leading-snug line-clamp-2">{lesson.description}</p>
              )}
            </div>
          </motion.button>

          {/* What you'll learn */}
          {lessonConcept && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.3 }}
              className="mt-4 rounded-[22px] bg-white text-slate-900 px-4 py-3.5 shadow-[0_10px_30px_rgba(10,0,40,0.35)]"
            >
              <p className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.14em] text-violet-600">
                <Sparkles className="w-3 h-3" /> You'll learn
              </p>
              <p className="mt-1 font-display font-black text-[20px] leading-tight text-violet-700">{lessonConcept.term}</p>
              <p className="mt-0.5 text-[14px] font-bold text-slate-600 leading-snug">{lessonConcept.line}</p>
            </motion.div>
          )}

          {/* What's inside */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="mt-3 flex items-center justify-center gap-2 text-[12px] font-black"
          >
            {previewVideo && (
              <span className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-white/10 border border-white/10">
                <Clapperboard className="w-3.5 h-3.5 text-fuchsia-300" /> Story
              </span>
            )}
            {questionCount > 0 && (
              <span className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-white/10 border border-white/10">
                <CircleHelp className="w-3.5 h-3.5 text-sky-300" /> {questionCount} questions
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200">
              <Cookie className="w-3.5 h-3.5" /> +{lesson.xpReward}
            </span>
          </motion.div>

          <motion.button
            onClick={startLesson}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.3 }}
            className="mt-4 w-full h-14 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-display font-black text-lg uppercase tracking-wider shadow-[0_6px_0_#5b21b6] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" /> {previewVideo ? 'Watch & start' : 'Start'}
          </motion.button>
          {canSkip && (
            <button
              type="button"
              onClick={handleSkipLesson}
              className="mt-3 w-full py-2 text-sm font-display font-black text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              Skip whole lesson (admin) ➔
            </button>
          )}
        </div>
      </div>
    );
  }

  // Direct, optimized rendering of Story Scene layouts (Content Screen / Visual Lesson Screen)
  // This completely bypasses standard parent elements (Header, Question layout, empty Content areas, Check Footers)
  // to avoid white flashes, component rebuilds, flickering, and broken immersion.
  if (currentChallenge && isStoryScreen(currentChallenge) && currentStoryVideo) {
    const nextChallenge = adaptiveChallenges[currentIndex + 1];
    const nextVideo = getStoryVideo(nextChallenge);
    const screenId = currentChallenge.id;
    return (
      <div className="absolute inset-0 z-[400] bg-[#140a2e] flex flex-col overflow-hidden">
        <CloudTransition
          isActive={isTransitioning}
          onCovered={handleCloudCovered}
          onFinished={handleCloudFinished}
        />

        <LessonVideoScreen
          key={`video-${lesson.id}-${currentIndex}-${screenId}`}
          video={currentStoryVideo}
          text={getVideoScreenText(currentChallenge, currentStoryVideo, language)}
          nextVideoUrl={nextVideo?.url || null}
          continueLabel={getVideoContinueLabel(currentStoryVideo, language)}
          alreadyWatched={currentIndex < highestReachedIndex}
          isLessonCompletedBefore={completedBeforeSession}
          canSkip={canSkip}
          concept={lessonConcept}
          nextIsQuestion={!!nextChallenge && !isReadingChallenge(nextChallenge)}
          progress={progress}
          currentIndex={currentIndex}
          totalScreens={adaptiveChallenges.length}
          energy={energy}
          nextEnergyIn={nextEnergyIn}
          language={narrationLanguage}
          onLanguageChange={handleNarrationLanguageChange}
          onPrevious={handleGoToPrevious}
          canGoPrevious={canGoPrevious}
          onContinue={() => handleContinue(true)}
          onClose={handleRequestClose}
          onFail={(reason) => handleStoryVideoFail(screenId, reason)}
        />

        <QuitLessonConfirmationModal
          isOpen={showQuitConfirm}
          currentQuestionIndex={currentIndex}
          totalQuestions={adaptiveChallenges.length}
          onResume={() => setShowQuitConfirm(false)}
          onQuit={handleConfirmQuit}
          onSkipLesson={canSkip ? handleSkipLesson : undefined}
        />
      </div>
    );
  }

  if (currentChallenge && isStoryScreen(currentChallenge)) {
    const ch = currentChallenge as any;
    const rawContentData = ch.contentScreen || ch.visualLessonScreen || {};
    // Empty strings in the nested object (e.g. mediaUrl: "") must not overwrite the
    // fallbacks computed from top-level fields (e.g. imageUrl), so drop blanks before spreading.
    const nonEmptyRawContentData = Object.fromEntries(
      Object.entries(rawContentData).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const storyContentData = {
      id: currentChallenge.id,
      sceneType: rawContentData.sceneType || 
                 ch.sceneType || 
                 ch.type,
      mediaType: rawContentData.mediaType || 
                 ch.mediaType || 'image',
      mediaUrl: rawContentData.mediaUrl || 
                ch.mediaUrl || 
                ch.contentMediaUrl || 
                ch.imageUrl || 
                ch.image_url,
      badge: rawContentData.badge || 
             ch.badge || 
             (ch.type === 'hero_scene' ? 'HERO SCENE' : 
              ch.type === 'cinematic_scene' ? 'CINEMATIC' : 
              ch.type === 'dialogue_strip_scene' ? 'STORY DIALOGUE' : 
              ch.type === 'celebration_scene' ? 'CELEBRATION' : 'STORY SCENE'),
      heading: rawContentData.heading || 
               ch.heading || 
               ch.contentHeading || 
               ch.question || 
               ch.title,
      subheading: rawContentData.subheading || 
                  ch.subheading || 
                  ch.contentSubheading,
      contentBody: rawContentData.contentBody || 
                   ch.contentBody || 
                   pickLocalizedExplanationText(ch, language) || 
                   ch.celebrationText || 
                   ch.content,
      highlightBox: rawContentData.highlightBox || 
                    ch.highlightBox,
      quote: rawContentData.quote || 
             ch.quote,
      quoteAuthor: rawContentData.quoteAuthor || 
                   ch.quoteAuthor,
      bottomMessage: rawContentData.bottomMessage || 
                     ch.bottomMessage,
      dialogue: rawContentData.dialogue || 
                ch.dialogue || 
                ch.dialogueMessages || 
                ch.messages,
      panels: rawContentData.panels || 
              ch.panels,
      ...nonEmptyRawContentData
    };

    return (
      <div 
        onPointerDownCapture={() => soundManager.resumeLessonMusic()}
        className="absolute inset-0 z-[400] bg-slate-950 flex flex-col overflow-hidden"
      >
        <CloudTransition
          isActive={isTransitioning}
          onCovered={handleCloudCovered}
          onFinished={handleCloudFinished}
        />

        <VisualLessonScreen
          key={`story-${lesson.id}-${currentIndex}-${currentChallenge.id}`}
          contentData={storyContentData}
          onSelect={handleSelect}
          selectedOption={selectedOption}
          isChecked={isChecked}
          onContinue={handleContinue}
          onPrevious={handleGoToPrevious}
          canGoPrevious={canGoPrevious}
          onNext={handleGoToNext}
          canGoNext={canGoNext}
          progress={progress}
          currentIndex={currentIndex}
          totalChallenges={adaptiveChallenges.length}
          onClose={handleRequestClose}
          energy={energy}
          nextEnergyIn={nextEnergyIn}
          audioIsPlaying={screenAudio.isPlaying}
          audioIsLoading={screenAudio.isLoading}
          audioHasAudio={screenAudio.hasAudio}
          onTogglePlay={screenAudio.togglePlay}
          onReplay={screenAudio.replay}
          language={narrationLanguage}
          onLanguageChange={handleNarrationLanguageChange}
        />

        <QuitLessonConfirmationModal
          isOpen={showQuitConfirm}
          currentQuestionIndex={currentIndex}
          totalQuestions={adaptiveChallenges.length}
          onResume={() => setShowQuitConfirm(false)}
          onQuit={handleConfirmQuit}
          onSkipLesson={canSkip ? handleSkipLesson : undefined}
        />
      </div>
    );
  }

  // Footer / feedback sheet. World 2 questions put it at the end of the scroll area, others pin it to the bottom.
  const footer = (
      <div className={`relative z-10 p-4 sm:p-6 border-t-2 transition-all duration-300 ${
        isReadingChallenge(currentChallenge)
          ? 'shadow-lg bg-white dark:bg-[#242424] border-slate-100 dark:border-slate-800'
          : !isChecked 
            ? 'shadow-lg bg-white dark:bg-[#242424] border-slate-100 dark:border-slate-800'
            : isCorrect 
              ? 'shadow-lg ' + 'bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/70 dark:via-teal-950/60 dark:to-emerald-950/70 border-emerald-200 dark:border-emerald-800/80' 
              : 'shadow-lg ' + 'bg-gradient-to-r from-amber-50 via-rose-50 to-orange-50 dark:from-rose-950/70 dark:via-orange-950/60 dark:to-rose-950/70 border-rose-200 dark:border-rose-800/80'
      }`}>
        <div className="max-w-2xl mx-auto flex flex-col gap-4">
          {isChecked && currentChallenge && !isReadingChallenge(currentChallenge) && (
            <motion.div 
              ref={feedbackPanelRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <motion.div
                  initial={{ scale: 0.6, rotate: 0 }}
                  animate={isCorrect ? { scale: [0.6, 1.12, 1] } : { scale: [0.6, 1, 1], rotate: [0, 0, -8, 8, -4, 0] }}
                  transition={{ duration: isCorrect ? 0.45 : 0.6, ease: 'easeOut' }}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${
                  isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                }`}>
                  {isCorrect ? (
                    <CheckCircle2 className="w-7 h-7 stroke-[2.5]" />
                  ) : (
                    <AlertCircle className="w-7 h-7 stroke-[2.5]" />
                  )}
                </motion.div>
                <div>
                  <h4 className={`font-display font-black text-xl leading-tight ${isCorrect ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'}`}>
                    {isCorrect ? (
                      currentChallenge.type === 'step_debugger' ? "Let's Go! 🚀" : 
                      currentChallenge.type === 'open_response' ? "Brilliant Insight! 💡" : 
                      'Awesome Job! 🎉'
                    ) : 'Good Try! 🌱'}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-bold mt-0.5">
                    {isCorrect ? "You're mastering this concept!" : "Mistakes are just learning in disguise!"}
                  </p>
                  {isCorrect && (lastXpGain > 0 || sessionStreak >= 2) && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {lastXpGain > 0 && (
                        <motion.span
                          ref={xpChipRef}
                          initial={{ opacity: 0, y: 6, scale: 0.85 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 20 }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 dark:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-700 text-[11px] font-black text-emerald-700 dark:text-emerald-300"
                        >
                          <Zap className="w-3 h-3 fill-current" /> +{lastXpGain} XP
                        </motion.span>
                      )}
                      <ComboFlameBadge streak={sessionStreak} />
                    </div>
                  )}
                </div>
              </div>

              {/* Explain button if available */}
              <button 
                onClick={() => {
                  setShowExplanation(true);
                  soundManager.play('click');
                }}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
                  isCorrect 
                    ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-200 border border-emerald-300 dark:border-emerald-700' 
                    : 'bg-white dark:bg-[#303030] text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-[#2e3e5c] border-2 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span>💡 Explain</span>
              </button>
            </motion.div>
          )}

          {w2RightAnswer && (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-3.5 py-3 text-left dark:border-emerald-600 dark:bg-emerald-950/60">
              <p className="mb-1 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">✅ Right answer</p>
              <ol className="max-h-32 space-y-1 overflow-y-auto">
                {w2RightAnswer.lines.map((line, i) => (
                  <li key={i} className={`flex items-start gap-2 text-sm font-bold leading-snug text-slate-800 dark:text-emerald-50 ${w2RightAnswer.code ? 'font-mono break-all' : ''}`}>
                    {w2RightAnswer.ordered && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-black text-white">{i + 1}</span>
                    )}
                    <span className="min-w-0">{line}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {w2Slot?.hint && !isChecked && (
            <p className="-mb-1 text-center text-[13px] font-bold leading-snug text-slate-500 dark:text-slate-400">{w2Slot.hint}</p>
          )}

          <motion.div
            key={`footer-${currentChallenge?.id ?? currentIndex}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0.15 } : { delay: 0.22, type: 'spring', stiffness: 380, damping: 30 }}
            className="w-full"
          >
          {currentIndex < highestReachedIndex && !(isW2SelfCheck && !isChecked && w2Slot) ? (
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={() => {
                  setShowExplanation(true);
                  soundManager.play('click');
                }}
                className="btn-3d flex-1 py-4 text-base sm:text-lg font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-2 border-amber-300 dark:border-amber-700/60 hover:bg-amber-100 shadow-[0_6px_0_#d97706] active:translate-y-1 active:shadow-[0_2px_0_#d97706] cursor-pointer rounded-2xl flex items-center justify-center gap-2"
              >
                <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span>💡 EXPLORE EXPLANATION</span>
              </button>
              <button
                type="button"
                disabled={isTransitioning}
                onClick={() => { haptic('tap'); handleGoToNext(); }}
                className="btn-3d flex-1 py-4 text-base sm:text-lg font-black uppercase tracking-wider btn-3d-blue cursor-pointer disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-[0_6px_0_#1899d6] active:translate-y-1 active:shadow-[0_2px_0_#1899d6] text-white flex items-center justify-center gap-2"
              >
                <span>{currentIndex + 1 === highestReachedIndex ? 'RESUME LEVEL 🚀' : 'NEXT SCREEN ➔'}</span>
              </button>
            </div>
          ) : isChecked && !isCorrect && !isReadingChallenge(currentChallenge) ? (
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                onClick={() => {
                  setShowExplanation(true);
                  soundManager.play('click');
                }}
                className="btn-3d flex-1 py-4 text-base sm:text-lg font-black uppercase tracking-wider bg-white dark:bg-[#303030] text-slate-800 dark:text-white border-2 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#2e3e5c] shadow-[0_6px_0_#E2E8F0] dark:shadow-[0_6px_0_#0f1422] active:translate-y-1 active:shadow-[0_2px_0_#E2E8F0] dark:active:shadow-[0_2px_0_#0f1422] cursor-pointer rounded-2xl flex items-center justify-center gap-2"
              >
                <span>💡 ASK CHIKOO WHY</span>
              </button>
              <button
                disabled={isTransitioning}
                onClick={() => { haptic('tap'); handleContinue(); }}
                className="btn-3d flex-1 py-4 text-base sm:text-lg font-black uppercase tracking-wider btn-3d-red cursor-pointer disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-[0_6px_0_#c2410c] active:translate-y-1 active:shadow-[0_2px_0_#c2410c] text-white"
              >
                <span>CONTINUE</span>
              </button>
            </div>
          ) : isReadingChallenge(currentChallenge) ? (
            <div className="flex items-center gap-3 w-full">
              <button
                disabled={isTransitioning}
                onClick={() => { haptic('tap'); handleContinue(true); }}
                className="btn-3d flex-1 py-4 text-xl uppercase tracking-wider btn-3d-blue cursor-pointer disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-[0_6px_0_#1899d6] active:translate-y-1 active:shadow-[0_2px_0_#1899d6] text-white"
              >
                <span>CONTINUE</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 w-full">
              {isW2SelfCheck && !isChecked ? (
                // These screens check themselves: one button (theirs), or a short tip when the kid taps a choice.
                !w2Slot ? (
                  <p className="flex min-h-[60px] flex-1 items-center justify-center text-center text-base font-extrabold text-slate-400 dark:text-slate-500">👆 Tap on the screen to play</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => w2Slot.press()}
                    disabled={isTransitioning || w2Slot.disabled}
                    className={`btn-3d flex-1 py-4.5 text-xl font-display font-black tracking-wide cursor-pointer rounded-2xl transition-all disabled:opacity-50 disabled:pointer-events-none ${
                      w2Slot.disabled
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#1f1e1c]'
                        : 'btn-3d-green shadow-[0_6px_0_#059669] active:translate-y-1 active:shadow-[0_2px_0_#059669] text-white'
                    }`}
                  >
                    {w2Slot.label}
                  </button>
                )
              ) : (
              <button
                onClick={() => { haptic('tap'); if (isChecked) handleContinue(); else handleCheck(); }}
                disabled={isTransitioning || !isQuestionTypingComplete || (selectedOption === null && !['spot_the_ai', 'rapid_fire'].includes(currentChallenge?.type))}
                className={`btn-3d flex-1 py-4.5 text-xl font-display font-black uppercase tracking-wider cursor-pointer rounded-2xl transition-all disabled:opacity-50 disabled:pointer-events-none ${
                  (selectedOption === null && !['spot_the_ai', 'rapid_fire'].includes(currentChallenge?.type)) || !isQuestionTypingComplete
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#1f1e1c]' 
                    : isChecked 
                      ? isCorrect 
                        ? 'btn-3d-green shadow-[0_6px_0_#059669] active:translate-y-1 active:shadow-[0_2px_0_#059669] text-white' 
                        : 'btn-3d-red shadow-[0_6px_0_#c2410c] active:translate-y-1 active:shadow-[0_2px_0_#c2410c] text-white'
                      : 'btn-3d-blue shadow-[0_6px_0_#1899d6] active:translate-y-1 active:shadow-[0_2px_0_#1899d6] text-white'
                }`}
              >
                {isChecked ? 'CONTINUE ➔' : 'CHECK ANSWER'}
              </button>
              )}
            </div>
          )}
          </motion.div>
        </div>
      </div>
  );

  return (
    <div 
      onPointerDownCapture={() => soundManager.resumeLessonMusic()}
      className="absolute inset-0 z-[400] bg-slate-50 dark:bg-[#141720] flex flex-col text-slate-800 dark:text-slate-100"
    >
      <CloudTransition
        isActive={isTransitioning}
        onCovered={handleCloudCovered}
        onFinished={handleCloudFinished}
      />

      {/* Rapid Fire Warning Overlay */}
      <AnimatePresence>
        {showRapidFireWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1200] bg-chikoo-blue-500 flex items-center justify-center p-6 text-center"
          >
            <div className="max-w-xs w-full space-y-8">
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-2xl"
              >
                <Star size={48} className="text-chikoo-blue-500 fill-chikoo-blue-500" />
              </motion.div>
              <div className="space-y-4">
                <h3 className="text-4xl font-display font-black text-white uppercase tracking-tighter italic">Get Ready!</h3>
                <p className="text-chikoo-blue-50 font-bold text-lg">
                  A Rapid Fire Blitz is starting! You have 30 seconds to answer as many as you can.
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowRapidFireWarning(false);
                  setHasStartedRapidFire(true);
                  soundManager.play('click');
                }}
                className="btn-3d w-full py-5 bg-white text-chikoo-blue-500 rounded-[2.5rem] font-display font-black text-2xl shadow-[0_8px_0_#cbd5e1] hover:translate-y-1 active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider cursor-pointer"
              >
                I'm Ready!
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Explanation Overlay */}
      <ChikooExplanationOverlay
        isOpen={showExplanation}
        isCorrect={isCorrect}
        challenge={currentChallenge}
        selectedOption={selectedOption}
        lessonId={lesson?.id}
        onClose={() => setShowExplanation(false)}
        onTryAgain={() => {
          setIsChecked(false);
          setIsCorrect(false);
          setFeedback(null);
          setSelectedOption(null);
          setShowExplanation(false);
        }}
      />

      {/* Top Bar with Playful Candy Gradient Progress Bar */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-2 sm:gap-4 border-b border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-[#242424]/95 backdrop-blur-md sticky top-0 z-50">
        <button 
          onClick={handleRequestClose} 
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 active:scale-95"
          title="Exit Lesson"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
        </button>

        {/* Previous Button */}
        <button
          onClick={handleGoToPrevious}
          disabled={!canGoPrevious || isTransitioning}
          className="p-2 sm:p-2.5 rounded-2xl transition-all cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 disabled:opacity-25 disabled:pointer-events-none"
          title="Previous Question"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
        </button>

        {/* Playful Animated Progress Bar + Screen Segments */}
        <div className="flex-1 flex flex-col gap-1.5 relative py-1">
          <motion.div ref={progressBarRef} animate={progressBarControls} className="relative will-change-transform">
            <div className="h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner border border-slate-200/60 dark:border-slate-700 relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(progress, 4)}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
                className="h-full bg-gradient-to-r from-sky-400 via-chikoo-blue-500 to-indigo-500 rounded-full relative overflow-hidden"
              >
                {/* Gloss highlight */}
                <div className="absolute inset-0 bg-white/25 rounded-full h-1/2" />
                {/* Shine sweep each time progress increases */}
                {shineKey > 0 && (
                  <motion.div
                    key={shineKey}
                    aria-hidden
                    initial={{ x: '-120%' }}
                    animate={{ x: '520%' }}
                    transition={{ duration: 0.7, ease: 'easeInOut', delay: 0.15 }}
                    className="absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none will-change-transform"
                  />
                )}
              </motion.div>
            </div>
            {/* Spark burst at the leading edge when crossing 50% / hitting 100% */}
            <ProgressSparks burstKey={sparkBurst.key} big={sparkBurst.big} leftPct={Math.max(progress, 4)} />
          </motion.div>

          {/* Segment Dots for quick jump / review */}
          {adaptiveChallenges.length > 1 && (
            <div className="flex items-center justify-between gap-1 px-0.5">
              {adaptiveChallenges.map((_, idx) => {
                const isCurrent = idx === currentIndex;
                const isUnlocked = isReplayLevel || idx <= highestReachedIndex;
                const historyItem = screenHistory[idx];
                const isPastCorrect = historyItem?.isCorrect;
                const isPastAnswered = historyItem?.isChecked;

                return (
                  <button
                    key={idx}
                    disabled={!isUnlocked || isTransitioning}
                    onClick={() => switchToIndex(idx)}
                    title={`Question ${idx + 1}${!isUnlocked ? ' (Locked)' : ''}`}
                    className={`h-1.5 rounded-full flex-1 transition-all cursor-pointer disabled:cursor-not-allowed ${
                      isCurrent
                        ? 'bg-chikoo-blue-500 h-2 shadow-[0_0_8px_rgba(30,136,229,0.7)] scale-y-125'
                        : isPastAnswered
                          ? isPastCorrect
                            ? 'bg-emerald-400 dark:bg-emerald-500 hover:opacity-80'
                            : 'bg-rose-400 dark:bg-rose-500 hover:opacity-80'
                          : isUnlocked
                            ? 'bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'
                            : 'bg-slate-200/50 dark:bg-slate-800/80 opacity-40'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={canSkip && !isReplayLevel && currentIndex >= highestReachedIndex ? handleSkipQuestion : handleGoToNext}
          disabled={!(canGoNext || canSkip) || isTransitioning}
          className="p-2 sm:p-2.5 rounded-2xl transition-all cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 disabled:opacity-25 disabled:pointer-events-none"
          title="Next Question"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              const nextState = !soundManager.isMusicEnabled();
              soundManager.setMusicEnabled(nextState);
              soundManager.play('click');
            }}
            className={`p-2 rounded-2xl transition-all cursor-pointer ${
              isMusicEnabled 
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 shadow-sm border border-indigo-200/50 dark:border-indigo-800/50' 
                : 'bg-slate-100 dark:bg-[#303030] text-slate-400 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#2e3e5c]'
            }`}
            title={isMusicEnabled ? 'Storyline Music On' : 'Storyline Music Off'}
          >
            {isMusicEnabled ? (
              <Music className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <span className="relative flex items-center justify-center w-4 h-4">
                <Music className="w-4 h-4 stroke-[2.5] opacity-40" />
                <span className="absolute w-4 h-0.5 bg-slate-400 rotate-45 rounded-full" />
              </span>
            )}
          </button>
          

          <span className="text-xs font-display font-black text-slate-500 px-2.5 py-1 bg-slate-100 rounded-xl min-w-[3.5rem] text-center">
            {currentIndex + 1} / {adaptiveChallenges.length}
          </span>

          <EnergyIndicator 
            energyUnits={energy} 
            nextChargingIn={nextEnergyIn} 
            showZap={true} 
            className="scale-75 origin-right cursor-pointer" 
            onRefill={onRefillEnergy}
          />
        </div>
      </div>

      {/* Content */}
      <div
        ref={questionScrollRef}
        onScroll={isW2Question ? updateMoreBelow : undefined}
        className={`relative z-10 flex-1 overflow-y-auto scrollbar-hide w-full flex flex-col ${isW2Question ? '' : 'px-4 py-6 max-w-2xl mx-auto'}`}
      >
        <div className={isW2Question ? 'flex-1 shrink-0 flex flex-col w-full max-w-2xl mx-auto px-4 pt-3 pb-4' : 'contents'}>
        <W2FooterContext.Provider value={setW2Slot}>
        <AnimatePresence mode="wait">
          {currentChallenge ? (
            <motion.div
              key={currentChallenge.id}
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className={`flex-1 shrink-0 flex flex-col will-change-transform ${isW2Question ? 'space-y-3 pb-2' : 'space-y-6 sm:space-y-8 pb-8'}`}
            >
              {/* Only show default question header if NOT on a reading / storytelling content screen */}
              {!isReadingChallenge(currentChallenge) && (
                <motion.div variants={cardItemVariants} className={`w-full max-w-xl mx-auto flex flex-row items-center justify-start gap-3 sm:gap-4 ${isW2Question ? 'mb-1' : 'mb-5'} select-none text-left`}>
                  {/* Left Side Playful Chikoo Mascot (Mini Transparent Mascot) */}
                  <motion.div 
                    initial={{ scale: 0.8, x: -12, opacity: 0 }}
                    animate={{ 
                      scale: feedback === 'correct' ? [1, 1.15, 1] : feedback === 'incorrect' ? [1, 0.92, 1] : 1, 
                      x: feedback === 'incorrect' ? [0, -6, 6, -4, 4, 0] : 0, 
                      opacity: 1, 
                      y: screenAudio.isPlaying ? [0, -4, 0] : [0, -6, 0],
                      rotate: screenAudio.isPlaying ? [0, -2, 2, 0] : 0
                    }}
                    transition={{ 
                      scale: feedback
                        ? { duration: 0.4, ease: "easeInOut" }
                        : { type: "spring", stiffness: 360, damping: 18 },
                      x: { duration: 0.4, ease: "easeInOut" },
                      // Quicker "talking" bob while Chikoo is reading the question aloud
                      y: { duration: screenAudio.isPlaying ? 0.5 : 3, repeat: Infinity, ease: "easeInOut" },
                      rotate: screenAudio.isPlaying ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }
                    }}
                    data-speaking={screenAudio.isPlaying ? 'true' : undefined}
                    className={`${isW2Question ? 'w-24 h-24' : 'w-32 h-32 sm:w-40 sm:h-40'} shrink-0 relative flex items-center justify-center filter drop-shadow-md`}
                  >
                    <img 
                      key={questionUnit ? `${questionUnit}-${feedback || 'ask'}` : 'wave'}
                      src={questionUnit ? `/mascot/questions/u${questionUnit}_${feedback === 'correct' ? 'right' : feedback === 'incorrect' ? 'wrong' : 'ask'}.webp` : '/heading_aibo.webp'}
                      alt="Chikoo Mascot" 
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (img.src.includes('/mascot/questions/')) img.src = '/heading_aibo.webp';
                        else img.src = '/avatar.webp';
                      }}
                      className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-150"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>

                  {/* Right Side Question Speech Bubble (Distinct Sky Prompt Theme in Dark & Light) */}
                  <motion.div 
                    initial={{ opacity: 0, x: 12, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className={`flex-1 bg-sky-50/95 dark:bg-[#1d273b] border-2 border-sky-200 dark:border-sky-500/35 rounded-[1.75rem] ${isW2Question ? 'px-4 py-3 min-h-[4.5rem]' : 'p-5 sm:p-6 min-h-[6rem]'} shadow-sm relative text-left flex flex-col justify-center`}
                  >
                    {/* Speech bubble tail pointing LEFT to Chikoo */}
                    <div className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-sky-50/95 dark:bg-[#1d273b] border-b-2 border-l-2 border-sky-200 dark:border-sky-500/35 transform rotate-45" />

                    <div className="flex items-center justify-between gap-3 relative z-10">
                      <h2 className={`text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-snug tracking-tight text-left flex-1 ${String(lesson.id || '').startsWith('les_w4') ? 'whitespace-pre-line' : ''}`}>
                        {displayedQuestion}
                        {!isQuestionTypingComplete && (
                          <span className="inline-block w-1.5 h-5 bg-amber-500 rounded-full animate-pulse ml-0.5 shrink-0 align-middle" />
                        )}
                      </h2>

                      {/* Question Speech TTS Speaker Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          screenAudio.togglePlay();
                        }}
                        disabled={screenAudio.isLoading}
                        className={`shrink-0 p-2.5 rounded-2xl transition-all duration-150 flex items-center justify-center cursor-pointer shadow-xs active:scale-90 border ${
                          screenAudio.isPlaying
                            ? 'bg-amber-400 text-slate-950 border-amber-500 ring-2 ring-amber-300 animate-pulse'
                            : 'bg-slate-100 dark:bg-[#303030] hover:bg-slate-200 dark:hover:bg-[#2e3e5c] text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/60'
                        }`}
                        title={screenAudio.isPlaying ? "Pause Question Audio" : "Listen to Question"}
                      >
                        {screenAudio.isLoading ? (
                          <Loader2 className="w-4.5 h-4.5 animate-spin text-amber-500" />
                        ) : screenAudio.isPlaying ? (
                          <div className="flex items-center gap-1">
                            <Volume2 className="w-4.5 h-4.5 stroke-[2.5]" />
                            <div className="flex items-end gap-[1.5px] h-3">
                              {[1, 2, 3].map((bar) => (
                                <motion.div
                                  key={`q-audio-bar-${bar}`}
                                  animate={{ height: [2, 10, 2] }}
                                  transition={{
                                    repeat: Infinity,
                                    duration: 0.45 + bar * 0.1,
                                    ease: "easeInOut"
                                  }}
                                  className="w-[1.5px] bg-slate-950 rounded-full"
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <Volume2 className="w-4.5 h-4.5 stroke-[2.5]" />
                        )}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Reveal answer exercises only after question typing is complete.
                  On question screens the options sit centred in the space under Chikoo's bubble. */}
              <motion.div
                variants={cardItemVariants}
                className={!isReadingChallenge(currentChallenge) ? 'flex-1 flex flex-col justify-center' : undefined}
              >
              <AnimatePresence mode="wait">
                {isQuestionTypingComplete && (
                  <motion.div
                    key={`exercise-content-${currentChallenge.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full"
                  >
                    {renderExercise()}
                  </motion.div>
                )}
              </AnimatePresence>
              </motion.div>
            </motion.div>
          ) : (
            <div className="flex items-center justify-center h-full">
               <p className="text-slate-400 font-display font-black">Loading Challenge...</p>
            </div>
          )}
        </AnimatePresence>
        </W2FooterContext.Provider>
        </div>
        {isW2Question && footer}
      </div>

      {/* World 2: there is more below (goes away at the end, where the button is) */}
      <div className="relative z-20 h-0">
        <AnimatePresence>
          {isW2Question && moreBelow && isQuestionTypingComplete && (
            <motion.div
              key="more-below"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-end justify-center bg-gradient-to-t from-slate-50 to-transparent pb-1.5 dark:from-[#141720]"
            >
              <button
                type="button"
                aria-label="See more below"
                onClick={() => {
                  const el = questionScrollRef.current;
                  el?.scrollBy({ top: el.clientHeight * 0.7, behavior: 'smooth' });
                }}
                className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md cursor-pointer dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              >
                <ChevronDown className="h-5 w-5 motion-safe:animate-pulse" strokeWidth={3} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!isW2Question && footer}

      {/* Lesson FX layers: flying XP tokens + combo edge glow */}
      <XpFlyLayer tokens={xpTokens} onArrive={handleXpArrive} />
      <ComboEdgeGlow milestone={comboMilestone} />

      {/* Confirmation Modal when quitting/leaving a lesson */}
      <QuitLessonConfirmationModal
        isOpen={showQuitConfirm}
        currentQuestionIndex={currentIndex}
        totalQuestions={adaptiveChallenges.length}
        onResume={() => setShowQuitConfirm(false)}
        onQuit={handleConfirmQuit}
        onSkipLesson={canSkip ? handleSkipLesson : undefined}
      />
    </div>
  );
}