import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { soundManager } from '../../lib/sounds';
import { optionGridClass } from './fx/optionFx';

interface Step {
  id: string;
  text: string;
  question: string;
  options: string[];
  correct_option: number;
  explanation: string;
}

interface StepDebuggerProps {
  processName: string;
  steps: Step[];
  onSelect: (completed: boolean) => void;
  isChecked: boolean;
}

export default function StepDebugger({
  processName,
  steps,
  onSelect,
  isChecked
}: StepDebuggerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hasMistakes, setHasMistakes] = useState(false);

  const handleOptionSelect = (index: number) => {
    if (showFeedback || isChecked) return;
    setSelectedOption(index);
    const correct = index === steps[currentStepIndex].correct_option;
    setIsCorrect(correct);
    if (!correct) setHasMistakes(true);
    setShowFeedback(true);
    
    if (correct) {
      soundManager.play('correct');
    } else {
      soundManager.play('incorrect');
    }

    // Call onSelect with current success state if it's the last step
    // But we wait for the user to explicitly click "Finish" to feel better
  };

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
      setIsCorrect(false);
      soundManager.play('click');
    }
  };

  const finishDebugging = () => {
    onSelect(true);
    soundManager.play('click');
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
          <Bug size={24} />
        </div>
        <div>
          {/* processName is the challenge question, already in Chikoo's bubble above. */}
          <p className="text-sm font-bold text-gray-500" aria-label={processName}>Step {currentStepIndex + 1} of {steps.length}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex gap-2 mb-8">
        {steps.map((_, i) => (
          <div
            key={`step-progress-${i}`}
            className={`h-2 flex-1 rounded-full transition-all duration-500 ${
              i < currentStepIndex ? 'bg-indigo-500' :
              i === currentStepIndex ? 'bg-indigo-200 overflow-hidden' :
              'bg-gray-100'
            }`}
          >
            {i === currentStepIndex && (
              <motion.div
                className="h-full bg-indigo-500"
                initial={{ width: '0%' }}
                animate={{ width: showFeedback ? '100%' : '0%' }}
              />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 bg-gray-50 border-b-2 border-gray-200">
          <p className="text-lg font-medium text-gray-800">{steps[currentStepIndex].text}</p>
        </div>

        <div className="p-6 space-y-6">
          <h4 className="text-xl font-bold text-gray-900">{steps[currentStepIndex].question}</h4>
          
          <div className={optionGridClass(steps[currentStepIndex].options.length)}>
            {steps[currentStepIndex].options.map((option, i) => (
              <button
                key={`debug-opt-${currentStepIndex}-${i}-${option.slice(0, 10)}`}
                onClick={() => handleOptionSelect(i)}
                disabled={showFeedback || isChecked}
                className={`w-full h-full min-w-0 p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                  selectedOption === i
                    ? isCorrect
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <span className="font-medium break-words min-w-0">{option}</span>
                {selectedOption === i && (
                  isCorrect ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showFeedback && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`p-4 rounded-xl ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
              >
                <p className="text-sm font-medium">{steps[currentStepIndex].explanation}</p>
                <div className="flex gap-3">
                  {currentStepIndex < steps.length - 1 ? (
                    <button
                      onClick={nextStep}
                      className="mt-4 flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-bold shadow-md active:translate-y-0.5"
                    >
                      Next Step <ChevronRight size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={finishDebugging}
                      disabled={isChecked}
                      className={`mt-4 flex items-center gap-2 px-6 py-2 rounded-lg transition-all font-bold shadow-md active:translate-y-0.5 ${
                        isChecked 
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed shadow-none' 
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {isChecked ? 'Debugging Complete' : 'Finish Debugging'}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
