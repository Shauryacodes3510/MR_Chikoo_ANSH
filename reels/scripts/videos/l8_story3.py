"""Lesson 8 - Story 3 "Final Mystery: The Signal" (screen 13, ~9.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l8_story3'
OUT = 'lessons/lesson8/Lesson 8 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l7s4_signal'), move='zoomIn', dur=3.9, voice=('l8_story3/00.wav', 0.15, 4.05), vdelay=0.0, glow=True, shake=True, fadein=True,
         caps=[('Ruko!', 0.0, 0.9), ('Woh neeli roshni phir teen baar blink hui!', 0.9, 3.9)],
         chips=[('THE SIGNAL!', 0.9, 3.9, 230, RED)],
         sfx=[('impact', 0.1, 0.6), ('sparkle', 1.2, 0.5)]),

    dict(img=img('unit1_rest/l8s3_final_signal'), move='pushFace', dur=5.6, voice=('l8_story3/01.wav', 0.2, 5.7), vdelay=0.0, glow=True, fadeout=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-(t-3.5)/0.2)", 'gte(t,3.5)')],
         caps=[('Jadoo boli: Yeh signal mera nahi hai!', 0.0, 3.3), ('Toh aakhir yeh bhej kaun raha hai?!', 3.3, 5.6)],
         chips=[('NOT FROM JADOO!', 0.2, 3.3, 230, BLUE), ('WHO SENT IT?!', 3.3, 5.6, 230, YELLOW)],
         sfx=[('riser', 3.2, 0.4), ('boing', 4.8, 0.5)]),
]
