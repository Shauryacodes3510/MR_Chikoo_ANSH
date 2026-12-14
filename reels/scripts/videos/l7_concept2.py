"""Lesson 7 - Concept 2 "Rule = Condition + Action" (screen 10, ~9.7s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l7_concept2'
OUT = 'lessons/lesson7/Lesson 7 Concept 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.4, voice=('l7_concept2/00.wav', 0.2, 4.6), vdelay=0.0, fadein=True,
         caps=[('Har If-Then Rule ke do hisse hote hain:', 0.0, 2.6), ('Condition aur Action!', 2.6, 4.4)],
         chips=[('CONDITION + ACTION', 2.6, 4.4, 230, YELLOW)],
         sfx=[('pop', 0.2, 0.5), ('ding', 2.6, 0.6)]),

    dict(img=img('unit1_rest/l7s3_bridge'), move='pushFace', dur=5.1, voice=('l7_concept2/01.wav', 0.2, 5.3), vdelay=0.0, fadeout=True,
         caps=[('Condition poochti hai: kya yeh sach hai?', 0.0, 2.6), ('Action batata hai: ab kya karna hai!', 2.6, 5.1)],
         chips=[('ACTION!', 2.6, 5.1, 230, GREEN)],
         sfx=[('correct', 2.6, 0.6)]),
]
