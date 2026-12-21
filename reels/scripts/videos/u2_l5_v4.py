from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l5_v4'
OUT = 'lessons/unit 2/lesson5/4. The Rhythm Returns.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l5/u2_l5_v4_01'),
    dur=5.25,
    move='pushFace',
    fadein=True,
    voice=('u2_l5_v4/00.wav', 0.20, 5.15),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('whoosh', 0.2, 0.22)],
    chips=[('THE RHYTHM RETURNS', 0.2, 5.0, 230, YELLOW)],
    caps=[
      ('Phir wahi tapping aawaaz...', 0.14, 1.85),
      ('par is baar dheemi aur zyada tez!', 2.30, 4.85),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v4_02'),
    dur=5.45,
    move='zoomIn',
    voice=('u2_l5_v4/01.wav', 0.20, 5.40),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 2.4, 0.26)],
    chips=[('FOOTSTEPS?', 0.2, 5.1, 230, BLUE)],
    caps=[
      ('Mujhe laga shayad yeh kisi ke', 0.14, 2.25),
      ('kadmon ki aawaaz hai... footsteps!', 2.35, 5.15),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v4_03'),
    dur=3.75,
    move='pushFace',
    voice=('u2_l5_v4/02.wav', 0.20, 3.65),
    vdelay=0.0,
    sfx=[('boing', 0.2, 0.25)],
    chips=[('NOT ENOUGH ALONE', 0.2, 3.5, 230, YELLOW)],
    caps=[
      ('Par Jadoo boli -', 0.08, 1.35),
      ('sirf aawaaz kaafi nahi hai!', 1.55, 3.42),
    ],
  ),
  dict(
    img=img('u2_l5/u2_l5_v4_04'),
    dur=4.05,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l5_v4/03.wav', 0.20, 3.95),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.25), ('correct', 2.0, 0.28)],
    chips=[('CHECK OTHER CLUES', 0.2, 3.8, 230, GREEN)],
    caps=[
      ('Matlab humein aas-paas ke', 0.08, 1.65),
      ('baaki clues bhi dekhne honge!', 1.70, 3.68),
    ],
  ),
]
