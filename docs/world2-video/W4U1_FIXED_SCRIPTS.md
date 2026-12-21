# World 4 · Unit 1: corrected video scripts (use these when the videos are re-made)

These replace the matching sections in `W4U1_LESSON_SCRIPTS.md`. They are based on the review in `W4U1_SCRIPT_REVIEW.md`
and on what the finished videos in `reels/lessons/world 4/` already do well.
Same format as the kit: one MG row = one voice line = one colour section. Chikoo's voice direction always starts with the
fixed accent sentence (`MASTER_VIDEO_GUIDE.md` section 3). **Bold** = the word the animation must land on.
`NEW` = a line that isn't in the current video. `CHANGED` = a line that is in the video but has been reworded.

---

## Lesson 2 · Hack the Code 🔧 (corrected)

Teaches: code = instructions, each line does ONE job; h1 = the title, its words show on the page; `font-size` (bigger number = bigger text);
the computer is exact, so one typo (`whiet`) makes it skip the line; `score = score + 1` is JS, + adds and − takes away;
night mode = dark background + light text.
**3D:** humour break after MG line 5. **Target:** ~58 s. If the MG voice runs long, speed it up locally to tempo 1.05
(ffmpeg, free) before cutting a line.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar, AI ne code **likha**. Aaj, us code ko hum khud **hack** karenge! | Unit 1 map strip: circle 1 flashes ✓ on **likha**, the strip slides to circle 2 on **hack**, "HACK THE CODE 🔧" appears big under it |
| 1 | navy | fast, excited hook | Teen line ka code. Ek word **badlo**… aur poora page **badal** gaya! | Code editor (3 lines) above a phone page "Hi, I am Chikoo!". On **badlo** `blue` is retyped as `red`; on **badal** the title flashes red, whoosh |
| 2 `CHANGED` | purple | clear, friendly teacher | Code matlab instructions, jaise mummy ki **list**. Har line ka sirf **ek** kaam. | A "Mummy ki list" note pops in on **list**; then each code line lights up with its label: `<h1>` → title, `color` → colour, `background` → page ka colour |
| 3 `CHANGED` | green | playful | **H1** matlab title. Iske andar jo **likho**, wahi page pe dikhta hai! | On **H1** the `<h1>` tag glows with the label "TITLE"; on **likho** the text is typed over: "Hi, I am Chikoo!" → "Main Chikoo hoon, BOSS!"; the phone updates live |
| 4 | pink | building up, then shouting with joy | Font-size **badhao**… aur title ho gaya **HUGE**! | `24px` ticks up to `80px` from **badhao**, the title grows until it bursts out of the phone on **HUGE**, STAMP "HUGE!". *Make this caption bright: in the current video it is too faint on pink.* |
| 5 | dark grey | casual, building to the joke | Bada number, bada text. Ab dekho, ek **typo** kya karta hai! | Small label "bigger number = bigger text" under the phone; on **typo** a red ✗ flashes over the editor, then a quick flash cut to 3D |

**3D humour break** (`w2l2_mid`, ~10 s; quick flash cut in and out, no eye zoom). *Keep it as it is in the current video, it works.*
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | speedy, overconfident kid typing | Ruk Chikoo, teri aankhen white karta hoon… w, h, i, e, t! | board: `.eye { background: whiet }` |
| 2 | Chikoo | panicking, dramatic | Arre! Andhera ho gaya! Mujhe kuch dikh nahi raha! | Chikoo's eyes go blank (pupils hidden), he waves his arms |
| 3 | Shaurya | casual, shrugging | Ek letter hi toh galat hai. Computer samajh jayega na! | Shaurya shrugs |
| 4 | Chikoo | half laughing, half scolding | Computer teri mummy nahi hai, jo samajh jaye tu kya bolna chahta tha! | `whiet` struck out, `white ✓` written · eyes come back |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 6 | dark grey | serious, then relieved | Computer ekdum **exact** hai. Ek letter galat, aur woh line **skip**! | `whiet` gets a red squiggle; on **skip** the line greys out and the 2D Chikoo face has no eyes; one letter fixes it → eyes pop back, ✨ |
| 7 `CHANGED` | yellow | sports commentator, shocked | Cricket game mein Hit **dabaya**… aur score **minus** mein?! | Score card: tap **Hit!** → 0 → −1 → −2, STAMP "BUG!" *(the "maths copy" joke is cut; it is used in Lesson 6 instead, so only one lesson has it)* |
| 8 `CHANGED` | green | clear, then triumphant | Yeh **JS** hai, page ka dimaag. **Minus** ghatata hai, **plus** jodta hai. Sign badla… **chhakka**! | On **JS** a 🧠 "JS" badge sticks to the `score` line; `score - 1` → `score + 1` on **plus**; taps now go 1, 2, 3, 🏏 "SIX!" burst on **chhakka** |
| 9 | navy | calm, cosy | Aur night mode? Bas do colour. **Kaala** background, **safed** text. | Page flips to dark; on **kaala** the background goes black, on **safed** the text goes white, 🌙 rises |
| 10 | red | super encouraging, then teasing | Is lesson mein, tum asli code **hack** karoge. Chalo! Agli baar: AI se **perfect** page kaise maange! | STAMP "TUMHARI BAARI!" on **hack**, editor with a blinking caret; on **perfect** the map strip draws a dotted line to circle 3 "?" |

**What changed from the current video, and why**
- Line 0 added: the "pichli baar / is lesson mein" opener every video must start with (it was missing).
- Line 3: "H1 matlab title" added, because the video used "H1" without saying what it is.
- Line 5 added: "Bada number, bada text" is the lesson's font-size rule, and it sets up the 3D cut more smoothly.
- Line 7: the "maths copy" joke is removed, to save ~2.5 s and avoid repeating it in Lesson 6.
- Line 8: "Yeh JS hai, page ka dimaag" added. The lesson teaches the score line is JS, and Lesson 6 builds on JS being the "dimaag".
- Line 10: the closing tease is joined onto the last line, as the master guide says.

**Voice files for later**
- `src/voice/w2l2_mg.json`: MG lines 0–10 (11 lines). Lines 1, 4, 6 and 9 are unchanged. If the old recordings are still in `audio/`, they can be reused, which saves money.
- `src/voice/w2l2_mid.json`: 3D lines 1–4, in the order Shaurya, Chikoo, Shaurya, Chikoo. Unchanged, so the old takes can be reused if they exist.

---

## Lesson 3 · Prompt Like a Pro 🍳 (corrected)

Teaches: AI builds what you SAY, not what you think; the 5-part prompt: 🎯 Goal, 👥 Who, 🎨 Look, 📋 What's on it, ✅ Must-have;
every part you skip, the AI has to guess; vague words ("nice", "stuff", "kuch bhi") make it guess too.
**Must-have (decided by Ansh, 20 Dec 2026):** the thing that MUST be in the app, without which the app is useless.
It is NOT "works on phones". It is different from "What's on it": *What's on it* is the list of things on the page;
*Must-have* is the one thing that must be there and must work.
**3D:** hook. **Target:** ~58 s (MG voice at tempo 1.05 if it runs long).

**3D hook** (`w2l3_hook`, ~12 s). The opener comes first, as its own short navy MG section; then the 3D starts.
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 0 `NEW` (MG, navy) | Chikoo | quick, warm and upbeat, like a friend catching you up | Pichli baar humne code **hack** kiya. Aaj seekhenge, AI ko **perfect** prompt kaise dein! | Map strip: circle 2 ✓ on **hack**, slides to circle 3 on **perfect**, "PROMPT LIKE A PRO 🍳" appears; flash cut to 3D |
| 1 | Shaurya | lazy, bossy 10-year-old typing on his phone | AI, mere liye kuch cool bana de! | board: `Prompt: "kuch cool"` · phone glows |
| 2 `CHANGED` | Shaurya | shocked, then whiny | Yeh kya?! Sunglasses wala penguin?! Maine cricket socha tha! | **Shaurya turns his phone to the camera:** a big sunglasses-penguin screen (in the current video the penguin is never shown in 3D) |
| 3 | Chikoo | amused, wise | Tune socha tha. Bola nahi. AI tera dimaag nahi padhta! | `kuch cool` struck out |
| 4 | Chikoo | excited | Prompt ek recipe hai. Toh sun! | eye zoom → iris → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | cream | clear, friendly teacher | **Paanch** cheezein daalo, aur perfect page **tayyar**! | Recipe card "PROMPT RECIPE 🍳" with 5 empty slots on **paanch**, a phone with an empty page next to it |
| 2 | green | playful | Goal: kya **banana** hai? Ek cricket club **page**. | 🎯 GOAL fills "Cricket club page"; on **page** the phone gets the title "Cricket Club 🏏" |
| 3 | navy | playful, cheeky at the end | Who: kiske **liye**? Das se chaudah saal ke **bachchon** ke liye. Dada ji ke liye nahi! | 👥 WHO fills; kid avatars pop around the phone on **bachchon**; a grandpa avatar pops and gets a ✗ on **Dada ji** |
| 4 | green | bright | Look: bright **green**, aur ekdum **fun**! | 🎨 LOOK fills; on **green** the page floods green, on **fun** the font turns playful |
| 5 `CHANGED` | purple | clear | What's on it: match **timings**, aur players ki **list**. | 📋 WHAT'S ON IT fills; on **timings** the timings drop in, on **list** a small player list (3 names with 🏏) drops in |
| 6 `CHANGED` | pink | serious, then proud | Must-have: jo app mein **zaroor** ho. Ek Join button, jo sach mein **kaam** kare! | ✅ MUST-HAVE fills "Join button, jo kaam kare"; on **zaroor** a big yellow **Join** button drops in with a 📌 pin; on **kaam** a finger taps it → "Welcome to the club! 🎉" |
| 7 `CHANGED` | dark grey | serious, then funny | Ek bhi part **chhoda**, toh AI **guess** karega. Aur AI ka guess… **penguin**! | On **chhoda** the **GOAL** slot empties (NOT Look: with the Goal gone, the AI doesn't know it's cricket, so a penguin makes sense); on **guess** the page goes blurry with "?"; on **penguin** it becomes the "Cool Penguin Club", STAMP "GUESS = GADBAD!" |
| 8 `CHANGED` | yellow | teasing, then firm | "Nice", "stuff", "kuch bhi"… yeh sab **gol-mol** hai. **Saaf** bolo, saaf milega! | The 3 words are crossed out one by one; on **gol-mol** a wobbly ⭕ squiggle; on **saaf** they are replaced by "bright green ✓", "Join button ✓". *Make the caption bright: in the current video it is too faint on yellow.* |
| 9 | red | super encouraging, then teasing | Ab tum prompt likhoge, aur Chikoo **stars** dega. Paanch stars lao! Agli baar: apni khud ki app **design** karenge! | Prompt box with a blinking caret; ⭐ ×5 pop on **stars**, STAMP "TUMHARI BAARI!"; on **design** the map strip draws a dotted line to circle 4 "?" |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing).
- 3D line 2: Shaurya now shows the penguin to the camera, because the joke was only heard, never seen.
- MG line 5: "What's on it" is now timings + a players list, so the Join button can be the Must-have and the two parts don't overlap.
- MG line 6: **Must-have now means "what MUST be in the app and must work"** (Ansh's correction), not "works on phones". "Mast chalna" was also a vague word, in the lesson that says don't be vague.
- MG line 7: the **Goal** slot empties instead of Look. With only Look missing, the AI would still know it's a cricket page, so a penguin made no sense.
- MG line 8: "vague" is replaced by the Hindi "gol-mol", which a 10-year-old understands. The line is merged with "Saaf bolo, saaf milega" to save time.
- MG line 9: the closing tease is joined onto the last line.

**⚠️ The app must change too.** The Lesson 3 screens in the app still teach "✅ Must-have: works on phones"
(`src/features/world2/lessons/u1l3.json`: the intro screen, around lines 19, 26 and 32, and the chai-cafe prompt-fix exercise, around
lines 257–260 "must work on phones, with big buttons"). If the video says one thing and the app says another, kids will get
confused. Update the app to the same meaning (e.g. "✅ Must-have: a Join button that works") before the new video goes in.

**Voice files for later**
- `src/voice/w2l3_mg.json`: MG lines 0–9 (lines 1–4 unchanged, so old takes can be reused if they are still in `audio/`).
- `src/voice/w2l3_hook.json`: 3D lines 1–4, in the order Shaurya, Shaurya, Chikoo, Chikoo (unchanged, so old takes can be reused).

---

## Lesson 4 · Design Studio ✏️ (corrected)

Teaches: design first, build second; 1️⃣ logo (+ a matching avatar = DP), which the AI draws from an **image prompt**; one word in the
prompt changes the picture; 2️⃣ plan the screens (Home → Sawaal → Score); 3️⃣ mockup = a drawing of one screen, just boxes;
good design = easy to read, easy to tap, easy on the eyes.
**3D:** CTA at the end. **Target:** ~58 s (the current video is 53.4 s, so the opener fits without cuts).

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar humne prompt ki **recipe** seekhi. Aaj, apni app ka **logo**, screens aur mockup! | Map strip: circle 3 ✓ on **recipe**, slides to circle 4 on **logo**, "DESIGN STUDIO ✏️" appears big |
| 1 | yellow | dramatic, then laughing | Bina **naksha** ghar banaoge? Toh kitchen mein **toilet** ban jayega! | A cartoon house builds itself, "Naksha? ✗" tag on **naksha**; on **toilet** a toilet lands next to the stove, STAMP "OOPS!" |
| 2 `CHANGED` | navy | clear, calm | App bhi aise hi. Pehle **design**, phir **build**. | The DESIGN card is already sliding in as the section starts (no empty half-second like in the current video); ✏️ DESIGN on **design** → ⚡ BUILD on **build** |
| 3 `CHANGED` | purple | excited, like revealing a trick | Step one: **logo**. Prompt likho, aur AI **drawing** bana deta hai! | "Image prompt" box types `otter · purple · pixel art` on **prompt likho**; on **drawing** the purple pixel otter logo pops, ✨ |
| 4 | purple | playful | Saath mein **avatar**, matlab tumhari **DP**! | A matching round avatar pops next to the logo on **avatar**; a "DP 😎" tag on **DP** |
| 5 | pink | surprised, delighted | Prompt mein ek word **badlo**… aur poori picture **badal** gayi! | `purple` → `orange` in the prompt box on **badlo**; the logo and avatar recolour on **badal** |
| 6 | green | clear, friendly teacher | Step two: **screens** ka plan. Pehle **kholo**, phir **jawab** do, phir **score**! | 3 empty screens on **screens**; 1·Home fills on **kholo**, 2·Sawaal on **jawab**, 3·Score on **score**, arrows link them |
| 7 | cream | warm, encouraging | Step three: **mockup**. Matlab ek screen ki **drawing**. Picasso nahi chahiye, bas **boxes**! | Blank paper on **mockup**; a pencil sketches the Home screen on **drawing**; on **boxes** "Picasso? ✗" and the boxes/button outline glow |
| 8 | dark grey | confident, ticking off a checklist | Achha design: padhne mein **easy**, tap karne mein **easy**, aankhon pe **easy**. | A bad pink mockup: on the 1st **easy** the tiny text grows ✓, on the 2nd the faint button turns yellow ✓, on the 3rd the loud pink background turns white ✓ |
| 9 | navy | teasing, upbeat | Agli baar: yeh **drawing**, asli **app** banegi! | Map strip: a dotted line draws to circle 5 "?"; on **app** the sketch flips into a real phone screen; flash cut to 3D |

**3D CTA** (`w2l4_cta`, ~10 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud 10-year-old, holding up his drawing | Dekh, maine apna mockup banaya! | board shows a wobbly hand-drawn screen, label `BUTTON?` on a lumpy circle |
| 2 | Chikoo | squinting, teasing | Yeh button hai… ya aloo paratha? | Chikoo tilts his head, pointer at the lump; `ya paratha?` written |
| 3 | Shaurya | offended, dramatic kid | Bhai, yeh ART hai! | arms crossed |
| 4 `CHANGED` | Chikoo | laughing, then cheering | Theek hai, artist sahab! Ab tumhari baari: apna logo aur mockup banao! | board: `Lesson 4 → TUMHARI BAARI ✏️` |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing; there is room, because the video is 53.4 s).
- MG line 2: the DESIGN card must already be moving when the section starts. The current video shows ~0.5 s of empty navy.
- MG line 3: "Prompt likho, aur AI drawing bana deta hai" added. The screen showed the image prompt, but the voice never said the AI draws the logo from it, and that is the lesson's step 1.
- MG line 5: "Prompt mein ek word badlo", so it's clear *which* word.
- 3D line 4: "Picasso" was said twice in 20 s; the second one is now "artist sahab".

**Voice files for later**
- `src/voice/w2l4_mg.json`: MG lines 0–9 (lines 1, 4, 6, 8 and 9 unchanged; line 7 is the old "Step three…" + "Picasso nahi chahiye…" joined, so the old takes can be reused if they are still in `audio/`).
- `src/voice/w2l4_cta.json`: 3D lines 1–4, in the order Shaurya, Chikoo, Shaurya, Chikoo (only line 4 needs re-recording).

---

## Lesson 5 · Mockup to Real 🤖 (corrected)

Teaches: 1️⃣ attach your mockup, 2️⃣ tell the AI what to build, 3️⃣ the AI builds it, 4️⃣ **compare the app with your mockup** and fix
what looks different with EXACT prompts ("header bada karo", not "better"); Draw → Bhejo → Banao → Fix.
**3D:** humour break after MG line 4. **Target:** ~55 s (the current video is 51.4 s; the pizza line is cut and the opener + "milao" line are added).

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar humne **mockup** banaya. Aaj seekhenge, mockup se **asli** app kaise bane! | Map strip: circle 4 ✓ on **mockup**, slides to circle 5 on **asli**, "MOCKUP TO REAL 🤖" appears big |
| 1 | purple | excited, like magic | Tumhari drawing AI ko **bhejo**… aur woh **asli** app ban jaati hai! | The paper mockup flies into the "AI" badge on **bhejo**; on **asli** a real Quiz App pops out, ✨ |
| 2 | navy | clear, step by step | Mockup **attach** karo, aur AI ko **batao** kya banana hai. | "Builder AI" chat: 📎 the mockup attaches on **attach**; the message types "Yeh Home screen banao" on **batao** |
| 3 `CHANGED` | dark grey | honest, a little dramatic | AI page bana deta hai. Par kabhi kabhi… kuch **alag**. | Mockup vs "AI ka app" side by side; on **alag** **3** red circles blink: the small header, the square buttons and the dark background (the current video circles only 2, but 3 things get fixed later) |
| 4 `NEW` | dark grey (same section) | like a detective, pointing | Toh mockup aur app ko **milao**. Jo alag hai, woh **bolo**! | On **milao** a 🔍 slides between the two, and dotted lines join header↔header, buttons↔buttons, background↔background; on **bolo** a 💬 pops; quick flash cut to 3D |

*(The "Jaise mummy se pizza maango, aur mile khichdi!" line is cut: it had no picture, it was the 3rd "mummy" joke, and the unicorn joke makes the same point.)*

**3D humour break** (`w2l5_mid`, ~11 s; quick flash cut in and out, no eye zoom)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | lazy, confident kid | Simple hai. AI, isko better bana de! | board: `Prompt: "better"` · phone glows |
| 2 `CHANGED` | Shaurya | shocked | Yeh kya?! Har jagah unicorn aur glitter! | **Shaurya turns his phone to the camera:** a rainbow glitter screen with unicorns (in the current video it is never shown in 3D) |
| 3 | Chikoo | laughing | Tune "better" bola! AI ko lagta hai unicorn sab kuch better kar dete hain! | `better` struck out, `= 🦄✨🌈` on the board |
| 4 | Chikoo | firm, friendly | Exact bol, kya badalna hai. | board: `"header bada karo" ✅` |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 5 | green | clear, confident | "Better" nahi. Bolo: header **bada** karo. | Chat: "better" crossed out, "header bada karo" sent; on **bada** the header grows · match meter 1/3 |
| 6 | pink | rhythmic, like ticking boxes | Bolo: buttons **round** karo. Bolo: background **light** karo. | On **round** the buttons round off (2/3); on **light** the background turns light (3/3), STAMP "MATCH!" |
| 7 | yellow | proud | Draw, bhejo, banao, **fix**. Pros aise hi apps banate hain! | 4-step ribbon ✏️ → 📎 → ⚡ → 🔧 lights up on each word, STAMP "PRO MOVE 😎" |
| 8 | red | super encouraging, then teasing | Ab tumhara mockup, **asli** app banega. Chalo! Agli baar: is app ko **zinda** karenge! | STAMP "TUMHARI BAARI!" as the kid's mockup becomes a phone app on **asli**; on **zinda** the map strip draws a dotted line to circle 6 "?" with a ⚡ |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing).
- MG line 3: 3 red circles instead of 2, so they match the 3 fixes later.
- MG line 4 added: "Mockup aur app ko milao, jo alag hai woh bolo" is the lesson's key action, which the voice never said.
- Pizza/khichdi line cut (no picture, repeated "mummy" joke, same point as the unicorn joke).
- 3D line 2: Shaurya now shows the glitter screen to the camera.
- MG line 8: the closing tease is joined onto the last line.

**Voice files for later**
- `src/voice/w2l5_mg.json`: MG lines 0–8 (lines 1, 2, 3, 5, 6 and 7 unchanged, so the old takes can be reused if they are still in `audio/`; record only 0, 4 and 8).
- `src/voice/w2l5_mid.json`: 3D lines 1–4, in the order Shaurya, Shaurya, Chikoo, Chikoo (unchanged).

---

## Lesson 6 · Make It Alive ⚡ (rewritten)

Teaches: a page is like a photo until JS; a real app has 4 builders, like a body: 🦴 HTML (what's on screen), 👕 CSS (how it looks),
📒 JSON (the **data**: change the data and the app changes), 🧠 JS (what happens when you tap). A tap is an **EVENT**: JS waits for it,
and *when* it happens, it runs a job (`start.onclick = show`). The app remembers the score: that is **STATE**.
**3D:** hook (shorter than in the current video, so JS, event and state get the time they need). **Target:** ~58 s.
Rough time budget: opener 3.5 s · 3D 12 s · body + HTML + CSS 11 s · JSON 5 s · JS + event 8 s · state 5 s · alive + CTA 8 s.

**Code shown on screen must be real**, and must match the lesson screens and Lesson 7:
- CSS: `button { background: orange; font-size: 30px; }`. Not `color: orange` (Lesson 2 taught that `color` = text colour), and not `size: BADA`, which isn't CSS.
- JS: `start.onclick = show`. Not `onTap(Start) → showQuestion()`: Lesson 7's bug is "`onclik` mein c gayab", so kids must see `onclick` here first.
- JSON: `{ "q": "2 + 2 = ?", "a": "4" }`. This one is correct in the current video, so keep it.

**MG opener**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar mockup se **app** bani. Aaj, usko **zinda** karenge! | Map strip: circle 5 ✓ on **app**, slides to circle 6 on **zinda**, "MAKE IT ALIVE ⚡" appears big; flash cut to 3D |

**3D hook** (`w2l6_hook`, ~12 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | impatient 10-year-old, tapping his phone hard | Chal na! Chal na! Button daba raha hoon, kuch hota hi nahi! | taps the phone fast (shake) · board: `Mera app: tap! tap! tap! 😤` |
| 2 | Chikoo | amused | Woh app nahi, photo hai! Photo ko kitna bhi tap karo, selfie nahi hilti! | board: `= photo 📸` |
| 3 `BACK` | Shaurya | pleading kid | Toh isko zinda kaise karun? | plead pose *(this line was cut in the current video, so Chikoo answered his own question)* |
| 4 `CHANGED` | Chikoo | excited | Char builders chahiye. Toh sun! | eye zoom → iris → MG |

*("Bhai, mera app so gaya kya?" is cut to save time for event and state. Put it back only if the 3D comes out under 12 s.)*

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | navy | clear, friendly teacher | Har asli app ke **char** builders hote hain. Bilkul ek **body** jaisa! | A friendly body outline with 4 empty spots (bone, shirt, notebook, brain) on **char**; they pulse on **body** |
| 2 | cream | clear | **HTML** haddi hai. Screen pe kya hai: **title**, aur Start **button**. | 🦴 fills on **HTML**; `<h1>Quiz App</h1>` types and the title appears on **title**; a grey Start button on **button** |
| 3 `CHANGED` | pink | proud, stylish | **CSS** kapde hain. Button **orange**, bada, ekdum mast! | 👕 fills; the code `button { background: orange; font-size: 30px; }` types; the button turns orange on **orange** and grows on **bada** |
| 4 `CHANGED` | yellow | clear, then like sharing a trick | **JSON** app ka **data** hai: saare sawaal isme. Naya sawaal chahiye? Bas JSON mein **likho**! | 📒 fills; the `questions.json` notebook opens with `{"q": "2 + 2 = ?", "a": "4"}` cards on **data**; on **likho** a new card types `{"q": "Chikoo kaun?", "a": "Otter"}` and the phone's question list gets +1 |
| 5 `CHANGED` | purple | building suspense | Aur **JS** dimaag hai. **Event** matlab kuch hua: **tap**, click, swipe. | 🧠 fills on **JS**; on **Event** a big label "EVENT = kuch hua!"; on **tap** a finger 👆, then 🖱️ click, then a swipe ↔ icon, one per word |
| 6 `NEW` | green | clear, then "ta-da!" | JS sunta rehta hai. **Jab** Start dabe… **tab** sawaal dikhao! | Code `start.onclick = show` types; a 👂 icon next to the Start button; on **Jab** the finger taps Start with a ripple and the label "onclick"; on **tab** the question card "2 + 2 = ?" pops in, label "show" |
| 7 `CHANGED` | violet | happy, then explaining slowly | Sahi jawab? **Plus das**! **State** matlab app ki **yaaddaasht**: abhi score kitna hai. | Finger taps "4 ✓" → ⭐ 0 → 10 on **Plus das** (make this caption bright: it is too faint in the current video); on **State** a big label "STATE"; on **yaaddaasht** a 🧠💭 bubble with "score: 10"; another tap → 20, and the bubble updates to "score: 20" |
| 8 | dark grey | triumphant | HTML, CSS, JSON, JS… aur app **zinda**! | The 4 icons merge into the phone, lightning, STAMP "IT'S ALIVE! ⚡" on **zinda** |
| 9 `CHANGED` | red | super encouraging, then teasing | Is lesson mein, tum apna **Quiz App** banaoge! Agli baar: **bugs** ka shikaar! | STAMP "TUMHARI BAARI!" on **Quiz App**; on **bugs** a small 🐞 crawls onto the map strip and a dotted line draws to circle 7 "?" |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing).
- 3D: Shaurya's question "Toh isko zinda kaise karun?" is back; "mera app so gaya kya?" is cut to make time.
- MG line 3: the CSS code is fixed (`background`, not `color`, and real `font-size`).
- MG line 4: **JSON = data**, plus "naya sawaal chahiye? bas JSON mein likho", which is the lesson's main point (the app even quizzes it). The "maths copy" joke is cut (it was a repeat from Lesson 2).
- MG lines 5–6: **event** is now explained: "kuch hua: tap, click, swipe", and "JS sunta rehta hai: *jab* Start dabe, *tab* sawaal dikhao", with the real `start.onclick = show` code, so Lesson 7's `onclik` bug connects.
- MG line 7: **state** is now explained ("app ki yaaddaasht: abhi score kitna hai"), with a STATE label and a memory bubble that updates.
- MG line 9: the "Agli baar: bugs ka shikaar!" tease is added (it was missing).

**Voice files for later**
- `src/voice/w2l6_mg.json`: MG lines 0–9 (lines 1, 2 and 8 unchanged, so the old takes can be reused if they are still in `audio/`; record 0, 3, 4, 5, 6, 7 and 9).
- `src/voice/w2l6_hook.json`: 3D lines 1–4, in the order Shaurya, Chikoo, Shaurya, Chikoo (record 3 and 4; 1 and 2 unchanged).

---

## Lesson 7 · Bug Hunter 🐞 (corrected)

Teaches: a bug = a mistake in code, and **every coder makes them, pros too**; 😶 missing → HTML, 🎨 looks wrong → CSS,
💤 does nothing → JS, wrong question → JSON; Dekho → Builder pehchano → Fix → Test; a good bug report = what you did + what
happened + your code; always test on a phone screen.
**3D:** hook + CTA. **Target:** ~59 s. This one is tight: the MG voice runs at tempo 1.05–1.07 (local ffmpeg, free).
Time budget: opener 2.5 s · 3D hook 11 s · MG 37 s · 3D CTA 7 s.

**Code shown on screen must be real and match Lesson 6:**
- HTML bug: `<buton>Start</buton>` → `<button>` (correct in the current video, keep it).
- CSS bug: `button { background: orang; }` → `orange`. **Not `color`:** `color` is the text colour (Lesson 2), and the button's background is what turns orange.
- JS bug: `start.onclik = show` → `start.onclick = show` (same line as in Lesson 6, now with one letter missing).
- JSON bug: `{"q": "2 + 🍕 = ?"}` (keep it, it's funny and clear).

**MG opener**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar: **Quiz App**. Aaj: **bugs** ka shikaar! | Map strip: circle 6 ✓ on **Quiz App**, slides to circle 7 on **bugs**, "BUG HUNTER 🐞" appears big; flash cut to 3D |

**3D hook** (`w2l7_hook`, ~11 s). *Keep it as it is in the current video, it works.*
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | panicking 10-year-old, shaking his phone | Chikoo! Chikoo! Mera app toot gaya! | shakes phone · board: `🐞 ???` |
| 2 | Chikoo | calm, like a doctor | Kya dabaya? Kya hua? | pointer up |
| 3 | Shaurya | shrugging, dramatic | Pata nahi… bas vibes kharab hain. | board: `Bug report: "vibes kharab"` |
| 4 | Chikoo | half laughing, then excited | Yeh bug report hai ya horoscope? Chal, detective bante hain! | `vibes kharab` struck out, `= horoscope? 🔮` → eye zoom → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 `CHANGED` | navy | warm, reassuring | Bug matlab code mein **galti**. Har coder banata hai, **pros** bhi! | A cute 🐞 crawls across the code on **galti** and the middle of the screen fills (the current video leaves it empty for 2 s): 3 coder avatars with tiny 🐞s on their laptops; on **pros** a gold "PROS BHI 😎" badge |
| 2 | cream | clear, counting on fingers | Detective rule: **dekho**, builder **pehchano**, **fix**, **test**. | 👀 🤔 🔨 👆 light up, one per verb |
| 3 | purple | detective, pointing | Kuch **gayab** hai? HTML dekho. `buton` mein ek **t** kam! | The Start button is missing, "Button gayab!" on **gayab**; `<buton>` gets a magnifier; on **t** the letter drops in and the button appears |
| 4 `CHANGED` | pink | detective, then snappy | Galat **dikh** raha? CSS. `orang` nahi, **orange**! | Grey button, "Grey?! Boring!" on **dikh**; code `button { background: orang; }`; on **orange** the missing "e" drops in and the button turns orange |
| 5 `CHANGED` | dark grey | detective, then snappy | Button kuch nahi **karta**? JS. `onclik` mein **c** gayab! | Finger taps: nothing, 💤 on **karta**; code `start.onclik = show`; on **c** the letter drops in, tap → the question card appears |
| 6 | green | detective, then funny | Galat **sawaal** aa raha? Toh data galat hai. **JSON**! | The question card shows "2 + 🍕 = ?", "Pizza?!" on **sawaal**; on **JSON** the 📒 questions.json notebook highlights and the 🍕 becomes 2 |
| 7 `CHANGED` | yellow | firm, then teasing | AI se help maango? Batao: **kya kiya**, **kya hua**, aur **code**. Vibes nahi! | The bug report card fills its 3 parts on each phrase; on **Vibes nahi** the "vibes kharab" card is crumpled and thrown away |
| 8 `CHANGED` | violet | clear, then pleased | Aur hamesha **phone** pe test karo. Card **bada**? Number **chhota** karo, fit! | `.card { width: 600px }` sticks out of the phone on **bada**; on **chhota** `600` → `200`, it snaps inside, ✓ *(shorter than "chhe sau pixel": a 10-year-old doesn't need the word "pixel" here)* |

**3D CTA** (`w2l7_cta`, ~7 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud, shouting | Mil gaya! onclik mein c missing tha! | board: `onclik → onclick ✅` |
| 2 `CHANGED` | Chikoo | proud, then teasing | Shaabaash, detective! Ab sixty second mein teen bug dhundho! Agli baar: app jaayega **internet** pe! | board: `🐞🐞🐞 ⏱ 60s`, then `Next: INTERNET 🌍`; Shaurya gives a thumbs up |

*("Timer chalu karo!" is cut, so the "Agli baar" tease fits; Shaurya's thumbs up carries that beat.)*

**What changed from the current video, and why**
- MG line 0 added: a short opener (2.5 s, because this video has no spare time).
- MG line 1: "Har coder banata hai, pros bhi!" is now said, not just shown. It is important for confidence, and the lesson quizzes it. The empty screen is filled.
- MG line 4: CSS code fixed to `background: orang`, not `color`.
- MG line 5: JS code is now `start.onclik = show`, the same line as Lesson 6.
- MG line 7: slightly shorter wording, same meaning.
- MG line 8: "Card chhe sau pixel ka? Phone se bahar! Do sau karo" → "Card bada? Number chhota karo, fit!" (shorter, and no unexplained "pixel").
- 3D CTA: "Timer chalu karo!" is cut; the "Agli baar" tease (missing before) is joined onto Chikoo's last line.

**Voice files for later**
- `src/voice/w2l7_mg.json`: MG lines 0–8 (lines 2, 3 and 6 unchanged, so the old takes can be reused if they are still in `audio/`).
- `src/voice/w2l7_hook.json`: 3D lines 1–4 (unchanged): Shaurya, Chikoo, Shaurya, Chikoo.
- `src/voice/w2l7_cta.json`: 3D lines 1–2: Shaurya (unchanged), Chikoo (re-record).

---

## Lesson 8 · Ship It! 🚀 (corrected)

Teaches: your app lives only on your phone until it has a LINK, and a link = your app's address; 📦 GitHub = a cupboard that keeps
your code safe; 🚀 Vercel turns your code into a website and gives a link; Likho → Save → Build → Share; same link, new version (v2);
an icon on the home screen; **never share your phone number, email, address or school**; name, age and dream are fine.
**3D:** humour break after MG line 5. **Target:** ~59 s (MG voice at tempo 1.05 if it runs long).

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar humne bugs **fix** kiye. Aaj, app jaayega **internet** pe! | Map strip: circle 7 ✓ on **fix**, slides to circle 8 on **internet**, "SHIP IT! 🚀" appears big |
| 1 | violet | proud, then a little sad | Tumhara app ekdum **mast** hai. Par sirf… tumhare **phone** mein! | The kid's app on "Mera phone" on **mast**; on **phone** 3 friends' phones around it show "?" |
| 2 `CHANGED` | navy | curious, then like revealing a secret | Duniya ko dikhana hai? Ek **link** chahiye. Link matlab tumhare app ka **address**! | 🌍 → a 🔗 chain spins in on **link**, `my-app.vercel.app` types; on **address** a small 🏠 house icon pops next to the link with the label "address" |
| 3 | cream | warm, cosy | GitHub ek **almaari** hai. Tumhara code **safe** rakhta hai. | 📦 a cupboard opens on **almaari**, code files slide in, the lock clicks on **safe** |
| 4 `CHANGED` | green | excited, like a factory | Vercel tumhare code ko **website** bana deta hai, aur ek **link** deta hai! | 🚀 a factory belt: code files go in, a website comes out on **website**; the link pops out on **link** |
| 5 | purple | amazed | Link pe **tap**… aur app doosre **sheher** mein khul gaya. Tumhara phone **band** ho, tab bhi! | Map of India, pins light up in 3 cities on **sheher**, each with the app open; on **band** the kid's phone screen goes off, the pins stay lit; quick flash cut to 3D |

**3D humour break** (`w2l8_mid`, ~12 s; quick flash cut in and out, no eye zoom)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud, typing his "About me" | Naam: Shaurya. Phone number: nau, aath… | board: `About me: Shaurya, 98…` |
| 2 | Chikoo | shouting, dramatic | RUKOOOO! | Chikoo leans in, pointer at max, `98…` struck out |
| 3 `CHANGED` | Chikoo | serious, but kind | Yeh link poori duniya khol sakti hai! Phone number, **email**, address, school, kabhi nahi! | board: `📵 phone ❌ email ❌ address ❌ school ❌` (**email added**: it was missing from the voice and the board) |
| 4 | Shaurya | confused kid | Toh kya likhun? | — |
| 5 | Chikoo | warm, smiling | Naam, umar, aur apna sapna. Bas! | board: `naam ✅ umar ✅ sapna ✅` |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 6 | yellow | rhythmic, like a checklist | **Likho**, GitHub pe **save** karo, Vercel **build** kare, link **share** karo! | ✍️ → 📦 → 🚀 → 🔗 light up on each verb |
| 7 `CHANGED` | pink | excited | Kuch badla? **Same** link, naya version, **V2**! Aur phone pe **icon** bhi! | The app changes colour; the link stays the same, "Same link ✓" on **Same**; badge `v1 → v2` on **V2**; on **icon** the app icon drops onto a phone home screen (shorter line than before) |
| 8 `CHANGED` | red | super encouraging, then teasing | Is lesson mein, tumhara app internet pe **live** jaayega! Agli baar: milo asli **pro tools** se! | 🌍 + link + STAMP "TUMHARI BAARI!" on **live**; on **pro tools** a 🤖 pops onto the map strip and a dotted line draws to circle 9 "?" |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing).
- MG line 2: "Link matlab tumhare app ka address" added (the lesson's own simple idea; the video never said what a link is).
- MG line 4: "Vercel app ko build karta hai" → "Vercel tumhare code ko website bana deta hai" (a 10-year-old doesn't know what "build" means).
- 3D line 3: **email** added to the never-share list, in the voice and on the board. This is a safety fix: the lesson says phone, email, address, school.
- MG line 7: the home-screen icon part is shorter, to make room.
- MG line 8: the "Agli baar: milo asli pro tools se!" tease is added (it was missing).
- Lesson 9 has the same "RUKOOO!" beat; it is changed there, so this lesson keeps it.

**Voice files for later**
- `src/voice/w2l8_mg.json`: MG lines 0–8 (lines 1, 3, 5 and 6 unchanged, so the old takes can be reused if they are still in `audio/`).
- `src/voice/w2l8_mid.json`: 3D lines 1–5: Shaurya, Chikoo, Chikoo, Shaurya, Chikoo (only line 3 needs re-recording).

---

## Lesson 9 · Meet the Real Tools 🤖 (corrected)

Teaches: 💬 a chat AI (ChatGPT, Gemini, Claude) explains in words; 🤖 a coding agent (Claude Code, Cursor) plans, writes files and runs
them; YOU are the boss and approve every step, so read before you say yes; an **API key is a secret password** your app uses, and it
never goes in the code: it goes in `.env` (a locked box), and `.gitignore` (a guard) stops it from being uploaded; the real path:
Prompt → Agent → You check → GitHub → Vercel → Link. Keep it positive about every tool.
**3D:** humour break after MG line 4. **Target:** ~58 s.
Time budget: opener 3.5 s · MG part 1 18.5 s · 3D 11 s · MG part 2 21 s.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar app **internet** pe gaya. Aaj milenge asli **pro tools** se! | Map strip: circle 8 ✓ on **internet**, slides to circle 9 on **pro tools**, "MEET THE REAL TOOLS 🤖" appears big |
| 1 | navy | clear, like introducing a team | AI ki team mein do **players** hain. Ek **baatein** karta hai… ek **kaam**! | "AI TEAM ⚡" with 2 cards on **players**; 💬 TALKER flips in on **baatein**, 🤖 BUILDER on **kaam** |
| 2 | purple | friendly | Chat AI, jaise ChatGPT, Gemini, Claude. **Ideas** samjhata hai. | A generic chat app (no logos, names as plain text chips) answers "HTML kya hai?" in a bubble on **Ideas** |
| 3 | dark grey | impressed, quick | Coding agent, jaise Claude Code ya Cursor. **Plan** banata hai, **files** likhta hai, **chalata** hai. | Terminal: the plan on **Plan**; `index.html`, `style.css`, `app.js` appear on **files**; ▶ run and a preview phone turns on on **chalata** |
| 4 | yellow | proud, pointing at the viewer | Aur boss kaun? **Tum**! Har step tum **approve** karte ho. | 👑 lands on a kid avatar on **Tum**; a "✅ Approve" button gets tapped on **approve**; quick flash cut to 3D |

**3D humour break** (`w2l9_mid`, ~11 s; quick flash cut in and out, no eye zoom)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | bored kid, clicking without reading | Agent pooch raha hai… "saari files delete kar doon?"… Haan haan, yes, yes… | board: `🗑️ Delete ALL files? [YES]` · **cut to a close-up of Shaurya clicking fast** halfway through (the current video holds one wide shot for ~6 s) |
| 2 `CHANGED` | Chikoo | horrified, then scolding with a laugh | Arre arre arre! Boss ho ya **Kumbhkaran**? Padh ke yes bolo! | Chikoo covers his eyes with both paws, then points; `YES` struck out. *(Replaces "RUKKK!", which was the same joke as Lesson 8's "RUKOOOO!".)* |
| 3 `BACK` | Shaurya | embarrassed, quick | Oops. **NO**! | Shaurya shakes his head fast; board: `NO 🛑` written. *(Missing in the current video, so the joke had no ending.)* |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 5 `CHANGED` | pink | serious, like sharing a secret, then dramatic | **API key** matlab ek **secret password**, jo tumhara app use karta hai. Code mein daali? Koi bhi **chura** lega! | 🔑 "API KEY = secret password 🤫" label on **secret password**; it sits inside `app.js` (`const KEY = "sk-SECRET"`); the file flies to the internet ☁️ and a cartoon raccoon-thief hand grabs the key on **chura**, STAMP "CHORI!". *(Make the caption bright: in the current video it is very faint on pink.)* |
| 6 `CHANGED` | green | calm, reassuring, like showing a safe | Key ko **.env** mein rakho: taale wala **dabba**. Aur **.gitignore** ek **guard** hai, jo usse upload hone hi nahi deta! | The key goes into a 🔒 `.env` box on **dabba**; `.gitignore` becomes a 💂 guard on **guard** with a "NO ENTRY ⛔" sign at the GitHub door; the other files pass, the `.env` box is stopped |
| 7 `CHANGED` | cream | confident, rhythmic | **Prompt**, **agent**, tum **check** karo, **GitHub**, **Vercel**, **link**. Yahi asli **raasta** hai! | ✍️ → 🤖 → 👑 → 🐙 → ▲ → 🔗 light up, one per word; under 🐙 a tiny `git push` label; on **raasta** a dotted road joins them all |
| 8 `CHANGED` | red | super encouraging, then teasing | Is lesson mein, tum ek agent ke **boss** banoge! Agli baar: **BOSS** level! | 👑 STAMP "TUMHARI BAARI!" on **boss**; on **BOSS** the map strip shakes and circle 10 glows red with a 🏆 |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing).
- 3D line 1: cut to a close-up halfway through, instead of ~6 s on one wide shot.
- 3D line 2: "RUKKK!" replaced by Chikoo covering his eyes, "Arre arre arre!" (Lesson 8 already has the "RUKOOOO!" joke).
- 3D line 3: Shaurya's "Oops. NO!" + `NO 🛑` is back, so the joke has an ending.
- MG line 5: **"API key matlab ek secret password"** added. The video never said what an API key is.
- MG line 6: .env and .gitignore are now explained with the picture words the video already showed (taale wala dabba, guard).
- MG line 7: the git commit/push line (already covered by GitHub in Lesson 8) is replaced by the full real path Prompt → Agent → Check → GitHub → Vercel → Link, which is how the lesson itself teaches it. "Pipeline" becomes "raasta".
- MG line 8: the "Agli baar: BOSS level!" tease is added (it was missing).

**Voice files for later**
- `src/voice/w2l9_mg.json`: MG lines 0–8 (lines 1–4 unchanged, so the old takes can be reused if they are still in `audio/`; record 0, 5, 6, 7 and 8).
- `src/voice/w2l9_mid.json`: 3D lines 1–3: Shaurya (unchanged), Chikoo (re-record), Shaurya (record).

---

## Lesson 10 · BOSS: Chikoo's Home 🏠 (corrected)

Teaches: the builder's path **Plan → Build → Test + Fix → Ship**; a plan = what it's for + what's on it + how it looks (just like a good
prompt); HTML puts the button on the page, CSS makes it pretty, JS makes it DO things; the Pet button does nothing because of the
`pett` typo (the name must match exactly), and you **test** again after fixing; ship it with a real link; safe info only: first name,
age and dream, never phone, email, address or school. You become a BUILDER; the next video is the Unit 1 revision.
**3D:** hook + CTA (finale). **Target:** ~58 s. **Render at full size, 1080×1920** (the current video is 540×960).
The current video is 45.9 s, so the opener and the Test step fit without cutting anything.

**Code shown on screen must match Lessons 6 and 7:** `petBtn.onclick = pett` → `petBtn.onclick = pet`.
Not `= pett()`: Lessons 6 and 7 use `start.onclick = show`, without brackets.

**MG opener**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 0 `NEW` | navy | quick, warm and upbeat, like a friend catching you up | Pichli baar humne agent ko **boss** kiya. Aaj, sab kuch milake… **BOSS** fight! | Map strip: circle 9 ✓ on **boss**, slides to circle 10 on **BOSS**, which glows red with a 🏆; "BOSS: CHIKOO'S HOME 🏠" appears big; flash cut to 3D |

**3D hook** (`w2l10_hook`, ~13 s). *Keep it as it is in the current video, it works; only the board changes.*
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Chikoo | sad, dramatic | Shaurya… internet pe mera koi ghar nahi hai. | board: `Chikoo's Home 🏠 = ❌ nahi mila 😢` · Chikoo tilts his head down. *(Not "404": kids don't know what 404 means.)* |
| 2 | Shaurya | deadpan, a little cheeky | Bhai, tu otter hai. Tera ghar toh paani mein hai! | — |
| 3 | Chikoo | offended, waving his arms | Internet pe! Sabki website hai, meri nahi! | — |
| 4 | Shaurya | confident kid, holding his phone up | Ruk, main bana deta hoon! | thumbs up / phone up |
| 5 | Chikoo | thrilled | Sach mein?! Toh sun! | `❌ nahi mila` struck out → eye zoom → iris → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | red | epic, like a game announcer | Boss level! **Plan**. **Build**. **Fix**. **Ship**. | "BOSS LEVEL 👑"; 4 big tiles slam in, one per word, with a small screen shake |
| 2 | cream | clear, ticking a checklist | Plan: ghar **kiske** liye, usme **kya** hoga, aur **kaisa** dikhega. | The Plan checklist fills 3 ticks: "Kiske liye?" on **kiske**, "Kya hoga?" on **kya**, "Kaisa dikhega?" on **kaisa** |
| 3 | purple | excited | Build: **HTML**, **CSS**, **JS**. Aur ek button, jo Chikoo ko **nachaye**! | The page builds in 3 layers: HTML ✓ / CSS ✓ / JS ✓ chips, one per word; on **nachaye** the "💃 Dance" button is tapped and the 2D Chikoo dances fast |
| 4 | dark grey | detective, then snappy | Fix: **Pet** button kuch nahi karta? **Pett** mein ek T **zyada**! | A finger taps Pet: nothing, "Pets: 0" on **Pet**; code `petBtn.onclick = pett`; a magnifier on **Pett**; on **zyada** the extra "t" flies off → `pet` |
| 5 `NEW` | dark grey (same section) | checking, then happy | Ab **test** karo… **chal** gaya! | On **test** the finger taps Pet again; on **chal** "🥰 Pets: 1, 2, 3" counts up with little hearts, a ✓ "TESTED" badge. *(In the current video the fix is never shown working, and the lesson's step is "test it and fix the bugs".)* |
| 6 | green | proud, wide-eyed | Ship: link **ready**! Ab poori duniya Chikoo ke **ghar** aa sakti hai. | `chikoo-home.vercel.app` pops on **ready**; on **ghar** a 🌍 with a 🏠 on it, pins popping |
| 7 `CHANGED` | yellow | warm, then firm | Naam aur sapna, **haan**. Phone, email, address, school… bilkul **nahi**! | ✅ Naam, ✅ Sapna on **haan**; ❌ Phone, ❌ Email, ❌ Address, ❌ School stamp in one by one, the last on **nahi**. *(Email and school were missing in the current video: a safety fix.)* |

**3D CTA** (`w2l10_cta`, ~12 s). *Keep it as it is in the current video, it works.*
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Chikoo | overjoyed, almost crying | Mera ghar! Mera apna ghar! | board: `Chikoo's Home 🏠 ✅ LIVE` |
| 2 | Shaurya | smirking | Rent dena padega. | Shaurya smirks |
| 3 | Chikoo | suspicious | …Kitna? | tilts head |
| 4 | Shaurya | cheeky, grinning | Ek like, aur ek share! | thumbs up |
| 5 | Chikoo | big, proud, then teasing | Deal! Tum ab **BUILDER** ho! Agli baar… poori unit ka **revision**! | board: `🏆 BUILDER`, then `Next: REVISION 🔁` |

**What changed from the current video, and why**
- MG line 0 added: the "pichli baar / aaj" opener (it was missing; there is 14 s of room).
- 3D line 1: the board says "❌ nahi mila" instead of "404", which kids don't understand.
- MG line 4: the code is now `petBtn.onclick = pett` → `pet`, matching Lessons 6–7 (no brackets).
- MG line 5 added: **Test**: tap Pet again and the counter goes up. The current video never shows the fix working, and Test is part of the lesson's path.
- MG line 7: **email and school** added to the never-share list (safety fix, same as Lesson 8).
- Render at full size, 1080×1920.

**Voice files for later**
- `src/voice/w2l10_mg.json`: MG lines 0–7 (lines 1, 2, 3, 4 and 6 unchanged, so the old takes can be reused if they are still in `audio/`; record 0, 5 and 7).
- `src/voice/w2l10_hook.json`: 3D lines 1–5: Chikoo, Shaurya, Chikoo, Shaurya, Chikoo (unchanged).
- `src/voice/w2l10_cta.json`: 3D lines 1–5: Chikoo, Shaurya, Chikoo, Shaurya, Chikoo (unchanged).

---

## Summary: what to record when the videos are re-made

| Lesson | New or changed lines to record | Can reuse |
|---|---|---|
| 2 | MG 0, 2, 3, 5, 7, 8, 10 | MG 1, 4, 6, 9 + all 3D |
| 3 | MG 0, 5, 6, 7, 8, 9 | MG 1–4 + all 3D |
| 4 | MG 0, 2, 3, 5, 7 · CTA 4 | the rest |
| 5 | MG 0, 4, 8 | the rest |
| 6 | MG 0, 3, 4, 5, 6, 7, 9 · hook 3, 4 | MG 1, 2, 8 · hook 1, 2 |
| 7 | MG 0, 1, 4, 5, 7, 8 · CTA 2 | the rest |
| 8 | MG 0, 2, 4, 7, 8 · mid 3 | the rest |
| 9 | MG 0, 5, 6, 7, 8 · mid 2, 3 | MG 1–4 · mid 1 |
| 10 | MG 0, 5, 7 | the rest |

Reuse only works if the old recordings are still in `reels/audio/<id>/`. Check that before recording, to save money.
Follow the cost rules in `MASTER_VIDEO_GUIDE.md` section 5: one recording run per lesson, `--only N --force` for single lines.

---

## Update 21 Dec 2026 · Lessons 9 + 10 as recorded (v2, all Chikoo lines in Chikoo's voice)

**Lesson 9: beginner rewrite of the tools part** (`reels/src/voice/w2l9_new.json`). The flow is told in order:
prompt → agent writes the code → you read and approve each step → open the terminal (cmd) → connect the folder to GitHub once
→ `git push` → Vercel gives the link → improve the same way and push again.

| # | Chikoo says | On screen |
|---|---|---|
| 0 | Pichli baar app internet pe gaya. Aaj milenge asli pro tools se! | opener map |
| 1 | AI ki team mein do players hain. Ek baatein karta hai... ek kaam! | TALKER / BUILDER cards |
| 2 | Chat AI, jaise ChatGPT, Gemini, Claude. Sawaal poochho, woh samjhata hai. | chat window |
| 3 | Coding agent, jaise Claude Code ya Cursor. Tum prompt do, aur woh khud code likh deta hai! | prompt bubble, 3 files written |
| 4 | Par likhne se pehle woh poochta hai: yeh file banaun? Tum padho, phir approve. Boss tum ho! | Approve / No popup, crown |
| (3D) | Shaurya clicks yes-yes without reading. Chikoo: "Arre arre arre! Boss ho ya Kumbhkaran? Padh ke yes bolo!" | gaming room |
| 5 | Code ban gaya! Ab usse GitHub pe bhejna hai. Uske liye kholo terminal, yaani cmd: ek kaala dabba jisme command likhte hain. | folder → GitHub cupboard, terminal |
| 6 | Pehli baar, apne folder ko GitHub se jodo. Ek baar jud gaya, toh hamesha jud gaya! | `git remote add origin …`, chain link |
| 7 | Ab likho: git push. Matlab code GitHub ki almaari mein. Aur Vercel turant naya link bana deta hai! | `git push`, files fly in, Vercel, link |
| 8 | Kuch improve karna hai? Agent ko bolo, check karo, approve, phir se git push. Yahi chakkar hai! | loop circle |
| 9 | Aur API key? Woh ek secret password hai. Usse dot env mein rakho. Code mein kabhi nahi! | key → locked .env box |
| 10 | Is lesson mein, tum ek agent ke boss banoge! Agli baar: BOSS level! | TUMHARI BAARI |

**Lesson 10** (`reels/src/voice/w2l10_new.json`): the opener, the hook lines, MG 1–7 and the CTA Chikoo lines are now all in Chikoo's own voice.
The last line carries the next-unit tease:
"Deal! Tum ab BUILDER ho! Ghar aur chehra ban gaya. Agli unit mein, mera dimaag banayenge, yaani LLM, aur meri aankhen, munh, aur sensors bhi!"
The riverside sign shows "Next unit: 🧠 LLM" and "👀 aankhen 👄 munh 📡 sensors".
