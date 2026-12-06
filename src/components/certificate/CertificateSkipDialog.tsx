import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChikooBffTag } from '../ChikooBffTag';

interface CertificateSkipDialogProps {
  /** "No": close the dialog, stay on the paywall. */
  onStay: () => void;
  /** "Yes": confirm skipping. */
  onConfirmSkip: () => void;
}

/** "Do you really wanna skip?" — same look as the congrats pop-up. ESC = "No", focus starts on "No". */
export const CertificateSkipDialog: React.FC<CertificateSkipDialogProps> = ({ onStay, onConfirmSkip }) => {
  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    noRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onStay();
      } else if (e.key === 'Tab') {
        // keep focus inside the dialog
        const first = noRef.current;
        const last = yesRef.current;
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onStay]);

  return (
    <motion.div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-skip-title"
        aria-describedby="cert-skip-body"
        initial={{ scale: 0.85, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl p-7 text-center space-y-4"
      >
        <div className="flex items-end justify-center gap-2">
          <img src="/auth_mascot.webp" alt="" className="w-24 h-24 object-contain" />
          <div className="opacity-80 blur-[1.5px] -mb-1" aria-hidden="true">
            <ChikooBffTag size={64} />
          </div>
        </div>
        <h3 id="cert-skip-title" className="font-display font-black text-2xl text-[#172033] leading-tight">
          Do you really wanna skip?
        </h3>
        <p id="cert-skip-body" className="text-sm font-semibold text-slate-600 leading-relaxed">
          You'll lose the opportunity to get your certificate with Mr. Chikoo and flex on your friends.
        </p>
        <button
          ref={noRef}
          type="button"
          onClick={onStay}
          className="w-full btn-3d btn-3d-blue py-3.5 text-sm font-black uppercase tracking-wider"
        >
          No
        </button>
        <button
          ref={yesRef}
          type="button"
          onClick={onConfirmSkip}
          className="block mx-auto text-xs font-bold text-slate-400 hover:text-slate-600 underline underline-offset-4 cursor-pointer"
        >
          Yes
        </button>
      </motion.div>
    </motion.div>
  );
};

export default CertificateSkipDialog;
