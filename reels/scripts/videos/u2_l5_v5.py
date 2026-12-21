from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v5'
OUT = 'lessons/unit 2/lesson5/5. Why Context Matters.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v5_01'),
    dur=4.55,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v5/00.wav', 0.20, 4.45),
    vdelay=0.0,
    sfx=[('pop', 0.2, 0.25), ('ding', 1.6, 0.25)],
    chips=[('WHY CONTEXT MATTERS', 0.2, 4.3, 230, YELLOW)],
    caps=[
      ('Socho...', 0.08, 1.05),
      ('ek word Java ka matlab kya hota hai?', 1.45, 4.20),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v5_02'),
    dur=4.45,
    move='zoomIn',
    voice=('u2_l5_v5/01.wav', 0.20, 4.35),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('sparkle', 2.4, 0.28)],
    chips=[('TWO MEANINGS!', 0.2, 4.2, 230, BLUE)],
    caps=[
      ('Java ek jagah ka naam bhi hai...', 0.08, 2.65),
      ('aur ek coding language bhi!', 2.75, 4.10),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v5_03'),
    dur=4.40,
    move='pushFace',
    voice=('u2_l5_v5/02.wav', 0.20, 4.30),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.8, 0.25)],
    chips=[('SURROUNDING WORDS', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Par aas-paas ke words AI ko bata dete', 0.08, 2.75),
      ('ki kaunsa matlab sahi hai!', 2.82, 4.05),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v5_04'),
    dur=4.35,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l5_v5/03.wav', 0.20, 4.25),
    vdelay=0.0,
    sfx=[('correct', 2.2, 0.30)],
    chips=[('CONTEXT = MEANING', 0.2, 4.0, 230, GREEN)],
    caps=[
      ('Same word, alag context -', 0.06, 2.10),
      ('bilkul alag meaning!', 2.20, 3.98),
    ],
  ),
]
