"""Lesson 7 - Story 3 "We Cross Safely" (screen 12, ~8.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_story3'
OUT = 'lessons/lesson7/Lesson 7 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l7s3_bridge'), move='pushFace', dur=3.8, voice=('l7_story3/00.wav', 0.2, 4.0), vdelay=0.0, fadein=True,
         caps=[('Main aur Minkuu bridge se', 0.0, 1.8), ('safely nadi paar kar gaye!', 1.8, 3.8)],
         chips=[('CROSSED SAFELY!', 0.2, 3.8, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),

    dict(img=img('lesson3/l3s3_bluemark'), move='zoomIn', dur=4.5, voice=('l7_story3/01.wav', 0.2, 4.7), vdelay=0.0, glow=True, fadeout=True,
         caps=[('Par achanak Jadoo ruk gayi!', 0.0, 2.1), ('Ruko... ek aur blue signal mila hai!', 2.1, 4.5)],
         chips=[('ANOTHER SIGNAL?!', 2.1, 4.5, 230, RED)],
         sfx=[('impact', 0.1, 0.6), ('sparkle', 2.1, 0.6)]),
]
