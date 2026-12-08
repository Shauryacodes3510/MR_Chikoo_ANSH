import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Loader2, Lock, Sparkles } from 'lucide-react';
import { ScaledCertificate, CertificateCardData } from './CertificateCard';
import { ChikooBffTag } from '../ChikooBffTag';
import { CertificateUnlockedActions } from './CertificateUnlockedActions';
import { CertificateSkipDialog } from './CertificateSkipDialog';
import { CertificateIdentityEditor } from './CertificateIdentityEditor';
import {
  CERTIFICATE_PRICE_RUPEES,
  CertificateRecord,
  getMyCertificate,
  markCertificateSkipped,
  restoreGooglePlayPurchases,
  roleInfoForScore,
  saveCertificateDraft,
  startCertificatePayment,
  unlockCertificate,
} from '../../lib/certificate';
import { trackEvent } from '../../lib/intelligence';
import { getCertificatePaymentMode } from '../../lib/appPlatform';
import {
  CertificateIdentity,
  cleanPlayerName,
  getIdentitySuggestion,
  saveCertificateIdentity,
  validatePlayerName,
} from '../../lib/certificateIdentity';
import type { UserTestResult } from '../../typesLandingTest';

interface CertificatePaywallScreenProps {
  email: string;
  result: UserTestResult;
  /** Name/photo chosen earlier (cached). null on a first visit: we start from `fallbackName` and refine in the background. */
  identity: CertificateIdentity | null;
  fallbackName: string;
  /** Fired after a successful unlock so the app can use the confirmed name everywhere. */
  onIdentityConfirmed: (identity: CertificateIdentity) => void;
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
  identity: initialIdentity,
  fallbackName,
  onIdentityConfirmed,
  onContinue,
  onSkip,
}) => {
  const [record, setRecord] = useState<CertificateRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const [showSkipDialog, setShowSkipDialog] = useState(false);
  const [restoring, setRestoring] = useState(false);
  // 'razorpay' in the browser, 'google_play' in the Android app, 'none' in an old app without billing
  const [paymentMode] = useState(getCertificatePaymentMode);
  const cardRef = useRef<HTMLDivElement>(null);

  // Name + photo are edited right here (no separate screen). Starts instantly from the cache / fallback name,
  // then the saved profile / Google account refines it in the background (only until the user edits).
  const [identity, setIdentity] = useState<CertificateIdentity>(
    initialIdentity ?? { name: cleanPlayerName(fallbackName) || 'AI Explorer', photoUrl: null }
  );
  const touched = useRef(!!initialIdentity);

  const role = roleInfoForScore(result.scorePercent);

  useEffect(() => {
    let alive = true;
    // 1) A paid certificate is frozen: show it as soon as we know. (Unpaid users see the page immediately.)
    getMyCertificate(email).then((existing) => {
      if (alive && existing?.paid) setRecord(existing);
    });
    // 2) Refine the suggested identity in the background.
    if (!touched.current) {
      getIdentitySuggestion(email, fallbackName)
        .then((s) => {
          if (alive && !touched.current) setIdentity(s);
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [email, fallbackName]);

  // Android app: pick up a purchase Google already has (paid earlier, or a pending one that completed).
  useEffect(() => {
    if (paymentMode !== 'google_play') return;
    let alive = true;
    restoreGooglePlayPurchases()
      .then(async (r) => {
        if (!alive || r.status !== 'unlocked') return;
        const rec = await unlockCertificate(email, '');
        if (alive && rec) setRecord(rec);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [email, paymentMode]);

  const cacheIdentity = useCallback(() => {
    try {
      localStorage.setItem(`chikoo_cert_identity_${email.toLowerCase().trim()}`, JSON.stringify(identity));
    } catch (_) {}
  }, [email, identity]);

  const paid = !!record?.paid;

  // Until the payment is confirmed the preview is a blurred PLACEHOLDER: no real name, photo, score or code is
  // rendered, so nothing can be read from the screen or the DOM. The real certificate exists only after paying.
  const cardData: CertificateCardData =
    paid && record
      ? {
          name: record.holderName,
          photoUrl: record.holderPhotoUrl,
          scorePercent: record.scorePercent,
          certCode: record.certCode,
          issuedAtIso: record.issuedAtIso,
        }
      : {
          name: 'Your Name Here',
          photoUrl: null,
          scorePercent: 75,
          certCode: 'CHIKOO-XXXXX',
          issuedAtIso: new Date().toISOString(),
        };

  /** Re-reads the DB record. If it is not paid, the screen drops back to the blurred paywall. */
  const verifyPaid = useCallback(async (): Promise<boolean> => {
    const fresh = await getMyCertificate(email);
    if (fresh) setRecord(fresh);
    return fresh?.paid === true;
  }, [email]);

  const handleRestore = async () => {
    if (busy || restoring) return;
    setRestoring(true);
    setError(null);
    try {
      const r = await restoreGooglePlayPurchases();
      if (r.status === 'unlocked') {
        const rec = await unlockCertificate(email, '');
        if (rec) {
          setRecord(rec);
          fireConfetti();
          setShowCongrats(true);
          return;
        }
        setError('Purchase found. Your certificate is still unlocking, please reopen this page in a minute.');
      } else if (r.status === 'none') {
        setError('No earlier purchase found on this Google account.');
      } else {
        setError(r.message || 'Could not restore the purchase. Please try again.');
      }
    } finally {
      setRestoring(false);
    }
  };

  const handleConfirmSkip = async () => {
    trackEvent('certificate_skip_confirmed', { certCode: cardData.certCode }, email);
    // Never block the user: give the DB write a short head start, then move on regardless.
    await Promise.race([markCertificateSkipped(email), new Promise((r) => setTimeout(r, 1500))]);
    setShowSkipDialog(false);
    onSkip();
  };

  const nameProblem = validatePlayerName(identity.name);

  const handleUnlock = async () => {
    if (busy) return;
    if (nameProblem) {
      setError(nameProblem);
      return;
    }
    setBusy(true);
    setError(null);
    const chosen: CertificateIdentity = { name: cleanPlayerName(identity.name), photoUrl: identity.photoUrl };
    try {
      // The certificate row is created now (with the name/photo chosen on this page), right before paying.
      const draft = await saveCertificateDraft({
        email,
        name: chosen.name,
        photoUrl: chosen.photoUrl,
        scorePercent: result.scorePercent,
        correctCount: result.correctCount,
        totalQuestions: result.totalQuestions,
        certCode: result.certificateId,
      });
      const pay = await startCertificatePayment({
        amountRupees: CERTIFICATE_PRICE_RUPEES,
        email,
        certCode: draft.certCode,
      });
      if (!pay.ok) {
        if (!pay.cancelled) setError(pay.message || 'Payment did not go through. Please try again.');
        return;
      }
      const unlocked = await unlockCertificate(email, pay.reference);
      if (unlocked) {
        setRecord(unlocked);
        fireConfetti();
        setShowCongrats(true);
        // Confirmed name becomes the player name everywhere. Profile sync runs in the background (never blocks).
        saveCertificateIdentity(email, chosen).catch((err) =>
          console.warn('[CertificateIdentity] profile sync failed, local copy kept:', err)
        );
        onIdentityConfirmed(chosen);
      } else {
        setError("Payment received, but your certificate is still unlocking. Please wait a minute and reopen this page. If money was deducted it will unlock automatically.");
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
              {paid ? `You scored ${cardData.scorePercent}% • ${role.title}` : 'Test complete!'}
            </p>
            <p className="text-sm font-bold text-[#172033] leading-snug">
              {paid
                ? `Congrats ${firstName}! Your certificate is ready. 🎉`
                : 'Your result is ready. Unlock to see your score and get your certificate.'}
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
            <CertificateIdentityEditor
              name={identity.name}
              photoUrl={identity.photoUrl}
              disabled={busy}
              onNameChange={(name) => {
                touched.current = true;
                setError(null);
                setIdentity((cur) => ({ ...cur, name }));
              }}
              onPhotoChange={(photoUrl) => {
                touched.current = true;
                setIdentity((cur) => ({ ...cur, photoUrl }));
              }}
              onCommit={cacheIdentity}
            />
            {paymentMode === 'none' ? (
              // Old Android app without in-app billing: no way to pay here, so just let the user continue.
              <button
                type="button"
                onClick={handleConfirmSkip}
                className="w-full btn-3d btn-3d-blue py-4 text-base font-black uppercase tracking-wider flex items-center justify-center gap-2"
              >
                Continue
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleUnlock}
                  disabled={busy || restoring || !!nameProblem}
                  className="w-full btn-3d btn-3d-blue py-4 text-base font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
                  Unlock for ₹{CERTIFICATE_PRICE_RUPEES}
                </button>
                <p className="text-center text-[11px] font-semibold text-slate-500">
                  One-time • Instant • Flex it on your friends 😎
                </p>
              </>
            )}
            {error && <p className="text-center text-xs font-bold text-rose-500">{error}</p>}
            {paymentMode === 'google_play' && (
              <button
                type="button"
                onClick={handleRestore}
                disabled={busy || restoring}
                className="block mx-auto text-xs font-bold text-indigo-500 hover:text-indigo-700 underline underline-offset-4 cursor-pointer disabled:opacity-60"
              >
                {restoring ? 'Checking…' : 'Already paid? Restore purchase'}
              </button>
            )}
            {paymentMode !== 'none' && (
              <button
                type="button"
                onClick={() => setShowSkipDialog(true)}
                className="block mx-auto text-xs font-bold text-slate-400 hover:text-slate-600 underline underline-offset-4 cursor-pointer"
              >
                Maybe later
              </button>
            )}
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
