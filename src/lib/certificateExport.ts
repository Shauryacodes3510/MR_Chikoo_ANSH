import { toBlob } from 'html-to-image';

/**
 * Certificate image export (Patch 4).
 *
 * - renderCertificatePng(): renders the REAL <CertificateCard> DOM node at its native 1224x1284 size.
 *   html-to-image clones only the node itself, so the CSS scale()/blur() that ScaledCertificate puts on
 *   its wrapper never reach the output. We still pass an explicit width/height and neutralise
 *   transform/filter on the clone, in case the node is ever moved under a styled parent.
 * - renderStoryPng(): composes a 1080x1920 Instagram-Story image from the certificate PNG.
 *
 * The free certificate has no photo and no payment step. The old paid flow (CertificateUnlockedActions) still checks
 * the paid state before calling these. Nothing here talks to the network except fetching a cross-origin image
 * (only the legacy photo; the mascot and QR are local), which falls back to initials on failure.
 */

export const STORY_W = 1080;
export const STORY_H = 1920;

export const certificateFileName = (certCode: string) => `chikoo-certificate-${certCode}.png`;
export const storyFileName = (certCode: string) => `chikoo-story-${certCode}.png`;

export interface RenderOptions {
  /** Default 2 -> 2448x2568 output. */
  pixelRatio?: number;
  /** Letter shown if the profile photo cannot be loaded for export. */
  fallbackInitial?: string;
}

/* ── helpers ──────────────────────────────────────────────────────────────── */

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error || new Error('read failed'));
    r.readAsDataURL(blob);
  });
}

async function waitForImage(img: HTMLImageElement) {
  if (!img.complete) {
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      setTimeout(done, 5000); // never hang the export
    });
  }
  try {
    await img.decode();
  } catch (_) {
    /* broken images are handled by the caller's fallback */
  }
}

const isCrossOrigin = (src: string) => {
  try {
    return new URL(src, window.location.href).origin !== window.location.origin;
  } catch (_) {
    return false;
  }
};

/**
 * Cross-origin photos (e.g. Google avatars) can taint the export. Pre-fetch them with CORS, swap the data URL in
 * for the export only, and return a function that restores the original DOM. If the fetch fails we hide the image
 * and show the initials avatar instead (never export a broken image).
 */
async function prepareImagesForExport(node: HTMLElement, fallbackInitial: string): Promise<() => void> {
  const undo: Array<() => void> = [];
  const imgs = Array.from(node.querySelectorAll('img'));

  for (const img of imgs) {
    const src = img.currentSrc || img.src;
    if (!src || src.startsWith('data:') || !isCrossOrigin(src)) continue;

    // Already failed to load on screen -> the card itself would show initials; nothing to do.
    if (img.complete && img.naturalWidth === 0) continue;

    const originalSrc = img.getAttribute('src');
    try {
      const res = await fetch(src, { mode: 'cors' });
      if (!res.ok) throw new Error(`photo fetch ${res.status}`);
      const dataUrl = await blobToDataUrl(await res.blob());
      img.setAttribute('src', dataUrl);
      await waitForImage(img);
      if (img.naturalWidth === 0) throw new Error('photo did not decode');
      undo.push(() => {
        if (originalSrc !== null) img.setAttribute('src', originalSrc);
      });
    } catch (err) {
      console.warn('[CertificateExport] photo unavailable for export, using initials:', err);
      if (originalSrc !== null) img.setAttribute('src', originalSrc);
      const prevDisplay = img.style.display;
      img.style.display = 'none';
      const span = document.createElement('span');
      span.textContent = fallbackInitial;
      span.setAttribute('style', 'font-size:120px;font-weight:800;color:#8B5CF6;');
      img.parentElement?.appendChild(span);
      undo.push(() => {
        span.remove();
        img.style.display = prevDisplay;
      });
    }
  }
  return () => undo.reverse().forEach((fn) => fn());
}

/**
 * The QR code is generated asynchronously and the mascot is a normal <img>. A PNG taken before they are ready would
 * miss them, so wait (up to timeoutMs) until both are loaded. Never throws and never hangs.
 */
export async function waitForCertificateAssets(node: HTMLElement, timeoutMs = 4000): Promise<void> {
  const started = Date.now();
  const ready = () => {
    const qr = node.querySelector<HTMLImageElement>('img[data-cert-qr]');
    const mascot = node.querySelector<HTMLImageElement>('img[data-cert-mascot]');
    const qrOk = !qr || (qr.complete && qr.naturalWidth > 0);
    const mascotOk = !mascot || mascot.complete;
    return !!qr && qrOk && mascotOk;
  };
  while (!ready() && Date.now() - started < timeoutMs) {
    await new Promise((r) => setTimeout(r, 60));
  }
}

/* ── certificate PNG ──────────────────────────────────────────────────────── */

export async function renderCertificatePng(node: HTMLElement, opts: RenderOptions = {}): Promise<Blob> {
  const pixelRatio = opts.pixelRatio ?? 2;
  const width = node.offsetWidth || 1224;
  const height = node.offsetHeight || 1284;

  await document.fonts.ready;
  await waitForCertificateAssets(node);
  await Promise.all(Array.from(node.querySelectorAll('img')).map(waitForImage));

  const restore = await prepareImagesForExport(node, opts.fallbackInitial || 'A');
  try {
    const options = {
      pixelRatio,
      width,
      height,
      cacheBust: false,
      style: { transform: 'none', filter: 'none', margin: '0', top: '0', left: '0' },
    };
    // Safari / iOS quirk: images (and fonts) are often missed on the first pass -> render twice, keep the second.
    await toBlob(node, options);
    const blob = await toBlob(node, options);
    if (!blob) throw new Error('Could not render the certificate image');
    return blob;
  } finally {
    restore();
  }
}

/* ── story image (1080x1920) ──────────────────────────────────────────────── */

async function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Renders the BFF seal through html-to-image so its Nunito text keeps the bundled font. Returns null on failure. */
async function renderBffTag(size: number): Promise<HTMLImageElement | null> {
  try {
    const [{ createRoot }, { flushSync }, React, { ChikooBffTag }] = await Promise.all([
      import('react-dom/client'),
      import('react-dom'),
      import('react'),
      import('../components/ChikooBffTag'),
    ]);
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:-99999px;top:0;width:${size}px;height:${size}px;pointer-events:none;`;
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      flushSync(() => root.render(React.createElement(ChikooBffTag, { size })));
      // the host sits off-screen; html-to-image clones its inline style, so reset the position for the render
      const opts = { pixelRatio: 2, width: size, height: size, cacheBust: false, style: { position: 'static', left: '0', top: '0' } };
      await toBlob(host, opts);
      const blob = await toBlob(host, opts);
      return blob ? await blobToImage(blob) : null;
    } finally {
      root.unmount();
      host.remove();
    }
  } catch (err) {
    console.warn('[CertificateExport] BFF tag render failed, story will use text only:', err);
    return null;
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderStoryPng(certificatePng: Blob): Promise<Blob> {
  await document.fonts.ready;
  try {
    await document.fonts.load("900 56px 'Nunito'");
  } catch (_) {}

  const cert = await blobToImage(certificatePng);
  const tag = await renderBffTag(210);

  const canvas = document.createElement('canvas');
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported');

  // purple -> soft cream
  const bg = ctx.createLinearGradient(0, 0, 0, STORY_H);
  bg.addColorStop(0, '#5B2BD1');
  bg.addColorStop(0.45, '#9B7BEF');
  bg.addColorStop(1, '#FFF6E3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // certificate: 92% width, centred (slightly above middle to leave room for the footer)
  const w = Math.round(STORY_W * 0.92);
  const h = Math.round((w * cert.naturalHeight) / cert.naturalWidth);
  const x = Math.round((STORY_W - w) / 2);
  const y = Math.round((STORY_H - h) / 2 - 80);
  ctx.save();
  ctx.shadowColor = 'rgba(40, 10, 110, 0.35)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, x, y, w, h, 34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, x, y, w, h, 34);
  ctx.clip();
  ctx.drawImage(cert, x, y, w, h);
  ctx.restore();

  // footer: BFF tag + mrchikoo.com
  const footerTop = y + h + 50;
  if (tag) ctx.drawImage(tag, (STORY_W - 210) / 2, footerTop, 210, 210);
  ctx.fillStyle = '#4C1FA8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "900 56px 'Nunito', system-ui, sans-serif";
  ctx.fillText('mrchikoo.com', STORY_W / 2, footerTop + (tag ? 210 + 56 : 40));

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create the story image'))), 'image/png')
  );
}
