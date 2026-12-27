/** 'shared' = the phone's share list was used, 'saved' = this browser has none, so the picture was downloaded. */
export type ShareResult = 'shared' | 'saved' | 'closed';

export function savePicture(file: File) {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** A web page cannot open "WhatsApp status" or "Instagram story" directly. The phone's share list offers both. */
export async function sharePicture(file: File, nav: Pick<Navigator, 'share' | 'canShare'> = navigator, save = savePicture): Promise<ShareResult> {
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
  save(file);
  return 'saved';
}
