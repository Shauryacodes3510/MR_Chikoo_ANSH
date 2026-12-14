"""Lesson 3 - Story 1 "Minkuu & What Is Data?" (screens 0+1+2, ~22.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_story1'
OUT = 'lessons/lesson3/Lesson 3 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s1_minkuu'), move='pushFace', dur=6.5, voice=('l3_story1/00.wav', 0.2, 6.7), vdelay=0.0, fadein=True,
         caps=[('Arre Minkuu! Tu mil gaya!', 0.0, 2.7), ('Ab hum teen hain: main, Minkuu aur Jadoo!', 2.7, 6.5)],
         chips=[('MINKUU MIL GAYA!', 0.2, 6.5, 230, GREEN)],
         sfx=[('sparkle', 0.2, 0.6), ('correct', 2.7, 0.5)]),

    dict(img=img('lesson3/l3s1_jungle_clues'), move='zoomIn', dur=7.2, voice=('l3_story1/01.wav', 0.2, 7.4), vdelay=0.0, glow=True,
         caps=[('Nadi, raasta, footprints aur aawazein...', 0.0, 4.4), ('yeh sab AI ke liye Data hai!', 4.4, 7.2)],
         chips=[('DATA', 4.4, 7.2, 230, YELLOW)],
         sfx=[('ding', 4.4, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=6.1, end=True, voice=('l3_story1/02.wav', 0.2, 6.3), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('Data matlab woh information jo AI use kare:', 0.0, 3.0), ('photo, sound, text, ya numbers!', 3.0, 6.1)],
         overlays=[
             ('fx/l3_d1.png', '40', "-420+660*min(1,max(0,t-2.8)/0.25)", 'gte(t,2.8)'),
             ('fx/l3_d2.png', '378', "-420+660*min(1,max(0,t-3.6)/0.25)", 'gte(t,3.6)'),
             ('fx/l3_d3.png', '716', "-420+660*min(1,max(0,t-4.4)/0.25)", 'gte(t,4.4)'),
         ],
         sfx=[('pop', 2.8, 0.5), ('pop', 3.6, 0.5), ('pop', 4.4, 0.5)]),

    dict(img=img('lesson3/l3s1_jungle_clues'), move='pushFace', dur=3.3, voice=('l3_story1/03.wav', 0.2, 3.5), vdelay=0.0, fadeout=True,
         caps=[('Chalo, Jadoo ke liye useful data collect karte hain!', 0.0, 3.3)],
         chips=[('COLLECT DATA!', 0.2, 3.3, 230, GREEN)],
         sfx=[('sparkle', 0.2, 0.6)]),
]
