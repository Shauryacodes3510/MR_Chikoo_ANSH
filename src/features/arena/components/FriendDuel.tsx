import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Copy, Link2, Share2, Swords, Trophy, UserX, X } from 'lucide-react';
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

function initials(name: string) {
  return (name || '?').trim().slice(0, 1).toUpperCase();
}

function PointDots({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex gap-1 mt-1">
      {Array.from({ length: DUEL_WIN_AT }, (_, i) => (
        <motion.span
          key={i}
          animate={{ scale: i < score ? [1, 1.4, 1] : 1 }}
          className="w-2 h-2 rounded-full"
          style={{ background: i < score ? color : 'rgba(255,255,255,0.18)' }}
        />
      ))}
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
      <div className="flex-1 flex flex-col">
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
      </div>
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
      <div className="flex-1 flex flex-col">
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
      </div>
    );
  }

  // ------------------------------------------------------------------ scoreboard (shared)
  const scoreboard = (
    <div className="mx-3.5 rounded-[20px] px-3 py-2.5 flex items-center justify-between" style={glass}>
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-9 h-9 rounded-full bg-sky-500/30 border border-sky-300/60 flex items-center justify-center font-black">
          {initials(me.name)}
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-black truncate max-w-[90px]">Tum</div>
          <PointDots score={myScore} color="#38bdf8" />
        </div>
      </div>
      <div className="text-center">
        <div className="font-mono text-xl font-black tabular-nums">
          <span className="text-sky-300">{myScore}</span>
          <span className="text-slate-500 mx-1">:</span>
          <span className="text-rose-300">{opponentScore}</span>
        </div>
        <div className="text-[9px] font-bold tracking-wider text-slate-400">FIRST TO {DUEL_WIN_AT}</div>
      </div>
      <div className="flex items-center gap-2 min-w-0 flex-row-reverse text-right">
        <div className="w-9 h-9 rounded-full bg-rose-500/30 border border-rose-300/60 flex items-center justify-center font-black">
          {initials(opponent?.name || '?')}
        </div>
        <div className="min-w-0 flex flex-col items-end">
          <div className="text-[11px] font-black truncate max-w-[90px]">{opponent?.name || 'Dost'}</div>
          <PointDots score={opponentScore} color="#fb7185" />
        </div>
      </div>
    </div>
  );

  // ------------------------------------------------------------------ countdown
  if (status === 'countdown') {
    return (
      <div className="flex-1 flex flex-col">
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
      </div>
    );
  }

  // ------------------------------------------------------------------ finished
  if (status === 'finished') {
    const outcome = myScore > opponentScore ? 'win' : myScore < opponentScore ? 'loss' : 'draw';
    return (
      <div className="flex-1 flex flex-col">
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
      </div>
    );
  }

  // ------------------------------------------------------------------ playing / reveal
  if (!question) return null;
  const isReveal = status === 'reveal';
  const timePct = isReveal ? 0 : (roundSecondsLeft / DUEL_ROUND_SECONDS) * 100;

  let statusLine: React.ReactNode = null;
  if (isReveal) {
    statusLine =
      lastWinner === me.id ? (
        <span className="text-emerald-300">⚡ Tum sabse fast the! +1</span>
      ) : lastWinner ? (
        <span className="text-rose-300">{opponent?.name || 'Dost'} pehle pahunch gaya!</span>
      ) : (
        <span className="text-slate-300">Kisi ko point nahi mila</span>
      );
  } else if (myAnswer && !myAnswer.correct) {
    statusLine = <span className="text-rose-300">Galat! Is round se bahar 😬</span>;
  } else if (opponentAnswered && !opponentAnswered.correct) {
    statusLine = <span className="text-emerald-300">{opponent?.name || 'Dost'} galat! Tumhara chance 🔥</span>;
  } else {
    statusLine = <span className="text-slate-300">Jaldi! Pehla sahi answer jeetega</span>;
  }

  return (
    <div className="flex-1 flex flex-col">
      {header}
      {scoreboard}

      <div className="px-3.5 mt-3 flex items-center justify-between text-[11px] font-black text-slate-300">
        <span>
          SAWAAL {round + 1}/{DUEL_TOTAL_ROUNDS}
        </span>
        <span className={`font-mono ${roundSecondsLeft <= 5 && !isReveal ? 'text-rose-300' : ''}`}>
          {isReveal ? '—' : `${roundSecondsLeft}s`}
        </span>
      </div>
      <div className="mx-3.5 mt-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-linear"
          style={{ width: `${timePct}%`, background: roundSecondsLeft <= 5 ? '#fb7185' : '#fbbf24' }}
        />
      </div>

      {/* No exit animation: the next question must show the moment the round changes. */}
        <motion.div
          key={round}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 flex flex-col px-3.5 pt-3 pb-6"
        >
          <div className="rounded-[20px] p-4" style={glass}>
            {question.category && (
              <div className="text-[10px] font-black tracking-wider text-sky-300 uppercase mb-1">{question.category}</div>
            )}
            <div className="text-[15px] font-extrabold leading-snug">{question.question}</div>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {question.options.map(option => {
              const isMine = myAnswer?.option === option;
              const isCorrect = option === question.correctAnswer;
              const showCorrect = isReveal && isCorrect;
              const showWrong = isMine && !myAnswer?.correct;
              const locked = !!myAnswer || isReveal;
              return (
                <motion.button
                  key={option}
                  whileTap={locked ? undefined : { scale: 0.97 }}
                  animate={showWrong ? { x: [0, -6, 6, -4, 4, 0] } : showCorrect ? { scale: [1, 1.03, 1] } : {}}
                  transition={{ duration: 0.35 }}
                  disabled={locked}
                  onClick={() => {
                    soundManager.play(option === question.correctAnswer ? 'pop' : 'incorrect');
                    answer(option);
                  }}
                  className="w-full text-left rounded-2xl px-3.5 py-3 text-[13px] font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default"
                  style={{
                    background: showCorrect
                      ? 'rgba(16,185,129,0.35)'
                      : showWrong
                        ? 'rgba(244,63,94,0.32)'
                        : isMine
                          ? 'rgba(16,185,129,0.25)'
                          : 'rgba(10,20,50,0.6)',
                    border: `1px solid ${
                      showCorrect ? 'rgba(52,211,153,0.9)' : showWrong ? 'rgba(251,113,133,0.9)' : 'rgba(255,255,255,0.14)'
                    }`,
                    opacity: locked && !showCorrect && !isMine ? 0.6 : 1,
                  }}
                >
                  <span className="flex-1">{option}</span>
                  {showCorrect && <Check size={16} className="text-emerald-300 shrink-0" />}
                  {showWrong && <X size={16} className="text-rose-300 shrink-0" />}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-3 text-center text-xs font-black min-h-[18px]">{statusLine}</div>
          {isReveal && lastWinner === me.id && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mx-auto mt-2 flex items-center gap-1 text-amber-300 font-black text-sm"
            >
              <Trophy size={14} /> +1 point
            </motion.div>
          )}
        </motion.div>
    </div>
  );
}
