from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l6_v6'
OUT = 'lessons/unit 2/lesson6/6. A Small Opening.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v6_01'),
    dur=4.35,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v6/00.wav', 0.20, 4.35),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('sparkle', 2.4, 0.26)],
    chips=[('A SMALL OPENING', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Sab patthar check karne ke baad,', 0.06, 2.35),
      ('humein ek chhota gap mil gaya!', 2.45, 4.05),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v6_02'),
    dur=5.00,
    move='zoomIn',
    voice=('u2_l6_v6/01.wav', 0.20, 5.00),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 2.0, 0.26)],
    chips=[('SAFER NEXT STEP', 0.2, 4.7, 230, GREEN)],
    caps=[
      ('Minkuu khush hoke bola -', 0.08, 1.90),
      ('us result ne humein safer step diya!', 2.15, 4.68),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v6_03'),
    dur=4.35,
    move='pushFace',
    voice=('u2_l6_v6/02.wav', 0.20, 4.35),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.4, 0.26)],
    chips=[('COOL BREEZE', 0.2, 4.1, 230, BLUE)],
    caps=[
      ('Aur dekho...', 0.06, 0.90),
      ('us gap se thandi hawa aa rahi hai!', 1.15, 4.05),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v6_04'),
    dur=4.85,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l6_v6/03.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('correct', 2.6, 0.30)],
    chips=[('STILL A PREDICTION', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Par yaad rakhna...', 0.06, 1.40),
      ('prediction aakhir prediction hi hoti hai!', 1.80, 4.55),
    ],
  ),
]
