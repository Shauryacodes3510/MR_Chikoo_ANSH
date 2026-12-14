"""Lesson 1 - Story 3 "Bus Gayab!" (screen scr_1790636806176_emhfp, ~20.6s)."""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

VID = 'l1_story3'
OUT = 'lessons/lesson1/Lesson 1 Story 3.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('lesson1/l1s3_lookback'), move='pushFace', dur=6.4, voice=('l1_story3/00.wav', 0.2, 6.6), vdelay=0.0, fadein=True,
         caps=[('Main sadak se thoda door gaya tha...', 0.1, 3.4), ('phir peeche mud ke dekha.', 3.6, 6.4)],
         sfx=[('swoosh_low', 0.1, 0.5), ('heartbeat', 0.5, 0.4)]),

    dict(img=img('scenes/storm_bus'), move='zoomIn', dur=0.7, flash=[0.05],
         sfx=[('whoosh', 0.0, 0.5)]),

    dict(img=img('story/bg_road'), move='zoomOut', dur=2.7, voice=('l1_story3/01.wav', 0.2, 2.9), vdelay=0.0, shake=True,
         caps=[('Bus... gayab!', 0.0, 2.7)],
         chips=[('BUS GAYAB!', 0.3, 2.7, 230, RED)],
         sfx=[('impact', 0.3, 0.8), ('thunder', 0.4, 0.5)]),

    dict(img=img('story2/s09_alone'), move='zoomOut', dur=2.4, voice=('l1_story3/01.wav', 2.9, 5.3), vdelay=0.0,
         caps=[('Sab log kahan chale gaye?!', 0.0, 2.4)],
         sfx=[('wind', 0.0, 0.3)]),

    dict(img=img('story2/s16_think'), move='zoomIn', dur=4.0, voice=('l1_story3/02.wav', 0.5, 4.5), vdelay=0.0,
         caps=[('Ghabrana nahi hai, Chikoo.', 0.1, 2.5), ('Kuch toh badla hai.', 2.5, 4.0)],
         sfx=[('pad', 0.0, 0.3)]),

    dict(img=img('lesson1/l1s3_tracks'), move='pushFace', dur=3.0, voice=('l1_story3/03.wav', 0.2, 3.2), vdelay=0.0,
         caps=[('Mujhe guess nahi... saboot chahiye.', 0.0, 3.0)],
         chips=[('SABOOT = EVIDENCE', 1.7, 3.0, 230, YELLOW)],
         sfx=[('tick', 0.2, 0.6), ('ding', 1.7, 0.6)]),

    dict(img=img('story2/s17_determined'), move='pushFace', dur=1.4, voice=('l1_story3/03.wav', 3.2, 4.25), vdelay=0.0, fadeout=True,
         caps=[('Evidence!', 0.0, 1.4)],
         chips=[('EVIDENCE DHOONDHO!', 0.1, 1.4, 230, GREEN)],
         sfx=[('sparkle', 0.1, 0.6)]),
]
