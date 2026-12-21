# Chikoo Lesson Video Playbook

This is the rulebook for making Mr.Chikoo lesson videos. It covers the art, Chikoo's voice, the graphics, the render, the checks, and the full scripts for every video Lesson 1 still needs.

The reference videos are **`lessons/lesson1/Lesson 1 Story 1.mp4`** and **`Lesson 1 Story 2.mp4`**. Every new video must look, sound and move like those two. Watch both before you start. Their specs (`scripts/videos/l1_story1.py`, `l1_story2.py`) are the best examples of how clips, captions and animations are written.

All paths below are relative to the reels folder: `C:\Users\anshv\MR_Chikoo\reels`. Run every command from that folder.

---

## 0. Golden rules (never break these)

1. **Same Chikoo in every frame.** Blue otter, red hoodie, black headphones with the otter logo, brown backpack. Every new image is made with the Chikoo reference images and the exact `character` text (section 4). Never draw him from memory and never use another style. The flat cartoon poses in `assets/teach/` and `assets/mascot/` are a different style, so never use them in lesson videos.
2. **Same voice in every line.** Gemini TTS, voice **Puck**, Hinglish, made only with `scripts/chikoo_voice.py`. No other voice, no other TTS, no human recording.
3. **Short and fast.** Story videos run 15–25 s, concept videos 20–30 s. A new image or graphic every 1.2–3.5 s. Never more than 0.6 s of silence (no voice) in the middle of a video.
4. **The picture shows what the voice says, at the moment it says it.** When Chikoo says "sun sakta hoon", we see him listening. Chips and graphics pop on the word.
5. **No buttons, no CTA cards, no "Continue" or "Tap here" in the video.** The app shows its own Continue button after the video. The last clip just fades out (`fadeout=True`).
6. **Do not invent new looks.** Use only the caption style, chip style, colours, graphics kit, SFX kit and camera moves in this document.
7. **Hinglish in Latin script** for voice and captions ("Main kho gaya hoon"). No Devanagari on screen, because the font can't draw it.
8. **Never print or copy the Gemini key.** The scripts read it from `MR_Chikoo/.env` themselves.
9. **Never overwrite finished videos in `lessons/` without being asked**, and never delete files from `assets/` or `audio/`.

---

## 1. Folder map

```
reels/
  LESSON_VIDEO_PLAYBOOK.md      <- this file
  assets/
    scenes/_ref_frame2.png      <- Chikoo reference images (always passed to the image model)
    scenes/_ref_auth_mascot.png
    scenes/lost_closeup.jpg
    scenes/*.jpg                <- older scenes, same style (storm_bus, clue_rock, glowing_box, ai_recognise/predict/recommend/decide)
    story/bg_road.jpg ...       <- empty backgrounds, same style
    story2/s01_window.jpg ...   <- Lesson 1 Story 1 + 2 art (re-use freely)
    lesson1/                    <- NEW art for the rest of Lesson 1 (made from src/lesson1-art.json)
    lesson1fx/                  <- graphics used in Story 2 (ai.png, ring.png, arrow.png, qmark.png, nodata.png, phone ...)
    fx/                         <- graphics kit + any new graphics (cards etc.) for later videos
    fonts/Poppins-Bold.ttf      <- the only font
  audio/<video_id>/00.wav ...   <- Chikoo's voice lines, one file per line (made by chikoo_voice.py)
  sfx/*.wav                     <- sound-effect kit (section 6)
  src/<lesson>-art.json         <- image jobs (prompts) for gen-art.mjs
  src/voice/<video_id>.json     <- Chikoo's lines + how to say them
  scripts/
    gen-art.mjs                 <- makes images with Gemini image models  (node)
    chikoo_voice.py             <- makes Chikoo's voice lines             (python)
    chikoo_graphics.py          <- makes cards / AI brain / phone / arrows (python + pillow)
    chikoo_reel.py              <- the render engine (do not edit without a reason)
    make_video.py               <- renders one video from its spec
    videos/<video_id>.py        <- one spec per video (clips, timings, captions, graphics)
    videos/_template.py         <- start every new spec from this
  build/_check/<video_id>.png   <- contact sheet for QA (one still per clip)
  build/_tmp/<video_id>/        <- cache, safe to delete
  lessons/lesson1/              <- FINISHED videos, e.g. "Lesson 1 Story 1.mp4"
```

**Video IDs:** `l<lesson>_story<n>` or `l<lesson>_concept<n>`, e.g. `l1_story3`, `l2_concept1`.
**Final file names:** `lessons/lesson<N>/Lesson <N> Story <n>.mp4`, `Lesson <N> Concept <n>.mp4`.

---

## 2. One-time setup check

Run these and fix anything that fails before you start:

```
python --version            (3.9+)
ffmpeg -version             (must be on PATH; ffprobe too)
node --version              (node_modules already installed in reels/)
pip install pillow          (only needed for chikoo_graphics.py)
```

- The Gemini key is `GEMINI_API_KEY` in `C:\Users\anshv\MR_Chikoo\.env`. `gen-art.mjs` and `chikoo_voice.py` read it automatically.
- The first time, make the shared graphics kit: `python scripts/chikoo_graphics.py basics assets/fx`

---

## 3. The pipeline for one video (do it in this order)

```
script  ->  art jobs  ->  images  ->  voice lines  ->  graphics  ->  spec  ->  render + sheet  ->  QA  ->  done
```

1. **Script.** For Lesson 1 the scripts are in section 10. For a new lesson, write one by following section 11 and show it to the user before you spend credits on images and voice.
2. **Art jobs.** Add one job per new image to `src/lesson<N>-art.json` (format in section 4). Re-use existing images wherever they fit: `assets/story2`, `assets/scenes`, `assets/story`, and the new `assets/lesson1`.
3. **Make images:** `node scripts/gen-art.mjs src/lesson1-art.json`
   - It skips images that already exist. To redo one, delete that file and run with `--only <name>`.
   - It stops after about 2 minutes, so just run it again until it prints `LEFT 0`.
   - **Look at every image.** Redo it if Chikoo looks different (colour, hoodie, headphones, face), if there is any text or letters in the image, if there are extra limbs or a deformed face, or if the scene doesn't match the line. Don't make more than 3 attempts per image. If it's still wrong, tell the user.
4. **Voice:** write `src/voice/<video_id>.json`, then run `python scripts/chikoo_voice.py gen <video_id>`
   - It prints each line's length and its **speech spans**, e.g. `0.3-1.1  1.5-2.6`. Use those to split captions and to cut one line across two images.
   - If a line shows `TOO LONG`, or when you listen it reads the direction ("Say this…") aloud, redo it with `--only <n> --force`.
   - **Listen to every line.** It must be Hinglish, clear, with the right emotion. Redo bad ones the same way.
5. **Graphics** (only if the script uses cards, a phone or the AI brain): `python scripts/chikoo_graphics.py ...` (section 7). Save new ones as `assets/fx/<video_id>_<name>.png`.
6. **Spec:** copy `scripts/videos/_template.py` to `scripts/videos/<video_id>.py` and fill in the clips (section 5).
7. **Render:** `python scripts/make_video.py <video_id> --sheet`
   - Output goes to the `OUT` path in the spec. The contact sheet goes to `build/_check/<video_id>.png`.
   - Unchanged clips are cached, so re-renders after a small fix take seconds.
8. **QA** with the checklist in section 9: open the contact sheet, then watch the full MP4 with sound. Fix the spec and re-render until every box is ticked.
9. **Report** to the user: the file path, the length, and anything you couldn't fix.

---

## 4. Art: how images are made

- **Model:** `gen-art.mjs` now uses only the cheapest image model, `gemini-3.1-flash-lite-image` (changed 17 Dec 2026 to save cost; the old models were `gemini-3.1-flash-image` and `gemini-3-pro-image`). A job can still set `"model"` to use a different one.
- **Format:** vertical **9:16** for scenes. Use square **1:1** only for small objects that go inside cards. No text or letters in any image.
- **Job format** (`src/lesson<N>-art.json`):

```json
{
  "outDir": "assets/lesson1",
  "jobs": {
    "l1s3_lookback": {
      "ar": "9:16",
      "refs": ["assets/scenes/_ref_frame2.png", "assets/scenes/_ref_auth_mascot.png", "assets/scenes/lost_closeup.jpg"],
      "prompt": "<CHARACTER TEXT>\n\nScene: <one or two sentences: pose, expression, place, light>\n\n<STYLE TEXT>"
    }
  }
}
```

- **Refs:** when Chikoo is in the image, always use the three Chikoo refs above. For scenes or objects without Chikoo, use one style ref: `assets/scenes/storm_bus.jpg` (dark, rainy jungle), `assets/scenes/clue_rock.jpg` (mysterious jungle) or `assets/scenes/ai_predict.jpg` (bright, sunny). Without Chikoo, the prompt is just `Scene: ...` plus the style text.
- **CHARACTER TEXT** (copy exactly, never edit):

> The character is CHIKOO, exactly as in the reference images: a cute cartoon blue otter with bright royal-blue fur, a cream muzzle and cream belly, big glossy dark eyes with white highlights, a small black nose, white whiskers, a fluffy tuft of hair on top, round ears and a thick blue otter tail. He wears a red hoodie with dark drawstrings, black over-ear headphones whose ear cups show a small blue otter logo, and a brown school backpack. Keep his face, colours, outfit and proportions identical to the reference.

- **STYLE TEXT** (copy exactly; for 1:1 replace the "Vertical 9:16..." sentence with "Square 1:1 frame, painted edge to edge, subject centred."):

> Polished kids' animated-film illustration, soft painterly shading, vibrant colours, cinematic lighting and composition, depth of field. Vertical 9:16 frame, painted edge to edge. Absolutely no text, letters, numbers, logos or watermarks.

- **Writing a good scene line:** say one clear action and one clear emotion, plus the place and the light. Match the story's weather (Lesson 1 = monsoon jungle, rain or just after rain). For close-ups say "extreme close-up of ...". If Chikoo needs room for captions, say "lower third of the frame is open ground".
- **Naming:** `l<lesson>s<story#>_<what>` or `l<lesson>c<concept#>_<what>`, e.g. `l1s4_marks`, `l1c2_plant`.

---

## 5. The spec: clip fields

A video is a list of clips. **One clip = one image, one camera move, and one voice line (or part of a line).**

```python
from chikoo_reel import img, text, vo, length, YELLOW, BLUE, GREEN, RED, WHITE
VID = 'l1_story3'
OUT = 'lessons/lesson1/Lesson 1 Story 3.mp4'
BED = [('rain', 0.10)]                     # looped background: rain (stories in rain) | pad (concepts) | []
v0 = vo(VID, 0)                            # whole line 00
v1a = vo(VID, 1, 0.0, 1.4)                 # line 01 from 0.0 s to 1.4 s  (cut at a pause!)
v1b = vo(VID, 1, 1.4)                      # line 01 from 1.4 s to the end
CLIPS = [ dict(...), dict(...), ... ]
```

| field | meaning |
|---|---|
| `img` | `img('lesson1/l1s3_lookback')` = `assets/lesson1/l1s3_lookback.jpg/png` |
| `move` | `zoomIn` (default calm), `zoomOut` (reveal/sad), `pushFace` (emotion, toward the face in the top third), `look` (left-right pan = looking around), `panUp`, `panDown`, `panLeft`, `panRight`, `still` |
| `dur` | seconds. Use `length(v)` (= voice + 0.3 s), or `length(v, 0.0)` when the next clip continues the same sentence |
| `voice` | a `vo(...)` slice. Omit for a clip with no voice (keep these under 0.8 s) |
| `vdelay` | seconds before the voice starts (default 0.08). Use `0.0` when continuing a sentence from the previous clip |
| `caps` | captions: `[('text', start, end), ...]`, times inside the clip, `99` = till the end. Max ~40 characters per caption; it wraps by itself |
| `capy`, `capfs`, `capw` | caption y (default 1450), font size (74), wrap width (22). Move captions to `capy=60, capfs=62, capw=28` when graphics fill the bottom |
| `chips` | label pills: `[('TEXT', start, end, y=230, colour=YELLOW, x='(w-tw)/2')]`. Use ALL CAPS, 1–3 words |
| `texts` | titles: `text('INFORMATION', size=64, color=YELLOW, y=90, start=None, end=None, box=None)`. `box=YELLOW` gives a pill (black text) |
| `overlays` | graphics PNGs: `[('lesson1fx/ai.png', x_expr, y_expr, enable_expr)]`, all ffmpeg expressions of `t` (section 8) |
| `sfx` | `[('pop', at_seconds, volume)]` |
| `shake` | camera shake that settles (shock, impact, thunder) |
| `flash` | `[0.35, 0.6]` lightning flashes at these times |
| `glow` | soft pulsing brightness (magic, glowing objects) |
| `end` | blurs and darkens the image. Used as the background for graphics scenes (AI brain, cards, phone) |
| `echo` | echo on the voice (shouting in the jungle) |
| `fadein` | on the first clip only |
| `fadeout` | on the last clip only |

**Caption timing:** take the speech spans that `chikoo_voice.py` printed. A caption appears when its phrase starts and stays until the next one starts. Split a line into captions at its pauses, 2–6 words each. Caption text must match the spoken words exactly.

**Cutting one line across images:** cut only inside a pause (between two speech spans). Never cut mid-word.

---

## 6. Look & sound bible

- **Frame:** 1080x1920, 30 fps, H.264 + AAC. The engine handles this.
- **Font:** Poppins Bold only.
- **Captions:** white, thick black outline, bottom-centre (y 1450). One phrase at a time.
- **Chips:** coloured pill, black ALL-CAPS text, top (y 230), fade in 0.18 s. Colours:
  - `YELLOW` = key word / concept (DEKHNA, INFORMATION)
  - `RED` = danger / shock (TOOFAN!, BUS GAYAB!)
  - `GREEN` = success / answer (KAAM HO GAYA!, PEHLA AI IDEA SAMJH AAYA!)
  - `BLUE` = AI / tech
  - `WHITE` = neutral or "wrong idea" (RANDOM GUESS + red X)
- **Graphics scenes** (AI brain, cards, phone): background = a Chikoo image with `end=True` (blurred, dark) and `move='zoomIn'` or `zoomOut`, so it never looks frozen.
- **Background bed:** stories in the jungle → `rain` 0.10; concepts → `pad` 0.10.
- **SFX kit** (`sfx/`), each used for one job only:
  - `pop` = chip or card appears (0.5–0.7)
  - `whoosh` = fast transition, something flies in (0.4–0.6)
  - `swoosh_low` = slow move or footsteps (0.5)
  - `ding` = idea or key word (0.5–0.6)
  - `sparkle` = magic, AI, reveal (0.4–0.6)
  - `correct` = answer or success (0.6–0.7)
  - `boing` = wrong, funny, confused (0.5–0.7)
  - `tick` = scanning or counting (0.6)
  - `riser` = build-up before a reveal (0.3–0.4)
  - `thunder` = storm (0.8–0.9)
  - `wind` = storm air (0.4)
  - `impact` = sudden stop or shock (0.8)
  - `heartbeat` = tension or fear (0.6–0.7)
  - `chirp` = birds, calm jungle (0.4–0.5)
  - `rain` / `pad` = background bed only
  - Max 3 SFX per clip. They must never cover the voice.
- **Pacing:** a hook in the first 2 s (a question, a shock or a strong image). Change something on every line: the image, a chip popping, or a graphic step.
- **Ending:**
  - Story videos end on a feeling or a cliffhanger question ("Kya main ise kholun?").
  - Concept videos end on one-line takeaways with a green chip.
  - The last clip has `fadeout=True`. No buttons.

---

## 7. Graphics kit (`scripts/chikoo_graphics.py`)

Already made for Lesson 1 Story 2, in `assets/lesson1fx/`:
`ai.png` (glowing AI DIMAAG brain), `ai_off.png` (grey DABBA brain), `ring.png` (pulse ring), `arrow.png` (down), `qmark.png`, `scan.png`, `nodata.png`, `c_eye.png` / `c_ear.png` / `c_clue.png` / `c_done.png` (cards), `ph_lock.png` / `ph_face.png` / `ph_open.png` (phone).

Make new ones like this:

```
python scripts/chikoo_graphics.py card assets/lesson1/l1c1_mango1.jpg "AAM" yellow assets/fx/l1_concept1_m1.png
python scripts/chikoo_graphics.py card assets/story2/s04_sky.jpg "KAALE BAADAL" blue assets/fx/l1_concept3_in.png --crop 0,0,1,0.5
python scripts/chikoo_graphics.py textcard "BAARISH AAYEGI!" "RESULT" green assets/fx/l1_concept3_out.png
python scripts/chikoo_graphics.py phone assets/fx/l1_concept2_ph1.png --screen assets/lesson1/l1c2_plant_photo.png --top "Google Lens"
python scripts/chikoo_graphics.py phone assets/fx/l1_concept2_ph2.png --screen assets/lesson1/l1c2_plant_photo.png --top "Google Lens" --result "Pitcher Plant!"
```

Sizes: card 324x404, AI brain 600x600, phone 680x1140, arrow 120x150 (down) / 150x120 (`arrow_right.png`), qmark 260x320.

---

## 8. Layout and animation recipes (copy these numbers)

**Positions on the 1080x1920 frame:**
- 3 cards in a row at the top: x = `40`, `378`, `716`; y = `200`
- 1 card centred: x = `378`
- AI brain centred: x = `240`, y = `700` (the circle itself is about 780–1220)
- Arrow under the cards: x = `480`, y = `615`. Arrow under the brain: x = `480`, y = `1230`
- Result card under the brain: x = `378`, y = `1390` (then move the captions to the top: `capy=60, capfs=62, capw=28`)
- Phone centred: x = `200`, y = `330` (put captions at `capy=1640`)
- Question mark top-right: x = `760`, y = `240`

**Animations** (ffmpeg expressions; `t` = seconds into the clip):

```python
# drop in from the top and land at y=200 by 0.3 s (stagger: use max(0,t-0.15), max(0,t-0.3))
('fx/card.png', '40', "-420+620*min(1,t/0.3)", 'gte(t,0)')

# pop up into place at time T (slides 60 px)
('lesson1fx/ai.png', '240', "700+60*max(0,1-(t-0.5)/0.2)", 'gte(t,0.5)')

# fly from (40,200) into the brain centre (378,820) between 0.9 and 1.25 s, then disappear
('fx/card.png', "if(lt(t,0.9),40,40+(378-40)*min(1,(t-0.9)/0.35))",
                "if(lt(t,0.9),200,200+(820-200)*min(1,(t-0.9)/0.35))", 'lt(t,1.25)')

# pulse ring while the AI "thinks"
('lesson1fx/ring.png', '240', '700', "gte(t,1.25)*lt(mod(t,0.3),0.15)*lt(t,2.0)")

# slide a phone up from the bottom in 0.35 s
('fx/phone.png', '200', "330+1590*max(0,1-t/0.35)", 'gte(t,0)')

# scan line moving over the phone screen
('lesson1fx/scan.png', '300', "692+400*abs(sin((t-2.15)*3))", 'between(t,2.15,3.2)')

# wobble (wrong / dabba)
('lesson1fx/ai_off.png', "240+25*sin(t*22)*exp(-(t-1.7)*3)", '700', 'gte(t,1.7)')
```

Swap two images at a moment by giving them `enable` windows that touch, e.g. `lt(t,2.15)` and `gte(t,2.15)`. Add a `pop`, `sparkle` or `correct` SFX at the same moment.

**The "information → AI → result" scene** is Chikoo's signature explainer. Use it whenever a concept is about input and output:
1. Cards drop in on top, with a title `text('INFORMATION', color=YELLOW, end=...)`.
2. The brain pops in, with an arrow from the cards to the brain.
3. The cards fly into the brain. The ring pulses. The title changes to `AI ne samjha...` (BLUE).
4. An arrow down, then the result card pops in with `correct` SFX. The title changes to the result (GREEN).

See clip 9 of `scripts/videos/l1_story2.py`.

---

## 9. QA checklist (tick every box before calling a video done)

- [ ] Length is in range: story 15–25 s, concept 20–30 s (`make_video.py` prints `LENGTH`)
- [ ] Contact sheet: Chikoo looks the same in every clip, with no text or letters inside any generated image
- [ ] Every caption matches the spoken words and appears when they're spoken
- [ ] No caption or chip covers Chikoo's face or another caption. Captions are fully on screen
- [ ] No silence longer than 0.6 s mid-video, no voice cut mid-word, no line plays twice
- [ ] The voice is Puck, Hinglish, with the right emotion, and never reads a direction aloud
- [ ] SFX are audible but never louder than the voice. No clipping or distortion
- [ ] Something changes on every line. Nothing sits frozen for more than 3.5 s
- [ ] First clip has `fadein`, last clip has `fadeout`. No button or CTA anywhere
- [ ] The video says the same thing as the lesson screen's text (it may simplify, never contradict)
- [ ] Saved to `lessons/lesson<N>/Lesson <N> Story|Concept <n>.mp4`

---

## 10. Lesson 1: videos still to make

Lesson 1 = `les_806168` "The Bus Ride". The screen data is in `C:\Users\anshv\MR_Chikoo\world1-fix\unit1.json` (lessons[0].challenges).

Quizzes are not videos. Only `content_screen` items become videos.

| # in lesson | screen id | screen | video id | file | status |
|---|---|---|---|---|---|
| 1 | scr_1790636806168_aun6z | I'm Lost. Can You Help Me? | l1_story1 | Lesson 1 Story 1.mp4 | **DONE** |
| 2 | scr_1790636806169_x63tt | I Need More Than a Guess | l1_story2 | Lesson 1 Story 2.mp4 | **DONE** |
| 3 | scr_1790636806170_ipcvo | What Is AI? | l1_concept1 | Lesson 1 Concept 1.mp4 | to make |
| 6 | scr_1790636806173_o0son | AI Tool (Google Lens) | l1_concept2 | Lesson 1 Concept 2.mp4 | to make |
| 9 | scr_1790636806176_emhfp | The Bus Has Stopped | l1_story3 | Lesson 1 Story 3.mp4 | to make |
| 11 | scr_1790636806178_325x2 | Chikoo found something! | l1_story4 | Lesson 1 Story 4.mp4 | to make |
| 12 | scr_1790636806179_u15o2 | What can AI do? | l1_concept3 | Lesson 1 Concept 3.mp4 | to make |
| 15 | scr_1790636806182_3d1k3 | A Box Under the Leaves | l1_story5 | Lesson 1 Story 5.mp4 | to make |

**Already prepared for you:**
- `src/lesson1-art.json`: all 17 new images (run `node scripts/gen-art.mjs src/lesson1-art.json` until `LEFT 0`, then check every one)
- `src/voice/l1_*.json`: every line + how to say it (run `python scripts/chikoo_voice.py gen <id>` for each)

**Suggested order:** Story 3 → Story 4 → Story 5 (story art first), then Concept 1 → 2 → 3. After the **first** video, stop and show it to the user before doing the rest.

In the shot lists below, `L0`, `L1`, … are the voice lines in `src/voice/<id>.json`. "Split at pause" means cut the line at the nearest pause from the printed speech spans. Timings in brackets are inside the clip.

---

### 10.1 `l1_story3`: "Bus Gayab!" (screen 9: The Bus Has Stopped), ~18 s, BED rain

Screen text: *I step away from the road and look back. The bus is gone. I have to figure out what changed.* Quote: *"Where did everyone go?"* Bottom: *I need evidence.*

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | lesson1/l1s3_lookback | pushFace, fadein | L0 "Main sadak se thoda door gaya tha... phir peeche mud ke dekha." | split at the "..." pause | – | swoosh_low 0.1, heartbeat 0.5 (0.4) |
| 2 | scenes/storm_bus (memory flash: the bus WAS there) | zoomIn, flash [0.05], 0.7 s, no voice | – | – | – | whoosh 0.0 |
| 3 | story/bg_road (empty road) | zoomOut, shake | L1 part "Bus... gayab!" | "Bus... gayab!" | chip "BUS GAYAB!" RED at 0.3 | impact 0.3, thunder 0.4 (0.5) |
| 4 | story2/s09_alone | zoomOut | L1 rest "Sab log kahan chale gaye?!" | same | – | wind 0.0 (0.3) |
| 5 | story2/s16_think | zoomIn | L2 "Ghabrana nahi hai, Chikoo. Kuch toh badla hai." | split at the "." | – | pad 0.0 (0.3) |
| 6 | lesson1/l1s3_tracks | pushFace | L3 part "Mujhe guess nahi... saboot chahiye." | same | chip "SABOOT = EVIDENCE" YELLOW at the word "saboot" | tick 0.2, ding at "saboot" |
| 7 | story2/s17_determined | pushFace, fadeout | L3 rest "Evidence!" | "Evidence!" | chip "EVIDENCE DHOONDHO!" GREEN | sparkle 0.1 |

Why: the quiz right after asks "What should I do first if I want an AI system to help?", and the answer is **collect useful information**. Chikoo choosing evidence over guessing sets it up.

### 10.2 `l1_story4`: "Ajeeb Patthar" (screen 11: Chikoo found something!), ~18 s, BED rain

Screen text: *I find a rock with marks that look different from the others. Why does it stand out?* Quote: *"Why is this one different?"* Bottom: *I should remember this clue.*

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | lesson1/l1s4_rocks | panUp, fadein | L0 "Raaste mein bahut saare patthar the... sab ek jaise." | split at "..." | – | swoosh_low 0.1, chirp 0.5 (0.4) |
| 2 | scenes/clue_rock | pushFace, glow | L1 part "Par yeh wala... alag hai!" | same | – | sparkle at "alag" |
| 3 | lesson1/l1s4_marks | zoomIn, glow | L1 rest "Is par ajeeb se chamakte nishaan hain!" | same | chip "AJEEB NISHAAN" BLUE | riser 0.0 (0.3) |
| 4 | graphics scene: background story2/s15_clue with `end=True`, zoomIn | – | L2 "Baaki sab normal... toh sirf yeh ek alag kyun hai?" | top captions (`capy=60…`) | 3 cards drop in at the top: `l1s4_rock_plain` labelled "NORMAL" WHITE ×3 (x 40/378/716, staggered). On "sirf yeh ek" the "ALAG!" card (`l1s4_marks`, YELLOW) pops in the centre (x 378, y 760, pop-up recipe) and the title `text('ODD ONE OUT', color=YELLOW, y=90)` appears | pop ×3, sparkle + ding when ALAG appears, boing on "kyun" |
| 5 | lesson1/l1s4_notebook | pushFace, fadeout | L3 "Yeh mera pehla clue hai. Ise main yaad rakhunga!" | split at "." | chip "CLUE #1 SAVED" GREEN at 0.3 | correct 0.3, sparkle at "yaad" |

Why: noticing what is different (a pattern) is how AI recognises things. This is the story version of "recognise".

### 10.3 `l1_story5`: "Patton Ke Neeche" (screen 15: A Box Under the Leaves), ~20 s, BED rain

Screen text: *I brush away the leaves and find a small box. It is still warm. Something inside was recently active.* Quote: *"This was not here by accident."* Bottom: *Should I open it?*

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | lesson1/l1s5_leaves | pushFace, fadein | L0 "Yeh patte... kuch chhupa rahe hain." | split at "..." | – | swoosh_low 0.2, swoosh_low 1.0 (leaves rustle) |
| 2 | scenes/glowing_box | zoomIn, glow | L1 part "Ek chhota sa dabba!" | same | – | sparkle 0.1 |
| 3 | lesson1/l1s5_touch | pushFace, glow | L1 rest "Aur yeh toh... abhi bhi garam hai!" | same | chip "GARAM!" RED at "garam" | heartbeat 0.0 (0.5) |
| 4 | lesson1/l1s5_touch | zoomOut | L2 "Matlab andar kuch thodi der pehle tak chal raha tha." | split in 2 | chip "ABHI-ABHI CHALA THA" YELLOW | tick 0.3, tick 0.9 |
| 5 | lesson1/l1s5_lookaround | look | L3 "Yeh yahan galti se nahi aaya..." | same | – | wind 0.0 (0.3), heartbeat 0.3 (0.6) |
| 6 | scenes/glowing_box | pushFace, glow, fadeout | L4 "Kya main ise kholun?" | same | `lesson1fx/qmark.png` pops top-right; chip "KHOLUN?" YELLOW | riser 0.0 (0.4), boing at the end (0.4) |

The very next quiz asks what is most likely inside (answer: **a device that was switched on**). So never show what's in the box.

### 10.4 `l1_concept1`: "AI Kya Hai?" (screen 3: What Is AI?), ~28 s, BED pad

Screen text: *Artificial Intelligence, or AI, is technology that lets computers learn from information and perform tasks such as recognising, predicting, deciding, or creating.*

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | story2/s16_think | pushFace, fadein | L0 "Ek sawaal! AI hota kya hai?" | split at "!" | `lesson1fx/qmark.png` top-right pops on "kya" | boing on "kya" |
| 2 | story2/s18_reveal, `end=True`, zoomIn | – | L1 "AI matlab Artificial Intelligence. Yaani insaan ki banayi hui samajh!" | split: "AI matlab" / "Artificial Intelligence." / "Yaani insaan ki banayi hui samajh!" | `text('A = ARTIFICIAL', size=86, color=YELLOW, y=600, start=…)` and `text('I = INTELLIGENCE', size=86, color=BLUE, y=740, start=…)`, each popping on its word, then `text('INSAAN KA BANAYA DIMAAG', box=GREEN, y=920)` on "Yaani" | pop, pop, ding |
| 3 | story2/s18_reveal, `end=True`, zoomOut | – | L2 "Socho, tumne aam pehchaanna kaise seekha? Bahut saare aam dekh ke!" | top captions | cards drop in at the top: `l1c1_mango1` "AAM", `l1c1_mango2` "AAM", `l1c1_mango3` "AAM" (YELLOW), staggered on "Bahut saare aam" | pop ×3 |
| 4 | same background, `end=True` | – | L3 "Computer bhi waise hi seekhta hai, bahut saari information dekh ke!" | top captions | **information → AI → result scene** (section 8): the 3 mango cards fly into `ai.png`, ring pulses, then the result card `l1c1_mango1` "YEH AAM HAI!" (GREEN) pops at x 378, y 1390. Titles: INFORMATION → AI seekh raha hai... → YEH AAM HAI! | whoosh, sparkle, correct |
| 5a–d | `scenes/ai_recognise`, `scenes/ai_predict`, `scenes/ai_decide`, `lesson1/l1c1_create`: one quick cut per word | pushFace each, ~1 s | L4 "Phir woh kaam karta hai: pehchaanna, predict karna, decide karna, aur kuch naya create karna!", cut at each pause | one caption per cut | chips "PEHCHAANNA" / "PREDICT" / "DECIDE" / "CREATE" YELLOW | pop on each cut |
| 6 | story2/s18_reveal | pushFace, fadeout | L5 "Toh yaad rakho: AI information se seekhta hai, aur phir kaam karta hai!" | split at ":" and "," | chip "AI = SEEKHO + KAAM KARO" GREEN | sparkle 0.1, ding at end |

If the first part of L4 ("Phir woh kaam karta hai:") is long, show it on `s18_reveal` (zoomIn) before the 4 quick cuts.

### 10.5 `l1_concept2`: "Google Lens" (screen 6: AI Tool), ~22 s, BED pad

Screen text: *Google Lens is an AI tool by Google. It uses your camera to look at objects, plants and words, and helps you understand what they are.* Bottom: *Try it on something around you.*

Never draw the Google logo. The name in text is fine.

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | lesson1/l1c2_plant | pushFace, fadein | L0 "Arre! Yeh ajeeb sa paudha kya hai? Maine toh kabhi nahi dekha!" | split at "?" | qmark pops top-right | boing on "kya" |
| 2 | story2/s18_reveal | zoomIn | L1 "Iske liye ek AI tool hai: Google Lens!" | split at ":" | chip "AI TOOL: GOOGLE LENS" BLUE on "Google Lens" | sparkle on "Google Lens" |
| 3 | lesson1/l1c2_plant, `end=True`, zoomIn | – | L2 "Camera us cheez ko dekhta hai... AI use pehchaanta hai... aur batata hai ki yeh kya hai!" | `capy=1640`, split at the 2 pauses | phone slides up (`ph1`: plant photo + top "Google Lens") → scan line over the photo on "AI use pehchaanta hai" (`('lesson1fx/scan.png', '300', "640+460*abs(sin((t-T)*3))", 'between(t,T,T2)')`, the photo sits at about x 282–798, y 622–1138) → swap to `ph2` (same + green result "Pitcher Plant!") on "batata hai". Make both with `chikoo_graphics.py phone`. Chip "CAMERA → AI → JAWAB" YELLOW at y 150 | whoosh, tick, riser, correct on the result |
| 4 | story2/s18_reveal, `end=True` | zoomOut | L3 "Cheezein, paudhe, aur likhe hue words bhi!" | top captions | 3 cards drop in on each word: `l1c2_bottle` "CHEEZEIN" YELLOW, `l1c2_plant_photo` "PAUDHE" GREEN, textcard "Namaste = Hello" "WORDS" BLUE | pop ×3 |
| 5 | lesson1/l1c2_phone | pushFace, fadeout | L4 "Tum bhi try karo, apne aas-paas kisi bhi cheez pe!" | split at "," | chip "TRY KARO!" GREEN | sparkle 0.2, ding end |

### 10.6 `l1_concept3`: "AI Ke 4 Kaam" (screen 12: What can AI do?), ~26 s, BED pad

Screen text: *AI can use information to recognise something, predict what may happen, recommend an option, or choose an action.* Bottom: *Input → AI → result*

| shot | image | move / fx | voice | captions | chips / graphics | sfx |
|---|---|---|---|---|---|---|
| 1 | story2/s18_reveal | pushFace, fadein | L0 "AI information se chaar bade kaam karta hai!" | split in 2 | chip "AI KE 4 KAAM" YELLOW | riser 0.0 (0.3), sparkle at "chaar" |
| 2 | scenes/ai_recognise | zoomIn | L1 "Ek: Pehchaanna! Jaise phone tumhara chehra pehchaanta hai." | split at "!" | chip "1. RECOGNISE" YELLOW | pop at start |
| 3 | scenes/ai_predict | zoomIn | L2 "Do: Predict! Jaise kal baarish hogi ya nahi." | split at "!" | chip "2. PREDICT" BLUE | pop |
| 4 | scenes/ai_recommend | zoomIn | L3 "Teen: Recommend! Jaise tumhara agla favourite gaana." | split at "!" | chip "3. RECOMMEND" GREEN | pop |
| 5 | scenes/ai_decide | zoomIn | L4 "Chaar: Decide! Jaise ghar jaane ka sabse fast raasta." | split at "!" | chip "4. DECIDE" RED | pop |
| 6 | story2/s18_reveal, `end=True`, zoomIn | – | L5 "Formula simple hai: Input... AI... Result!" | top captions | **information → AI → result scene**: input card = `story2/s04_sky` cropped to the sky (`--crop 0,0,1,0.5`) "KAALE BAADAL" BLUE, drops in on "Input". Brain pops on "AI". Card flies in, ring pulses. Result textcard "BAARISH AAYEGI!" "RESULT" GREEN pops on "Result". Titles: INPUT → AI → RESULT | pop, sparkle, correct |
| 7 | story2/s18_reveal | pushFace, fadeout | L6 "Information andar, kaam bahar!" | split at "," | chip "INPUT → AI → RESULT" GREEN | ding 0.2 |

These match the quiz right after (match Recognition / Prediction / Decision), so keep those three words on screen exactly.

---

## 11. Making videos for a NEW lesson

1. Read the lesson's screens in `world1-fix/unit<N>.json`. Only `content_screen` items become videos. Read the quizzes too: the videos must set up their answers.
2. **One video per content screen.** If two story screens come right after each other (no quiz between), make them into one video.
3. Write the script as a shot table like section 10:
   - 4–7 voice lines, each under ~14 words
   - Hinglish, simple words a 10–14-year-old uses
   - Chikoo speaks in first person
   - Story = suspense and feelings. Concept = one idea + one everyday Indian example + a one-line takeaway
4. **Show the script to the user and wait for an OK** before making images or voice.
5. Then follow section 3.

**The user's script format** (what they may hand you, then expand it to the full shot table):

```
Video: Lesson 2 Story 1 (screen: <heading>)
1. [visual: Chikoo wakes Jadoo, surprised]  Chikoo (excited): "..."
2. [visual: ...]  Chikoo (scared): "..."
```

---

## 12. Troubleshooting

- **`gen-art.mjs` prints FAILED or "no image"**: run it again. If it keeps failing, simplify the scene line (one action, one emotion).
- **Image has text, letters or a logo**: delete it and run again with `--only <name>`. If it keeps happening, add "no signboards, no writing" to the scene.
- **Chikoo looks off**: check the job has the three Chikoo refs and the exact character text.
- **TTS reads the direction aloud, or speaks English**: shorten `how` (a few words), keep `say` in Hinglish, and run with `--only n --force`.
- **`ffmpeg failed`**: the error shows the bad filter. Most often a typo in an overlay expression, or a missing PNG or image path.
- **Captions off-screen or overlapping graphics**: lower `capfs`, raise `capw`, or move `capy`.
- **Re-render isn't picking up a changed image**: delete `build/_tmp/<video_id>/` and render again.
