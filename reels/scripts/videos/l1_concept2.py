"""Lesson 1 - Concept 2 "Google Lens" (screen scr_1790636806173_o0son, ~19.6s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_concept2'
OUT = 'lessons/lesson1/Lesson 1 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1c2_plant'), move='pushFace', dur=3.10, voice=('l1_concept2/00.wav', 0.25, 3.35), vdelay=0.0, fadein=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-(t-1.85)/0.2)", 'gte(t,1.85)')],
         caps=[('Arre!', 0.0, 0.95), ('Yeh ajeeb sa paudha kya hai?', 0.95, 3.10)],
         sfx=[('boing', 1.85, 0.5)]),

    dict(img=img('lesson1/l1c2_plant_photo'), move='zoomIn', dur=1.55, voice=('l1_concept2/00.wav', 3.50, 5.05), vdelay=0.0,
         caps=[('Maine toh kabhi nahi dekha!', 0.0, 1.55)],
         sfx=[('riser', 0.1, 0.35)]),

    dict(img=img('lesson1/l1c2_phone'), move='pushFace', dur=3.00, voice=('l1_concept2/01.wav', 0.25, 3.25), vdelay=0.0,
         caps=[('Iske liye ek AI tool hai:', 0.0, 1.85), ('Google Lens!', 1.85, 3.00)],
         chips=[('AI TOOL: GOOGLE LENS', 1.85, 3.00, 200, BLUE)],
         sfx=[('sparkle', 1.85, 0.6)]),

    # Phone sequence: slide up -> scan -> Pitcher Plant!
    dict(img=img('lesson1/l1c2_plant'), move='zoomIn', dur=2.25, end=True, voice=('l1_concept2/02.wav', 0.25, 2.50), vdelay=0.0,
         overlays=[('fx/l1_concept2_ph1.png', '200', "330+1590*max(0,1-t/0.35)", 'gte(t,0)')],
         chips=[('CAMERA -> AI -> JAWAB', 0.15, 2.25, 150, YELLOW)],
         capy=1640, caps=[('Camera us cheez ko dekhta hai...', 0.0, 2.25)],
         sfx=[('whoosh', 0.0, 0.6)]),

    dict(img=img('lesson1/l1c2_plant'), move='zoomIn', dur=2.20, end=True, voice=('l1_concept2/02.wav', 2.95, 5.15), vdelay=0.0,
         overlays=[
             ('fx/l1_concept2_ph1.png', '200', '330', 'gte(t,0)'),
             ('lesson1fx/scan.png', '300', "640+460*abs(sin(t*3))", 'gte(t,0)'),
         ],
         chips=[('CAMERA -> AI -> JAWAB', 0.0, 2.20, 150, YELLOW)],
         capy=1640, caps=[('AI use pehchaanta hai...', 0.0, 2.20)],
         sfx=[('tick', 0.1, 0.6), ('riser', 0.3, 0.3)]),

    dict(img=img('lesson1/l1c2_plant'), move='zoomIn', dur=1.95, end=True, voice=('l1_concept2/02.wav', 5.45, 7.40), vdelay=0.0,
         overlays=[('fx/l1_concept2_ph2.png', '200', '330', 'gte(t,0)')],
         chips=[('PITCHER PLANT!', 0.05, 1.95, 150, GREEN)],
         capy=1640, caps=[('aur batata hai ki yeh kya hai!', 0.0, 1.95)],
         sfx=[('correct', 0.05, 0.7), ('sparkle', 0.3, 0.5)]),

    # 3 cards: Cheezein, paudhe, words
    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=2.63, end=True, voice=('l1_concept2/03.wav', 0.22, 2.85), vdelay=0.0,
         capy=50, capfs=56, capw=34,
         caps=[('Cheezein,', 0.0, 0.7), ('paudhe,', 0.7, 1.4), ('aur likhe hue words bhi!', 1.4, 2.63)],
         overlays=[
             ('fx/l1_concept2_c1.png', '40', "-420+680*min(1,max(0,t-0.05)/0.25)", 'gte(t,0.05)'),
             ('fx/l1_concept2_c2.png', '378', "-420+680*min(1,max(0,t-0.75)/0.25)", 'gte(t,0.75)'),
             ('fx/l1_concept2_c3.png', '716', "-420+680*min(1,max(0,t-1.45)/0.25)", 'gte(t,1.45)'),
         ],
         sfx=[('pop', 0.05, 0.6), ('pop', 0.75, 0.6), ('pop', 1.45, 0.6)]),

    dict(img=img('lesson1/l1c2_phone'), move='pushFace', dur=2.93, voice=('l1_concept2/04.wav', 0.22, 3.15), vdelay=0.0, fadeout=True,
         chips=[('TRY KARO!', 0.1, 2.93, 200, GREEN)],
         caps=[('Tum bhi try karo,', 0.0, 1.1), ('apne aas-paas kisi bhi cheez pe!', 1.1, 2.93)],
         sfx=[('sparkle', 0.1, 0.6), ('ding', 2.2, 0.5)]),
]
