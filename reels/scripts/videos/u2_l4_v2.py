from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l4_v2'
OUT = 'lessons/unit 2/lesson4/2. What Is AI Memory.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v2_01'),
    dur=5.00,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v2/00.wav', 0.20, 4.95),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('sparkle', 2.4, 0.28)],
    chips=[('WHAT IS AI MEMORY?', 0.2, 4.7, 230, YELLOW)],
    caps=[
      ('Ek naya AI superpower!', 0.08, 2.25),
      ('Isse kehte hain AI Memory!', 2.45, 4.65),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v2_02'),
    dur=5.65,
    move='zoomIn',
    voice=('u2_l4_v2/01.wav', 0.25, 5.65),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.2, 0.25)],
    chips=[('SAVE & RETRIEVE', 0.2, 5.3, 230, BLUE)],
    caps=[
      ('AI memory matlab useful info save karke', 0.10, 2.85),
      ('sahi waqt pe waapas nikaalna!', 2.90, 5.25),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v2_03'),
    dur=6.20,
    move='zoomOut',
    voice=('u2_l4_v2/02.wav', 0.20, 6.15),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 2.5, 0.28)],
    chips=[('RELEVANCE MATTERS', 0.2, 5.9, 230, GREEN)],
    caps=[
      ('Sab kuch bhar lena zaroori nahi -', 0.08, 2.10),
      ('asli jaadu hai relevance,', 2.28, 4.05),
      ('kaam ki cheez yaad rakhna!', 4.15, 5.85),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v2_04'),
    dur=4.40,
    move='pushFace',
    fadeout=True,
    voice=('u2_l4_v2/03.wav', 0.20, 4.20),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.25), ('correct', 2.0, 0.30)],
    chips=[('USEFUL INFO LATER', 0.2, 4.0, 230, YELLOW)],
    caps=[
      ('Taaki jab naya task aaye,', 0.08, 1.45),
      ('AI sahi clue turant use kar sake!', 1.60, 3.85),
    ],
  ),
]
