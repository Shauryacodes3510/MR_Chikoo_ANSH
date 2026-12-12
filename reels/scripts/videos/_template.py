"""TEMPLATE - copy to scripts/videos/<id>.py, e.g. l2_story1.py, then fill in.
Render: python scripts/make_video.py <id> --sheet
Every clip = one image + one camera move + (part of) one voice line + captions + optional chips/graphics/SFX.
"""
from chikoo_reel import img, text, vo, length, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l2_story1'                                  # = audio/<VID>/ and src/voice/<VID>.json
OUT = 'lessons/lesson2/Lesson 2 Story 1.mp4'
BED = [('rain', 0.10)]                             # story in rain: rain | calm/concept: pad | none: []

v0 = vo(VID, 0)                                    # whole line 00
v1a = vo(VID, 1, 0.0, 1.6)                         # line 01, first part  (split at a pause from chikoo_voice.py times)
v1b = vo(VID, 1, 1.6)                              # line 01, rest

CLIPS = [
    dict(img=img('lesson2/l2s1_open'), move='zoomIn', voice=v0, dur=length(v0), fadein=True,
         caps=[('First caption phrase', 0.1, 1.5), ('second phrase', 1.5, 99)],
         sfx=[('whoosh', 0.0, 0.5)]),
    dict(img=img('lesson2/l2s1_shock'), move='pushFace', voice=v1a, vdelay=0.0, dur=length(v1a, 0.0), shake=True,
         caps=[('Shocked line!', 0.0, 99)], chips=[('BIG WORD', 0.2, 99, 230, RED)],
         sfx=[('impact', 0.1, 0.8)]),
    dict(img=img('lesson2/l2s1_calm'), move='zoomOut', voice=v1b, vdelay=0.0, dur=length(v1b, 0.4), fadeout=True,
         caps=[('Last phrase.', 0.0, 99)]),
]
