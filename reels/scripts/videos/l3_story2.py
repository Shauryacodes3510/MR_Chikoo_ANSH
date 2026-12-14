"""Lesson 3 - Story 2 "Jadoo Scans the Jungle" (screen 7, ~16.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_story2'
OUT = 'lessons/lesson3/Lesson 3 Story 2.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s2_scan_river'), move='pushFace', dur=5.5, voice=('l3_story2/00.wav', 0.2, 5.7), vdelay=0.0, glow=True, fadein=True,
         caps=[('Maine Jadoo ko jungle dikhaya:', 0.0, 2.2), ('raasta, nadi, patthar aur footprints!', 2.2, 5.5)],
         chips=[('JUNGLE SCAN', 0.2, 5.5, 230, BLUE)],
         sfx=[('tick', 0.5, 0.5), ('sparkle', 2.2, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=5.6, end=True, voice=('l3_story2/01.wav', 0.2, 5.8), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('Photo matlab image data,', 0.0, 1.9), ('nadi ki aawaz audio data,', 1.9, 3.8), ('aur doori numbers!', 3.8, 5.6)],
         overlays=[
             ('fx/l3_s2_1.png', '40', "-420+660*min(1,max(0,t-0.1)/0.25)", 'gte(t,0.1)'),
             ('fx/l3_s2_2.png', '378', "-420+660*min(1,max(0,t-1.9)/0.25)", 'gte(t,1.9)'),
             ('fx/l3_s2_3.png', '716', "-420+660*min(1,max(0,t-3.8)/0.25)", 'gte(t,3.8)'),
         ],
         sfx=[('pop', 0.1, 0.5), ('pop', 1.9, 0.5), ('pop', 3.8, 0.5)]),

    dict(img=img('story2/s16_think'), move='pushFace', dur=4.6, voice=('l3_story2/02.wav', 0.2, 4.8), vdelay=0.0, fadeout=True,
         caps=[('Par mera favourite colour?', 0.0, 2.1), ('Woh jungle dhoondhne mein kisi kaam ka nahi!', 2.1, 4.6)],
         chips=[('NOT USEFUL DATA', 0.2, 4.6, 230, WHITE)],
         texts=[text('X', size=210, color='0xFF3B3B', y=330, start=2.1)],
         sfx=[('boing', 2.1, 0.6)]),
]
