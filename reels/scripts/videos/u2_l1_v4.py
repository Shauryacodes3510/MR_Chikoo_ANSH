from chikoo_reel import img, YELLOW, BLUE, GREEN, RED

VID = 'u2_l1_v4'
OUT = 'lessons/unit 2/fixed/A Different Group.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l1_v4_01'),
    dur=5.60,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/A Different Group.wav', 0.00, 5.60),
    vdelay=0.0,
    sfx=[],
    chips=[('A DIFFERENT GROUP', 0.2, 5.4, 230, RED)],
    caps=[
      ('Minkuu ne aage point kiya...', 0.15, 2.05),
      ('dekho! Ab humein aur clues mil gaye!', 2.20, 5.45),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v4_02b'),
    dur=4.40,
    move='zoomIn',
    voice=('u2_extracted/A Different Group.wav', 5.60, 10.00),
    vdelay=0.0,
    sfx=[],
    chips=[('NOT STUDENTS', 0.2, 4.2, 230, YELLOW)],
    caps=[
      ('Woh toh guides aur villagers hain,', 0.15, 2.25),
      ('hamari school class nahi!', 2.30, 4.25),
    ],
  ),
  dict(
    img=img('u2_fix_dupes/u2_l1_v4_03c'),
    dur=7.30,
    move='zoomOut',
    voice=('u2_extracted/A Different Group.wav', 10.00, 17.30),
    vdelay=0.0,
    sfx=[],
    chips=[('MORE EVIDENCE', 0.2, 7.1, 230, BLUE)],
    caps=[
      ('Lights toh familiar thi,', 0.15, 2.15),
      ('par aawaazein alag hain...', 2.20, 4.65),
      ('aur koi school uniform bhi nahi!', 4.75, 7.15),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l1_v4_04'),
    dur=6.10,
    move='pushFace',
    fadeout=True,
    voice=('u2_extracted/A Different Group.wav', 17.30, 23.40),
    vdelay=0.0,
    sfx=[],
    chips=[('DO CLUES AGREE?', 0.2, 5.8, 230, GREEN)],
    caps=[
      ('Ab ek hi sawaal...', 0.15, 1.95),
      ('kya saare clues aapas mein match karte hain?', 2.15, 5.85),
    ],
  ),
]
