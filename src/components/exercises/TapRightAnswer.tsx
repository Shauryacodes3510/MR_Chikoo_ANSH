import { memo } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import OptionBurst from './fx/OptionBurst';
import { OPT_CORRECT_FX, OPT_PRESS, OPT_REVEAL_FX, useDelayedFlag, optionGridClass, isTwoColOptions } from './fx/optionFx';

interface TapRightAnswerProps {
  options: (string | Record<string, any>)[];
  onSelect: (option: string) => void;
  selectedOption: string | null;
  isChecked: boolean;
  isCorrect: boolean;
  correctAnswer?: string;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const BADGE_COLORS = [
  'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-400/30',
];

function TapRightAnswer({
  options,
  onSelect,
  selectedOption,
  isChecked,
  isCorrect,
  correctAnswer
}: TapRightAnswerProps) {
  // After a wrong pick, let the shake play on its own before revealing the right answer.
  const revealReady = useDelayedFlag(isChecked && !isCorrect);
  // 2 / 4 options: strict 2-column grid of equal cells; any other count: one column.
  const compact = isTwoColOptions(options.length);
  const gridClasses = `${optionGridClass(options.length)} max-w-xl mx-auto`;

  return (
    <div className="w-full select-none">
      <div className={gridClasses}>
        {options.map((optItem, index) => {
          const itemObj = optItem as any;
          const option = typeof optItem === 'string' 
            ? optItem 
            : (itemObj && typeof itemObj === 'object' ? (itemObj.text || itemObj.label || itemObj.value || itemObj.option || String(optItem)) : String(optItem || ''));
          const isSelected = selectedOption === option || selectedOption === optItem;
          const isActuallyCorrect = correctAnswer 
            ? String(option).toLowerCase().trim() === String(correctAnswer).toLowerCase().trim() 
            : false;
          
          let cardStyle = "bg-white dark:bg-[#252a38] border-2 border-slate-200 dark:border-slate-600/70 text-slate-800 dark:text-slate-100 shadow-[0_5px_0_#cbd5e1] dark:shadow-[0_5px_0_#0d1018] hover:border-amber-400 dark:hover:border-amber-400 hover:shadow-[0_6px_0_#fde68a] dark:hover:shadow-[0_6px_0_#b45309]";
          let badgeStyle = BADGE_COLORS[index % BADGE_COLORS.length];

          if (isSelected) {
            if (isChecked) {
              if (isCorrect) {
                cardStyle = `bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/80 dark:to-teal-950/80 border-2.5 border-emerald-400 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 shadow-[0_6px_0_#a7f3d0] dark:shadow-[0_6px_0_#064e3b] ring-4 ring-emerald-100 dark:ring-emerald-900/40 scale-[1.01] ${OPT_CORRECT_FX}`;
                badgeStyle = 'bg-emerald-500 border-emerald-400 text-white';
              } else {
                cardStyle = 'bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/80 dark:to-orange-950/80 border-2.5 border-rose-400 dark:border-rose-500 text-rose-950 dark:text-rose-100 shadow-[0_6px_0_#fecdd3] dark:shadow-[0_6px_0_#881337] ring-4 ring-rose-100 dark:ring-rose-900/40 animate-shake';
                badgeStyle = 'bg-rose-500 border-rose-400 text-white';
              }
            } else {
              cardStyle = 'bg-gradient-to-br from-amber-50 to-orange-50/40 dark:from-amber-950/60 dark:to-orange-950/40 border-2.5 border-amber-500 dark:border-amber-400 text-amber-950 dark:text-amber-100 shadow-[0_6px_0_#fde68a] dark:shadow-[0_6px_0_#78350f] ring-4 ring-amber-100/70 dark:ring-amber-900/40 -translate-y-1 scale-[1.01]';
              badgeStyle = 'bg-amber-500 border-amber-400 text-white shadow-sm';
            }
          } else if (isChecked) {
            if (isActuallyCorrect && (isCorrect || revealReady)) {
              cardStyle = `bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/80 dark:to-teal-950/80 border-2.5 border-emerald-400 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 shadow-[0_6px_0_#a7f3d0] dark:shadow-[0_6px_0_#064e3b] ring-4 ring-emerald-100 dark:ring-emerald-900/40 ${isCorrect ? '' : OPT_REVEAL_FX}`;
              badgeStyle = 'bg-emerald-500 border-emerald-400 text-white';
            } else if (isActuallyCorrect) {
              // Wrong pick: keep the right answer neutral until the shake finishes.
              cardStyle = 'bg-white dark:bg-[#252a38] border-2 border-slate-200 dark:border-slate-600/70 text-slate-800 dark:text-slate-100 shadow-[0_5px_0_#cbd5e1] dark:shadow-[0_5px_0_#0d1018]';
            } else {
              cardStyle = 'bg-slate-50 dark:bg-[#242424]/50 border-2 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 shadow-none opacity-40 cursor-not-allowed scale-95';
              badgeStyle = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500';
            }
          }

          const optionLabel = LETTERS[index % LETTERS.length];
          const cleanOptKey = typeof option === 'string' ? option.replace(/\s+/g, '_').slice(0, 30) : index;

          return (
            <motion.button
              key={`mcq-opt-${index}-${cleanOptKey}`}
              whileHover={!isChecked ? { scale: 1.025, y: -3 } : {}}
              whileTap={!isChecked ? { scale: 0.98 } : {}}
              onClick={() => onSelect(option)}
              disabled={isChecked}
              className={`w-full h-full rounded-[24px] border-2 text-left font-display font-black transition-all duration-150 relative overflow-hidden cursor-pointer will-change-transform ${compact ? 'p-3.5 min-h-[104px] flex flex-col items-start justify-start gap-2' : 'p-5 min-h-[82px] flex items-center justify-between gap-4'} ${OPT_PRESS} ${cardStyle}`}
            >
              <div className={compact ? 'flex flex-col items-start gap-2 min-w-0 w-full' : 'flex items-center gap-4 min-w-0'}>
                {/* Colorful Letter Badge */}
                <div className={`${compact ? 'w-9 h-9 rounded-xl text-base' : 'w-12 h-12 rounded-2xl text-lg'} flex items-center justify-center shrink-0 font-extrabold border-2 transition-all shadow-xs ${badgeStyle}`}>
                  {optionLabel}
                </div>
                <span className={`leading-snug font-extrabold tracking-wide text-slate-800 dark:text-white break-words min-w-0 ${compact ? 'text-sm pr-6' : 'text-base'}`}>{option}</span>
              </div>

              {isChecked && isSelected && isCorrect && <OptionBurst />}

              {isChecked && (isSelected || (isActuallyCorrect && (isCorrect || revealReady))) && (
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className={`${compact ? 'absolute top-2.5 right-2.5 w-7 h-7' : 'w-10 h-10'} rounded-full flex items-center justify-center shrink-0 shadow-md ${
                    isActuallyCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                  }`}
                >
                  {isActuallyCorrect ? (
                    <Check className={compact ? 'w-4 h-4' : 'w-6 h-6'} strokeWidth={3.5} />
                  ) : (
                    <X className={compact ? 'w-4 h-4' : 'w-6 h-6'} strokeWidth={3.5} />
                  )}
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default memo(TapRightAnswer);
