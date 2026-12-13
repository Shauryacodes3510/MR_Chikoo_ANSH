import React, { useState, useEffect, useCallback } from 'react';
import { ArenaQuestion } from '../types/arena.types';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { AnswerButton, AnswerState, QuestionCard, StatusPill, TimeUpBadge } from './BattleKit';

interface RaceQuestionTerminalProps {
  question: ArenaQuestion;
  timeLeft: number;
  totalTime: number;
  onSelectOption: (option: string, answerTime: number) => void;
  isAnswering: boolean;
  isOverdrive: boolean;
  /** The clock ran out on this question: lock the answers and reveal the right one. */
  timedOut?: boolean;
}

export function RaceQuestionTerminal({
  question,
  timeLeft,
  totalTime,
  onSelectOption,
  isAnswering,
  isOverdrive,
  timedOut = false,
}: RaceQuestionTerminalProps) {
  const { t } = useTranslation();
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    setSelectedOpt(null);
    setHasSubmitted(false);
  }, [question.id]);

  const locked = hasSubmitted || isAnswering || timedOut;

  const handleClick = useCallback(
    (opt: string) => {
      if (locked) return;
      setSelectedOpt(opt);
      setHasSubmitted(true);
      const timeSpent = totalTime - timeLeft;
      onSelectOption(opt, timeSpent);
    },
    [locked, totalTime, timeLeft, onSelectOption]
  );

  // Keyboard shortcuts (1-4 or A-D) for fast, responsive play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked) return;
      const key = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      const idx = map[key];
      if (idx !== undefined && question.options[idx]) {
        e.preventDefault();
        handleClick(question.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locked, question.options, handleClick]);

  const revealed = hasSubmitted || timedOut;
  const pickedRight = hasSubmitted && selectedOpt === question.correctAnswer;

  let status: React.ReactNode = null;
  if (timedOut) status = <StatusPill tone="bad">{t('arena.race.too_slow', 'Too slow! Engine stalled')}</StatusPill>;
  else if (hasSubmitted) {
    status = pickedRight ? (
      <StatusPill tone="good">{t('arena.race.correct', 'Correct! Nitro boost ⚡')}</StatusPill>
    ) : (
      <StatusPill tone="bad">{t('arena.race.wrong', 'Oops! Not quite')}</StatusPill>
    );
  } else if (isOverdrive) {
    status = <StatusPill tone="neutral">🔥 {t('arena.race.overdrive', 'Overdrive streak, keep going!')}</StatusPill>;
  }

  return (
    <div className="relative w-full flex flex-col gap-3 select-none font-sans">
      <QuestionCard
        category={question.category || t('arena.race.category', 'AI Challenge')}
        question={question.question}
        banner={timedOut ? <TimeUpBadge /> : null}
      />

      <div className="flex flex-col gap-2 mt-1">
        {question.options.map((opt, idx) => {
          const isSelected = selectedOpt === opt;
          const isCorrect = opt === question.correctAnswer;
          let state: AnswerState = 'idle';
          if (revealed) {
            if (isCorrect) state = 'correct';
            else if (isSelected) state = 'wrong';
            else state = 'dim';
          }
          return (
            <AnswerButton
              key={opt}
              index={idx}
              text={opt}
              state={state}
              disabled={locked}
              onClick={() => handleClick(opt)}
            />
          );
        })}
      </div>

      <div className="min-h-[30px] flex items-center justify-center">{status}</div>
    </div>
  );
}

export default RaceQuestionTerminal;
