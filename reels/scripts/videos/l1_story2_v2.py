"""Lesson 1 - Story 2 v2 (cloned from Story 2, phone example replaced with Screen 3 'What Is AI?')."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_story2_v2'
OUT = 'lessons/lesson1/Lesson 1 Story 2 v2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    # --- Story 2 opening (clips 1-9 from l1_story2.py) ---
    dict(img=img('story2/s12_ruko'), move='zoomIn', dur=1.3, voice=('l1-story/4.wav', 0, 1.2), fadein=True,
         caps=[('Ruko!', 0.15, 1.3)], sfx=[('whoosh', 0.0, 0.6)]),
    dict(img=img('story2/s13_eyes'), move='pushFace', dur=1.4, voice=('l1-story/4.wav', 1.2, 2.5), vdelay=0.0,
         caps=[('Main dekh sakta hoon,', 0.0, 1.4)], chips=[('DEKHNA', 0.05, 1.4)], sfx=[('pop', 0.05, 0.7)]),
    dict(img=img('story2/s14_ear'), move='zoomIn', dur=1.2, voice=('l1-story/4.wav', 2.5, 3.7), vdelay=0.0,
         caps=[('sun sakta hoon,', 0.0, 1.2)], chips=[('SUNNA', 0.05, 1.2)], sfx=[('pop', 0.05, 0.7)]),
    dict(img=img('story2/s15_clue'), move='pushFace', dur=1.45, voice=('l1-story/4.wav', 3.7, 5.1), vdelay=0.0,
         caps=[('clues dhoondh sakta hoon,', 0.0, 1.45)], chips=[('CLUES', 0.05, 1.45)], sfx=[('pop', 0.05, 0.7)]),
    dict(img=img('story2/s16_think'), move='zoomIn', dur=2.0, voice=('l1-story/4.wav', 5.1, 6.96), vdelay=0.0,
         caps=[('aur guess bhi laga sakta hoon!', 0.0, 2.0)], chips=[('GUESS', 0.05, 2.0)], sfx=[('pop', 0.05, 0.7)]),
    dict(img=img('story2/s16_think'), move='pushFace', dur=2.6, voice=('l1-story/5.wav', 0, 2.5),
         caps=[('Par sirf guess se kaam nahi chalega.', 0.1, 2.6)],
         chips=[('RANDOM GUESS', 0.3, 2.6, 230, '0xFFFFFF')],
         texts=[text('X', size=230, color='0xFF3B3B', y=330, start=1.3)],
         sfx=[('boing', 1.3, 0.6)]),
    dict(img=img('story2/s17_determined'), move='pushFace', dur=2.5, voice=('l1-story/5.wav', 2.5, 4.88), vdelay=0.0,
         caps=[('Mujhe information chahiye!', 0.1, 2.5)], chips=[('INFORMATION', 0.35, 2.5)],
         sfx=[('ding', 0.35, 0.6)]),
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=3.35, voice=('l1-story/6.wav', 0, 3.35),
         caps=[('Aur pata hai?', 0.1, 1.4), ('AI bhi yahi karta hai.', 1.4, 3.35)],
         sfx=[('sparkle', 1.4, 0.6)]),
    # INFORMATION -> AI -> KAAM animation
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=3.0, voice=('l1-story/6.wav', 3.35, 5.68), vdelay=0.0, end=True,
         overlays=[
             ('lesson1fx/c_eye.png', "if(lt(t,0.9),40,40+(378-40)*min(1,(t-0.9)/0.35))",
              "if(lt(t,0.9),-420+(620)*min(1,t/0.22),200+(820-200)*min(1,(t-0.9)/0.35))", 'lt(t,1.25)'),
             ('lesson1fx/c_ear.png', "378",
              "if(lt(t,0.9),-420+(620)*min(1,max(0,t-0.15)/0.22),200+(820-200)*min(1,(t-0.9)/0.35))", 'lt(t,1.25)'),
             ('lesson1fx/c_clue.png', "if(lt(t,0.9),716,716-(716-378)*min(1,(t-0.9)/0.35))",
              "if(lt(t,0.9),-420+(620)*min(1,max(0,t-0.3)/0.22),200+(820-200)*min(1,(t-0.9)/0.35))", 'lt(t,1.25)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,0.55,0.95)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-0.5)/0.2)", 'gte(t,0.5)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,1.25)*lt(mod(t,0.3),0.15)*lt(t,2.0)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,1.8)'),
             ('lesson1fx/c_done.png', '358', "1390+200*max(0,1-(t-1.95)/0.18)", 'gte(t,1.95)'),
         ],
         caps=[('Woh information se kaam karta hai!', 0.0, 1.85)],
         texts=[text('INFORMATION', color=YELLOW, end=1.25),
                text('AI ne samjha...', color=BLUE, start=1.25, end=1.95),
                text('...aur kaam kar diya!', color=GREEN, start=1.95)],
         sfx=[('pop', 0.05, 0.7), ('pop', 0.2, 0.7), ('pop', 0.35, 0.7), ('whoosh', 0.9, 0.6),
              ('sparkle', 1.25, 0.6), ('correct', 1.95, 0.7)]),

    # --- Screen 3: "What Is AI?" (replaces phone/face-unlock example) ---
    dict(img=img('story2/s16_think'), move='pushFace', dur=3.4, voice=('l1_concept1/00.wav', 0.2, 3.5), vdelay=0.05,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-(t-1.55)/0.2)", 'gte(t,1.55)')],
         caps=[('Ek sawaal!', 0.05, 1.45), ('AI hota kya hai?', 1.45, 3.4)],
         sfx=[('boing', 1.6, 0.5)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=5.65, end=True, voice=('l1_concept1/01.wav', 0.25, 5.8), vdelay=0.05,
         caps=[('AI matlab', 0.05, 0.85), ('Artificial Intelligence.', 0.85, 2.8), ('Yaani insaan ki banayi hui samajh!', 2.8, 5.65)],
         texts=[
             text('A = ARTIFICIAL', size=80, color=YELLOW, y=600, start=0.85),
             text('I = INTELLIGENCE', size=80, color=BLUE, y=730, start=1.55),
             text('INSAAN KA BANAYA DIMAAG', size=52, y=910, box=GREEN, start=2.8),
         ],
         sfx=[('pop', 0.85, 0.6), ('pop', 1.55, 0.6), ('ding', 2.8, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=5.6, end=True, voice=('l1_concept1/02.wav', 0.2, 5.7), vdelay=0.05,
         capy=50, capfs=56, capw=34,
         caps=[('Socho, tumne aam', 0.0, 1.65), ('pehchaanna kaise seekha?', 1.65, 3.55), ('Bahut saare aam dekh ke!', 3.55, 5.6)],
         overlays=[
             ('fx/l1_concept1_m1.png', '40', "-420+680*min(1,max(0,t-3.55)/0.3)", 'gte(t,3.55)'),
             ('fx/l1_concept1_m2.png', '378', "-420+680*min(1,max(0,t-3.75)/0.3)", 'gte(t,3.75)'),
             ('fx/l1_concept1_m3.png', '716', "-420+680*min(1,max(0,t-3.95)/0.3)", 'gte(t,3.95)'),
         ],
         sfx=[('pop', 3.55, 0.6), ('pop', 3.75, 0.6), ('pop', 3.95, 0.6)]),

    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.5, end=True, voice=('l1_concept1/03.wav', 0.2, 4.55), vdelay=0.05,
         capy=35, capfs=52, capw=36,
         caps=[('Computer bhi waise hi seekhta hai,', 0.0, 2.3), ('bahut saari information dekh ke!', 2.3, 4.5)],
         overlays=[
             ('fx/l1_concept1_m1.png', "if(lt(t,1.3),40,40+(378-40)*min(1,(t-1.3)/0.35))",
              "if(lt(t,1.3),220,220+(820-220)*min(1,(t-1.3)/0.35))", 'lt(t,1.65)'),
             ('fx/l1_concept1_m2.png', "378",
              "if(lt(t,1.3),220,220+(820-220)*min(1,(t-1.3)/0.35))", 'lt(t,1.65)'),
             ('fx/l1_concept1_m3.png', "if(lt(t,1.3),716,716-(716-378)*min(1,(t-1.3)/0.35))",
              "if(lt(t,1.3),220,220+(820-220)*min(1,(t-1.3)/0.35))", 'lt(t,1.65)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,0.5,1.3)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-0.5)/0.2)", 'gte(t,0.5)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,1.65)*lt(mod(t,0.3),0.15)*lt(t,2.7)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,2.55)'),
             ('fx/l1_concept1_out.png', '378', "1390+200*max(0,1-(t-2.7)/0.18)", 'gte(t,2.7)'),
         ],
         texts=[
             text('INFORMATION', size=54, color=YELLOW, y=125, end=1.65),
             text('AI seekh raha hai...', size=54, color=BLUE, y=125, start=1.65, end=2.7),
             text('YEH AAM HAI!', size=54, color=GREEN, y=125, start=2.7),
         ],
         sfx=[('whoosh', 1.3, 0.6), ('sparkle', 1.65, 0.6), ('correct', 2.7, 0.7)]),

    # 4 tasks: pehchaanna, predict, decide, create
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
    dict(img=img('lesson1/l1c1_create'), move='pushFace', dur=1.90, voice=('l1_concept1/04.wav', 4.20, 6.05), vdelay=0.0,
         caps=[('aur kuch naya create karna!', 0.0, 1.90)], chips=[('CREATE', 0.05, 1.90, 230, GREEN)],
         sfx=[('pop', 0.05, 0.6), ('sparkle', 0.6, 0.5)]),

    # --- Back to Story 2 ending: NO DATA -> AI dabba + Chalo ---
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.9, end=True, voice=('r2-what-is-ai/4.wav', 0.2, 4.8), vdelay=0.0,
         overlays=[
             ('lesson1fx/nodata.png', '40', "-420+620*min(1,t/0.3)", 'gte(t,0)'),
             ('lesson1fx/nodata.png', '378', "-420+620*min(1,max(0,t-0.2)/0.3)", 'gte(t,0)'),
             ('lesson1fx/nodata.png', '716', "-420+620*min(1,max(0,t-0.4)/0.3)", 'gte(t,0)'),
             ('lesson1fx/ai.png', '240', '700', 'lt(t,1.7)'),
             ('lesson1fx/ai_off.png', "240+25*sin(t*22)*exp(-(t-1.7)*3)", '700', 'gte(t,1.7)'),
         ],
         caps=[('Lekin bina data ke?', 0.1, 1.68), ('AI bilkul dabba hai!', 1.68, 4.9)],
         sfx=[('pop', 0.05, 0.5), ('pop', 0.25, 0.5), ('pop', 0.45, 0.5), ('boing', 1.7, 0.7)]),

    dict(img=img('story2/s18_reveal'), move='pushFace', dur=5.4, voice=('l1-extra/chalo.wav', 0.0, 4.96), vdelay=0.1,
         chips=[('PEHLA AI IDEA SAMJH AAYA!', 0.2, 5.4, 200, '0x8CF08C')],
         caps=[('Chalo!', 0.2, 1.3), ('Ab isi tarah, mere saath', 1.3, 2.95), ('Lesson 1 complete karte hain!', 2.95, 5.4)],
         fadeout=True,
         sfx=[('sparkle', 0.1, 0.6), ('ding', 4.6, 0.5)]),
]
