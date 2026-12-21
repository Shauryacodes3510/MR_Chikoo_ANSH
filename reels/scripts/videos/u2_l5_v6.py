from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v6'
OUT = 'lessons/unit 2/lesson5/6. Footsteps.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v6_01'),
    dur=3.30,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v6/00.wav', 0.20, 3.15),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('pop', 0.4, 0.25)],
    chips=[('FOOTSTEPS?', 0.2, 3.0, 230, YELLOW)],
    caps=[
      ('Ab yeh rhythm sach mein', 0.14, 1.75),
      ('kadmon jaisa lag raha hai!', 1.80, 2.88),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v6_02'),
    dur=5.00,
    move='zoomIn',
    voice=('u2_l5_v6/01.wav', 0.20, 4.90),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 2.4, 0.25)],
    chips=[('A CAREFUL GUESS', 0.2, 4.7, 230, BLUE)],
    caps=[
      ('Shayad koi bahar hai...', 0.10, 2.20),
      ('par ruko, pehle check kar lete hain!', 2.60, 4.68),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v6_03'),
    dur=5.55,
    move='pushFace',
    voice=('u2_l5_v6/02.wav', 0.20, 5.45),
    vdelay=0.0,
    sfx=[('sparkle', 0.6, 0.28)],
    chips=[('ALL CLUES MATTER', 0.2, 5.2, 230, YELLOW)],
    caps=[
      ('Sirf aawaaz ek clue hai -', 0.06, 1.85),
      ('tunnel, hawa, aur direction bhi', 2.15, 3.85),
      ('important hain!', 3.90, 5.22),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l5_v6_04'),
    dur=6.20,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l5_v6/03.wav', 0.20, 6.10),
    vdelay=0.0,
    sfx=[('correct', 3.0, 0.30)],
    chips=[('CONTEXT = USEFUL CLUE', 0.2, 5.9, 230, GREEN)],
    caps=[
      ('Sahi context ek chhote clue ko', 0.10, 2.75),
      ('super useful clue bana deta hai!', 2.80, 5.85),
    ],
  ),
]
