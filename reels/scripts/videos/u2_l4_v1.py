from chikoo_reel import img, YELLOW, BLUE, GREEN, RED

VID = 'u2_l4_v1'
OUT = 'lessons/unit 2/lesson4/1. Old Tricks, New Problem.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v1_01'),
    dur=5.10,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v1/00.wav', 0.20, 4.95),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('whoosh', 0.1, 0.22)],
    chips=[('OLD TRICKS, NEW PROBLEM', 0.2, 4.8, 230, YELLOW)],
    caps=[
      ('Ruko...', 0.10, 0.70),
      ('yeh rasta toh do tang tunnels', 1.20, 2.95),
      ('mein split ho gaya!', 3.00, 4.65),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v1_02'),
    dur=5.80,
    move='zoomIn',
    voice=('u2_l4_v1/01.wav', 0.20, 5.75),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.8, 0.28)],
    chips=[('A FAMILIAR MARK', 0.2, 5.5, 230, BLUE)],
    caps=[
      ('Aur deewar pe yeh painted mark...', 0.10, 3.25),
      ('mujhe jaana-pehchana lag raha hai!', 3.50, 5.45),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v1_03'),
    dur=3.70,
    move='pushFace',
    voice=('u2_l4_v1/02.wav', 0.20, 3.55),
    vdelay=0.0,
    sfx=[('boing', 0.1, 0.25)],
    chips=[('SEEN IT BEFORE?', 0.2, 3.4, 230, RED)],
    caps=[
      ('Wait...', 0.10, 0.65),
      ('maine yeh symbol pehle bhi dekha hai!', 0.80, 3.25),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v1_04'),
    dur=5.00,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l4_v1/03.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('sparkle', 0.5, 0.28), ('correct', 2.8, 0.28)],
    chips=[('PAST INFO CAN HELP', 0.2, 4.6, 230, GREEN)],
    caps=[
      ('Lagta hai purani information', 0.15, 2.55),
      ('ab hamari madad kar sakti hai!', 2.75, 4.55),
    ],
  ),
]
