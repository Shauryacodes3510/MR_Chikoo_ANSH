"""Lesson 4 - Concept 1 "Meet Scratch & Algorithms"."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l4_concept1'
OUT = 'lessons/lesson4/Lesson 4 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l4c1_scratch'), move='pushFace', dur=6.20,
         voice=('l4_concept1/00.wav', 0.30, 6.40), vdelay=0.0, fadein=True,
         caps=[
             ('Coding try karni hai?', 0.0, 1.49),
             ('Scratch se milo!', 1.50, 3.04),
             ('Colorful blocks jodo', 3.05, 4.54),
             ('aur magic dekho!', 4.55, 6.20),
         ],
         chips=[('MEET SCRATCH!', 1.50, 6.20, 230, BLUE)],
         sfx=[('pop', 0.10, 0.5), ('sparkle', 1.55, 0.6), ('ding', 5.40, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=5.65,
         voice=('l4_concept1/01.wav', 0.15, 5.70), vdelay=0.0,
         caps=[
             ('Move, Turn, Move, Stop!', 0.0, 2.94),
             ('Yeh step-by-step plan', 2.95, 4.15),
             ('hi ek algorithm hai!', 4.16, 5.65),
         ],
         chips=[('MOVE -> TURN -> STOP', 0.10, 5.65, 230, YELLOW)],
         sfx=[('tick', 0.10, 0.5), ('tick', 0.95, 0.5), ('whoosh', 2.95, 0.5)]),

    dict(img=img('unit1_rest/l4c1_scratch'), move='zoomOut', dur=5.40,
         voice=('l4_concept1/02.wav', 0.20, 5.45), vdelay=0.0, fadeout=True,
         caps=[
             ('Order galat toh kaam galat!', 0.0, 2.54),
             ('Sahi order = sahi algorithm!', 2.55, 5.40),
         ],
         chips=[('ORDER MATTERS!', 0.20, 5.40, 230, GREEN)],
         sfx=[('boing', 0.20, 0.5), ('correct', 2.60, 0.65)]),
]
