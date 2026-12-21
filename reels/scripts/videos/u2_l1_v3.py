from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l1_v3'
OUT = 'lessons/unit 2/fixed/Try Google Lens.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l1_v3_01'),
    dur=4.60,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/Try Google Lens.wav', 0.00, 4.60),
    vdelay=0.0,
    sfx=[],
    chips=[('TRY GOOGLE LENS', 0.2, 4.4, 230, YELLOW)],
    caps=[
      ('Ek cool trick!', 0.15, 1.50),
      ('Camera bhi humein ek useful clue de sakta hai!', 1.65, 4.50),
    ],
  ),
  dict(
    img=img('u2_fixed/u2_l1_v3_02'),
    dur=5.20,
    move='zoomIn',
    voice=('u2_extracted/Try Google Lens.wav', 4.60, 9.80),
    vdelay=0.0,
    sfx=[],
    chips=[('POINT YOUR CAMERA', 0.2, 5.0, 230, BLUE)],
    caps=[
      ('Google Lens kholo...', 0.15, 1.55),
      ('aur kisi unknown cheez pe point karo,', 1.60, 3.85),
      ('ya photo upload karo!', 3.90, 5.10),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v3_03'),
    dur=5.60,
    move='pushFace',
    voice=('u2_extracted/Try Google Lens.wav', 9.80, 15.40),
    vdelay=0.0,
    sfx=[],
    chips=[('PICTURE = SIGNAL', 0.2, 5.4, 230, GREEN)],
    caps=[
      ('Dekho Lens kya dhoondhta hai!', 0.15, 2.00),
      ('Woh picture search ke liye ek useful signal ban jaati hai.', 2.15, 5.45),
    ],
  ),
  dict(
    img=img('u2_fix_model/col_l1_v3_04d'),
    dur=5.37,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/Try Google Lens.wav', 15.40, 20.77),
    vdelay=0.0,
    sfx=[],
    chips=[('CHECK THE CLUE', 0.2, 5.1, 230, YELLOW)],
    caps=[
      ('Ab socho...', 0.15, 1.35),
      ('us picture ne kaunsi nayi information add ki?', 1.55, 5.10),
    ],
  ),
]
