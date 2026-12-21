from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l6_v5'
OUT = 'lessons/unit 2/lesson6/5. When Confidence Is Low.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v5_01'),
    dur=4.30,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v5/00.wav', 0.20, 4.30),
    vdelay=0.0,
    sfx=[('pop', 0.2, 0.25), ('ding', 1.4, 0.25)],
    chips=[('LOW CONFIDENCE', 0.2, 4.0, 230, YELLOW)],
    caps=[
      ('Jab AI ka confidence score kam ho,', 0.08, 2.35),
      ('toh kya karna chahiye?', 2.55, 3.98),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v5_02'),
    dur=4.50,
    move='zoomIn',
    voice=('u2_l6_v5/01.wav', 0.20, 4.50),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('boing', 1.2, 0.25)],
    chips=[('USE EXTRA CARE', 0.2, 4.2, 230, BLUE)],
    caps=[
      ('Low confidence ek warning signal hai -', 0.06, 2.25),
      ('ki thoda extra dhyaan rakho!', 2.40, 4.15),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v5_03'),
    dur=5.45,
    move='pushFace',
    voice=('u2_l6_v5/02.wav', 0.20, 5.45),
    vdelay=0.0,
    sfx=[('sparkle', 0.5, 0.28)],
    chips=[('GATHER MORE INFO', 0.2, 5.2, 230, YELLOW)],
    caps=[
      ('Aur info jama karo, naya input try karo,', 0.12, 3.05),
      ('ya kisi insaan se check karwao!', 3.15, 5.15),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v5_04'),
    dur=4.20,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l6_v5/03.wav', 0.20, 4.15),
    vdelay=0.0,
    sfx=[('correct', 2.2, 0.30)],
    chips=[('DOUBLE CHECK FIRST', 0.2, 3.9, 230, GREEN)],
    caps=[
      ('Low score matlab jaldi guess nahi -', 0.08, 2.40),
      ('pehle double check!', 2.55, 3.88),
    ],
  ),
]
