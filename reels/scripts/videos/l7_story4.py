"""Lesson 7 - Story 4 "The Blue Signal" (screen 15, ~8.6s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_story4'
OUT = 'lessons/lesson7/Lesson 7 Story 4.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l7s4_signal'), move='zoomIn', dur=6.4, voice=('l7_story4/00.wav', 3.6, 9.99), vdelay=0.0, glow=True, fadein=True,
         caps=[('Pedon ke beech ek halki neeli roshni', 0.0, 3.2), ('teen baar blink hui... aur gayab ho gayi!', 3.2, 6.4)],
         chips=[('BLUE SIGNAL!', 0.2, 6.4, 230, BLUE)],
         sfx=[('sparkle', 0.2, 0.5), ('heartbeat', 3.2, 0.5)]),

    dict(img=img('unit1_rest/l8s3_final_signal'), move='pushFace', dur=2.4, voice=('l7_story4/01.wav', 3.3, 5.46), vdelay=0.0, fadeout=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-t/0.2)", 'gte(t,0.1)')],
         caps=[('Yeh signal kaun bhej raha hai?!', 0.0, 2.4)],
         chips=[('WHO IS SENDING IT?!', 0.1, 2.4, 230, YELLOW)],
         sfx=[('riser', 0.0, 0.4), ('boing', 1.6, 0.5)]),
]
