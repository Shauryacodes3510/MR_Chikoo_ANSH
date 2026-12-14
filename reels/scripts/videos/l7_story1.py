"""Lesson 7 - Story 1 "Two Paths & If-Then Rule" (screens 0+1+2, ~13.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_story1'
OUT = 'lessons/lesson7/Lesson 7 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l7s1_river_fork'), move='pushFace', dur=5.7, voice=('l7_story1/00.wav', 0.2, 5.9), vdelay=0.0, fadein=True,
         caps=[('Hum nadi par pahunch gaye!', 0.0, 1.9), ('Ek taraf bridge hai, doosri taraf gehra paani!', 1.9, 5.7)],
         chips=[('TWO PATHS!', 0.2, 5.7, 230, YELLOW)],
         sfx=[('swoosh_low', 0.1, 0.5), ('sparkle', 2.0, 0.5)]),

    dict(img=img('lesson3/l3s2_scan_river'), move='zoomIn', dur=4.7, voice=('l7_story1/01.wav', 2.65, 7.36), vdelay=0.0, glow=True,
         caps=[('Jadoo ne ek simple rule banaya:', 0.0, 2.2), ('agar condition true ho, toh sahi action lo!', 2.2, 4.7)],
         chips=[('CLUE -> ACTION', 2.2, 4.7, 230, BLUE)],
         sfx=[('ding', 2.2, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='pushFace', dur=2.5, voice=('l7_story1/02.wav', 0.2, 2.5), vdelay=0.0, fadeout=True,
         caps=[('Isse hi If-Then Rule kehte hain!', 0.0, 2.5)],
         chips=[('IF-THEN RULE', 0.2, 2.5, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
