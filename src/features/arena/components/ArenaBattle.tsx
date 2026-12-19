import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useArenaBattle } from '../hooks/useArenaBattle';
import { ArenaQuestion, ArenaResult, RivalProfile } from '../types/arena.types';
import { PixiRaceScene } from './PixiRaceScene';
import { RaceQuestionTerminal } from './RaceQuestionTerminal';
import { BattleBackdrop, BattleHUD, ProgressPips, TimerRing } from './BattleKit';
import { useCountdownTick } from '../lib/countdownTick';
import { soundManager } from '../../../lib/sounds';
import { QUESTION_TIME_SECONDS } from '../constants/arena.constants';
import { Bot } from 'lucide-react';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { useMyBattleAvatar } from './ArenaAvatars';

interface ArenaBattleProps {
  questions: ArenaQuestion[];
  rival: RivalProfile;
  playerAvatarId?: string;
  boosterBonus?: number;
  playerName?: string;
  onFinished: (result: ArenaResult) => void;
}

/** How long the right/wrong colours stay on screen before the next question. */
const FEEDBACK_MS = 650;
const TIMEOUT_FEEDBACK_MS = 1100;

export default function ArenaBattle({
  questions,
  rival,
  playerAvatarId,
  boosterBonus = 0,
  playerName,
  onFinished
}: ArenaBattleProps) {
  const { t } = useTranslation();
  const myAvatar = useMyBattleAvatar(playerName);
  const [isAnswering, setIsAnswering] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const pendingRef = useRef<number | null>(null);

  // Filled in below once handleAnswer exists; the hook calls it when the clock hits 0.
  const onTimeoutRef = useRef<() => void>(() => {});
  const onTimeout = useCallback(() => onTimeoutRef.current(), []);

  const {
    currentQuestion,
    questionIndex,
    totalQuestions,
    playerScore,
    opponentScore,
    timeLeft,
    isFinished,
    telemetry,
    result,
    handleAnswer
  } = useArenaBattle(questions, rival, boosterBonus, { paused: isAnswering, onTimeout });

  // Always apply answers with the latest race state (distances tick every 150ms).
  const handleAnswerRef = useRef(handleAnswer);
  handleAnswerRef.current = handleAnswer;

  onTimeoutRef.current = () => {
    if (pendingRef.current !== null) return;
    setIsAnswering(true);
    setTimedOut(true);
    soundManager.play('stall_buzz');
    pendingRef.current = window.setTimeout(() => {
      pendingRef.current = null;
      handleAnswerRef.current(null, QUESTION_TIME_SECONDS);
      setTimedOut(false);
      setIsAnswering(false);
    }, TIMEOUT_FEEDBACK_MS);
  };

  useEffect(() => () => {
    if (pendingRef.current !== null) window.clearTimeout(pendingRef.current);
  }, []);

  useEffect(() => {
    soundManager.playBattleMusic();
    return () => soundManager.stopBattleMusic();
  }, []);

  // Tick-tock every second while the kid can still answer.
  useCountdownTick(timeLeft, !isAnswering && !isFinished && !!currentQuestion);

  useEffect(() => {
    if (isFinished && result) {
      soundManager.stopBattleMusic();
      if (result.winnerId === 'player') {
        soundManager.play('complete');
        soundManager.play('cheer');
      } else {
        soundManager.play('pop');
      }
      onFinished(result);
    }
  }, [isFinished, result, onFinished]);

  const onSelectOption = (opt: string, answerTime: number) => {
    if (isAnswering || pendingRef.current !== null) return;
    setIsAnswering(true);

    const isCorrect = opt === currentQuestion?.correctAnswer;
    if (isCorrect) {
      soundManager.play('correct');
      soundManager.play('turbo_boost');
    } else {
      soundManager.play('stall_buzz');
      soundManager.play('incorrect');
    }

    pendingRef.current = window.setTimeout(() => {
      pendingRef.current = null;
      handleAnswerRef.current(opt, answerTime);
      setIsAnswering(false);
    }, FEEDBACK_MS);
  };

  if (!currentQuestion) {
    return (
      <div className="relative isolate w-full h-full min-h-screen flex items-center justify-center text-slate-800 dark:text-slate-100">
        <BattleBackdrop variant="match" />
        <div className="relative flex flex-col items-center gap-2">
          <Bot className="w-8 h-8 text-white animate-bounce" />
          <span className="text-xs font-bold text-white/85">{t('arena.race.loading', 'Loading AI Speedway...')}</span>
        </div>
      </div>
    );
  }

  const frozen = isAnswering || timedOut;

  return (
    <div className="relative isolate w-full h-[100dvh] flex flex-col items-center overflow-hidden select-none font-sans text-slate-800 dark:text-slate-100">
      <BattleBackdrop variant="match" />

      <div className="relative w-full max-w-md flex-1 min-h-0 flex flex-col gap-2.5 px-3.5 pt-11 pb-2">
        {/* TOP HUD: you · timer · rival */}
        <header className="relative z-30 shrink-0">
          <BattleHUD
            me={{ name: t('arena.duel.you', 'You'), score: playerScore, avatarUrl: myAvatar, tone: 'blue' }}
            opponent={{ name: rival.name, score: opponentScore, avatarUrl: rival.image, avatarEmoji: rival.avatar || '🤖', tone: 'pink' }}
            center={
              <TimerRing
                secondsLeft={timeLeft}
                fraction={timeLeft / QUESTION_TIME_SECONDS}
                frozen={frozen}
                sweepMs={1000}
              />
            }
          />
        </header>

        <div className="shrink-0 px-1">
          <ProgressPips current={questionIndex} total={totalQuestions} />
        </div>

        {/* COMPACT LIVE RACE STRIP */}
        <section className="relative z-10 w-full h-[160px] shrink-0 rounded-[22px] overflow-hidden border-2 border-b-[5px] border-slate-200 dark:border-[#333]">
          <PixiRaceScene
            currentSpeed={telemetry.currentSpeed}
            playerState={telemetry.playerState}
            isOverdrive={telemetry.isOverdrive}
            playerProgress={telemetry.playerDistance / telemetry.targetDistance}
            opponentProgress={telemetry.opponentDistance / telemetry.targetDistance}
            position={telemetry.position}
            gapMeters={telemetry.gapMeters}
            rival={rival}
            playerAvatarUrl={myAvatar}
            currentLap={questionIndex + 1}
            totalLaps={totalQuestions}
            lastAnswerResult={telemetry.lastAnswerResult}
          />
        </section>

        {/* QUESTION & ANSWERS */}
        <section className="relative z-20 w-full flex-1 min-h-0 overflow-y-auto no-scrollbar pt-1 pb-2">
          <RaceQuestionTerminal
            key={currentQuestion.id}
            question={currentQuestion}
            timeLeft={timeLeft}
            totalTime={QUESTION_TIME_SECONDS}
            onSelectOption={onSelectOption}
            isAnswering={isAnswering}
            isOverdrive={telemetry.isOverdrive}
            timedOut={timedOut}
          />
        </section>
      </div>
    </div>
  );
}
