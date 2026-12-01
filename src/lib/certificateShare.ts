import { CERTIFICATE_VERIFY_BASE } from './certificate';

/**
 * Certificate share helpers (Patch 4). The caption builder is pure (no DOM) so the APK build can reuse it.
 *
 * TODO(native): the repo has capacitor.config.json but @capacitor/* is NOT installed. When the APK build adds
 * @capacitor/filesystem + @capacitor/share, branch on `window.Capacitor?.isNativePlatform?.()` in
 * downloadBlob() / shareFile(): write the PNG to the Cache dir, then Share.share({ files: [uri] }).
 * Until then native/TWA builds use the web paths below (Chrome-based TWAs support Web Share with files).
 */

export const CERTIFICATE_SHARE_URL = CERTIFICATE_VERIFY_BASE; // https://mrchikoo.com

export interface CaptionInput {
  scorePercent: number;
  /** e.g. "AI Maker" (RoleInfo.title) */
  roleTitle: string;
  /** Free test certificate: adds the public verify link and says the challenge is free. */
  certCode?: string;
}

export function buildShareCaption({ scorePercent, roleTitle, certCode }: CaptionInput): string {
  if (certCode) {
    return (
      `I just scored ${scorePercent}% on the AI Skills Test with Mr. Chikoo and became an ${roleTitle}! ` +
      `Verify my certificate: ${CERTIFICATE_SHARE_URL}/verify/${encodeURIComponent(certCode)} ` +
      `Take the free AI Challenge at ${CERTIFICATE_SHARE_URL} ` +
      `#ChikooAI #AISkills #MrChikoo`
    );
  }
  return (
    `I just scored ${scorePercent}% on the AI Skills Test with Mr. Chikoo and became an ${roleTitle}! ` +
    `Want your own AI Certificate? Take the AI Challenge at ${CERTIFICATE_SHARE_URL} ` +
    `#ChikooAI #AISkills #MrChikoo`
  );
}

export const isAbortError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { name?: string }).name === 'AbortError';

export const isNotAllowedError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { name?: string }).name === 'NotAllowedError';

/** Web/PWA download: object URL + <a download>, revoked afterwards. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** wa.me link that opens WhatsApp with the caption ready to send (text only; WhatsApp cannot attach files from a link). */
export const whatsappTextUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (_) {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'cancelled' | 'text-only' | 'unsupported';

/**
 * Opens the OS share sheet with the PNG attached.
 * - 'cancelled'   : user closed the sheet (AbortError) -> show nothing.
 * - 'text-only'   : files not supported, shared caption + link only (caller should offer Download).
 * - 'unsupported' : no Web Share at all (caller falls back to download + copy).
 * Throws for real errors (including NotAllowedError when the tap's user-activation expired).
 */
export async function shareFile(opts: {
  blob: Blob;
  filename: string;
  title: string;
  text: string;
}): Promise<ShareOutcome> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return 'unsupported';
  const file = new File([opts.blob], opts.filename, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text: opts.text, title: opts.title });
      return 'shared';
    }
    await navigator.share({ text: opts.text, title: opts.title, url: CERTIFICATE_SHARE_URL });
    return 'text-only';
  } catch (err) {
    if (isAbortError(err)) return 'cancelled';
    throw err;
  }
}

/** Can this browser share image files through the OS sheet? (used to pick the Instagram path) */
export function canShareImageFiles(sample: Blob, filename: string): boolean {
  try {
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    return navigator.canShare({ files: [new File([sample], filename, { type: 'image/png' })] });
  } catch (_) {
    return false;
  }
}
