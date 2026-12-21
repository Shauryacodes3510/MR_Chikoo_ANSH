from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l4_v4'
OUT = 'lessons/unit 2/lesson4/4. The Faint Mark.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v4_01'),
    dur=4.40,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v4/00.wav', 0.20, 4.30),
    vdelay=0.0,
    sfx=[('pop', 0.2, 0.30), ('sparkle', 1.2, 0.25)],
    chips=[('THE FAINT MARK', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Mujhe yaad aa gaya!', 0.08, 1.15),
      ('Yeh clue pehle wali jagah se aaya hai!', 1.35, 4.00),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v4_02'),
    dur=3.95,
    move='zoomIn',
    voice=('u2_l4_v4/01.wav', 0.20, 3.85),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.4, 0.28)],
    chips=[('EARLIER MEMORY', 0.2, 3.6, 230, BLUE)],
    caps=[
      ('Maine bilkul wahi symbol', 0.10, 1.85),
      ('school trail ke paas dekha tha!', 1.90, 3.55),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v4_03'),
    dur=4.95,
    move='pushFace',
    voice=('u2_l4_v4/02.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('sparkle', 0.5, 0.28), ('correct', 2.8, 0.25)],
    chips=[('COMPARE & MATCH', 0.2, 4.6, 230, BLUE)],
    caps=[
      ('Jadoo ne apni screen pe', 0.08, 1.60),
      ('purani memory aur naye mark ko match kiya!', 1.68, 4.55),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v4_04'),
    dur=5.00,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l4_v4/03.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('correct', 2.2, 0.30)],
    chips=[('MEMORY GUIDES US', 0.2, 4.6, 230, GREEN)],
    caps=[
      ('Dekha?', 0.10, 0.90),
      ('Purani info aaj ke task mein', 1.05, 2.75),
      ('rasta dikha rahi hai!', 2.80, 4.55),
    ],
  ),
]
