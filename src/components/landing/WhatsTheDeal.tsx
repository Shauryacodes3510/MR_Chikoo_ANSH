import React from 'react';
import { Target, Trophy, Award, ArrowRight } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface WhatsTheDealProps {
  onStartTest: () => void;
}

export const WhatsTheDeal: React.FC<WhatsTheDealProps> = ({ onStartTest }) => {
  return (
    <section id="deal" className="py-16 md:py-24 bg-white border-y border-[#172033]/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold tracking-widest text-[#2563EB] uppercase">
            THE 3-STEP LOOP
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            OKAY… SO WHAT DO I GET? 👀
          </h2>
          <p className="text-base sm:text-lg text-[#172033]/70 font-medium">
            No endless lectures. No boring essays. Just test your AI instincts and grab your proof.
          </p>
        </div>

        {/* 3 Giant Playful Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Card 1 */}
          <div className="group relative bg-[#FFFDF5] rounded-3xl border-2 border-[#172033] p-7 sm:p-8 flex flex-col justify-between hover:-translate-y-1.5 transition-transform duration-200 shadow-[4px_4px_0px_#172033]">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#4285F4]/15 border-2 border-[#4285F4] flex items-center justify-center text-3xl">
                <Target className="w-8 h-8 text-[#2563EB]" />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-wider">Step 01</span>
                <h3 className="font-heading font-black text-2xl text-[#172033]">
                  TAKE THE TEST 🎯
                </h3>
              </div>
              <p className="text-[#172033]/80 font-medium text-base leading-relaxed">
                15 real AI questions. Bite-sized, multiple choice, and designed for builders.
              </p>
            </div>
            <div className="pt-6 border-t border-[#172033]/10 mt-6 flex items-center justify-between text-xs font-bold text-[#172033]/60">
              <span>Time: ~7 Minutes</span>
              <span>15 Questions</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="group relative bg-[#FFFDF5] rounded-3xl border-2 border-[#172033] p-7 sm:p-8 flex flex-col justify-between hover:-translate-y-1.5 transition-transform duration-200 shadow-[4px_4px_0px_#172033]">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FBBC05]/20 border-2 border-[#FBBC05] flex items-center justify-center text-3xl">
                <Trophy className="w-8 h-8 text-[#B45309]" />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-[#B45309] uppercase tracking-wider">Step 02</span>
                <h3 className="font-heading font-black text-2xl text-[#172033]">
                  SCORE 80%+ 🏆
                </h3>
              </div>
              <p className="text-[#172033]/80 font-medium text-base leading-relaxed">
                Unlock your official certificate. If you don't hit 80%, level up with Chikoo and retry anytime!
              </p>
            </div>
            <div className="pt-6 border-t border-[#172033]/10 mt-6 flex items-center justify-between text-xs font-bold text-[#172033]/60">
              <span>Target: 12 / 15 correct</span>
              <span>Unlimited retries</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="group relative bg-[#FFFDF5] rounded-3xl border-2 border-[#172033] p-7 sm:p-8 flex flex-col justify-between hover:-translate-y-1.5 transition-transform duration-200 shadow-[4px_4px_0px_#172033]">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#34A853]/20 border-2 border-[#34A853] flex items-center justify-center text-3xl">
                <Award className="w-8 h-8 text-[#34A853]" />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-[#34A853] uppercase tracking-wider">Step 03</span>
                <h3 className="font-heading font-black text-2xl text-[#172033]">
                  GET CERTIFIED 🎓
                </h3>
              </div>
              <p className="text-[#172033]/80 font-medium text-base leading-relaxed">
                Download your high-res certificate, get a permanent verification link, and flex it on LinkedIn or WhatsApp.
              </p>
            </div>
            <div className="pt-6 border-t border-[#172033]/10 mt-6 flex items-center justify-between text-xs font-bold text-[#172033]/60">
              <span>Public Verification ID</span>
              <span>100% Free</span>
            </div>
          </div>

        </div>

        {/* Quick CTA banner */}
        <div className="mt-12 text-center">
          <button
            onClick={() => {
              playPopSound();
              onStartTest();
            }}
            className="btn-game-blue px-7 py-3.5 rounded-xl font-heading font-bold text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Ready? Let's Cook 👨‍🍳</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
