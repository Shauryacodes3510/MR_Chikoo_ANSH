"""Lesson 1 - Story 1 "Main Kho Gaya" (screen scr_1790636806168_aun6z). Voice: audio/l1-story/0-3.wav"""
from chikoo_reel import img, text, YELLOW, BLUE, GREEN, RED, WHITE

OUT = 'lessons/lesson1/Lesson 1 Story 1.mp4'
BED = [('rain', 0.10)]

CLIPS = [
    dict(img=img('story2/s01_window'), move='zoomIn', dur=2.5, voice=('l1-story/0.wav', 0, 2.5), fadein=True,
         caps=[('Hi! Main Chikoo hoon.', 0.2, 2.5)],
         sfx=[('chirp', 0.0, 0.5), ('pop', 0.25, 0.6)]),
    dict(img=img('story2/s02_friends'), move='zoomOut', dur=1.8, voice=('l1-story/0.wav', 2.5, 4.3), vdelay=0.0,
         caps=[('Aaj hum school ke saath', 0.0, 1.8)], sfx=[('sparkle', 0.1, 0.4)]),
    dict(img=img('story2/s03_aerial'), move='panUp', dur=2.0, voice=('l1-story/0.wav', 4.3, 6.04), vdelay=0.0,
         caps=[('jungle trip pe nikle the!', 0.0, 2.0)], sfx=[('whoosh', 0.0, 0.5), ('chirp', 0.6, 0.4)]),
    dict(img=img('story2/s04_sky'), move='zoomOut', dur=1.7, voice=('l1-story/1.wav', 0, 1.7), flash=[0.35, 0.6],
         caps=[('Phir achanak...', 0.1, 1.7)], sfx=[('thunder', 0.3, 0.9), ('wind', 0.0, 0.4)]),
    dict(img=img('story2/s05_scared'), move='pushFace', dur=2.75,
         voice=('l1-story/1.wav', 1.7, 4.45), vdelay=0.0, flash=[0.9], shake=True,
         caps=[('itna bada toofan aaya!', 0.0, 2.75)], chips=[('TOOFAN!', 0.2, 2.75, 230, '0xFF6B6B')],
         sfx=[('thunder', 0.8, 0.8)]),
    dict(img=img('story2/s06_wheel'), move='zoomIn', dur=2.2, voice=('l1-story/1.wav', 4.45, 6.36), vdelay=0.0, shake=True,
         caps=[('Aur hamari bus ruk gayi.', 0.0, 2.2)], chips=[('BUS RUK GAYI', 0.25, 2.2, 230, '0xFF6B6B')],
         sfx=[('impact', 0.15, 0.8)]),
    dict(img=img('story2/s07_steps'), move='zoomIn', dur=3.25, voice=('l1-story/2.wav', 0, 3.25),
         caps=[('Main bas ek minute ke liye bahar nikla...', 0.3, 3.25)], sfx=[('swoosh_low', 0.2, 0.5)]),
    dict(img=img('story2/s08_leaves'), move='look', dur=3.05, voice=('l1-story/2.wav', 3.25, 6.12), vdelay=0.0,
         caps=[('aur ab mera group kahin nahi dikh raha!', 0.0, 3.05)], chips=[('GROUP KAHAN HAI?', 0.4, 3.05)],
         sfx=[('heartbeat', 0.0, 0.7)]),
    dict(img=img('story2/s10_call'), move='pushFace', dur=3.2, voice=('l1-story/3.wav', 0, 3.1), echo=True,
         caps=[('Hello?', 0.2, 1.3), ('Koi hai?', 1.3, 3.2)], sfx=[]),
    dict(img=img('story2/s09_alone'), move='zoomOut', dur=1.9, voice=('l1-story/3.wav', 3.3, 5.15), vdelay=0.0,
         caps=[('Main kho gaya hoon...', 0.1, 1.9)], sfx=[('pad', 0.0, 0.35)]),
    dict(img=img('scenes/lost_closeup'), move='pushFace', dur=2.6, voice=('l1-story/3.wav', 5.15, 7.32), vdelay=0.0,
         caps=[('Kya tum meri help karoge?', 0.1, 2.6)], sfx=[]),
]

