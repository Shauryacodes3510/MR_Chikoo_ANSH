# W2 U1 L1: "Chikoo ne YouTube tod diya" (skit + motion graphics), v5, about 50 s

**Idea:** Shaurya thinks apps "just work". Chikoo snaps his fingers and removes the layers of Shaurya's
video app one at a time: CSS, then JS, then HTML. Then the motion graphics put them back, using **Chikoo
himself** as the example, so anyone can follow:

| Layer | Chikoo example | App example | One-line meaning |
|---|---|---|---|
| HTML | Chikoo as a pencil **sketch** (outline only) | grey boxes: video, title, like | *kya-kya hai* |
| CSS | the sketch gets **colours**: blue fur, red hoodie | the app gets its real look | *kaisa dikhe* |
| JS | Chikoo **comes alive**: blinks, waves | tap like → 4,520 → 4,521 | *kya kare* |

Sketch → colours → alive. Kids already know this from drawing.

**Styles:** SKIT (3D room), PHONE (flat close-up of Shaurya's phone: a generic video app, not a copy of
YouTube's real design), MG (World 2 panels in the v5 look). In every MG panel the left half is Chikoo and the right half is the phone,
so the same change happens to both at the same moment.
**Characters:** Shaurya (second voice) and Chikoo (Puck via `chikoo_voice.py`).

## Part 1: breaking it (0:00–0:13, max 15 s)

Chikoo doesn't explain anything here. A big stamp names each layer as it disappears.

| # | Time | Mode | Who | Line | On screen |
|---|---|---|---|---|---|
| 1 | 0:00 | SKIT | Chikoo | "Pata hai yeh app chalta kaise hai?" | Shaurya lying back, laughing at his phone. Chikoo on the books. |
| 2 | 0:02 | SKIT | Shaurya | "Chalta hai, bas." | Doesn't look up. Chikoo raises a hand. *SNAP.* |
| 3 | 0:03 | PHONE | Shaurya | "Yeh 1998 hai kya?!" | **CSS gone:** plain white, blue links, squashed video. A red "CSS ❌" stamp. |
| 4 | 0:05 | PHONE | Shaurya | (tapping) "Like nahi ho raha!" | *SNAP.* **JS gone:** a finger taps like and play, and nothing happens. A "JS ❌" stamp. |
| 5 | 0:07 | SKIT | Shaurya | (whispering) "Mera… YouTube…" | *SNAP.* **HTML gone:** a white screen and an "HTML ❌" stamp. Shaurya holds the phone like a dying pet. A sad violin plays. |
| 6 | 0:10 | SKIT | Shaurya | "Wapas lagao! Homework kar lunga!" | On his knees in front of the books. |
| 7 | 0:12 | SKIT | Chikoo | "Deal." | Fast zoom into the white phone → MG. |

## Part 2: putting it back (0:13–0:45)

| # | Time | Mode | Who | Line | On screen |
|---|---|---|---|---|---|
| 8 | 0:13 | MG | Chikoo (V.O.) | "Pehle HTML. Yeh batata hai page pe kya-kya hai." | Blue background. "HTML = *kya-kya hai.*" **Left:** Chikoo drawn as a pencil sketch, outline only. **Right:** grey boxes drop into the empty phone (video, title, like), each with a label. |
| 9 | 0:17 | MG | Chikoo (V.O.) | "Jaise mera sketch. Sab hai, par colour nahi." | The sketch-Chikoo looks down at himself, unimpressed. |
| 10 | 0:20 | MG | Chikoo (V.O.) | "Phir CSS. Kaisa dikhe. Colour, size, style." | Pink background. "CSS = *kaisa dikhe.*" A paint bucket splashes: **left**, the sketch fills with blue fur and a red hoodie; **right**, the boxes turn into the real app look. Sparkles. |
| 11 | 0:24 | SKIT | Shaurya | "Mera bachcha wapas aa gaya!" | Hard cut: Shaurya hugs the phone. |
| 12 | 0:26 | MG | Chikoo (V.O.) | "Par abhi bhi kuch chalta nahi. Ab JS. Kya kare." | Yellow background. "JS = *kya kare.*" **Left:** the coloured Chikoo is frozen like a statue. |
| 13 | 0:30 | MG | Chikoo (V.O.) | "JS action deta hai!" | A lightning bolt: **left**, Chikoo blinks and waves; **right**, a tap plays the video and like goes 4,520 → 4,521. |
| 14 | 0:33 | SKIT | Chikoo | "JS ke bina sab dikhta hai, kuch chalta nahi." | Back in the room. |
| 15 | 0:35 | SKIT | Shaurya | "Mere bhai ki tarah." | Flat, to the camera. A rimshot. |
| 16 | 0:37 | MG | Chikoo (V.O.) | "Sketch, colour, action. HTML, CSS, JS. Har app mein yahi teen!" | Navy background. Three cards slam in, each showing Chikoo in that stage: sketch / coloured / waving, labelled HTML / CSS / JS. Behind them, three app phones. |
| 17 | 0:42 | MG | Chikoo (V.O.) | "Aur aaj, tum yeh AI se banaoge!" | A prompt box types "Mere liye ek video app banao" and the app builds itself: sketch → colour → action. |

## Part 3: ending (0:45–0:50)

| # | Time | Mode | Who | Line | On screen |
|---|---|---|---|---|---|
| 18 | 0:45 | SKIT | Shaurya | "Aahh. Ab shaanti se—" | Lies back and taps play. "Battery 1%", then the phone goes black. |
| 19 | 0:47 | SKIT | Shaurya | "…CHIKOO!" | |
| 20 | 0:48 | SKIT | Chikoo | "Yeh main nahi tha." | Chikoo looks at the camera, flat, hands up. A "TUMHARI BAARI!" card lands. End about 0:50. |

## Art notes

- Sketch-Chikoo (outline only) and frozen grey Chikoo can be made locally from the existing Chikoo art
  (an edge or outline filter, and desaturating). Blinking and waving can reuse the existing puppet poses.
- Voices: Chikoo with `chikoo_voice.py` (Puck). Shaurya needs a second voice.
