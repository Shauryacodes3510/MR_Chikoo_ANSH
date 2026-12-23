import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, LogOut, SkipForward } from 'lucide-react';
import { soundManager } from '../lib/sounds';

interface QuitLessonConfirmationModalProps {
  isOpen: boolean;
  currentQuestionIndex: number;
  totalQuestions: number;
  onResume: () => void;
  onQuit: () => void;
  /** App admins only: finish the lesson right away. */
  onSkipLesson?: () => void;
}

export const QuitLessonConfirmationModal: React.FC<QuitLessonConfirmationModalProps> = ({
  isOpen,
  currentQuestionIndex,
  totalQuestions,
  onResume,
  onQuit,
  onSkipLesson
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            soundManager.play('click');
            onResume();
          }}
          className="absolute inset-0 bg-slate-950/75 backdrop-blur-md"
        />

        {/* Modal: sad Chikoo peeks over the top edge of the card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className="relative w-full max-w-sm pt-[166px]"
        >
          {/* Warm glow behind Chikoo */}
          <div className="pointer-events-none absolute left-1/2 top-[56px] h-[180px] w-[290px] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-[#ffe2b3] to-[#f7c98a] shadow-[0_0_40px_rgba(251,191,36,0.35)]" />

          {/* Sad Chikoo, paws resting on the card's top edge */}
          <motion.img
            src="/mascot/chikoo_sad_peek.webp"
            alt="Sad Chikoo"
            draggable={false}
            className="pointer-events-none absolute left-1/2 top-0 z-20 w-[160px] drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: [0, 2, 0], opacity: 1 }}
            transition={{ opacity: { duration: 0.25, delay: 0.1 }, y: { repeat: Infinity, duration: 2.6, ease: 'easeInOut', delay: 0.35 } }}
            style={{ x: '-50%' }}
          />

          {/* Card */}
          <div className="relative z-10 rounded-[28px] border-2 border-[#f3cf97] bg-[#fdf9f1] px-6 pt-12 pb-6 text-left shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <h3 className="text-center font-display text-[26px] font-black leading-tight tracking-tight text-slate-900">
              Quit this lesson?
            </h3>

            {/* Progress */}
            <p className="mt-5 font-display text-sm font-black text-slate-800">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </p>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#f3e6cf]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400"
                style={{ width: `${Math.max(6, Math.min(100, ((currentQuestionIndex + 1) / Math.max(1, totalQuestions)) * 100))}%` }}
              />
            </div>

            <p className="mt-4 text-[15px] font-medium leading-snug text-slate-600">
              If you quit, you&rsquo;ll restart this lesson from the beginning.
            </p>

            <div className="mt-6 space-y-3">
              {/* Primary: Keep learning */}
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  onResume();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 py-4 font-display text-lg font-black text-slate-900 shadow-[0_5px_0_#d97706] transition-transform active:translate-y-[3px] active:shadow-[0_2px_0_#d97706]"
              >
                <Play size={18} className="fill-slate-900" />
                <span>Keep learning</span>
              </button>

              {/* Secondary: Quit lesson */}
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  onQuit();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white py-3.5 font-display text-base font-black text-slate-700 transition-colors hover:border-rose-300 hover:text-rose-600 active:scale-[0.98]"
              >
                <LogOut size={17} />
                <span>Quit lesson</span>
              </button>

              {onSkipLesson && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.play('click');
                    onSkipLesson();
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-violet-100 py-3 font-display text-base font-black text-violet-700 transition-colors hover:bg-violet-200 active:scale-[0.98]"
                >
                  <SkipForward size={17} />
                  <span>Skip whole lesson (admin)</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
