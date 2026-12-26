import { clamp01, defaultLabels, type BoardGoal, type BoardLabels } from './boardTypes';
import { releaseCanvas } from './canvasLoop';
import { loadBoardFonts } from './fonts';
import { loadArt } from './goalArt';
import { layoutBoard } from './layout';
import { CHIKOO_URL, STILL_TIME, paintBoard } from './paint';
import { jpegToA4Pdf } from './pdf';
import { loadPhotos, type PhotoMap } from './photos';

export interface BoardExportInput {
  goals: BoardGoal[];
  styleId: string;
  firstName: string;
  tasksDone?: number;
  /** Translated words for the picture. English when missing. */
  labels?: Partial<BoardLabels>;
}

interface Shot { w: number; h: number; top?: number; bottom?: number; badges?: boolean; progress?: boolean; photos?: boolean; mime: string; quality?: number }

function progressLabel({ tasksDone = 0, labels }: BoardExportInput): string {
  if (labels?.progress) return labels.progress;
  return tasksDone > 0 ? `${tasksDone} ${tasksDone === 1 ? 'task' : 'tasks'} done` : 'My plan is ready';
}

function toBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The picture could not be made'))), mime, quality);
  });
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas is not available');
  return [canvas, c];
}

const boardLabels = (input: BoardExportInput, progress?: boolean): BoardLabels => ({
  ...defaultLabels(input.firstName),
  ...input.labels,
  progress: progress ? progressLabel(input) : undefined,
});

async function shoot(input: BoardExportInput, shot: Shot): Promise<Blob> {
  const [photos] = await Promise.all([
    loadPhotos([CHIKOO_URL, ...(shot.photos ? input.goals.map((g) => g.photoUrl) : [])]),
    loadBoardFonts(input.styleId), loadArt(input.goals),
  ]);
  const layout = layoutBoard({ ...input, labels: boardLabels(input, shot.progress), w: shot.w, h: shot.h, top: shot.top, bottom: shot.bottom });
  const levels = input.goals.map((g) => clamp01(g.level));
  const draw = async (map: PhotoMap) => {
    const [canvas, c] = makeCanvas(shot.w, shot.h);
    try {
      paintBoard(c, layout, STILL_TIME, { levels, photos: map, badges: shot.badges });
      return await toBlob(canvas, shot.mime, shot.quality);
    } finally {
      releaseCanvas(canvas);
    }
  };
  try {
    return await draw(photos);
  } catch (err) {
    // A photo that blocks the export: use the drawn pictures.
    if (!shot.photos) throw err;
    return draw(new Map());
  }
}

/**
 * 1080 x 1920 PNG for Instagram. Text stays clear of Instagram's own bars.
 * It is made to be posted in public, so it always uses the drawn pictures, never the person's photos.
 */
export function storyBlob(input: BoardExportInput): Promise<Blob> {
  return shoot(input, { w: 1080, h: 1920, top: 0.1, bottom: 0.11, badges: true, progress: true, mime: 'image/png' });
}

/** Phone wallpaper with room for the clock. */
export function wallpaperBlob(input: BoardExportInput): Promise<Blob> {
  return shoot(input, { w: 1080, h: 2340, top: 0.2, bottom: 0.05, photos: true, mime: 'image/png' });
}

/** One A4 page to print. */
export async function a4PdfBlob(input: BoardExportInput): Promise<Blob> {
  const [w, h] = [1654, 2339];
  const jpeg = await shoot(input, { w, h, top: 0.015, photos: true, mime: 'image/jpeg', quality: 0.92 });
  return jpegToA4Pdf(new Uint8Array(await jpeg.arrayBuffer()), w, h);
}

const VIDEO_TYPES = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
export const VIDEO_SECONDS = 8;

function videoType(): string | null {
  if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement === 'undefined') return null;
  if (typeof HTMLCanvasElement.prototype.captureStream !== 'function') return null;
  return VIDEO_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}
export const canMakeVideo = (): boolean => videoType() !== null;

/**
 * An 8 second 720 x 1280 video of the board coming alive, filmed in real time.
 * null when this phone can't make one, when it is cancelled, or when the app is left while filming.
 */
export async function videoBlob(
  input: BoardExportInput, opts: { onProgress?: (share: number) => void; signal?: AbortSignal } = {}
): Promise<Blob | null> {
  const mime = videoType();
  if (!mime) return null;
  const [photos] = await Promise.all([loadPhotos([CHIKOO_URL, ...input.goals.map((g) => g.photoUrl)]), loadBoardFonts(input.styleId), loadArt(input.goals)]);
  if (opts.signal?.aborted) return null;
  return (await film(input, photos, mime, opts)) ?? (photos.size && !opts.signal?.aborted && !document.hidden ? film(input, new Map(), mime, opts) : null);
}

async function film(
  input: BoardExportInput, photos: PhotoMap, mime: string, { onProgress, signal }: { onProgress?: (share: number) => void; signal?: AbortSignal }
): Promise<Blob | null> {
  const [canvas, c] = makeCanvas(720, 1280);
  let stream: MediaStream | null = null;
  try {
    const layout = layoutBoard({ ...input, labels: boardLabels(input, true), w: 720, h: 1280, top: 0.08, bottom: 0.1 });
    const targets = input.goals.map((g) => clamp01(g.level));
    const levels = targets.map(() => 0);
    paintBoard(c, layout, 0, { levels, photos, intro: 0, badges: true });
    stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const stopped = new Promise<boolean>((resolve) => {
      recorder.onstop = () => resolve(true);
      recorder.onerror = () => resolve(false);
    });
    recorder.start(500);
    const finished = await new Promise<boolean>((resolve) => {
      const start = performance.now();
      let prev = start;
      let raf = 0;
      const end = (ok: boolean) => {
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', cancel);
        signal?.removeEventListener('abort', cancel);
        resolve(ok);
      };
      // Frames stop while the app is in the background, so the video would freeze.
      const cancel = () => (signal?.aborted || document.hidden) && end(false);
      document.addEventListener('visibilitychange', cancel);
      signal?.addEventListener('abort', cancel);
      const frame = (now: number) => {
        const time = Math.max(0, now - start) / 1000;
        const dt = Math.max(0, now - prev) / 1000;
        if (time >= VIDEO_SECONDS) return end(true);
        raf = requestAnimationFrame(frame);
        if (dt < 0.03) return;
        prev = now;
        targets.forEach((to, i) => {
          if (time > 1.2 + i * 0.17) levels[i] += (to - levels[i]) * Math.min(1, dt * 1.6);
        });
        paintBoard(c, layout, time, { levels, photos, intro: time, badges: true });
        onProgress?.(time / VIDEO_SECONDS);
      };
      raf = requestAnimationFrame(frame);
    });
    if (recorder.state !== 'inactive') recorder.stop();
    const ok = await stopped;
    return finished && ok && chunks.length ? new Blob(chunks, { type: mime.split(';')[0] }) : null;
  } catch {
    return null;
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
    releaseCanvas(canvas);
  }
}
