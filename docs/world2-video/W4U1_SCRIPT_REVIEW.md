# World 4 · Unit 1: review of the video scripts and the finished videos (Lessons 2–10)

Checked on 20 Dec 2026 against three sources:
- **Script:** `W4U1_LESSON_SCRIPTS.md` (from the Video Kit)
- **Video:** what is actually said, in `W4U1_VIDEO_TRANSCRIPTS.md` (videos in `reels/lessons/world 4/`)
- **Lesson:** what the lesson screens in the app teach, in `src/features/world2/lessons/u1l<N>.json`

The tags below are:
- **FALTU:** takes time but teaches nothing new. Cut it or shorten it.
- **MISSING:** something important the lesson teaches that the video never says.
- **WEAK:** the video says the word but never explains it, so a 10-year-old won't really understand.
- **WRONG / CONFUSING:** could make a kid understand it the wrong way.

---

## Problems in every video

1. **The opening line is missing from all 9 videos.** The script says every video starts with "Pichli baar humne X seekha. Is lesson mein Y!". None of the videos has it, probably to stay under 60 s. **Fix:** keep it, but make it about 3 s (for example "Pichli baar: code hack kiya. Aaj: perfect prompt!"). The map strip can do the rest.
2. **The "Agli baar…" tease is missing in 6, 7, 8 and 9.**
3. **Jargon gets named but not explained.** The worst cases are *event*, *state* (L6), *API key*, *.env*, *.gitignore*, *pipeline* (L9), *build* (what Vercel does, L8), *vague* (L3) and *pixel* (L7). The rule: every new word needs "X matlab …" plus one desi example, or it shouldn't be in the video.
4. **The same jokes keep coming back:**
   - "Maths copy" is in L2 and again in L6.
   - "Mummy" shows up 3 times: mummy ki list (L2), computer teri mummy nahi (L2), mummy se pizza (L5).
   - "Picasso" is said twice in L4.
   - "RUKOOO!" is the same joke beat in L8 and L9.

   Each lesson should have its own joke.
5. **The safety list is incomplete.** The lessons say "never phone number, **email**, address or school". L8 leaves out email, and L10 says only "phone aur address". The script has the same gap, so this needs fixing in the script too.

---

## Lesson 2 · Hack the Code: good overall

- ✅ Matches the lesson: code = instructions, one job per line, h1 words, font-size, the `whiet` typo, + and −, night mode.
- **WEAK:** "H1 ke andar jo likho…" never says what h1 is. Add one word: "H1, matlab *title*".
- **WEAK:** the cricket bug never says *why* `score = score + 1` works. The lesson says "take the score and add 1. That's JS, the brain of the page". The video never even says this is JS. Add: "Yeh JS hai: score lo, ek jodo."
- **FALTU:** "Itne minus toh meri maths copy mein bhi nahi!" is funny, but the same joke is reused in L6. Keep it in one lesson only.

## Lesson 3 · Prompt Like a Pro: good

- ✅ All 5 parts (Goal, Who, Look, What's on it, Must-have) and "vague words make the AI guess" are there.
- **WRONG / CONFUSING:** "Must-have: phone pe **mast** chalna chahiye." *Mast* is itself a vague word, in the very lesson that says vague words are bad. Change it to "Must-have: phone pe ache se fit ho."
- **WEAK:** "Yeh sab vague hai": a 10-year-old may not know "vague". Add "vague matlab gol-mol".
- **WEAK:** what a "Must-have" means is never said. Add: "jo cheez har haal mein chahiye".
- "Dada ji ke liye nahi!" (added) is **useful**, because it shows why "Who" matters. Keep it.

## Lesson 4 · Design Studio: missing the key idea of step 1

- **MISSING:** the lesson's step 1 is "your choices write an *image prompt*, and the AI draws the logo". The video never says the AI draws it from a prompt. So "Ek word badlo… aur poori picture badal gayi!" leaves the kid wondering *which* word. Add: "Logo ka prompt likho, AI drawing bana deta hai. Ek word badlo…"
- **WEAK:** "Pehle kholo, phir jawab do, phir score" never says these are **3 screens**: Home → Question → Score.
- **FALTU:** "Picasso" is said twice (the added "Picasso nahi chahiye, bas boxes" plus "Theek hai, Picasso!" in the 3D ending). Keep one. The added line is the more useful one, because "bas boxes" lowers the fear.
- ✅ The toilet-in-the-kitchen hook is a great analogy for "design first".

## Lesson 5 · Mockup to Real: OK, with one double joke

- **FALTU:** "Jaise mummy se pizza maango, aur mile khichdi!" (added) makes the same point as the 3D unicorn joke right after it ("AI made something different"). One joke is enough: cut the pizza line, and that saves ~3 s.
- **MISSING:** the lesson's key action is "**look at your mockup**, then say exactly what is different". The video only says "Exact bol kya badalna hai". Add: "Mockup aur app ko milao, jo alag hai woh bolo."
- ✅ "Better" vs "header bada karo" is clear, and the Draw → Bhejo → Banao → Fix ribbon is good.

## Lesson 6 · Make It Alive: the weakest teaching video (the JS part especially)

What it says now, from 35 s to 47 s:
> "Aur JS dimaag hai. Start dabao… aur sawaal aa gaya! Tap ek event hai. Sahi jawab? Plus das! App score yaad rakhta hai. Isko state kehte hain."

- **WEAK, the main problem:** "Tap ek event hai" just drops the word. Nobody says what an event *is*. The screen shows `onTap(Start) → showQuestion()` but no one reads it out. The lesson's real idea: **"Jab Start dabe, tab sawaal dikhao"**, so JS waits for something to happen, then does a job. Suggested lines:
  - "Event matlab kuch hua: tap, click, swipe."
  - "JS sunta rehta hai: *jab* Start dabe, *tab* sawaal dikhao!"
- **WEAK:** "App score yaad rakhta hai. Isko state kehte hain" is a label with no meaning. Suggested lines:
  - "State matlab app ki yaaddaasht: abhi score kitna hai."
  - "Har sahi jawab pe state badalta hai: 0, 10, 20!"
- **MISSING:** JSON's real point is that it is the **data**, so "change the data and the app changes". The lesson even has a quiz question on this ("your friend wants a new question, which part do you change?"). The video only says "notebook, saare sawaal isme" and then spends the time on the maths copy joke. Better: "JSON app ka data hai. Naya sawaal chahiye? Bas JSON mein likho!"
- **FALTU:** "Teri maths copy jaisi… bas answers sahi hain!" is a repeat of the L2 joke, and it eats the time JSON needed.
- **FALTU / CUT:** Shaurya's line "Toh isko zinda kaise karun?" was cut, so Chikoo asks and answers his own question. The added "Bhai, mera app so gaya kya?" is fine, but it took the slot of the more useful line.
- **Visual:** the "Plus das!" caption is very faint on the violet background (at ~41.5 s).
- **MISSING:** the "Agli baar: bugs ka shikaar!" tease.

## Lesson 7 · Bug Hunter: correct, but too crammed

- **MISSING:** "Har coder bugs banata hai, pros bhi!" The script has this, but it isn't in the video. It's important for confidence, and the lesson has a True/False question on exactly this.
- **WEAK:** the 4 bug types come at about 4 s each, and typos read out loud ("buton", "orang", "onclik") are hard to catch by ear. Most of it is carried by what's on screen.
- **WEAK:** "Card 600 pixel ka? Phone se bahar!" never says what a pixel is. Simpler: "Card phone se bada hai? Number chhota karo, fit!"
- **Too long:** 59.4 s, with both a 3D hook and a 3D ending. Cutting the ending's 3rd line ("Timer chalu karo!") would make room for the missing "pros bhi" line.
- **MISSING:** the "Agli baar…" tease.

## Lesson 8 · Ship It!: good story, two gaps

- **WEAK:** "Vercel app ko build karta hai" doesn't say what "build" means. Simpler: "Vercel tumhare code ko website bana deta hai, aur ek link deta hai."
- **MISSING:** the lesson's simple idea that **"link = your app's address"** ("Link matlab tumhare app ka ghar ka address").
- **MISSING / UNSAFE GAP:** **email** is missing from the never-share list, both in the video and in the script.
- **FALTU-ish:** "Aur home screen pe icon lagao" is a separate topic squeezed into the v2 line. It can go if time is short.
- ✅ GitHub = almaari, the phone-off-but-link-still-works line, and the 3D privacy joke are all very good.
- **MISSING:** the "Agli baar…" tease.

## Lesson 9 · Meet the Real Tools: too many new words for 60 s

The video covers 11 ideas, one line each: chat AI vs agent, boss/approve, dangerous delete, API key, .env, .gitignore, git commit, git push, Vercel, pipeline, plus the tease.
- **WEAK / CONFUSING:** "Secret API key code mein? Kabhi nahi!" never says what an API key is. Add: "API key matlab ek secret password, jo tumhara app use karta hai."
- **WEAK:** ".env" and ".gitignore" are said too fast to mean anything. Use the picture words: ".env = taale wala dabba, .gitignore = guard jo usse upload nahi hone deta."
- **WEAK:** "Yahi pipeline!": "pipeline" is never explained ("Yahi asli raasta hai, prompt se link tak").
- **FALTU-ish:** git commit and git push were already covered in L8 (GitHub almaari). Here one short line is enough: "commit = game ka save point, push = almaari mein bhejo".
- ✅ The chat AI vs agent difference ("ek baatein karta hai, ek kaam") and the 3D delete joke ("Boss ho ya Kumbhkaran?") teach the main point well: read before you say yes.
- **CUT:** Shaurya's "Oops. NO!" isn't there, so the joke has no ending.
- **MISSING:** the "Agli baar: BOSS level!" tease.

## Lesson 10 · BOSS: Chikoo's Home: the fix step has no fix

- **Video issue:** only 540×960 (half size). It needs a full-size render.
- **WEAK (corrected after checking the frames):** "Fix: Pet button kuch nahi karta? Pett mein ek t zyada!" *is* in the video (Whisper missed the second half; the caption shows it). But the fix is never shown working: "Pets: 0" stays 0, and the video cuts straight to Ship. Tap Pet after the fix → "Pets: 1, 2, 3". The code `petBtn.onclick = pett()` should also be `petBtn.onclick = pett` → `pet`, the same style as Lessons 6 and 7.
- **MISSING:** **"Test"**. The lesson's step is "Test it and fix the bugs", but the video jumps straight to fix.
- **MISSING / UNSAFE GAP:** the safety line is only "phone aur address". Add **email and school**.
- ✅ The hook ("tu otter hai, tera ghar paani mein hai") and the "rent = ek like, ek share" ending are fun, and Plan → Build → Fix → Ship is clear.

---

## Most important fixes, in order

1. **L6:** re-explain JS, event and state in simple words with examples. Replace the maths copy joke with "JSON = data".
2. **L10:** finish the Fix line (the `pett` typo), add Test, add email and school to the safety line, and render at full size.
3. **L8 + L10 + the script:** add **email** to the never-share list.
4. **L9:** explain "API key" in one line, and use picture words for .env / .gitignore. Trim git commit/push.
5. **L4:** say that the logo comes from an image prompt the AI draws.
6. **L3:** change "mast chalna" to something exact.
7. **All videos:** add the short "Pichli baar…" opener, and the "Agli baar…" tease in 6–9.
8. **Remove repeated jokes:** maths copy (L6), pizza (L5), the second Picasso (L4).
