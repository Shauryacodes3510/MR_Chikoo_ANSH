"""Lesson 2 - Story 2 "Jadoo Kaise Seekhti Hai?" (screen 8, ~14.5s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_story2'
OUT = 'lessons/lesson2/Lesson 2 Story 2.mp4'
BED = [('pad', 0.10)]

CLIPS = [
    dict(img=img('story2/s16_think'), move='pushFace', dur=3.1, voice=('l2_story2/00.wav', 0.2, 3.3), vdelay=0.0, fadein=True,
         caps=[('Kya Jadoo bas ek hi answer', 0.0, 1.5), ('rat ke rakhti hai?', 1.5, 3.1)],
         chips=[('RATA-TOOTA?', 0.2, 3.1, 230, WHITE)],
         texts=[text('X', size=210, color='0xFF3B3B', y=330, start=1.5)],
         sfx=[('boing', 1.5, 0.6)]),

    dict(img=img('lesson2/l2s2_patterns'), move='zoomIn', dur=3.8, voice=('l2_story2/01.wav', 0.2, 4.0), vdelay=0.0, glow=True,
         caps=[('Nahi!', 0.0, 0.9), ('Usne hazaaron examples se patterns seekhe hain.', 0.9, 3.8)],
         chips=[('LEARNED PATTERNS', 0.9, 3.8, 230, YELLOW)],
         sfx=[('sparkle', 0.9, 0.6)]),

    dict(img=img('lesson2/l2s2_newleaf'), move='zoomIn', dur=3.4, end=True, voice=('l2_story2/02.wav', 0.2, 3.5), vdelay=0.0,
         capy=35, capfs=54, capw=36,
         caps=[('Nayi information aane par', 0.0, 1.6), ('woh wahi patterns use karti hai!', 1.6, 3.4)],
         overlays=[
             ('fx/l2_s2_1.png', '40', "-420+660*min(1,max(0,t-0.1)/0.25)", 'gte(t,0.1)'),
             ('fx/l2_s2_2.png', '378', "-420+660*min(1,max(0,t-0.9)/0.25)", 'gte(t,0.9)'),
             ('fx/l2_s2_3.png', '716', "-420+660*min(1,max(0,t-1.7)/0.25)", 'gte(t,1.7)'),
         ],
         sfx=[('pop', 0.1, 0.5), ('pop', 0.9, 0.5), ('ding', 1.7, 0.6)]),

    dict(img=img('lesson2/l2s1_jadoo_intro'), move='pushFace', dur=3.6, voice=('l2_story2/03.wav', 0.2, 3.6), vdelay=0.0, fadeout=True,
         caps=[('Yahi toh trained AI model ki asli power hai!', 0.0, 3.6)],
         chips=[('USES EXAMPLES!', 0.2, 3.6, 230, GREEN)],
         sfx=[('correct', 0.2, 0.6)]),
]
