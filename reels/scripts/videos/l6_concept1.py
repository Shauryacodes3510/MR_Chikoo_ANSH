"""Lesson 6 - Concept 1 "Google Lens & Pattern Recognition"."""
from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'l6_concept1'
OUT = 'lessons/lesson6/Lesson 6 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1c2_phone'), move='pushFace', dur=3.35,
         voice=('l6_concept1/00.wav', 0.15, 3.45), vdelay=0.0, fadein=True,
         caps=[
             ('Google Lens kaise pehchaanta hai', 0.10, 1.85),
             ('ki koi cheez kya hai?', 1.86, 3.35),
         ],
         chips=[('GOOGLE LENS', 0.15, 3.35, 200, BLUE)],
         sfx=[('whoosh', 0.0, 0.45), ('ding', 0.25, 0.5)]),

    dict(img=img('lesson1/l1c2_plant_photo'), move='zoomIn', dur=4.25,
         voice=('l6_concept1/01.wav', 0.15, 4.35), vdelay=0.0,
         caps=[
             ('Woh photo ke visual clues', 0.10, 1.92),
             ('aur patterns compare karke', 1.93, 3.12),
             ('turant batata hai!', 3.13, 4.25),
         ],
         chips=[('VISUAL PATTERNS', 1.85, 4.25, 200, YELLOW)],
         sfx=[('pop', 1.85, 0.55), ('sparkle', 3.15, 0.5)]),

    dict(img=img('scenes/ai_recognise'), move='zoomOut', dur=4.05,
         voice=('l6_concept1/02.wav', 0.18, 3.90), vdelay=0.0, fadeout=True,
         caps=[
             ('Pattern recognition se', 0.10, 1.60),
             ('AI cheezein pehchaanta hai!', 1.61, 4.05),
         ],
         chips=[('RECOGNISE!', 0.20, 4.05, 180, GREEN)],
         sfx=[('pop', 0.20, 0.55), ('correct', 1.65, 0.65)]),
]
