"""Lesson 6 - Story 2 "Tiny Claw Marks" (screen 7, ~7.2s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l6_story2'
OUT = 'lessons/lesson6/Lesson 6 Story 2.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('story2/s15_clue'), move='pushFace', dur=4.5, voice=('l6_story2/00.wav', 0.2, 4.7), vdelay=0.0, fadein=True,
         caps=[('Paas se dekho!', 0.0, 1.4), ('Footprints ke saath chhote panjon ke nishaan hain!', 1.4, 4.5)],
         chips=[('LOOK CLOSER', 0.2, 4.5, 230, YELLOW)],
         sfx=[('sparkle', 1.4, 0.6)]),

    dict(img=img('unit1_rest/l6s1_footprints'), move='zoomIn', dur=2.5, voice=('l6_story2/01.wav', 0.2, 2.4), vdelay=0.0, fadeout=True,
         caps=[('Ab ekdum clear pattern dikh raha hai!', 0.0, 2.5)],
         chips=[('CLEAR PATTERN!', 0.2, 2.5, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
