from PIL import Image
import os, sys
W, H = 512, 486
R = '../../../public/mascot/'
os.makedirs(R + 'questions', exist_ok=True); os.makedirs(R + 'test', exist_ok=True)
names = [f'u{u}_{e}' for u in range(1, 5) for e in ('ask', 'wrong', 'right')] + ['t_think', 't_wrong', 't_right']
CROPB = {'u3_ask': 860}
src = dict(a.split('=') for a in sys.argv[1:])
sheet = Image.new('RGB', (W * 3, H * 5), (250, 246, 236))
for i, n in enumerate(names):
    im = Image.open('cut/' + src.get(n, n) + '.png').convert('RGBA')
    if n in CROPB: im = im.crop((0, 0, im.width, CROPB[n]))
    bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    im = im.crop(bb)
    s = min((W - 8) / im.width, (H - 6) / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c.alpha_composite(im, ((W - im.width) // 2, H - im.height))
    out = R + ('test/' + n[2:] if n.startswith('t_') else 'questions/' + n) + '.webp'
    c.save(out, 'WEBP', quality=88, method=4)
    bg = Image.new('RGBA', (W, H), (250, 246, 236, 255)); bg.alpha_composite(c)
    sheet.paste(bg.convert('RGB'), ((i % 3) * W, (i // 3) * H))
sheet.resize((W * 3 // 2, H * 5 // 2)).save('sheet_final.png')
