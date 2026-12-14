"""Lesson 4 - Story 1 "Chhote Steps & Algorithm" (~18.2s)."""
from chikoo_reel import img, text, vo, length, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l4_story1'
OUT = 'lessons/lesson4/Lesson 4 Story 1.mp4'
BED = [('pad', 0.10)]

v0 = vo(VID, 0, 0.20, 4.75)
v1 = vo(VID, 1, 0.15, 6.25)
v2 = vo(VID, 2, 0.00, 6.96)

CLIPS = [
    dict(img=img('lesson3/l3c3_plan'), move='pushFace', voice=v0, vdelay=0.05, dur=4.70, fadein=True,
         capy=1500,
         caps=[('Maine Jadoo ko clues diye!', 0.0, 1.9),
               ('Ab woh chhote steps mein', 1.9, 3.2),
               ('plan bana rahi hai!', 3.2, 4.7)],
         chips=[('CHHOTE STEPS!', 1.9, 4.7, 200, GREEN)],
         sfx=[('sparkle', 0.15, 0.5), ('ding', 1.9, 0.5)]),

    dict(img=img('unit1_rest/l4s1_recipe'), move='zoomIn', voice=v1, vdelay=0.05, dur=6.20,
         capy=1500,
         caps=[('Jaise recipe mein', 0.0, 1.3),
               ('order zaroori hota hai,', 1.3, 2.95),
               ('waise hi AI ko bhi', 2.95, 4.4),
               ('step-by-step order chahiye!', 4.4, 6.2)],
         chips=[('ORDER MATTERS', 1.3, 6.2, 200, YELLOW)],
         sfx=[('tick', 0.2, 0.45), ('pop', 1.3, 0.5), ('sparkle', 4.4, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomOut', voice=v2, vdelay=0.08, dur=7.25, glow=True, fadeout=True,
         capy=1540,
         caps=[('Kisi task ko poora karne ke', 0.0, 2.9),
               ('clear steps ko', 2.9, 4.4),
               ('Algorithm kehte hain!', 4.4, 7.25)],
         chips=[('ALGORITHM', 4.4, 7.25, 200, BLUE)],
         sfx=[('riser', 2.9, 0.45), ('correct', 4.4, 0.6), ('sparkle', 4.6, 0.5)]),
]
