# Rebuilds "6. A Side Passage" shots with Chikoo redrawn shorter; audio is taken from the original video when spliced.
from chikoo_reel import img, YELLOW, BLUE, GREEN
from chikoo_reel import FONT, INK, tfile

def chip(t, a, b, col, fs=58, y=170):
    return (f"drawtext=fontfile={FONT}:textfile={tfile(t)}:fontsize={fs}:fontcolor={INK}:"
            f"box=1:boxcolor={col}:boxborderw=28:x=(w-tw)/2:y={y}:"
            f"alpha='if(lt(t,{a}),0,min(1,(t-{a})/0.18))':enable='between(t,{a},{b})'")

CAP = dict(capy=1514, capfs=64, capw=28)

VID = 'u2_l2_v6fix'
OUT = 'lessons/unit 2/fixed/_parts/6. A Side Passage_video.mp4'
BED = []
CLIPS = [
  dict(img=img('u2_fix_model/s3_01c_lv'), dur=168/30, move='zoomIn', fadein=True, voice=None, sfx=[],
       texts=[chip('THE CLUES AGREE!', 0.2, 5.6, GREEN)],
       caps=[('Jadoo boli: Saare clues match kar gaye!', 0.20, 3.45), ('Sab ek hi taraf ishara kar rahe hain!', 3.45, 5.6)], **CAP),
  dict(img=img('u2_fix_model/s3_02'), dur=149/30, move='panRight', voice=None, sfx=[],
       texts=[chip('A SIDE PASSAGE', 0.12, 4.97, YELLOW)],
       caps=[('Dekho!', 0.15, 1.95), ('Deewar mein ek chhota sa side passage mil gaya!', 1.95, 4.97)], **CAP),
  dict(img=img('u2_fix_model/s3_03'), dur=179/30, move='zoomOut', voice=None, sfx=[],
       texts=[chip('COOL BREEZE', 0.12, 5.97, BLUE)],
       caps=[('Jadoo ne zameen roshan ki...', 0.10, 2.68), ('aur andar se thandi hawa aa rahi hai!', 2.68, 5.97)], **CAP),
  dict(img=img('u2_fix_model/s3_04'), dur=146/30, move='pushFace', fadeout=True, voice=None, sfx=[],
       texts=[chip('DEEPER INTO THE CAVE', 0.12, 4.87, GREEN)],
       caps=[('Chalo!', 0.15, 0.92), ('Ab hum is cave ke aur andar jaane wale hain!', 0.92, 4.42)], **CAP),
]
