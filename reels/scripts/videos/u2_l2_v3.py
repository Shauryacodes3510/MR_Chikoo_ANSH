from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l2_v3'
OUT = 'lessons/unit 2/fixed/3. Try ChatGPT.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fixed/u2_l2_v3_01'),
    dur=3.60,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/3. Try ChatGPT.wav', 0.00, 3.60),
    vdelay=0.0,
    sfx=[],
    chips=[('TRY CHATGPT', 0.2, 3.4, 230, YELLOW)],
    caps=[
      ('Main photo dikha ke', 0.15, 1.65),
      ('uske baare mein sawaal bhi pooch sakta hoon!', 1.70, 3.50),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v3_02'),
    dur=5.80,
    move='zoomIn',
    voice=('u2_extracted/3. Try ChatGPT.wav', 3.60, 9.40),
    vdelay=0.0,
    sfx=[],
    chips=[('UPLOAD A PHOTO', 0.2, 5.6, 230, BLUE)],
    caps=[
      ('ChatGPT kholo,', 0.15, 1.35),
      ('ek photo upload karo...', 1.40, 3.45),
      ('aur uske baare mein poochho!', 3.55, 5.65),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v3_03'),
    dur=4.40,
    move='pushFace',
    voice=('u2_extracted/3. Try ChatGPT.wav', 9.40, 13.80),
    vdelay=0.0,
    sfx=[],
    chips=[('ASK A QUESTION', 0.2, 4.2, 230, YELLOW)],
    caps=[
      ('Jaise:', 0.15, 1.25),
      ('Is photo mein kaunsi cheezein dikh rahi hain?', 1.30, 4.25),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v3_04'),
    dur=5.37,
    move='zoomOut',
    fadeout=True,
    voice=('u2_extracted/3. Try ChatGPT.wav', 13.80, 19.17),
    vdelay=0.0,
    sfx=[],
    chips=[('TWO INPUTS, ONE TASK', 0.2, 5.1, 230, GREEN)],
    caps=[
      ('Tum image aur text ko mila rahe ho!', 0.15, 2.65),
      ('Do inputs... ek kaam!', 2.70, 5.15),
    ],
  ),
]
