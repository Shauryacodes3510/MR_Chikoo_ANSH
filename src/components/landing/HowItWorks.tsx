import React from 'react';
import { ArrowRight, CheckCircle, RefreshCw, Sparkles } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface HowItWorksProps {
  onStartTest: () => void;
  onOpenLearningBridge: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartTest, onOpenLearningBridge }) => {
  const steps = [
    {
      num: '01',
      title: 'TAKE THE TEST',
      subtitle: 'Answer 15 questions.',
      desc: 'Quick, practical multiple-choice challenges on prompt logic, models, and data.',
      badgeBg: 'bg-[#4285F4]',
      color: '#4285F4',
      emoji: '🎯'
    },
    {
      num: '02',
      title: 'GET YOUR SCORE',
      subtitle: 'Instantly see how you did.',
      desc: 'Instant breakdown with deep explanations and category scorecards.',
      badgeBg: 'bg-[#FBBC05]',
      color: '#FBBC05',
      emoji: '⚡'
    },
    {
      num: '03',
      title: 'HIT 80%+',
      subtitle: 'Boom. Certificate unlocked. 🎉',
      desc: 'Download your official verified certificate with a shareable QR code.',
      badgeBg: 'bg-[#34A853]',
      color: '#34A853',
      emoji: '🎓'
    },
    {
      num: '04',
      title: "DIDN'T HIT 80?",
      subtitle: 'No stress. Learn & retry! 🚀',
      desc: 'Hop into Chikoo’s 1-hour interactive snackable prep hub and take it again.',
      badgeBg: 'bg-[#EA4335]',
      color: '#EA4335',
      emoji: '🔄'
    }
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-white border-y border-[#172033]/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold tracking-widest text-[#34A853] uppercase">
            GAME PROGRESSION
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            IT'S PRETTY SIMPLE 👇
          </h2>
          <p className="text-base sm:text-lg text-[#172033]/70 font-medium">
            A zero-friction, optimistic challenge designed for curious students.
          </p>
        </div>

        {/* Quest line steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          
          {steps.map((step, idx) => (
            <div
              key={step.num}
              className="relative bg-[#FFFDF5] rounded-3xl border-2 border-[#172033] p-6 shadow-[3px_3px_0px_#172033] flex flex-col justify-between"
            >
              <div>
                {/* Step indicator */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`w-9 h-9 rounded-xl ${step.badgeBg} text-white font-heading font-black text-sm flex items-center justify-center shadow-xs`}>
                    {step.num}
                  </span>
                  <span className="text-2xl">{step.emoji}</span>
                </div>

                <h3 className="font-heading font-black text-xl text-[#172033] mb-1">
                  {step.title}
                </h3>
                <h4 className="font-bold text-sm text-[#2563EB] mb-2">
                  "{step.subtitle}"
                </h4>
                <p className="text-xs text-[#172033]/70 font-medium leading-relaxed">
                  {step.desc}
                </p>
              </div>

              {idx === 3 ? (
                <button
                  onClick={() => {
                    playPopSound();
                    onOpenLearningBridge();
                  }}
                  className="mt-5 pt-3 border-t border-[#172033]/10 text-xs font-bold text-[#EA4335] hover:text-[#C5221F] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Preview 1-hr Prep Hub →</span>
                </button>
              ) : (
                <div className="mt-5 pt-3 border-t border-[#172033]/10 flex items-center gap-1.5 text-xs font-bold text-[#34A853]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>100% Guaranteed Path</span>
                </div>
              )}
            </div>
          ))}

        </div>

        {/* Big Game Loop Box */}
        <div className="mt-12 bg-gradient-to-r from-[#2563EB]/10 via-[#FBBC05]/10 to-[#34A853]/10 rounded-3xl border-2 border-[#172033] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-heading font-black text-xl sm:text-2xl text-[#172033] flex items-center justify-center sm:justify-start gap-2">
              <span>Ready to test your big brain energy?</span>
              <Sparkles className="w-5 h-5 text-[#FBBC05]" />
            </div>
            <p className="text-sm text-[#172033]/70 font-medium">
              Takes less than 10 minutes. Get your score & certificate immediately.
            </p>
          </div>

          <button
            onClick={() => {
              playPopSound();
              onStartTest();
            }}
            className="btn-game-blue px-7 py-3.5 rounded-xl font-heading font-black text-base whitespace-nowrap cursor-pointer"
          >
            LET'S GO 🚀
          </button>
        </div>

      </div>
    </section>
  );
};
