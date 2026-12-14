import { motion } from 'framer-motion';
import OptionBurst from './fx/OptionBurst';
import CorrectRevealBadge from './fx/CorrectRevealBadge';
import { OPT_CORRECT_FX, OPT_REVEAL_FX, useDelayedFlag, optionGridClass, isTwoColOptions } from './fx/optionFx';
import { isInBubble } from './questionDedupe';

interface Option {
  id: string;
  text: string;
  consequence: string;
  is_best: boolean;
  explanation: string;
}

interface ScenarioQuestProps {
  scenario: string;
  studentRole: string;
  decisionPrompt: string;
  options: Option[];
  onSelect: (option: Option) => void;
  selectedOption: Option | null;
  isChecked: boolean;
  /** Text in Chikoo's question bubble; the decision prompt is hidden when it repeats it. */
  bubbleQuestion?: string;
}

export default function ScenarioQuest({
  scenario,
  studentRole,
  decisionPrompt,
  options,
  onSelect,
  selectedOption,
  isChecked,
  bubbleQuestion
}: ScenarioQuestProps) {
  const pickedBest = isChecked && !!selectedOption?.is_best;
  // After a wrong pick, let the shake land before revealing the best choice.
  const revealReady = useDelayedFlag(isChecked && !!selectedOption && !selectedOption.is_best);
  const showDecisionPrompt = !!decisionPrompt && !isInBubble(decisionPrompt, bubbleQuestion);
  const compact = isTwoColOptions(options.length);

  return (
    <div className="space-y-8">
      <div className="bg-white border-2 border-gray-100 rounded-3xl p-6 shadow-sm">
        <div className="inline-block px-3 py-1 bg-aibo-blue-100 text-aibo-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
          Role: {studentRole}
        </div>
        <p className={`font-display font-bold text-gray-700 leading-relaxed ${showDecisionPrompt ? 'mb-4' : ''}`}>
          {scenario}
        </p>
        {showDecisionPrompt && (
          <>
            <div className="h-0.5 bg-gray-50 w-full mb-4" />
            <p className="font-display font-black text-aibo-blue-500 italic">
              {decisionPrompt}
            </p>
          </>
        )}
      </div>

      <div className={optionGridClass(options.length)}>
        {options.map((option, idx) => {
          const isThisSelected = selectedOption?.id === option.id;
          const showBest = isChecked && option.is_best && (isThisSelected || revealReady);

          return (
            <motion.button
              key={`sq-opt-${option.id || 'no-id'}-${idx}`}
              disabled={isChecked}
              onClick={() => onSelect(option)}
              whileTap={!isChecked ? { scale: 0.98 } : {}}
              animate={
                isChecked 
                  ? isThisSelected && !option.is_best 
                    ? { x: [-4, 4, -4, 4, 0] } 
                    : {}
                  : {}
              }
              transition={{ duration: 0.4, x: { type: "tween", duration: 0.4 } }}
              className={`card-3d relative overflow-hidden text-left w-full h-full ${compact ? 'p-4' : 'p-6'} transition-opacity duration-300 ${
                isThisSelected ? 'card-3d-selected' : ''
              } ${isChecked ? (showBest ? `border-duo-green bg-green-50 shadow-[0_4px_0_#58A700] ${isThisSelected ? OPT_CORRECT_FX : OPT_REVEAL_FX}` : option.is_best ? '' : isThisSelected ? 'border-aibo-red-500 bg-red-50 shadow-[0_4px_0_#8C1A1A] opacity-50' : 'opacity-30') : ''}`}
            >
              <p className={`font-display font-bold break-words ${compact ? 'text-sm leading-snug' : 'text-lg'}`}>{option.text}</p>
              {pickedBest && isThisSelected && <OptionBurst />}
              {showBest && !isThisSelected && <CorrectRevealBadge />}
              {isChecked && isThisSelected && (
                <motion.p 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-4 text-sm font-medium text-gray-600 border-t border-gray-100 pt-4"
                >
                  <span className="font-black uppercase text-[10px] tracking-widest block mb-1">Consequence:</span>
                  {option.consequence}
                </motion.p>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
