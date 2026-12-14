#!/usr/bin/env python3
"""Build scenes 10 & 11 using ONLY the official Mr. Chikoo mascot cutouts and MacBook asset."""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
W, H = 1080, 1920
OUT_DIR = os.path.join(ROOT, 'assets', 'doraemon_pm')
os.makedirs(OUT_DIR, exist_ok=True)


def radial_sunburst(c1, c2, rays=24):
    img = Image.new('RGB', (W, H), c1)
    draw = ImageDraw.Draw(img)
    cx, cy = W // 2, int(H * 0.44)
    radius = 2200
    for i in range(rays):
        a0 = (2 * math.pi * i) / rays
        a1 = (2 * math.pi * (i + 0.5)) / rays
        pts = [
            (cx, cy),
            (cx + radius * math.cos(a0), cy + radius * math.sin(a0)),
            (cx + radius * math.cos(a1), cy + radius * math.sin(a1)),
        ]
        draw.polygon(pts, fill=c2)
    return img.convert('RGBA')


def add_glow(base, cx, cy, r, color):
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    g = g.filter(ImageFilter.GaussianBlur(70))
    return Image.alpha_composite(base, g)


def paste_centered(base, asset_path, target_w, cy):
    im = Image.open(asset_path).convert('RGBA')
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    ratio = target_w / im.width
    nh = int(im.height * ratio)
    im = im.resize((target_w, nh), Image.Resampling.LANCZOS)
    x = (W - target_w) // 2
    y = int(cy - nh // 2)
    base.alpha_composite(im, (x, y))
    return base


def main():
    # Scene 10: Chikoo Grand Intro (blue-gold sunburst + official tada.png mascot)
    bg10 = radial_sunburst((14, 34, 88), (24, 62, 148), rays=24)
    bg10 = add_glow(bg10, W // 2, int(H * 0.46), 360, (124, 224, 255, 180))
    tada = os.path.join(ROOT, 'assets', 'promo', 'poses', 'tada.png')
    if not os.path.exists(tada):
        tada = os.path.join(ROOT, 'assets', 'mascot', 'still.webp')
    bg10 = paste_centered(bg10, tada, 760, int(H * 0.47))
    bg10.convert('RGB').save(os.path.join(OUT_DIR, 's10_chikoo_intro.png'))

    # Scene 11: Chikoo CTA + MacBook (vibrant purple-blue sunburst + present.png + macbook-neo.webp)
    bg11 = radial_sunburst((26, 20, 74), (48, 36, 128), rays=24)
    bg11 = add_glow(bg11, W // 2, int(H * 0.42), 380, (255, 212, 59, 170))
    present = os.path.join(ROOT, 'assets', 'promo', 'poses', 'present.png')
    if not os.path.exists(present):
        present = os.path.join(ROOT, 'assets', 'mascot', 'wink.webp')
    bg11 = paste_centered(bg11, present, 720, int(H * 0.42))

    mac = os.path.join(ROOT, '..', 'public', 'gifts', 'macbook-neo.webp')
    if os.path.exists(mac):
        mac_im = Image.open(mac).convert('RGBA')
        mw = 440
        mh = int(mac_im.height * (mw / mac_im.width))
        mac_im = mac_im.resize((mw, mh), Image.Resampling.LANCZOS)
        # White rounded card behind MacBook so it pops cleanly
        card = Image.new('RGBA', (mw + 40, mh + 40), (0, 0, 0, 0))
        ImageDraw.Draw(card).rounded_rectangle((0, 0, mw + 39, mh + 39), 36, fill=(255, 255, 255, 245))
        card.alpha_composite(mac_im, (20, 20))
        bg11.alpha_composite(card, ((W - card.width) // 2, int(H * 0.61)))

    bg11.convert('RGB').save(os.path.join(OUT_DIR, 's11_chikoo_cta.png'))
    print('Generated s10_chikoo_intro.png and s11_chikoo_cta.png')


if __name__ == '__main__':
    main()
