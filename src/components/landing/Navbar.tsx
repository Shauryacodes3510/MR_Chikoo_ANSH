import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface NavbarProps {
  onStartTest: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onStartTest,
  onNavigateSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleNavClick = (id: string) => {
    playPopSound();
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF5]/90 backdrop-blur-md border-b border-[#172033]/10 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <div
          onClick={() => handleNavClick('hero')}
          className="flex items-center gap-1.5 cursor-pointer group select-none"
        >
          <span className="font-heading font-black text-xl sm:text-2xl tracking-tight text-[#172033] group-hover:text-[#2563EB] transition-colors">
            CHIKOO
          </span>
          <span className="text-[10px] font-black tracking-wider px-1.5 py-0.5 rounded-md bg-[#FBBC05]/20 text-[#B45309]">
            AI TEST
          </span>
        </div>

        {/* Zone 2: Exactly 3 navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#172033]/80">
          <button
            onClick={() => handleNavClick('how-it-works')}
            className="hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            onClick={() => handleNavClick('certificate')}
            className="hover:text-[#2563EB] transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>Certificate</span>
            <span className="text-xs">🎓</span>
          </button>
          <button
            onClick={() => handleNavClick('faq')}
            className="hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        {/* Zone 3: Action */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playPopSound();
              onStartTest();
            }}
            className="btn-game-blue px-4 sm:px-5 py-2 rounded-xl font-heading font-black text-xs sm:text-sm tracking-wide flex items-center gap-1.5 cursor-pointer"
          >
            <span>TAKE THE TEST 🚀</span>
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-[#172033]/15 text-[#172033] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile dropdown menu with only the 3 links */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFDF5] border-b border-[#172033]/10 px-4 py-3 space-y-1 animate-pop-in">
          <button
            onClick={() => handleNavClick('how-it-works')}
            className="block w-full text-left px-3 py-2 rounded-lg font-bold text-sm hover:bg-[#2563EB]/10 text-[#172033]"
          >
            👇 How It Works
          </button>
          <button
            onClick={() => handleNavClick('certificate')}
            className="block w-full text-left px-3 py-2 rounded-lg font-bold text-sm hover:bg-[#2563EB]/10 text-[#172033]"
          >
            🎓 Certificate
          </button>
          <button
            onClick={() => handleNavClick('faq')}
            className="block w-full text-left px-3 py-2 rounded-lg font-bold text-sm hover:bg-[#2563EB]/10 text-[#172033]"
          >
            👀 FAQ
          </button>
        </div>
      )}
    </header>
  );
};
