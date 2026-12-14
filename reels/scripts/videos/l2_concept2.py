"""Lesson 2 - Concept 2 "Teachable Machine" (screen 6, ~15.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_concept2'
OUT = 'lessons/lesson2/Lesson 2 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2c2_laptop'), move='pushFace', dur=4.55, voice=('l2_concept2/00.wav', 0.2, 4.75), vdelay=0.0, fadein=True,
         caps=[('Tum khud bhi AI ko sikha sakte ho...', 0.0, 2.5), ('Google ke Teachable Machine se!', 2.5, 4.55)],
         chips=[('TEACHABLE MACHINE', 2.5, 4.55, 230, BLUE)],
         sfx=[('sparkle', 2.5, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=3.0, end=True, voice=('l2_concept2/01.wav', 0.2, 3.2), vdelay=0.0,
         capy=35, capfs=54, capw=36,
         caps=[('Use bas alag-alag cheezon ke', 0.0, 1.4), ('examples dikhao!', 1.4, 3.0)],
         overlays=[
             ('fx/l2_c2_1.png', '40', "-420+660*min(1,max(0,t-0.3)/0.25)", 'gte(t,0.3)'),
             ('fx/l2_c2_2.png', '378', "-420+660*min(1,max(0,t-0.7)/0.25)", 'gte(t,0.7)'),
             ('fx/l2_c2_3.png', '716', "-420+660*min(1,max(0,t-1.1)/0.25)", 'gte(t,1.1)'),
         ],
         sfx=[('pop', 0.3, 0.5), ('pop', 0.7, 0.5), ('pop', 1.1, 0.5)]),

    dict(img=img('lesson2/l2c2_laptop'), move='zoomIn', dur=3.5, end=True, voice=('l2_concept2/02.wav', 0.2, 3.6), vdelay=0.0,
         capy=1640, caps=[('Ab koi naya photo dikhao...', 0.0, 1.9), ('aur woh turant pehchaan lega!', 1.9, 3.5)],
         overlays=[
             ('fx/l2_c2_ph1.png', '200', "330+1590*max(0,1-t/0.3)", 'lt(t,2.0)'),
             ('lesson1fx/scan.png', '300', "640+460*abs(sin(t*3))", 'between(t,0.5,2.0)'),
             ('fx/l2_c2_ph2.png', '200', '330', 'gte(t,2.0)'),
         ],
         chips=[('NEW INPUT -> MATCH!', 0.2, 3.5, 150, GREEN)],
         sfx=[('tick', 0.5, 0.6), ('correct', 2.0, 0.7)]),

    dict(img=img('lesson1/l1c1_create'), move='pushFace', dur=3.1, voice=('l2_concept2/03.wav', 0.2, 3.1), vdelay=0.0, fadeout=True,
         caps=[('Trained AI model naye inputs par bhi kaam karta hai!', 0.0, 3.1)],
         chips=[('TRY KARO!', 0.2, 3.1, 230, GREEN)],
         sfx=[('ding', 0.2, 0.6)]),
]
