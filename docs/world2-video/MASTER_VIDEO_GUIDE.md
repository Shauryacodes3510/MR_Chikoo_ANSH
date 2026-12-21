# MR Chikoo Lesson Videos: Master Guide

**Who this is for:** a person (and their Claude) who will make the lesson videos (10 lessons + 1 unit revision video) for **World 4 · Unit 1** of the MR Chikoo app.
Give this whole file to Claude at the start of the chat, together with `W4U1_LESSON_SCRIPTS.md` (the scripts for all 10 lessons).

> **Claude, read this first.** Everything you need is in this file and in the project zip. Follow the style, the voices and the
> pipeline below exactly. Lesson 1 is already finished: watch it, study its code, and make the other 9 lessons look, sound and move
> like it. Before you send any video, pull frames from it and look at them (see section 9). Ask the person before you call any paid
> API other than the voice script described in section 5.

---

## 1. What MR Chikoo is

- **MR Chikoo** is a learning app that teaches kids (about 8–14, India) AI and coding through short lessons, mini games and videos.
- The mascot and teacher is **Mr Chikoo**: a blue otter in a **red hoodie**, **black headphones** with an otter logo, and a **brown backpack**. He is funny, warm, a little dramatic, and speaks **Hinglish** (Hindi + English, written in Latin script).
- **World 4 · Unit 1 "Build with AI"** has 10 lessons: kids learn that a builder AI writes code, what HTML/CSS/JS do, how to prompt, design, fix bugs, ship a real link, and use real AI tools.
- **Naming:** kids see this as **World 4**. Inside the code and in admin it is called **World 2** (`src/features/world2/`, ids like `u1l3`). Same thing. On screen, the label is always `UNIT 1 · LESSON n`.

## 2. The video style (the most important part)

Every lesson gets **one video**, vertical **1080×1920, 30 fps**, **under 60 seconds** (the Lesson 1 reference is 76 s; aim shorter).
A video mixes two formats:

| | **2D motion graphics (PRIMARY, ~80% of the video)** | **3D skit (SECONDARY, ~20%)** |
|---|---|---|
| What | Flat colour sections, white UI cards, phones, code editors, stamps, word-by-word captions, 2D Chikoo poses in a corner | A small low-poly 3D room with a whiteboard. **Shaurya** (a 10-year-old boy) and **Mr Chikoo** (3D otter) talk to each other |
| Used for | **Explaining the concept**, simply, with one clear example on screen for every sentence | **Hook**, **humour break** in the middle, or **CTA** at the end |
| Voice | Chikoo only (voice-over) | Shaurya + Chikoo dialogue |
| Code | `reels/src/eli5/MG.tsx` | `reels/src/eli5/Eli5Hook.tsx`, `Characters.tsx`, `Set.tsx`, `board.ts` |

### 2.1 Where the 3D goes: NOT always at the start
The 3D skit is a spice, not the main dish. Mix it up across lessons so the videos don't feel copy-pasted:
- **3D hook** (0–12 s): Shaurya asks something naive or does something silly, Chikoo starts with a hard word, Shaurya cuts him off, Chikoo says "toh sun!", fast zoom into Chikoo's eye, iris wipe into the MG.
- **3D humour break** (5–8 s, in the middle): the MG cuts to the 3D room for one joke that *uses* the concept just taught (e.g. Shaurya makes a typo and Chikoo's face breaks). Then cut back to the MG.
- **3D CTA** (5–8 s, at the end): Shaurya and Chikoo react, the joke pays off, and Chikoo says "ab tumhari baari!".
Each lesson uses **one or two** of these, never all three. The per-lesson plan is in the scripts file.

### 2.2 Motion-graphics rules (copy Lesson 1)
1. **No heading at the top while it animates.** No "mr.chikoo · world 2" kicker and no big title over the animation. The animation fills the screen; the caption carries the words.
2. **One colour section per voice line**, with a soft radial glow: navy `#0E1033`, green `#0F4A3C`, purple `#3B2FE0`, dark grey `#26262B`, pink `#B8326E`, yellow `#F2B705`, violet `#5A2BC9`, cream `#F1E8DA`, red `#C2412D`. Change section on every new line.
3. **Captions appear word by word, in time with the voice.** Font: Inter ExtraBold 72 px, white (or ink on light backgrounds). **Key words** (HTML, CSS, JS, kya hai, kamaal…) are in **Instrument Serif italic** in the accent colour (gold `#F4C152` on dark). Max ~6 words per caption page. Caption sits in the lower third (y ≈ 1000–1360), never covering the main visual.
4. **The picture shows what the voice says, on the word.** Every pop, tag, stamp, tap and typed line is timed to the exact word (`tw(line, 'word')` in `MG.tsx`).
5. **Something moves every 1–2 seconds:** springs, cards sliding in, code typing, finger taps, ✨ sparkles, rubber STAMPS ("PLAIN!", "YAAD RAKHO!", "JS KA KAMAAL!").
6. **2D Chikoo is in a bottom corner** of every section (poses in `reels/public/w2web/`: wave, explain, pointup, think, wow), bobbing gently.
7. **Explain like the viewer is 10.** One idea per sentence. Use everyday Indian examples (shopping app, Instagram like, cricket score, chai cafe, mummy, school bag). Show it, don't just say it.
8. **Positive tone.** Never put down ChatGPT or any tool. Never mention the app's "chips" or templates: kids must feel "maine khud banaya".
9. **Lessons connect.** The VERY FIRST line of every video is Chikoo saying "Pichli baar humne X seekha. Is lesson mein seekhenge Y!" (then the hook). The last line teases the next lesson ("Agli baar…"). The same 10-circle Unit 1 map strip appears in every video. After Lesson 10 there is an 11th video: the **Unit 1 Revision**. All lines are in the scripts file.
10. Soft music bed (`public/eli5/music_w2.wav`) at volume 0.1 under the whole MG.

### 2.3 3D rules (copy Lesson 1)
- **Characters:** Shaurya: dark brown skin, short black swept-up hair, **blue denim varsity jacket with white trim**, white tee, holds a phone. Mr Chikoo: the canonical look above, standing on a stack of books on the desk.
- **Set:** a cosy room with a window (blue city outside), a desk, a chair, books, and a **whiteboard** behind them. The whiteboard is drawn in code: its heading is `Lesson n`, and the jargon Chikoo says is **written on the board, then struck out** when Shaurya complains.
- **Camera:** a slow push on the wide shot, then close-ups on whoever is talking; at the end, an eased zoom into Chikoo's eye and a circular iris opening into the MG.
- **Captions** at the bottom (top ≈ 1480 px) so they never cover the whiteboard heading.
- Characters are built from primitives in `Characters.tsx`; mouths move from the voice loudness. No art generation is needed for 3D.

## 3. The voices

| Character | How it's made | How it should sound |
|---|---|---|
| **Mr Chikoo** | Gemini TTS, model `gemini-3.1-flash-tts-preview`, voice **Puck**, via `reels/scripts/chikoo_voice.py` | Warm, playful, energetic **Indian** accent, a fun older-brother teacher. Must NOT drift into an American accent |
| **Shaurya** | The same Puck recording, then pitched up locally: ffmpeg `rubberband=pitch=1.42:tempo=1.12` (done by `eli5_mix_hook.py`) | A funny, slightly cartoonish **10-year-old kid**. Never deep or mature |

**Keep Chikoo's accent steady:** start every Chikoo line's `how` with exactly this sentence:
`in the same warm, playful Indian accent all the way through, never switching to an American accent, `
then add the emotion (e.g. "…excited, like revealing a secret"). Make all lines of one video in the same run with the same model.
Lines are written in Hinglish in Latin script, short (3–8 s spoken), with "!" and "…" for energy.

Voice script format (`reels/src/voice/<id>.json`), one object per line:
```json
[{"how": "like a confused 10-year-old boy holding up his phone", "say": "Chikoo, yeh Instagram kaise banta hai?"},
 {"how": "in the same warm, playful Indian accent all the way through, never switching to an American accent, fast and smug", "say": "Dekh, HTML ek markup language hai..."}]
```
For Shaurya's lines, write the `how` as the kid (e.g. "like an annoyed 10-year-old boy, cutting him off"). The pitch-up happens later.

## 4. Install on the laptop (Windows)

1. **Node.js 20+** (we use 24): https://nodejs.org
2. **Python 3.11+** and `pip install numpy` (optional, for caption checks: `pip install faster-whisper`)
3. **ffmpeg with rubberband**: on Windows use the gyan.dev **full** build (https://www.gyan.dev/ffmpeg/builds/), unzip, add its `bin` to PATH. Check: `ffmpeg -filters | findstr rubberband`
4. **Git** (https://git-scm.com) and **Claude Code** (desktop app, Code tab)
5. Unzip the project (e.g. `C:\Users\<you>\MR_Chikoo`), then:
   ```powershell
   cd MR_Chikoo\reels
   npm install
   npx remotion studio
   ```
   Studio opens in the browser; pick the `eli5-hook` composition to see Lesson 1.
6. Create `MR_Chikoo\.env` with one line: `GEMINI_API_KEY=...` (the key is given privately, never pasted into chat, never committed, never printed).

## 5. The API key: ONLY for voice, and spend as little as possible

**The Gemini key in `.env` is ONLY for making voice lines with `reels/scripts/chikoo_voice.py`.** Nothing else:
no image generation, no video generation, no chat/text calls, no other scripts that read `GEMINI_API_KEY`
(`gen-art.mjs`, `gen-jobs.mjs`, `story-art.mjs` are off-limits). All art already exists: 2D Chikoo poses in `public/w2web/`,
and the 3D characters and set are code. If something new seems needed, reuse or edit existing assets locally, or ask the project owner.
Never print, paste or commit the key.

**Cost-saving rules for voice (follow every time):**
1. **Finish and re-read the script before recording.** Fix every word in the JSON first; each re-record costs money.
2. **One lesson = one recording run.** Record all lines of a video together (`gen w2l<N>_mg`, then the skit ids), not line by line over many runs.
3. **Never use `--force` on a whole file.** Already-recorded lines are cached and free. To redo one bad line: `--only 3 --force`.
4. **Keep lines short** (3–8 s spoken). Shorter text = cheaper and the voice stays steadier.
5. **Do speed, pitch and timing changes locally with ffmpeg** (atempo, rubberband, trims). Never re-record just to make a line faster or slower, and never record Shaurya separately: his kid voice is made from the same Puck take.
6. **Re-record only for a wrong word or a broken accent**, and at most 2 tries per line. If it's still off, rewrite the line a little instead of retrying again and again.
7. **Model stays `gemini-3.1-flash-tts-preview`** (the cheaper "lite" TTS sounded foreign and was rejected). Don't switch models to save money.
8. On `HTTP 429` / "quota exceeded": **stop**, don't loop retries. Tell the project owner.
9. Rough budget: one lesson ≈ 12–16 lines ≈ one run. All 9 remaining lessons should need about 9 runs plus a few single-line fixes.

The repo's `CLAUDE.md` has the same rules; follow it.

## 6. Folder map (inside `MR_Chikoo/reels`)

```
src/Root.tsx                    every composition (id, size, length). Lesson 1 = "eli5-hook"
src/eli5/Eli5Hook.tsx           3D skit: shots, whiteboard paint, captions, eye zoom, iris, then <MG/>
src/eli5/Characters.tsx         Chikoo3D and Shaurya3D (props: talk, look, tilt, pointer, phone, plead, shake...)
src/eli5/Set.tsx                Room, Desk, Books, Chair, Whiteboard
src/eli5/board.ts               whiteboard helpers: title(), write(), strike(), stroke()
src/eli5/MG.tsx                 the 2D motion graphics: sections, captions, cards, ShopPage, stamps, typed code
src/eli5/eli5_hook_timing.json  3D skit timing (made by eli5_mix_hook.py)
src/eli5/w2l1_mg_timing.json    MG word timing (made by eli5_mix_mg.py)
src/voice/eli5_hook.json        Lesson 1 skit lines      src/voice/w2l1_mg.json   Lesson 1 MG lines
audio/<id>/NN.wav               raw voice lines from chikoo_voice.py
public/eli5/                    mixed voice tracks + music_w2.wav (what Remotion plays)
public/w2web/                   2D Chikoo poses: explain, pointup, think, wave, wow (.png)
scripts/chikoo_voice.py         record voice lines (Gemini TTS, Puck)
scripts/eli5_mix_hook.py        mix skit lines, kid voice for Shaurya, timing JSON
scripts/eli5_mix_mg.py          mix MG lines + per-word timing JSON
out/                            renders
src/features/world2/lessons/u1l1..u1l10.json  (in the app, one folder up) what each lesson teaches
```

## 7. Pipeline for one lesson (do it in this order)

1. **Script:** take the lesson's script from `W4U1_LESSON_SCRIPTS.md`. Write two voice files:
   `src/voice/w2l<N>_mg.json` (Chikoo MG lines) and `src/voice/w2l<N>_skit.json` (3D lines, in order; note who says each line).
   If the lesson has 3D in two places (e.g. hook + CTA), make one skit file per place: `w2l<N>_hook.json`, `w2l<N>_cta.json`.
2. **Record:** `python scripts/chikoo_voice.py gen w2l<N>_mg` (and the skit ids). Redo one line: `--only 3 --force`.
3. **Mix:**
   ```
   python scripts/eli5_mix_mg.py   w2l<N>_mg   public/eli5/w2l<N>_mg.wav   src/eli5/w2l<N>_mg_timing.json
   python scripts/eli5_mix_hook.py w2l<N>_hook shaurya,chikoo,shaurya,chikoo public/eli5/w2l<N>_hook.wav src/eli5/w2l<N>_hook_timing.json
   ```
   Copy `reels/sfx/pop.wav` and `whoosh.wav` into `audio/<skit id>/sfx_pop.wav` / `sfx_whoosh.wav` for the skit sounds.
4. **Build the MG:** copy `MG.tsx` to `MG_L<N>.tsx`, keep all shared pieces (Caption, Chikoo, Card, Bg, Stamp, Typed, Finger, ShopPage, Phone), point it at the new timing JSON and wav, and write one scene component per voice line (`SCENES` array). Time every visual to its word with `tw(line, 'word')`.
5. **Build the 3D part:** copy `Eli5Hook.tsx` to `L<N>Skit.tsx`. Change the whiteboard paint (`Lesson n`, the jargon word, the strike), the caption lines, the shots, and character actions (`phone`, `plead`, `shake`, `smile`, `browUp`, `pointer`).
   - Hook: skit → eye zoom → iris → `<MG/>` (exactly like Lesson 1).
   - Humour break or CTA: render the skit as its own `<Sequence>` placed between/after MG sections, with a quick whip or flash transition (no eye zoom needed for the middle).
6. **Register** the composition in `src/Root.tsx` (`id: "w2l<N>"`, 1080×1920, 30 fps, total frames).
7. **Render:** `npx remotion render src/index.ts w2l<N> "out/eli5/W4U1 L<N>.mp4" --gl=angle` (add `--scale=0.5` for a fast draft). Long renders: run in the background.
8. **Check frames (section 9), fix, re-render, then send.**

## 8. Lesson 1: the finished reference (study it)

- **Video:** `reels/out/eli5/W2L1 - ELI5 full.mp4` (75.7 s = 10.7 s 3D hook + 65 s MG).
- **3D hook:** Shaurya shows his phone, confused: "Chikoo, yeh Instagram kaise banta hai?" (board: `Instagram = ???`) → Chikoo, smug: "Dekh, HTML ek markup language hai…" (board: `markup language`) → Shaurya: "Bhai, main bas das saal ka hoon!" (`markup` struck out) → Chikoo: "Arre yaar, toh sun!" → zoom into Chikoo's eye → iris → MG.
- **MG (10 lines, 10 colour sections):** 3 layers (HTML/CSS/JS cards fan out) → ShoeShop page → HTML tags pop on name/photo/price/button → page flips to ugly plain HTML + "PLAIN!" stamp → CSS lines type and the page turns pretty → JS: finger taps Add to Cart, cart 0→1, "Added to cart!" → Instagram heart + YouTube like + "JS KA KAMAAL!" → "YAAD RAKHO!" recap cards → Builder AI types a prompt, code appears, page builds → "TUMHARI BAARI!" with an empty page to fill.
- Code: `src/eli5/Eli5Hook.tsx` + `src/eli5/MG.tsx`.

## 9. Quality check before sending ANY video

Pull frames and look at them; never send a video you haven't looked at.
```
ffmpeg -ss 12 -i "out/eli5/W4U1 L2.mp4" -frames:v 1 -vf scale=270:-1 f12.png     (repeat for ~15 times across the video)
ffmpeg -i f1.png -i f2.png ... -filter_complex hstack=15 sheet.png                (one contact sheet, then open it)
```
Tick every box:
- [ ] Characters fully in frame in 3D shots (no cut heads or hands); whiteboard heading readable
- [ ] No heading/kicker at the top during the MG
- [ ] Every visual appears on its word; no empty-looking second
- [ ] Captions readable, never covering the main visual; key words in serif accent colour
- [ ] Shaurya sounds like a kid; Chikoo's accent stays Indian on every line (listen to the whole thing)
- [ ] Under 60 s, ends with a clear "ab tumhari baari" (what the kid does next in the lesson)
- [ ] No real brand logos copied (use generic: VidTube, ShoeShop, a gradient "photo app"), no real people's names, no personal data on screen

## 10. Tone and humour

- Humour comes from **Shaurya** being a real 10-year-old (impatient, dramatic, honest) and **Chikoo** being a slightly over-dramatic teacher who loves desi comparisons ("Computer teri mummy nahi hai jo samajh jaye tu kya bolna chahta tha").
- Jokes must **teach**: the punchline is the concept (a typo breaks the page, a vague prompt gets a weird result, a secret key in code gets stolen).
- Kid-safe always: no insults about looks, no scary stuff, no real celebrities or brands as characters.
- Every video ends upbeat and tells the kid what they'll do next in the lesson.
