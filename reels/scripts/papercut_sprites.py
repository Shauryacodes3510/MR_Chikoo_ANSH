#!/usr/bin/env python3
"""2D Paper-Cutout Character, Prop & Background Kit (@PAPERKAHAANI style) using Pillow."""
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'assets', 'papercut')
FONT_PATH = os.path.join(ROOT, 'assets', 'fonts', 'Poppins-Bold.ttf')
os.makedirs(OUT, exist_ok=True)

INK = (26, 26, 30, 255)
WHITE = (255, 255, 255, 255)


def F(sz):
    return ImageFont.truetype(FONT_PATH, sz)


def _shadow(im, offset=(0, 12), blur=14, alpha=70):
    """Add soft paper-cutout drop shadow."""
    pad = 30
    canvas = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, alpha))
    sh.putalpha(im.split()[3].point(lambda p: int(p * (alpha / 255.0))))
    sh_c = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    sh_c.paste(sh, (pad + offset[0], pad + offset[1]))
    sh_c = sh_c.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh_c)
    canvas.alpha_composite(im, (pad, pad))
    return canvas


def draw_doraemon_pm(expr='happy', out_name='char_dora_happy.png'):
    """2D cutout blue robot cat in Indian PM kurta + Nehru jacket + tricolor sash."""
    w, h = 560, 740
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = w // 2

    # Body (White Kurta + Navy Nehru Jacket)
    d.rounded_rectangle((cx - 135, 340, cx + 135, 630), 65, fill=(245, 247, 250, 255), outline=INK, width=9)
    # Nehru Jacket
    d.rounded_rectangle((cx - 125, 355, cx + 125, 610), 50, fill=(28, 52, 108, 255), outline=INK, width=8)
    # Kurta center strip & buttons
    d.rectangle((cx - 24, 355, cx + 24, 610), fill=(245, 247, 250, 255), outline=INK, width=5)
    for by in (410, 465, 520):
        d.ellipse((cx - 7, by - 7, cx + 7, by + 7), fill=(255, 212, 59, 255), outline=INK, width=3)
    # Tricolor PM Sash
    d.polygon([(cx - 115, 370), (cx - 75, 355), (cx + 120, 560), (cx + 95, 600)], fill=(255, 153, 51, 255), outline=INK, width=5)
    d.polygon([(cx - 95, 390), (cx - 75, 375), (cx + 110, 575), (cx + 95, 595)], fill=(19, 136, 8, 255))

    # Hands (round white mittens)
    if expr == 'think':
        d.ellipse((cx - 175, 420, cx - 105, 490), fill=WHITE, outline=INK, width=7)
        d.ellipse((cx + 75, 300, cx + 145, 370), fill=WHITE, outline=INK, width=7)
    else:
        d.ellipse((cx - 180, 410, cx - 105, 485), fill=WHITE, outline=INK, width=7)
        d.ellipse((cx + 105, 390, cx + 180, 465), fill=WHITE, outline=INK, width=7)

    # Red collar + Gold bell
    d.rounded_rectangle((cx - 105, 330, cx + 105, 368), 18, fill=(225, 45, 45, 255), outline=INK, width=7)
    d.ellipse((cx - 24, 348, cx + 24, 396), fill=(255, 212, 59, 255), outline=INK, width=6)

    # Head (Blue)
    d.ellipse((cx - 155, 70, cx + 155, 355), fill=(30, 155, 235, 255), outline=INK, width=9)
    # White face mask
    d.ellipse((cx - 125, 135, cx + 125, 348), fill=WHITE, outline=INK, width=7)

    # Eyes
    for ex in (cx - 38, cx + 38):
        if expr == 'blink':
            d.arc((ex - 28, 120, ex + 28, 165), 190, 350, fill=INK, width=7)
        else:
            d.ellipse((ex - 34, 95, ex + 34, 175), fill=WHITE, outline=INK, width=6)
            px = ex + (8 if expr == 'think' else 0)
            py = 128 if expr != 'think' else 116
            d.ellipse((px - 12, py - 15, px + 12, py + 15), fill=INK)
            d.ellipse((px - 5, py - 8, px + 3, py), fill=WHITE)

    # Red nose + whiskers
    d.ellipse((cx - 20, 165, cx + 20, 205), fill=(230, 45, 45, 255), outline=INK, width=6)
    d.ellipse((cx - 9, 173, cx - 1, 181), fill=WHITE)
    for wy, dy in [(190, -14), (215, 0), (240, 14)]:
        d.line((cx - 105, wy + dy, cx - 42, wy), fill=INK, width=5)
        d.line((cx + 42, wy, cx + 105, wy + dy), fill=INK, width=5)

    # Mouth
    d.line((cx, 205, cx, 245), fill=INK, width=6)
    if expr == 'happy':
        d.chord((cx - 78, 225, cx + 78, 325), 0, 180, fill=(225, 65, 75, 255), outline=INK, width=7)
    elif expr == 'talk':
        d.ellipse((cx - 42, 245, cx + 42, 310), fill=(225, 65, 75, 255), outline=INK, width=7)
    elif expr == 'think':
        d.arc((cx - 45, 255, cx + 45, 290), 10, 170, fill=INK, width=7)

    # Feet
    d.ellipse((cx - 115, 610, cx - 20, 670), fill=WHITE, outline=INK, width=7)
    d.ellipse((cx + 20, 610, cx + 115, 670), fill=WHITE, outline=INK, width=7)

    _shadow(im).save(os.path.join(OUT, out_name))


def draw_kid(expr='happy', shirt=(255, 212, 59, 255), hair=(35, 30, 28, 255), glasses=False, shades=False, out_name='char_kid_happy.png'):
    """2D paper-cutout Indian schoolkid (Shizuka/Nobita proportions, clean thick outlines)."""
    w, h = 440, 740
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = w // 2

    # Legs & Shoes
    for lx in (cx - 48, cx + 22):
        d.rectangle((lx, 515, lx + 26, 625), fill=(252, 212, 178, 255), outline=INK, width=6)
        d.rounded_rectangle((lx - 10, 620, lx + 42, 665), 14, fill=(45, 55, 75, 255), outline=INK, width=6)

    # Shorts
    d.rounded_rectangle((cx - 75, 440, cx + 75, 525), 18, fill=(40, 70, 130, 255), outline=INK, width=7)

    # Shirt + Collar
    d.rounded_rectangle((cx - 82, 295, cx + 82, 455), 26, fill=shirt, outline=INK, width=7)
    d.polygon([(cx - 32, 295), (cx, 330), (cx + 32, 295)], fill=WHITE, outline=INK, width=5)

    # Arms
    if expr == 'cheer':
        d.line((cx - 78, 325, cx - 140, 225), fill=INK, width=28)
        d.line((cx - 78, 325, cx - 140, 225), fill=shirt, width=16)
        d.ellipse((cx - 162, 195, cx - 118, 239), fill=(252, 212, 178, 255), outline=INK, width=6)
        d.line((cx + 78, 325, cx + 140, 225), fill=INK, width=28)
        d.line((cx + 78, 325, cx + 140, 225), fill=shirt, width=16)
        d.ellipse((cx + 118, 195, cx + 162, 239), fill=(252, 212, 178, 255), outline=INK, width=6)
    else:
        d.rounded_rectangle((cx - 112, 315, cx - 74, 445), 16, fill=shirt, outline=INK, width=6)
        d.rounded_rectangle((cx + 74, 315, cx + 112, 445), 16, fill=shirt, outline=INK, width=6)
        d.ellipse((cx - 110, 430, cx - 76, 464), fill=(252, 212, 178, 255), outline=INK, width=6)
        d.ellipse((cx + 76, 430, cx + 110, 464), fill=(252, 212, 178, 255), outline=INK, width=6)

    # Head
    d.ellipse((cx - 108, 90, cx + 108, 305), fill=(252, 212, 178, 255), outline=INK, width=8)
    # Ears
    d.ellipse((cx - 122, 185, cx - 92, 228), fill=(252, 212, 178, 255), outline=INK, width=6)
    d.ellipse((cx + 92, 185, cx + 122, 228), fill=(252, 212, 178, 255), outline=INK, width=6)
    # Hair
    d.chord((cx - 112, 72, cx + 112, 215), 175, 365, fill=hair, outline=INK, width=7)
    d.polygon([(cx - 45, 95), (cx - 10, 145), (cx + 18, 105), (cx + 55, 145), (cx + 95, 110)], fill=hair)

    # Eyes / Glasses / Shades
    for ex in (cx - 40, cx + 40):
        if shades:
            d.rounded_rectangle((ex - 34, 165, ex + 34, 212), 12, fill=(22, 22, 28, 255), outline=INK, width=6)
        else:
            d.ellipse((ex - 25, 165, ex + 25, 220), fill=WHITE, outline=INK, width=5)
            d.ellipse((ex - 10, 180, ex + 10, 206), fill=INK)
            d.ellipse((ex - 5, 184, ex + 2, 191), fill=WHITE)
            if glasses:
                d.ellipse((ex - 34, 158, ex + 34, 226), outline=INK, width=6)
    if shades:
        d.line((cx - 10, 184, cx + 10, 184), fill=INK, width=7)

    # Mouth
    if expr in ('happy', 'cheer'):
        d.chord((cx - 38, 232, cx + 38, 282), 0, 180, fill=(225, 70, 80, 255), outline=INK, width=6)
    elif expr == 'shock':
        d.ellipse((cx - 22, 240, cx + 22, 285), fill=(225, 70, 80, 255), outline=INK, width=6)
    elif expr == 'talk':
        d.ellipse((cx - 28, 242, cx + 28, 278), fill=(225, 70, 80, 255), outline=INK, width=6)

    _shadow(im).save(os.path.join(OUT, out_name))


def draw_mom(out_name='char_mom_angry.png'):
    """2D cutout Indian mom with angry expression."""
    w, h = 440, 740
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = w // 2
    # Saree/Kurti body
    d.polygon([(cx - 95, 295), (cx + 95, 295), (cx + 125, 650), (cx - 125, 650)], fill=(235, 85, 115, 255), outline=INK, width=8)
    d.polygon([(cx - 85, 295), (cx + 30, 295), (cx + 105, 580), (cx - 35, 580)], fill=(255, 185, 75, 255), outline=INK, width=6)
    # Pointing arm
    d.line((cx + 85, 340, cx + 185, 315), fill=INK, width=28)
    d.line((cx + 85, 340, cx + 185, 315), fill=(235, 85, 115, 255), width=16)
    d.ellipse((cx + 170, 295, cx + 210, 335), fill=(252, 212, 178, 255), outline=INK, width=6)
    # Head + bun
    d.ellipse((cx - 55, 55, cx + 55, 145), fill=(35, 28, 28, 255), outline=INK, width=7)
    d.ellipse((cx - 100, 95, cx + 100, 295), fill=(252, 212, 178, 255), outline=INK, width=8)
    d.chord((cx - 102, 85, cx + 102, 200), 180, 360, fill=(35, 28, 28, 255), outline=INK, width=7)
    # Bindi + angry brows + eyes + shouting mouth
    d.ellipse((cx - 8, 150, cx + 8, 166), fill=(220, 30, 30, 255))
    for ex in (cx - 38, cx + 38):
        d.ellipse((ex - 22, 168, ex + 22, 214), fill=WHITE, outline=INK, width=5)
        d.ellipse((ex - 9, 180, ex + 9, 202), fill=INK)
    d.line((cx - 65, 152, cx - 15, 170), fill=INK, width=8)
    d.line((cx + 65, 152, cx + 15, 170), fill=INK, width=8)
    d.ellipse((cx - 30, 232, cx + 30, 276), fill=(215, 50, 65, 255), outline=INK, width=6)
    _shadow(im).save(os.path.join(OUT, out_name))


def draw_props():
    # 1. Anywhere Door (Pink)
    w, h = 420, 680
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 20, w - 30, h - 20), 22, fill=(255, 105, 180, 255), outline=INK, width=9)
    d.rounded_rectangle((62, 52, w - 62, h - 52), 14, fill=(255, 145, 205, 255), outline=INK, width=6)
    d.rounded_rectangle((90, 82, w - 90, 310), 10, fill=(255, 180, 225, 255), outline=INK, width=5)
    d.rounded_rectangle((90, 345, w - 90, h - 82), 10, fill=(255, 180, 225, 255), outline=INK, width=5)
    d.ellipse((w - 105, 315, w - 70, 350), fill=(255, 212, 59, 255), outline=INK, width=5)
    _shadow(im).save(os.path.join(OUT, 'prop_door.png'))

    # 2. Giant Pizza
    im = Image.new('RGBA', (500, 500), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((25, 25, 475, 475), fill=(235, 165, 75, 255), outline=INK, width=9)
    d.ellipse((58, 58, 442, 442), fill=(255, 215, 85, 255), outline=INK, width=6)
    for px, py in [(170, 170), (310, 160), (250, 260), (160, 320), (330, 310), (240, 140)]:
        d.ellipse((px - 26, py - 26, px + 26, py + 26), fill=(220, 55, 45, 255), outline=INK, width=5)
    _shadow(im).save(os.path.join(OUT, 'prop_pizza.png'))

    # 3. Memory Bread
    im = Image.new('RGBA', (320, 340), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 60, 290, 310), 28, fill=(210, 145, 70, 255), outline=INK, width=8)
    d.ellipse((25, 20, 295, 125), fill=(210, 145, 70, 255), outline=INK, width=8)
    d.rounded_rectangle((55, 80, 265, 285), 18, fill=(255, 235, 180, 255), outline=INK, width=5)
    d.text((82, 130), 'A+B', font=F(68), fill=(40, 90, 200, 255))
    _shadow(im).save(os.path.join(OUT, 'prop_bread.png'))

    # 4. Speech bubbles ! and ?
    for ch, col, nm in [('!', (255, 65, 65, 255), 'prop_bang.png'), ('?', (35, 115, 255, 255), 'prop_qmark.png')]:
        im = Image.new('RGBA', (210, 220), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((15, 15, 195, 165), 35, fill=WHITE, outline=INK, width=8)
        d.polygon([(70, 160), (50, 205), (105, 160)], fill=WHITE, outline=INK, width=7)
        tw = d.textlength(ch, font=F(110))
        d.text(((210 - tw) // 2, 22), ch, font=F(110), fill=col)
        im.save(os.path.join(OUT, nm))


def draw_backgrounds():
    W, H = 1080, 1920
    # 1. Yellow sunburst (Shizuka ref frame 1!)
    bg = Image.new('RGB', (W, H), (255, 212, 65))
    d = ImageDraw.Draw(bg)
    cx, cy = W // 2, int(H * 0.45)
    for i in range(24):
        a0, a1 = 2 * math.pi * i / 24, 2 * math.pi * (i + 0.5) / 24
        d.polygon([(cx, cy), (cx + 2200 * math.cos(a0), cy + 2200 * math.sin(a0)),
                   (cx + 2200 * math.cos(a1), cy + 2200 * math.sin(a1))], fill=(255, 235, 125))
    bg.save(os.path.join(OUT, 'bg_sunburst_gold.png'))

    # 2. Classroom (Shizuka ref frame 4!)
    bg = Image.new('RGB', (W, H), (242, 228, 185))
    d = ImageDraw.Draw(bg)
    d.rectangle((0, int(H * 0.68), W, H), fill=(195, 145, 90))
    d.rectangle((140, 280, W - 140, 740), fill=(35, 95, 58), outline=(120, 75, 40), width=18)
    d.text((220, 360), '2 + 2 = 4', font=F(72), fill=(240, 248, 240))
    d.text((220, 480), 'HOMEWORK: 0!', font=F(64), fill=(255, 220, 110))
    bg.save(os.path.join(OUT, 'bg_classroom.png'))

    # 3. Sunny Sky / Goa Beach
    bg = Image.new('RGB', (W, H), (125, 215, 255))
    d = ImageDraw.Draw(bg)
    d.ellipse((80, 180, 280, 380), fill=(255, 230, 85))
    d.rectangle((0, int(H * 0.55), W, int(H * 0.72)), fill=(35, 155, 225))
    d.rectangle((0, int(H * 0.72), W, H), fill=(245, 215, 145))
    bg.save(os.path.join(OUT, 'bg_goa.png'))

    # 4. Dark Spotlight Stage (Shizuka ref frame 7 & 10!)
    bg = Image.new('RGB', (W, H), (24, 28, 42))
    d = ImageDraw.Draw(bg)
    d.polygon([(W // 2, 0), (120, H), (W - 120, H)], fill=(45, 55, 82))
    d.rectangle((0, int(H * 0.74), W, H), fill=(18, 20, 30))
    bg.save(os.path.join(OUT, 'bg_dark_stage.png'))

    # 5. Deep Blue AI Stage
    bg = Image.new('RGB', (W, H), (14, 34, 88))
    d = ImageDraw.Draw(bg)
    for i in range(24):
        a0, a1 = 2 * math.pi * i / 24, 2 * math.pi * (i + 0.5) / 24
        d.polygon([(cx, cy), (cx + 2200 * math.cos(a0), cy + 2200 * math.sin(a0)),
                   (cx + 2200 * math.cos(a1), cy + 2200 * math.sin(a1))], fill=(22, 54, 130))
    bg.save(os.path.join(OUT, 'bg_blue_stage.png'))


def main():
    draw_doraemon_pm('happy', 'char_dora_happy.png')
    draw_doraemon_pm('talk', 'char_dora_talk.png')
    draw_doraemon_pm('think', 'char_dora_think.png')
    draw_kid('happy', shirt=(255, 212, 59, 255), glasses=True, out_name='char_kid_happy.png')
    draw_kid('cheer', shirt=(255, 212, 59, 255), glasses=True, out_name='char_kid_cheer.png')
    draw_kid('shock', shirt=(255, 95, 95, 255), out_name='char_kid_shock.png')
    draw_kid('happy', shirt=(75, 195, 255, 255), shades=True, out_name='char_kid_goa.png')
    draw_mom('char_mom_angry.png')
    draw_props()
    draw_backgrounds()
    print('Papercut sprites and backgrounds built!')


if __name__ == '__main__':
    main()
