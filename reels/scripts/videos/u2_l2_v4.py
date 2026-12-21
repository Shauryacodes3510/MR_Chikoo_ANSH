from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l2_v4'
OUT = 'lessons/unit 2/fixed/4. Water in the Dark.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fix_model/u2_l2_v4_01'),
    dur=5.80,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/4. Water in the Dark.wav', 0.00, 5.80),
    vdelay=0.0,
    sfx=[],
    chips=[('HEARING CLUE', 0.2, 5.6, 230, BLUE)],
    caps=[
      ('Minkuu ne paani tapakne ki aawaaz suni!', 0.40, 2.95),
      ('Humein teen alag clues mil rahe hain!', 3.05, 5.65),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v4_02b'),
    dur=6.00,
    move='zoomIn',
    voice=('u2_extracted/4. Water in the Dark.wav', 5.80, 11.80),
    vdelay=0.0,
    sfx=[],
    chips=[('TOUCH CLUE', 0.2, 5.8, 230, YELLOW)],
    caps=[
      ('Maine haath lagaya...', 0.15, 2.15),
      ('deewar thandi aur geeli hai!', 2.65, 5.85),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v4_03c'),
    dur=5.50,
    move='pushFace',
    voice=('u2_extracted/4. Water in the Dark.wav', 11.80, 17.30),
    vdelay=0.0,
    sfx=[],
    chips=[('VISUAL CLUE', 0.2, 5.3, 230, BLUE)],
    caps=[
      ('Aur Jadoo ne zameen pe', 0.15, 2.15),
      ('ek halki si chamak... reflection dekha!', 2.20, 5.35),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v4_04'),
    dur=6.27,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/4. Water in the Dark.wav', 17.30, 23.57),
    vdelay=0.0,
    sfx=[],
    chips=[('ONE INPUT OR MANY?', 0.2, 6.0, 230, GREEN)],
    caps=[
      ('Socho...', 0.15, 1.45),
      ('kya sirf ek tarah ka input sab kuch samjha sakta hai?', 1.65, 6.00),
    ],
  ),
]
