"""Lesson 3 - Concept 2 "Useful Data Beats Random Data" (screen 10, ~15.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_concept2'
OUT = 'lessons/lesson3/Lesson 3 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3c2_junk'), move='zoomIn', dur=5.8, voice=('l3_concept2/00.wav', 0.2, 6.0), vdelay=0.0, shake=True, fadein=True,
         caps=[('Kya dher saara random data dene se', 0.0, 2.8), ('AI smart ban jaata hai? Bilkul nahi!', 2.8, 5.8)],
         chips=[('RANDOM DATA?', 0.2, 5.8, 230, RED)],
         sfx=[('boing', 4.5, 0.6)]),

    dict(img=img('lesson3/l3c2_clean'), move='pushFace', dur=5.0, voice=('l3_concept2/01.wav', 0.2, 5.2), vdelay=0.0,
         caps=[('Be-matlab ka data AI ko confuse karta hai.', 0.0, 2.7), ('Sirf kaam ka relevant data chahiye!', 2.7, 5.0)],
         chips=[('RELEVANT DATA ONLY', 2.7, 5.0, 230, YELLOW)],
         sfx=[('ding', 2.7, 0.6)]),

    dict(img=img('lesson3/l3c2_clean'), move='zoomIn', dur=4.3, voice=('l3_concept2/02.wav', 0.2, 4.5), vdelay=0.0, fadeout=True,
         caps=[('Yaad rakho: Useful data hamesha', 0.0, 2.1), ('random data se jeet-ta hai!', 2.1, 4.3)],
         chips=[('USEFUL > RANDOM', 0.2, 4.3, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
