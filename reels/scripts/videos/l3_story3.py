"""Lesson 3 - Story 3 "Tiny Blue Mark Mystery" (screen 12, ~14.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_story3'
OUT = 'lessons/lesson3/Lesson 3 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s3_bluemark'), move='pushFace', dur=6.2, voice=('l3_story3/00.wav', 0.2, 6.4), vdelay=0.0, glow=True, fadein=True,
         caps=[('Jadoo ne saara data joda...', 0.0, 2.8), ('aur screen par ek neela nishaan dikhaya!', 2.8, 6.2)],
         chips=[('NEELA NISHAAN?!', 2.8, 6.2, 230, BLUE)],
         sfx=[('sparkle', 2.8, 0.6)]),

    dict(img=img('lesson3/l3s3_mark_zoom'), move='zoomIn', dur=4.4, voice=('l3_story3/01.wav', 0.2, 4.6), vdelay=0.0, glow=True,
         caps=[('Par maine toh yeh enter hi nahi kiya!', 0.0, 2.5), ('Yeh pehle kahan tha?', 2.5, 4.4)],
         sfx=[('heartbeat', 0.2, 0.5)]),

    dict(img=img('lesson3/l3s3_bluemark'), move='zoomOut', dur=2.6, voice=('l3_story3/02.wav', 0.2, 2.7), vdelay=0.0, fadeout=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-t/0.2)", 'gte(t,0.1)')],
         chips=[('MYSTERY!', 0.1, 2.6, 230, YELLOW)],
         caps=[('Aakhir yeh neela nishaan aaya kahan se?!', 0.0, 2.6)],
         sfx=[('riser', 0.0, 0.4), ('boing', 1.8, 0.5)]),
]
