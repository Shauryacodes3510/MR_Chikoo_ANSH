/** 'shared' = handed to another app, 'saved' = downloaded instead, 'missing' = that app is not on this phone. */
export type ShareResult = 'shared' | 'saved' | 'closed' | 'missing';
export type ShareTarget = 'instagram_story' | 'whatsapp' | 'any';

/** Only inside the Volunteers Android app (Volunteers_Android/.../ShareBridge.kt). */
interface ShareBridge {
  share(target: ShareTarget, name: string, mime: string, base64: string): string;
  save(name: string, mime: string, base64: string): string;
}
declare global { interface Window { ChikooShare?: ShareBridge } }

const bridge = () => (typeof window === 'undefined' ? undefined : window.ChikooShare);
/** True in the Android app, where a story button opens Instagram or WhatsApp itself. */
export const sharesDirectly = () => !!bridge();

async function base64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}
const mime = (file: File) => file.type.split(';')[0];

/** False when the file could not be saved. */
export async function saveFile(file: File, app = bridge()): Promise<boolean> {
  if (app) return app.save(file.name, mime(file), await base64(file)) !== 'error';
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

/** A web page can only open the phone's share list. The Android app opens the chosen app directly. */
export async function sharePicture(file: File, target: ShareTarget = 'any', nav: Pick<Navigator, 'share' | 'canShare'> = navigator, save = saveFile, app = bridge()): Promise<ShareResult> {
  if (app) {
    const result = app.share(target, file.name, mime(file), await base64(file));
    if (result === 'opened') return 'shared';
    if (result === 'missing') return 'missing';
  } else {
    // Only the picture: with a text next to it, some apps leave the picture out.
    const data = { files: [file] };
    if (nav.canShare?.(data)) {
      try {
        await nav.share(data);
        return 'shared';
      } catch (err: any) {
        if (err?.name === 'AbortError') return 'closed';
      }
    }
  }
  if (!(await save(file))) throw new Error('could not save');
  return 'saved';
}
