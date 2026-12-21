from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v2'
OUT = 'lessons/unit 2/lesson5/2. What Is Context.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v2_01'),
    dur=4.55,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v2/00.wav', 0.20, 4.50),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('sparkle', 2.4, 0.28)],
    chips=[('WHAT IS CONTEXT?', 0.2, 4.3, 230, YELLOW)],
    caps=[
      ('Ek super smart AI concept!', 0.06, 2.35),
      ('Isse kehte hain Context!', 2.45, 4.20),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v2_02'),
    dur=6.55,
    move='zoomIn',
    voice=('u2_l5_v2/01.wav', 0.20, 6.50),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.5, 0.25)],
    chips=[('INFO AROUND IT', 0.2, 6.2, 230, BLUE)],
    caps=[
      ('Context matlab kisi word, photo,', 0.10, 2.50),
      ('ya event ke aas-paas ki useful info!', 2.58, 6.15),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v2_03'),
    dur=4.55,
    move='zoomOut',
    voice=('u2_l5_v2/02.wav', 0.20, 4.50),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 1.8, 0.25)],
    chips=[('DIFFERENT CONTEXT', 0.2, 4.2, 230, GREEN)],
    caps=[
      ('Ek hi clue, alag context mein', 0.10, 1.85),
      ('bilkul alag matlab de sakta hai!', 1.90, 4.18),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v2_04'),
    dur=5.00,
    move='pushFace',
    fadeout=True,
    voice=('u2_l5_v2/03.wav', 0.20, 4.90),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.25), ('correct', 2.4, 0.30)],
    chips=[('WHOLE SITUATION', 0.2, 4.7, 230, YELLOW)],
    caps=[
      ('Isliye AI hamesha poori situation', 0.08, 2.00),
      ('dekh ke sahi matlab samajhta hai!', 2.08, 4.60),
    ],
  ),
]
