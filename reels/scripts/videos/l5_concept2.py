"""Lesson 5 - Concept 2 "Examples Build a Model" (screen 7, ~11.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l5_concept2'
OUT = 'lessons/lesson5/Lesson 5 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2c1_examples'), move='pushFace', dur=2.2, voice=('l5_concept2/00.wav', 0.2, 2.4), vdelay=0.0, fadein=True,
         caps=[('Training ka formula simple hai!', 0.0, 2.2)],
         chips=[('TRAINING FORMULA', 0.2, 2.2, 230, YELLOW)],
         sfx=[('ding', 0.2, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=5.5, voice=('l5_concept2/01.wav', 3.75, 9.22), vdelay=0.0,
         caps=[('Dher saare examples dikhao...', 0.0, 1.7), ('model patterns seekhega...', 1.7, 3.6), ('aur naye input par kaam karega!', 3.6, 5.5)],
         chips=[('EXAMPLES -> PATTERNS', 0.2, 5.5, 230, BLUE)],
         sfx=[('pop', 0.2, 0.5), ('sparkle', 1.7, 0.6), ('correct', 3.6, 0.6)]),

    dict(img=img('scenes/ai_predict'), move='pushFace', dur=3.1, voice=('l5_concept2/02.wav', 0.2, 3.2), vdelay=0.0, fadeout=True,
         caps=[('Examples se hi smart AI model banta hai!', 0.0, 3.1)],
         chips=[('TRAINED MODEL', 0.2, 3.1, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
