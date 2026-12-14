"""Lesson 1 - Concept 3 "AI Ke 4 Kaam" (screen scr_1790636806179_u15o2, ~27.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_concept3'
OUT = 'lessons/lesson1/Lesson 1 Concept 3.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s18_reveal'), move='pushFace', dur=3.45, voice=('l1_concept3/00.wav', 0.2, 3.65), vdelay=0.0, fadein=True,
         caps=[('AI information se', 0.0, 1.6), ('chaar bade kaam karta hai!', 1.6, 3.45)],
         chips=[('AI KE 4 KAAM', 0.2, 3.45, 230, YELLOW)],
         sfx=[('riser', 0.0, 0.3), ('sparkle', 1.6, 0.6)]),

    dict(img=img('scenes/ai_recognise'), move='zoomIn', dur=4.10, voice=('l1_concept3/01.wav', 0.2, 4.3), vdelay=0.0,
         caps=[('Ek: Pehchaanna!', 0.0, 1.7), ('Jaise phone tumhara chehra pehchaanta hai.', 1.7, 4.10)],
         chips=[('1. RECOGNISE', 0.1, 4.10, 230, YELLOW)],
         sfx=[('pop', 0.1, 0.6)]),

    dict(img=img('scenes/ai_predict'), move='zoomIn', dur=3.25, voice=('l1_concept3/02.wav', 0.2, 3.45), vdelay=0.0,
         caps=[('Do: Predict!', 0.0, 1.3), ('Jaise kal baarish hogi ya nahi.', 1.3, 3.25)],
         chips=[('2. PREDICT', 0.1, 3.25, 230, BLUE)],
         sfx=[('pop', 0.1, 0.6)]),

    dict(img=img('scenes/ai_recommend'), move='zoomIn', dur=3.75, voice=('l1_concept3/03.wav', 0.2, 3.95), vdelay=0.0,
         caps=[('Teen: Recommend!', 0.0, 1.6), ('Jaise tumhara agla favourite gaana.', 1.6, 3.75)],
         chips=[('3. RECOMMEND', 0.1, 3.75, 230, GREEN)],
         sfx=[('pop', 0.1, 0.6)]),

    dict(img=img('scenes/ai_decide'), move='zoomIn', dur=4.55, voice=('l1_concept3/04.wav', 0.2, 4.75), vdelay=0.0,
         caps=[('Chaar: Decide!', 0.0, 1.7), ('Jaise ghar jaane ka sabse fast raasta.', 1.7, 4.55)],
         chips=[('4. DECIDE', 0.1, 4.55, 230, RED)],
         sfx=[('pop', 0.1, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=5.25, end=True, voice=('l1_concept3/05.wav', 0.2, 5.45), vdelay=0.0,
         capy=35, capfs=54, capw=34,
         caps=[('Formula simple hai:', 0.0, 1.3), ('Input...', 1.3, 2.2), ('AI...', 2.2, 3.8), ('Result!', 3.8, 5.25)],
         overlays=[
             ('fx/l1_concept3_in.png', '378',
              "if(lt(t,2.3),-420+640*min(1,max(0,t-1.2)/0.25),220+(820-220)*min(1,(t-2.3)/0.35))", 'between(t,1.2,2.65)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,1.8,2.3)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-1.8)/0.2)", 'gte(t,1.8)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,2.65)*lt(mod(t,0.3),0.15)*lt(t,3.7)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,3.6)'),
             ('fx/l1_concept3_out.png', '378', "1390+200*max(0,1-(t-3.8)/0.18)", 'gte(t,3.8)'),
         ],
         texts=[
             text('INPUT', size=56, color=YELLOW, y=125, start=1.2, end=2.65),
             text('AI', size=56, color=BLUE, y=125, start=2.65, end=3.8),
             text('RESULT', size=56, color=GREEN, y=125, start=3.8),
         ],
         sfx=[('pop', 1.2, 0.6), ('sparkle', 2.65, 0.6), ('correct', 3.8, 0.7)]),

    dict(img=img('story2/s18_reveal'), move='pushFace', dur=3.20, voice=('l1_concept3/06.wav', 0.15, 3.15), vdelay=0.0, fadeout=True,
         caps=[('Information andar,', 0.0, 1.4), ('kaam bahar!', 1.4, 3.20)],
         chips=[('INPUT -> AI -> RESULT', 0.2, 3.20, 230, GREEN)],
         sfx=[('ding', 0.2, 0.6)]),
]
