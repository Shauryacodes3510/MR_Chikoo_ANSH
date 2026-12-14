import json
base = ("These images show our mascot CHIKOO. The FIRST image is the master reference: draw the SAME character exactly as in the first image "
 "(same 2D glossy cartoon render style, royal-blue otter fur with a fluffy tuft on top, round blue ears, very light-blue/cream muzzle and cheeks, "
 "big black shiny eyes, black nose, white whiskers, red hoodie with dark navy drawstrings, same face and proportions). Do NOT add headphones or a backpack. Do not redesign him. "
 "FRAMING: exactly like the first image - a HEAD-AND-SHOULDERS BUST: only his head, shoulders and the top of the red hoodie are visible, "
 "the bottom of the image cuts straight across the hoodie at chest height, the head is large and fills most of the frame, NOT a full body. "
 "Centred, front-facing like the first image. ")
tail = (" Centred on a perfectly flat uniform pure chroma-green background (#00FF00) edge to edge. No shadow, no ground, no text, no frame, no green anywhere on the character or his accessories.")
themes = {
 "u1": "THEME jungle explorer: he wears a khaki safari explorer hat with a brown band and one bright green leaf tucked in the band, and a small green vine with two leaves draped over one shoulder of the hoodie.",
 "u2": "THEME cave explorer: he wears a shiny yellow construction hard hat with a small round headlamp on the front glowing warm white, and a small glowing purple crystal pinned on the hoodie.",
 "u3": "THEME sunny forest trail: he wears a green baseball cap with a small orange-brown leaf on the front, and a tiny round yellow badge with a brown paw print pinned on the hoodie.",
 "u4": "THEME outer space: he wears a little silver headband with two springy antennae that end in small glowing yellow stars, and a tiny silver rocket badge pinned on the hoodie.",
 "t":  "THEME certificate test: he wears a small black graduation mortarboard cap with a golden tassel, tilted slightly on his head.",
}
emos = {
 "ask": "EMOTION thinking and slightly confused: one paw raised with a finger on his chin, one eyebrow raised, eyes looking up to the side, small curious 'o' mouth, and one small yellow question mark floating above his head next to the hat.",
 "wrong": "EMOTION crying and sad (cute, not scary): worried droopy eyebrows, big glossy teary eyes with a few small light-blue tears rolling down his cheeks, small wobbly downturned sad mouth, ears drooping a little, one paw raised wiping a tear.",
 "right": "EMOTION very happy, laughing and cheering: eyes squeezed into happy upward arcs, huge open-mouth laughing smile with tongue visible, one paw raised high giving a big thumbs-up, a few small yellow sparkle stars around his head.",
}
jobs = {}
for u in ["u1","u2","u3","u4","t"]:
  for e in ["ask","wrong","right"]:
    n = f"{u}_{'think' if (u=='t' and e=='ask') else e}"
    jobs[n] = {"ar":"1:1","refs":["assets/q_mascots/ref_wave.png","assets/promo/frames/_detail.png"],"prompt":base+themes[u]+" "+emos[e]+tail}
json.dump({"outDir":"assets/q_mascots/raw","jobs":jobs}, open("assets/q_mascots/jobs.json","w"), indent=1)
