"""Lesson 5 - Story 3 "Strange Footprints" (screen 14, ~13.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l5_story3'
OUT = 'lessons/lesson5/Lesson 5 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l5s3_tree_tracks'), move='pushFace', dur=3.8, voice=('l5_story3/00.wav', 3.7, 7.48), vdelay=0.0, fadein=True,
         caps=[('Main gire hue ped ke paas se', 0.0, 2.0), ('ghoom ke aage badha...', 2.0, 3.8)],
         chips=[('AROUND THE TREE', 0.2, 3.8, 230, YELLOW)],
         sfx=[('swoosh_low', 0.1, 0.5)]),

    dict(img=img('unit1_rest/l6s1_footprints'), move='zoomIn', dur=5.35, voice=('l5_story3/01.wav', 4.45, 9.78), vdelay=0.0,
         caps=[('Aur keechad mein ajeeb footprints mile!', 0.0, 2.8), ('Yeh baar-baar repeat ho rahe hain!', 2.8, 5.35)],
         chips=[('REPEATING PATTERN!', 2.8, 5.35, 230, BLUE)],
         sfx=[('sparkle', 0.2, 0.5), ('heartbeat', 2.8, 0.5)]),

    dict(img=img('unit1_rest/l5s3_tree_tracks'), move='zoomOut', dur=3.5, voice=('l5_story3/02.wav', 0.2, 3.7), vdelay=0.0, fadeout=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-t/0.2)", 'gte(t,0.1)')],
         caps=[('Kiska pattern hai yeh?!', 0.0, 2.0), ('Chalo dhoondhte hain!', 2.0, 3.5)],
         chips=[('WHO IS IT?!', 0.1, 3.5, 230, RED)],
         sfx=[('riser', 0.0, 0.4), ('boing', 1.8, 0.5)]),
]
