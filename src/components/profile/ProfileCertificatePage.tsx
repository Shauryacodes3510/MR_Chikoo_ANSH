import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Instagram, Loader2, Lock, Play, Share2, ShieldCheck } from 'lucide-react';
import { ScaledCertificate, type CertificateCardData } from '../certificate/CertificateCard';
import {
  CERTIFICATE_PRICE_RUPEES,
  CERTIFICATE_VERIFY_BASE,
  type CertificateRecord,
  getMyCertificate,
  roleInfoForScore,
} from '../../lib/certificate';
import { renderCertificatePng, renderStoryPng, certificateFileName, storyFileName } from '../../lib/certificateExport';
import { buildShareCaption, canShareImageFiles, copyText, downloadBlob, isNotAllowedError, shareFile } from '../../lib/certificateShare';
import { getCertificatePaymentMode } from '../../lib/appPlatform';
import { trackEvent } from '../../lib/intelligence';
import type { UserTestResult } from '../../typesLandingTest';
import { CARD, MUTED } from './ProfileUi';

/* ── data ─────────────────────────────────────────────────────────────────── */

function readCachedTestResult(email: string): UserTestResult | null {
  try {
    const key = email.toLowerCase().trim();
    if (!key) return null;
    const raw = localStorage.getItem(`chikoo_ai_test_result_${key}`);
    const parsed = raw ? (JSON.parse(raw) as UserTestResult) : null;
    return parsed && typeof parsed.scorePercent === 'number' ? parsed : null;
  } catch {
    return null;
  }
}

export type CertificateState =
  | { kind: 'loading' }
  | { kind: 'unlocked'; cert: CertificateRecord }
  | { kind: 'pending'; score: number; cert: CertificateRecord | null; result: UserTestResult | null }
  | { kind: 'locked' };

/** The student's certificate from the DB (plus the cached test result before payment). */
export function useMyCertificate(email: string) {
  const [state, setState] = useState<CertificateState>({ kind: 'loading' });

  const refresh = useCallback(async () => {
    const clean = email.toLowerCase().trim();
    const cached = readCachedTestResult(clean);
    let cert: CertificateRecord | null = null;
    try {
      cert = clean ? await getMyCertificate(clean) : null;
    } catch {
      cert = null;
    }
    if (cert?.paid) setState({ kind: 'unlocked', cert });
    else if (cert || cached) setState({ kind: 'pending', score: cert?.scorePercent ?? cached!.scorePercent, cert, result: cached });
    else setState({ kind: 'locked' });
  }, [email]);

  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  return { state, refresh };
}

function toTestResult(cert: CertificateRecord | null, cached: UserTestResult | null, email: string): UserTestResult {
  if (!cert) return cached!;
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

/* ── page body ───────────────────────────────────────────────────────────── */

type Action = 'download' | 'story' | 'share';

export default function ProfileCertificatePage({
  email,
  username,
  state,
  onTakeTest,
  onUnlock,
}: {
  email: string;
  username: string;
  state: CertificateState;
  onTakeTest: () => void;
  onUnlock: (result: UserTestResult) => void;
}) {
  if (state.kind === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="animate-spin text-violet-500" />
        <span className={`text-sm font-bold ${MUTED}`}>Loading your certificate…</span>
      </div>
    );
  }
  if (state.kind === 'unlocked') return <UnlockedCertificate cert={state.cert} email={email} />;

  // Locked preview: the real certificate layout, blurred, with the student's own name.
  const preview: CertificateCardData = {
    name: state.kind === 'pending' ? state.cert?.holderName || username : username,
    photoUrl: null,
    scorePercent: state.kind === 'pending' ? state.score : 0,
    certCode: '••••••',
    issuedAtIso: new Date().toISOString(),
  };
  const canPay = getCertificatePaymentMode() !== 'none';

  return (
    <div className="space-y-4">
      <div className="relative">
        <ScaledCertificate data={preview} blurred>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/25">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-16 h-16 rounded-2xl bg-slate-900/80 border border-white/20 flex items-center justify-center shadow-xl"
            >
              <Lock size={30} className="text-amber-300" />
            </motion.div>
            <span className="px-3 py-1 rounded-full bg-slate-900/80 text-white text-xs font-black uppercase tracking-wider">
              Locked
            </span>
          </div>
        </ScaledCertificate>
      </div>

      {state.kind === 'locked' ? (
        <section className={`${CARD} p-4 text-center`}>
          <h2 className="text-[16px] font-black">Earn your AI Certificate 🎓</h2>
          <p className={`mt-1 text-[13px] font-semibold ${MUTED}`}>
            Take the free 15-question AI test. Pass it to unlock your official certificate with your name.
          </p>
          <button
            type="button"
            onClick={onTakeTest}
            className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-b from-[#9b4cf0] to-[#8B35E8] text-white text-[15px] font-black flex items-center justify-center gap-2 shadow-[0_4px_0_#6a22b8] active:translate-y-0.5 active:shadow-none cursor-pointer"
          >
            <Play size={17} fill="currentColor" /> Start the Test
          </button>
        </section>
      ) : (
        <section className={`${CARD} p-4 text-center`}>
          <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-black">
            Score {state.score}% · {roleInfoForScore(state.score).title}
          </span>
          <h2 className="mt-2 text-[16px] font-black">Your certificate is ready!</h2>
          <p className={`mt-1 text-[13px] font-semibold ${MUTED}`}>
            Unlock it to download and share it with your name and a verification code.
          </p>
          {canPay && (
            <button
              type="button"
              onClick={() => onUnlock(toTestResult(state.cert, state.result, email))}
              className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white text-[15px] font-black flex items-center justify-center gap-2 shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none cursor-pointer"
            >
              <Lock size={16} /> Unlock for ₹{CERTIFICATE_PRICE_RUPEES}
            </button>
          )}
          <button type="button" onClick={onTakeTest} className={`mt-3 text-xs font-bold underline underline-offset-4 cursor-pointer ${MUTED}`}>
            Take the test again
          </button>
        </section>
      )}
    </div>
  );
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

function UnlockedCertificate({ cert, email }: { cert: CertificateRecord; email: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const cache = useRef<{ cert?: Blob; story?: Blob }>({});
  const role = roleInfoForScore(cert.scorePercent);
  const caption = buildShareCaption({ scorePercent: cert.scorePercent, roleTitle: role.title });
  const verifyUrl = `${CERTIFICATE_VERIFY_BASE}/verify/${encodeURIComponent(cert.certCode)}`;
  const data: CertificateCardData = {
    name: cert.holderName,
    photoUrl: cert.holderPhotoUrl,
    scorePercent: cert.scorePercent,
    certCode: cert.certCode,
    issuedAtIso: cert.issuedAtIso,
  };

  // A new profile photo means the images prepared earlier are out of date.
  useEffect(() => {
    cache.current = {};
  }, [cert.holderPhotoUrl]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const certBlob = async () => {
    if (cache.current.cert) return cache.current.cert;
    if (!cardRef.current) throw new Error('not ready');
    cache.current.cert = await renderCertificatePng(cardRef.current, {
      pixelRatio: 2,
      fallbackInitial: (cert.holderName.trim()[0] || 'A').toUpperCase(),
    });
    return cache.current.cert;
  };

  const run = async (a: Action, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(a);
    try {
      // Same paid gate as the certificate screen: re-check the DB before exporting.
      const fresh = await getMyCertificate(email.toLowerCase().trim());
      if (!fresh?.paid) {
        setToast('Certificate is not unlocked yet.');
        return;
      }
      await fn();
    } catch (err) {
      setToast(isNotAllowedError(err) ? 'Image ready. Tap once more to share.' : "Couldn't prepare the image. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const onDownload = () =>
    run('download', async () => {
      downloadBlob(await certBlob(), certificateFileName(cert.certCode));
      trackEvent('certificate_download', { certCode: cert.certCode, from: 'profile' });
      setToast('Saved! Check your downloads');
    });

  const onStory = () =>
    run('story', async () => {
      const story = cache.current.story ?? (cache.current.story = await renderStoryPng(await certBlob()));
      const name = storyFileName(cert.certCode);
      if (canShareImageFiles(story, name)) {
        const out = await shareFile({ blob: story, filename: name, title: 'My AI Certificate', text: caption });
        if (out === 'shared' || out === 'cancelled') {
          if (out === 'shared') trackEvent('certificate_story_share', { certCode: cert.certCode, from: 'profile' });
          return;
        }
      }
      downloadBlob(story, name);
      await copyText(caption);
      setToast('Story image saved & caption copied. Open Instagram → Story.');
    });

  const onShare = () =>
    run('share', async () => {
      const blob = await certBlob();
      const out = await shareFile({ blob, filename: certificateFileName(cert.certCode), title: 'My AI Certificate', text: caption });
      if (out === 'unsupported') {
        downloadBlob(blob, certificateFileName(cert.certCode));
        await copyText(caption);
        setToast('Saved! Caption copied too.');
      }
    });

  const onWhatsApp = () => {
    trackEvent('certificate_share', { certCode: cert.certCode, mode: 'whatsapp' });
    window.open(`https://wa.me/?text=${encodeURIComponent(`${caption}\n\nVerify: ${verifyUrl}`)}`, '_blank', 'noopener,noreferrer');
  };

  const spin = (a: Action, icon: React.ReactNode) => (busy === a ? <Loader2 size={18} className="animate-spin" /> : icon);

  return (
    <div className="space-y-4">
      <ScaledCertificate data={data} cardRef={cardRef} />

      <section className={`${CARD} p-4`}>
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-emerald-500" />
          <span className="font-black">Verified AI Certificate</span>
          <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-black">
            {cert.scorePercent}%
          </span>
        </div>
        <p className={`mt-1 text-[13px] font-semibold ${MUTED}`}>
          {role.title} · <span className="font-mono">{cert.certCode}</span>
        </p>
      </section>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onStory}
          disabled={!!busy}
          className="py-3 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 disabled:opacity-60 cursor-pointer"
        >
          {spin('story', <Instagram size={18} />)} Instagram
        </button>
        <button
          type="button"
          onClick={onWhatsApp}
          className="py-3 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 bg-[#25D366] cursor-pointer"
        >
          <WhatsAppIcon /> WhatsApp
        </button>
        <button
          type="button"
          onClick={onDownload}
          disabled={!!busy}
          className="py-3 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 bg-gradient-to-b from-[#9b4cf0] to-[#8B35E8] disabled:opacity-60 cursor-pointer"
        >
          {spin('download', <Download size={18} />)} Download
        </button>
        <button
          type="button"
          onClick={onShare}
          disabled={!!busy}
          className={`py-3 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer ${CARD}`}
        >
          {spin('share', <Share2 size={18} />)} More
        </button>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[1100] max-w-[90vw] px-4 py-2.5 rounded-2xl bg-[#172033] text-white text-xs font-bold shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
