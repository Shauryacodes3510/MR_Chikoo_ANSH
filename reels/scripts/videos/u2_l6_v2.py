from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l6_v2'
OUT = 'lessons/unit 2/lesson6/2. What Is a Confidence Score.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v2_01'),
    dur=4.40,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v2/00.wav', 0.20, 4.35),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('sparkle', 2.2, 0.28)],
    chips=[('CONFIDENCE SCORE', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Ek super cool AI concept!', 0.08, 2.15),
      ('Isse kehte hain Confidence Score!', 2.22, 4.05),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v2_02'),
    dur=5.55,
    move='zoomIn',
    voice=('u2_l6_v2/01.wav', 0.20, 5.55),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 2.3, 0.26)],
    chips=[('HOW CERTAIN?', 0.2, 5.2, 230, BLUE)],
    caps=[
      ('Confidence score ek number jaisa clue,', 0.08, 2.25),
      ('batata hai AI kitna sure hai!', 2.35, 5.22),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v2_03'),
    dur=6.05,
    move='zoomOut',
    voice=('u2_l6_v2/02.wav', 0.20, 6.05),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('boing', 3.1, 0.24)],
    chips=[('NOT A GUARANTEE', 0.2, 5.8, 230, YELLOW)],
    caps=[
      ('Zyada confidence = strong belief,', 0.08, 2.78),
      ('par yeh sach ki guarantee nahi hoti!', 3.15, 5.75),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v2_04'),
    dur=4.15,
    move='pushFace',
    fadeout=True,
    voice=('u2_l6_v2/03.wav', 0.20, 4.10),
    vdelay=0.0,
    sfx=[('correct', 1.8, 0.30)],
    chips=[('THINK SMARTLY', 0.2, 3.9, 230, GREEN)],
    caps=[
      ('Isliye score dekh ke', 0.06, 1.45),
      ('smartly sochna zaroori hai!', 1.50, 3.82),
    ],
  ),
]
