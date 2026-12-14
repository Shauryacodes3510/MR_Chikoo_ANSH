"""Lesson 3 - Concept 3 "Data First, Then Action" (screen 14, ~13.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_concept3'
OUT = 'lessons/lesson3/Lesson 3 Concept 3.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3c3_plan'), move='pushFace', dur=3.5, voice=('l3_concept3/00.wav', 0.2, 3.7), vdelay=0.0, fadein=True,
         caps=[('Ab Jadoo ke paas saara useful data aa gaya hai!', 0.0, 2.3), ('Next step kya hai?', 2.3, 3.5)],
         chips=[('NEXT STEP?', 2.3, 3.5, 230, YELLOW)],
         sfx=[('ding', 0.2, 0.5)]),

    dict(img=img('lesson3/l3c3_plan'), move='zoomIn', dur=5.3, voice=('l3_concept3/01.wav', 0.2, 5.5), vdelay=0.0, glow=True,
         caps=[('Random guess nahi!', 0.0, 1.6), ('Pehle data, phir step-by-step action plan!', 1.6, 5.3)],
         chips=[('STEP-BY-STEP PLAN', 2.8, 5.3, 230, BLUE)],
         sfx=[('sparkle', 2.8, 0.6)]),

    dict(img=img('lesson3/l3s1_minkuu'), move='pushFace', dur=3.3, voice=('l3_concept3/02.wav', 0.2, 3.45), vdelay=0.0, fadeout=True,
         caps=[('Data first, then action!', 0.0, 1.9), ('Chalo aage badhte hain!', 1.9, 3.3)],
         chips=[('DATA FIRST -> ACTION!', 0.2, 3.3, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
