"""Lesson 7 - Concept 1 "What Is IFTTT?" (screen 5, ~10.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_concept1'
OUT = 'lessons/lesson7/Lesson 7 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s18_reveal'), move='pushFace', dur=3.6, voice=('l7_concept1/00.wav', 0.2, 3.8), vdelay=0.0, fadein=True,
         caps=[('Cheezon ko automatic karna hai?', 0.0, 2.0), ('IFTTT try karo!', 2.0, 3.6)],
         chips=[('WHAT IS IFTTT?', 2.0, 3.6, 230, BLUE)],
         sfx=[('sparkle', 2.0, 0.6)]),

    dict(img=img('unit1_rest/l7s1_river_fork'), move='zoomIn', dur=2.8, voice=('l7_concept1/01.wav', 0.2, 2.9), vdelay=0.0,
         caps=[('IF yeh ho... THEN woh karo!', 0.0, 2.8)],
         chips=[('IF -> THEN', 0.2, 2.8, 230, YELLOW)],
         sfx=[('pop', 0.2, 0.6), ('ding', 1.4, 0.6)]),

    dict(img=img('unit1_rest/l7s3_bridge'), move='pushFace', dur=3.4, voice=('l7_concept1/02.wav', 0.2, 3.4), vdelay=0.0, fadeout=True,
         caps=[('Jaise agar paani gehra ho,', 0.0, 1.8), ('toh bridge use karo!', 1.8, 3.4)],
         chips=[('SAFETY RULE!', 0.2, 3.4, 230, GREEN)],
         sfx=[('correct', 1.8, 0.6)]),
]
