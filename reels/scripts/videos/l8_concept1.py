"""Lesson 8 - Concept 1 "Zapier" (screen 5, ~8.8s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l8_concept1'
OUT = 'lessons/lesson8/Lesson 8 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1c1_create'), move='pushFace', dur=3.8, voice=('l8_concept1/00.wav', 0.2, 4.0), vdelay=0.0, fadein=True,
         caps=[('Real life mein apps connect karne hain?', 0.0, 2.2), ('Zapier try karo!', 2.2, 3.8)],
         chips=[('ZAPIER', 2.2, 3.8, 230, BLUE)],
         sfx=[('sparkle', 2.2, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.8, voice=('l8_concept1/01.wav', 0.2, 5.0), vdelay=0.0, fadeout=True,
         caps=[('IF naya form aaye, THEN notification bhejo!', 0.0, 3.2), ('Automatic action ready!', 3.2, 4.8)],
         chips=[('AUTO WORKFLOW!', 3.2, 4.8, 230, GREEN)],
         sfx=[('pop', 0.2, 0.5), ('correct', 3.2, 0.6)]),
]
