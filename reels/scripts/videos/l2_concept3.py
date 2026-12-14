"""Lesson 2 - Concept 3 "Input -> Model -> Output" (screens 11+12, ~19.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_concept3'
OUT = 'lessons/lesson2/Lesson 2 Concept 3.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2c3_ask'), move='pushFace', dur=3.5, voice=('l2_concept3/00.wav', 0.2, 3.7), vdelay=0.0, fadein=True,
         caps=[('Jadoo, kya tum mere school group ko', 0.0, 2.1), ('dhoondh sakti ho?', 2.1, 3.5)],
         chips=[('FIND GROUP?', 0.2, 3.5, 230, YELLOW)],
         sfx=[('swoosh_low', 0.1, 0.5)]),

    dict(img=img('lesson2/l2s1_watch_talk'), move='zoomIn', dur=4.8, voice=('l2_concept3/01.wav', 0.2, 5.0), vdelay=0.0, glow=True,
         caps=[('Jadoo boli: Haan,', 0.0, 1.3), ('par mujhe pehle aas-paas ki information chahiye!', 1.3, 4.8)],
         chips=[('NEED INPUT', 1.3, 4.8, 230, BLUE)],
         sfx=[('ding', 1.3, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=7.8, end=True, voice=('l2_concept3/02.wav', 0.2, 8.0), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('Formula simple hai:', 0.0, 1.7), ('Naya Input...', 1.7, 3.5), ('AI Model...', 3.5, 5.5), ('aur useful Output!', 5.5, 7.8)],
         overlays=[
             ('fx/l2_c3_in.png', '378',
              "if(lt(t,3.5),-420+640*min(1,max(0,t-1.7)/0.25),220+(820-220)*min(1,(t-3.5)/0.35))", 'between(t,1.7,3.85)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,2.5,3.5)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-2.5)/0.2)", 'gte(t,2.5)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,3.85)*lt(mod(t,0.3),0.15)*lt(t,5.4)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,5.3)'),
             ('fx/l2_c3_out.png', '378', "1390+200*max(0,1-(t-5.5)/0.18)", 'gte(t,5.5)'),
         ],
         texts=[
             text('NEW INPUT', size=54, color=BLUE, y=125, start=1.7, end=3.85),
             text('AI MODEL', size=54, color=YELLOW, y=125, start=3.85, end=5.5),
             text('USEFUL OUTPUT', size=54, color=GREEN, y=125, start=5.5),
         ],
         sfx=[('pop', 1.7, 0.5), ('sparkle', 3.85, 0.6), ('correct', 5.5, 0.7)]),

    dict(img=img('scenes/ai_recognise'), move='pushFace', dur=3.8, voice=('l2_concept3/03.wav', 0.2, 3.8), vdelay=0.0, fadeout=True,
         caps=[('Jaise naya animal photo dekh ke', 0.0, 2.0), ('sahi prediction dena!', 2.0, 3.8)],
         chips=[('INPUT -> MODEL -> OUTPUT', 0.2, 3.8, 230, GREEN)],
         sfx=[('correct', 2.0, 0.6)]),
]
