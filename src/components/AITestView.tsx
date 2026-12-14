import React, { useEffect, useState } from 'react';
import { Sparkles, Flame, CheckCircle2, ArrowRight, Lightbulb, HelpCircle } from 'lucide-react';
import { Question, UserProfile, UserTestResult } from '../typesLandingTest';
import { buildTest, rememberTest } from '../lib/buildTest';
import { playSuccessChime, playGentleWrongSound, playPopSound } from '../utils/soundFx';
import { optionGridClass, isTwoColOptions } from './exercises/fx/optionFx';

/** Same mascot poses the lessons use (public/mascot). */
const MASCOT = {
  still: '/mascot/still.webp',
  talk1: '/mascot/talk1.webp',
  talk2: '/mascot/talk2.webp',
  wink: '/mascot/wink.webp',
  handOnHead: '/mascot/hand_on_head1.webp',
  shock: '/mascot/shock.webp',
  sarcastic: '/mascot/sarcastic.webp',
} as const;

/** Chikoo busts drawn for the certificate test (public/mascot/test). */
const TEST_MASCOT = {
  think: '/mascot/test/think.webp',
  wrong: '/mascot/test/wrong.webp',
  right: '/mascot/test/right.webp',
} as const;

const IDLE_POSES = [MASCOT.talk1, MASCOT.still, MASCOT.talk2];
const WRONG_POSES = [MASCOT.handOnHead, MASCOT.shock, MASCOT.sarcastic];

interface AITestViewProps {
  user: UserProfile;
  onFinishTest: (result: UserTestResult) => void;
  onExit: () => void;
}

export const AITestView: React.FC<AITestViewProps> = ({
  user,
  onFinishTest,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);
  
  const [userAnswers, setUserAnswers] = useState<
    { questionId: number; selectedOptionIndex: number; isCorrect: boolean }[]
  >([]);

  // 15 questions per test: one random question from each of the 15 sections, options shuffled.
  const [questions] = useState<Question[]>(() => buildTest());
  useEffect(() => {
    rememberTest(questions);
  }, [questions]);
  const currentQ: Question = questions[currentIndex] || questions[0];

  // Warm things up while the user answers, so the page after the last question opens without a loader:
  // the ₹9 / certificate screen chunk and the mascot poses used below.
  useEffect(() => {
    const t = window.setTimeout(() => {
      import('./certificate/CertificatePaywallScreen').catch(() => {});
      [...Object.values(TEST_MASCOT), ...Object.values(MASCOT)].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);

  const isCorrectNow = isSubmitted && selectedOption === currentQ.correctIndex;
  // Mood (certificate-test Chikoo): thinking while answering, laughing when right, crying when wrong.
  // The older full-body poses are the fallback if a test image is missing.
  const mascotSrc = isSubmitted ? (isCorrectNow ? TEST_MASCOT.right : TEST_MASCOT.wrong) : TEST_MASCOT.think;
  const mascotFallback = isSubmitted
    ? isCorrectNow
      ? MASCOT.wink
      : WRONG_POSES[currentIndex % WRONG_POSES.length]
    : showHint
    ? MASCOT.talk2
    : IDLE_POSES[currentIndex % IDLE_POSES.length];

  const handleSelectOption = (idx: number) => {
    if (isSubmitted) return;
    playPopSound();
    setSelectedOption(idx);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || isSubmitted) return;
    
    const isCorrect = selectedOption === currentQ.correctIndex;
    setIsSubmitted(true);

    if (isCorrect) {
      playSuccessChime();
      setStreak((prev) => prev + 1);
    } else {
      playGentleWrongSound();
      setStreak(0);
    }

    setUserAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        selectedOptionIndex: selectedOption,
        isCorrect,
      },
    ]);
  };

  const handleNextQuestion = () => {
    playPopSound();
    setShowHint(false);
    
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      // Test finished! Calculate result
      const allAnswers = [...userAnswers];
      const correctCount = allAnswers.filter((a) => a.isCorrect).length;
      const scorePercent = Math.round((correctCount / questions.length) * 100);

      const certRandom = Math.floor(10000 + Math.random() * 90000);
      const certificateId = `CHIKOO-AI-${certRandom}`;

      onFinishTest({
        scorePercent,
        correctCount,
        totalQuestions: questions.length,
        timeSpentSeconds: 180,
        answers: allAnswers,
        certificateId,
        dateIso: new Date().toISOString(),
        userName: user.name || 'AI Explorer',
        userEmail: user.email || '',
      });
    }
  };


  return (
    <div className="min-h-[90vh] py-6 px-4 sm:px-6 max-w-4xl mx-auto flex flex-col justify-between select-none">
      
      {/* Top Game Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onExit}
            className="text-xs font-bold text-[#172033]/60 hover:text-[#EA4335] transition-colors cursor-pointer"
          >
            ✕ Exit to Home
          </button>

          {/* Streak indicator (XP removed as requested) */}
          <div className="flex items-center gap-2">
            {streak > 1 ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA4335]/15 border border-[#EA4335]/30 text-xs font-black text-[#EA4335] animate-wiggle">
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{streak} STREAK 🔥</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-black text-blue-600">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI SKILLS TEST</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#172033]">
            <span className="flex items-center gap-1.5">
              <span>{currentQ.categoryEmoji}</span>
              <span className="text-[#2563EB]">{currentQ.category}</span>
            </span>
            <span className="font-mono text-[#172033]/70">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <div className="w-full h-3.5 bg-white border-2 border-[#172033] rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#2563EB] to-[#34A853] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(6, ((currentIndex + 1) / questions.length) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Question & Mascot Area */}
      <div className="my-8 space-y-6">
        
        {/* Mascot Speech / Question Header */}
        <div className="flex items-start gap-4 bg-white rounded-3xl border-2 border-[#172033] p-5 sm:p-7 shadow-[4px_4px_0px_#172033]">
          <div className={`shrink-0 ${!isSubmitted && !showHint ? 'animate-bounce' : ''}`}>
            <img
              key={mascotSrc}
              src={mascotSrc}
              alt="Chikoo Mascot"
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement;
                if (!img.dataset.fellBack) { img.dataset.fellBack = '1'; img.src = mascotFallback; }
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-[#172033] object-contain object-bottom bg-[#FFE9B8] animate-pop-in"
            />
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-black text-[#2563EB] uppercase tracking-wider">
                {currentQ.category}
              </span>
              {!isSubmitted && (
                <button
                  type="button"
                  onClick={() => setShowHint(!showHint)}
                  className="text-xs sm:text-sm font-display font-extrabold text-[#B45309] bg-[#FBBC05]/15 hover:bg-[#FBBC05]/25 border border-[#FBBC05] px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hide Clue' : 'Clue? 💡'}</span>
                </button>
              )}
            </div>

            <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-[#172033] leading-snug">
              {currentQ.question}
            </h2>

            {showHint && !isSubmitted && (
              <div className="p-3.5 bg-[#FBBC05]/15 border-2 border-[#FBBC05] rounded-xl text-sm sm:text-base font-display font-bold text-[#172033] leading-snug animate-pop-in">
                💡 <strong className="font-black">Chikoo's Clue:</strong> {currentQ.hint}
              </div>
            )}
          </div>
        </div>

        {/* Options: 2 / 4 -> one strict 2-column grid of equal cells (4 = 2x2); other counts -> one column */}
        <div className={optionGridClass(currentQ.options.length)}>
          {currentQ.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOption = idx === currentQ.correctIndex;
            
            let cardStyle = 'bg-white border-[#172033] text-[#172033] hover:border-[#2563EB]';
            let optionBadge = 'bg-[#172033]/5 text-[#172033]';

            if (isSubmitted) {
              if (isCorrectOption) {
                cardStyle = 'bg-[#34A853]/15 border-[#34A853] text-[#172033] ring-2 ring-[#34A853]';
                optionBadge = 'bg-[#34A853] text-white';
              } else if (isSelected && !isCorrectOption) {
                cardStyle = 'bg-[#FBBC05]/20 border-[#FBBC05] text-[#172033]';
                optionBadge = 'bg-[#EA4335] text-white';
              } else {
                cardStyle = 'bg-white/75 opacity-75 border-slate-200 text-slate-600';
              }
            } else if (isSelected) {
              cardStyle = 'bg-[#2563EB]/10 border-[#2563EB] text-[#2563EB] ring-2 ring-[#2563EB] shadow-[2px_2px_0px_#2563EB]';
              optionBadge = 'bg-[#2563EB] text-white';
            }

            const letters = ['A', 'B', 'C', 'D'];

            return (
              <button
                key={idx}
                type="button"
                disabled={isSubmitted}
                onClick={() => handleSelectOption(idx)}
                className={`w-full h-full min-w-0 text-left rounded-2xl border-2 transition-all duration-150 flex cursor-pointer shadow-xs ${isTwoColOptions(currentQ.options.length) ? 'p-3.5 flex-col items-start gap-2' : 'p-4 items-start gap-3.5'} ${cardStyle}`}
              >
                <span className={`w-8 h-8 rounded-xl font-display font-black text-sm flex items-center justify-center shrink-0 ${optionBadge}`}>
                  {letters[idx]}
                </span>
                <span className={`font-display font-extrabold leading-snug flex-1 min-w-0 break-words ${isTwoColOptions(currentQ.options.length) ? 'text-sm' : 'text-base pt-0.5'}`}>
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback Area after checking */}
        {isSubmitted && (
          <div className={`p-5 rounded-2xl border-2 animate-pop-in space-y-2 ${
            selectedOption === currentQ.correctIndex 
              ? 'bg-[#34A853]/10 border-[#34A853]' 
              : 'bg-[#FBBC05]/15 border-[#FBBC05]'
          }`}>
            <div className="flex items-center gap-2 font-display font-black text-base sm:text-lg">
              {selectedOption === currentQ.correctIndex ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#34A853]" />
                  <span className="text-[#34A853]">NICE ONE! 🔥 {currentQ.chikuRemark}</span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-5 h-5 text-[#B45309]" />
                  <span className="text-[#B45309]">SO CLOSE! Here's the key takeaway 👀</span>
                </>
              )}
            </div>

            <p className="text-sm sm:text-base text-[#172033] font-display font-bold leading-relaxed">
              {currentQ.explanation}
            </p>
          </div>
        )}

      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="pt-4 border-t border-[#172033]/10 flex items-center justify-between gap-4 bg-[#FFFDF5]">
        <div className="text-xs sm:text-sm text-[#172033]/75 font-display font-bold hidden sm:block">
          {selectedOption === null 
            ? 'Select an answer to continue' 
            : !isSubmitted 
            ? 'Click Check to see if you nailed it!' 
            : 'Review explanation above and proceed'}
        </div>

        {!isSubmitted ? (
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={handleCheckAnswer}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-display font-black text-base flex items-center justify-center gap-2 cursor-pointer ${
              selectedOption !== null 
                ? 'btn-game-blue' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed border-2 border-slate-300'
            }`}
          >
            <span>CHECK ANSWER</span>
            <Sparkles className="w-4 h-4 text-[#FBBC05]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNextQuestion}
            className="w-full sm:w-auto btn-game-yellow px-8 py-3.5 rounded-xl font-display font-black text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{currentIndex + 1 === questions.length ? 'ENTER CHIKOO APP 🚀' : 'CONTINUE →'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

    </div>
  );
};

export default AITestView;
