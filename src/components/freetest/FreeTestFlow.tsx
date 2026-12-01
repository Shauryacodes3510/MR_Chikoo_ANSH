import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw, RefreshCw } from 'lucide-react';
import type { UserTestResult } from '../../typesLandingTest';
import {
  FREE_TEST_TOTAL,
  clearPendingFreeResult,
  loadPendingFreeResult,
  savePendingFreeResult,
  submitFreeTestCertificate,
  type FreeCertificate,
  type FreeTestProfile,
  type PendingFreeResult,
} from '../../lib/freeCertificate';
import FreeTestOnboarding from './FreeTestOnboarding';

const AITestView = lazy(() => import('../AITestView'));
const FreeCertificateScreen = lazy(() => import('./FreeCertificateScreen'));

type Stage = 'onboarding' | 'test' | 'saving' | 'done' | 'error';

interface FreeTestFlowProps {
  /** Leave the free flow without finishing (Back / Exit to Home). */
  onExit: () => void;
  /** "Go to app" button on the final screen. */
  onGoToApp: () => void;
}

const BTN_PRIMARY =
  'min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] bg-[#2563EB] px-5 text-base font-black text-white shadow-[3px_3px_0px_#172033] transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 cursor-pointer';
const BTN_SECONDARY =
  'min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] bg-white px-5 text-base font-black text-[#172033] transition-colors duration-200 hover:bg-[#FFE9B8] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 cursor-pointer';

/**
 * Free flow: onboarding -> 15-question test -> save via RPC -> certificate.
 * No login, no payment. The only DB access is submit_free_test_certificate.
 */
export const FreeTestFlow: React.FC<FreeTestFlowProps> = ({ onExit, onGoToApp }) => {
  const [stage, setStage] = useState<Stage>('onboarding');
  const [profile, setProfile] = useState<FreeTestProfile | null>(null);
  // Bump to get a brand-new set of 15 questions on every attempt.
  const [attempt, setAttempt] = useState(0);
  const [certificate, setCertificate] = useState<FreeCertificate | null>(null);
  // Finished test that is not saved yet (kept in memory AND in localStorage).
  const [unsaved, setUnsaved] = useState<PendingFreeResult | null>(null);
  const [errorInfo, setErrorInfo] = useState<{ message: string; retryable: boolean } | null>(null);
  // A score from an earlier visit that never reached the DB.
  const [pendingFromBefore, setPendingFromBefore] = useState<PendingFreeResult | null>(() =>
    loadPendingFreeResult(),
  );

  const savingRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const save = useCallback(async (pending: PendingFreeResult) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setUnsaved(pending);
    setErrorInfo(null);
    setStage('saving');
    try {
      const res = await submitFreeTestCertificate({
        name: pending.name,
        classLevel: pending.classLevel,
        phone: pending.phone,
        correct: pending.correct,
        total: pending.total,
        consent: pending.consent,
      });
      if (!mountedRef.current) return;
      if ('certificate' in res) {
        clearPendingFreeResult();
        setPendingFromBefore(null);
        setUnsaved(null);
        setCertificate(res.certificate);
        setStage('done');
      } else {
        if (!res.retryable) {
          // The server will never accept this data, so do not keep offering a retry.
          clearPendingFreeResult();
          setPendingFromBefore(null);
        }
        setErrorInfo({ message: res.message, retryable: res.retryable });
        setStage('error');
      }
    } finally {
      savingRef.current = false;
    }
  }, []);

  const handleOnboarding = (p: FreeTestProfile) => {
    setProfile(p);
    setAttempt((n) => n + 1);
    setStage('test');
  };

  const handleFinish = (result: UserTestResult) => {
    if (!profile) return;
    const pending: PendingFreeResult = {
      ...profile,
      correct: result.correctCount,
      total: FREE_TEST_TOTAL,
      savedAt: Date.now(),
    };
    // Keep the score safe first, then try the DB.
    savePendingFreeResult(pending);
    void save(pending);
  };

  const handleRetest = () => {
    setCertificate(null);
    setUnsaved(null);
    setErrorInfo(null);
    setProfile(null);
    setStage('onboarding');
  };

  if (stage === 'onboarding') {
    return (
      <FreeTestOnboarding
        onSubmit={handleOnboarding}
        onBack={onExit}
        topSlot={
          pendingFromBefore ? (
            <section
              aria-label="Unsaved score"
              className="space-y-3 rounded-3xl border-2 border-[#172033] bg-[#FFE9B8] p-4"
            >
              <p className="text-sm font-bold text-[#172033]">
                Your last test score ({pendingFromBefore.correct}/{pendingFromBefore.total} for{' '}
                {pendingFromBefore.name}) was not saved. Save it now to get the certificate.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button type="button" onClick={() => void save(pendingFromBefore)} className={BTN_PRIMARY}>
                  <RefreshCw className="w-5 h-5" aria-hidden="true" />
                  Save my score
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearPendingFreeResult();
                    setPendingFromBefore(null);
                  }}
                  className={BTN_SECONDARY}
                >
                  Discard
                </button>
              </div>
            </section>
          ) : undefined
        }
      />
    );
  }

  if (stage === 'test' && profile) {
    return (
      <Suspense fallback={<FlowMessage busy title="Getting your test ready…" />}>
        <AITestView
          key={attempt}
          user={{ name: profile.name, email: '' }}
          onFinishTest={handleFinish}
          onExit={onExit}
        />
      </Suspense>
    );
  }

  if (stage === 'saving') {
    return <FlowMessage busy title="Making your certificate…" />;
  }

  if (stage === 'error') {
    return (
      <FlowMessage title="We could not save your score">
        <p role="alert" className="text-base font-semibold text-[#172033]">
          {errorInfo?.message}
        </p>
        {errorInfo?.retryable && unsaved && (
          <p className="text-sm font-semibold text-[#172033]/75">
            Your score ({unsaved.correct}/{unsaved.total}) is safe on this device.
          </p>
        )}
        <div className="flex flex-col gap-3 pt-2">
          {errorInfo?.retryable && unsaved && (
            <button type="button" onClick={() => void save(unsaved)} className={BTN_PRIMARY}>
              <RefreshCw className="w-5 h-5" aria-hidden="true" />
              Retry
            </button>
          )}
          <button type="button" onClick={handleRetest} className={BTN_SECONDARY}>
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            Start again
          </button>
        </div>
      </FlowMessage>
    );
  }

  if (stage === 'done' && certificate) {
    return (
      <Suspense fallback={<FlowMessage busy title="Loading your certificate…" />}>
        <FreeCertificateScreen certificate={certificate} onRetest={handleRetest} onGoToApp={onGoToApp} />
      </Suspense>
    );
  }

  // Should not happen; fall back to the start instead of a blank screen.
  return <FlowMessage busy title="Loading…" />;
};

const FlowMessage: React.FC<{ title: string; busy?: boolean; children?: React.ReactNode }> = ({
  title,
  busy,
  children,
}) => (
  <main className="min-h-full w-full px-4 py-8 flex justify-center items-center">
    <div
      className="w-full max-w-md space-y-4 text-center bg-white rounded-3xl border-2 border-[#172033] p-6 shadow-[4px_4px_0px_#172033]"
      role={busy ? 'status' : undefined}
      aria-live="polite"
    >
      {busy && <Loader2 className="w-8 h-8 mx-auto animate-spin text-[#2563EB]" aria-hidden="true" />}
      <h1 className="text-xl font-black text-[#172033]">{title}</h1>
      {children}
    </div>
  </main>
);

export default FreeTestFlow;
