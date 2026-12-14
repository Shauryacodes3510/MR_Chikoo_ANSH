"""Lesson 5 - Story 1 "A Blocked Path & Training" (screens 0+1+2, ~14.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l5_story1'
OUT = 'lessons/lesson5/Lesson 5 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('unit1_rest/l4s3_blocked'), move='pushFace', dur=4.65, voice=('l5_story1/00.wav', 0.2, 4.85), vdelay=0.0, shake=True, fadein=True,
         caps=[('Ped girne se raasta band hai!', 0.0, 2.0), ('Par Jadoo aisi mushkilon ke liye kaise seekhi?', 2.0, 4.65)],
         chips=[('PATH BLOCKED!', 0.2, 4.65, 230, RED)],
         sfx=[('impact', 0.2, 0.7), ('boing', 2.2, 0.5)]),

    dict(img=img('lesson2/l2s2_patterns'), move='zoomIn', dur=4.55, voice=('l5_story1/01.wav', 0.2, 4.75), vdelay=0.0, glow=True,
         caps=[('Jadoo ne bahut saare safe aur', 0.0, 2.2), ('blocked raaston ke examples dekhe hain!', 2.2, 4.55)],
         chips=[('EXAMPLES -> PATTERNS', 0.2, 4.55, 230, YELLOW)],
         sfx=[('sparkle', 0.2, 0.6)]),

    dict(img=img('lesson2/l2c1_examples'), move='pushFace', dur=4.7, voice=('l5_story1/02.wav', 0.2, 4.7), vdelay=0.0, fadeout=True,
         caps=[('Examples se AI model ko patterns', 0.0, 2.3), ('sikhane ko Training kehte hain!', 2.3, 4.7)],
         chips=[('TRAINING', 2.3, 4.7, 230, GREEN)],
         sfx=[('correct', 2.3, 0.6)]),
]
