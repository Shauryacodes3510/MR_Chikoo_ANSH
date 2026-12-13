import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Copy, Link2, Share2, Swords, Trophy, UserX } from 'lucide-react';
import type { ArenaQuestion } from '../types/arena.types';
import {
  DUEL_COUNTDOWN_SECONDS,
  DUEL_ROUND_SECONDS,
  DUEL_TOTAL_ROUNDS,
  DUEL_WIN_AT,
  DuelRole,
  useFriendDuel,
} from '../hooks/useFriendDuel';
import { buildDuelLink } from '../lib/duelInvite';
import { soundManager } from '../../../lib/sounds';
import {
  AnswerButton,
  AnswerState,
  BattleBackdrop,
  BattleHUD,
  HudPlayer,
  ProgressPips,
  QuestionCard,
  StatusPill,
  TimeUpBadge,
  TimerRing,
} from './BattleKit';
import { useCountdownTick } from '../lib/countdownTick';

interface FriendDuelProps {
  code: string;
  role: DuelRole;
  playerName: string;
  questionPool: ArenaQuestion[];
  onExit: () => void;
  onMatchEnd?: (outcome: 'win' | 'loss' | 'draw') => void;
}

const glass: React.CSSProperties = {
  background: 'rgba(10, 20, 50, 0.72)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
};

function PointDots({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex gap-1 mt-1">
      {Array.from({ length: DUEL_WIN_AT }, (_, i) => (
        <motion.span
          key={i}
          animate={{ scale: i < score ? [1, 1.4, 1] : 1 }}
          className={`w-2 h-2 rounded-full ${i < score ? '' : 'bg-slate-200 dark:bg-slate-700'}`}
          style={i < score ? { background: color } : undefined}
        />
      ))}
    </div>
  );
}

/** Full-height screen with the calm arena backdrop behind everything. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex-1 flex flex-col text-white">
      <BattleBackdrop />
      <div className="relative flex-1 flex flex-col">{children}</div>
    </div>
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

export default function FriendDuel({ code, role, playerName, questionPool, onExit, onMatchEnd }: FriendDuelProps) {
  const { me, state, myScore, opponentScore, answer, requestRematch } = useFriendDuel({
    code,
    role,
    playerName,
    questionPool,
  });
  const { status, opponent, questions, round, results, myAnswer, opponentAnswered } = state;
  const link = buildDuelLink(code);
  const [copied, setCopied] = useState(false);
  const [rematchAsked, setRematchAsked] = useState(false);
  const now = useNow(status === 'playing' || status === 'countdown');

  // Sounds + report the outcome once per match.
  const reportedRef = useRef(false);
  const lastResultsLen = useRef(0);
  useEffect(() => {
    if (results.length > lastResultsLen.current) {
      const winner = results[results.length - 1];
      soundManager.play(winner === me.id ? 'correct' : winner ? 'stall_buzz' : 'whoosh');
    }
    lastResultsLen.current = results.length;
  }, [results, me.id]);
  useEffect(() => {
    if (status === 'countdown') {
      reportedRef.current = false;
      setRematchAsked(false);
      soundManager.play('race_countdown');
    }
    if (status === 'finished' && !reportedRef.current) {
      reportedRef.current = true;
      const outcome = myScore > opponentScore ? 'win' : myScore < opponentScore ? 'loss' : 'draw';
      soundManager.play(outcome === 'win' ? 'cheer' : 'complete');
      onMatchEnd?.(outcome);
    }
    if (status === 'opponent_left' && !reportedRef.current && results.length > 0) {
      reportedRef.current = true;
      onMatchEnd?.('win');
    }
  }, [status, myScore, opponentScore, results.length, onMatchEnd]);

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

  const shareText = `Chikoo Battle Arena mein mujhse 1v1 quiz khelo! ⚔️ Jo pehle sahi answer dega woh jeetega. Room: ${code}`;
  const shareLink = async () => {
    soundManager.play('click');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Chikoo Battle', text: shareText, url: link });
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    copyLink();
  };
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${link}`)}`;

  const question = questions[round];
  const roundSecondsLeft = Math.max(0, DUEL_ROUND_SECONDS - Math.floor((now - state.roundStartedAt) / 1000));
  const countdownLeft = Math.max(1, DUEL_COUNTDOWN_SECONDS - Math.floor((now - state.countdownStartedAt) / 1000));
  const lastWinner = results[results.length - 1];

  // Tick-tock while this player can still answer the current round.
  useCountdownTick(roundSecondsLeft, status === 'playing' && !myAnswer && roundSecondsLeft > 0);

  const header = (
    <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
      <button
        onClick={() => {
          soundManager.play('click');
          onExit();
        }}
        className="p-2 rounded-[14px] hover:bg-white/10 cursor-pointer"
        style={{ border: '1px solid rgba(255,255,255,0.25)' }}
        aria-label="Leave battle"
      >
        <ArrowLeft size={16} />
      </button>
      <div className="flex items-center gap-1.5 text-[11px] font-black tracking-wider text-sky-200">
        <Swords size={13} className="text-amber-300" />
        FRIEND BATTLE · <span className="font-mono">{code}</span>
      </div>
      <div className="w-9" />
    </div>
  );

  // ------------------------------------------------------------------ waiting / connecting
  if (status === 'connecting' || status === 'waiting') {
    return (
      <Shell>
        {header}
        <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-sm rounded-[24px] p-5 text-center"
            style={glass}
          >
            <motion.div
              animate={{ rotate: [0, -8, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="mx-auto mb-3 w-14 h-14 rounded-2xl flex items-center justify-center bg-amber-400/20 border border-amber-300/40"
            >
              <Swords size={28} className="text-amber-300" />
            </motion.div>

            {role === 'host' ? (
              <>
                <h2 className="text-lg font-black">Apne dost ko bulao!</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Link bhejo. Jaise hi dost join karega, battle shuru. Har sawaal pe jo pehle sahi answer dega usko point —
                  pehle {DUEL_WIN_AT} points wala jeetega.
                </p>

                <div className="mt-4 rounded-2xl py-3 bg-black/30 border border-white/10">
                  <div className="text-[10px] font-bold tracking-[0.2em] text-slate-400">ROOM CODE</div>
                  <div className="font-mono text-3xl font-black tracking-[0.25em] text-amber-300">{code}</div>
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 bg-black/25 border border-white/10 text-left">
                  <Link2 size={14} className="text-sky-300 shrink-0" />
                  <span className="text-[11px] text-slate-300 truncate flex-1">{link}</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={shareLink}
                    className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-black bg-amber-400 text-slate-950 hover:brightness-110 cursor-pointer"
                  >
                    <Share2 size={15} /> Share
                  </button>
                  <button
                    onClick={copyLink}
                    className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-black bg-white/10 border border-white/20 hover:bg-white/15 cursor-pointer"
                  >
                    {copied ? <Check size={15} className="text-emerald-300" /> : <Copy size={15} />}
                    {copied ? 'Copied!' : 'Copy link'}
                  </button>
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundManager.play('click')}
                  className="mt-2 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-black bg-emerald-500/90 hover:bg-emerald-500 text-white"
                >
                  WhatsApp pe bhejo
                </a>
              </>
            ) : (
              <>
                <h2 className="text-lg font-black">Battle join ho raha hai…</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Room <span className="font-mono font-bold text-amber-300">{code}</span>
                </p>
              </>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-sky-200">
              <span className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-sky-300"
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                  />
                ))}
              </span>
              {status === 'connecting'
                ? 'Connecting…'
                : opponent
                  ? `${opponent.name} aa gaya! Shuru kar rahe hain…`
                  : role === 'host'
                    ? 'Dost ka wait kar rahe hain'
                    : 'Host ka wait kar rahe hain'}
            </div>
          </motion.div>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ error / full / left
  if (status === 'error' || status === 'full' || status === 'opponent_left') {
    const title =
      status === 'full' ? 'Room full hai' : status === 'opponent_left' ? `${opponent?.name || 'Dost'} chala gaya` : 'Connection nahi hua';
    const body =
      status === 'full'
        ? 'Is battle mein already 2 players hain. Apna khud ka battle banao!'
        : status === 'opponent_left'
          ? 'Tumhara dost battle chhod ke chala gaya — yeh jeet tumhari! 🏆'
          : state.error || 'Kuch gadbad ho gayi. Dobara try karo.';
    return (
      <Shell>
        {header}
        <div className="flex-1 flex items-center justify-center px-4 pb-10">
          <div className="w-full max-w-sm rounded-[24px] p-5 text-center" style={glass}>
            <UserX size={36} className="mx-auto text-slate-300 mb-2" />
            <h2 className="text-lg font-black">{title}</h2>
            <p className="text-xs text-slate-300 mt-1">{body}</p>
            <button
              onClick={onExit}
              className="mt-4 w-full rounded-xl py-2.5 text-sm font-black bg-amber-400 text-slate-950 cursor-pointer"
            >
              Arena pe wapas
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ scoreboard (shared)
  const isPlaying = status === 'playing';
  const isReveal = status === 'reveal';
  const hudMe: HudPlayer = {
    name: 'Tum',
    score: myScore,
    tone: 'blue',
    extra: <PointDots score={myScore} color="#0ea5e9" />,
  };
  const hudOpp: HudPlayer = {
    name: opponent?.name || 'Dost',
    score: opponentScore,
    tone: 'pink',
    extra: <PointDots score={opponentScore} color="#ec4899" />,
  };
  const timerFrozen = !isPlaying || !!myAnswer;
  const smoothLeftMs = Math.max(0, DUEL_ROUND_SECONDS * 1000 - (now - state.roundStartedAt));
  const scoreboard = (
    <div className="mx-3.5 mt-4">
      <BattleHUD
        me={hudMe}
        opponent={hudOpp}
        center={
          status === 'countdown' ? (
            <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_0_rgba(30,27,75,0.35)] flex items-center justify-center font-black text-amber-500 text-lg">
              VS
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
          <div className="text-center text-[9px] font-black tracking-wider text-slate-400">FIRST TO {DUEL_WIN_AT} POINTS</div>
        }
      />
    </div>
  );

  // ------------------------------------------------------------------ countdown
  if (status === 'countdown') {
    return (
      <Shell>
        {header}
        {scoreboard}
        <div className="flex-1 flex flex-col items-center justify-center pb-16">
          <div className="text-sm font-black text-slate-200 mb-2">
            Tum <span className="text-amber-300">VS</span> {opponent?.name || 'Dost'}
          </div>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={countdownLeft}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="font-black text-8xl text-amber-300 drop-shadow-[0_0_24px_rgba(251,191,36,0.7)]"
            >
              {countdownLeft}
            </motion.div>
          </AnimatePresence>
          <p className="text-xs text-slate-300 mt-3">Jo pehle sahi answer dega, point uska!</p>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ finished
  if (status === 'finished') {
    const outcome = myScore > opponentScore ? 'win' : myScore < opponentScore ? 'loss' : 'draw';
    return (
      <Shell>
        {header}
        <div className="flex-1 flex items-center justify-center px-4 pb-10">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-full max-w-sm rounded-[24px] p-5 text-center"
            style={glass}
          >
            <motion.div
              animate={outcome === 'win' ? { rotate: [0, -10, 10, 0], y: [0, -6, 0] } : {}}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="text-6xl"
            >
              {outcome === 'win' ? '🏆' : outcome === 'loss' ? '😤' : '🤝'}
            </motion.div>
            <h2 className="text-2xl font-black mt-2">
              {outcome === 'win' ? 'Tum jeet gaye!' : outcome === 'loss' ? `${opponent?.name || 'Dost'} jeet gaya` : 'Barabari!'}
            </h2>
            <div className="mt-3 font-mono text-4xl font-black">
              <span className="text-sky-300">{myScore}</span>
              <span className="text-slate-500 mx-2">:</span>
              <span className="text-rose-300">{opponentScore}</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              Tum vs {opponent?.name || 'Dost'} · {results.length} sawaal
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  soundManager.play('charge');
                  setRematchAsked(true);
                  requestRematch();
                }}
                disabled={!opponent || rematchAsked}
                className="rounded-xl py-2.5 text-sm font-black bg-amber-400 text-slate-950 disabled:opacity-60 cursor-pointer"
              >
                {rematchAsked ? 'Wait…' : 'Rematch'}
              </button>
              <button
                onClick={onExit}
                className="rounded-xl py-2.5 text-sm font-black bg-white/10 border border-white/20 cursor-pointer"
              >
                Arena
              </button>
            </div>
            {!opponent && <p className="mt-2 text-[11px] text-slate-400">Dost chala gaya, rematch nahi ho sakta.</p>}
          </motion.div>
        </div>
      </Shell>
    );
  }

  // ------------------------------------------------------------------ playing / reveal
  if (!question) return null;
  const timeUp = isPlaying && roundSecondsLeft <= 0 && !myAnswer;

  let statusLine: React.ReactNode = null;
  if (isReveal) {
    statusLine =
      lastWinner === me.id ? (
        <StatusPill tone="good">⚡ Tum sabse fast the! +1</StatusPill>
      ) : lastWinner ? (
        <StatusPill tone="bad">{opponent?.name || 'Dost'} pehle pahunch gaya!</StatusPill>
      ) : (
        <StatusPill tone="neutral">Kisi ko point nahi mila</StatusPill>
      );
  } else if (timeUp) {
    statusLine = <StatusPill tone="bad">Time khatam! ⏰</StatusPill>;
  } else if (myAnswer && !myAnswer.correct) {
    statusLine = <StatusPill tone="bad">Galat! Is round se bahar 😬</StatusPill>;
  } else if (opponentAnswered && !opponentAnswered.correct) {
    statusLine = <StatusPill tone="good">{opponent?.name || 'Dost'} galat! Tumhara chance 🔥</StatusPill>;
  } else {
    statusLine = <StatusPill tone="neutral">Jaldi! Pehla sahi answer jeetega</StatusPill>;
  }

  const marks = results.map(r => (r === me.id ? 'me' : r ? 'opp' : 'none') as 'me' | 'opp' | 'none');

  return (
    <Shell>
      {header}
      {scoreboard}

      <div className="px-4 mt-3">
        <ProgressPips current={round} total={DUEL_TOTAL_ROUNDS} marks={marks} />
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
            className="mx-auto mt-2 flex items-center gap-1 text-amber-300 font-black text-sm"
          >
            <Trophy size={14} /> +1 point
          </motion.div>
        )}
      </div>
    </Shell>
  );
}
