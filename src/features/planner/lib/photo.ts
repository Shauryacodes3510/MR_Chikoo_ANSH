const MAX_BYTES = 600 * 1024;
const MAX_SIDE = 900;

/** Draws the photo again as a small JPEG. The new picture has no location or camera data. */
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let side = MAX_SIDE;
    for (let round = 0; round < 4; round += 1) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.75, 0.62, 0.5]) {
        const data = canvas.toDataURL('image/jpeg', quality);
        // The whole data URL counts, so the server's limit fits either way of measuring.
        if (data.startsWith('data:image/jpeg') && data.length <= MAX_BYTES) return data;
      }
      side = Math.round(side * 0.75);
    }
    throw new Error('too big');
  } finally {
    URL.revokeObjectURL(url);
  }
}
