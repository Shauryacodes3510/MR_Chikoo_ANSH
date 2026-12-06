import React, { useState } from 'react';
import { ShieldCheck, QrCode, Sparkles, ArrowRight, Download, Share2, Check } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface CertificateSectionProps {
  onStartTest: () => void;
  onOpenVerify: (certId?: string) => void;
}

export const CertificateSection: React.FC<CertificateSectionProps> = ({
  onStartTest,
  onOpenVerify,
}) => {
  const [previewName, setPreviewName] = useState<string>('Aarav Sharma');
  const [copied, setCopied] = useState<boolean>(false);

  const sampleCertId = 'CHIKOO-AI-94821';

  return (
    <section id="certificate" className="py-16 md:py-24 bg-[#FFFDF5] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBBC05]/20 border border-[#FBBC05]/40 text-xs font-black text-[#B45309]">
            <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
            <span>THE 80% REWARD</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            80% = CERTIFICATE 🎓
          </h2>
          <p className="text-base sm:text-lg text-[#172033]/70 font-medium">
            Yep. It's actually 100% free. No credit card, no paywall, no hidden subscription.
          </p>
        </div>

        {/* Live Certificate Mockup & Interactive Name Changer */}
        <div className="max-w-4xl mx-auto">
          
          {/* Try your name input */}
          <div className="mb-6 flex flex-col sm:flex-row items-center justify-center gap-3 bg-white p-3.5 rounded-2xl border-2 border-[#172033] shadow-[2px_2px_0px_#172033]">
            <label htmlFor="preview-name" className="text-xs font-bold text-[#172033]/80 uppercase tracking-wide">
              Preview your name:
            </label>
            <input
              id="preview-name"
              type="text"
              value={previewName}
              onChange={(e) => setPreviewName(e.target.value)}
              placeholder="Enter your name"
              className="px-3.5 py-1.5 rounded-lg border border-[#172033]/20 font-bold text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] w-full sm:w-64"
            />
            <span className="text-xs text-[#172033]/50 font-medium">
              (Live preview below)
            </span>
          </div>

          {/* Certificate Card */}
          <div className="relative bg-white rounded-3xl border-4 border-[#2563EB] p-6 sm:p-10 shadow-[8px_8px_0px_#172033] overflow-hidden">
            
            {/* Top decorative color bar */}
            <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />

            {/* Corner geometric stamps */}
            <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-[#2563EB]" />
            <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-[#2563EB]" />
            <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-[#2563EB]" />
            <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-[#2563EB]" />

            {/* Watermark logo */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
              <span className="font-heading font-black text-9xl text-[#2563EB]">CHIKOO</span>
            </div>

            {/* Certificate Header */}
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#172033]/10 pb-6 mb-8 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-black text-2xl shadow-sm">
                  <span className="text-[#FBBC05]">C</span>
                </div>
                <div>
                  <div className="font-heading font-black text-xl text-[#172033] tracking-tight">
                    CHIKOO AI SKILLS
                  </div>
                  <div className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider">
                    Official Student Competency Credential
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#34A853]/10 border border-[#34A853]/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#1E7E34]">
                <ShieldCheck className="w-4 h-4 text-[#34A853]" />
                <span>CRYPTOGRAPHICALLY VERIFIED</span>
              </div>
            </div>

            {/* Certificate Body */}
            <div className="relative z-10 text-center space-y-5 my-6 sm:my-8">
              <p className="text-xs font-bold text-[#172033]/60 uppercase tracking-widest">
                This is proudly awarded to
              </p>

              <div className="py-1">
                <h3 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033] tracking-tight underline decoration-[#FBBC05] decoration-4 underline-offset-8">
                  {previewName.trim() || 'Your Name Here'}
                </h3>
              </div>

              <p className="text-sm sm:text-base text-[#172033]/80 max-w-xl mx-auto font-medium leading-relaxed">
                for demonstrating practical mastery of foundational Artificial Intelligence, Machine Learning patterns, Large Language Model logic, and prompt engineering in the <strong>Chikoo AI Skills Assessment</strong>.
              </p>

              {/* Score & Badge Pill */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <div className="bg-[#2563EB]/10 border-2 border-[#2563EB] px-5 py-2 rounded-2xl flex items-center gap-2">
                  <span className="text-xs font-bold text-[#172033]/70 uppercase">Score:</span>
                  <span className="font-heading font-black text-xl text-[#2563EB]">87% (Distinction)</span>
                </div>

                <div className="bg-[#FBBC05]/20 border border-[#FBBC05] px-4 py-2 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
                  <span>⚡ 15 / 15 Verified Concepts</span>
                </div>
              </div>
            </div>

            {/* Certificate Footer / QR / Signatures */}
            <div className="relative z-10 pt-6 mt-8 border-t border-[#172033]/10 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
              
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => onOpenVerify(sampleCertId)}
                  className="w-14 h-14 rounded-xl bg-white border border-[#172033]/20 p-1 flex items-center justify-center shadow-xs cursor-pointer hover:border-[#2563EB] transition-colors group"
                  title="Click to test verification view"
                >
                  <QrCode className="w-11 h-11 text-[#172033] group-hover:text-[#2563EB]" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-bold text-[#172033]/50 uppercase">Certificate ID</div>
                  <div className="font-mono text-xs font-bold text-[#172033]">{sampleCertId}</div>
                  <button
                    onClick={() => onOpenVerify(sampleCertId)}
                    className="text-[11px] font-bold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    View Public Record ↗
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center sm:text-right">
                  <div className="font-heading font-black text-sm text-[#172033]">Chikoo AI Learning Labs</div>
                  <div className="text-[11px] text-[#172033]/60 font-medium">Global AI Literacy Initiative</div>
                </div>

                <div className="w-14 h-14 rounded-full bg-[#FBBC05] border-2 border-[#172033] flex items-center justify-center shadow-xs">
                  <span className="font-heading font-black text-xl text-[#172033]">★</span>
                </div>
              </div>

            </div>

          </div>

          {/* Certificate Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                playPopSound();
                onStartTest();
              }}
              className="w-full sm:w-auto btn-game-blue px-8 py-4 rounded-2xl font-heading font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>GET YOUR CERTIFICATE 🚀</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                playPopSound();
                onOpenVerify(sampleCertId);
              }}
              className="w-full sm:w-auto btn-game-white px-6 py-4 rounded-2xl font-heading font-bold text-sm text-[#172033]/80 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#34A853]" />
              <span>How Verification Works</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
