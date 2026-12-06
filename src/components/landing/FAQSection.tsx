import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface FAQSectionProps {
  onStartTest: () => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ onStartTest }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Is this actually 100% free?',
      a: 'Yep. Completely free. No credit cards, no "pay to unlock certificate" traps, and no subscriptions. We believe every student should know how AI actually works.'
    },
    {
      q: 'What score do I need to get the certificate?',
      a: '80% or more (at least 12 out of 15 questions correct). If you score 80%+, you unlock the verified Chikoo AI Certificate instantly.'
    },
    {
      q: 'What happens if I score less than 80%?',
      a: 'No stress at all! We never say "failed". You will see an encouraging breakdown of where you can improve, plus a 1-hour snackable prep path with Chikoo. You can retake the test as many times as you like.'
    },
    {
      q: 'Do I get a downloadable certificate?',
      a: 'Yes! You can download your high-resolution certificate or print it directly. Each certificate comes with a unique public verification ID and QR link.'
    },
    {
      q: 'Can I share my certificate on LinkedIn and WhatsApp?',
      a: '100% yes! We even give you pre-formatted challenge copy so you can dare your classmates and friends to beat your score.'
    },
    {
      q: 'Is this a government university degree?',
      a: 'No, this is an independent student competency certificate issued by Chikoo AI Learning Labs to recognize foundational AI literacy, model understanding, and prompt engineering. It is not a government college degree, but a verified proof-of-knowledge credential.'
    }
  ];

  const toggle = (idx: number) => {
    playPopSound();
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-16 md:py-24 bg-white border-t border-[#172033]/10 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBBC05]/20 text-xs font-black text-[#B45309]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>GOT QUESTIONS?</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            WAIT… YOU HAVE QUESTIONS? 👀
          </h2>
          <p className="text-base sm:text-lg text-[#172033]/70 font-medium">
            Short, honest answers with zero corporate jargon.
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-[#FFFDF5] rounded-2xl border-2 border-[#172033] shadow-[2px_2px_0px_#172033] overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full text-left px-5 sm:px-6 py-4.5 flex items-center justify-between gap-4 font-heading font-bold text-base sm:text-lg text-[#172033] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#2563EB] transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-base text-[#172033]/80 font-medium leading-relaxed border-t border-[#172033]/10 animate-pop-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom prompt */}
        <div className="mt-12 text-center space-y-4">
          <div className="font-heading font-bold text-lg text-[#172033]">
            Enough talking. Let's see your score! 😎
          </div>
          <button
            onClick={() => {
              playPopSound();
              onStartTest();
            }}
            className="btn-game-blue px-8 py-4 rounded-2xl font-heading font-black text-lg inline-flex items-center gap-2 cursor-pointer"
          >
            <span>TAKE THE FREE TEST 🚀</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </section>
  );
};
