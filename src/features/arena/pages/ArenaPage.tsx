import { recordUserDailyActivity } from '../../../lib/userDailyActivityService';
import { WORLD1_ARENA_QUESTIONS } from '../data/world1Questions';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArenaPhase, ArenaQuestion, ArenaResult, RivalProfile } from '../types/arena.types';
import ArenaMatchmaking from '../components/ArenaMatchmaking';
import ArenaBattle from '../components/ArenaBattle';
import { RaceCountdownOverlay } from '../components/RaceCountdownOverlay';
import { RacePodiumModal } from '../components/RacePodiumModal';
import FriendDuel from '../components/FriendDuel';
import type { DuelRole } from '../hooks/useFriendDuel';
import { pickQuestions } from '../lib/questionPicker';
import { clearPendingDuelCode, generateDuelCode, normalizeDuelCode, peekPendingDuelCode } from '../lib/duelInvite';
import { 
  DEFAULT_ARENA_QUESTIONS, 
  RIVAL_PROFILES 
} from '../constants/arena.constants';
import { getBattlePools, getBattleStats, saveBattleStats } from '../../../lib/practiceStoreNew';
import { soundManager } from '../../../lib/sounds';
import { useNavigationContext } from '../../student/context/NavigationContext';
import { progressService } from '../../../lib/progressService';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  VolumeX,
  Trophy,
  Zap,
  Swords,
  Link2,
  ScanLine
} from 'lucide-react';

const AI_RACE_QUESTION_COUNT = 10;

export default function ArenaPage({
  onBack,
  playerName,
  playerAvatarId,
  onInMatchChange
}: {
  onBack?: () => void;
  playerName?: string;
  playerAvatarId?: string;
  /** Tells the app shell when a match is on screen, so it can hide its bottom nav. */
  onInMatchChange?: (inMatch: boolean) => void;
}) {
  const { t } = useTranslation();
  // Friend duel (1v1 over an invite link). Opening the app from a ?battle=CODE link lands here as guest.
  const [duel, setDuel] = useState<{ code: string; role: DuelRole } | null>(() => {
    const code = peekPendingDuelCode();
    return code ? { code, role: 'guest' } : null;
  });
  useEffect(() => {
    clearPendingDuelCode();
  }, []);
  const [joinCode, setJoinCode] = useState('');
  const [showJoin, setShowJoin] = useState(false);
  const [phase, setPhase] = useState<ArenaPhase>('lobby');
  // Full question pool; each AI race / friend duel picks its own random subset from it.
  const [questions, setQuestions] = useState<ArenaQuestion[]>(WORLD1_ARENA_QUESTIONS.length ? WORLD1_ARENA_QUESTIONS : DEFAULT_ARENA_QUESTIONS);
  const [raceQuestions, setRaceQuestions] = useState<ArenaQuestion[]>([]);
  const [selectedRival] = useState<RivalProfile>(RIVAL_PROFILES[0]);
  const [isAudioMuted, setIsAudioMuted] = useState(!soundManager.isMusicEnabled());
  const [battleResult, setBattleResult] = useState<ArenaResult | null>(null);
  const [playerTrophies, setPlayerTrophies] = useState<number>(0);

  const inMatch = phase !== 'lobby' || !!duel;
  useEffect(() => {
    onInMatchChange?.(inMatch);
  }, [inMatch, onInMatchChange]);
  useEffect(() => () => onInMatchChange?.(false), [onInMatchChange]);

  /** Re-read the trophy count from the stored battle stats (after every match). */
  const refreshStats = React.useCallback(() => {
    try {
      const stats = getBattleStats();
      if (typeof stats?.trophies === 'number') setPlayerTrophies(stats.trophies);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    if (phase === 'lobby' && !duel) refreshStats();
  }, [phase, duel, refreshStats]);


  let navContext: any = null;
  try {
    navContext = useNavigationContext();
  } catch {
    // fallback if context not provided
  }

  const handleBack = () => {
    soundManager.play('click');
    soundManager.stopBattleMusic();
    if (onBack) {
      onBack();
    } else if (navContext && navContext.setView) {
      navContext.setView('home');
    }
  };

  useEffect(() => {
    try {
      const stats = getBattleStats();
      if (stats && typeof stats.trophies === 'number') {
        setPlayerTrophies(stats.trophies);
      }
      const pools = getBattlePools();
      // World 1 lesson questions (200+), plus any admin battle pool on top.
      let rawList: ArenaQuestion[] = WORLD1_ARENA_QUESTIONS.length ? [...WORLD1_ARENA_QUESTIONS] : DEFAULT_ARENA_QUESTIONS;

      if (pools && pools.length > 0 && pools[0].questions && pools[0].questions.length > 0) {
        rawList = [...rawList, ...pools[0].questions.map((q: any, i: number) => ({
          id: q.id || `pool_q_${i}`,
          category: q.category || 'AI SPEEDWAY',
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer || q.options[0]
        }))];
      }

      // Selection + option shuffling happens per match (lib/questionPicker).
      setQuestions(rawList);
    } catch {
      setQuestions(WORLD1_ARENA_QUESTIONS.length ? WORLD1_ARENA_QUESTIONS : DEFAULT_ARENA_QUESTIONS);
    }
  }, []);

  const toggleSound = () => {
    const nextState = !isAudioMuted;
    setIsAudioMuted(nextState);
    soundManager.setMusicEnabled(!nextState);
    if (!nextState) {
      soundManager.play('click');
      soundManager.playBattleMusic();
    } else {
      soundManager.stopBattleMusic();
    }
  };

  const handleStartMatchmaking = () => {
    soundManager.play('charge');
    soundManager.play('turbo_boost');

    prepareRace();
    setPhase('matchmaking');
  };

  /** Random, non-repeating questions with shuffled options for the next AI race. */
  const prepareRace = () => {
    setRaceQuestions(pickQuestions(questions, AI_RACE_QUESTION_COUNT, 'race'));
  };

  const startFriendDuel = () => {
    soundManager.play('charge');
    setDuel({ code: generateDuelCode(), role: 'host' });
  };

  const joinFriendDuel = () => {
    const code = normalizeDuelCode(joinCode);
    if (!code) return;
    soundManager.play('charge');
    setShowJoin(false);
    setJoinCode('');
    setDuel({ code, role: 'guest' });
  };

  const handleDuelEnd = React.useCallback((_outcome: 'win' | 'loss' | 'draw') => {
    // Rewards + battle stats are paid once per match by duelRewards (see DuelResultScreen);
    // here we only refresh the lobby record from the updated stats.
    refreshStats();
  }, [refreshStats]);

  const handleMatchFound = () => {
    setPhase('countdown');
  };

  const handleCountdownComplete = () => {
    setPhase('battle');
  };

  const handleBattleFinished = async (result: ArenaResult) => {
    setBattleResult(result);
    setPhase('finished');

    try {
      const stats = getBattleStats();
      const isWin = result.winnerId === 'player' || result.playerScore >= result.opponentScore;
      if (isWin) {
        const currentTrophies = typeof stats?.trophies === 'number' ? stats.trophies : (playerTrophies || 0);
        const nextTrophies = currentTrophies + (result.trophiesEarned || 30);
        setPlayerTrophies(nextTrophies);
        saveBattleStats({
          ...stats,
          wins: (stats?.wins || 0) + 1,
          streak: (stats?.streak || 0) + 1,
          trophies: nextTrophies,
          coins: (stats?.coins || 0) + (result.cookiesEarned || 0),
          xpEarned: (stats?.xpEarned || 0) + (result.xpEarned || 0)
        });

        // Direct client updates for trophies/xp/gems are blocked by live DB triggers (Task P7).
        // Record battle session via verified RPC:
        if (result.cookiesEarned > 0) {
          try {
            const updatedProfile = await progressService.recordPracticeSession(result.cookiesEarned, `arena_${Date.now()}`);
            if (updatedProfile) {
              progressService.updateProfileLocally({
                ...(typeof updatedProfile.xp === 'number' ? { xp: updatedProfile.xp } : {}),
                ...(typeof updatedProfile.weekly_xp === 'number' ? { weekly_xp: updatedProfile.weekly_xp } : {}),
                ...(typeof updatedProfile.gems === 'number' ? { gems: updatedProfile.gems } : {})
              });
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('chikooProfileUpdated', { detail: updatedProfile }));
              }
            }
          } catch (sessionErr) {
            console.warn('Failed recording practice session:', sessionErr);
          }
        }
      } else {
        // A lost race still counts for the "Play an Arena session" quests.
        void recordUserDailyActivity({ battlesPlayedDelta: 1 });
        saveBattleStats({
          ...stats,
          losses: (stats?.losses || 0) + 1,
          streak: 0,
          coins: (stats?.coins || 0) + (result.cookiesEarned || 0),
          xpEarned: (stats?.xpEarned || 0) + (result.xpEarned || 0)
        });
      }
    } catch (e) {
      console.warn('Failed to update battle stats:', e);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full h-full min-h-[100dvh] flex flex-col text-white overflow-hidden select-none font-sans"
    >
      
      {/* 1. BACKGROUND: night stadium, Chikoo's blue light vs Minkuu's orange light (LAYER Z-0) */}
      {phase === 'lobby' && !duel && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #0a1430 0%, #0e1d44 45%, #0b1636 75%, #070f26 100%)' }} />
          {/* spotlights from the top corners */}
          <div className="absolute -left-24 -top-10 w-[75%] h-[82%] rotate-[18deg] origin-top-left" style={{ background: 'linear-gradient(180deg, rgba(56,189,248,0.22), transparent 82%)', clipPath: 'polygon(30% 0,55% 0,100% 100%,0 100%)' }} />
          <div className="absolute -right-24 -top-10 w-[75%] h-[82%] -rotate-[18deg] origin-top-right" style={{ background: 'linear-gradient(180deg, rgba(251,146,60,0.22), transparent 82%)', clipPath: 'polygon(45% 0,70% 0,100% 100%,0 100%)' }} />
          <div className="absolute -left-16 top-[22%] w-64 h-64 rounded-full blur-3xl" style={{ background: 'rgba(37,99,235,0.35)' }} />
          <div className="absolute -right-16 top-[22%] w-64 h-64 rounded-full blur-3xl" style={{ background: 'rgba(234,88,12,0.30)' }} />
          <div className="absolute -left-20 bottom-[4%] w-72 h-72 rounded-full blur-3xl" style={{ background: 'rgba(37,99,235,0.22)' }} />
          <div className="absolute -right-20 bottom-[4%] w-72 h-72 rounded-full blur-3xl" style={{ background: 'rgba(234,88,12,0.18)' }} />
          {/* arena floor ring under the fighters */}
          <div className="absolute left-1/2 top-[43%] -translate-x-1/2 w-[120%] h-24 rounded-[50%]" style={{ background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 45%, transparent 70%)' }} />
          {/* crowd-light dots */}
          {[[10, 7], [24, 15], [70, 5], [88, 17], [52, 10], [6, 34], [94, 36], [38, 4]].map(([x, y], i) => (
            <span key={i} className="absolute w-1 h-1 rounded-full bg-white/40" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
        </div>
      )}

      {/* 2. TOP BAR (LAYER Z-20) */}
      {phase === 'lobby' && !duel && (
        <header className="relative z-20 w-full px-4 pt-3 pb-1 flex items-center justify-between max-w-md mx-auto">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleBack}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }}
            aria-label={t('common.back', 'Back')}
          >
            <ArrowLeft size={17} />
          </motion.button>

          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full text-sm font-black text-white"
              style={{ background: 'rgba(8,18,45,0.75)', border: '1px solid rgba(251,191,36,0.4)' }}
            >
              <Trophy size={15} className="text-amber-400" />
              <span className="tabular-nums">{playerTrophies.toLocaleString()}</span>
            </div>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={toggleSound}
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }}
              aria-label={isAudioMuted ? 'Unmute' : 'Mute'}
            >
              {isAudioMuted ? <VolumeX size={16} className="text-slate-300" /> : <Volume2 size={16} className="text-cyan-300" />}
            </motion.button>
          </div>
        </header>
      )}

      {/* 3. LOBBY (LAYER Z-20). Bottom padding leaves room for the app's floating nav bar. */}
      {phase === 'lobby' && !duel && (
        <main
          className="relative z-20 flex-1 min-h-0 w-full max-w-md mx-auto px-4 overflow-y-auto overflow-x-hidden flex flex-col justify-between"
          style={{ paddingBottom: 'calc(7.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {/* TITLE: shield with swords + "Battle Arena" plaque */}
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center pt-1 select-none"
          >
            <div
              className="relative z-10 w-12 h-12 -mb-3 flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg,#1f3f8f,#0f2257)',
                clipPath: 'polygon(50% 0,100% 16%,100% 58%,50% 100%,0 58%,0 16%)',
                boxShadow: 'inset 0 0 0 2px #f5b83d'
              }}
            >
              <div className="absolute inset-[3px]" style={{ background: 'linear-gradient(180deg,#2b56b8,#13306f)', clipPath: 'polygon(50% 0,100% 16%,100% 58%,50% 100%,0 58%,0 16%)' }} />
              <Swords size={22} className="relative text-amber-300 drop-shadow" />
            </div>
            <div
              className="relative px-7 pt-3 pb-1.5 rounded-[18px]"
              style={{
                background: 'linear-gradient(180deg, #1d3d8c 0%, #0f2356 100%)',
                border: '2px solid #f5b83d',
                boxShadow: '0 6px 0 #a8701a, 0 14px 30px rgba(0,0,0,0.45)'
              }}
            >
              <h1 className="text-[30px] leading-none font-black tracking-tight whitespace-nowrap" style={{ textShadow: '0 3px 0 rgba(0,0,0,0.35)' }}>
                <span className="text-white">{t('arena.lobby.title_battle', 'Battle')}</span>{' '}
                <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(180deg,#ffe27a,#f59e0b)' }}>
                  {t('arena.lobby.title_arena', 'Arena')}
                </span>
              </h1>
            </div>
            <p className="mt-3 text-center text-[14px] font-semibold text-sky-100/85 leading-snug">
              {t('arena.lobby.subtitle_1', 'Challenge your friends in')}
              <br />
              <span className="font-black text-white">{t('arena.lobby.subtitle_2', 'an AI Quiz Battle!')}</span>
            </p>
          </motion.div>

          {/* DUEL: Chikoo vs his friend Minkuu */}
          <div className="relative w-full flex-1 min-h-[200px] max-h-[255px] my-auto select-none pointer-events-none">
            <motion.img
              src="/arena/chikoo_duel.webp"
              alt="Chikoo"
              draggable={false}
              initial={{ x: -60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-3 sm:-left-1 bottom-0 h-[86%] max-h-[235px] max-w-[44%] w-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 22px rgba(59,130,246,0.55)) drop-shadow(0 8px 10px rgba(0,0,0,0.4))' }}
            />
            <motion.img
              src="/arena/minkuu_duel.webp"
              alt="Minkuu"
              draggable={false}
              initial={{ x: 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -right-3 sm:-right-1 bottom-0 h-[84%] max-h-[228px] max-w-[44%] w-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 22px rgba(249,115,22,0.5)) drop-shadow(0 8px 10px rgba(0,0,0,0.4))' }}
            />
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.45 }}
              className="absolute z-10 left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-[38px] sm:text-[42px] font-black italic text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(180deg,#fff7c2,#fbbf24 55%,#f97316)', filter: 'drop-shadow(0 3px 0 #7c2d12) drop-shadow(0 0 16px rgba(251,191,36,0.55))' }}
            >
              VS
            </motion.div>
          </div>

          {/* ACTIONS */}
          <div className="w-full shrink-0 pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={startFriendDuel}
            className="w-full flex items-center justify-center gap-2.5 rounded-full py-3.5 text-[17px] font-black text-slate-900 cursor-pointer shrink-0"
            style={{ background: 'linear-gradient(180deg, #ffd84d 0%, #f6b40e 100%)', boxShadow: '0 5px 0 #b07a06, 0 12px 26px rgba(245,180,14,0.35)' }}
          >
            <Link2 size={20} strokeWidth={2.6} />
            {t('arena.lobby.challenge_friend_cta', 'Challenge a Friend')}
            <ArrowRight size={20} strokeWidth={2.6} />
          </motion.button>

          <div className="mt-3 grid grid-cols-2 gap-2.5 shrink-0">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                soundManager.play('click');
                setShowJoin(v => !v);
              }}
              className="flex items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-extrabold text-white cursor-pointer"
              style={{ background: 'rgba(22,44,98,0.75)', border: '1px solid rgba(125,170,255,0.32)' }}
            >
              <ScanLine size={17} /> {t('arena.lobby.join_with_code_cta', 'Join with Code')}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleStartMatchmaking}
              className="flex items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-extrabold text-white cursor-pointer"
              style={{ background: 'rgba(22,44,98,0.75)', border: '1px solid rgba(125,170,255,0.32)' }}
            >
              <Zap size={16} className="text-amber-300" /> {t('arena.lobby.race_ai', 'Race vs AI')}
            </motion.button>
          </div>

          {showJoin && (
            <motion.form
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={e => {
                e.preventDefault();
                joinFriendDuel();
              }}
              className="mt-2.5 w-full flex gap-2 shrink-0"
            >
              <input
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                placeholder={t('arena.duel.room_code', 'ROOM CODE')}
                autoFocus
                className="flex-1 min-w-0 rounded-full px-4 py-2.5 font-mono font-black tracking-[0.2em] text-center text-white placeholder:text-sky-200/50 outline-none"
                style={{ background: 'rgba(8,18,45,0.8)', border: '1px solid rgba(125,170,255,0.35)' }}
              />
              <button
                type="submit"
                disabled={!normalizeDuelCode(joinCode)}
                className="rounded-full px-5 text-sm font-black bg-amber-400 text-slate-900 disabled:opacity-50 cursor-pointer"
              >
                {t('arena.lobby.join', 'Join')}
              </button>
            </motion.form>
          )}
          </div>

        </main>
      )}

      {/* FRIEND DUEL (LAYER Z-30) */}
      {duel && (
        <div className="relative z-30 w-full flex-1 flex flex-col min-h-[100dvh]">
          <FriendDuel
            key={`${duel.role}-${duel.code}`}
            code={duel.code}
            role={duel.role}
            playerName={playerName || 'Player'}
            playerAvatarId={playerAvatarId}
            questionPool={questions}
            onExit={() => {
              setDuel(null);
              setPhase('lobby');
            }}
            onExitToHome={() => {
              setDuel(null);
              setPhase('lobby');
              handleBack();
            }}
            onMatchEnd={handleDuelEnd}
          />
        </div>
      )}

      {/* 5. MATCHMAKING (LAYER Z-30) */}
      {phase === 'matchmaking' && (
        <div className="relative z-30 w-full flex-1 flex flex-col min-h-[100dvh]">
          <ArenaMatchmaking
            rival={selectedRival}
            onMatchFound={handleMatchFound}
            onCancel={() => setPhase('lobby')}
          />
        </div>
      )}

      {/* 6. COUNTDOWN (LAYER Z-30) */}
      {phase === 'countdown' && (
        <div className="relative z-30 w-full flex-1 flex flex-col min-h-[100dvh]">
          <RaceCountdownOverlay
            rival={selectedRival}
            onComplete={handleCountdownComplete}
          />
        </div>
      )}

      {/* 7. ACTIVE REAL-TIME RACING BATTLE (LAYER Z-30) */}
      {phase === 'battle' && (
        <div className="absolute inset-0 z-30 w-full h-full overflow-hidden">
          <ArenaBattle
            questions={raceQuestions.length ? raceQuestions : questions}
            rival={selectedRival}
            playerAvatarId={playerAvatarId}
            boosterBonus={25}
            onFinished={handleBattleFinished}
          />
        </div>
      )}

      {/* 8. PODIUM RECAP & REWARDS (LAYER Z-30) */}
      {phase === 'finished' && battleResult && (
        <div className="relative z-30 w-full flex-1 flex flex-col min-h-[100dvh]">
          <RacePodiumModal
            result={battleResult}
            rival={selectedRival}
            onPlayAgain={() => {
              prepareRace();
              setPhase('matchmaking');
            }}
            onBack={handleBack}
          />
        </div>
      )}

    </motion.div>
  );
}

