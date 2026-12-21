from chikoo_reel import img, YELLOW, BLUE, GREEN, RED

VID = 'u2_l2_v1'
OUT = 'lessons/unit 2/fixed/1. The Cave.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fix_model/u2_l2_v1_01'),
    dur=5.60,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/1. The Cave.wav', 0.00, 5.60),
    vdelay=0.0,
    sfx=[],
    chips=[('TRAPPED INSIDE!', 0.2, 5.4, 230, RED)],
    caps=[
      ('Bahar tez baarish!', 0.15, 1.65),
      ('Hum cave mein ghuse...', 1.70, 3.05),
      ('aur achanak patthar gir ke rasta band!', 3.10, 5.45),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v1_02'),
    dur=5.90,
    move='zoomIn',
    voice=('u2_extracted/1. The Cave.wav', 5.60, 11.50),
    vdelay=0.0,
    sfx=[],
    chips=[('IN THE DARK', 0.2, 5.7, 230, BLUE)],
    caps=[
      ('Andar bahut andhera hai...', 0.15, 2.35),
      ('par paas se paani tapakne ki aawaaz aa rahi hai!', 2.40, 5.75),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v1_03c'),
    dur=4.80,
    move='pushFace',
    voice=('u2_extracted/1. The Cave.wav', 11.50, 16.30),
    vdelay=0.0,
    sfx=[],
    chips=[('MORE THAN ONE CLUE', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Mujhe mushkil se dikh raha hai.', 0.15, 2.35),
      ('Humein ek se zyada tarah ke clues chahiye!', 2.40, 4.65),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l2_v1_04'),
    dur=5.80,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/1. The Cave.wav', 16.30, 22.10),
    vdelay=0.0,
    sfx=[],
    chips=[('JADOO COMBINES CLUES', 0.2, 5.5, 230, GREEN)],
    caps=[
      ('Aur Jadoo ne ab sab clues', 0.15, 2.55),
      ('ko jodna shuru kar diya!', 2.65, 5.55),
    ],
  ),
]
