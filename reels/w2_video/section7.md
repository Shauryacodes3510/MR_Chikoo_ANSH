## 7. Videos: how to make a World 2 lesson video

**Reference video:** `reels/w2_video/W2 Lesson 1 - Your First AI Build v3.mp4` (72 s). Every new World 2 video should look, sound and move like it. Watch it before starting.

### 7.1 Rules (agreed with Ansh)
1. **1 concept video per lesson**, shown at the start of Level 1. About 45–75 s (Lesson 1 is 72 s because it explains HTML, CSS and JS with 2 examples each; simpler lessons should be shorter).
2. **Vertical 1080×1920, 30 fps, H.264 + AAC**, made for the phone, like all MR Chikoo lesson videos.
3. **Mr Chikoo is the teacher**, and only the **canonical Chikoo** appears: blue otter, red hoodie, black headphones with the otter logo, brown backpack. Use the full-body poses in `reels/assets/w2_poses/cut/`. **Don't** use the hat/cap/antenna/grad-cap bust poses (q_mascots) or the old `auth_mascot`.
4. **Chikoo's voice:** Gemini TTS, voice **Puck**, Hinglish in Latin script, made only with `reels/scripts/chikoo_voice.py`.
5. **The picture shows what the voice says, on the word.** Every pop, tap or stamp is timed to the moment its word is spoken (see `kw()` below).
6. **Engaging from second 1:** the first 3–4 s are a hook (fast action, flash, title slam), never a calm title card. Something moves or changes every 1–2 s. Use camera punch-ins, flashes, stamps, confetti, sparkles and finger taps.
7. **Positive tone.** Never put down ChatGPT or other tools. ChatGPT gives smart answers; builder AI tools write code when you tell them.
8. **Never reveal the pre-built templates or "chips"** to kids. The kid must feel "maine banaya". Say "apna khud ka page banao", never "chips se".
9. **Title label = `UNIT <n>  ·  LESSON <n>`** (e.g. "UNIT 1 · LESSON 1"), never "World 2 · Lesson 1".
10. **Labels never hide behind the phone.** Put the big HTML/CSS/JS words and "PART x OF 3" above the phone (phone top ≥ y 430).
11. **Screen layout** (y in px): progress bar 60 · title or chip pill 120–200 · section tracker 185 · stage (phone, editor, cards) 260–1230 · **captions at 1310** · Chikoo presenter at the bottom (full body about 600 px tall, left or right, top around 1320).

### 7.2 Files
```
reels/
  w2_video/
    w2l1.py              <- shared engine: background, phone mockup, code editor, chat app, page_chikoo, page_space,
                            pills, stamps, sparkles, confetti, finger + ripple, captions, presenter, timing, audio mix
    w2l1c.py             <- Lesson 1 v3 scenes (use as the template for new lessons)
    w2_l1c.json          <- Lesson 1 voice script
    W2 Lesson 1 - Your First AI Build v3.mp4
  src/voice/w2_l1c.json  <- same script (chikoo_voice.py reads it from here)
  audio/w2_l1c/NN.wav    <- Chikoo's voice lines
  src/w2-poses-art.json  <- Gemini jobs for the 11 Chikoo poses
  assets/w2_poses/raw|cut/  <- generated poses (raw jpg on green) and cut-outs (transparent png)
  sfx/*.wav              <- pop, whoosh, swoosh_low, ding, sparkle, correct, boing, tick, riser, pad (bed)
```
The engine expects a working folder with `p/` (pose and image PNGs, e.g. `p/p_wave.png`; `p/auth.png` = the Chikoo shown inside the web page, a copy of `p_wave`), `audio/<id>/NN.wav`, and `<id>.json`. SFX are read from `reels/sfx/`. Needs Python 3, `pip install cairocffi`, ffmpeg, and the fonts Poppins, Inter and DejaVu Sans Mono.

### 7.3 Pipeline for one video
```
script -> voice -> (new poses if needed) -> scenes -> stills check -> render -> check -> save
```
1. **Script:** write `reels/src/voice/w2_l<N>.json`. It has one line per scene, 8–14 lines, each 3–7 s when spoken:
   `[{"how": "fast, excited hook", "say": "Socho, sirf ek line likho..."}, ...]`
   Structure: **hook** → what the idea is (a positive real-world example) → **the concept explained with 2–3 concrete visual examples** → "Ab tumhari baari!" (what they'll do in this lesson, without mentioning chips) → short outro.
2. **Voice** (allowed without asking; see CLAUDE.md). Write to a scratch copy first, because deleting files in the connected folder is blocked and the script deletes its temp files:
   ```
   T=$HOME/vtmp/reels; mkdir -p $T/scripts $T/src/voice
   cp reels/scripts/chikoo_voice.py $T/scripts/; cp reels/src/voice/w2_l<N>.json $T/src/voice/
   export GEMINI_API_KEY="$(grep -m1 '^GEMINI_API_KEY=' MR_Chikoo/.env | cut -d= -f2- | tr -d '"\r')"   # never print it
   cd $T && python3 scripts/chikoo_voice.py gen w2_l<N>          # --only 3 --force to redo one line
   cp $T/audio/w2_l<N>/*.wav MR_Chikoo/reels/audio/w2_l<N>/
   ```
   It prints each line's length and speech spans. To change only some lines, copy the unchanged wavs into the new id's folder first; it skips existing files.
3. **Poses** (allowed without asking; Chikoo poses only). Reuse the 11 in `assets/w2_poses/cut/` (wave, explain, wow, pointup, think, thumbs, paint, press, laugh, invite, jump). For a new pose, add a job to `src/w2-poses-art.json`. Keep the CHARACTER text, FRAMING (full body) and chroma-green BG text exactly as they are; only the `POSE:` sentence changes. Refs: `assets/scenes/_ref_frame2.png`, `assets/scenes/_ref_auth_mascot.png`, `assets/ui_chikoo/cut/rewards_chest.png`. Then:
   ```
   node scripts/gen-art.mjs src/w2-poses-art.json --only p_newpose
   cd assets/w2_poses && python3 ../q_mascots/key.py raw/p_newpose.jpg     # -> cut/p_newpose.png
   ```
   Look at every pose. Redo it if Chikoo is off-model (missing headphones or backpack, different face) or if any green is left on him.
4. **Scenes:** copy `w2l1c.py` → `w2l<N>.py`. Point `m.LINES` / `m.AUD` / `m.OUTNAME` at the new id and write one scene function per voice line: `def s_x(c, t, D)` (t = seconds into the scene, D = scene length). Then fill `m.SCENES`, one row per line:
   `(scene_fn, 'p_pose' or None, 'L' or 'R', [('sfx', at_seconds, volume), ...], bg_hue_0_to_1)`
   (negative `at` = seconds before the scene ends). `None` pose = no presenter (draw Chikoo inside the scene, as in the hook).
   - **Time things to words:** `kw('word')` returns the time (in the scene) when that word is spoken, worked out from the voice file. Example: `pill(c, 'CSS', ..., k=back(prog(t, kw('CSS')-.1, kw('CSS')+.3)))`.
   - **Building blocks** (in `w2l1.py` / `w2l1c.py`): `phone(c, cx, cy, w, h, content, k)` with `fit(fn)` for page content · `page_chikoo(...)` (built / colour / js / wave states) · `page_space` · `gpt_app` (ChatGPT-style chat) · `editor(c, x, y, w, lines)` (use `tag|text|tag` for colours) · `pill` · `stamp` · `part_card` · `icon('bone'|'shirt'|'bolt')` · `tracker(c, active, k)` (HTML·CSS·JS) · `house` (line-draw) · `finger` + `ripple` · `sparkles` · `confetti` · `flash` · `punch` (camera punch-in).
   - **Easing:** `back()` for pops, `eout()` for slides, `ease()` for camera moves, `prog(t, a, b)` for 0→1 between two times.
   - Captions come from the voice script automatically (yellow = words in `KEY`). Add the lesson's key words to `m.KEY`.
5. **Check stills before rendering:** `python3 w2l<N>.py still <scene#> <seconds>` saves one frame. Check the busiest moment of every scene: text cut off, labels behind the phone, captions over Chikoo, empty stage at the start of a scene.
6. **Render:** `python3 w2l<N>.py render` → `out/w2_l<N>.mp4` (about 1 minute; it mixes the voice, SFX and the pad bed automatically). Then pull 6–8 frames with ffmpeg (`-ss <t> -frames:v 1`) and look at them.
7. **Save** to `reels/w2_video/W2 Lesson <N> - <Title>.mp4` with the scene script next to it. Don't overwrite a finished video unless asked.
8. **Report** to Ansh: the length and path, and ask him to listen to the voice (Claude can't hear audio).

### 7.4 What worked in Lesson 1 (copy these patterns)
- **Hook:** a prompt types into a phone → white flash + punch-in → pages flip inside the phone, with mini page cards flying out → the title zooms in, with the "UNIT · LESSON" pill → Chikoo jumps in.
- **"AI talks" vs "AI builds":** a ChatGPT-style dark chat with a smart answer and a green "SMART JAWAB!" stamp → a blueprint grid, a spinning builder core, and a speech bubble ("Mujhe game bana do!") → a phone outline draws itself and fills → "BANA DIYA!" stamp.
- **Code becomes the page:** the prompt flies into the editor, the code types out, then each tag flies into the phone and becomes that part of the page.
- **Explaining a concept:** a "PART x OF 3" pill → the big word zooms in → analogy 1 (house frame = HTML skeleton; paint roller + shirt = CSS; bolt + finger tap = JS) → example 2 shown on screen (tags attach to blocks; `color: blue` turns the heading blue; two phones: Chikoo says hello, score +1).
- **Your turn:** 3 cards slide in with ticks (what they'll do in the lesson), Chikoo with open arms.
- **Ending:** the finished page in the phone, confetti, "LET'S BUILD!", +100 XP, Chikoo jumping.

### 7.5 Lesson 2 (Hack the Code): to do next
An older 16:9 silent version exists (`docs/world2-video/Lesson 2 - Hack the Code.mp4`). Remake it with this pipeline. Ideas: 3 lines of code next to the page; zoom onto the eye-colour line; dashed arrow to Chikoo's eyes; white → red, live; "whiet" typo turns the line red and the eyes vanish, then the fix turns it green; dark-mode challenge in 2 lines.
