"""Lesson 4 - Story 3 "Path Blocked" (~13.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l4_story3'
OUT = 'lessons/lesson4/Lesson 4 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3s1_minkuu'), move='zoomIn', dur=4.25,
         voice=('l4_story3/00.wav', 0.20, 4.40), vdelay=0.0, fadein=True,
         caps=[('Main aur Minkuu Jadoo ke', 0.05, 1.42),
               ('route par chal pade!', 1.45, 2.65),
               ('Sab sahi chal raha tha...', 2.70, 4.25)],
         chips=[('ON THE MOVE', 0.15, 4.25, 230, GREEN)],
         sfx=[('whoosh', 0.0, 0.45), ('sparkle', 2.75, 0.45)]),

    dict(img=img('unit1_rest/l4s3_blocked'), move='pushFace', dur=5.00,
         voice=('l4_story3/01.wav', 0.20, 5.15), vdelay=0.0, shake=True,
         caps=[('Par achanak ek bada sa ped', 0.05, 1.65),
               ('raaste mein aa gaya!', 1.70, 3.05),
               ('Jadoo ne iska plan nahi kiya tha!', 3.10, 5.00)],
         chips=[('PATH BLOCKED!', 0.20, 5.00, 230, RED)],
         sfx=[('boing', 0.10, 0.55), ('swoosh_low', 3.10, 0.50)]),

    dict(img=img('lesson2/l2c3_ask'), move='zoomOut', dur=4.25,
         voice=('l4_story3/02.wav', 0.24, 4.18), vdelay=0.0, fadeout=True,
         caps=[('Jab raasta block ho,', 0.05, 1.45),
               ('toh nayi information se', 1.50, 2.65),
               ('plan badalna padta hai!', 2.70, 4.25)],
         chips=[('UPDATE THE PLAN!', 0.20, 4.25, 230, YELLOW)],
         sfx=[('ding', 0.10, 0.50), ('correct', 1.60, 0.45)]),
]
