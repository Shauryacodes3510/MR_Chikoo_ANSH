"""Lesson 6 - Concept 2 "AI Compares Examples & Squirrel Clue" (screens 10+11, ~11.8s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l6_concept2'
OUT = 'lessons/lesson6/Lesson 6 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2s2_patterns'), move='zoomIn', dur=5.3, voice=('l6_concept2/00.wav', 0.2, 5.5), vdelay=0.0, glow=True, fadein=True,
         caps=[('AI examples compare karta hai,', 0.0, 2.0), ('useful features dekhta hai, aur naye case pehchaanta hai!', 2.0, 5.3)],
         chips=[('AI COMPARES EXAMPLES', 0.2, 5.3, 230, BLUE)],
         sfx=[('pop', 0.2, 0.5), ('ding', 3.5, 0.6)]),

    dict(img=img('unit1_rest/l6s3_squirrel'), move='pushFace', dur=6.1, voice=('l6_concept2/01.wav', 0.2, 6.2), vdelay=0.0, fadeout=True,
         caps=[('Woh dekho! Ek chhoti si gilheri bhaagi!', 0.0, 3.0), ('Lagta hai yeh chhote animal ke footprints hain!', 3.0, 6.1)],
         chips=[('SQUIRREL CLUE!', 0.2, 6.1, 230, YELLOW)],
         sfx=[('whoosh', 0.2, 0.5), ('sparkle', 3.0, 0.6)]),
]
