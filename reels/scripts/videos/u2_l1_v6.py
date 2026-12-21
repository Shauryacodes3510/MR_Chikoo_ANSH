from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l1_v6'
OUT = 'lessons/unit 2/fixed/Rain Begins.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fix_model/u2_l1_v6_01'),
    dur=5.50,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/Rain Begins.wav', 0.00, 5.50),
    vdelay=0.0,
    sfx=[],
    chips=[('RAIN BEGINS', 0.2, 5.3, 230, BLUE)],
    caps=[
      ('Arre! Achanak tez baarish shuru ho gayi...', 0.15, 3.05),
      ('aur doosra group pedon mein gayab!', 3.10, 5.35),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v6_02'),
    dur=3.50,
    move='zoomIn',
    voice=('u2_extracted/Rain Begins.wav', 5.50, 9.00),
    vdelay=0.0,
    sfx=[],
    chips=[('INTO THE CAVE', 0.2, 3.3, 230, YELLOW)],
    caps=[
      ('Jadoo boli: Jaldi!', 0.15, 1.65),
      ('Paas ki cave zyada safe hai!', 1.70, 3.40),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v6_03'),
    dur=9.00,
    move='pushFace',
    voice=('u2_extracted/Rain Begins.wav', 9.00, 18.00),
    vdelay=0.0,
    sfx=[],
    chips=[('BLUE SIGNAL!', 0.2, 8.7, 230, BLUE)],
    caps=[
      ('Ek second ke liye Jadoo ki screen pe', 0.15, 2.85),
      ('wahi halka blue signal blink hua...', 2.95, 5.95),
      ('aur phir gayab!', 6.45, 8.80),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v6_04'),
    dur=6.10,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/Rain Begins.wav', 18.00, 24.10),
    vdelay=0.0,
    sfx=[],
    chips=[('NEXT CLUE INSIDE', 0.2, 5.8, 230, GREEN)],
    caps=[
      ('Lagta hai...', 0.15, 1.55),
      ('is cave ke andar hamara agla clue chhupa hai!', 1.75, 5.85),
    ],
  ),
]
