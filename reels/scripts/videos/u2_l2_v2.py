from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l2_v2'
OUT = 'lessons/unit 2/fixed/2. What Is Multimodal AI.mp4'
BED = []

CLIPS = [
  dict(
    img=img('u2_fix_model/u2_l2_v2_01c'),
    dur=4.80,
    move='pushFace',
    fadein=True,
    voice=('u2_extracted/2. What Is Multimodal AI.wav', 0.00, 4.80),
    vdelay=0.0,
    sfx=[],
    chips=[('MULTIMODAL AI', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Ek naya AI idea!', 0.15, 1.65),
      ('Isse kehte hain Multimodal AI!', 1.75, 4.65),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v2_02'),
    dur=5.00,
    move='zoomIn',
    voice=('u2_extracted/2. What Is Multimodal AI.wav', 4.80, 9.80),
    vdelay=0.0,
    sfx=[],
    chips=[('MANY KINDS OF INPUT', 0.2, 4.8, 230, BLUE)],
    caps=[
      ('Multimodal AI ek se zyada tarah ki', 0.15, 2.45),
      ('information ke saath kaam kar sakta hai.', 2.50, 4.85),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v2_03c'),
    dur=5.00,
    move='zoomOut',
    voice=('u2_extracted/2. What Is Multimodal AI.wav', 9.80, 14.80),
    vdelay=0.0,
    sfx=[],
    chips=[('TEXT, IMAGE, AUDIO, VIDEO', 0.2, 4.8, 230, GREEN)],
    caps=[
      ('Jaise text, images,', 0.15, 2.15),
      ('audio, ya phir video bhi!', 2.20, 4.85),
    ],
  ),
  dict(
    img=img('u2_fix_model/u2_l2_v2_04'),
    dur=6.63,
    move='pushFace',
    fadeout=True,
    voice=('u2_extracted/2. What Is Multimodal AI.wav', 14.80, 21.43),
    vdelay=0.0,
    sfx=[],
    chips=[('FULLER PICTURE', 0.2, 6.3, 230, YELLOW)],
    caps=[
      ('Alag-alag inputs milke AI ko', 0.15, 2.85),
      ('poori picture samajhne mein help karte hain!', 3.15, 6.35),
    ],
  ),
]
