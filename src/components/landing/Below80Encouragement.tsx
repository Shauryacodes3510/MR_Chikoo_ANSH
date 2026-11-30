import React from 'react';
import { ArrowRight, RefreshCw, Sparkles, Heart, Zap } from 'lucide-react';
import { ChikooMascot } from '../ChikooMascot';
import { playPopSound } from '../../utils/soundFx';

interface Below80EncouragementProps {
  onOpenLearningBridge: () => void;
  onStartTest: () => void;
}

export const Below80Encouragement: React.FC<Below80EncouragementProps> = ({
  onOpenLearningBridge,
  onStartTest,
}) => {
  return (
    <section className="py-16 md:py-24 bg-[#FFFDF5] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-gradient-to-br from-[#FFFDF5] via-[#FBBC05]/10 to-[#4285F4]/10 rounded-3xl border-3 border-[#172033] p-8 sm:p-12 shadow-[8px_8px_0px_#172033]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Mascot on Left */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center">
              <ChikooMascot pose="encouraging" size="xl" animate={true} />
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBBC05]/30 text-xs font-bold text-[#172033]">
                <Heart className="w-3.5 h-3.5 text-[#EA4335] fill-current" />
                <span>Zero stress. You've got this!</span>
              </div>
            </div>

            {/* Content on Right */}
            <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA4335]/15 border border-[#EA4335]/30 text-xs font-black text-[#EA4335]">
                <span>THE CHIKOO GROWTH PROMISE</span>
              </div>

              <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033] tracking-tight">
                ALMOST THERE? NO STRESS. 👀
              </h2>

              <p className="text-base sm:text-lg text-[#172033]/80 font-medium leading-relaxed max-w-2xl">
                Scored 67% or 73% on your first attempt? That’s not a failure—you're just <strong>2 or 3 questions away</strong> from your certificate!
              </p>

              {/* Emotional highlight quote */}
              <div className="bg-white/90 backdrop-blur-xs p-4 sm:p-5 rounded-2xl border border-[#172033]/15 space-y-1">
                <div className="font-heading font-extrabold text-base text-[#2563EB]">
                  "You didn't fail. You just haven't unlocked it yet." ✨
                </div>
                <p className="text-xs text-[#172033]/70 font-medium">
                  Spend 45–60 minutes in the interactive Chikoo Fast-Track Prep Hub, master the tricky concepts (like embeddings and hallucinations), and retake the test for free anytime.
                </p>
              </div>

              {/* Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <button
                  onClick={() => {
                    playPopSound();
                    onOpenLearningBridge();
                  }}
                  className="w-full sm:w-auto btn-game-yellow px-7 py-3.5 rounded-xl font-heading font-black text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current text-[#172033]" />
                  <span>LEVEL UP WITH CHIKOO 🚀</span>
                </button>

                <button
                  onClick={() => {
                    playPopSound();
                    onStartTest();
                  }}
                  className="w-full sm:w-auto btn-game-white px-6 py-3.5 rounded-xl font-heading font-bold text-sm text-[#172033]/80 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-[#2563EB]" />
                  <span>Take Test Now</span>
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
