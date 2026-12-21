from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l1_v2'
OUT = 'lessons/unit 2/fixed/What Is a Signal.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l1_v2_01'),
    dur=5.00,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/What Is a Signal.wav', 0.00, 5.00),
    vdelay=0.0,
    sfx=[],
    chips=[('WHAT IS A SIGNAL?', 0.2, 4.8, 230, YELLOW)],
    caps=[
      ('Ek clue se yaad aaya -', 0.15, 1.85),
      ('AI mein isse Signal kehte hain!', 2.05, 4.85),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v2_02'),
    dur=5.80,
    move='zoomIn',
    voice=('u2_extracted/What Is a Signal.wav', 5.00, 10.80),
    vdelay=0.0,
    sfx=[],
    chips=[('ONE USEFUL CLUE', 0.2, 5.6, 230, BLUE)],
    caps=[
      ('Signal matlab information ka ek piece,', 0.10, 2.85),
      ('jo AI ko samajhne mein madad karta hai.', 2.95, 5.65),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v2_03'),
    dur=5.40,
    move='zoomOut',
    voice=('u2_extracted/What Is a Signal.wav', 10.80, 16.20),
    vdelay=0.0,
    sfx=[],
    chips=[('REAL LIFE SIGNALS', 0.2, 5.2, 230, GREEN)],
    caps=[
      ('Jaise tumhari location,', 0.15, 1.85),
      ('weather ka temperature,', 1.95, 3.65),
      ('ya road ka traffic!', 3.70, 5.25),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v2_04'),
    dur=4.80,
    move='pushFace',
    voice=('u2_extracted/What Is a Signal.wav', 16.20, 21.00),
    vdelay=0.0,
    sfx=[],
    chips=[('AI MAKES DECISIONS', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Har ek signal AI ko ek', 0.15, 1.85),
      ('smart decision lene mein help karta hai.', 1.90, 4.65),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v2_05'),
    dur=7.03,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/What Is a Signal.wav', 21.00, 28.03),
    vdelay=0.0,
    sfx=[],
    chips=[('SIGNAL = CLUE', 0.2, 6.7, 230, GREEN)],
    caps=[
      ('Simple hai na?', 0.35, 2.20),
      ('Ek signal matlab AI ke liye ek useful clue!', 2.90, 6.75),
    ],
  ),
]
