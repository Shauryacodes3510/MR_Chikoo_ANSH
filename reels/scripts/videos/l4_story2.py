"""Lesson 4 - Story 2 "Jadoo Draws the Path" (screen 7, ~13.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l4_story2'
OUT = 'lessons/lesson4/Lesson 4 Story 2.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l4s1_recipe'), move='pushFace', dur=2.5, voice=('l4_story2/00.wav', 2.65, 5.01), vdelay=0.0, glow=True, fadein=True,
         caps=[('Jadoo ne hamara route draw kar diya!', 0.0, 2.5)],
         chips=[('JADOO KA PLAN', 0.2, 2.5, 230, BLUE)],
         sfx=[('sparkle', 0.2, 0.6)]),

    dict(img=img('lesson3/l3c3_plan'), move='zoomIn', dur=4.5, voice=('l4_story2/01.wav', 3.25, 7.75), vdelay=0.0,
         caps=[('Step 1: Nadi tak chalo.', 0.0, 2.2), ('Step 2: Bridge dhoondho.', 2.2, 4.5)],
         chips=[('STEP 1 & 2', 0.2, 4.5, 230, YELLOW)],
         sfx=[('pop', 0.2, 0.5), ('pop', 2.2, 0.5)]),

    dict(img=img('lesson3/l3c3_plan'), move='zoomOut', dur=3.5, voice=('l4_story2/01.wav', 7.75, 11.08), vdelay=0.0,
         caps=[('Step 3: Cross karo aur aage badho!', 0.0, 3.5)],
         chips=[('4 CLEAR STEPS', 0.2, 3.5, 230, GREEN)],
         sfx=[('ding', 0.2, 0.6)]),

    dict(img=img('lesson3/l3s1_minkuu'), move='pushFace', dur=2.6, voice=('l4_story2/02.wav', 0.2, 2.7), vdelay=0.0, fadeout=True,
         caps=[('Har ek step clear hai!', 0.0, 1.4), ('Chalo chalte hain!', 1.4, 2.6)],
         chips=[('CHALO!', 1.4, 2.6, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
