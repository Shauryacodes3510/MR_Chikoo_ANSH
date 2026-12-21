from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v1'
OUT = 'lessons/unit 2/lesson5/1. Sounds from Outside.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v1_01'),
    dur=4.45,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v1/00.wav', 0.20, 4.35),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('whoosh', 0.1, 0.22)],
    chips=[('SOUNDS FROM OUTSIDE', 0.2, 4.2, 230, YELLOW)],
    caps=[
      ('Suno...', 0.08, 0.65),
      ('tunnel ke andar se ek halki', 1.00, 2.25),
      ('tapping ki aawaaz aa rahi hai!', 2.30, 4.05),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v1_02'),
    dur=6.20,
    move='zoomIn',
    voice=('u2_l5_v1/01.wav', 0.20, 6.15),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 2.2, 0.26)],
    chips=[('A CHANGING SOUND', 0.2, 5.9, 230, BLUE)],
    caps=[
      ('Minkuu ruk gaya aur dhyan se sun raha hai...', 0.12, 3.30),
      ('yeh aawaaz random nahi hai!', 3.65, 5.85),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v1_03'),
    dur=4.95,
    move='pushFace',
    voice=('u2_l5_v1/02.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('pop', 0.3, 0.25)],
    chips=[('WHAT IS AROUND IT?', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Woh bola - mujhe jaanna hai', 0.10, 1.95),
      ('is aawaaz ke aas-paas kya ho raha hai!', 2.00, 4.55),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v1_04'),
    dur=4.55,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l5_v1/03.wav', 0.20, 4.40),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.25), ('correct', 2.2, 0.28)],
    chips=[('CLUE + CONTEXT', 0.2, 4.2, 230, GREEN)],
    caps=[
      ('Kyunki ek clue tabhi samajh aata hai,', 0.08, 2.85),
      ('jab uska context pata ho!', 3.00, 4.15),
    ],
  ),
]
