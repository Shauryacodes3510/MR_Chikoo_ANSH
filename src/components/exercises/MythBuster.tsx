import { motion } from 'framer-motion';
import { HelpCircle, Sparkles, Check, CheckCircle2, ShieldAlert } from 'lucide-react';
import OptionBurst from './fx/OptionBurst';
import CorrectRevealBadge from './fx/CorrectRevealBadge';
import { OPT_CORRECT_FX, OPT_PRESS, OPT_REVEAL_FX, useDelayedFlag } from './fx/optionFx';

interface MythBusterProps {
  mythBuster: {
    statement: string;
    isFact: boolean;
    explanation: string;
    mythTitle?: string;
    factTitle?: string;
  };
  onSelect: (option: string) => void;
  selectedOption: string | null;
  isChecked: boolean;
  isCorrect: boolean;
}

export default function MythBuster({
  mythBuster,
  onSelect,
  selectedOption,
  isChecked,
  isCorrect
}: MythBusterProps) {
  const { statement, isFact, explanation, mythTitle, factTitle } = mythBuster;
  // After a wrong pick, let the shake land before revealing the right card.
  const revealReady = useDelayedFlag(isChecked && !isCorrect);

  return (
    <div className="flex flex-col space-y-6 w-full py-2">
      <div className="text-center">
        <p className="text-xs font-black uppercase text-pink-500 tracking-widest flex items-center justify-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-pink-500 animate-pulse" />
          <span>MYTH BUSTER LAB: Is this a Myth or a Fact?</span>
        </p>
      </div>

      {/* Hero statement box */}
      <div className="bg-gradient-to-br from-indigo-50/50 via-purple-50/50 to-pink-50/50 p-6 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center space-y-3 text-center min-h-[140px]">
        <span className="text-5xl text-center block animate-bounce">🔮</span>
        <p className="text-base font-black font-display text-slate-800 leading-snug">
          "{statement}"
        </p>
      </div>

      {/* Two interactive Choice Cards: Myth or Fact */}
      <div className="grid grid-cols-2 gap-4 w-full">
        {/* Fact Card */}
        <motion.button
          disabled={isChecked}
          onClick={() => onSelect('fact')}
          whileHover={!isChecked ? { y: -2, scale: 1.01 } : {}}
          whileTap={!isChecked ? { scale: 0.98 } : {}}
          className={`p-5 rounded-2xl border-3 text-center flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer h-28 relative ${OPT_PRESS} ${
            selectedOption === 'fact'
              ? isChecked
                ? isCorrect
                  ? `bg-green-50 border-emerald-500 text-emerald-805 shadow-[0_5px_0_#10b981] ${OPT_CORRECT_FX}`
                  : 'bg-rose-50 border-rose-500 text-rose-800 shadow-[0_5px_0_#f43f5e] animate-shake'
                : 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-[0_5px_0_#6366f1]'
              : isChecked && isFact
                ? revealReady
                  ? `bg-green-10 border-emerald-500 text-emerald-800 shadow-[0_5px_0_#10b981] opacity-90 ${OPT_REVEAL_FX}`
                  : 'bg-white border-slate-250 text-slate-700 shadow-[0_5px_0_#cbd5e1]'
                : isChecked
                  ? 'opacity-40 bg-slate-50 border-slate-200 text-slate-350 shadow-none'
                  : 'bg-white border-slate-250 text-slate-700 hover:border-slate-350 shadow-[0_5px_0_#cbd5e1]'
          }`}
        >
          <span className="text-2xl">🟢</span>
          <span className="font-display font-black text-sm uppercase tracking-wider">
            {factTitle || 'Fact'}
          </span>
          
          {isChecked && isCorrect && selectedOption === 'fact' && <OptionBurst count={7} distance={44} />}
          {revealReady && isFact && selectedOption !== 'fact' && <CorrectRevealBadge />}

          {selectedOption === 'fact' && !isChecked && (
            <div className="absolute top-2 right-2 flex items-center justify-center bg-aibo-blue-500 text-white rounded-full p-0.5 shadow-sm">
              <Check className="w-3 h-3" strokeWidth={3} />
            </div>
          )}
        </motion.button>

        {/* Myth Card */}
        <motion.button
          disabled={isChecked}
          onClick={() => onSelect('myth')}
          whileHover={!isChecked ? { y: -2, scale: 1.01 } : {}}
          whileTap={!isChecked ? { scale: 0.98 } : {}}
          className={`p-5 rounded-2xl border-3 text-center flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer h-28 relative ${OPT_PRESS} ${
            selectedOption === 'myth'
              ? isChecked
                ? isCorrect
                  ? `bg-green-50 border-emerald-500 text-emerald-805 shadow-[0_5px_0_#10b981] ${OPT_CORRECT_FX}`
                  : 'bg-rose-50 border-rose-500 text-rose-800 shadow-[0_5px_0_#f43f5e] animate-shake'
                : 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-[0_5px_0_#6366f1]'
              : isChecked && !isFact
                ? revealReady
                  ? `bg-green-10 border-emerald-500 text-emerald-800 shadow-[0_5px_0_#10b981] opacity-90 ${OPT_REVEAL_FX}`
                  : 'bg-white border-slate-250 text-slate-700 shadow-[0_5px_0_#cbd5e1]'
                : isChecked
                  ? 'opacity-40 bg-slate-50 border-slate-200 text-slate-350 shadow-none'
                  : 'bg-white border-slate-250 text-slate-700 hover:border-slate-350 shadow-[0_5px_0_#cbd5e1]'
          }`}
        >
          <span className="text-2xl">🔴</span>
          <span className="font-display font-black text-sm uppercase tracking-wider">
            {mythTitle || 'Myth'}
          </span>
          
          {isChecked && isCorrect && selectedOption === 'myth' && <OptionBurst count={7} distance={44} />}
          {revealReady && !isFact && selectedOption !== 'myth' && <CorrectRevealBadge />}

          {selectedOption === 'myth' && !isChecked && (
            <div className="absolute top-2 right-2 flex items-center justify-center bg-aibo-blue-500 text-white rounded-full p-0.5 shadow-sm">
              <Check className="w-3 h-3" strokeWidth={3} />
            </div>
          )}
        </motion.button>
      </div>

      {isChecked && (
        <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex gap-3 items-start">
          <div className="text-xl shrink-0">
            {isFact ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <ShieldAlert className="w-5 h-5 text-indigo-500" />}
          </div>
          <div className="space-y-0.5 text-left">
            <span className="text-[9px] font-black uppercase text-indigo-700 tracking-wider">
              FACT DEBUNKING REPORT:
            </span>
            <p className="text-sm font-bold leading-relaxed text-slate-600">
              {explanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
