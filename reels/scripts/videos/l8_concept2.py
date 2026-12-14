"""Lesson 8 - Concept 2 "Recap: Your AI Foundation" (screen 11, ~11.8s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l8_concept2'
OUT = 'lessons/lesson8/Lesson 8 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s18_reveal'), move='pushFace', dur=6.0, voice=('l8_concept2/00.wav', 0.2, 6.2), vdelay=0.0, fadein=True,
         caps=[('Chalo Unit 1 recap karein!', 0.0, 2.0), ('AI data use karta hai, algorithms steps banate hain!', 2.0, 6.0)],
         chips=[('UNIT 1 RECAP', 0.2, 6.0, 230, YELLOW)],
         sfx=[('pop', 0.2, 0.5), ('ding', 2.4, 0.5)]),

    dict(img=img('lesson3/l3c3_plan'), move='zoomIn', dur=5.6, voice=('l8_concept2/01.wav', 0.2, 5.8), vdelay=0.0, fadeout=True,
         caps=[('Training se model seekhta hai, patterns pehchaanta hai,', 0.0, 3.6), ('aur If-Then rules action lete hain!', 3.6, 5.6)],
         chips=[('AI FOUNDATION!', 0.2, 5.6, 230, GREEN)],
         sfx=[('sparkle', 0.2, 0.5), ('correct', 3.6, 0.6)]),
]
