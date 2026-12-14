"""Lesson 2 - Story 1 "Jadoo Wakes Up!" (screens 0+1, ~18.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_story1'
OUT = 'lessons/lesson2/Lesson 2 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2s1_openbox'), move='pushFace', dur=5.2, voice=('l2_story1/00.wav', 0.2, 5.4), vdelay=0.0, glow=True, fadein=True,
         caps=[('Maine dabba khola...', 0.0, 2.9), ('aur andar se ek chamakti watch nikli!', 2.9, 5.2)],
         chips=[('GLOWING WATCH', 2.9, 5.2, 230, YELLOW)],
         sfx=[('swoosh_low', 0.1, 0.5), ('sparkle', 2.9, 0.6)]),

    dict(img=img('lesson2/l2s1_watch_talk'), move='zoomIn', dur=4.4, voice=('l2_story1/01.wav', 0.2, 4.6), vdelay=0.0, glow=True,
         caps=[('Arre! Yeh toh bol rahi hai!', 0.0, 2.2), ("Please tell me you're friendly!", 2.2, 4.4)],
         chips=[('YEH BOLTI HAI?!', 0.2, 4.4, 230, RED)],
         sfx=[('boing', 0.2, 0.5), ('sparkle', 2.2, 0.5)]),

    dict(img=img('lesson2/l2s1_jadoo_intro'), move='pushFace', dur=4.35, voice=('l2_story1/02.wav', 0.2, 4.55), vdelay=0.0, glow=True,
         caps=[('Usne kaha: Hello, main Jadoo hoon...', 0.0, 2.9), ('ek AI system!', 2.9, 4.35)],
         chips=[('HELLO, JADOO!', 1.1, 4.35, 230, BLUE)],
         sfx=[('ding', 1.1, 0.6), ('sparkle', 2.9, 0.5)]),

    dict(img=img('story2/s17_determined'), move='pushFace', dur=3.2, voice=('l2_story1/03.wav', 0.2, 3.2), vdelay=0.0, fadeout=True,
         caps=[('Chalo Jadoo,', 0.0, 1.0), ('milke mere school friends ko dhoondhte hain!', 1.0, 3.2)],
         chips=[('NEW PARTNER!', 0.2, 3.2, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
