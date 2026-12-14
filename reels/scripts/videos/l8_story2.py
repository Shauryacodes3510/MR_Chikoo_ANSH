"""Lesson 8 - Story 2 "Toward the Group & Blue Light" (screens 8+9, ~10.9s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l8_story2'
OUT = 'lessons/lesson8/Lesson 8 Story 2.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s1_minkuu'), move='pushFace', dur=4.7, voice=('l8_story2/00.wav', 0.2, 4.9), vdelay=0.0, fadein=True,
         caps=[('Main aur Minkuu aawazon ki taraf badhe,', 0.0, 2.6), ('par abhi bhi clues check kar rahe hain!', 2.6, 4.7)],
         chips=[('NEARLY HOME!', 0.2, 4.7, 230, YELLOW)],
         sfx=[('swoosh_low', 0.1, 0.5)]),

    dict(img=img('unit1_rest/l8s2_thin_trees'), move='zoomIn', dur=6.1, voice=('l8_story2/01.wav', 0.2, 6.3), vdelay=0.0, glow=True, fadeout=True,
         caps=[('Ped kam ho rahe hain... group paas hi hai!', 0.0, 3.1), ('Par raaste ke paas phir neeli light chamki!', 3.1, 6.1)],
         chips=[('BLUE LIGHT AGAIN!', 3.1, 6.1, 230, BLUE)],
         sfx=[('sparkle', 3.1, 0.6), ('heartbeat', 4.5, 0.5)]),
]
