#!/usr/bin/env python3
"""Chikoo graphics kit (Pillow): the same cards, AI brain, phone, arrows used in Lesson 1 Story 2.
Every PNG has a transparent background and is meant for the `overlays` field of a clip.

    pip install pillow
    cd reels
    python scripts/chikoo_graphics.py basics assets/fx                       # arrow, ring, qmark, scan, nodata, ai, ai_off
    python scripts/chikoo_graphics.py card assets/story2/s13_eyes.jpg "DEKHNA" yellow assets/fx/l1c1_eye.png
    python scripts/chikoo_graphics.py card <img> "LABEL" green <out.png> --crop 0.2,0.3,0.8,0.7   # crop box as fractions
    python scripts/chikoo_graphics.py textcard "Namaste = Hello" "WORDS" blue <out.png>
    python scripts/chikoo_graphics.py phone <out.png> --screen <img> --top "Google Lens" --result "Pitcher Plant!"
    python scripts/chikoo_graphics.py phone <out.png> --lock          # lock screen   (--unlock: green unlocked)

Sizes (match the layout numbers in LESSON_VIDEO_PLAYBOOK.md):
    card / textcard / nodata  324 x 404     brain (ai, ai_off)  600 x 600     ring 600 x 600
    phone 680 x 1140          arrow 120 x 150 (down)  /  arrow_right 150 x 120     qmark 260 x 320     scan 480 x 40
"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FONT = os.path.join(ROOT, 'assets', 'fonts', 'Poppins-Bold.ttf')
COLORS = {'yellow': (255, 212, 59), 'blue': (124, 224, 255), 'green': (140, 240, 140),
          'red': (255, 107, 107), 'white': (255, 255, 255)}
INK = (26, 26, 26)


def F(size):
    return ImageFont.truetype(FONT, size)


def _fit_label(d, text, max_w, start=40):
    size = start
    while size > 20 and d.textlength(text, font=F(size)) > max_w:
        size -= 2
    return F(size)


def _square(im, crop=None):
    w, h = im.size
    if crop:
        x0, y0, x1, y1 = crop
        im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
        w, h = im.size
    s = min(w, h)
    return im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))


def _card_frame(inner, label, color, size=300):
    W, H = size + 24, size + 24 + 80
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, W - 1, H - 1), 36, fill=(255, 255, 255, 255))
    m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, size - 1, size - 1), 26, fill=255)
    c.paste(inner.resize((size, size)).convert('RGB'), (12, 12), m)
    d.rounded_rectangle((12, size + 20, W - 12, H - 12), 20, fill=COLORS.get(color, color))
    f = _fit_label(d, label, W - 48)
    tw = d.textlength(label, font=f)
    d.text(((W - tw) / 2, size + 20 + (60 - f.size) / 2 - 4), label, font=f, fill=INK)
    return c


def card(src, label, color, out, crop=None):
    _card_frame(_square(Image.open(src).convert('RGB'), crop), label, color).save(out)


def textcard(big, label, color, out):
    size = 300
    inner = Image.new('RGB', (size, size), (30, 50, 110)); d = ImageDraw.Draw(inner)
    words = big.split(' '); lines = []; cur = ''
    f = F(52)
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) > size - 40 and cur:
            lines.append(cur); cur = w
        else:
            cur = t
    lines.append(cur)
    y = (size - len(lines) * 66) / 2
    for ln in lines:
        tw = d.textlength(ln, font=f); d.text(((size - tw) / 2, y), ln, font=f, fill=(255, 255, 255)); y += 66
    _card_frame(inner, label, color).save(out)


def brain(out, off=False, label=None):
    R = 440
    c = Image.new('RGBA', (R + 160, R + 160), (0, 0, 0, 0))
    if not off:
        g = Image.new('RGBA', c.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse((40, 40, R + 120, R + 120), fill=(80, 220, 255, 200))
        c.alpha_composite(g.filter(ImageFilter.GaussianBlur(35)))
    d = ImageDraw.Draw(c)
    fill, line, txt = ((70, 70, 78, 255), (140, 140, 150, 255), (150, 150, 160)) if off else \
        ((20, 40, 90, 255), (124, 224, 255, 255), (255, 255, 255))
    d.ellipse((80, 80, R + 80, R + 80), fill=fill, outline=line, width=12)
    if not off:
        for k in range(6):
            a = k * math.pi / 3; x = 80 + R / 2 + 150 * math.cos(a); y = 80 + R / 2 + 150 * math.sin(a)
            d.ellipse((x - 12, y - 12, x + 12, y + 12), fill=(124, 224, 255, 255))
    f = F(170); tw = d.textlength('AI', font=f); d.text(((c.width - tw) / 2, 80 + R / 2 - 130), 'AI', font=f, fill=txt)
    lab = label or ('DABBA :(' if off else 'DIMAAG')
    f = F(48 if off else 40); tw = d.textlength(lab, font=f)
    d.text(((c.width - tw) / 2, 80 + R / 2 + 70), lab, font=f, fill=(255, 140, 140) if off else (124, 224, 255))
    if off:
        d.text((R + 40, 40), 'z', font=F(60), fill=(230, 230, 240)); d.text((R + 80, 0), 'Z', font=F(80), fill=(230, 230, 240))
    c.save(out)


def ring(out):
    R = 440
    r = Image.new('RGBA', (R + 160, R + 160), (0, 0, 0, 0))
    ImageDraw.Draw(r).ellipse((50, 50, R + 110, R + 110), outline=(255, 230, 120, 255), width=16)
    r.filter(ImageFilter.GaussianBlur(4)).save(out)


def arrow(out, right=False):
    a = Image.new('RGBA', (120, 150), (0, 0, 0, 0)); d = ImageDraw.Draw(a)
    d.rectangle((44, 0, 76, 90), fill=(255, 255, 255, 255)); d.polygon([(10, 80), (110, 80), (60, 148)], fill=(255, 255, 255, 255))
    (a.rotate(90, expand=True) if right else a).save(out)


def qmark(out):
    q = Image.new('RGBA', (260, 320), (0, 0, 0, 0))
    ImageDraw.Draw(q).text((20, -40), '?', font=F(280), fill=(255, 212, 59), stroke_width=10, stroke_fill=INK)
    q.save(out)


def scan(out):
    s = Image.new('RGBA', (480, 40), (0, 0, 0, 0)); g = Image.new('RGBA', s.size, (0, 0, 0, 0))
    ImageDraw.Draw(g).rectangle((0, 14, 479, 26), fill=(124, 255, 200, 230))
    s.alpha_composite(g.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(s).rectangle((0, 18, 479, 22), fill=(220, 255, 240, 255)); s.save(out)


def nodata(out):
    W, H = 324, 404
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, W - 1, H - 1), 36, fill=(255, 255, 255, 60), outline=(255, 255, 255, 200), width=6)
    f = F(200); tw = d.textlength('?', font=f); d.text(((W - tw) / 2, 20), '?', font=f, fill=(255, 255, 255, 220))
    d.rounded_rectangle((12, 320, W - 12, H - 12), 20, fill=COLORS['red'])
    f = F(38); t = 'NO DATA'; tw = d.textlength(t, font=f); d.text(((W - tw) / 2, 328), t, font=f, fill=INK)
    c.save(out)


def _lock(d, cx, cy, s, open_, col):
    w = int(s * 0.22)
    d.rounded_rectangle((cx - s, cy, cx + s, cy + int(1.5 * s)), int(s * 0.25), fill=col)
    off = int(s * 0.9) if open_ else 0
    d.arc((cx - int(s * .75) + off, cy - int(1.3 * s), cx + int(s * .75) + off, cy + int(.2 * s)), 180, 360, fill=col, width=w)
    d.line((cx - int(s * .75) + w // 2 + off, cy - int(.55 * s), cx - int(s * .75) + w // 2 + off, cy + 5), fill=col, width=w)
    if not open_:
        d.line((cx + int(s * .75) - w // 2, cy - int(.55 * s), cx + int(s * .75) - w // 2, cy + 5), fill=col, width=w)
    d.ellipse((cx - int(s * .18), cy + int(.5 * s), cx + int(s * .18), cy + int(.86 * s)), fill=(20, 30, 60))


def phone(out, screen=None, top='', result=None, lock=None):
    """680x1140 phone. screen: image shown in a circle (portrait) or full photo; lock: 'lock' | 'open'."""
    PW, PH = 600, 1060
    c = Image.new('RGBA', (PW + 80, PH + 80), (0, 0, 0, 0))
    sh = Image.new('RGBA', c.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((40, 50, PW + 40, PH + 50), 80, fill=(0, 0, 0, 150))
    c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(20)))
    d = ImageDraw.Draw(c); d.rounded_rectangle((40, 40, PW + 40, PH + 40), 80, fill=(25, 25, 35))
    sx0, sy0, sx1, sy1 = 62, 62, PW + 18, PH + 18
    scr = Image.new('RGB', (sx1 - sx0, sy1 - sy0)); sd = ImageDraw.Draw(scr)
    for y in range(scr.height):
        t = y / scr.height; sd.line((0, y, scr.width, y), fill=(int(20 + 30 * t), int(40 + 40 * t), int(90 + 60 * t)))
    if screen:
        ph = _square(Image.open(screen).convert('RGB')).resize((scr.width - 40, scr.width - 40))
        m = Image.new('L', ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 30, fill=255)
        scr.paste(ph, (20, 230), m)
    if lock:
        col = (120, 235, 120) if lock == 'open' else (255, 255, 255)
        _lock(sd, scr.width // 2, 95, 48, lock == 'open', col)
        top = top or ('UNLOCKED!' if lock == 'open' else 'LOCKED')
    if top:
        f = _fit_label(sd, top, scr.width - 40, 46); tw = sd.textlength(top, font=f)
        sd.text(((scr.width - tw) / 2, 200 if lock else 150), top, font=f, fill=(255, 255, 255))
    if result:
        f = _fit_label(sd, result, scr.width - 90, 46); tw = sd.textlength(result, font=f)
        y = scr.height - 190
        sd.rounded_rectangle(((scr.width - tw) / 2 - 30, y - 14, (scr.width + tw) / 2 + 30, y + f.size + 22), 34, fill=COLORS['green'])
        sd.text(((scr.width - tw) / 2, y), result, font=f, fill=INK)
    mm = Image.new('L', scr.size, 0); ImageDraw.Draw(mm).rounded_rectangle((0, 0, scr.width - 1, scr.height - 1), 62, fill=255)
    c.paste(scr, (sx0, sy0), mm)
    d.rounded_rectangle((PW // 2 - 50, 58, PW // 2 + 130, 92), 17, fill=(25, 25, 35))
    c.save(out)


def basics(folder):
    os.makedirs(folder, exist_ok=True)
    j = lambda n: os.path.join(folder, n)
    arrow(j('arrow.png')); arrow(j('arrow_right.png'), right=True); ring(j('ring.png')); qmark(j('qmark.png'))
    scan(j('scan.png')); nodata(j('nodata.png')); brain(j('ai.png')); brain(j('ai_off.png'), off=True)
    print('basics ->', folder)


def _opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__); sys.exit(1)
    cmd = a[0]
    if cmd == 'basics':
        basics(a[1])
    elif cmd == 'card':
        crop = tuple(float(x) for x in _opt('--crop').split(',')) if _opt('--crop') else None
        card(a[1], a[2], a[3], a[4], crop); print('card ->', a[4])
    elif cmd == 'textcard':
        textcard(a[1], a[2], a[3], a[4]); print('textcard ->', a[4])
    elif cmd == 'brain':
        brain(a[1], off='--off' in a); print('brain ->', a[1])
    elif cmd == 'phone':
        lock = 'lock' if '--lock' in a else 'open' if '--unlock' in a else None
        phone(a[1], screen=_opt('--screen'), top=_opt('--top', ''), result=_opt('--result'), lock=lock); print('phone ->', a[1])
    else:
        print(__doc__)
