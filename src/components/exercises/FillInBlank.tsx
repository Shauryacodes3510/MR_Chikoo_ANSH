import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import OptionBurst from './fx/OptionBurst';
import { OPT_REVEAL_FX, useDelayedFlag, optionGridClass } from './fx/optionFx';

interface FillInBlankProps {
  sentence?: string;
  options?: (string | Record<string, any>)[];
  correctAnswer?: string;
  onSelect: (option: string) => void;
  selectedOption: string | null;
  isChecked: boolean;
  isCorrect: boolean;
}

export default function FillInBlank({
  sentence = '',
  options = [],
  correctAnswer = '',
  onSelect,
  selectedOption,
  isChecked,
  isCorrect
}: FillInBlankProps) {
  const safeSentence = typeof sentence === 'string' ? sentence : '';
  // After a wrong pick, let the shake land before revealing the right word.
  const revealReady = useDelayedFlag(isChecked && !isCorrect);

  // Split by [BLANK] or any sequence of underscores (e.g. "_______" or "___")
  const parts = useMemo(() => {
    if (!safeSentence) return ['', ''];
    if (safeSentence.includes('[BLANK]')) {
      return safeSentence.split('[BLANK]');
    }
    const regex = /_{3,}/;
    if (regex.test(safeSentence)) {
      return safeSentence.split(regex);
    }
    return [safeSentence, ''];
  }, [safeSentence]);

  const safeOptions = Array.isArray(options) ? options : [];

  return (
    <div className="w-full">
      <div className="space-y-6 w-full max-w-2xl mx-auto">
        {/* The sentence (with its blank) is already in Chikoo's question bubble above, so it is only
            repeated here once answered, with the picked word filled in. */}
        {isChecked && (
        <div className="text-xl sm:text-2xl font-display font-black leading-relaxed text-slate-800 text-center px-6 py-8 sm:px-8 sm:py-10 bg-white rounded-[2.5rem] border-2 border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.03)]">
          <span className="text-slate-800">{parts[0]}</span>
          <span className={`inline-block px-6 py-2 mx-2 rounded-full min-w-[150px] text-center transition-all duration-300 font-black tracking-wide border-2 ${
            isChecked 
              ? isCorrect 
                ? 'text-emerald-750 border-emerald-450 bg-emerald-50 ring-4 ring-emerald-100' 
                : 'text-rose-750 border-rose-450 bg-rose-50 ring-4 ring-rose-100'
              : selectedOption 
                ? 'text-purple-750 border-purple-450 bg-purple-50 ring-4 ring-purple-100' 
                : 'text-slate-400 border-dashed border-slate-350 bg-slate-50'
          }`}>
            {typeof selectedOption === 'string' ? selectedOption : '______'}
          </span>
          <span className="text-slate-800">{parts[1]}</span>
        </div>
        )}

        {/* Word options: 2 / 4 -> equal 2-column grid, otherwise one column */}
        <div className={optionGridClass(safeOptions.length)}>
          {safeOptions.map((optItem, index) => {
            const itemObj = optItem as any;
            const option = typeof optItem === 'string'
              ? optItem
              : (itemObj && typeof itemObj === 'object' ? (itemObj.text || itemObj.label || itemObj.value || itemObj.option || String(optItem)) : String(optItem || ''));

            const isThisSelected = option === selectedOption;
            const isThisCorrect = correctAnswer
              ? String(option || '').toLowerCase().trim() === String(correctAnswer || '').toLowerCase().trim()
              : false;

            let stateClasses = isThisSelected 
              ? 'bg-purple-50 border-2.5 border-purple-500 text-purple-900 shadow-[0_6px_0_#d8b4fe] ring-4 ring-purple-150' 
              : 'bg-white border-2 border-slate-200 text-slate-700 hover:text-slate-950 hover:border-purple-300 hover:bg-slate-50 shadow-[0_6px_0_#f1f5f9] active:translate-y-1 active:shadow-[0_2px_0_#f1f5f9]';

            if (isChecked) {
              if (isThisCorrect && (isCorrect || revealReady)) {
                stateClasses = `bg-emerald-50 border-2.5 border-emerald-400 text-emerald-900 shadow-[0_6px_0_#a7f3d0] ring-4 ring-emerald-100 ${isCorrect ? 'opt-fx-glow' : OPT_REVEAL_FX}`;
              } else if (isThisCorrect) {
                stateClasses = 'bg-white border-2 border-slate-200 text-slate-700 shadow-[0_6px_0_#f1f5f9]';
              } else if (isThisSelected && !isCorrect) {
                stateClasses = 'bg-rose-50 border-2.5 border-rose-400 text-rose-900 shadow-[0_6px_0_#fecdd3] ring-4 ring-rose-100 opacity-85';
              } else {
                stateClasses = 'opacity-25 bg-slate-50 border-2 border-slate-100 text-slate-400 shadow-none scale-95 pointer-events-none';
              }
            }

            return (
              <motion.button
                key={`fib-opt-${index}-${option}`}
                disabled={isChecked}
                onClick={() => onSelect(option)}
                whileHover={!isChecked ? { y: -2, scale: 1.04 } : {}}
                whileTap={!isChecked ? { y: 2, scale: 0.96 } : {}}
                animate={
                  isChecked 
                    ? isThisCorrect && isCorrect
                      ? { scale: [1, 1.05, 1], y: [0, -3, 0] } 
                      : isThisSelected && !isCorrect 
                        ? { x: [-5, 5, -5, 5, 0] } 
                        : {}
                    : {}
                }
                transition={{ duration: 0.4, x: { type: "tween", duration: 0.4 } }}
                className={`relative w-full h-full min-h-[64px] flex items-center justify-center text-center gap-2 px-4 py-3.5 rounded-2xl font-display font-black text-base leading-snug break-words transition-all cursor-pointer border-2 ${stateClasses}`}
              >
                {isChecked && isThisSelected && isThisCorrect && isCorrect && <OptionBurst count={7} distance={48} />}
                <span className="min-w-0 break-words">{option}</span>
                {isChecked && isThisCorrect && !isCorrect && revealReady && (
                  <span aria-label="Correct answer" className="opt-fx-badge-in w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-4 h-4" strokeWidth={3.5} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
