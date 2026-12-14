"""Lesson 4 - Concept 2 "Break Big Tasks Into Small Steps" (~12.7s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l4_concept2'
OUT = 'lessons/lesson4/Lesson 4 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s18_reveal'), move='pushFace', dur=4.90,
         voice=('l4_concept2/00.wav', 0.22, 5.00), vdelay=0.05, fadein=True,
         caps=[('Bada kaam dekh ke darna nahi!', 0.05, 2.00),
               ('Algorithm usse chhote-chhote', 2.10, 3.40),
               ('steps mein tod deta hai!', 3.44, 4.90)],
         chips=[('BREAK BIG TASKS', 2.10, 4.90, 230, YELLOW)],
         sfx=[('whoosh', 0.0, 0.5), ('pop', 2.10, 0.55)]),

    dict(img=img('unit1_rest/l4c1_scratch'), move='zoomIn', dur=3.75,
         voice=('l4_concept2/01.wav', 0.25, 3.88), vdelay=0.05,
         caps=[('Chhote steps follow karna', 0.05, 1.30),
               ('bhi easy hai,', 1.34, 2.22),
               ('aur automate karna bhi!', 2.30, 3.75)],
         chips=[('EASY TO AUTOMATE', 2.30, 3.75, 230, BLUE)],
         sfx=[('sparkle', 0.10, 0.5), ('ding', 2.30, 0.55)]),

    dict(img=img('lesson1/l1c1_create'), move='zoomOut', dur=4.05,
         voice=('l4_concept2/02.wav', 0.25, 4.05), vdelay=0.05, glow=True, fadeout=True,
         caps=[('Bada task =', 0.05, 1.02),
               ('chhote steps!', 1.08, 1.96),
               ('Yahi algorithm ki power hai!', 2.02, 4.05)],
         chips=[('ALGORITHM POWER', 2.02, 4.05, 200, GREEN)],
         sfx=[('pop', 1.08, 0.5), ('correct', 2.02, 0.6)]),
]
