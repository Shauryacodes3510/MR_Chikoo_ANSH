import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Loader2, Lock, Sparkles } from 'lucide-react';
import { ScaledCertificate, CertificateCardData } from './CertificateCard';
import { ChikooBffTag } from '../ChikooBffTag';
import { CertificateUnlockedActions } from './CertificateUnlockedActions';
import { CertificateSkipDialog } from './CertificateSkipDialog';
import {
  CERTIFICATE_PRICE_RUPEES,
  CertificateRecord,
  getMyCertificate,
  markCertificateSkipped,
  roleInfoForScore,
  saveCertificateDraft,
  startCertificatePayment,
  unlockCertificate,
} from '../../lib/certificate';
import { trackEvent } from '../../lib/intelligence';
import type { UserTestResult } from '../../typesLandingTest';

interface CertificatePaywallScreenProps {
  email: string;
  result: UserTestResult;
  identity: { name: string; photoUrl: string | null };
  /** User has the unlocked certificate and taps "Continue to app". */
  onContinue: () => void;
  /** User confirms "Yes" in the skip dialog (the dialog sits in front of this). */
  onSkip: () => void;
}

function fireConfetti() {
  try {
    const end = Date.now() + 1200;
    const colors = ['#8B5CF6', '#F59E0B', '#EC4899', '#22C55E', '#3B82F6'];
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 65, origin: { x: 0, y: 0.75 }, colors });
      confetti({ particleCount: 5, angle: 120, spread: 65, origin: { x: 1, y: 0.75 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  } catch (_) {}
}

export const CertificatePaywallScreen: React.FC<CertificatePaywallScreenProps> = ({
  email,
  result,
  identity,
  onContinue,
  onSkip,
}) => {
  const [record, setRecord] = useState<CertificateRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const [showSkipDialog, setShowSkipDialog] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const role = roleInfoForScore(result.scorePercent);

  // Create (or refresh while unpaid) the certificate row as soon as this screen opens.
  useEffect(() => {
    let alive = true;
    (async () => {
      const existing = await getMyCertificate(email);
      // A paid certificate is frozen: never overwrite it.
      if (existing?.paid) {
        if (alive) setRecord(existing);
        return;
      }
      const rec = await saveCertificateDraft({
        email,
        name: identity.name,
        photoUrl: identity.photoUrl,
        scorePercent: result.scorePercent,
        correctCount: result.correctCount,
        totalQuestions: result.totalQuestions,
        certCode: result.certificateId,
      });
      if (alive) setRecord(rec);
    })();
    return () => {
      alive = false;
    };
  }, [email, identity.name, identity.photoUrl, result.scorePercent, result.correctCount, result.totalQuestions, result.certificateId]);

  const paid = !!record?.paid;

  // What the card shows. Prefer the saved record (source of truth), fall back to the live result.
  const cardData: CertificateCardData = {
    name: record?.holderName || identity.name,
    photoUrl: record ? record.holderPhotoUrl : identity.photoUrl,
    scorePercent: record?.scorePercent ?? result.scorePercent,
    certCode: record?.certCode || result.certificateId,
    issuedAtIso: record?.issuedAtIso || result.dateIso,
  };

  /** Re-reads the DB record. If it is not paid, the screen drops back to the blurred paywall. */
  const verifyPaid = useCallback(async (): Promise<boolean> => {
    const fresh = await getMyCertificate(email);
    if (fresh) setRecord(fresh);
    return fresh?.paid === true;
  }, [email]);

  const handleConfirmSkip = async () => {
    trackEvent('certificate_skip_confirmed', { certCode: cardData.certCode }, email);
    // Never block the user: give the DB write a short head start, then move on regardless.
    await Promise.race([markCertificateSkipped(email), new Promise((r) => setTimeout(r, 1500))]);
    setShowSkipDialog(false);
    onSkip();
  };

  const handleUnlock = async () => {
    if (busy || !record) return;
    setBusy(true);
    setError(null);
    try {
      const pay = await startCertificatePayment({
        amountRupees: CERTIFICATE_PRICE_RUPEES,
        email,
        certCode: record.certCode,
      });
      if (!pay.ok) {
        if (!pay.cancelled) setError('Payment did not go through. Please try again.');
        return;
      }
      const unlocked = await unlockCertificate(email, pay.reference);
      if (unlocked) {
        setRecord(unlocked);
        fireConfetti();
        setShowCongrats(true);
      } else {
        setError('Could not unlock your certificate. Please try again.');
      }
    } catch (err) {
      console.warn('[Certificate] unlock failed:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const firstName = (cardData.name || 'Explorer').split(' ')[0];

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center px-4 pt-6 pb-10 font-sans">
      <div className="w-full max-w-[560px] space-y-5">
        {/* Mr. Chikoo's line: improvement + worth */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 bg-white rounded-3xl border-2 border-slate-100 shadow-sm p-4"
        >
          <img src="/auth_mascot.webp" alt="Mr. Chikoo" className="w-16 h-16 object-contain shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
              You scored {cardData.scorePercent}% • {role.title}
            </p>
            <p className="text-sm font-bold text-[#172033] leading-snug">
              {paid ? `Congrats ${firstName}! Your certificate is ready. 🎉` : role.screenLine}
            </p>
          </div>
        </motion.div>

        {/* Certificate (blurred until paid) */}
        <ScaledCertificate data={cardData} blurred={!paid} cardRef={cardRef}>
          {!paid && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/25">
              <div className="w-16 h-16 rounded-full bg-white/90 shadow-xl flex items-center justify-center">
                <Lock className="text-indigo-600" size={28} />
              </div>
              <p className="px-6 text-center text-sm sm:text-base font-black text-[#172033] drop-shadow-sm">
                Unlock to reveal your certificate
              </p>
            </div>
          )}
        </ScaledCertificate>

        {/* Actions */}
        {!paid ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleUnlock}
              disabled={busy || !record}
              className="w-full btn-3d btn-3d-blue py-4 text-base font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {busy || !record ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
              Unlock for ₹{CERTIFICATE_PRICE_RUPEES}
            </button>
            <p className="text-center text-[11px] font-semibold text-slate-500">
              One-time • Instant • Flex it on your friends 😎
            </p>
            {error && <p className="text-center text-xs font-bold text-rose-500">{error}</p>}
            <button
              type="button"
              onClick={() => setShowSkipDialog(true)}
              className="block mx-auto text-xs font-bold text-slate-400 hover:text-slate-600 underline underline-offset-4 cursor-pointer"
            >
              Maybe later
            </button>
          </div>
        ) : (
          <CertificateUnlockedActions
            cardRef={cardRef}
            verifyPaid={verifyPaid}
            certCode={cardData.certCode}
            holderName={cardData.name}
            scorePercent={cardData.scorePercent}
            roleTitle={role.title}
            contentKey={`${cardData.certCode}|${cardData.name}|${cardData.photoUrl ?? ''}|${cardData.scorePercent}`}
            onContinue={onContinue}
          />
        )}
      </div>

      {/* Skip confirmation (unpaid only) */}
      <AnimatePresence>
        {showSkipDialog && !paid && (
          <CertificateSkipDialog onStay={() => setShowSkipDialog(false)} onConfirmSkip={handleConfirmSkip} />
        )}
      </AnimatePresence>

      {/* Congrats pop-up */}
      <AnimatePresence>
        {showCongrats && (
          <motion.div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Certificate unlocked"
              initial={{ scale: 0.85, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl p-7 text-center space-y-4"
            >
              <div className="flex justify-center">
                <ChikooBffTag size={112} />
              </div>
              <h3 className="font-display font-black text-2xl text-[#172033] leading-tight">
                Congratulations, {firstName}! 🎉
              </h3>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Your <b>AI Skills Certificate</b> is unlocked. Mr. Chikoo is proud of you. Now go flex it!
              </p>
              <button
                type="button"
                onClick={() => setShowCongrats(false)}
                className="w-full btn-3d btn-3d-blue py-3.5 text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> See my certificate
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CertificatePaywallScreen;
