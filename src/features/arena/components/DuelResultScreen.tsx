// End-of-match screen for the friend duel: a celebratory winner / loser / draw card with Chikoo,
// big final score and the rewards (paid once per match through the app's reward RPC). When the
// kid taps Rematch / Back the cookies + XP fly into the top HUD with the app's own flight
// animation (CookieCollectOverlay). The rematch flow is an on-brand bottom sheet.

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Swords, UserX } from 'lucide-react';
import type { DuelState } from '../hooks/useFriendDuel';
import { awardDuelRewards, DuelOutcome, DuelReward } from '../lib/duelRewards';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { useCookieCollect } from '../../../components/ui/CookieCollectOverlay';
import { ChikooMascot, KitButton, KitCard } from './BattleKit';
import { UserAvatar } from '../../../components/UserAvatar';
import { recordArenaMatch } from '../../../lib/friends';

interface DuelResultScreenProps {
  friend: string;
  youLabel: string;
  playerAvatarId?: string;
  myScore: number;
  opponentScore: number;
  matchId: string;
  opponentPresent: boolean;
  /** The friend quit in the middle of the match (counts as a win for this player). */
  friendQuitMidMatch?: boolean;
  rematch: DuelState['rematch'];
  rematchExpiresAt: number;
  onRematch: () => void;
  onCancelRematch: () => void;
  onDeclineRematch: () => void;
  onExit: () => void;
  onMatchEnd?: (outcome: DuelOutcome) => void;
}

/** Matches whose rewards already flew into the HUD (once per match, survives remounts). */
const flownMatches = new Set<string>();
/** Same stagger the app uses after lessons: bolts start a moment after the cookies. */
const XP_FLIGHT_DELAY_MS = 450;

function CountUp({ to, delay = 0 }: { to: number; delay?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, { duration: 0.9, delay, ease: 'easeOut', onUpdate: x => setV(Math.round(x)) });
    return () => controls.stop();
  }, [to, delay]);
  return <>{v}</>;
}

function FriendAvatar({ name, className = '' }: { name: string; className?: string }) {
  return (
    <div className={`rounded-2xl bg-rose-500 border-2 border-b-[4px] border-rose-400 flex items-center justify-center text-white font-display font-black ${className}`}>
      {(name || '?').trim().slice(0, 1).toUpperCase()}
    </div>
  );
}

export default function DuelResultScreen(props: DuelResultScreenProps) {
  const {
    friend, youLabel, playerAvatarId, myScore, opponentScore, matchId, opponentPresent, friendQuitMidMatch,
    rematch, rematchExpiresAt, onRematch, onCancelRematch, onDeclineRematch, onExit, onMatchEnd,
  } = props;
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { triggerCookieCollect, triggerXpCollect } = useCookieCollect();
  const outcome: DuelOutcome = friendQuitMidMatch ? 'win' : myScore > opponentScore ? 'win' : myScore < opponentScore ? 'loss' : 'draw';
  const friendGone = !opponentPresent;

  // ---- rewards: paid once per match on mount, flown into the HUD on Rematch / Back -----------
  const [reward, setReward] = useState<DuelReward | null | 'pending'>('pending');
  const rewardRowRef = useRef<HTMLDivElement>(null);
  const reportedForRef = useRef<string>('');
  useEffect(() => {
    if (!matchId) return;
    let alive = true;
    awardDuelRewards(matchId, outcome).then(r => {
      if (!alive) return;
      setReward(r);
      if (reportedForRef.current === matchId) return;
      reportedForRef.current = matchId;
      soundManager.play(outcome === 'win' ? 'cheer' : 'complete');
      // Match history (friend profiles show recent matches). Unique per match on the server.
      recordArenaMatch({ mode: 'friend', result: outcome, myScore, opponentScore, opponentName: friend, matchKey: `duel_${matchId}` });
      onMatchEnd?.(outcome);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId]);

  /**
   * Fly this match's cookies + XP into the top HUD (once per match). The flights queue until
   * the HUD is on screen (the arena hides it), exactly like lesson rewards after "Continue".
   */
  const flyRewards = () => {
    if (!matchId || flownMatches.has(matchId)) return;
    flownMatches.add(matchId);
    const el = rewardRowRef.current;
    const rect = el?.getBoundingClientRect();
    const fromPoint = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined;
    awardDuelRewards(matchId, outcome).then(r => {
      if (!r) return;
      if (r.cookies > 0) triggerCookieCollect({ amount: r.cookies, fromPoint, queueUntilVisible: true });
      if (r.xp > 0) triggerXpCollect({ amount: r.xp, fromPoint, queueUntilVisible: true, delayMs: XP_FLIGHT_DELAY_MS });
    });
  };
  // Leaving the screen any other way (e.g. the friend's rematch starts) still sends the flight.
  const flyRef = useRef(flyRewards);
  flyRef.current = flyRewards;
  useEffect(() => () => flyRef.current(), []);

  // ---- confetti on a win ----------------------------------------------------------------------
  useEffect(() => {
    if (outcome !== 'win' || reduce) return;
    const colors = ['#1cb0f6', '#58cc02', '#ffc800', '#ff4b4b', '#ffffff'];
    const fire = (x: number, angle = 90) =>
      confetti({ particleCount: 80, angle, spread: 75, startVelocity: 46, origin: { x, y: 0.3 }, colors, zIndex: 1000 });
    fire(0.25, 70);
    const t2 = window.setTimeout(() => fire(0.75, 110), 260);
    const t3 = window.setTimeout(() => fire(0.5), 620);
    const t4 = window.setTimeout(() => confetti({ particleCount: 40, spread: 120, startVelocity: 30, origin: { x: 0.5, y: 0.15 }, colors, shapes: ['star'], scalar: 1.2, zIndex: 1000 }), 1100);
    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [outcome, reduce, matchId]);

  // ---- rematch sheet --------------------------------------------------------------------------
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (rematch.outgoing !== 'waiting') return;
    const iv = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(iv);
  }, [rematch.outgoing]);
  const secondsToExpire = Math.max(0, Math.ceil((rematchExpiresAt - now) / 1000));

  type Sheet = 'incoming' | 'waiting' | 'timeout' | 'left' | null;
  let sheet: Sheet = null;
  if (friendGone && rematch.outgoing !== 'idle') sheet = 'left';
  else if (!friendGone && rematch.incoming) sheet = 'incoming';
  else if (!friendGone && rematch.outgoing === 'waiting') sheet = 'waiting';
  else if (!friendGone && rematch.outgoing === 'timeout') sheet = 'timeout';

  const title =
    outcome === 'win'
      ? t('arena.duel.you_won', 'You won!')
      : outcome === 'loss'
        ? t('arena.duel.they_won', '{name} won!', { name: friend })
        : t('arena.duel.draw', "It's a draw!");
  const subtitle =
    friendQuitMidMatch
      ? t('arena.duel.left_body_win', 'Your friend left the battle, so this win is yours! 🏆')
      : outcome === 'win'
        ? t('arena.duel.win_sub', 'Super fast brain! Chikoo is proud of you.')
        : outcome === 'loss'
          ? t('arena.duel.loss_sub', 'So close! Every battle makes you sharper.')
          : t('arena.duel.draw_sub', 'Neck and neck! Time for a tie-breaker?');

  const theme =
    outcome === 'win'
      ? {
          hero: 'from-[#ffe066] via-[#ffc233] to-[#ff9d2e]',
          border: 'border-[#e8a317]',
          glow: 'bg-[radial-gradient(circle,rgba(255,200,40,0.55),transparent_65%)]',
          ribbon: 'bg-white text-[#e08600] shadow-[0_4px_0_#e8a317]',
          rays: 'rgba(255,255,255,0.55)',
        }
      : outcome === 'loss'
        ? {
            hero: 'from-[#7fd3ff] via-[#38b6f5] to-[#1c8fe0]',
            border: 'border-[#1878c4]',
            glow: 'bg-[radial-gradient(circle,rgba(56,182,245,0.45),transparent_65%)]',
            ribbon: 'bg-white text-[#1878c4] shadow-[0_4px_0_#1878c4]',
            rays: 'rgba(255,255,255,0.35)',
          }
        : {
            hero: 'from-[#c4b5fd] via-[#a78bfa] to-[#7c5cf0]',
            border: 'border-[#6d4fd8]',
            glow: 'bg-[radial-gradient(circle,rgba(167,139,250,0.5),transparent_65%)]',
            ribbon: 'bg-white text-[#6d4fd8] shadow-[0_4px_0_#6d4fd8]',
            rays: 'rgba(255,255,255,0.4)',
          };

  const backAndFly = () => {
    flyRewards();
    onExit();
  };
  const rematchAndFly = () => {
    soundManager.play('charge');
    flyRewards();
    onRematch();
  };

  return (
    <div className="relative flex-1 flex flex-col">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col justify-center">
        <div className="relative">
          {/* colour glow behind the card */}
          <motion.div
            aria-hidden="true"
            className={`absolute -inset-10 rounded-full pointer-events-none ${theme.glow}`}
            animate={reduce ? undefined : { scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`relative rounded-[30px] overflow-hidden border-2 border-b-[7px] ${theme.border} bg-white dark:bg-[#242424] shadow-[0_20px_50px_rgba(0,0,0,0.25)]`}
          >
            {/* HERO: gradient + rotating rays + Chikoo */}
            <div className={`relative h-[200px] bg-gradient-to-b ${theme.hero} overflow-hidden`}>
              <motion.div
                aria-hidden="true"
                className="absolute left-1/2 top-[45%] w-[520px] h-[520px] -ml-[260px] -mt-[260px] pointer-events-none"
                style={{
                  background: `repeating-conic-gradient(from 0deg, ${theme.rays} 0deg 10deg, transparent 10deg 24deg)`,
                  maskImage: 'radial-gradient(circle, black 18%, transparent 62%)',
                  WebkitMaskImage: 'radial-gradient(circle, black 18%, transparent 62%)',
                }}
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              />
              {outcome === 'win' &&
                [0, 1, 2, 3, 4].map(i => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    className="absolute text-white pointer-events-none"
                    style={{ left: `${12 + i * 19}%`, top: `${18 + (i % 2) * 40}%` }}
                    animate={reduce ? undefined : { scale: [0, 1.2, 0], opacity: [0, 1, 0], rotate: [0, 90] }}
                    transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity, repeatDelay: 0.4 }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill="currentColor" /></svg>
                  </motion.span>
                ))}
              <motion.div
                initial={{ y: 60, scale: 0.6, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
                className="absolute inset-x-0 top-3 flex justify-center"
              >
                <motion.div
                  animate={reduce ? undefined : outcome === 'win' ? { y: [0, -10, 0], rotate: [0, -4, 4, 0] } : { y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: outcome === 'win' ? 1.8 : 3, ease: 'easeInOut' }}
                >
                  <ChikooMascot pose={outcome === 'win' ? 'win' : outcome === 'loss' ? 'think' : 'wave'} className="w-36 h-36" />
                </motion.div>
              </motion.div>
              <motion.div
                initial={{ scale: 0.3, opacity: 0, rotate: -8 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 12, delay: 0.35 }}
                className="absolute inset-x-0 bottom-3 flex justify-center"
              >
                <span className={`px-5 py-1.5 rounded-2xl font-display text-2xl font-black uppercase tracking-wide ${theme.ribbon}`}>
                  {title}
                </span>
              </motion.div>
            </div>

            {/* BODY */}
            <div className="px-5 pt-4 pb-5 text-center text-slate-800 dark:text-slate-100">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-300">{subtitle}</p>

              {/* Final score */}
              <div className="mt-3 flex items-center justify-center gap-3">
                <div className="flex flex-col items-center gap-1 w-16">
                  {playerAvatarId ? (
                    <UserAvatar
                      avatar={playerAvatarId}
                      name={youLabel}
                      className="w-11 h-11 rounded-2xl border-2 border-b-[4px] border-sky-400"
                      iconClassName="w-6 h-6 text-white"
                    />
                  ) : (
                    <img src="/avatar.webp" alt="" className="w-11 h-11 rounded-2xl border-2 border-b-[4px] border-sky-400 bg-white object-cover" />
                  )}
                  <span className="text-[11px] font-black text-slate-500 dark:text-slate-300 uppercase">{youLabel}</span>
                </div>
                <motion.div
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.5 }}
                  className="font-display font-black text-6xl tabular-nums leading-none"
                >
                  <span className="text-sky-500 dark:text-sky-400">{myScore}</span>
                  <span className="text-slate-300 dark:text-slate-500 mx-1.5">–</span>
                  <span className="text-rose-500 dark:text-rose-400">{opponentScore}</span>
                </motion.div>
                <div className="flex flex-col items-center gap-1 w-16">
                  <FriendAvatar name={friend} className="w-11 h-11 text-lg" />
                  <span className="text-[11px] font-black text-slate-500 dark:text-slate-300 uppercase truncate max-w-full">{friend}</span>
                </div>
              </div>

              {/* Rewards */}
              <div ref={rewardRowRef} className="mt-4">
                {reward === 'pending' ? (
                  <div className="h-[70px] rounded-2xl bg-slate-100 dark:bg-[#303030] animate-pulse" />
                ) : reward ? (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: '🍪', value: reward.cookies, label: t('arena.duel.cookies', 'Cookies'), cls: 'from-amber-300 to-amber-500 border-amber-600 text-amber-950' },
                      { icon: '⚡', value: reward.xp, label: t('arena.duel.xp', 'XP'), cls: 'from-sky-300 to-sky-500 border-sky-600 text-sky-950' },
                      { icon: '🏆', value: reward.trophies, label: t('arena.duel.trophies', 'Trophies'), cls: 'from-violet-300 to-violet-500 border-violet-600 text-violet-950' },
                    ].map((r, i) => (
                      <motion.div
                        key={r.label}
                        initial={{ scale: 0.4, opacity: 0, y: 14 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.7 + i * 0.12 }}
                        className={`rounded-2xl border-b-[4px] bg-gradient-to-b py-2 flex flex-col items-center ${r.cls}`}
                      >
                        <span className="text-xl leading-none">{r.icon}</span>
                        <span className="font-display font-black text-xl tabular-nums leading-tight">
                          +<CountUp to={r.value} delay={0.8 + i * 0.12} />
                        </span>
                        <span className="text-[9px] font-black uppercase tracking-wide opacity-80">{r.label}</span>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl px-3 py-2 bg-slate-100 dark:bg-[#303030] text-[11px] font-bold text-slate-500 dark:text-slate-300">
                    {t('arena.duel.rewards_collected', 'Rewards for this battle were already collected.')}
                  </p>
                )}
              </div>

              {friendGone && rematch.outgoing === 'idle' && (
                <p className="mt-3 rounded-xl px-3 py-2 bg-slate-100 dark:bg-[#303030] text-[11px] font-bold text-slate-500 dark:text-slate-300">
                  <UserX size={12} className="inline -mt-0.5 mr-1" />
                  {t('arena.duel.friend_left_short', 'Your friend left, so a rematch isn’t possible.')}
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2">
                <KitButton tone="green" disabled={friendGone} onClick={rematchAndFly} className="py-3.5">
                  <RotateCcw size={16} strokeWidth={3} /> {t('arena.duel.rematch', 'Rematch')}
                </KitButton>
                <KitButton tone="white" onClick={backAndFly} className="py-3.5">
                  <ArrowLeft size={16} strokeWidth={3} /> {t('arena.duel.back', 'Back')}
                </KitButton>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Rematch sheet: portalled so it always sits at the bottom of the viewport. */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {sheet && (
          <motion.div
            key="rematch-sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-slate-900/45 dark:bg-black/60 backdrop-blur-[2px] px-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <motion.div
              key={sheet}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full max-w-sm"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex justify-center -mb-8 relative z-10">
                <ChikooMascot
                  pose={sheet === 'incoming' ? 'wave' : sheet === 'waiting' ? 'walk' : 'think'}
                  className="w-24 h-24"
                />
              </div>
              <KitCard className="p-5 pt-9 text-center">
                {sheet === 'incoming' && (
                  <>
                    <div className="flex items-center justify-center gap-2">
                      <FriendAvatar name={friend} className="w-9 h-9 text-base" />
                      <Swords size={18} className="text-amber-500" />
                      {playerAvatarId ? (
                        <UserAvatar
                          avatar={playerAvatarId}
                          name={youLabel}
                          className="w-9 h-9 rounded-2xl border-2 border-b-[4px] border-sky-400"
                          iconClassName="w-5 h-5 text-white"
                        />
                      ) : (
                        <img src="/avatar.webp" alt="" className="w-9 h-9 rounded-2xl border-2 border-b-[4px] border-sky-400 bg-white object-cover" />
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-xl font-black">
                      {t('arena.duel.rematch_invite', '{name} wants a rematch!', { name: friend })}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('arena.duel.rematch_invite_sub', 'New questions, same rules. Ready for round two?')}
                    </p>
                    <div className="mt-4 flex flex-col gap-2">
                      <KitButton
                        tone="green"
                        className="w-full py-3.5 text-base"
                        onClick={rematchAndFly}
                      >
                        {t('arena.duel.accept', 'Accept')}
                      </KitButton>
                      <KitButton
                        tone="white"
                        className="w-full"
                        onClick={() => {
                          soundManager.play('click');
                          flyRewards();
                          onDeclineRematch();
                        }}
                      >
                        {t('arena.duel.leave', 'Leave')}
                      </KitButton>
                    </div>
                  </>
                )}

                {sheet === 'waiting' && (
                  <>
                    <h3 className="font-display text-xl font-black">{t('arena.duel.rematch_waiting', 'Waiting for your friend…')}</h3>
                    <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('arena.duel.rematch_waiting_sub', 'We asked {name} for a rematch.', { name: friend })}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      {[0, 1, 2].map(i => (
                        <motion.span
                          key={i}
                          className="w-2.5 h-2.5 rounded-full bg-sky-500"
                          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }}
                        />
                      ))}
                      <span className="ml-1 text-xs font-black text-sky-600 dark:text-sky-300 tabular-nums">{secondsToExpire}s</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <KitButton
                        tone="white"
                        onClick={() => {
                          soundManager.play('click');
                          onCancelRematch();
                        }}
                      >
                        {t('arena.duel.cancel', 'Cancel')}
                      </KitButton>
                      <KitButton tone="blue" onClick={backAndFly}>
                        {t('arena.duel.back_to_arena', 'Back to Arena')}
                      </KitButton>
                    </div>
                  </>
                )}

                {sheet === 'timeout' && (
                  <>
                    <h3 className="font-display text-xl font-black">{t('arena.duel.rematch_timeout_title', 'No answer yet')}</h3>
                    <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('arena.duel.rematch_timeout', '{name} didn’t answer. Try again?', { name: friend })}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <KitButton tone="green" onClick={rematchAndFly}>
                        {t('arena.duel.ask_again', 'Ask again')}
                      </KitButton>
                      <KitButton tone="white" onClick={backAndFly}>
                        {t('arena.duel.back_to_arena', 'Back to Arena')}
                      </KitButton>
                    </div>
                    <button
                      type="button"
                      onClick={onCancelRematch}
                      className="mt-2 text-[11px] font-black text-slate-400 hover:text-slate-500 cursor-pointer"
                    >
                      {t('arena.duel.not_now', 'Not now')}
                    </button>
                  </>
                )}

                {sheet === 'left' && (
                  <>
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#303030] flex items-center justify-center">
                      <UserX size={24} className="text-slate-400" />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-black">{t('arena.duel.friend_left_title', 'Your friend left')}</h3>
                    <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('arena.duel.friend_left_sub', '{name} has left the battle room, so there’s no rematch this time.', { name: friend })}
                    </p>
                    <KitButton tone="blue" className="mt-4 w-full" onClick={backAndFly}>
                      {t('arena.duel.back_to_arena', 'Back to Arena')}
                    </KitButton>
                  </>
                )}
              </KitCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </div>
  );
}
