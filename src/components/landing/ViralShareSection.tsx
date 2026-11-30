import React, { useState } from 'react';
import { Share2, Check, MessageCircle, Linkedin, Copy, Trophy, Sparkles } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface ViralShareSectionProps {
  onStartTest: () => void;
}

export const ViralShareSection: React.FC<ViralShareSectionProps> = ({ onStartTest }) => {
  const [copied, setCopied] = useState<boolean>(false);

  const shareText = `I just scored 91% on Chikoo's AI Skills Test and earned my AI Certificate 🎓🤖

Can you beat me? Test your AI smarts here (100% free): ${window.location.origin}`;

  const handleCopy = () => {
    playPopSound();
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsApp = () => {
    playPopSound();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleLinkedIn = () => {
    playPopSound();
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}`;
    window.open(url, '_blank');
  };

  return (
    <section className="py-16 md:py-24 bg-white border-y border-[#172033]/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold tracking-widest text-[#2563EB] uppercase">
            FLEX ON THE TIMELINE
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            SHOW OFF A LITTLE 😎
          </h2>
          <p className="text-base sm:text-lg text-[#172033]/70 font-medium">
            You earned it. Challenge your friends, classmates, and study group to beat your score.
          </p>
        </div>

        {/* Viral Share Preview Card */}
        <div className="max-w-2xl mx-auto bg-[#FFFDF5] rounded-3xl border-2 border-[#172033] p-6 sm:p-8 shadow-[6px_6px_0px_#172033]">
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center font-bold">
              🎓
            </div>
            <div>
              <div className="font-heading font-bold text-sm text-[#172033]">Ready-to-Post Challenge Message</div>
              <div className="text-xs text-[#172033]/60">1-click sharing to WhatsApp & LinkedIn</div>
            </div>
          </div>

          {/* Quotebox */}
          <div className="bg-white rounded-2xl border border-[#172033]/15 p-5 mb-6 text-sm font-medium text-[#172033]/90 leading-relaxed font-mono whitespace-pre-line shadow-xs">
            {shareText}
          </div>

          {/* Social share action buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={handleWhatsApp}
              className="bg-[#25D366] hover:bg-[#20bd5a] text-white py-3 px-4 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 border-b-4 border-[#1ea850] shadow-sm active:translate-y-1 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>SHARE ON WHATSAPP</span>
            </button>

            <button
              onClick={handleLinkedIn}
              className="bg-[#0A66C2] hover:bg-[#095196] text-white py-3 px-4 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 border-b-4 border-[#074077] shadow-sm active:translate-y-1 transition-all cursor-pointer"
            >
              <Linkedin className="w-4 h-4 fill-current" />
              <span>SHARE ON LINKEDIN</span>
            </button>

            <button
              onClick={handleCopy}
              className="btn-game-white py-3 px-4 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#34A853]" />
                  <span className="text-[#34A853]">COPIED! 🎉</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#172033]" />
                  <span>COPY LINK</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
