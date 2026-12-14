"""Lesson 1 - Story 2 v2 (Option A: tight ~30s merge of Story 2 + Screen 3 'What Is AI?')."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_story2_v2'
OUT = 'lessons/lesson1/Lesson 1 Story 2 v2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    # --- Part 1: Fast Story 2 Hook (0-6.2s) ---
    dict(img=img('story2/s12_ruko'), move='zoomIn', dur=0.57, voice=('l1_story2_v2/00.wav', 0.15, 0.72), vdelay=0.0, fadein=True,
         caps=[('Ruko!', 0.05, 0.57)], sfx=[('whoosh', 0.0, 0.5)]),
    dict(img=img('story2/s13_eyes'), move='pushFace', dur=0.88, voice=('l1_story2_v2/00.wav', 0.72, 1.60), vdelay=0.0,
         caps=[('Main dekh,', 0.0, 0.88)], chips=[('DEKHNA', 0.05, 0.88)], sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('story2/s14_ear'), move='zoomIn', dur=0.61, voice=('l1_story2_v2/00.wav', 1.60, 2.21), vdelay=0.0,
         caps=[('sun,', 0.0, 0.61)], chips=[('SUNNA', 0.05, 0.61)], sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('story2/s15_clue'), move='pushFace', dur=1.13, voice=('l1_story2_v2/00.wav', 2.21, 3.34), vdelay=0.0,
         caps=[('aur clues dhoondh sakta hoon.', 0.0, 1.13)], chips=[('CLUES', 0.05, 1.13)], sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('story2/s16_think'), move='zoomIn', dur=1.49, voice=('l1_story2_v2/00.wav', 3.34, 4.83), vdelay=0.0,
         caps=[('Par sirf guess nahi,', 0.0, 1.49)],
         chips=[('RANDOM GUESS', 0.1, 1.49, 230, WHITE)],
         texts=[text('X', size=230, color='0xFF3B3B', y=330, start=0.5)],
         sfx=[('boing', 0.5, 0.6)]),
    dict(img=img('story2/s17_determined'), move='pushFace', dur=1.47, voice=('l1_story2_v2/00.wav', 4.83, 6.30), vdelay=0.0,
         caps=[('mujhe information chahiye!', 0.0, 1.47)], chips=[('INFORMATION', 0.2, 1.47)],
         sfx=[('ding', 0.25, 0.6)]),

    # --- Part 2: What Is AI? (6.2-12.7s) ---
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=1.65, voice=('l1_story2_v2/01.wav', 0.20, 1.85), vdelay=0.0,
         caps=[('AI bhi yahi karta hai!', 0.0, 1.65)], sfx=[('sparkle', 0.15, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.90, end=True, voice=('l1_story2_v2/01.wav', 1.85, 6.75), vdelay=0.0,
         caps=[('AI matlab', 0.0, 0.9), ('Artificial Intelligence,', 0.9, 2.7), ('yaani insaan ki banayi hui samajh!', 2.7, 4.9)],
         texts=[
             text('A = ARTIFICIAL', size=80, color=YELLOW, y=600, start=0.9),
             text('I = INTELLIGENCE', size=80, color=BLUE, y=730, start=1.55),
             text('INSAAN KA BANAYA DIMAAG', size=52, y=910, box=GREEN, start=2.7),
         ],
         sfx=[('pop', 0.9, 0.6), ('pop', 1.55, 0.6), ('ding', 2.7, 0.6)]),

    # --- Part 3: Mango example -> Information -> AI -> Result (12.7-18.5s) ---
    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=5.80, end=True, voice=('l1_story2_v2/02.wav', 0.20, 6.00), vdelay=0.0,
         capy=35, capfs=52, capw=36,
         caps=[('Jaise tumne bahut saare aam', 0.0, 2.3), ('dekh ke seekha,', 2.3, 3.3), ('computer bhi information se seekhta hai!', 3.3, 5.8)],
         overlays=[
             ('fx/l1_concept1_m1.png', "if(lt(t,3.3),40,40+(378-40)*min(1,(t-3.3)/0.35))",
              "if(lt(t,3.3),-420+640*min(1,max(0,t-0.8)/0.3),220+(820-220)*min(1,(t-3.3)/0.35))", 'between(t,0.8,3.65)'),
             ('fx/l1_concept1_m2.png', "378",
              "if(lt(t,3.3),-420+640*min(1,max(0,t-1.0)/0.3),220+(820-220)*min(1,(t-3.3)/0.35))", 'between(t,1.0,3.65)'),
             ('fx/l1_concept1_m3.png', "if(lt(t,3.3),716,716-(716-378)*min(1,(t-3.3)/0.35))",
              "if(lt(t,3.3),-420+640*min(1,max(0,t-1.2)/0.3),220+(820-220)*min(1,(t-3.3)/0.35))", 'between(t,1.2,3.65)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,2.8,3.3)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-2.8)/0.2)", 'gte(t,2.8)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,3.65)*lt(mod(t,0.3),0.15)*lt(t,4.5)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,4.4)'),
             ('fx/l1_concept1_out.png', '378', "1390+200*max(0,1-(t-4.5)/0.18)", 'gte(t,4.5)'),
         ],
         texts=[
             text('INFORMATION', size=54, color=YELLOW, y=125, start=0.8, end=3.65),
             text('AI seekh raha hai...', size=54, color=BLUE, y=125, start=3.65, end=4.5),
             text('YEH AAM HAI!', size=54, color=GREEN, y=125, start=4.5),
         ],
         sfx=[('pop', 0.8, 0.5), ('pop', 1.0, 0.5), ('pop', 1.2, 0.5), ('whoosh', 3.3, 0.6), ('sparkle', 3.65, 0.6), ('correct', 4.5, 0.7)]),

    # --- Part 4: 4 Tasks rapid-fire (18.5-24.3s) ---
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=1.24, voice=('l1_concept1/04.wav', 0.2, 1.44), vdelay=0.0,
         caps=[('Phir woh kaam karta hai:', 0.05, 1.24)], sfx=[('ding', 0.1, 0.5)]),
    dict(img=img('scenes/ai_recognise'), move='pushFace', dur=0.89, voice=('l1_concept1/04.wav', 1.44, 2.33), vdelay=0.0,
         caps=[('pehchaanna,', 0.0, 0.89)], chips=[('PEHCHAANNA', 0.05, 0.89, 230, YELLOW)],
         sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('scenes/ai_predict'), move='pushFace', dur=0.88, voice=('l1_concept1/04.wav', 2.33, 3.21), vdelay=0.0,
         caps=[('predict karna,', 0.0, 0.88)], chips=[('PREDICT', 0.05, 0.88, 230, BLUE)],
         sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('scenes/ai_decide'), move='pushFace', dur=0.99, voice=('l1_concept1/04.wav', 3.21, 4.20), vdelay=0.0,
         caps=[('decide karna,', 0.0, 0.99)], chips=[('DECIDE', 0.05, 0.99, 230, RED)],
         sfx=[('pop', 0.05, 0.6)]),
    dict(img=img('lesson1/l1c1_create'), move='pushFace', dur=1.85, voice=('l1_concept1/04.wav', 4.20, 6.05), vdelay=0.0,
         caps=[('aur kuch naya create karna!', 0.0, 1.85)], chips=[('CREATE', 0.05, 1.85, 230, GREEN)],
         sfx=[('pop', 0.05, 0.6), ('sparkle', 0.6, 0.5)]),

    # --- Part 5: No Data -> AI Dabba + Punchy End (24.3-30.5s) ---
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=3.60, end=True, voice=('l1_story2_v2/03.wav', 0.20, 3.80), vdelay=0.0,
         overlays=[
             ('lesson1fx/nodata.png', '40', "-420+620*min(1,t/0.25)", 'gte(t,0)'),
             ('lesson1fx/nodata.png', '378', "-420+620*min(1,max(0,t-0.15)/0.25)", 'gte(t,0)'),
             ('lesson1fx/nodata.png', '716', "-420+620*min(1,max(0,t-0.3)/0.25)", 'gte(t,0)'),
             ('lesson1fx/ai.png', '240', '700', 'lt(t,1.9)'),
             ('lesson1fx/ai_off.png', "240+25*sin(t*22)*exp(-(t-1.9)*3)", '700', 'gte(t,1.9)'),
         ],
         caps=[('Lekin bina data ke AI', 0.05, 1.9), ('bilkul dabba hai!', 1.9, 3.6)],
         sfx=[('pop', 0.05, 0.5), ('pop', 0.2, 0.5), ('pop', 0.35, 0.5), ('boing', 1.9, 0.7)]),

    dict(img=img('story2/s18_reveal'), move='pushFace', dur=2.60, voice=('l1_story2_v2/03.wav', 3.80, 6.20), vdelay=0.1,
         chips=[('PEHLA AI IDEA SAMJH AAYA!', 0.1, 2.6, 200, '0x8CF08C')],
         caps=[('Chalo, Lesson 1 complete karte hain!', 0.1, 2.6)],
         fadeout=True,
         sfx=[('sparkle', 0.1, 0.6), ('ding', 2.0, 0.5)]),
]
