import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Copy, Link2, Share2, Swords, Trophy, UserX } from 'lucide-react';
import type { ArenaQuestion } from '../types/arena.types';
import {
  DUEL_COUNTDOWN_SECONDS,
  DUEL_ROUND_SECONDS,
  DUEL_WIN_AT,
  DuelRole,
  useFriendDuel,
} from '../hooks/useFriendDuel';
import { buildDuelLink } from '../lib/duelInvite';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import {
  AnswerButton,
  AnswerState,
  BattleBackdrop,
  BattleHUD,
  ChikooMascot,
  HudPlayer,
  KitButton,
  KitCard,
  ProgressPips,
  QuestionCard,
  StatusPill,
  TimeUpBadge,
  TimerRing,
} from './BattleKit';
import { useCountdownTick } from '../lib/countdownTick';
import DuelResultScreen from './DuelResultScreen';
import { useMyBattleAvatar } from './ArenaAvatars';

interface FriendDuelProps {
  code: string;
  role: DuelRole;
  playerName: string;
  playerAvatarId?: string;
  questionPool: ArenaQuestion[];
  onExit: () => void;
  /** Leave the arena to the home screen (result screen "Back": rewards fly into the HUD there). */
  onExitToHome?: () => void;
  onMatchEnd?: (outcome: 'win' | 'loss' | 'draw') => void;
}

function PointDots({ score, tone }: { score: number; tone: 'blue' | 'pink' }) {
  return (
    <div className="flex gap-1 mt-1">
      {Array.from({ length: DUEL_WIN_AT }, (_, i) => (
        <motion.span
          key={i}
          animate={{ scale: i < score ? [1, 1.4, 1] : 1 }}
          className={`w-2 h-2 rounded-full ${
            i < score ? (tone === 'blue' ? 'bg-sky-500' : 'bg-rose-400') : 'bg-slate-200 dark:bg-[#3d3d3d]'
          }`}
        />
      ))}
    </div>
  );
}

/** Full-height screen. `sky` (clouds) for invite/lobby screens, `match` while battling. */
function Shell({ children, variant = 'sky' }: { children: React.ReactNode; variant?: 'sky' | 'match' }) {
  return (
    <div className="relative isolate flex-1 flex flex-col text-slate-800 dark:text-slate-100">
      <BattleBackdrop variant={variant} />
      <div className="relative flex-1 flex flex-col w-full max-w-md mx-auto">{children}</div>
    </div>
  );
}

function WaitingDots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-sky-500"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
        />
      ))}
    </span>
  );
}

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

/** "Leave the battle?" confirmation, in the style of QuitLessonConfirmationModal. */
function LeaveBattleModal({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const { t } = useTranslation();
  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 select-none" role="dialog" aria-modal="true">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onStay}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 320 }}
        className="relative w-full max-w-sm rounded-[28px] bg-white dark:bg-[#242424] border-2 border-b-[6px] border-slate-200 dark:border-[#333] p-6 pt-5 text-center text-slate-800 dark:text-slate-100 overflow-hidden"
      >
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-sky-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-rose-400/15 rounded-full blur-2xl pointer-events-none" />
        <motion.div
          className="relative mx-auto w-24 h-24 mb-2"
          animate={{ rotate: [-2, 2, -2], y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        >
          <ChikooMascot pose="wave" className="w-full h-full" />
        </motion.div>
        <h3 className="relative font-display font-black text-2xl tracking-tight">{t('arena.duel.leave_confirm_title', 'Leave the battle?')}</h3>
        <p className="relative mt-1 mb-5 text-sm font-semibold text-slate-500 dark:text-slate-300">
          {t('arena.duel.leave_confirm_body', "You'll lose this match.")}
        </p>
        <div className="relative flex flex-col gap-2.5">
          <KitButton tone="green" className="w-full py-3.5 text-base" onClick={onStay}>
            {t('arena.duel.stay', 'Stay')}
          </KitButton>
          <KitButton tone="white" className="w-full !text-rose-500" onClick={onLeave}>
            {t('arena.duel.leave', 'Leave')}
          </KitButton>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

export default function FriendDuel({ code, role, playerName, playerAvatarId, questionPool, onExit, onExitToHome, onMatchEnd }: FriendDuelProps) {
  const { t } = useTranslation();
  const myAvatar = useMyBattleAvatar(playerName);
  const { me, state, myScore, opponentScore, answer, requestRematch, cancelRematch, declineRematch, leave } = useFriendDuel({
    code,
    role,
    playerName,
    questionPool,
  });
  const { status, opponent, opponentPresent, questions, round, results, myAnswer, opponentAnswered, rematch } = state;
  const link = buildDuelLink(code);
  const [copied, setCopied] = useState(false);
  const now = useNow(status === 'playing' || status === 'countdown');
  const friend = opponent?.name || t('arena.duel.friend', 'Friend');
  const youLabel = t('arena.duel.you', 'You');

  const exit = () => {
    soundManager.play('click');
    leave();
    onExit();
  };
  // Mid-match, the back button asks first (leaving = losing the match).
  const [confirmLeave, setConfirmLeave] = useState(false);
  const inMatch = status === 'countdown' || status === 'playing' || status === 'reveal';
  useEffect(() => {
    if (!inMatch) setConfirmLeave(false);
  }, [inMatch]);
  const onBackPressed = () => {
    if (inMatch) {
      soundManager.play('click');
      setConfirmLeave(true);
    } else {
      exit();
    }
  };

  // Round sounds. (Outcome sounds, rewards and onMatchEnd live in DuelResultScreen.)
  const lastResultsLen = useRef(0);
  useEffect(() => {
    if (results.length > lastResultsLen.current) {
      const winner = results[results.length - 1];
      soundManager.play(winner === me.id ? 'correct' : winner ? 'stall_buzz' : 'whoosh');
    }
    lastResultsLen.current = results.length;
  }, [results, me.id]);
  useEffect(() => {
    if (status === 'countdown') soundManager.play('race_countdown');
  }, [status]);
  useEffect(() => {
    if (rematch.incoming) soundManager.play('pop');
  }, [rematch.incoming]);

  const copyLink = async () => {
    soundManager.play('click');
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const shareText = t(
    'arena.duel.share_text',
    'Play a 1v1 quiz battle with me in Mr Chikoo! ⚔️ First correct answer wins the point. Room: {code}',
    { code },
  );
  const shareLink = async () => {
    soundManager.play('click');
    if (navigator.share) {
      try {
        await navigator.share({ title: t('arena.duel.share_title', 'Chikoo Battle'), text: shareText, url: link });
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    copyLink();
  };
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${link}`)}`;

  const question = questions[round];
  const roundSecondsLeft = Math.min(DUEL_ROUND_SECONDS, Math.max(0, DUEL_ROUND_SECONDS - Math.floor((now - state.roundStartedAt) / 1000)));
  const countdownLeft = Math.min(DUEL_COUNTDOWN_SECONDS, Math.max(1, DUEL_COUNTDOWN_SECONDS - Math.floor((now - state.countdownStartedAt) / 1000)));
  const lastWinner = results[results.length - 1];

  // Tick-tock while this player can still answer the current round.
  useCountdownTick(roundSecondsLeft, status === 'playing' && !myAnswer && roundSecondsLeft > 0);

  const header = (
    <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
      <button
        onClick={onBackPressed}
        className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white dark:bg-[#303030] border-2 border-b-[4px] border-slate-200 dark:border-[#3d3d3d] text-slate-500 dark:text-slate-300 active:translate-y-0.5 active:border-b-2 cursor-pointer"
        aria-label={t('arena.duel.leave_battle', 'Leave battle')}
      >
        <ArrowLeft size={18} strokeWidth={3} />
      </button>
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#242424] border-2 border-slate-200 dark:border-[#333] text-[11px] font-display font-black tracking-wider text-sky-600 dark:text-sky-300">
        <Swords size={13} className="text-amber-500" />
        {t('arena.duel.title', 'FRIEND BATTLE')} · <span className="font-mono">{code}</span>
      </div>
      <div className="w-10" />
      {confirmLeave && <LeaveBattleModal onStay={() => setConfirmLeave(false)} onLeave={exit} />}
    </div>
  );

  // ------------------------------------------------------------------ waiting / connecting
  if (status === 'connecting' || status === 'waiting') {
    return (
      <Shell>
        {header}
        <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative z-10 -mb-4"
          >
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
              <ChikooMascot pose="wave" className="w-24 h-24" />
            </motion.div>
          </motion.div>
          <KitCard className="w-full max-w-sm p-5 pt-6 text-center">
            {role === 'host' ? (
              <>
                <h2 className="font-display text-xl font-black">{t('arena.duel.invite_title', 'Challenge a friend!')}</h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {t(
                    'arena.duel.invite_body',
                    'Send them this link. The battle starts as soon as they join. First correct answer wins each round. First to {n} points wins!',
                    { n: DUEL_WIN_AT },
                  )}
                </p>

                <div className="mt-4 rounded-2xl py-2.5 bg-sky-50 dark:bg-[#303030] border-2 border-sky-100 dark:border-[#3d3d3d]">
                  <div className="text-[10px] font-black tracking-[0.2em] text-sky-500/80 dark:text-slate-400">
                    {t('arena.duel.room_code', 'ROOM CODE')}
                  </div>
                  <div className="font-mono text-3xl font-black tracking-[0.25em] text-sky-600 dark:text-sky-300">{code}</div>
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 bg-slate-50 dark:bg-[#303030] border-2 border-slate-100 dark:border-[#3d3d3d] text-left">
                  <Link2 size={14} className="text-sky-500 shrink-0" />
                  <span className="text-[11px] text-slate-500 dark:text-slate-300 truncate flex-1">{link}</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <KitButton tone="blue" onClick={shareLink}>
                    <Share2 size={15} /> {t('arena.duel.share', 'Share')}
                  </KitButton>
                  <KitButton tone="white" onClick={copyLink}>
                    {copied ? <Check size={15} className="text-[#58cc02]" /> : <Copy size={15} />}
                    {copied ? t('arena.duel.copied', 'Copied!') : t('arena.duel.copy_link', 'Copy link')}
                  </KitButton>
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundManager.play('click')}
                  className="mt-2.5 flex items-center justify-center gap-1.5 rounded-2xl py-3 text-sm font-display font-black uppercase tracking-wide bg-[#58cc02] text-white shadow-[0_4px_0_#58a700] active:translate-y-1 active:shadow-none"
                >
                  {t('arena.duel.whatsapp', 'Send on WhatsApp')}
                </a>
              </>
            ) : (
              <>
                <h2 className="font-display text-xl font-black">{t('arena.duel.joining', 'Joining the battle…')}</h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  {t('arena.duel.room', 'Room')} <span className="font-mono font-black text-sky-600 dark:text-sky-300">{code}</span>
                </p>
              </>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-black text-sky-600 dark:text-sky-300">
              <WaitingDots />
              {status === 'connecting'
                ? t('arena.duel.connecting', 'Connecting…')
                : opponent
                  ? t('arena.duel.opponent_joined', '{name} is here! Starting…', { name: friend })
                  : role === 'host'
                    ? t('arena.duel.waiting_friend', 'Waiting for your friend')
                    : t('arena.duel.waiting_host', 'Waiting for the host')}
            </div>
          </KitCard>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ result (finished, or friend quit mid-match)
  if (status === 'finished' || (status === 'opponent_left' && results.length > 0)) {
    return (
      <Shell variant="match">
        {header}
        <DuelResultScreen
          friend={friend}
          youLabel={youLabel}
          myAvatarUrl={myAvatar}
          myScore={myScore}
          opponentScore={opponentScore}
          matchId={state.matchId}
          opponentPresent={opponentPresent && status === 'finished'}
          friendQuitMidMatch={status === 'opponent_left'}
          rematch={rematch}
          rematchExpiresAt={state.rematchExpiresAt}
          onRematch={requestRematch}
          onCancelRematch={cancelRematch}
          onDeclineRematch={() => {
            declineRematch();
            onExit();
          }}
          onExit={() => {
            soundManager.play('click');
            leave();
            (onExitToHome || onExit)();
          }}
          onMatchEnd={onMatchEnd}
        />
      </Shell>
    );
  }

  // ------------------------------------------------------------------ error / full / left
  if (status === 'error' || status === 'full' || status === 'opponent_left') {
    const title =
      status === 'full'
        ? t('arena.duel.full_title', 'This room is full')
        : status === 'opponent_left'
          ? t('arena.duel.left_title', '{name} left the battle', { name: friend })
          : t('arena.duel.error_title', "Couldn't connect");
    const body =
      status === 'full'
        ? t('arena.duel.full_body', 'This battle already has 2 players. Start your own battle instead!')
        : status === 'opponent_left'
          ? results.length > 0
            ? t('arena.duel.left_body_win', 'Your friend left the battle, so this win is yours! 🏆')
            : t('arena.duel.left_body', 'Your friend left before the battle started.')
          : state.error === 'unavailable'
            ? t('arena.duel.error_unavailable', 'Multiplayer is not available right now.')
            : t('arena.duel.error_body', 'Could not connect to the battle room. Check your internet and try again.');
    return (
      <Shell>
        {header}
        <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10">
          <KitCard className="w-full max-w-sm p-5 text-center">
            <div className="mx-auto mb-2 w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#303030] flex items-center justify-center">
              <UserX size={28} className="text-slate-400" />
            </div>
            <h2 className="font-display text-lg font-black">{title}</h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{body}</p>
            <KitButton tone="blue" onClick={exit} className="mt-4 w-full">
              {t('arena.duel.back_to_arena', 'Back to Arena')}
            </KitButton>
          </KitCard>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ scoreboard (shared)
  const isPlaying = status === 'playing';
  const isReveal = status === 'reveal';
  const hudMe: HudPlayer = {
    name: youLabel,
    score: myScore,
    tone: 'blue',
    avatarUrl: myAvatar,
    extra: <PointDots score={myScore} tone="blue" />,
  };
  const hudOpp: HudPlayer = {
    name: friend,
    score: opponentScore,
    tone: 'pink',
    extra: <PointDots score={opponentScore} tone="pink" />,
  };
  const timerFrozen = !isPlaying || !!myAnswer || roundSecondsLeft <= 0;
  const smoothLeftMs = Math.min(DUEL_ROUND_SECONDS * 1000, Math.max(0, DUEL_ROUND_SECONDS * 1000 - (now - state.roundStartedAt)));
  const scoreboard = (
    <div className="mx-3.5 mt-1">
      <BattleHUD
        me={hudMe}
        opponent={hudOpp}
        center={
          status === 'countdown' ? (
            <div className="w-11 h-11 rounded-full bg-amber-400 border-b-[3px] border-amber-600 flex items-center justify-center font-display font-black text-white text-sm">
              {t('arena.duel.vs', 'VS')}
            </div>
          ) : (
            <TimerRing
              secondsLeft={isReveal ? 0 : roundSecondsLeft}
              fraction={isReveal ? 0 : smoothLeftMs / (DUEL_ROUND_SECONDS * 1000)}
              frozen={timerFrozen}
              sweepMs={220}
            />
          )
        }
        footer={
          <div className="text-center text-[9px] font-black tracking-wider text-slate-400">
            {t('arena.duel.first_to', 'FIRST TO {n} POINTS', { n: DUEL_WIN_AT })}
          </div>
        }
      />
    </div>
  );

  // ------------------------------------------------------------------ countdown
  if (status === 'countdown') {
    return (
      <Shell variant="match">
        {header}
        {scoreboard}
        <div className="flex-1 flex flex-col items-center justify-center pb-16">
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
          >
            <ChikooMascot pose="walk" className="w-28 h-28" />
          </motion.div>
          <div className="mt-1 font-display text-sm font-black text-white/90">
            {youLabel} <span className="text-amber-500">{t('arena.duel.vs', 'VS')}</span> {friend}
          </div>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={countdownLeft}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="font-display font-black text-7xl text-white [text-shadow:0_5px_0_rgba(20,40,120,0.35)]"
            >
              {countdownLeft}
            </motion.div>
          </AnimatePresence>
          <KitCard className="mt-3 px-4 py-2">
            <p className="text-xs font-black text-slate-500 dark:text-slate-300">
              {t('arena.duel.rule', 'First correct answer wins the point!')}
            </p>
          </KitCard>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ playing / reveal
  if (!question) return null;
  const timeUp = isPlaying && roundSecondsLeft <= 0 && !myAnswer;
  const bothWrong = !!myAnswer && !myAnswer.correct && !!opponentAnswered && !opponentAnswered.correct;

  let statusLine: React.ReactNode = null;
  if (isReveal) {
    statusLine =
      lastWinner === me.id ? (
        <StatusPill tone="good">⚡ {t('arena.duel.you_first', 'You got it first! +1')}</StatusPill>
      ) : lastWinner ? (
        <StatusPill tone="bad">{t('arena.duel.friend_first', '{name} got it first!', { name: friend })}</StatusPill>
      ) : bothWrong ? (
        <StatusPill tone="neutral">{t('arena.duel.both_wrong', 'Both missed! No point this round')}</StatusPill>
      ) : (
        <StatusPill tone="neutral">{t('arena.duel.no_point', "Time's up! No point this round")}</StatusPill>
      );
  } else if (myAnswer && !myAnswer.correct) {
    statusLine = (
      <StatusPill tone="wait">
        <WaitingDots /> {t('arena.duel.wrong_waiting', 'Wrong — waiting for {name}…', { name: friend })}
      </StatusPill>
    );
  } else if (myAnswer && myAnswer.correct) {
    statusLine = <StatusPill tone="good">{t('arena.duel.correct_checking', 'Correct! Checking who was first…')}</StatusPill>;
  } else if (timeUp) {
    statusLine = <StatusPill tone="bad">{t('arena.duel.time_up', "Time's up!")} ⏰</StatusPill>;
  } else if (opponentAnswered && !opponentAnswered.correct) {
    statusLine = <StatusPill tone="good">{t('arena.duel.friend_missed', '{name} missed! Your chance 🔥', { name: friend })}</StatusPill>;
  } else {
    statusLine = <StatusPill tone="neutral">{t('arena.duel.hurry', 'Hurry! First correct answer wins')}</StatusPill>;
  }

  const marks = results.map(r => (r === me.id ? 'me' : r ? 'opp' : 'none') as 'me' | 'opp' | 'none');
  const PIP_WINDOW = 7;
  const pipStart = Math.max(0, round - (PIP_WINDOW - 1));

  return (
    <Shell variant="match">
      {header}
      {scoreboard}

      <div className="px-4 mt-3">
        {/* Rounds are open-ended (first to DUEL_WIN_AT), so show a sliding window of the last few. */}
        <ProgressPips
          current={round - pipStart}
          total={PIP_WINDOW}
          marks={marks.slice(pipStart)}
          label={t('arena.duel.round_n', 'Round {n}', { n: round + 1 })}
        />
      </div>

      {/* No exit animation: the next question must show the moment the round changes. */}
      <div key={round} className="flex-1 flex flex-col px-3.5 pt-4 pb-6">
        <QuestionCard
          category={question.category}
          question={question.question}
          banner={timeUp || (isReveal && !lastWinner && !myAnswer) ? <TimeUpBadge /> : null}
        />

        <div className="mt-5 flex flex-col gap-2.5">
          {question.options.map((option, idx) => {
            const isMine = myAnswer?.option === option;
            const isCorrect = option === question.correctAnswer;
            const locked = !!myAnswer || !isPlaying || timeUp;
            let answerState: AnswerState = 'idle';
            if (isMine) answerState = myAnswer?.correct ? 'correct' : 'wrong';
            else if (isReveal) answerState = isCorrect ? 'correct' : 'dim';
            else if (myAnswer || timeUp) answerState = 'dim';
            return (
              <AnswerButton
                key={option}
                index={idx}
                text={option}
                state={answerState}
                disabled={locked}
                onClick={() => {
                  soundManager.play(option === question.correctAnswer ? 'pop' : 'incorrect');
                  answer(option);
                }}
              />
            );
          })}
        </div>

        <div className="mt-4 min-h-[30px] flex items-center justify-center">{statusLine}</div>
        {isReveal && lastWinner === me.id && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mx-auto mt-2 flex items-center gap-1 text-amber-300 font-display font-black text-sm drop-shadow"
          >
            <Trophy size={14} /> {t('arena.duel.plus_one', '+1 point')}
          </motion.div>
        )}
      </div>
    </Shell>
  );
}
