import React from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface HeroProps {
  onStartTest: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartTest }) => {
  const heroBgImage = 'https://i.postimg.cc/TYnGnq34/52e7c09e-d822-4913-a8ab-4060aa976dbb.webp';

  return (
    <section
      id="hero"
      className="relative min-h-[85vh] flex items-center justify-start pt-14 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-cover bg-center bg-no-repeat select-none"
      style={{
        backgroundImage: `url("${heroBgImage}")`,
      }}
    >
      {/* Soft gradient overlay for strong text readability while showcasing the artwork */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF5]/90 via-[#FFFDF5]/75 to-transparent md:to-transparent pointer-events-none" />

      {/* Hero Content Container - Left Aligned */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl text-left space-y-7 sm:space-y-8">
          
          {/* 1. Main Headline */}
          <h1 className="font-heading font-black text-5xl sm:text-7xl md:text-8xl lg:text-[88px] leading-[1.02] text-[#172033] tracking-tight text-left">
            HOW AI-SMART <br />
            ARE YOU? <span className="inline-block animate-wiggle">👀</span>
          </h1>

          {/* 2. Subheadline */}
          <p className="text-lg sm:text-2xl text-[#172033]/90 font-bold max-w-2xl leading-relaxed text-left">
            Take the free AI test, score <span className="text-[#2563EB] font-black underline decoration-[#FBBC05] decoration-4 underline-offset-4">80%+</span>, and get your Chikoo AI Certificate. Easy.
          </p>

          {/* 3. New Instructional Text */}
          <p className="text-md sm:text-lg text-[#172033]/70 font-semibold italic text-left">
            "Here are 12 things you should know before taking our assessment."
          </p>

          {/* 4. Single Primary CTA */}
          <div className="pt-2 flex flex-col items-start justify-start gap-4">
            <button
              onClick={() => {
                playPopSound();
                onStartTest();
              }}
              className="w-full sm:w-auto btn-game-blue px-10 sm:px-12 py-5 rounded-2xl font-heading font-black text-xl sm:text-2xl flex items-center justify-center gap-3 cursor-pointer group shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-6 h-6 text-[#FBBC05] group-hover:rotate-12 transition-transform" />
              <span>TAKE THE FREE TEST 🚀</span>
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
