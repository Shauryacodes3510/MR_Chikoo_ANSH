# Rebuilds only shots 1-2 of "5. See + Read + Hear" (Chikoo redrawn shorter); the rest is spliced from the original.
from chikoo_reel import img, YELLOW, BLUE
from chikoo_reel import FONT, INK, tfile

def chip(t, a, b, col, fs=58, y=170):
    return (f"drawtext=fontfile={FONT}:textfile={tfile(t)}:fontsize={fs}:fontcolor={INK}:"
            f"box=1:boxcolor={col}:boxborderw=28:x=(w-tw)/2:y={y}:"
            f"alpha='if(lt(t,{a}),0,min(1,(t-{a})/0.18))':enable='between(t,{a},{b})'")

CAP = dict(capy=1514, capfs=64, capw=28)

VID = 'u2_l2_v5fix'
OUT = 'lessons/unit 2/fixed/_parts/5. See + Read + Hear_shots12.mp4'
BED = []
CLIPS = [
  dict(img=img('u2_fix_model/c2_01_lv'), dur=172/30, move='zoomIn', fadein=True, voice=None, sfx=[],
       texts=[chip('SEE + READ + HEAR', 0.2, 5.73, YELLOW)],
       caps=[('Dekhna, sunna, aur padhna...', 0.20, 3.25), ('AI sab saath mein kaise karta hai?', 3.25, 5.73)], **CAP),
  dict(img=img('u2_fix_model/c2_02c'), dur=188/30, move='pushFace', voice=None, sfx=[],
       texts=[chip('COLLECT & PROCESS', 0.12, 6.27, BLUE)],
       caps=[('Multimodal AI pehle alag-alag inputs jama karta hai,', 0.12, 4.47), ('phir unhe process karta hai!', 4.47, 6.27)], **CAP),
]
