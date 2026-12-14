import os
import sys, numpy as np
from PIL import Image
from PIL import ImageDraw, ImageFilter
def key(src, dst, t1=40, t2=110):
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    h, w, _ = im.shape
    border = np.concatenate([im[:4].reshape(-1,3), im[-4:].reshape(-1,3), im[:, :4].reshape(-1,3), im[:, -4:].reshape(-1,3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((im - bg) ** 2).sum(-1))
    a = np.clip((d - t1) / (t2 - t1), 0, 1)
    # only key regions connected to the border (protect interior greens/pinks)
    loose = d < t2
    m = np.pad(loose, 1, constant_values=True).astype(np.uint8) * 255
    mi = Image.fromarray(m, 'L').copy(); ImageDraw.floodfill(mi, (0, 0), 128)
    conn = (np.asarray(mi) == 128)[1:-1, 1:-1]
    strict = Image.fromarray(((d < 45) * 255).astype(np.uint8), 'L').copy().filter(ImageFilter.MaxFilter(7))
    near = np.asarray(strict) > 0
    a = np.where(conn | near, a, 1.0)
    aa = np.maximum(a, 1e-3)[..., None]
    rgb = np.clip((im - (1 - aa) * bg) / aa, 0, 255)
    rgb = np.where(a[..., None] > 0.999, im, rgb)
    # despill semi-transparent pixels toward the key colour's dominant channel
    ch = int(np.argmax(bg)); others = [c for c in range(3) if c != ch]
    lim = rgb[..., others].max(-1) if ch == 1 else rgb[..., others].mean(-1)
    semi = a < 0.97
    rgb[..., ch] = np.where(semi, np.minimum(rgb[..., ch], lim), rgb[..., ch])
    # green-tinted glows (sparkles, stars, '?') -> yellow. Where the character has real greens
    # (leaves, cap) only touch bits that are detached from the main body.
    gx = (rgb[..., 1] > np.maximum(rgb[..., 0], rgb[..., 2]) + 25) & (rgb[..., 1] > 120)
    if os.path.basename(src)[:2] in ('u1', 'u3'):
        body = Image.fromarray(((a > 0.3) * 255).astype(np.uint8), 'L').copy()
        ys = np.where(a[:, w // 2] > 0.9)[0]
        ImageDraw.floodfill(body, (w // 2, int(ys.max()) - 3), 128)
        gx &= np.asarray(body) != 128
    rgb[..., 0] = np.where(gx, np.maximum(rgb[..., 0], rgb[..., 1] * 0.97), rgb[..., 0])
    out = np.dstack([rgb, a * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(dst)
    print(src, 'bg', bg.round())
for s in sys.argv[1:]:
    import os
    n = os.path.splitext(os.path.basename(s))[0]
    key(s, 'cut/' + n + '.png')
