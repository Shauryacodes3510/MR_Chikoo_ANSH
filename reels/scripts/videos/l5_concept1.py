"""Lesson 5 - Concept 1 "Quick, Draw!" (screen 5, ~12.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l5_concept1'
OUT = 'lessons/lesson5/Lesson 5 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l5c1_quickdraw'), move='pushFace', dur=3.8, voice=('l5_concept1/00.wav', 3.3, 7.05), vdelay=0.0, fadein=True,
         caps=[('AI ko train karna hai?', 0.0, 1.6), ('Google ka Quick Draw try karo!', 1.6, 3.8)],
         chips=[('QUICK, DRAW!', 1.6, 3.8, 230, BLUE)],
         sfx=[('sparkle', 1.6, 0.6)]),

    dict(img=img('scenes/ai_recognise'), move='zoomIn', dur=5.1, voice=('l5_concept1/01.wav', 2.6, 7.66), vdelay=0.0,
         caps=[('Tum jaldi se doodle banao, AI guess karega!', 0.0, 2.6), ('Tumhari drawings uske examples hain!', 2.6, 5.1)],
         chips=[('YOUR DOODLES = DATA', 0.2, 5.1, 230, YELLOW)],
         sfx=[('pop', 0.2, 0.5), ('ding', 2.6, 0.6)]),

    dict(img=img('unit1_rest/l5c1_quickdraw'), move='pushFace', dur=3.2, voice=('l5_concept1/02.wav', 0.2, 3.4), vdelay=0.0, fadeout=True,
         caps=[('Jitne zyada examples,', 0.0, 1.7), ('utni achhi training!', 1.7, 3.2)],
         chips=["LET'S TRAIN AI!", 0.2, 3.2, 230, GREEN] if False else [('TRAIN AI!', 0.2, 3.2, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
