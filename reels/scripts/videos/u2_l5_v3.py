from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v3'
OUT = 'lessons/unit 2/lesson5/3. Try ChatGPT.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v3_01'),
    dur=4.95,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v3/00.wav', 0.20, 4.90),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 0.5, 0.25)],
    chips=[('TRY CHATGPT', 0.2, 4.7, 230, YELLOW)],
    caps=[
      ('Ek cool trick!', 0.08, 1.35),
      ('AI purani baat yaad rakh ke', 1.45, 3.15),
      ('naya sawaal samajhta hai!', 3.20, 4.60),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l5_v3_02'),
    dur=5.90,
    move='zoomIn',
    voice=('u2_l5_v3/01.wav', 0.20, 5.85),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 2.2, 0.25)],
    chips=[('ASK A FOLLOW-UP', 0.2, 5.6, 230, BLUE)],
    caps=[
      ('ChatGPT se ek sawaal poocho...', 0.10, 2.00),
      ('phir follow-up mein bolo:', 2.20, 3.85),
      ('woh ya uske baare mein!', 3.90, 5.58),
    ],
  ),
  dict(
    img=img('u2_fix_model/col_l5_v3_03b'),
    dur=4.75,
    move='pushFace',
    voice=('u2_l5_v3/02.wav', 0.20, 4.70),
    vdelay=0.0,
    sfx=[('sparkle', 0.5, 0.28)],
    chips=[('EARLIER MESSAGES HELP', 0.2, 4.5, 230, YELLOW)],
    caps=[
      ('Doosra sawaal isliye samajh aaya,', 0.04, 2.48),
      ('kyunki pehli baat ka context tha!', 2.55, 4.45),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v3_04'),
    dur=4.20,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l5_v3/03.wav', 0.20, 4.10),
    vdelay=0.0,
    sfx=[('correct', 1.8, 0.30)],
    chips=[('CONTEXT CONNECTS', 0.2, 3.9, 230, GREEN)],
    caps=[
      ('Dekha?', 0.06, 0.80),
      ('Context hi saare tukdon ko jodta hai!', 1.15, 3.85),
    ],
  ),
]
