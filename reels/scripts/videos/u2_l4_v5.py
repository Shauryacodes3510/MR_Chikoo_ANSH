from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l4_v5'
OUT = 'lessons/unit 2/lesson4/5. Remember, Retrieve, Use.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v5_01'),
    dur=4.20,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v5/00.wav', 0.20, 4.15),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('pop', 2.2, 0.28)],
    chips=[('HOW MEMORY WORKS', 0.2, 3.9, 230, YELLOW)],
    caps=[
      ('AI memory kaam kaise karti hai?', 0.10, 2.00),
      ('Sirf teen simple steps!', 2.22, 3.85),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v5_02'),
    dur=4.85,
    move='zoomIn',
    voice=('u2_l4_v5/01.wav', 0.20, 4.80),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.2, 0.28)],
    chips=[('STEP 1: REMEMBER', 0.2, 4.6, 230, BLUE)],
    caps=[
      ('Step one: Remember -', 0.10, 1.95),
      ('sirf useful info save karo!', 2.10, 4.50),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v5_03'),
    dur=4.90,
    move='pushFace',
    voice=('u2_l4_v5/02.wav', 0.20, 4.80),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('sparkle', 1.2, 0.28)],
    chips=[('STEP 2: RETRIEVE', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Step two: Retrieve -', 0.08, 1.70),
      ('zaroorat pe sahi part nikaalo!', 1.85, 4.50),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v5_04'),
    dur=6.90,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l4_v5/03.wav', 0.20, 6.85),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('correct', 4.3, 0.30)],
    chips=[('STEP 3: USE', 0.2, 6.6, 230, GREEN)],
    caps=[
      ('Step three: Use -', 0.08, 2.25),
      ('aur usse abhi ke kaam mein lagao!', 2.35, 4.15),
      ('Remember, Retrieve, Use!', 4.25, 6.55),
    ],
  ),
]
