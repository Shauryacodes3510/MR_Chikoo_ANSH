import { motion } from 'framer-motion';
import { DAILY_NEW_LESSON_LIMIT } from '../lib/dailyLessonLimit';

interface Props { onClose: () => void; onPractice: () => void }

/** Shown when a student opens a new lesson after finishing today's limit. */
export default function DailyLessonLimitModal({ onClose, onPractice }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[650] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-lesson-limit-title"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="relative max-w-md w-full bg-slate-900 border-2 border-indigo-500/40 rounded-3xl p-6 text-center text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img src="/heading_aibo.webp" alt="" className="h-24 mx-auto mb-4 object-contain" />
        <h3 id="daily-lesson-limit-title" className="text-2xl font-black text-indigo-200 mb-2">
          {DAILY_NEW_LESSON_LIMIT} lessons done today!
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed mb-6 font-medium">
          Great work! New lessons open again at midnight. Until then, you can replay old lessons or play in the Practice Arena.
        </p>
        <div className="space-y-3">
          <button
            type="button"
            onClick={onPractice}
            className="w-full py-3.5 px-4 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-base active:scale-98 transition-all cursor-pointer"
          >
            Go to Practice Arena
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-bold text-sm border border-slate-700 active:scale-98 transition-all cursor-pointer"
          >
            Okay
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
