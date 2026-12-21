from chikoo_reel import img, YELLOW, BLUE, GREEN, RED

VID = 'u2_l1_v1'
OUT = 'lessons/unit 2/fixed/Not Our Group.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l1_v1_01'),
    dur=4.30,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/Not Our Group.wav', 0.00, 4.30),
    vdelay=0.0,
    sfx=[],
    chips=[('TORCHLIGHTS AHEAD', 0.2, 4.1, 230, YELLOW)],
    caps=[
      ('Ruko...', 0.25, 1.25),
      ('pedon ke beech torchlights dikh rahi hain!', 1.65, 4.15),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v1_02'),
    dur=3.40,
    move='zoomIn',
    voice=('u2_extracted/Not Our Group.wav', 4.30, 7.70),
    vdelay=0.0,
    sfx=[],
    chips=[('MY CLASS?', 0.2, 3.2, 230, BLUE)],
    caps=[
      ('Mujhe laga,', 0.20, 1.30),
      ('shayad meri class mil gayi!', 1.35, 3.30),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v1_03b'),
    dur=4.10,
    move='pushFace',
    voice=('u2_extracted/Not Our Group.wav', 7.70, 11.80),
    vdelay=0.0,
    sfx=[],
    chips=[('SOMETHING IS OFF', 0.2, 3.9, 230, RED)],
    caps=[
      ('Par ruko...', 0.10, 1.15),
      ('inki aawaazein toh alag lag rahi hain!', 1.25, 3.95),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v1_04'),
    dur=4.50,
    move='zoomOut',
    voice=('u2_extracted/Not Our Group.wav', 11.80, 16.30),
    vdelay=0.0,
    sfx=[],
    chips=[('CHECK THE CLUES', 0.2, 4.3, 230, YELLOW)],
    caps=[
      ('Sirf light dekh ke bharosa nahi kar sakte.', 0.15, 2.80),
      ('Clues check karne honge!', 2.85, 4.35),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v1_05b'),
    dur=4.34,
    move='pushFace',
    fadeout=True,
    voice=('u2_extracted/Not Our Group.wav', 16.30, 20.64),
    vdelay=0.0,
    sfx=[],
    chips=[('ONE CLUE IS NOT ENOUGH', 0.2, 4.1, 230, GREEN)],
    caps=[
      ('Chalo,', 0.15, 0.95),
      ('kya tum mere saath clues check karoge?', 1.10, 4.05),
    ],
  ),
]
