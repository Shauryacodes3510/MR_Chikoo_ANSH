"""Lesson 8 - Story 1 "Almost There & Input to Action" (screens 0+1+2, ~16.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l8_story1'
OUT = 'lessons/lesson8/Lesson 8 Story 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l8s2_thin_trees'), move='pushFace', dur=6.1, voice=('l8_story1/00.wav', 0.2, 6.3), vdelay=0.0, fadein=True,
         caps=[('Aage se aawazein aa rahi hain!', 0.0, 2.2), ('Shayad hamara group mil gaya... par pehle clues check karo!', 2.2, 6.1)],
         chips=[('ALMOST THERE!', 0.2, 6.1, 230, YELLOW)],
         sfx=[('sparkle', 0.2, 0.5), ('ding', 4.2, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=5.6, voice=('l8_story1/01.wav', 0.2, 5.8), vdelay=0.0,
         caps=[('Humne Data, Algorithms, Training,', 0.0, 2.8), ('Patterns aur Rules sab ek saath use kiye!', 2.8, 5.6)],
         chips=[('ALL AI IDEAS', 0.2, 5.6, 230, BLUE)],
         sfx=[('pop', 0.2, 0.5), ('sparkle', 2.8, 0.6)]),

    dict(img=img('lesson3/l3c3_plan'), move='pushFace', dur=4.3, voice=('l8_story1/02.wav', 0.2, 4.4), vdelay=0.0, fadeout=True,
         caps=[('AI workflow aise hi chalta hai:', 0.0, 2.0), ('Input, Processing, aur Result!', 2.0, 4.3)],
         chips=[('INPUT -> PROCESS -> RESULT', 2.0, 4.3, 230, GREEN)],
         sfx=[('correct', 2.0, 0.6)]),
]
