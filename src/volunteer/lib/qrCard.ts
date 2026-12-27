import QRCode from 'qrcode';

/**
 * The picture a volunteer shares: the finished design with their own QR in its white box. Nothing else is drawn on it.
 * New design: save it under a new name (phones keep the old one), then set DESIGN and BOX.
 */
const DESIGN = '/volunteer/qr-story.webp';
const WIDTH = 1080, HEIGHT = 1920;                               // a WhatsApp or Instagram story
/** Middle of the white box and the room for the dots. The box is 410 × 377 here, the rest stays white around the QR. */
const BOX = { x: 539, y: 1565, room: 350 };

/** `text` = what is inside the QR. `picture` = Razorpay's own picture, used only when its QR could not be read. */
export type QrSource = { text: string } | { picture: HTMLImageElement };

export function loadPicture(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('picture did not load'));
    img.src = src;
  });
}

/** Reads the UPI text out of Razorpay's picture, so the QR can be drawn in our own design. */
export async function readQr(dataUrl: string): Promise<QrSource> {
  const img = await loadPicture(dataUrl);
  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  // A second size helps when the first one does not line up with the dots.
  for (const width of [Math.min(img.naturalWidth, 1200), 700]) {
    canvas.width = width;
    canvas.height = Math.round((img.naturalHeight / img.naturalWidth) * width);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const found = jsQR(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    if (found && /^upi:\/\/pay\?/i.test(found.data)) return { text: found.data };
  }
  return { picture: img };
}

/** Whole-pixel dots, dark on white, nothing on top: scans well even after WhatsApp has compressed it. */
function drawQr(g: CanvasRenderingContext2D, text: string) {
  // The level with the bigger dots wins: in a box this size that helps a camera more than error correction does.
  const [m, l] = (['M', 'L'] as const).map((errorCorrectionLevel) => QRCode.create(text, { errorCorrectionLevel }).modules);
  const dots = Math.floor(BOX.room / l.size) > Math.floor(BOX.room / m.size) ? l : m;
  const dot = Math.floor(BOX.room / dots.size);
  const x = Math.round(BOX.x - (dot * dots.size) / 2);
  const y = Math.round(BOX.y - (dot * dots.size) / 2);
  g.fillStyle = '#190b3d';
  for (let r = 0; r < dots.size; r++) for (let c = 0; c < dots.size; c++) if (dots.get(r, c)) g.fillRect(x + c * dot, y + r * dot, dot, dot);
}

export async function drawStory(qr: QrSource, demo = false): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = canvas.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  if ('text' in qr) {
    g.drawImage(await loadPicture(DESIGN), 0, 0, WIDTH, HEIGHT);
    drawQr(g, qr.text);
  } else {
    // Razorpay's card has a small QR inside. In the white box it would be too small to scan, so it is shared as it is.
    const { picture: p } = qr;
    const scale = Math.min(WIDTH / p.naturalWidth, HEIGHT / p.naturalHeight);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, WIDTH, HEIGHT);
    g.drawImage(p, (WIDTH - p.naturalWidth * scale) / 2, (HEIGHT - p.naturalHeight * scale) / 2, p.naturalWidth * scale, p.naturalHeight * scale);
  }
  if (demo) {
    g.fillStyle = '#fff'; g.fillRect(BOX.x - 60, BOX.y - 24, 120, 48);
    g.fillStyle = '#190b3d'; g.font = '800 34px sans-serif'; g.textAlign = 'center'; g.fillText('DEMO', BOX.x, BOX.y + 12);
  }
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no picture'))), 'image/png'));
}
