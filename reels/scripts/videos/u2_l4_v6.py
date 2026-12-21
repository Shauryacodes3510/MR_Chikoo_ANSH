from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l4_v6'
OUT = 'lessons/unit 2/lesson4/6. The Side Passage.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v6_01'),
    dur=3.45,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v6/00.wav', 0.20, 3.35),
    vdelay=0.0,
    sfx=[('pop', 0.2, 0.28), ('sparkle', 1.2, 0.25)],
    chips=[('CLUE SAVED!', 0.2, 3.2, 230, GREEN)],
    caps=[
      ('Accha hua humne woh', 0.08, 1.50),
      ('purana clue yaad rakha!', 1.55, 3.05),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v6_02'),
    dur=5.10,
    move='zoomIn',
    voice=('u2_l4_v6/01.wav', 0.20, 4.95),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.6, 0.28)],
    chips=[('THE SIDE PASSAGE', 0.2, 4.8, 230, YELLOW)],
    caps=[
      ('Painted marks follow karte hue', 0.08, 2.35),
      ('ek narrow side passage mil gaya!', 2.40, 4.65),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v6_03'),
    dur=5.10,
    move='pushFace',
    voice=('u2_l4_v6/02.wav', 0.20, 5.05),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('sparkle', 0.8, 0.28)],
    chips=[('FOLLOW THE SIGNS', 0.2, 4.8, 230, BLUE)],
    caps=[
      ('Jadoo rasta roshan kar rahi hai,', 0.08, 2.25),
      ('main deewar pe aur signs check kar raha hoon!', 2.35, 4.75),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v6_04'),
    dur=4.80,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l4_v6/03.wav', 0.20, 4.65),
    vdelay=0.0,
    sfx=[('riser', 0.2, 0.20), ('correct', 2.4, 0.28)],
    chips=[('THE CAVE REMEMBERS', 0.2, 4.4, 230, GREEN)],
    caps=[
      ('Lagta hai is cave ko', 0.10, 2.55),
      ('hamari soch se kahin zyada yaad hai!', 2.62, 4.20),
    ],
  ),
]
