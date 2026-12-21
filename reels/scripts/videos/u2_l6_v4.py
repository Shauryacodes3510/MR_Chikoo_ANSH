from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l6_v4'
OUT = 'lessons/unit 2/lesson6/4. Testing the Rocks.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l6/u2_l6_v4_01'),
    dur=3.15,
    move='pushFace',
    fadein=True,
    voice=('u2_l6_v4/00.wav', 0.20, 3.05),
    vdelay=0.0,
    sfx=[('riser', 0.0, 0.20), ('boing', 0.6, 0.24)],
    chips=[('TESTING THE ROCKS', 0.2, 2.9, 230, YELLOW)],
    caps=[
      ('Minkuu ne ek patthar ko', 0.06, 1.35),
      ('halka sa dhakka diya!', 1.40, 2.75),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v4_02'),
    dur=6.20,
    move='zoomIn',
    voice=('u2_l6_v4/01.wav', 0.35, 6.45),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 2.0, 0.26)],
    chips=[('STILL TEST IT!', 0.2, 5.9, 230, BLUE)],
    caps=[
      ('Woh bola - yeh safe lag raha hai,', 0.15, 3.45),
      ('par phir bhi test karna zaroori hai!', 3.65, 5.95),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v4_03'),
    dur=5.45,
    move='pushFace',
    voice=('u2_l6_v4/02.wav', 0.20, 5.50),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('sparkle', 0.9, 0.26)],
    chips=[('NOT ALL GUESSES EQUAL', 0.2, 5.2, 230, YELLOW)],
    caps=[
      ('Jadoo ne ek rock ko safe mark kiya...', 0.08, 2.75),
      ('par doosre ko kam score mila!', 3.05, 5.18),
    ],
  ),
  dict(
    img=img('u2_l6/u2_l6_v4_04'),
    dur=4.85,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l6_v4/03.wav', 0.20, 4.85),
    vdelay=0.0,
    sfx=[('correct', 2.2, 0.30)],
    chips=[('COMPARE RESULTS', 0.2, 4.6, 230, GREEN)],
    caps=[
      ('Dekha?', 0.08, 0.72),
      ('Confidence scores guesses ko', 1.00, 2.75),
      ('compare karne mein help karte hain!', 2.80, 4.55),
    ],
  ),
]
