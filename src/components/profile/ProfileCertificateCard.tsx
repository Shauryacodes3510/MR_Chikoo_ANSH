import { useEffect, useState } from 'react';
import { Award, Check, CheckCircle2, Copy, ExternalLink, Sparkles } from 'lucide-react';
import {
  CERTIFICATE_PRICE_RUPEES,
  CERTIFICATE_VERIFY_BASE,
  CertificateRecord,
  getMyCertificate,
  roleInfoForScore,
} from '../../lib/certificate';
import { copyText } from '../../lib/certificateShare';
import { getCertificatePaymentMode } from '../../lib/appPlatform';
import type { UserTestResult } from '../../typesLandingTest';

export interface ProfileCertificateCardProps {
  email: string;
  onOpenCertificatePaywall: (result: UserTestResult) => void;
  onTakeAITest: () => void;
}

function readCachedTestResult(email: string): UserTestResult | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) return null;
    const raw = localStorage.getItem(`chikoo_ai_test_result_${cleanEmail}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserTestResult;
    if (!parsed || typeof parsed.scorePercent !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildTestResult(
  cert: CertificateRecord | null,
  cached: UserTestResult | null,
  email: string
): UserTestResult {
  if (cert) {
    return {
      scorePercent: cert.scorePercent,
      correctCount: cert.correctCount,
      totalQuestions: cert.totalQuestions,
      timeSpentSeconds: cached?.timeSpentSeconds ?? 0,
      answers: cached?.answers ?? [],
      certificateId: cert.certCode,
      dateIso: cert.issuedAtIso,
      userName: cert.holderName,
      userEmail: email,
    };
  }
  return cached!;
}

export function ProfileCertificateCard({
  email,
  onOpenCertificatePaywall,
  onTakeAITest,
}: ProfileCertificateCardProps) {
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [testResult, setTestResult] = useState<UserTestResult | null>(() =>
    readCachedTestResult(email)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    let alive = true;
    const cached = readCachedTestResult(email);
    setTestResult(cached);

    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) {
      setCert(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getMyCertificate(cleanEmail)
      .then((record) => {
        if (!alive) return;
        setCert(record);
      })
      .catch(() => {
        if (!alive) return;
        setCert(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [email]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (loading && !cert && !testResult) {
    return (
      <div
        aria-busy="true"
        className="rounded-3xl p-4 border-2 border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#242424]/70 animate-pulse"
      >
        <div className="h-4 w-36 rounded-full bg-slate-200 dark:bg-slate-700 mb-3" />
        <div className="h-5 w-52 rounded-lg bg-slate-200 dark:bg-slate-700 mb-2" />
        <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  // State A: Paid & Unlocked
  if (cert?.paid) {
    const role = roleInfoForScore(cert.scorePercent);
    const verifyUrl = `${CERTIFICATE_VERIFY_BASE}/verify/${encodeURIComponent(cert.certCode)}`;

    const handleCopyVerifyLink = async () => {
      const ok = await copyText(verifyUrl);
      if (ok) {
        setCopied(true);
      } else {
        window.open(`/verify/${encodeURIComponent(cert.certCode)}`, '_blank', 'noopener,noreferrer');
      }
    };

    return (
      <section
        aria-label="My AI Skills Certificate"
        className="relative bg-gradient-to-br from-emerald-50 via-white to-amber-50 dark:from-emerald-950/40 dark:via-[#242424] dark:to-amber-950/30 border-2 border-emerald-400/70 rounded-3xl p-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold font-display">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            Verified AI Certificate
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/50 border border-amber-300/80 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-[11px] font-bold font-display">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            {cert.scorePercent}%
          </span>
        </div>

        <div className="mb-3.5">
          <p className="text-sm font-extrabold font-display text-slate-900 dark:text-white leading-snug truncate">
            {cert.holderName}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold font-display text-slate-700 dark:text-slate-300">
            <span className="text-emerald-700 dark:text-emerald-300 font-bold">
              {role.title} · {role.level}
            </span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
              {cert.certCode}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onOpenCertificatePaywall(buildTestResult(cert, testResult, email))}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:translate-y-0.5 text-white text-xs font-extrabold font-display shadow-sm transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            View / Download
          </button>

          <button
            type="button"
            onClick={handleCopyVerifyLink}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:translate-y-0.5 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold font-display shadow-sm transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                Verify Link
              </>
            )}
          </button>
        </div>

        {copied && (
          <div
            role="status"
            aria-live="polite"
            className="mt-2.5 text-center text-xs font-bold font-display text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50 rounded-xl py-1.5 px-3"
          >
            Copied! Verification link ready to share
          </div>
        )}
      </section>
    );
  }

  // State B: Test Taken (cached testResult or unpaid cert draft) — Not Paid Yet
  const pendingResult = cert || testResult;
  if (pendingResult) {
    const score = cert ? cert.scorePercent : testResult!.scorePercent;
    const role = roleInfoForScore(score);

    return (
      <section
        aria-label="Unlock AI Skills Certificate"
        className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-2 border-amber-400 rounded-3xl p-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-[11px] font-bold font-display">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            Score: {score}% · {role.title}
          </span>
        </div>

        <p className="text-sm font-extrabold font-display text-slate-900 dark:text-white mb-1">
          Your AI Skills Certificate is ready!
        </p>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-3.5">
          Unlock your official, verifiable certificate with your name, photo, and unique verification code.
        </p>

        {/* Old Android app without in-app billing: no pay button at all */}
        {getCertificatePaymentMode() !== 'none' && (
          <button
            type="button"
            onClick={() => onOpenCertificatePaywall(buildTestResult(cert, testResult, email))}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:translate-y-0.5 text-white text-sm font-extrabold font-display shadow-md transition-all cursor-pointer"
          >
            Unlock Verified Certificate · ₹{CERTIFICATE_PRICE_RUPEES} 🔓
          </button>
        )}
      </section>
    );
  }

  // State C: Not Taken Yet
  return (
    <section
      aria-label="Earn Official AI Certificate"
      className="bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 border-2 border-sky-300 dark:border-sky-800 rounded-3xl p-4"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-2xl bg-sky-100 dark:bg-sky-900/60 border border-sky-200 dark:border-sky-700 flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-sky-600 dark:text-sky-400" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold font-display text-slate-900 dark:text-white leading-snug">
            Earn Your Official AI Certificate 🎓
          </h3>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
            Take a quick 15-question AI skills test and unlock your badge.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onTakeAITest}
        className="w-full py-2.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 active:translate-y-0.5 text-white text-xs font-extrabold font-display shadow-sm transition-all cursor-pointer"
      >
        Start Free AI Test →
      </button>
    </section>
  );
}

export default ProfileCertificateCard;
