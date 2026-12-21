from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l6_v3'
OUT = 'lessons/unit 2/lesson6/3. Try Teachable Machine.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v3_01'),
    dur=4.10,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v3/00.wav', 0.20, 4.05),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('pop', 0.5, 0.25)],
    chips=[('TRY TEACHABLE MACHINE', 0.2, 3.8, 230, YELLOW)],
    caps=[
      ('Chalo khud dekhte hain', 0.08, 1.75),
      ('AI kitna sure ya unsure hota hai!', 1.82, 3.75),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v3_02'),
    dur=5.30,
    move='zoomIn',
    voice=('u2_l6_v3/01.wav', 0.20, 5.28),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.6, 0.26)],
    chips=[('CREATE & TRAIN', 0.2, 5.0, 230, BLUE)],
    caps=[
      ('Teachable Machine kholo,', 0.08, 1.40),
      ('do image groups banao,', 1.55, 3.05),
      ('examples se train karo!', 3.25, 5.02),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v3_03'),
    dur=4.80,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l6_v3/02.wav', 0.20, 4.75),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('sparkle', 1.9, 0.26), ('correct', 3.4, 0.28)],
    chips=[('WATCH CONFIDENCE BAR', 0.2, 4.5, 230, GREEN)],
    caps=[
      ('Ab nayi photo se test karo...', 0.08, 1.82),
      ('dekho confidence bar kaise badalta hai!', 2.02, 4.45),
    ],
  ),
]
