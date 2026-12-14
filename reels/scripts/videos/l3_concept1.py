"""Lesson 3 - Concept 1 "Otter.ai" (screen 5, ~15.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l3_concept1'
OUT = 'lessons/lesson3/Lesson 3 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson3/l3c1_mic'), move='pushFace', dur=4.9, voice=('l3_concept1/00.wav', 0.2, 5.1), vdelay=0.0, fadein=True,
         caps=[('Kya tumhari aawaz bhi data ban sakti hai?', 0.0, 2.5), ('Haan! Otter.ai se!', 2.5, 4.9)],
         chips=[('OTTER.AI', 2.5, 4.9, 230, BLUE)],
         sfx=[('boing', 2.0, 0.5), ('sparkle', 2.5, 0.6)]),

    dict(img=img('lesson3/l3c1_mic'), move='zoomIn', dur=4.8, end=True, voice=('l3_concept1/01.wav', 0.2, 5.0), vdelay=0.0,
         capy=1640, caps=[('Bas mic mein bolo...', 0.0, 1.6), ('aur woh tumhari aawaz ko text mein badal dega!', 1.6, 4.8)],
         overlays=[
             ('fx/l3_c1_ph1.png', '200', "330+1590*max(0,1-t/0.3)", 'lt(t,2.4)'),
             ('lesson1fx/scan.png', '300', "640+460*abs(sin(t*3))", 'between(t,0.5,2.4)'),
             ('fx/l3_c1_ph2.png', '200', '330', 'gte(t,2.4)'),
         ],
         chips=[('VOICE -> TEXT DATA', 0.2, 4.8, 150, YELLOW)],
         sfx=[('tick', 0.5, 0.6), ('correct', 2.4, 0.7)]),

    dict(img=img('story2/s18_reveal'), move='pushFace', dur=5.6, voice=('l3_concept1/02.wav', 0.2, 5.8), vdelay=0.0, fadeout=True,
         caps=[('Yaani text, sound, photo, numbers...', 0.0, 3.6), ('sab kuch AI ka data hai!', 3.6, 5.6)],
         chips=[('SAB KUCH DATA HAI!', 0.2, 5.6, 230, GREEN)],
         sfx=[('ding', 3.6, 0.6)]),
]
