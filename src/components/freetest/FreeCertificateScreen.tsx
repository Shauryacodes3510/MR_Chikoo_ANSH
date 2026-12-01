import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, MessageCircle, RotateCcw, Rocket } from 'lucide-react';
import { ScaledCertificate, type CertificateCardData } from '../certificate/CertificateCard';
import { roleInfoForScore } from '../../lib/certificate';
import { renderCertificatePng, certificateFileName } from '../../lib/certificateExport';
import {
  buildShareCaption,
  copyText,
  downloadBlob,
  isNotAllowedError,
  shareFile,
  whatsappTextUrl,
} from '../../lib/certificateShare';
import type { FreeCertificate } from '../../lib/freeCertificate';

interface FreeCertificateScreenProps {
  certificate: FreeCertificate;
  /** End button: start a new test (new name / number / class allowed). */
  onRetest: () => void;
  /** End button: go to the learning app. */
  onGoToApp: () => void;
}

type Action = 'download' | 'share';

const FOCUS = 'focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40';
const BTN =
  `min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] px-5 text-base font-black ` +
  `transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer ${FOCUS}`;

/** The screen text uses plain icons, so drop the emoji the shared role lines end with. */
const stripTrailingEmoji = (text: string) => text.replace(/\s*\p{Extended_Pictographic}+\s*$/u, '').trim();

/**
 * Free certificate screen: no photo, no price, no sign-in.
 * Shows the real certificate, Download (PNG), Share on WhatsApp, then the two end buttons.
 */
export const FreeCertificateScreen: React.FC<FreeCertificateScreenProps> = ({ certificate, onRetest, onGoToApp }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const cache = useRef<{ code: string; blob?: Blob }>({ code: certificate.certCode });
  if (cache.current.code !== certificate.certCode) cache.current = { code: certificate.certCode };

  const [busy, setBusy] = useState<Action | null>(null);
  const [message, setMessage] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  const role = roleInfoForScore(certificate.scorePercent);
  const data: CertificateCardData = useMemo(
    () => ({
      name: certificate.holderName,
      classLevel: certificate.classLevel,
      scorePercent: certificate.scorePercent,
      certCode: certificate.certCode,
      issuedAtIso: certificate.createdAt,
    }),
    [certificate],
  );
  const caption = buildShareCaption({
    scorePercent: certificate.scorePercent,
    roleTitle: role.title,
    certCode: certificate.certCode,
  });

  const getBlob = useCallback(async (): Promise<Blob> => {
    if (cache.current.blob) return cache.current.blob;
    const node = cardRef.current;
    if (!node) throw new Error('Certificate is not ready yet');
    const blob = await renderCertificatePng(node, { pixelRatio: 2 });
    cache.current.blob = blob;
    return blob;
  }, []);

  // Make the PNG in the background, so Share can open the phone's share sheet right after the tap
  // (iOS Safari rejects share() when the tap and the call are separated by a slow render).
  useEffect(() => {
    const t = window.setTimeout(() => {
      getBlob().catch(() => {});
    }, 900);
    return () => window.clearTimeout(t);
  }, [getBlob]);

  const run = async (action: Action, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(action);
    setMessage(null);
    try {
      await fn();
    } catch (err) {
      console.warn(`[FreeCertificate] ${action} failed:`, err);
      if (isNotAllowedError(err)) {
        setMessage({ text: 'Your image is ready. Tap the button once more to share.', kind: 'ok' });
      } else {
        setMessage({
          text:
            action === 'download'
              ? "Couldn't save your certificate. Please try again."
              : "Couldn't prepare your image. Please try again.",
          kind: 'err',
        });
      }
    } finally {
      setBusy(null);
    }
  };

  const handleDownload = () =>
    run('download', async () => {
      const blob = await getBlob();
      downloadBlob(blob, certificateFileName(certificate.certCode));
      setMessage({ text: 'Saved! Check your downloads.', kind: 'ok' });
    });

  const handleShare = () =>
    run('share', async () => {
      const blob = await getBlob();
      const filename = certificateFileName(certificate.certCode);
      const outcome = await shareFile({ blob, filename, title: 'My Mr. Chikoo AI Certificate', text: caption });
      if (outcome === 'cancelled' || outcome === 'shared') return;
      if (outcome === 'text-only') {
        setMessage({ text: 'Shared the link. To send the image, tap Download certificate.', kind: 'ok' });
        return;
      }
      // No share sheet (desktop): save the image, copy the caption and open WhatsApp with the text.
      downloadBlob(blob, filename);
      await copyText(caption);
      const win = window.open(whatsappTextUrl(caption), '_blank', 'noopener,noreferrer');
      setMessage({
        text: win ? 'Image saved. Attach it in WhatsApp.' : 'Image saved and caption copied. Open WhatsApp and attach it.',
        kind: 'ok',
      });
    });

  return (
    <main className="min-h-full w-full px-4 py-6 sm:px-6 flex justify-center">
      <div className="w-full max-w-xl space-y-5">
        <header className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-[#172033]">Your free certificate is ready</h1>
          <p className="text-base font-semibold text-[#172033]/80">
            {certificate.holderName}, you scored {certificate.correctCount}/{certificate.totalQuestions}.
          </p>
        </header>

        <section aria-label="Certificate">
          <ScaledCertificate data={data} cardRef={cardRef} />
        </section>

        <p className="text-center text-base font-semibold text-[#172033]">{stripTrailingEmoji(role.screenLine)}</p>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!!busy}
            className={`${BTN} bg-[#2563EB] text-white shadow-[3px_3px_0px_#172033] hover:-translate-y-0.5`}
          >
            {busy === 'download' ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-5 h-5" aria-hidden="true" />
            )}
            Download certificate
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!!busy}
            className={`${BTN} bg-[#25D366] text-[#172033] shadow-[3px_3px_0px_#172033] hover:-translate-y-0.5`}
          >
            {busy === 'share' ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
            )}
            Share on WhatsApp
          </button>
          <div aria-live="polite" className="min-h-[24px]">
            {message && (
              <p
                role={message.kind === 'err' ? 'alert' : 'status'}
                className={`text-sm font-bold text-center ${message.kind === 'err' ? 'text-[#B3261E]' : 'text-[#172033]'}`}
              >
                {message.text}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 pt-1 pb-6">
          <button
            type="button"
            onClick={onGoToApp}
            className={`${BTN} bg-[#FBBC05] text-[#172033] shadow-[3px_3px_0px_#172033] hover:-translate-y-0.5`}
          >
            <Rocket className="w-5 h-5" aria-hidden="true" />
            Learn app mein jao
          </button>
          <button
            type="button"
            onClick={onRetest}
            className={`${BTN} bg-white text-[#172033] shadow-[3px_3px_0px_#172033] hover:-translate-y-0.5`}
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            Retest
          </button>
        </div>
      </div>
    </main>
  );
};

export default FreeCertificateScreen;
