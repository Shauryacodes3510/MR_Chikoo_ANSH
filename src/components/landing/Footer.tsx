import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface FooterProps {
  onStartTest: () => void;
  onOpenVerify: () => void;
  onNavigateSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onStartTest,
  onOpenVerify,
  onNavigateSection,
}) => {
  return (
    <footer className="bg-[#172033] text-white py-12 border-t-4 border-[#2563EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center text-white font-black text-lg">
                <span className="text-[#FBBC05]">C</span>
              </div>
              <span className="font-heading font-black text-xl tracking-tight text-white">
                CHIKOO AI
              </span>
            </div>
            <p className="text-sm text-white/70 font-medium max-w-sm">
              Made for the next generation of AI builders. 💙
            </p>
          </div>

          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-white/80">
            <button
              onClick={() => {
                playPopSound();
                onNavigateSection('hero');
              }}
              className="hover:text-[#FBBC05] transition-colors cursor-pointer"
            >
              Take Test
            </button>
            <button
              onClick={() => {
                playPopSound();
                onNavigateSection('topics');
              }}
              className="hover:text-[#FBBC05] transition-colors cursor-pointer"
            >
              Topics
            </button>
            <button
              onClick={() => {
                playPopSound();
                onNavigateSection('certificate');
              }}
              className="hover:text-[#FBBC05] transition-colors cursor-pointer"
            >
              Certificate
            </button>
            <button
              onClick={() => {
                playPopSound();
                onOpenVerify();
              }}
              className="hover:text-[#34A853] transition-colors cursor-pointer flex items-center gap-1"
            >
              <ShieldCheck className="w-4 h-4 text-[#34A853]" />
              Verify ID
            </button>
            <button
              onClick={() => {
                playPopSound();
                onNavigateSection('faq');
              }}
              className="hover:text-[#FBBC05] transition-colors cursor-pointer"
            >
              FAQ
            </button>
          </div>

          {/* Copyright */}
          <div className="text-xs text-white/50 text-center md:text-right space-y-1">
            <div>© 2026 Chikoo AI Learning Labs.</div>
            <div className="flex items-center justify-center md:justify-end gap-1 text-[11px] text-white/40">
              <span>Crafted for curious minds</span>
              <Heart className="w-3 h-3 text-[#EA4335] fill-current" />
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
};
