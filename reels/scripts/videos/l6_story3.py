"""Lesson 6 - Story 3 "Glowing Pattern Leads to the River"."""
from chikoo_reel import img, text, vo, length, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l6_story3'
OUT = 'lessons/lesson6/Lesson 6 Story 3.mp4'
BED = [('rain', 0.10)]

v0 = vo(VID, 0, 0.15, 5.70)
v1 = vo(VID, 1, 0.15, 5.30)
v2 = vo(VID, 2, 0.15, 4.05)

CLIPS = [
    dict(img=img('lesson1/l1s4_marks'), move='zoomIn', voice=v0, vdelay=0.05, dur=5.65,
         fadein=True, shake=True, glow=True, capy=1500,
         caps=[
             ('Ruko!', 0.10, 0.90),
             ('Yeh doosra pattern', 0.91, 3.35),
             ('animal footprints nahi hai!', 3.36, 5.65),
         ],
         chips=[('SECOND PATTERN!', 0.95, 5.65, 200, YELLOW)],
         sfx=[('impact', 0.10, 0.75), ('pop', 0.95, 0.55)]),

    dict(img=img('lesson3/l3s3_mark_zoom'), move='zoomIn', voice=v1, vdelay=0.05, dur=5.30,
         glow=True, capy=1500,
         caps=[
             ('Yeh bilkul us ajeeb patthar', 0.12, 1.45),
             ('ke chamakte nishaan jaisa hai!', 1.46, 3.05),
             ('Aur yeh nadi ki taraf ja raha hai!', 3.06, 5.30),
         ],
         chips=[('MATCHES THE ROCK!', 0.20, 5.30, 180, BLUE)],
         sfx=[('sparkle', 0.20, 0.50), ('ding', 1.46, 0.50), ('pop', 3.06, 0.50)]),

    dict(img=img('unit1_rest/l7s1_river_fork'), move='zoomOut', voice=v2, vdelay=0.05, dur=4.20,
         fadeout=True, capy=1560,
         caps=[
             ('Koi hamse pehle idhar se gaya hai!', 0.15, 2.35),
             ('Chalo follow karte hain!', 2.36, 4.20),
         ],
         chips=[('FOLLOW TO RIVER!', 2.35, 4.20, 200, GREEN)],
         sfx=[('whoosh', 0.05, 0.45), ('pop', 2.35, 0.55), ('correct', 2.55, 0.55)]),
]
