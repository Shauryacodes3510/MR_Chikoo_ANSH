from chikoo_reel import img, YELLOW, BLUE, GREEN

VID = 'u2_l4_v3'
OUT = 'lessons/unit 2/lesson4/3. Try NotebookLM.mp4'
BED = [('pad', 0.10)]

CLIPS = [
  dict(
    img=img('u2_l4/u2_l4_v3_01'),
    dur=5.30,
    move='pushFace',
    fadein=True,
    voice=('u2_l4_v3/00.wav', 0.20, 5.25),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('pop', 0.6, 0.25)],
    chips=[('TRY NOTEBOOKLM', 0.2, 5.0, 230, YELLOW)],
    caps=[
      ('Ek cool trick dekhein?', 0.08, 1.45),
      ('Main useful info save karke', 1.62, 3.35),
      ('baad mein dobara pooch sakta hoon!', 3.40, 4.95),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v3_02'),
    dur=5.70,
    move='zoomIn',
    voice=('u2_l4_v3/01.wav', 0.20, 5.65),
    vdelay=0.0,
    sfx=[('whoosh', 0.0, 0.22), ('ding', 1.5, 0.28)],
    chips=[('ADD YOUR SOURCES', 0.2, 5.4, 230, BLUE)],
    caps=[
      ('NotebookLM kholo,', 0.08, 1.45),
      ('apne class notes ya PDFs', 1.60, 3.15),
      ('source bana ke add karo!', 3.22, 5.35),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v3_03'),
    dur=4.95,
    move='pushFace',
    voice=('u2_l4_v3/02.wav', 0.20, 4.90),
    vdelay=0.0,
    sfx=[('sparkle', 0.4, 0.28)],
    chips=[('ASK ANYTIME', 0.2, 4.6, 230, YELLOW)],
    caps=[
      ('Phir usse sawaal poocho...', 0.08, 1.50),
      ('baad mein same sources se pooch sakte ho!', 1.68, 4.60),
    ],
  ),
  dict(
    img=img('u2_l4/u2_l4_v3_04'),
    dur=5.20,
    move='zoomOut',
    fadeout=True,
    voice=('u2_l4_v3/03.wav', 0.20, 5.05),
    vdelay=0.0,
    sfx=[('correct', 2.2, 0.30)],
    chips=[('RIGHT INFO, RIGHT TIME', 0.2, 4.8, 230, GREEN)],
    caps=[
      ('Memory tabhi useful hoti hai,', 0.08, 1.90),
      ('jab sahi info sahi time pe wapas mile!', 1.98, 4.75),
    ],
  ),
]
