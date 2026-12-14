"""Lesson 2 - Story 3 "Koi Paas Hai!" (screen 15, ~11.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_story3'
OUT = 'lessons/lesson2/Lesson 2 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2s3_trees'), move='look', dur=3.3, voice=('l2_story3/00.wav', 0.2, 3.5), vdelay=0.0, fadein=True,
         caps=[('Shh...', 0.0, 0.9), ('pedon ke peeche se kisi ki aawaz aayi!', 0.9, 3.3)],
         chips=[('KAUN HAI?!', 0.9, 3.3, 230, RED)],
         sfx=[('heartbeat', 0.1, 0.6), ('wind', 0.8, 0.35)]),

    dict(img=img('lesson2/l2s3_listen'), move='pushFace', dur=3.5, voice=('l2_story3/01.wav', 0.2, 3.7), vdelay=0.0, glow=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-(t-1.8)/0.2)", 'gte(t,1.8)')],
         caps=[('Jadoo light up ho rahi hai...', 0.0, 1.8), ('par mujhe kuch dikh nahi raha!', 1.8, 3.5)],
         sfx=[('boing', 1.8, 0.5)]),

    dict(img=img('lesson1/l1s5_lookaround'), move='zoomOut', dur=3.4, voice=('l2_story3/02.wav', 0.2, 3.35), vdelay=0.0, fadeout=True,
         caps=[('Jadoo ko batane ke liye', 0.0, 1.6), ('mujhe aur information chahiye!', 1.6, 3.4)],
         chips=[('MORE INFO NEEDED!', 0.2, 3.4, 230, YELLOW)],
         sfx=[('riser', 0.2, 0.4)]),
]
