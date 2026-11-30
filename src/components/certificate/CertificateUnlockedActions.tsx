import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Copy, Download, Instagram, Loader2, Share2 } from 'lucide-react';
import { renderCertificatePng, renderStoryPng, certificateFileName, storyFileName } from '../../lib/certificateExport';
import {
  buildShareCaption,
  canShareImageFiles,
  copyText,
  downloadBlob,
  isNotAllowedError,
  shareFile,
} from '../../lib/certificateShare';
import { trackEvent } from '../../lib/intelligence';

type Action = 'download' | 'story' | 'share';

interface Props {
  cardRef: React.RefObject<HTMLDivElement | null>;
  /** Re-reads the DB record and resolves true only if paid === true. Also refreshes the screen's state. */
  verifyPaid: () => Promise<boolean>;
  certCode: string;
  holderName: string;
  scorePercent: number;
  roleTitle: string;
  /** Changes whenever the certificate content changes, so cached images are dropped. */
  contentKey: string;
  onContinue: () => void;
}

const btnBase = 'w-full py-3.5 text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60';

export const CertificateUnlockedActions: React.FC<Props> = ({
  cardRef,
  verifyPaid,
  certCode,
  holderName,
  scorePercent,
  roleTitle,
  contentKey,
  onContinue,
}) => {
  const [busy, setBusy] = useState<Action | null>(null);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [captionCopied, setCaptionCopied] = useState(false);
  const [showIgFallback, setShowIgFallback] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);
  // Generated images are cached so a second tap is instant (Safari needs share() right after the tap).
  const cache = useRef<{ key: string; cert?: Blob; story?: Blob }>({ key: contentKey });
  if (cache.current.key !== contentKey) cache.current = { key: contentKey };

  const caption = buildShareCaption({ scorePercent, roleTitle });
  const title = 'My Mr. Chikoo AI Certificate';

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const getCertBlob = async (): Promise<Blob> => {
    if (cache.current.cert) return cache.current.cert;
    const node = cardRef.current;
    if (!node) throw new Error('Certificate is not ready yet');
    const blob = await renderCertificatePng(node, {
      pixelRatio: 2,
      fallbackInitial: (holderName.trim()[0] || 'A').toUpperCase(),
    });
    cache.current.cert = blob;
    return blob;
  };

  const getStoryBlob = async (): Promise<Blob> => {
    if (cache.current.story) return cache.current.story;
    const story = await renderStoryPng(await getCertBlob());
    cache.current.story = story;
    return story;
  };

  /** Shared wrapper: paid gate -> spinner -> run -> error toast. */
  const run = async (action: Action, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(action);
    try {
      // PAID GATE: DB value, not React state. If not paid, do nothing (the screen re-shows the blurred paywall).
      if (!(await verifyPaid())) return;
      await fn();
    } catch (err) {
      console.warn(`[Certificate] ${action} failed:`, err);
      if (isNotAllowedError(err)) {
        showToast('Your image is ready. Tap the button once more to share.', 'ok');
      } else {
        showToast(
          action === 'download'
            ? "Couldn't save your certificate. Please try again."
            : "Couldn't prepare your image. Please try again.",
          'err'
        );
      }
    } finally {
      setBusy(null);
    }
  };

  const handleDownload = () =>
    run('download', async () => {
      const blob = await getCertBlob();
      downloadBlob(blob, certificateFileName(certCode));
      trackEvent('certificate_download', { certCode });
      showToast('Saved! Check your downloads');
    });

  const handleShare = () =>
    run('share', async () => {
      const blob = await getCertBlob();
      const outcome = await shareFile({ blob, filename: certificateFileName(certCode), title, text: caption });
      if (outcome === 'cancelled') return;
      if (outcome === 'shared') {
        trackEvent('certificate_share', { certCode, mode: 'file' });
      } else if (outcome === 'text-only') {
        trackEvent('certificate_share', { certCode, mode: 'text' });
        showToast('Shared the link. To share the image, tap Download Certificate.');
      } else {
        // No Web Share at all (desktop): save the image and copy the caption.
        downloadBlob(blob, certificateFileName(certCode));
        await copyText(caption);
        trackEvent('certificate_share', { certCode, mode: 'download' });
        showToast('Saved! Caption copied too.');
      }
    });

  const handleStory = () =>
    run('story', async () => {
      const story = await getStoryBlob();
      const name = storyFileName(certCode);
      // Honest note: no web API posts straight into Instagram Stories. With a file-capable share sheet the person
      // picks Instagram -> Story; otherwise we fall back to download + copied caption + instructions.
      // TODO(native): on Capacitor, Share.share({ files:[uri] }) and optionally the instagram-stories:// deep link.
      if (canShareImageFiles(story, name)) {
        const outcome = await shareFile({ blob: story, filename: name, title, text: caption });
        if (outcome === 'cancelled') return;
        if (outcome === 'shared') {
          trackEvent('certificate_story_share', { certCode, mode: 'sheet' });
          return;
        }
      }
      downloadBlob(story, name);
      await copyText(caption);
      trackEvent('certificate_story_share', { certCode, mode: 'fallback' });
      setShowIgFallback(true);
    });

  const handleCopyCaption = async () => {
    const ok = await copyText(caption);
    if (ok) {
      setCaptionCopied(true);
      window.setTimeout(() => setCaptionCopied(false), 2000);
    } else {
      showToast("Couldn't copy. Please select the text and copy it.", 'err');
    }
  };

  const spinner = (a: Action, icon: React.ReactNode) =>
    busy === a ? <Loader2 size={16} className="animate-spin" /> : icon;

  return (
    <div className="space-y-3">
      <button type="button" onClick={handleDownload} disabled={!!busy} className={`${btnBase} btn-3d btn-3d-blue`}>
        {spinner('download', <Download size={16} />)} Download Certificate
      </button>
      <button
        type="button"
        onClick={handleStory}
        disabled={!!busy}
        className={`${btnBase} rounded-2xl text-white bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 shadow-md`}
      >
        {spinner('story', <Instagram size={16} />)} Share to Instagram Story
      </button>
      <button
        type="button"
        onClick={handleShare}
        disabled={!!busy}
        className={`${btnBase} rounded-2xl bg-white text-[#172033] border-2 border-slate-200`}
      >
        {spinner('share', <Share2 size={16} />)} Share
      </button>

      {/* Caption (read-only) */}
      <div className="rounded-2xl bg-white border-2 border-slate-100 p-3 space-y-2">
        <p className="text-xs font-semibold text-slate-600 leading-relaxed select-text">{caption}</p>
        <button
          type="button"
          onClick={handleCopyCaption}
          className="text-xs font-black uppercase tracking-wider text-indigo-600 flex items-center gap-1.5 cursor-pointer"
        >
          {captionCopied ? <Check size={14} /> : <Copy size={14} />} {captionCopied ? 'Copied!' : 'Copy caption'}
        </button>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="w-full btn-3d btn-3d-blue py-4 text-base font-black uppercase tracking-wider flex items-center justify-center gap-2"
      >
        Continue to App <ArrowRight size={18} />
      </button>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[1100] max-w-[90vw] px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold text-white ${
              toast.kind === 'err' ? 'bg-rose-500' : 'bg-[#172033]'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instagram fallback */}
      <AnimatePresence>
        {showIgFallback && (
          <motion.div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Story image saved"
              initial={{ scale: 0.85, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl p-7 text-center space-y-4"
            >
              <p className="text-sm font-bold text-[#172033] leading-relaxed">
                Image saved &amp; caption copied. Open Instagram → Story → add the image.
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setShowIgFallback(false)}
                className="w-full btn-3d btn-3d-blue py-3 text-sm font-black uppercase tracking-wider"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CertificateUnlockedActions;
