"""Lesson 1 - Story 4 "Ajeeb Patthar" (screen scr_1790636806178_325x2, ~19.9s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_story4'
OUT = 'lessons/lesson1/Lesson 1 Story 4.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1s4_rocks'), move='panUp', dur=4.2, voice=('l1_story4/00.wav', 0.2, 4.4), vdelay=0.0, fadein=True,
         caps=[('Raaste mein bahut saare patthar the...', 0.0, 2.7), ('sab ek jaise.', 2.8, 4.2)],
         sfx=[('swoosh_low', 0.1, 0.5), ('chirp', 0.5, 0.4)]),

    dict(img=img('scenes/clue_rock'), move='pushFace', dur=2.7, voice=('l1_story4/01.wav', 0.2, 2.9), vdelay=0.0, glow=True,
         caps=[('Par yeh wala... alag hai!', 0.0, 2.7)],
         sfx=[('sparkle', 1.6, 0.6)]),

    dict(img=img('lesson1/l1s4_marks'), move='zoomIn', dur=2.7, voice=('l1_story4/01.wav', 2.9, 5.6), vdelay=0.0, glow=True,
         caps=[('Is par ajeeb se chamakte nishaan hain!', 0.0, 2.7)],
         chips=[('AJEEB NISHAAN', 0.2, 2.7, 230, BLUE)],
         sfx=[('riser', 0.0, 0.3)]),

    dict(img=img('story2/s15_clue'), move='zoomIn', dur=5.6, end=True, voice=('l1_story4/02.wav', 0.25, 5.85), vdelay=0.0,
         capy=40, capfs=56, capw=34,
         caps=[('Baaki sab normal...', 0.0, 2.65), ('toh sirf yeh ek alag kyun hai?', 2.65, 5.6)],
         overlays=[
             ('fx/l1_story4_norm.png', '40', "-420+660*min(1,max(0,t-0.2)/0.25)", 'gte(t,0.2)'),
             ('fx/l1_story4_norm.png', '378', "-420+660*min(1,max(0,t-0.4)/0.25)", 'gte(t,0.4)'),
             ('fx/l1_story4_norm.png', '716', "-420+660*min(1,max(0,t-0.6)/0.25)", 'gte(t,0.6)'),
             ('fx/l1_story4_alag.png', '378', "760+80*max(0,1-(t-2.8)/0.2)", 'gte(t,2.8)'),
         ],
         texts=[text('ODD ONE OUT', size=60, color=YELLOW, y=130, start=2.8)],
         sfx=[('pop', 0.2, 0.5), ('sparkle', 2.8, 0.6), ('boing', 4.8, 0.6)]),

    dict(img=img('lesson1/l1s4_notebook'), move='pushFace', dur=4.7, voice=('l1_story4/03.wav', 0.2, 4.6), vdelay=0.0, fadeout=True,
         caps=[('Yeh mera pehla clue hai.', 0.0, 2.3), ('Ise main yaad rakhunga!', 2.3, 4.7)],
         chips=[('CLUE #1 SAVED', 0.3, 4.7, 230, GREEN)],
         sfx=[('correct', 0.3, 0.6), ('sparkle', 2.6, 0.5)]),
]
