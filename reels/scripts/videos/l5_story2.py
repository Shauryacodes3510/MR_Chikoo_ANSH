"""Lesson 5 - Story 2 "Rechecking Route & No 100% Guarantee" (~14.8s)."""
from chikoo_reel import img, vo, YELLOW, RED, GREEN

VID = 'l5_story2'
OUT = 'lessons/lesson5/Lesson 5 Story 2.mp4'
BED = [('pad', 0.10)]

v0 = vo(VID, 0, 0.20, 5.45)
v1 = vo(VID, 1, 3.45, 9.56)
v2 = vo(VID, 2, 2.65, 5.91)

CLIPS = [
    dict(img=img('unit1_rest/l4s3_blocked'), move='pushFace', voice=v0, vdelay=0.0, dur=5.25, fadein=True,
         caps=[('Jadoo ne blocked ped dekha', 0.0, 2.0),
               ('aur nayi information se', 2.0, 3.6),
               ('naya raasta dhoondhna shuru kiya!', 3.6, 5.25)],
         chips=[('RECHECKING ROUTE', 2.0, 5.25, 230, YELLOW)],
         sfx=[('whoosh', 0.0, 0.45), ('pop', 2.0, 0.50)]),

    dict(img=img('lesson2/l2s2_patterns'), move='zoomIn', voice=v1, vdelay=0.0, dur=6.15,
         caps=[('Par ek zaroori baat:', 0.0, 1.3),
               ('training se AI patterns seekhta hai,', 1.3, 3.6),
               ('par 100 percent sahi hone ki guarantee nahi!', 3.6, 6.15)],
         chips=[('NO 100 PERCENT GUARANTEE', 3.6, 6.15, 230, RED)],
         sfx=[('tick', 1.3, 0.45), ('boing', 3.6, 0.50)]),

    dict(img=img('lesson3/l3c3_plan'), move='zoomOut', voice=v2, vdelay=0.0, dur=3.4, fadeout=True,
         caps=[('Isliye naye clues hamesha', 0.0, 1.7),
               ('check karte rehna chahiye!', 1.7, 3.4)],
         chips=[('CHECK NEW CLUES', 0.2, 3.4, 230, GREEN)],
         sfx=[('ding', 0.2, 0.50), ('correct', 1.7, 0.55)]),
]
