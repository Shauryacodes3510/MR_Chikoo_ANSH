"""Lesson 2 - Concept 1 "AI Model Kya Hai?" (screens 2+3, ~18.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_concept1'
OUT = 'lessons/lesson2/Lesson 2 Concept 1.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('lesson2/l2s1_jadoo_intro'), move='pushFace', dur=4.0, voice=('l2_concept1/00.wav', 0.2, 4.2), vdelay=0.0, fadein=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-(t-1.2)/0.2)", 'gte(t,1.2)')],
         caps=[('Par Jadoo kaam kaise karti hai?', 0.0, 2.2), ('Apne AI Model se!', 2.2, 4.0)],
         chips=[('AI MODEL', 2.2, 4.0, 230, YELLOW)],
         sfx=[('boing', 1.2, 0.5), ('sparkle', 2.2, 0.6)]),

    dict(img=img('lesson2/l2c1_examples'), move='zoomOut', dur=5.2, end=True, voice=('l2_concept1/01.wav', 0.2, 5.4), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('AI model ek trained system hai,', 0.0, 2.3), ('jo bahut saare examples se patterns seekhta hai!', 2.3, 5.2)],
         overlays=[
             ('fx/l2_c1_e1.png', '40', "-420+640*min(1,max(0,t-1.8)/0.25)", 'gte(t,1.8)'),
             ('fx/l2_c1_e2.png', '378', "-420+640*min(1,max(0,t-2.0)/0.25)", 'gte(t,2.0)'),
             ('fx/l2_c1_e3.png', '716', "-420+640*min(1,max(0,t-2.2)/0.25)", 'gte(t,2.2)'),
         ],
         texts=[text('TRAINED SYSTEM', size=54, y=720, box=GREEN, start=0.8)],
         sfx=[('pop', 1.8, 0.5), ('pop', 2.0, 0.5), ('ding', 3.5, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.0, end=True, voice=('l2_concept1/02.wav', 0.2, 4.1), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('Phir naya input aane par', 0.0, 1.8), ('wahi seekha hua pattern use karta hai!', 1.8, 4.0)],
         overlays=[
             ('fx/l2_c1_in.png', '378',
              "if(lt(t,1.3),-420+640*min(1,t/0.25),220+(820-220)*min(1,(t-1.3)/0.35))", 'lt(t,1.65)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,0.7,1.3)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-0.7)/0.2)", 'gte(t,0.7)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,1.65)*lt(mod(t,0.3),0.15)*lt(t,2.5)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,2.4)'),
             ('fx/l2_c1_out.png', '378', "1390+200*max(0,1-(t-2.5)/0.18)", 'gte(t,2.5)'),
         ],
         texts=[
             text('NEW INPUT', size=54, color=BLUE, y=125, end=1.65),
             text('AI MODEL', size=54, color=YELLOW, y=125, start=1.65, end=2.5),
             text('PATTERN MATCH!', size=54, color=GREEN, y=125, start=2.5),
         ],
         sfx=[('whoosh', 1.3, 0.6), ('sparkle', 1.65, 0.6), ('correct', 2.5, 0.7)]),

    dict(img=img('lesson2/l2c1_examples'), move='pushFace', dur=4.5, voice=('l2_concept1/03.wav', 0.2, 4.6), vdelay=0.0, fadeout=True,
         caps=[('Toh yaad rakho:', 0.0, 1.3), ('Examples se seekhne wala dimaag...', 1.3, 3.3), ('AI Model!', 3.3, 4.5)],
         chips=[('AI MODEL = TRAINED SYSTEM', 0.2, 4.5, 230, GREEN)],
         sfx=[('ding', 3.3, 0.6)]),
]
