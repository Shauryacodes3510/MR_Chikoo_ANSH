import { motion } from 'framer-motion';
import { optionGridClass } from './fx/optionFx';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

interface EmojiConceptsProps {
  emojiClue: string;
  options: string[];
  onSelect: (option: string) => void;
  selectedOption: string | null;
  isChecked: boolean;
  isCorrect: boolean;
  correctAnswer: string;
}

export default function EmojiConcepts({
  emojiClue,
  options,
  onSelect,
  selectedOption,
  isChecked,
  isCorrect,
  correctAnswer
}: EmojiConceptsProps) {
  return (
    <div className="flex flex-col space-y-6 w-full">
      {/* Hero Emoji Grid Card */}
      <div className="bg-gradient-to-r from-pink-100 via-purple-100 to-indigo-100 p-6 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center space-y-2 text-center select-none">
        <span className="text-5xl font-black tracking-widest block py-2 animate-bounce">
          {emojiClue}
        </span>
      </div>

      {/* Answer options */}
      <div className={optionGridClass(options.length)}>
        {options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isActuallyCorrect = option === correctAnswer;

          let blockClass = 'border-[#e2e8f0] hover:border-slate-300 text-slate-700 bg-white hover:bg-slate-50/50 shadow-[0_5px_0_#cbd5e1]';
          if (isSelected) {
            blockClass = isChecked 
              ? isCorrect 
                ? 'bg-[#e8fbf0] border-emerald-500 text-emerald-800 shadow-[0_5px_0_#10b981]'
                : 'bg-rose-50 border-rose-500 text-rose-850 shadow-[0_5px_0_#f43f5e]'
              : 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-[0_5px_0_#6366f1]';
          } else if (isChecked && isActuallyCorrect) {
            blockClass = 'bg-[#e8fbf0] border-emerald-500 text-emerald-800 shadow-[0_5px_0_#10b981] opacity-90';
          } else if (isChecked) {
            blockClass = 'opacity-40 bg-slate-50 border-slate-200 text-slate-350 shadow-none';
          }

          const optionLabel = LETTERS[idx % LETTERS.length];

          return (
            <motion.button
              key={`emoji-opt-${idx}-${option}`}
              disabled={isChecked}
              onClick={() => onSelect(option)}
              whileHover={!isChecked ? { y: -2, scale: 1.01 } : {}}
              whileTap={!isChecked ? { y: 2, scale: 0.98 } : {}}
              className={`w-full h-full p-3.5 rounded-2xl border-3 font-display font-black text-sm text-left transition-all cursor-pointer flex items-center gap-2.5 relative min-w-0 ${blockClass}`}
            >
              {/* Playful Circle Letter Badge */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-black border-2 bg-slate-50 border-slate-100 ${
                isSelected ? 'bg-[#eef2ff] border-indigo-200 text-indigo-700' : 'text-slate-500'
              }`}>
                {optionLabel}
              </div>
              <span className="leading-snug break-words min-w-0">{option}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
