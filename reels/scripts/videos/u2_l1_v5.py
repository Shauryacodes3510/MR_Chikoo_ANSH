from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l1_v5'
OUT = 'lessons/unit 2/fixed/Many Signals, One Choice.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l1_v5_01'),
    dur=5.00,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/Many Signals, One Choice.wav', 0.00, 5.00),
    vdelay=0.0,
    sfx=[],
    chips=[('MANY SIGNALS, ONE CHOICE', 0.2, 4.8, 230, YELLOW)],
    caps=[
      ('Sirf ek nahi!', 0.15, 1.45),
      ('AI aksar kai saare signals ko saath mein use karta hai!', 1.55, 4.85),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v5_02'),
    dur=6.50,
    move='zoomIn',
    voice=('u2_extracted/Many Signals, One Choice.wav', 5.00, 11.50),
    vdelay=0.0,
    sfx=[],
    chips=[('REAL AI APPS', 0.2, 6.3, 230, BLUE)],
    caps=[
      ('Jaise search, recommendations,', 0.15, 2.55),
      ('aur navigation...', 2.60, 4.15),
      ('sab kai clues milake kaam karte hain!', 4.20, 6.35),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v5_03'),
    dur=4.30,
    move='zoomOut',
    voice=('u2_extracted/Many Signals, One Choice.wav', 11.50, 15.80),
    vdelay=0.0,
    sfx=[],
    chips=[('COMBINE THE CLUES', 0.2, 4.1, 230, GREEN)],
    caps=[
      ('Har useful signal AI ko', 0.15, 1.95),
      ('aur better information deta hai!', 2.00, 4.15),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v5_04'),
    dur=6.23,
    move='pushFace',
    fadeout=True,
    voice=('u2_extracted/Many Signals, One Choice.wav', 15.80, 22.03),
    vdelay=0.0,
    sfx=[],
    chips=[('BETTER DECISIONS', 0.2, 5.9, 230, YELLOW)],
    caps=[
      ('Simple baat hai...', 0.15, 2.05),
      ('achhe signals matlab smarter AI choices!', 2.35, 5.95),
    ],
  ),
]
