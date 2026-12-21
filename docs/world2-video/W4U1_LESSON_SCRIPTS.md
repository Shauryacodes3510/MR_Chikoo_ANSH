# World 4 · Unit 1 "Build with AI": Video Scripts for all 10 Lessons + Unit Revision

Read `MASTER_VIDEO_GUIDE.md` first: it explains the style, the voices and how to build each video. This file is **what to say and show**.

**How to read each script**
- **3D** rows = the low-poly room with Shaurya (10-year-old, kid voice) and Mr Chikoo (3D otter). Voice ids: `w2l<N>_hook`, `w2l<N>_mid`, `w2l<N>_cta`.
- **MG** rows = 2D motion graphics, Chikoo voice-over only. Voice id: `w2l<N>_mg`. One row = one voice line = one colour section.
- **Board** = what is written on the 3D whiteboard (heading is always `Lesson n`).
- **Voice direction** for Chikoo is only the emotion: always put the fixed accent sentence in front of it (see the master guide, section 3).
- Bold words in the visual column = the word the animation must land on.
- **Target: under 60 s per video.** If a recording comes out long, cut an MG line, not the joke.
- In the app, kids see "World 4"; in code it is `world2/u1l<N>`. The lesson content is in `src/features/world2/lessons/u1l<N>.json`.

### Where the 3D goes in each lesson (mixed on purpose)

| Lesson | Topic | 3D hook | 3D humour break | 3D CTA |
|---|---|:-:|:-:|:-:|
| 1 | Your First AI Build | ✅ | | |
| 2 | Hack the Code | | ✅ | |
| 3 | Prompt Like a Pro | ✅ | | |
| 4 | Design Studio | | | ✅ |
| 5 | Mockup to Real | | ✅ | |
| 6 | Make It Alive | ✅ | | |
| 7 | Bug Hunter | ✅ | | ✅ |
| 8 | Ship It! | | ✅ | |
| 9 | Meet the Real Tools | | ✅ | |
| 10 | BOSS: Chikoo's Home | ✅ | | ✅ |
| R | Unit 1 Revision | ✅ | | ✅ |

### Connecting the lessons: every video OPENS with "pichli baar… is lesson mein…"

The 10 videos are one story, and the unit ends with a **revision video** (at the bottom of this file). Every lesson video has:
- **Opening line (START of the video, ~4 s, Chikoo):** "Pichli baar humne **X** seekha. Is lesson mein seekhenge **Y**!" It is the **very first line**: the 3D hook or MG hook comes right after it. Lesson 1 has no previous lesson, so it says only what we'll learn.
- **Closing tease (~2 s):** joined to the end of the last MG line, before a 3D CTA if there is one: "Agli baar: …!"
- **Visual: the Unit 1 map strip.** 10 small circles in a row (y ≈ 240): past lessons ✓ green, today's circle glowing and bouncing, next one "?". During the opening line, the last circle flashes ✓ on **seekha**, then the strip slides to today's circle on **seekhenge**, and today's topic appears big under it. On the closing tease a dotted line draws to the next circle. Same strip in every video, so kids feel their progress.
- Voice direction: "quick, warm and upbeat, like a friend catching you up". Opening line gets its own navy section.
- These lines count toward the 60 s. If a video runs long, shorten an MG line; never drop the opening line.

| Lesson | Opening line (very first line of the video) | Closing tease |
|---|---|---|
| 1 | Is lesson mein seekhenge: AI se website kaise banti hai, aur HTML, CSS, JS kya hai! | Agli baar: is code ko hum khud hack karenge! |
| 2 | Pichli baar humne seekha, AI code likhta hai. Is lesson mein, us code ko khud hack karna seekhenge! | Agli baar: AI se perfect page kaise maange! |
| 3 | Pichli baar humne code hack kiya. Is lesson mein seekhenge, AI ko perfect prompt kaise dein! | Agli baar: apni khud ki app design karenge! |
| 4 | Pichli baar humne prompt ki recipe seekhi. Is lesson mein, apni app ka logo, screens aur mockup! | Agli baar: yeh drawing, asli app banegi! |
| 5 | Pichli baar humne mockup banaya. Is lesson mein seekhenge, mockup se asli app kaise bane! | Agli baar: is app ko zinda karenge! |
| 6 | Pichli baar mockup se app bani. Is lesson mein, usko zinda karenge: HTML, CSS, JSON aur JS! | Agli baar: bugs ka shikaar! |
| 7 | Pichli baar humne Quiz App banaya. Is lesson mein seekhenge, bugs kaise dhundhein aur fix karein! | Agli baar: tumhara app jaayega internet pe! |
| 8 | Pichli baar humne bugs fix kiye. Is lesson mein, app ko internet pe live karna seekhenge! | Agli baar: milo asli pro tools se! |
| 9 | Pichli baar app internet pe gaya. Is lesson mein milenge asli pro tools se: AI agents! | Agli baar: BOSS level! |
| 10 | Pichli baar humne agent ko boss kiya. Is lesson mein, sab kuch milake, BOSS fight! | Agli baar: poori unit ka revision! |
| Revision | Das lessons, ek video. Is video mein, poori Unit 1 ka revision! | Unit Two mein… mera BRAIN banayenge! |

---

## Lesson 1 · Your First AI Build ✅ DONE

Teaches: a builder AI writes code, and code becomes a page; HTML = what's on it, CSS = how it looks, JS = what it does.
Finished video: `reels/out/eli5/W2L1 - ELI5 full.mp4` (75.7 s). Code: `src/eli5/Eli5Hook.tsx` + `src/eli5/MG.tsx`. Voice: `src/voice/eli5_hook.json` + `src/voice/w2l1_mg.json`.

**3D hook**
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | confused 10-year-old, holding up his phone | Chikoo, yeh Instagram kaise banta hai? | shows phone · board: `Instagram = ???` |
| 2 | Chikoo | fast and smug, like reading a textbook | Dekh, HTML ek markup language hai… | board: `markup language` (blue) |
| 3 | Shaurya | annoyed kid, cutting him off | Bhai, main bas das saal ka hoon! | `markup` struck out, Shaurya shakes head |
| 4 | Chikoo | exasperated, then excited | Arre yaar, toh sun! | fast zoom into Chikoo's eye → iris → MG |

**MG:** Har website… sirf teen cheezon se → shopping page → HTML tags → "Bilkul plain!" → CSS sundar banata hai → JS: Add to Cart → Instagram dil / YouTube like "JS ka kamaal" → YAAD RAKHO recap → AI likh deta hai → "Is lesson mein tum AI se apna pehla page banaoge".
**Not in the finished video (the lesson screens teach these):** chat AI vs builder AI ("chat AI answers in words, builder AI writes code"), and "changing the vibe changes only the CSS". If Lesson 1 is ever re-cut, add one MG line: *"Chat AI baatein karta hai. Builder AI code likhta hai, aur code ban jaata hai page!"*
**To get it under 60 s (optional re-cut):** drop MG line 2 ("Chalo, ek shopping page kholke dekhte hain") and line 9 ("Pehle yeh code haath se…"), and speed the MG voice to tempo 1.1.

---

## Lesson 2 · Hack the Code 🔧

Teaches: code = instructions, each line does ONE job; change a word and the page changes; `font-size`; one typo breaks a line (`whiet`); `+` adds and `-` takes away; night mode = dark background + light text.
**3D:** humour break after MG line 4. **Target:** ~50 s.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | navy | fast, excited hook | Teen line ka code. Ek word badlo… aur poora page badal gaya! | Code editor (3 lines) above a phone page "Hi, I am Chikoo!". On **badlo** `blue` is retyped `red`; on **badal** the title flashes red, whoosh |
| 2 | purple | clear, friendly teacher | Code matlab instructions. Har line ka sirf ek kaam. | Each line lights up with a label: `<h1>` → **title**, `color` → **colour**, `background` → **page ka colour** |
| 3 | green | playful | Words h1 ke andar hain. Words badlo, page badlo! | Inside `<h1>` the text is typed over: "Hi, I am Chikoo!" → **"Main Chikoo hoon, BOSS!"**; the phone updates live |
| 4 | pink | building up, then shouting with joy | Font-size badhao… aur title ho gaya HUGE! | `24px` ticks up to `80px`, the title grows until it **bursts** out of the phone, STAMP "HUGE!" |

**3D humour break** (`w2l2_mid`, ~9 s; quick flash cut in and out, no eye zoom)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | speedy, overconfident kid typing | Chikoo ki aankhen white karta hoon… w, h, i, e, t! | board: `.eye { background: whiet }` |
| 2 | Chikoo | panicking, dramatic | Shaurya… mujhe kuch dikh nahi raha! | Chikoo's eyes go blank (hide pupils), he waves his arms |
| 3 | Shaurya | casual, shrugging | Thoda sa hi toh galat hai, computer samajh jayega na! | Shaurya shrugs |
| 4 | Chikoo | half laughing, half scolding | Computer teri mummy nahi hai, jo samajh jaye tu kya bolna chahta tha! | `whiet` struck out, `white` written · eyes come back |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 5 | dark grey | serious, then relieved | Computer bilkul exact hai. Ek letter galat, aur woh line skip! | `whiet` gets a red squiggle; on **skip** the line greys out and the 2D Chikoo face has no eyes; one letter fixes it → eyes pop back, ✨ |
| 6 | yellow | sports commentator, shocked | Cricket game mein Hit dabaya… aur score minus mein?! | Score card: tap **Hit!** → 0 → −1 → −2, STAMP "BUG!" |
| 7 | green | triumphant | Minus ghatata hai, plus jodta hai. Ek sign badla, chhakka! | `score - 1` → `score + 1`; taps now go 1, 2, 3, 🏏 "SIX!" burst |
| 8 | navy | calm, cosy | Aur night mode? Bas do colour. Kaala background, safed text. | Page flips to dark; on **kaala** bg goes black, on **safed** text goes white, 🌙 rises |
| 9 | red | super encouraging | Is lesson mein, tum asli code hack karoge. Chalo! | STAMP "TUMHARI BAARI!", editor with a blinking caret |

---

## Lesson 3 · Prompt Like a Pro 🍳

Teaches: AI builds what you SAY; the 5-part prompt: 🎯 Goal, 👥 Who, 🎨 Look, 📋 What's on it, ✅ Must-have; vague words make the AI guess.
**3D:** hook. **Target:** ~55 s.

**3D hook** (`w2l3_hook`, ~11 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud kid, typing like a hacker | AI, mere liye kuch cool bana de! | board: `Prompt: "kuch cool"` · phone glows |
| 2 | Shaurya | horrified kid, staring at the phone | Yeh kya hai?! Sunglasses wala penguin?! Maine cricket socha tha! | turns phone to camera (penguin emoji screen) |
| 3 | Chikoo | deadpan, then wise | Tune socha tha. Bola nahi. AI tera dimaag nahi padhta! | `kuch cool` struck out |
| 4 | Chikoo | excited, like a chef | Prompt ek recipe hai. Toh sun! | eye zoom → iris → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | cream | like a chef reading a recipe | Paanch cheezein daalo, aur perfect page tayyar! | Recipe card "PROMPT RECIPE 🍳" with 5 empty slots, a phone with an empty page next to it |
| 2 | green | clear | Goal: kya banana hai? Ek cricket club page. | 🎯 slot fills; page gets a title "Cricket Club" |
| 3 | navy | clear | Who: kiske liye? Das se chaudah saal ke bachchon ke liye. | 👥 slot; kid avatars pop around the phone |
| 4 | green | excited | Look: bright green, aur fun! | 🎨 slot; on **green** the page floods green, fun font |
| 5 | purple | clear | What's on it: match timings, aur ek Join button. | 📋 slot; timings list + a yellow **Join** button drop in |
| 6 | pink | firm, like a rule | Must-have: phone pe mast chalna chahiye. | ✅ slot; page snaps into a phone frame, ✓ |
| 7 | dark grey | dramatic, then laughing | Ek part bhi chhoda, toh AI guess karega. Aur AI ka guess… penguin! | One slot empties; the page turns into the sunglasses penguin, STAMP "GUESS = GADBAD" |
| 8 | yellow | wise teacher | "Nice", "stuff", "kuch bhi"… yeh vague hai. Saaf bolo, saaf milega. | The words "nice", "stuff", "kuch bhi" are crossed out one by one and replaced by "bright green", "Join button" |
| 9 | red | super encouraging | Ab tum prompt likhoge, aur Chikoo stars dega. Paanch stars lao! | ⭐ ×5 pop in one by one, STAMP "TUMHARI BAARI!" |

---

## Lesson 4 · Design Studio ✏️

Teaches: design first, build second: 1️⃣ logo, 2️⃣ plan the screens, 3️⃣ draw a mockup (a drawing of one screen); one word in an image prompt changes the picture; good design = easy to read, easy to tap, easy on the eyes.
**3D:** CTA at the end. **Target:** ~50 s.

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | yellow | dramatic, funny hook | Bina naksha ghar banaoge? Toh kitchen mein toilet ban jayega! | A cartoon house builds itself without a plan; on **toilet** a toilet lands in the kitchen next to the stove, STAMP "OOPS!" |
| 2 | navy | clear, calm | App bhi aise hi. Pehle design, phir build. | Ribbon: ✏️ DESIGN → ⚡ BUILD |
| 3 | purple | excited | Step one: logo, tumhari app ka symbol. Saath mein avatar, matlab profile picture! | Image-prompt chips "otter · purple · pixel art" → on **symbol** a purple pixel otter logo pops; on **avatar** a matching round profile picture pops next to it |
| 4 | pink | amazed | Ek word badlo… aur poori picture badal gayi! | `purple` → `orange`: the logo recolours; `pixel art` → `cartoon`: it redraws |
| 5 | green | clear | Step two: screens ka plan. Pehle khulo, phir jawab do, phir score! | 3 screens (Home → Question → Score) slide in and link with arrows |
| 6 | cream | proud | Step three: mockup. Matlab ek screen ki drawing. | A pencil sketches a wireframe of the Home screen (boxes, button, title) |
| 7 | dark grey | like a strict judge, then happy | Achha design: padhne mein easy, tap karne mein easy, aankhon pe easy. | A bad mockup: tiny text → made bigger ✓, invisible button → strong colour ✓, clashing colours → 2–3 nice colours ✓ |

**3D CTA** (`w2l4_cta`, ~9 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | super proud kid | Dekh, maine apna mockup banaya! | board shows a wobbly hand-drawn screen, label `BUTTON?` on a lumpy circle |
| 2 | Chikoo | squinting, teasing | Yeh button hai… ya aloo paratha? | Chikoo tilts his head, pointer at the lump |
| 3 | Shaurya | offended, dramatic kid | Bhai, yeh ART hai! | arms crossed |
| 4 | Chikoo | laughing, encouraging | Theek hai, Picasso! Ab apna logo aur mockup banao! | board: `Lesson 4 → TUMHARI BAARI ✏️` |

---

## Lesson 5 · Mockup to Real 🤖

Teaches: 1️⃣ attach your mockup, 2️⃣ tell the AI what to build, 3️⃣ AI builds it, 4️⃣ fix what looks different with EXACT prompts ("header bigger", not "make it better"); Draw → Send → Build → Fix.
**3D:** humour break after MG line 3. **Target:** ~50 s.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | purple | magical, excited hook | Tumhari drawing, AI ko bhejo… aur woh asli app ban jaati hai! | The paper mockup folds into a paper plane, flies into an "AI" chat bubble; on **asli** a real phone app pops out, ✨ |
| 2 | navy | clear | Mockup attach karo, aur AI ko batao kya banana hai. | 📎 attaches the image in the chat; the message types: "Yeh Home screen banao" |
| 3 | dark grey | suspicious, slowing down | AI page bana deta hai. Par kabhi kabhi… kuch alag. | Mockup vs app side by side; mismatches blink red (square vs round buttons, small header) |

**3D humour break** (`w2l5_mid`, ~10 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | lazy, confident kid | Simple hai. AI, isko better bana de! | board: `Prompt: "better"` · phone glows |
| 2 | Shaurya | shocked kid | Yeh kya?! Har jagah unicorn aur glitter! | turns the phone: rainbow glitter screen |
| 3 | Chikoo | laughing hard | Tune "better" bola! AI ko lagta hai unicorn sab kuch better kar dete hain! | `better` struck out |
| 4 | Chikoo | wise | Exact bol, kya badalna hai. | board: `"header bada karo" ✅` |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 4 | green | clear teacher | "Better" nahi. Bolo: header bada karo. | Chat: "better" is crossed out, "header bada karo" sent; on **bada** the header grows · match meter 1/3 |
| 5 | pink | rhythmic, snappy | Bolo: buttons round karo. Bolo: background light karo. | Buttons round off (2/3), background lightens (3/3), STAMP "MATCH!" |
| 6 | yellow | proud | Draw, bhejo, banao, fix. Pros aise hi apps banate hain! | 4-step ribbon ✏️ → 📎 → ⚡ → 🔧 lights up on each word |
| 7 | red | super encouraging | Ab tumhara mockup, asli app banega. Chalo! | STAMP "TUMHARI BAARI!", the kid's mockup becomes a phone app |

---

## Lesson 6 · Make It Alive ⚡

Teaches: a page is like a photo until JS; a real app has 4 builders: 🦴 HTML (what's on screen), 👕 CSS (how it looks), 📒 JSON (the data: your questions), 🧠 JS (what happens on tap, an EVENT); the app remembers the score (STATE).
**3D:** hook. **Target:** ~55 s.

**3D hook** (`w2l6_hook`, ~11 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | frustrated kid, tapping like crazy | Chal na! Chal na! Button daba raha hoon, kuch hota hi nahi! | taps the phone fast (shake) · board: `Mera app 📸 ???` |
| 2 | Chikoo | calm, funny | Shaurya, woh page abhi photo hai. Photo ko kitna bhi tap karo, selfie nahi hilti! | board: `page = photo 📸` |
| 3 | Shaurya | pleading kid | Toh isko zinda kaise karun? | plead pose |
| 4 | Chikoo | excited, mad-scientist vibe | Char builders chahiye. Toh sun! | eye zoom → iris → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | navy | clear, intriguing | Har asli app ke char builders hote hain. Bilkul ek body jaisa! | A friendly cartoon body outline with 4 empty spots (bone, shirt, notebook, brain) |
| 2 | cream | clear | HTML haddi hai. Screen pe kya hai: title, aur Start button. | 🦴 fills; on **Start** a grey Start button appears on the phone |
| 3 | pink | playful | CSS kapde hain. Button orange, bada, ekdum mast! | 👕 fills; the button turns orange and grows |
| 4 | yellow | sneaky, joking | JSON app ki notebook hai. Saare sawaal isme. Teri maths copy jaisi… bas answers sahi hain! | 📒 fills; a notebook opens with `{"q": "…", "a": "…"}` cards; on **sahi** a ✅ stamp |
| 5 | purple | building up | Aur JS dimaag hai. Start dabao… | 🧠 fills; a finger moves to Start |
| 6 | green | triumphant | …aur sawaal aa gaya! Tap ek event hai. | On **aa gaya** the question card pops in, ripple on the tap, label `EVENT` |
| 7 | violet | excited sports-caster | Sahi jawab? Plus das! App score yaad rakhta hai. Isko state kehte hain. | ⭐ 0 → 10 → 20 with dings; label `STATE` |
| 8 | dark grey | mad-scientist shout | HTML, CSS, JSON, JS. Chaaron mile… aur app zinda! | The 4 icons merge into the phone, lightning, STAMP "IT'S ALIVE! ⚡" |
| 9 | red | super encouraging | Is lesson mein, tum apna Quiz App banaoge, apne sawaal ke saath! | STAMP "TUMHARI BAARI!" |

---

## Lesson 7 · Bug Hunter 🐞

Teaches: a bug = a mistake in code, every coder makes them; 😶 missing → HTML, 🎨 looks wrong → CSS, 💤 does nothing → JS, wrong question → JSON; Look → Guess the builder → Fix → Test; a good bug report = what you did + what happened + your code; test on a phone screen.
**3D:** hook + CTA. **Target:** ~60 s (if long, drop MG line 1).

**3D hook** (`w2l7_hook`, ~10 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | panicking kid, running in | Chikoo! Mera app toot gaya! | shakes phone · board: `🐞 ???` |
| 2 | Chikoo | calm detective | Kya dabaya? Kya hua? | pointer up |
| 3 | Shaurya | vague, dramatic | Pata nahi… bas vibes kharab hain. | board: `Bug report: "vibes kharab"` |
| 4 | Chikoo | deadpan, then excited | Yeh bug report hai ya horoscope? Chal, detective bante hain! | `vibes kharab` struck out → eye zoom → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | navy | reassuring | Bug matlab code mein galti. Har coder banata hai, pros bhi! | A cute 🐞 crawls across the code; "PROS BHI" badge |
| 2 | cream | detective, rhythmic | Detective rule: dekho, builder pehchano, fix karo, test karo. | 4 icons 👀 🤔 🔨 👆 light up on each verb |
| 3 | purple | clear | Kuch gayab hai? HTML dekho. buton mein ek t kam! | The Start button is missing; `<buton>` gets a magnifier; on **t** the letter drops in → the button appears |
| 4 | pink | playful | Galat dikh raha? CSS. orang nahi, orange! | Grey button; `orang` → **orange**, it turns orange |
| 5 | dark grey | suspenseful, then happy | Button kuch nahi karta? JS. onclik mein c gayab! | Finger taps: nothing (💤); `onclik` → **onclick**, tap → question card appears |
| 6 | green | clear | Galat sawaal aa raha? Toh data galat hai. JSON! | A wrong question card flips; the 📒 JSON notebook highlights |
| 7 | yellow | wise teacher, with a callback | AI se help maango, toh batao: kya kiya, kya hua, aur apna code. Vibes nahi! | A good bug report card fills 3 parts; a "vibes kharab" card is crumpled |
| 8 | violet | surprised, then clever | Aur hamesha phone pe test karo! Card 600 pixel ka? Phone se bahar! 200 karo, fit! | A question card sticks out of the phone; `width: 600px` → `200px`, it snaps inside, ✓ |

**3D CTA** (`w2l7_cta`, ~8 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud kid, shouting | Mil gaya! onclik mein c missing tha! | board: `onclik → onclick ✅` |
| 2 | Chikoo | proud, then challenging | Shaabaash, detective! Ab sixty second mein teen bug dhundho! | board: `🐞🐞🐞 ⏱ 60s` |
| 3 | Shaurya | pumped kid | Timer chalu karo! | gives a thumbs up, end |

---

## Lesson 8 · Ship It! 🚀

Teaches: your app lives only on your phone until it has a LINK; 📦 GitHub = a cupboard that keeps your code safe; 🚀 Vercel builds it and gives a link; Write → Save → Build → Share; same link, new version (v2); never share phone number, email, address or school.
**3D:** humour break after MG line 5. **Target:** ~55 s.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | violet | teasing hook | Tumhara app ekdum mast hai. Par sirf… tumhare phone mein! | The kid's app on one phone; 3 friends' phones around it show "?" |
| 2 | navy | clear | Duniya ko dikhana hai? Ek link chahiye. | A 🔗 chain spins in, `my-app.vercel.app` |
| 3 | cream | friendly | GitHub ek almaari hai. Tumhara code safe rakhta hai. | 📦 a cupboard opens, code files slide in, lock clicks |
| 4 | green | excited | Vercel app ko build karta hai, aur ek link deta hai. | 🚀 a factory belt builds the app → the link pops out |
| 5 | purple | amazed | Link pe tap… aur app doosre sheher mein bhi khul gaya. Tumhara phone band ho, tab bhi! | Map of India, pins light up in 3 cities, each with the app open; on **band** the kid's phone screen goes off, the pins stay lit |

**3D humour break** (`w2l8_mid`, ~11 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | proud kid, typing slowly | Naam: Shaurya. Phone number: nau, aath… | board: `About me: Shaurya, 98…` |
| 2 | Chikoo | screaming, lunging | RUKOOOO! | Chikoo leans in, pointer at max |
| 3 | Shaurya | confused kid | Kya hua? | |
| 4 | Chikoo | serious, then kind | Yeh link poori duniya khol sakti hai! Phone number, address, school, kabhi nahi! | board: `📵 phone ❌ address ❌ school ❌` |
| 5 | Shaurya | sheepish kid | Toh kya likhun? | |
| 6 | Chikoo | warm | Naam, umar, aur apna sapna. Bas! | board: `naam ✅ umar ✅ sapna ✅` |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 6 | yellow | rhythmic | Likho, GitHub pe save karo, Vercel build kare, link share karo! | ✍️ → 📦 → 🚀 → 🔗 light up on each verb |
| 7 | pink | excited | Kuch badla? Same link, naya version, V2! Aur home screen pe icon lagao, bilkul asli app! | The app changes colour; the link stays the same; badge `v1 → v2`; on **icon** the app icon drops onto a phone home screen |
| 8 | red | super encouraging | Is lesson mein, tumhara app internet pe live jaayega! | STAMP "TUMHARI BAARI!", a 🌍 spins |

---

## Lesson 9 · Meet the Real Tools 🤖

Teaches: 💬 chat AI (ChatGPT, Gemini, Claude chat) explains in words; 🤖 a coding agent (Claude Code, Google Antigravity, Cursor, GitHub Copilot) plans, writes files and runs them; YOU are the boss and approve every step; never put a secret API key in code (use `.env` + `.gitignore`); never let an agent delete everything; pipeline: Prompt → Agent → GitHub → Vercel → Link.
**3D:** humour break after MG line 4. **Target:** ~60 s (if long, merge 7 and 7b). Keep it positive about every tool.

**MG (part 1)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | navy | hype hook, like a sports team intro | AI ki team mein do tarah ke players hain. Ek baatein karta hai… ek kaam! | Two player cards flip in: 💬 TALKER and 🤖 BUILDER |
| 2 | purple | friendly | Chat AI, jaise ChatGPT, Gemini, Claude. Ideas samjhata hai. | A chat app explains "HTML kya hai?" in a bubble (generic chat UI, no logos) |
| 3 | dark grey | impressed | Coding agent, jaise Claude Code ya Cursor. Plan banata hai, files likhta hai, chalata hai. | A terminal: `mkdir my-fan-page` ✓, then index.html, style.css, app.js appear; a preview phone turns on |
| 4 | yellow | proud | Aur boss kaun? Tum! Har step tum approve karte ho. | 👑 lands on a kid avatar; each step gets a big "✅ Approve" button tapped |

**3D humour break** (`w2l9_mid`, ~10 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | sleepy kid, reading and yawning | Agent pooch raha hai… "saari files delete kar doon?"… haan haan, yes, yes… | board: `🗑️ Delete ALL files? [YES]` |
| 2 | Chikoo | screaming, dramatic | RUKKK! | Chikoo jumps, pointer up |
| 3 | Chikoo | scolding, funny | Boss ho ya Kumbhkaran? Padh ke yes bolo! | `YES` struck out, `NO 🛑` written |
| 4 | Shaurya | sheepish kid | Oops. NO! | shakes head fast |

**MG (part 2)**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 5 | pink | serious warning, a bit funny | Secret API key code mein? Kabhi nahi! Upload hui, toh koi bhi chura lega. | 🔑 inside `app.js` gets uploaded; a cartoon raccoon-thief hand grabs it, STAMP "CHORI!" |
| 6 | green | relieved, clever | Key ko .env mein rakho. Aur .gitignore bolta hai: isse kabhi upload mat karna. | The key goes into a 🔒 `.env` box; `.gitignore` acts like a guard with a "NO ENTRY" sign at the GitHub door |
| 7 | cream | rhythmic recap | Git commit ek save point hai, git push code ko GitHub bhejta hai. Phir Vercel, aur link! | Terminal types `git add .` `git commit` (a 💾 save-point flag) `git push` (files fly to 🐙); then ▲ → 🔗 |
| 7b | cream | rhythmic recap | Prompt, agent, tum check karo, GitHub, Vercel. Yahi asli pipeline! | ✍️ → 🤖 → 👑 → 🐙 → ▲ light up on each word |
| 8 | red | super encouraging | Is lesson mein, tum ek agent ke boss banoge. Chalo! | 👑 STAMP "TUMHARI BAARI!" |

---

## Lesson 10 · BOSS: Chikoo's Home 🏠

Teaches: the builder's path Plan → Build → Fix → Ship; a plan = what it's for + what's on it + how it looks; JS makes the button DO things; fix the `pett` typo; ship with a real link; safe info only (first name, age, dream). You become a BUILDER; next video is the Unit 1 revision.
**3D:** hook + CTA (finale). **Target:** ~60 s.

**3D hook** (`w2l10_hook`, ~12 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Chikoo | sad, over-dramatic, sniffing | Shaurya… internet pe mera koi ghar nahi hai. | board: `Chikoo's Home 🏠 = 404` · Chikoo tilts head down |
| 2 | Shaurya | confused kid | Bhai, tu otter hai. Tera ghar toh paani mein hai. | |
| 3 | Chikoo | whining, dramatic | Internet pe! Sabki website hai, meri nahi! | |
| 4 | Shaurya | heroic kid | Ruk, main bana deta hoon! | thumbs up / phone up |
| 5 | Chikoo | instantly happy, excited | Sach mein?! Toh sun, char steps! | `404` struck out → eye zoom → MG |

**MG**
| # | Colour | Voice direction | Line | Visual |
|---|---|---|---|---|
| 1 | red | epic boss-fight announcer | Boss level! Plan. Build. Fix. Ship. | 4 big tiles slam in one per word, screen shake |
| 2 | cream | clear | Plan: ghar kiske liye, usme kya hoga, aur kaisa dikhega. | A checklist fills 3 ticks; a house-shaped page sketch |
| 3 | purple | excited | Build: HTML, CSS, JS. Aur ek button, jo Chikoo ko nachaye! | The page builds in 3 layers; on **nachaye** a "💃 Dance" button is tapped and 2D Chikoo bobs fast |
| 4 | dark grey | detective, then happy | Fix: Pet button kuch nahi karta? pett mein ek t zyada! | `pett` gets a magnifier, the extra t flies off; tap → "🥰 Pets: 1, 2, 3" |
| 5 | green | triumphant | Ship: link ready! Ab poori duniya Chikoo ke ghar aa sakti hai. | 🔗 → a 🌍 with the house on it, pins popping |
| 6 | yellow | caring reminder | Naam aur sapna, haan. Phone number aur address, bilkul nahi! | ✅ name, dream · ❌ phone, address (red cross) |

**3D CTA** (`w2l10_cta`, ~12 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Chikoo | happy-crying, dramatic | Mera ghar! Mera apna ghar! | board: `Chikoo's Home 🏠 ✅ LIVE` |
| 2 | Shaurya | sly kid | Rent dena padega. | smirks |
| 3 | Chikoo | suspicious | …kitna? | tilts head |
| 4 | Shaurya | cheeky kid | Ek like, aur ek share! | thumbs up |
| 5 | Chikoo | proud, then teasing | Deal! Tum ab BUILDER ho! Agli baar… poori unit ka revision! | board: `🏆 BUILDER` then `Next: REVISION 🔁` |

---

---

## Unit 1 Revision · "10 Lessons, 60 Seconds" 🔁 (unit ender)

Plays after Lesson 10 (before Unit 2). A fast, fun recap of all 10 lessons plus one quick quiz, so everything sticks.
**3D:** hook + CTA. **Target:** 60 s. Voice ids: `w2rev_hook`, `w2rev_mg`, `w2rev_cta`. The map strip is the star: one circle lights up per lesson line.

**Opening line (MG, navy):** Das lessons, ek video. Is video mein, poori Unit 1 ka revision! *(map strip, all 10 circles pop in)*

**3D hook** (`w2rev_hook`, ~8 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | panicking kid, flipping through a notebook | Chikoo! Kal test hai, aur main sab bhool gaya! | board: `Lesson R · TEST KAL 😱` |
| 2 | Chikoo | cool and confident | Das lessons. Saath second. Ready? | holds up 10 fingers… he's an otter, so he holds up a paw |
| 3 | Shaurya | shocked kid | Saath second mein?! | |
| 4 | Chikoo | excited | Toh sun! | eye zoom → iris → MG |

**MG: rapid fire** (each line ~3.5 s; one colour section per line; its map circle turns ✓ on the line's first word; show the lesson's main icon/visual from its own video for a split second)
| # | Colour | Line | Visual |
|---|---|---|---|
| 1 | navy | Ek: AI code likhta hai. HTML kya hai, CSS kaisa dikhe, JS kya kare! | 3 layer cards fan out |
| 2 | green | Do: code hack kiya. Ek letter galat, aur line skip! | `whiet` → `white`, eyes pop back |
| 3 | cream | Teen: prompt ki recipe. Goal, who, look, kya hai, must-have! | 5 recipe slots fill fast |
| 4 | purple | Chaar: pehle design. Logo, screens, mockup! | logo → 3 screens → pencil wireframe |
| 5 | pink | Paanch: mockup AI ko bhejo, aur exact bolo kya fix karna hai! | paper plane → app; "better" crossed, "header bada" ✓ |
| 6 | yellow | Chhe: char builders. Haddi, kapde, notebook, aur dimaag! | 🦴 👕 📒 🧠 snap into the body |
| 7 | dark grey | Saat: bug hunt. Dekho, pehchano, fix karo, test karo! | 🐞 squashed, 👀🤔🔨👆 |
| 8 | violet | Aath: GitHub almaari, Vercel link. Aur personal info, kabhi nahi! | 📦 → 🚀 → 🔗; 📵 stamp |
| 9 | navy | Nau: chat AI samjhata hai, agent banata hai. Boss tum ho! | 💬 vs 🤖, 👑 lands |
| 10 | red | Das: plan, build, fix, ship. Tum ban gaye BUILDER! | all 10 circles ✓, 🏆 STAMP "BUILDER!" |
| 11 | yellow | Ek sawaal! Instagram pe dil dabaya, likes badhe. Kaun karta hai? … JS! | 3-2-1 countdown ring, then "JS 🧠" slams in with confetti |

**3D CTA** (`w2rev_cta`, ~8 s)
| # | Who | Voice direction | Line | Board / action |
|---|---|---|---|---|
| 1 | Shaurya | amazed kid | Bas?! Itna easy tha? | board: `Unit 1 ✅` |
| 2 | Chikoo | proud, warm | Easy laga, kyunki tumne khud banaya! | |
| 3 | Chikoo | teasing, excited | Unit Two mein… mera BRAIN banayenge! | board: `Next: Chikoo's BRAIN 🧠` |
| 4 | Shaurya | cheeky kid | Pehle kal ka test! | Chikoo facepalms, end |

## Writing more lines later (rules)

- Shaurya is 10: impatient, honest, dramatic, says "Bhai", "yaar", "kya?!". He never sounds like an adult.
- Chikoo is the fun teacher: desi comparisons (mummy, maths copy, aloo paratha, almaari, Kumbhkaran), little drama, then the clear explanation.
- Every joke must carry the lesson's idea. Every video ends with what the kid will do next ("TUMHARI BAARI!").
- Hinglish in Latin script, short lines (3–8 s), and no real people, real brands as characters, or personal data.
