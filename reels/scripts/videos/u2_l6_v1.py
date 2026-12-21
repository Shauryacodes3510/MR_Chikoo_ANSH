from chikoo_reel import img, YELLOW, BLUE, GREEN, RED

VID = 'u2_l6_v1'
OUT = 'lessons/unit 2/lesson6/1. Getting Smarter.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v1_01'),
    dur=4.40,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v1/00.wav', 0.20, 4.30),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('whoosh', 0.1, 0.22)],
    chips=[('GETTING SMARTER', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Ruko!', 0.08, 0.60),
      ('Aage ka rasta dheele pattharon', 1.00, 2.55),
      ('ki deewar se band hai!', 2.60, 4.00),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v1_02'),
    dur=5.10,
    move='zoomIn',
    voice=('u2_l6_v1/01.wav', 0.20, 5.05),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.8, 0.26)],
    chips=[('CHECKING THE ROCKS', 0.2, 4.8, 230, BLUE)],
    caps=[
      ('Jadoo ne kai patthar check kiye...', 0.08, 2.00),
      ('kuch safe hain, kuch hil rahe hain!', 2.35, 4.78),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v1_03'),
    dur=5.05,
    move='pushFace',
    voice=('u2_l6_v1/02.wav', 0.20, 4.95),
    vdelay=0.0,
    sfx=[('boing', 0.2, 0.25)],
    chips=[('NOT SURE!', 0.2, 4.7, 230, RED)],
    caps=[
      ('Jadoo boli -', 0.10, 1.50),
      ('main is wale pe poori sure nahi hoon!', 1.82, 4.70),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v1_04'),
    dur=3.90,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l6_v1/03.wav', 0.20, 3.80),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.25), ('correct', 1.8, 0.28)],
    chips=[('NOT EQUALLY CERTAIN', 0.2, 3.6, 230, GREEN)],
    caps=[
      ('Kyunki AI ka har result', 0.08, 1.95),
      ('ek jaisa pakka nahi hota!', 2.00, 3.55),
    ],
  ),
]
