"""Lesson 7 - Story 2 "The Condition" (screen 7, ~9.2s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_story2'
OUT = 'lessons/lesson7/Lesson 7 Story 2.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s2_river'), move='zoomIn', dur=3.5, voice=('l7_story2/00.wav', 0.2, 3.7), vdelay=0.0, fadein=True,
         caps=[('Maine nadi check ki...', 0.0, 1.6), ('paani bahut gehra hai!', 1.6, 3.5)],
         chips=[('CONDITION: TRUE!', 1.6, 3.5, 230, YELLOW)],
         sfx=[('tick', 0.2, 0.5), ('ding', 1.6, 0.6)]),

    dict(img=img('unit1_rest/l7s1_river_fork'), move='pushFace', dur=5.5, voice=('l7_story2/01.wav', 0.2, 5.7), vdelay=0.0, fadeout=True,
         caps=[('Jadoo boli: Condition true hai!', 0.0, 2.6), ('Ab action ekdum clear hai: bridge lo!', 2.6, 5.5)],
         chips=[('ACTION: USE BRIDGE!', 2.6, 5.5, 230, GREEN)],
         sfx=[('correct', 2.6, 0.6)]),
]
