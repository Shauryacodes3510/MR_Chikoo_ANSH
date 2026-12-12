"""Lesson 1 - Story 2 "Mujhe Clues Chahiye" (screen scr_1790636806169_x63tt). Voice: audio/l1-story/4-6.wav + reused r2-what-is-ai, l1-s3-what-is-ai, l1-extra/chalo.wav"""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

OUT = 'lessons/lesson1/Lesson 1 Story 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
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
    # INFORMATION -> AI -> KAAM animation: Chikoo's own clue pictures fly into the AI brain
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
    # EXAMPLE 1: face unlock - "Socho..." on Chikoo thinking
    dict(img=img('story2/s16_think'), move='pushFace', dur=0.85, voice=('r2-what-is-ai/0.wav', 0.15, 0.9), vdelay=0.0,
         caps=[('Socho...', 0.0, 0.85)], sfx=[('whoosh', 0.0, 0.4)]),
    dict(img=img('story2/s18_reveal'), move='zoomIn', dur=4.85, end=True, voice=('r2-what-is-ai/0.wav', 0.9, 5.75), vdelay=0.0,
         overlays=[
             ('lesson1fx/ph_lock.png', '200', "330+1590*max(0,1-t/0.35)", 'lt(t,2.15)'),
             ('lesson1fx/ph_face.png', '200', '330', 'between(t,2.15,3.2)'),
             ('lesson1fx/scan.png', '300', "692+400*abs(sin((t-2.15)*3))", 'between(t,2.15,3.2)'),
             ('lesson1fx/ph_open.png', '200', '330', 'gte(t,3.2)'),
         ],
         capy=1640, caps=[('Tumhara phone sirf tumhara face dekh ke', 0.0, 3.17), ('unlock ho jaata hai.', 3.17, 4.85)],
         texts=[text('EXAMPLE: FACE UNLOCK', size=58, y=150, box=YELLOW, start=0.2)],
         sfx=[('whoosh', 0.0, 0.6), ('tick', 2.15, 0.6), ('riser', 2.2, 0.3), ('correct', 3.2, 0.7)]),
    # "Kaise?" - Chikoo reacts
    dict(img=img('story2/s12_ruko'), move='pushFace', dur=1.0, voice=('r2-what-is-ai/0.wav', 5.75, 6.5), vdelay=0.0,
         overlays=[('lesson1fx/qmark.png', '760', "260+120*max(0,1-t/0.2)", 'gte(t,0.05)')],
         caps=[('Kaise?', 0.0, 1.0)], sfx=[('boing', 0.05, 0.5)]),
    # EXAMPLE 2: face (info) -> AI pehchaanta hai -> unlock (kaam)
    dict(img=img('story2/s18_reveal'), move='zoomOut', dur=4.1, end=True, voice=('l1-s3-what-is-ai/4.wav', 0.0, 3.9), vdelay=0.0,
         overlays=[
             ('lesson1fx/e_face.png', '378', "if(lt(t,1.0),-420+620*min(1,t/0.3),200+620*min(1,(t-1.0)/0.4))", 'lt(t,1.45)'),
             ('lesson1fx/arrow.png', '480', '615', 'between(t,0.5,1.1)'),
             ('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-0.5)/0.25)", 'gte(t,0.5)'),
             ('lesson1fx/ring.png', '240', '700', "gte(t,1.4)*lt(mod(t,0.4),0.2)*lt(t,2.6)"),
             ('lesson1fx/arrow.png', '480', '1230', 'gte(t,2.4)'),
             ('lesson1fx/e_open.png', '378', "1390+200*max(0,1-(t-2.6)/0.2)", 'gte(t,2.6)'),
         ],
         capy=60, capfs=62, capw=28,
         caps=[('Toh face unlock?', 0.0, 0.85), ('Woh AI pehchaan raha hai,', 0.85, 2.74), ('tumhara chehra!', 2.74, 4.1)],
         sfx=[('pop', 0.05, 0.7), ('ding', 0.5, 0.5), ('whoosh', 1.0, 0.6), ('sparkle', 1.4, 0.6), ('correct', 2.6, 0.7)]),
    # NO DATA -> AI dabba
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
    # END: Chikoo invites to finish Lesson 1 (no button - the app shows Continue)
    dict(img=img('story2/s18_reveal'), move='pushFace', dur=5.4, voice=('l1-extra/chalo.wav', 0.0, 4.96), vdelay=0.1,
         chips=[('PEHLA AI IDEA SAMJH AAYA!', 0.2, 5.4, 200, '0x8CF08C')],
         caps=[('Chalo!', 0.2, 1.3), ('Ab isi tarah, mere saath', 1.3, 2.95), ('Lesson 1 complete karte hain!', 2.95, 5.4)],
         fadeout=True,
         sfx=[('sparkle', 0.1, 0.6), ('ding', 4.6, 0.5)]),
]

