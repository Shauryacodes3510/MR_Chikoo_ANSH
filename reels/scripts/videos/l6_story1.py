"""Lesson 6 - Story 1 "What Repeats? & Pattern Recognition" (screens 0+1+2, ~14.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l6_story1'
OUT = 'lessons/lesson6/Lesson 6 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l6s1_footprints'), move='zoomIn', dur=6.2, voice=('l6_story1/00.wav', 0.2, 6.4), vdelay=0.0, fadein=True,
         caps=[('Kuch footprints bade hain, kuch chhote...', 0.0, 3.5), ('par kuch shapes baar-baar repeat ho rahe hain!', 3.5, 6.2)],
         chips=[('WHAT REPEATS?', 3.5, 6.2, 230, YELLOW)],
         sfx=[('tick', 0.5, 0.5), ('sparkle', 3.5, 0.6)]),

    dict(img=img('lesson2/l2s2_patterns'), move='pushFace', dur=5.2, voice=('l6_story1/01.wav', 0.2, 5.4), vdelay=0.0, glow=True,
         caps=[('Data mein baar-baar aane wale useful features', 0.0, 3.0), ('ko dhoondhne ko Pattern Recognition kehte hain!', 3.0, 5.2)],
         chips=[('PATTERN RECOGNITION', 3.0, 5.2, 230, BLUE)],
         sfx=[('ding', 3.0, 0.6)]),

    dict(img=img('lesson3/l3s2_scan_river'), move='pushFace', dur=3.1, voice=('l6_story1/02.wav', 0.2, 3.1), vdelay=0.0, fadeout=True,
         caps=[('Chalo dekhte hain Jadoo kya pattern pakadti hai!', 0.0, 3.1)],
         chips=[('SPOT THE CLUES!', 0.2, 3.1, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
