#!/usr/bin/env python3
"""Create animated 2D overlays, close-up reaction cuts, and 6 official Mr. Chikoo mascot scenes."""
import math
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
W, H = 1080, 1920
OUT_DIR = os.path.join(ROOT, 'assets', 'doraemon_pm')
FONT_PATH = os.path.join(ROOT, 'assets', 'fonts', 'Poppins-Bold.ttf')
os.makedirs(OUT_DIR, exist_ok=True)


def F(sz):
    return ImageFont.truetype(FONT_PATH, sz)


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


def paste_mascot(base, pose_name, target_w, cx, cy):
    p = os.path.join(ROOT, 'assets', 'promo', 'poses', f'{pose_name}.png')
    if not os.path.exists(p):
        p = os.path.join(ROOT, 'assets', 'mascot', 'still.webp')
    im = Image.open(p).convert('RGBA')
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    nh = int(im.height * (target_w / im.width))
    im = im.resize((target_w, nh), Image.Resampling.LANCZOS)
    base.alpha_composite(im, (int(cx - target_w // 2), int(cy - nh // 2)))
    return base


def make_badge(text, bg, fg=(26, 26, 26), border=(255, 255, 255), size=56):
    f = F(size)
    tmp = Image.new('RGBA', (10, 10))
    d = ImageDraw.Draw(tmp)
    tw = int(d.textlength(text, font=f))
    bw, bh = tw + 80, size + 54
    im = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((4, 4, bw - 5, bh - 5), 32, fill=bg, outline=border, width=6)
    d.text(((bw - tw) // 2, 22), text, font=f, fill=fg)
    return im


def make_bubble(char, bg=(255, 255, 255), fg=(255, 59, 59)):
    im = Image.new('RGBA', (180, 180), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((10, 10, 170, 170), fill=bg, outline=(26, 26, 26), width=8)
    f = F(105)
    tw = d.textlength(char, font=f)
    d.text(((180 - tw) // 2, 26), char, font=f, fill=fg)
    return im


def make_closeup(src_name, out_name, box, tint=None):
    """Create a punchy 9:16 close-up / reaction cut from an existing scene."""
    p = os.path.join(OUT_DIR, src_name)
    im = Image.open(p).convert('RGB')
    iw, ih = im.size
    x0, y0, x1, y1 = int(box[0] * iw), int(box[1] * ih), int(box[2] * iw), int(box[3] * ih)
    crop = im.crop((x0, y0, x1, y1)).resize((W, H), Image.Resampling.LANCZOS)
    if tint == 'dark':
        crop = ImageEnhance.Brightness(crop).enhance(0.68)
        crop = ImageEnhance.Contrast(crop).enhance(1.2)
    elif tint == 'vibrant':
        crop = ImageEnhance.Color(crop).enhance(1.25)
        crop = ImageEnhance.Contrast(crop).enhance(1.1)
    crop.save(os.path.join(OUT_DIR, out_name))


def main():
    # 1. Animated overlays (transparent PNGs)
    make_badge('BANNED!', (255, 75, 75, 255), fg=(255, 255, 255), size=64).save(os.path.join(OUT_DIR, 'ov_ban.png'))
    make_badge('7:59 -> 8:00 AM', (124, 224, 255, 255), size=54).save(os.path.join(OUT_DIR, 'ov_clock.png'))
    make_badge('SEEDHA GOA!', (255, 212, 59, 255), size=60).save(os.path.join(OUT_DIR, 'ov_goa.png'))
    make_badge('100% FREE AI', (140, 240, 140, 255), size=58).save(os.path.join(OUT_DIR, 'ov_free_ai.png'))
    make_bubble('!', fg=(255, 59, 59)).save(os.path.join(OUT_DIR, 'ov_bang.png'))
    make_bubble('?', fg=(30, 100, 255)).save(os.path.join(OUT_DIR, 'ov_qmark.png'))

    # Transparent MacBook card overlay for animated bounce
    mac_path = os.path.join(ROOT, '..', 'public', 'gifts', 'macbook-neo.webp')
    if os.path.exists(mac_path):
        mac = Image.open(mac_path).convert('RGBA')
        mw = 420
        mh = int(mac.height * (mw / mac.width))
        mac = mac.resize((mw, mh), Image.Resampling.LANCZOS)
        card = Image.new('RGBA', (mw + 44, mh + 90), (0, 0, 0, 0))
        d = ImageDraw.Draw(card)
        d.rounded_rectangle((0, 0, card.width - 1, card.height - 1), 36, fill=(255, 255, 255, 245), outline=(255, 212, 59, 255), width=8)
        card.alpha_composite(mac, (22, 18))
        f = F(38)
        lbl = 'WIN MACBOOK!'
        tw = d.textlength(lbl, font=f)
        d.text(((card.width - tw) // 2, mh + 26), lbl, font=f, fill=(26, 26, 26))
        card.save(os.path.join(OUT_DIR, 'ov_macbook.png'))

    # 2. Punchy close-up & reaction cuts from existing scenes
    make_closeup('s01_pm_doraemon.jpg', 's01b_doraemon_cu.jpg', (0.12, 0.14, 0.88, 0.72), 'vibrant')
    make_closeup('s02_school_ban.jpg', 's02b_kids_cheer.jpg', (0.08, 0.45, 0.92, 0.96), 'vibrant')
    make_closeup('s03_anywhere_door_class.jpg', 's03b_bus_traffic.jpg', (0.18, 0.22, 0.72, 0.65), 'vibrant')
    make_closeup('s04_anywhere_door_goa.jpg', 's04a_mom_shock.jpg', (0.35, 0.18, 0.85, 0.62), 'vibrant')
    make_closeup('s05_small_light.jpg', 's05b_tiny_card.jpg', (0.20, 0.45, 0.95, 0.95), 'vibrant')
    make_closeup('s06_big_light_pizza.jpg', 's06b_pizza_cu.jpg', (0.15, 0.35, 0.92, 0.88), 'vibrant')
    make_closeup('s07_takecopter_bread.jpg', 's07b_bread_cu.jpg', (0.10, 0.12, 0.85, 0.65), 'vibrant')
    make_closeup('s08_time_machine.jpg', 's08b_paper_cu.jpg', (0.25, 0.16, 0.95, 0.68), 'vibrant')
    make_closeup('s09_ai_smart_kids.jpg', 's09a_ai_dark.jpg', (0.05, 0.08, 0.95, 0.75), 'dark')
    make_closeup('s09_ai_smart_kids.jpg', 's09b_brain_cu.jpg', (0.15, 0.15, 0.85, 0.65), 'vibrant')

    # 3. 6 Official Mr. Chikoo Mascot Scenes (100% official assets!)
    # 10a: Chikoo Grand Entry (tada)
    b = radial_sunburst((14, 34, 88), (24, 62, 148), 24)
    b = add_glow(b, W // 2, int(H * 0.46), 360, (124, 224, 255, 190))
    paste_mascot(b, 'tada', 780, W // 2, int(H * 0.47)).convert('RGB').save(os.path.join(OUT_DIR, 's10a_chikoo_enter.png'))

    # 10b: Chikoo Wink
    b = radial_sunburst((18, 48, 120), (35, 85, 185), 24)
    b = add_glow(b, W // 2, int(H * 0.46), 360, (255, 212, 59, 170))
    paste_mascot(b, 'wink', 780, W // 2, int(H * 0.47)).convert('RGB').save(os.path.join(OUT_DIR, 's10b_chikoo_wink.png'))

    # 10c: Chikoo Point (teaching AI)
    b = radial_sunburst((10, 40, 75), (20, 75, 130), 24)
    b = add_glow(b, W // 2, int(H * 0.46), 360, (140, 240, 140, 170))
    paste_mascot(b, 'point', 780, W // 2, int(H * 0.47)).convert('RGB').save(os.path.join(OUT_DIR, 's10c_chikoo_point.png'))

    # 11a: Chikoo Lookup
    b = radial_sunburst((26, 20, 74), (48, 36, 128), 24)
    b = add_glow(b, W // 2, int(H * 0.43), 360, (255, 212, 59, 170))
    paste_mascot(b, 'lookup', 740, W // 2, int(H * 0.43)).convert('RGB').save(os.path.join(OUT_DIR, 's11a_chikoo_lookup.png'))

    # 11b: Chikoo Present
    b = radial_sunburst((35, 16, 84), (66, 32, 148), 24)
    b = add_glow(b, W // 2, int(H * 0.42), 360, (124, 224, 255, 180))
    paste_mascot(b, 'present', 720, W // 2, int(H * 0.41)).convert('RGB').save(os.path.join(OUT_DIR, 's11b_chikoo_present.png'))

    # 11c: Chikoo Fist / Jump Finale
    b = radial_sunburst((14, 34, 88), (30, 70, 165), 24)
    b = add_glow(b, W // 2, int(H * 0.42), 380, (255, 212, 59, 200))
    paste_mascot(b, 'fist', 760, W // 2, int(H * 0.42)).convert('RGB').save(os.path.join(OUT_DIR, 's11c_chikoo_fist.png'))

    print('All overlays, close-ups, and 6 Chikoo scenes built!')


if __name__ == '__main__':
    main()
