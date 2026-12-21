import cv2, numpy as np
from PIL import Image, ImageEnhance
# (box x0,y0,x1,y1 as fractions, vertical shift of the source patch as a fraction)
FIX = {
 1: [((.02,.07,.31,.32), .27), ((.59,.68,.94,.96), -.30)],
 2: [((.69,.04,.98,.25), .27), ((.0,.65,.36,.93), -.30)],
 3: [((.65,.04,.89,.23), .24), ((.0,.65,.51,.93), -.30)],
 4: [((.0,.07,.37,.35), .30), ((.61,.59,1.0,.95), -.33)],
}
names = {1:'unit1_jungle_river',2:'unit2_cave',3:'unit3_forest_trail',4:'unit4_ai_galaxy'}
rows=[]
for n, fixes in FIX.items():
    im = cv2.imread(f'src_{n}.png').astype(np.float32); h, w = im.shape[:2]
    out = im.copy()
    for (x0,y0,x1,y1), sh in fixes:
        m = np.zeros((h,w), np.float32)
        cv2.ellipse(m, (int((x0+x1)/2*w), int((y0+y1)/2*h)), (int((x1-x0)/2*w), int((y1-y0)/2*h)), 0, 0, 360, 1, -1)
        m = cv2.GaussianBlur(m, (0,0), w/45)[...,None]
        dy = int(sh*h)
        src = np.roll(im, -dy, axis=0)
        out = out*(1-m) + src*m
    pil = Image.fromarray(cv2.cvtColor(np.clip(out,0,255).astype(np.uint8), cv2.COLOR_BGR2RGB))
    pil = ImageEnhance.Color(pil).enhance(0.92); pil = ImageEnhance.Contrast(pil).enhance(0.93)
    pil.save(f'../../../public/unit_bgs/{names[n]}.webp', quality=88)
    rows.append(pil.resize((250, int(pil.height*250/pil.width))))
sheet = Image.new('RGB', (250*4, rows[0].height), 'white')
for i, r in enumerate(rows): sheet.paste(r, (250*i, 0))
sheet.save('light_sheet.jpg', quality=82)
