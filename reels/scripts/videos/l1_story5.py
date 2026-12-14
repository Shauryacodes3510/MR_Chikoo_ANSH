"""Lesson 1 - Story 5 "Patton Ke Neeche" (screen scr_1790636806182_3d1k3, ~17.0s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_story5'
OUT = 'lessons/lesson1/Lesson 1 Story 5.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1s5_leaves'), move='pushFace', dur=2.85, voice=('l1_story5/00.wav', 0.15, 3.0), vdelay=0.0, fadein=True,
         caps=[('Yeh patte...', 0.0, 1.3), ('kuch chhupa rahe hain.', 1.3, 2.85)],
         sfx=[('swoosh_low', 0.2, 0.5), ('swoosh_low', 1.2, 0.5)]),

    dict(img=img('scenes/glowing_box'), move='zoomIn', dur=1.85, voice=('l1_story5/01.wav', 0.2, 2.05), vdelay=0.0, glow=True,
         caps=[('Ek chhota sa dabba!', 0.0, 1.85)],
         sfx=[('sparkle', 0.1, 0.6)]),

    dict(img=img('lesson1/l1s5_touch'), move='pushFace', dur=2.90, voice=('l1_story5/01.wav', 2.05, 4.95), vdelay=0.0, glow=True,
         caps=[('Aur yeh toh... abhi bhi garam hai!', 0.0, 2.90)],
         chips=[('GARAM!', 1.5, 2.90, 230, RED)],
         sfx=[('heartbeat', 0.0, 0.5)]),

    dict(img=img('lesson1/l1s5_touch'), move='zoomOut', dur=4.75, voice=('l1_story5/02.wav', 0.2, 4.95), vdelay=0.0,
         caps=[('Matlab andar kuch', 0.0, 2.0), ('thodi der pehle tak chal raha tha.', 2.0, 4.75)],
         chips=[('ABHI-ABHI CHALA THA', 0.2, 4.75, 230, YELLOW)],
         sfx=[('tick', 0.3, 0.6), ('tick', 1.0, 0.6)]),

    dict(img=img('lesson1/l1s5_lookaround'), move='look', dur=2.25, voice=('l1_story5/03.wav', 0.25, 2.5), vdelay=0.0,
         caps=[('Yeh yahan galti se nahi aaya...', 0.0, 2.25)],
         sfx=[('wind', 0.0, 0.3), ('heartbeat', 0.3, 0.6)]),

    dict(img=img('scenes/glowing_box'), move='pushFace', dur=2.35, voice=('l1_story5/04.wav', 0.35, 2.3), vdelay=0.0, glow=True, fadeout=True,
         overlays=[('lesson1fx/qmark.png', '760', "240+120*max(0,1-t/0.2)", 'gte(t,0.1)')],
         chips=[('KHOLUN?', 0.1, 2.35, 230, YELLOW)],
         caps=[('Kya main ise kholun?', 0.0, 2.35)],
         sfx=[('riser', 0.0, 0.4), ('boing', 1.6, 0.4)]),
]
