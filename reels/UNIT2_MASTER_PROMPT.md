# MR.CHIKOO — UNIT 2 MASTER VIDEO PRODUCTION PROMPT

You are producing narrated vertical (9:16) educational reels for the kids' AI-learning app **"Mr.Chikoo"** (Unit 2: 8 Lessons, 50 Videos total).

## 0. HOW TO USE THIS PROMPT
- **On command:** When the user says **"Lesson 1 bana do"** (or **"Lesson N bana do"**), generate **ALL videos for that Lesson** (every `[V1]`..`[V6]` / `[V8]` listed under that Lesson), run QA on every contact sheet and MP4, and compress them for upload.
- Do NOT skip any video in the requested Lesson unless the user explicitly asks to skip one.

## 1. SETUP & FRAMEWORK (`chikoo_video_kit.zip`)
1. Extract `chikoo_video_kit.zip` into your working folder (`reels/`) and read `LESSON_VIDEO_PLAYBOOK.md` completely.
2. You MUST use our exact Python + FFmpeg framework:
   - `scripts/chikoo_reel.py`, `scripts/make_video.py`, `scripts/videos/_template.py`
   - Sound effects in `sfx/` (`pad.wav`, `riser.wav`, `whoosh.wav`, `sparkle.wav`, `boing.wav`, `ding.wav`, `pop.wav`, `correct.wav`, etc.)
   - Fonts in `assets/fonts/` (`Poppins-Bold.ttf`)
   - Character & voice references in `assets/ref/fullbody.png`, `assets/ref/ref_audio.wav`, and `audio/chikoo_voice_samples/`
3. **Strict Playbook Rules:**
   - NO "Continue" / CTA buttons in any video.
   - NO emojis or Devanagari inside FFmpeg `drawtext` captions or chips (plain Hinglish/English ASCII only; write `percent` instead of `%`).
   - First clip has `fadein=True`, last clip has `fadeout=True`, background bed `BED = [('pad', 0.10)]`.

## 2. VOICEOVER (USE YOUR GEMINI API KEY — CHIKOO'S VOICE)
- Listen to `assets/ref/ref_audio.wav` and `audio/chikoo_voice_samples/` (`l1-s1-lost`, `l1-s3-what-is-ai`) to match Chikoo's exact energetic, curious, kid-friendly Hinglish delivery.
- Generate all voice lines using **your Gemini API key** (`GEMINI_API_KEY` in `.env`) via `scripts/chikoo_voice.py` (Gemini TTS, voice **`Puck`**, Hinglish).
- Run `python scripts/chikoo_voice.py times <audio_folder>` to get exact speech spans and sync every `caps=[...]` tuple tightly, trimming dead leading/trailing silences.

## 3. IMAGES (USE YOUR IMAGE GENERATOR TOOL / API)
- Generate 4 to 5 custom 9:16 text-free illustrations per video using Antigravity's built-in `image-generator` tool (or your available image tool/API), referencing `assets/ref/fullbody.png` so Chikoo (blue otter, red hoodie with drawstring, brown backpack, dark blue over-ear headphones with blue otter earcup icon) stays 100% on-model.
- Style: vibrant 2D-3D Pixar-style kids storybook illustration, rich lighting, ZERO text/words/watermarks in any image.

## 4. RENDER, QA & COMPRESS
- Render each video: `python scripts/make_video.py <vid> --sheet`
- Visually inspect `build/_check/<vid>.png` and watch the MP4 with sound before marking done.
- Compress each final MP4:
  `ffmpeg -y -i "<raw.mp4>" -c:v libx264 -crf 26 -preset fast -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "<compressed.mp4>"`

## 5. STANDARD 4-5 CLIP STRUCTURE PER VIDEO (~15-22s each)
For every video below, turn the **Source Script & Beats** into a 4-5 clip spec (`scripts/videos/u2_l<N>_v<M>.py`):
- **Clip 1 (Hook, 3-4s):** `pushFace` + `riser`/`whoosh` + bold top chip -> Introduce the scene or question in Hinglish.
- **Clip 2 (Setup/Idea, 3-4s):** `zoomIn` + `pop`/`ding` -> Explain what Chikoo/friends notice or what the AI concept means.
- **Clip 3 (Detail/Example, 4-5s):** `zoomOut` or `pushFace` + `sparkle`/`boing` -> Show concrete visual clues or real-life AI examples.
- **Clip 4 (Twist/Takeaway, 3-5s):** `zoomIn` + `correct` -> Deliver the punchline, core takeaway, or cliffhanger question.
- *(Optional Clip 5, 3-4s for longer stories/concepts)* -> Smooth wrap-up (`fadeout=True`).

---

## UNIT 2 — COMPLETE LESSON & VIDEO SCRIPTS (8 LESSONS, 50 VIDEOS)

### LESSON 1: Not Our Group

**Summary:** Chikoo and Minkuu discover that the group ahead is not their class and learn how signals provide useful clues for decisions.

#### Video 1.1 (`u2_l1_v1_not_our_group`) — [STORY 1] Not Our Group: Torchlights Ahead
- **Output:** `lessons/unit2/lesson1/Not Our Group.mp4` (compressed: `lessons/unit2/lesson1/compressed/Not Our Group.mp4`)
- **Character Quote (Chikoo):** “Wait... something is off.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** I can see torchlights through the trees. I thought we found my class, but the voices sound wrong. Can you help me check the clues?
- **Ending Takeaway / Hook:** One clue is not enough.
- **4-Clip Shot Plan:** Clip 1 (Hook `NOT OUR GROUP`) -> Clip 2 (Visualizing `Torchlights Ahead`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `One clue is not enough.`).

#### Video 1.2 (`u2_l1_v2_what_is_a_signal`) — [AI LEARNING] What Is a Signal?: One Useful Clue
- **Output:** `lessons/unit2/lesson1/What Is a Signal?.mp4` (compressed: `lessons/unit2/lesson1/compressed/What Is a Signal?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A signal is one piece of information that helps an AI system understand a situation or make a decision. Location, temperature, and traffic can each be signals.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS A SIGNAL?`) -> Clip 2 (Visualizing `One Useful Clue`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `One Useful Clue`).

#### Video 1.3 (`u2_l1_v3_try_google_lens`) — [TRY A TOOL] Try Google Lens: Use a Picture as a Signal
- **Output:** `lessons/unit2/lesson1/Try Google Lens.mp4` (compressed: `lessons/unit2/lesson1/compressed/Try Google Lens.mp4`)
- **Character Quote (Chikoo):** “The camera can give me another clue.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open Google Lens → point at an unknown object or upload a photo → check what Lens finds. The picture is a useful signal for the search.
- **Ending Takeaway / Hook:** Think: what information did the picture add?
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY GOOGLE LENS`) -> Clip 2 (Visualizing `Use a Picture as a Signal`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Think: what information did the picture add?`).

#### Video 1.4 (`u2_l1_v4_a_different_group`) — [STORY 1] A Different Group: More Evidence
- **Output:** `lessons/unit2/lesson1/A Different Group.mp4` (compressed: `lessons/unit2/lesson1/compressed/A Different Group.mp4`)
- **Character Quote (Minkuu):** “Now we have more clues.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Minkuu points ahead. The people are guides and villagers, not students. Now we have more than one clue: familiar-looking lights, but unfamiliar voices and no school uniforms.
- **Ending Takeaway / Hook:** Do the clues agree?
- **4-Clip Shot Plan:** Clip 1 (Hook `A DIFFERENT GROUP`) -> Clip 2 (Visualizing `More Evidence`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Do the clues agree?`).

#### Video 1.5 (`u2_l1_v5_many_signals_one_choice`) — [AI IN ACTION] Many Signals, One Choice: How AI Uses Clues
- **Output:** `lessons/unit2/lesson1/Many Signals, One Choice.mp4` (compressed: `lessons/unit2/lesson1/compressed/Many Signals, One Choice.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Search, recommendations, and navigation can use several signals together. The key idea: useful signals give an AI system information to work with.
- **4-Clip Shot Plan:** Clip 1 (Hook `MANY SIGNALS, ONE CHOICE`) -> Clip 2 (Visualizing `How AI Uses Clues`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `How AI Uses Clues`).

#### Video 1.6 (`u2_l1_v6_rain_begins`) — [STORY 1] Rain Begins: Into the Cave
- **Output:** `lessons/unit2/lesson1/Rain Begins.mp4` (compressed: `lessons/unit2/lesson1/compressed/Rain Begins.mp4`)
- **Character Quote (Jadoo):** “Hurry. The cave is safer.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The rain suddenly gets heavy. The other group disappears into the trees. Jadoo points to a rocky opening nearby. For a second, the faint blue signal blinks on her screen too, then it is gone.
- **Ending Takeaway / Hook:** The cave hides the next clue.
- **4-Clip Shot Plan:** Clip 1 (Hook `RAIN BEGINS`) -> Clip 2 (Visualizing `Into the Cave`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The cave hides the next clue.`).

### LESSON 2: The Cave

**Summary:** Chikoo and friends move deeper into the cave and learn how multimodal AI combines different kinds of input.

#### Video 2.1 (`u2_l2_v1_the_cave`) — [STORY 2] The Cave: Trapped Inside
- **Output:** `lessons/unit2/lesson2/The Cave.mp4` (compressed: `lessons/unit2/lesson2/compressed/The Cave.mp4`)
- **Character Quote (Chikoo):** “I can barely see. We need more than one kind of clue.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The rain pounds the rocks. They squeeze into a cave, and a small rockslide blocks the entrance. It is dark inside, but water trickles nearby.
- **Ending Takeaway / Hook:** Jadoo starts combining what they can sense.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE CAVE`) -> Clip 2 (Visualizing `Trapped Inside`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Jadoo starts combining what they can sense.`).

#### Video 2.2 (`u2_l2_v2_what_is_multimodal_ai`) — [AI LEARNING] What Is Multimodal AI?: Many Kinds of Input
- **Output:** `lessons/unit2/lesson2/What Is Multimodal AI?.mp4` (compressed: `lessons/unit2/lesson2/compressed/What Is Multimodal AI?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Multimodal AI can work with more than one type of information, such as text, images, audio, or video. Different inputs can give a fuller picture.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS MULTIMODAL AI?`) -> Clip 2 (Visualizing `Many Kinds of Input`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Many Kinds of Input`).

#### Video 2.3 (`u2_l2_v3_try_chatgpt`) — [TRY A TOOL] Try ChatGPT: Photo + Question
- **Output:** `lessons/unit2/lesson2/Try ChatGPT.mp4` (compressed: `lessons/unit2/lesson2/compressed/Try ChatGPT.mp4`)
- **Character Quote (Chikoo):** “I can show the picture and ask about it.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open ChatGPT → upload a photo → ask a question about it. Example: “What objects can you see?” You are combining an image with text.
- **Ending Takeaway / Hook:** Two inputs. One task.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY CHATGPT`) -> Clip 2 (Visualizing `Photo + Question`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Two inputs. One task.`).

#### Video 2.4 (`u2_l2_v4_water_in_the_dark`) — [STORY 2] Water in the Dark: Different Clues
- **Output:** `lessons/unit2/lesson2/Water in the Dark.mp4` (compressed: `lessons/unit2/lesson2/compressed/Water in the Dark.mp4`)
- **Character Quote (Minkuu):** “We are getting three different clues.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Minkuu hears dripping. Chikoo feels the wall is wet and cool. Jadoo sees a faint reflection on the floor.
- **Ending Takeaway / Hook:** Can one kind of input explain everything?
- **4-Clip Shot Plan:** Clip 1 (Hook `WATER IN THE DARK`) -> Clip 2 (Visualizing `Different Clues`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Can one kind of input explain everything?`).

#### Video 2.5 (`u2_l2_v5_see_read_hear`) — [AI WORKFLOW] See + Read + Hear: Combine Inputs
- **Output:** `lessons/unit2/lesson2/See + Read + Hear.mp4` (compressed: `lessons/unit2/lesson2/compressed/See + Read + Hear.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A multimodal workflow can collect different inputs, process them, combine useful information, and produce a result.
- **4-Clip Shot Plan:** Clip 1 (Hook `SEE + READ + HEAR`) -> Clip 2 (Visualizing `Combine Inputs`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Combine Inputs`).

#### Video 2.6 (`u2_l2_v6_a_side_passage`) — [STORY 2] A Side Passage: Another Way
- **Output:** `lessons/unit2/lesson2/A Side Passage.mp4` (compressed: `lessons/unit2/lesson2/compressed/A Side Passage.mp4`)
- **Character Quote (Jadoo):** “The clues agree.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The combined clues point to a narrow side passage. Jadoo lights the floor. A cool breeze moves through the opening.
- **Ending Takeaway / Hook:** They move deeper into the cave.
- **4-Clip Shot Plan:** Clip 1 (Hook `A SIDE PASSAGE`) -> Clip 2 (Visualizing `Another Way`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `They move deeper into the cave.`).

### LESSON 3: Clues in the Dark

**Summary:** The cave gets darker as Chikoo discovers how sensor fusion combines readings from different sensors to understand one situation.

#### Video 3.1 (`u2_l3_v1_clues_in_the_dark`) — [STORY 3] Clues in the Dark: More Than One Sensor
- **Output:** `lessons/unit2/lesson3/Clues in the Dark.mp4` (compressed: `lessons/unit2/lesson3/compressed/Clues in the Dark.mp4`)
- **Character Quote (Chikoo):** “We need all the readings together.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The tunnel becomes almost completely dark. Minkuu hears water. Chikoo feels the damp wall. Jadoo checks the floor and the air around them.
- **Ending Takeaway / Hook:** Different sensors can notice different things.
- **4-Clip Shot Plan:** Clip 1 (Hook `CLUES IN THE DARK`) -> Clip 2 (Visualizing `More Than One Sensor`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Different sensors can notice different things.`).

#### Video 3.2 (`u2_l3_v2_what_is_sensor_fusion`) — [AI LEARNING] What Is Sensor Fusion?: Combine Sensor Clues
- **Output:** `lessons/unit2/lesson3/What Is Sensor Fusion?.mp4` (compressed: `lessons/unit2/lesson3/compressed/What Is Sensor Fusion?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Sensor fusion means combining information from multiple sensors to understand a situation better. A smart system may combine location, motion, sound, or other sensor readings.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS SENSOR FUSION?`) -> Clip 2 (Visualizing `Combine Sensor Clues`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Combine Sensor Clues`).

#### Video 3.3 (`u2_l3_v3_try_google_maps`) — [TRY A TOOL] Try Google Maps: See Location + Sensor Data
- **Output:** `lessons/unit2/lesson3/Try Google Maps.mp4` (compressed: `lessons/unit2/lesson3/compressed/Try Google Maps.mp4`)
- **Character Quote (Chikoo):** “The phone can tell the system more than one thing.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open Google Maps → start navigation → notice the blue-dot location and movement updates. Phones can provide GPS and other device-sensor data that support navigation.
- **Ending Takeaway / Hook:** Different readings can work together.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY GOOGLE MAPS`) -> Clip 2 (Visualizing `See Location + Sensor Data`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Different readings can work together.`).

#### Video 3.4 (`u2_l3_v4_water_drips`) — [STORY 3] Water Drips: Three Readings
- **Output:** `lessons/unit2/lesson3/Water Drips.mp4` (compressed: `lessons/unit2/lesson3/compressed/Water Drips.mp4`)
- **Character Quote (Jadoo):** “Three clues. One place.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The dripping sound gets louder. The wall is colder. Jadoo detects a change in the floor surface.
- **Ending Takeaway / Hook:** Now the team can cross-check the readings.
- **4-Clip Shot Plan:** Clip 1 (Hook `WATER DRIPS`) -> Clip 2 (Visualizing `Three Readings`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Now the team can cross-check the readings.`).

#### Video 3.5 (`u2_l3_v5_why_one_sensor_can_fail`) — [AI IN ACTION] Why One Sensor Can Fail: Cross-Check
- **Output:** `lessons/unit2/lesson3/Why One Sensor Can Fail.mp4` (compressed: `lessons/unit2/lesson3/compressed/Why One Sensor Can Fail.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A single sensor can be noisy or miss something. Combining readings can help a system cross-check the situation.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHY ONE SENSOR CAN FAIL`) -> Clip 2 (Visualizing `Cross-Check`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Cross-Check`).

#### Video 3.6 (`u2_l3_v6_the_tunnel`) — [STORY 3] The Tunnel: A Possible Route
- **Output:** `lessons/unit2/lesson3/The Tunnel.mp4` (compressed: `lessons/unit2/lesson3/compressed/The Tunnel.mp4`)
- **Character Quote (Chikoo):** “The clues are pointing the same way.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The crack opens into a low tunnel with a cool breeze. Chikoo follows the sound while Jadoo checks the changing readings.
- **Ending Takeaway / Hook:** The tunnel may lead outside.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE TUNNEL`) -> Clip 2 (Visualizing `A Possible Route`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The tunnel may lead outside.`).

### LESSON 4: Old Tricks, New Problem

**Summary:** Chikoo recognises a familiar mark and learns how AI memory can retrieve useful past information for a new task.

#### Video 4.1 (`u2_l4_v1_old_tricks_new_problem`) — [STORY 4] Old Tricks, New Problem: A Familiar Mark
- **Output:** `lessons/unit2/lesson4/Old Tricks, New Problem.mp4` (compressed: `lessons/unit2/lesson4/compressed/Old Tricks, New Problem.mp4`)
- **Character Quote (Chikoo):** “Wait... I have seen that mark before.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The passage splits into two narrow tunnels. On the wall, Chikoo spots a painted mark that looks familiar.
- **Ending Takeaway / Hook:** Past information may help now.
- **4-Clip Shot Plan:** Clip 1 (Hook `OLD TRICKS, NEW PROBLEM`) -> Clip 2 (Visualizing `A Familiar Mark`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Past information may help now.`).

#### Video 4.2 (`u2_l4_v2_what_is_ai_memory`) — [AI LEARNING] What Is AI Memory?: Useful Information Later
- **Output:** `lessons/unit2/lesson4/What Is AI Memory?.mp4` (compressed: `lessons/unit2/lesson4/compressed/What Is AI Memory?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** AI memory means keeping or retrieving useful information so it can help with a later task. The important part is relevance—not simply storing everything.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS AI MEMORY?`) -> Clip 2 (Visualizing `Useful Information Later`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Useful Information Later`).

#### Video 4.3 (`u2_l4_v3_try_notebooklm`) — [TRY A TOOL] Try NotebookLM: Ask From Your Sources
- **Output:** `lessons/unit2/lesson4/Try NotebookLM.mp4` (compressed: `lessons/unit2/lesson4/compressed/Try NotebookLM.mp4`)
- **Character Quote (Chikoo):** “I can keep the useful information here and use it again.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open NotebookLM → add class notes or PDFs as sources → ask questions → come back later and ask about the same sources. NotebookLM uses your saved sources as context for its answers.
- **Ending Takeaway / Hook:** Memory is useful when the right information returns at the right time.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY NOTEBOOKLM`) -> Clip 2 (Visualizing `Ask From Your Sources`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Memory is useful when the right information returns at the right time.`).

#### Video 4.4 (`u2_l4_v4_the_faint_mark`) — [STORY 4] The Faint Mark: Remembering Helps
- **Output:** `lessons/unit2/lesson4/The Faint Mark.mp4` (compressed: `lessons/unit2/lesson4/compressed/The Faint Mark.mp4`)
- **Character Quote (Chikoo):** “This clue came from an earlier place.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Chikoo remembers seeing the same symbol near the school trail. Jadoo compares the old memory with the new mark.
- **Ending Takeaway / Hook:** Past information can guide the current task.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE FAINT MARK`) -> Clip 2 (Visualizing `Remembering Helps`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Past information can guide the current task.`).

#### Video 4.5 (`u2_l4_v5_remember_retrieve_use`) — [AI WORKFLOW] Remember → Retrieve → Use: How Memory Helps
- **Output:** `lessons/unit2/lesson4/Remember → Retrieve → Use.mp4` (compressed: `lessons/unit2/lesson4/compressed/Remember → Retrieve → Use.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A simple memory workflow is: keep useful information, retrieve the relevant part, then use it for the current task.
- **4-Clip Shot Plan:** Clip 1 (Hook `REMEMBER → RETRIEVE → USE`) -> Clip 2 (Visualizing `How Memory Helps`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `How Memory Helps`).

#### Video 4.6 (`u2_l4_v6_the_side_passage`) — [STORY 4] The Side Passage: An Old Clue Opens a New Route
- **Output:** `lessons/unit2/lesson4/The Side Passage.mp4` (compressed: `lessons/unit2/lesson4/compressed/The Side Passage.mp4`)
- **Character Quote (Chikoo):** “Good thing we kept that clue.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Following the painted marks, they find a narrow side passage. Jadoo lights the way while Chikoo checks the wall for more signs.
- **Ending Takeaway / Hook:** The cave remembers more than they expected.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE SIDE PASSAGE`) -> Clip 2 (Visualizing `An Old Clue Opens a New Route`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The cave remembers more than they expected.`).

### LESSON 5: Sounds from Outside

**Summary:** Chikoo hears a strange sound and learns how context helps AI interpret clues more accurately.

#### Video 5.1 (`u2_l5_v1_sounds_from_outside`) — [STORY 5] Sounds from Outside: A Changing Sound
- **Output:** `lessons/unit2/lesson5/Sounds from Outside.mp4` (compressed: `lessons/unit2/lesson5/compressed/Sounds from Outside.mp4`)
- **Character Quote (Minkuu):** “I need to know what is happening around that sound.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A low tapping sound travels through the tunnel. Minkuu stops and listens again. The sound is faint—but it is not random.
- **Ending Takeaway / Hook:** A clue makes more sense with context.
- **4-Clip Shot Plan:** Clip 1 (Hook `SOUNDS FROM OUTSIDE`) -> Clip 2 (Visualizing `A Changing Sound`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `A clue makes more sense with context.`).

#### Video 5.2 (`u2_l5_v2_what_is_context`) — [AI LEARNING] What Is Context?: The Information Around It
- **Output:** `lessons/unit2/lesson5/What Is Context?.mp4` (compressed: `lessons/unit2/lesson5/compressed/What Is Context?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Context is the surrounding information that helps an AI interpret a word, message, image, or event correctly. The same clue can mean different things in different contexts.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS CONTEXT?`) -> Clip 2 (Visualizing `The Information Around It`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The Information Around It`).

#### Video 5.3 (`u2_l5_v3_try_chatgpt`) — [TRY A TOOL] Try ChatGPT: Use Conversation Context
- **Output:** `lessons/unit2/lesson5/Try ChatGPT.mp4` (compressed: `lessons/unit2/lesson5/compressed/Try ChatGPT.mp4`)
- **Character Quote (Chikoo):** “The second question makes sense because of the first one.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Ask ChatGPT a question → ask a follow-up using “it”, “that”, or “there” → see how earlier messages help the response make sense.
- **Ending Takeaway / Hook:** Context connects the pieces.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY CHATGPT`) -> Clip 2 (Visualizing `Use Conversation Context`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Context connects the pieces.`).

#### Video 5.4 (`u2_l5_v4_the_rhythm_returns`) — [STORY 5] The Rhythm Returns: Same Sound, New Meaning
- **Output:** `lessons/unit2/lesson5/The Rhythm Returns.mp4` (compressed: `lessons/unit2/lesson5/compressed/The Rhythm Returns.mp4`)
- **Character Quote (Jadoo):** “The sound alone is not enough.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The tapping returns, slower and louder. Chikoo thinks it could be footsteps, but Jadoo reminds him that the meaning depends on what else they know.
- **Ending Takeaway / Hook:** Look at the surrounding clues.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE RHYTHM RETURNS`) -> Clip 2 (Visualizing `Same Sound, New Meaning`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Look at the surrounding clues.`).

#### Video 5.5 (`u2_l5_v5_why_context_matters`) — [AI IN ACTION] Why Context Matters: Same Words, Different Meaning
- **Output:** `lessons/unit2/lesson5/Why Context Matters.mp4` (compressed: `lessons/unit2/lesson5/compressed/Why Context Matters.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** “Java” could mean a place or a programming language. The surrounding words and task tell the system which meaning is more likely.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHY CONTEXT MATTERS`) -> Clip 2 (Visualizing `Same Words, Different Meaning`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Same Words, Different Meaning`).

#### Video 5.6 (`u2_l5_v6_footsteps`) — [STORY 5] Footsteps?: A Careful Guess
- **Output:** `lessons/unit2/lesson5/Footsteps?.mp4` (compressed: `lessons/unit2/lesson5/compressed/Footsteps?.mp4`)
- **Character Quote (Chikoo):** “Maybe someone is outside... but let’s check.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The rhythm sounds more like footsteps now, but Chikoo waits. The sound is only one clue. The tunnel, the wind, and the direction all matter too.
- **Ending Takeaway / Hook:** Context turns a clue into a more useful clue.
- **4-Clip Shot Plan:** Clip 1 (Hook `FOOTSTEPS?`) -> Clip 2 (Visualizing `A Careful Guess`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Context turns a clue into a more useful clue.`).

### LESSON 6: Getting Smarter

**Summary:** Chikoo tests a blocked path and learns how confidence scores show how strongly an AI model supports a prediction.

#### Video 6.1 (`u2_l6_v1_getting_smarter`) — [STORY 6] Getting Smarter: A Difficult Choice
- **Output:** `lessons/unit2/lesson6/Getting Smarter.mp4` (compressed: `lessons/unit2/lesson6/compressed/Getting Smarter.mp4`)
- **Character Quote (Jadoo):** “I am not completely sure about that one.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The tunnel ends at a wall of loose stones. Jadoo checks several rocks, but some look safe and some look unstable.
- **Ending Takeaway / Hook:** Not every AI result is equally certain.
- **4-Clip Shot Plan:** Clip 1 (Hook `GETTING SMARTER`) -> Clip 2 (Visualizing `A Difficult Choice`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Not every AI result is equally certain.`).

#### Video 6.2 (`u2_l6_v2_what_is_a_confidence_score`) — [AI LEARNING] What Is a Confidence Score?: How Certain Is the Prediction?
- **Output:** `lessons/unit2/lesson6/What Is a Confidence Score?.mp4` (compressed: `lessons/unit2/lesson6/compressed/What Is a Confidence Score?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A confidence score is a number or probability-like value that shows how strongly an AI system supports a prediction. Higher confidence means stronger model belief—not a guarantee of truth.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS A CONFIDENCE SCORE?`) -> Clip 2 (Visualizing `How Certain Is the Prediction?`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `How Certain Is the Prediction?`).

#### Video 6.3 (`u2_l6_v3_try_teachable_machine`) — [TRY A TOOL] Try Teachable Machine: See Confidence in Action
- **Output:** `lessons/unit2/lesson6/Try Teachable Machine.mp4` (compressed: `lessons/unit2/lesson6/compressed/Try Teachable Machine.mp4`)
- **Character Quote (Chikoo):** “The bar moves when the model is less sure.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open Teachable Machine → create two image classes → add a few examples → train → test with a new image. Watch the confidence values change as the model predicts.
- **Ending Takeaway / Hook:** Try a strange example and watch the scores.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY TEACHABLE MACHINE`) -> Clip 2 (Visualizing `See Confidence in Action`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Try a strange example and watch the scores.`).

#### Video 6.4 (`u2_l6_v4_testing_the_rocks`) — [STORY 6] Testing the Rocks: Not All Guesses Are Equal
- **Output:** `lessons/unit2/lesson6/Testing the Rocks.mp4` (compressed: `lessons/unit2/lesson6/compressed/Testing the Rocks.mp4`)
- **Character Quote (Minkuu):** “This one looks safer, but I still want to test it.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Minkuu pushes one rock. Jadoo marks it as likely safe. Another rock gets a much weaker score.
- **Ending Takeaway / Hook:** Confidence helps compare results.
- **4-Clip Shot Plan:** Clip 1 (Hook `TESTING THE ROCKS`) -> Clip 2 (Visualizing `Not All Guesses Are Equal`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Confidence helps compare results.`).

#### Video 6.5 (`u2_l6_v5_when_confidence_is_low`) — [REAL-WORLD AI] When Confidence Is Low: Use Extra Care
- **Output:** `lessons/unit2/lesson6/When Confidence Is Low.mp4` (compressed: `lessons/unit2/lesson6/compressed/When Confidence Is Low.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A low-confidence result can be a signal to gather more information, try another input, or ask a person to check.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHEN CONFIDENCE IS LOW`) -> Clip 2 (Visualizing `Use Extra Care`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Use Extra Care`).

#### Video 6.6 (`u2_l6_v6_a_small_opening`) — [STORY 6] A Small Opening: They Find a Gap
- **Output:** `lessons/unit2/lesson6/A Small Opening.mp4` (compressed: `lessons/unit2/lesson6/compressed/A Small Opening.mp4`)
- **Character Quote (Minkuu):** “That result gave us a safer next step.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** After checking the stones, the team clears a narrow gap. A faint breeze reaches them from the other side.
- **Ending Takeaway / Hook:** But a prediction is still a prediction.
- **4-Clip Shot Plan:** Clip 1 (Hook `A SMALL OPENING`) -> Clip 2 (Visualizing `They Find a Gap`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `But a prediction is still a prediction.`).

### LESSON 7: The Way Out

**Summary:** Three paths force Chikoo to compare clues and learn how AI predictions are formed and updated.

#### Video 7.1 (`u2_l7_v1_the_way_out`) — [STORY 7] The Way Out: Three Paths
- **Output:** `lessons/unit2/lesson7/The Way Out.mp4` (compressed: `lessons/unit2/lesson7/compressed/The Way Out.mp4`)
- **Character Quote (Minkuu):** “Which way will lead us out?”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The gap opens into a wider chamber with three paths. One rises, one stays level, and one slopes down and feels warmer. The team has to choose.
- **Ending Takeaway / Hook:** They have to make a prediction.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE WAY OUT`) -> Clip 2 (Visualizing `Three Paths`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `They have to make a prediction.`).

#### Video 7.2 (`u2_l7_v2_what_is_prediction`) — [AI LEARNING] What Is Prediction?: A Best Estimate
- **Output:** `lessons/unit2/lesson7/What Is Prediction?.mp4` (compressed: `lessons/unit2/lesson7/compressed/What Is Prediction?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A prediction is an estimate about what may happen or what may be true, based on available information and patterns. A prediction can change when new information arrives.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS PREDICTION?`) -> Clip 2 (Visualizing `A Best Estimate`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `A Best Estimate`).

#### Video 7.3 (`u2_l7_v3_try_google_maps`) — [TRY A TOOL] Try Google Maps: See an ETA Prediction
- **Output:** `lessons/unit2/lesson7/Try Google Maps.mp4` (compressed: `lessons/unit2/lesson7/compressed/Try Google Maps.mp4`)
- **Character Quote (Chikoo):** “The ETA is an estimate, not a promise.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open Google Maps → choose a destination → compare the estimated arrival time with another route. Notice that the ETA can change as route information changes.
- **Ending Takeaway / Hook:** New traffic can change the prediction.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY GOOGLE MAPS`) -> Clip 2 (Visualizing `See an ETA Prediction`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `New traffic can change the prediction.`).

#### Video 7.4 (`u2_l7_v4_three_clues`) — [STORY 7] Three Clues: Building the Guess
- **Output:** `lessons/unit2/lesson7/Three Clues.mp4` (compressed: `lessons/unit2/lesson7/compressed/Three Clues.mp4`)
- **Character Quote (Jadoo):** “Let’s use the clues to make a better guess.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Jadoo checks each path. The upward path has fresh air, and the outside sound is a little louder there. The middle path is still. The lower path is warm, but its sound fades.
- **Ending Takeaway / Hook:** The clues do not all point equally strongly.
- **4-Clip Shot Plan:** Clip 1 (Hook `THREE CLUES`) -> Clip 2 (Visualizing `Building the Guess`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The clues do not all point equally strongly.`).

#### Video 7.5 (`u2_l7_v5_observe_predict_check`) — [AI WORKFLOW] Observe → Predict → Check: Prediction Loop
- **Output:** `lessons/unit2/lesson7/Observe → Predict → Check.mp4` (compressed: `lessons/unit2/lesson7/compressed/Observe → Predict → Check.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A simple prediction loop is: collect information, make a prediction, compare the result with what happens, then update the prediction when needed.
- **4-Clip Shot Plan:** Clip 1 (Hook `OBSERVE → PREDICT → CHECK`) -> Clip 2 (Visualizing `Prediction Loop`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Prediction Loop`).

#### Video 7.6 (`u2_l7_v6_one_path_matches`) — [STORY 7] One Path Matches: A Better Prediction
- **Output:** `lessons/unit2/lesson7/One Path Matches.mp4` (compressed: `lessons/unit2/lesson7/compressed/One Path Matches.mp4`)
- **Character Quote (Chikoo):** “The upward path now looks most likely.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** They take a few steps up the rising path. The air gets fresher and the outside sound grows louder. The other two paths gave weaker clues.
- **Ending Takeaway / Hook:** They follow the prediction—but stay alert.
- **4-Clip Shot Plan:** Clip 1 (Hook `ONE PATH MATCHES`) -> Clip 2 (Visualizing `A Better Prediction`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `They follow the prediction—but stay alert.`).

### LESSON 8: Out of the Dark

**Summary:** Chikoo reaches daylight, discovers that the result changed, and brings Unit 2 together through the idea of feedback loops.

#### Video 8.1 (`u2_l8_v1_out_of_the_dark`) — [STORY 8] Out of the Dark: A Beam of Light
- **Output:** `lessons/unit2/lesson8/Out of the Dark.mp4` (compressed: `lessons/unit2/lesson8/compressed/Out of the Dark.mp4`)
- **Character Quote (Chikoo):** “We are close... but let’s check before celebrating.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A thin beam of daylight appears at the end of the tunnel. Chikoo runs ahead, then stops. The voices outside are too faint to identify.
- **Ending Takeaway / Hook:** They need one more loop of learning.
- **4-Clip Shot Plan:** Clip 1 (Hook `OUT OF THE DARK`) -> Clip 2 (Visualizing `A Beam of Light`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `They need one more loop of learning.`).

#### Video 8.2 (`u2_l8_v2_what_is_a_feedback_loop`) — [AI LEARNING] What Is a Feedback Loop?: Result → Feedback → Improve
- **Output:** `lessons/unit2/lesson8/What Is a Feedback Loop?.mp4` (compressed: `lessons/unit2/lesson8/compressed/What Is a Feedback Loop?.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A feedback loop happens when a system uses the result of an action or prediction to improve what it does next. New feedback can change future decisions.
- **4-Clip Shot Plan:** Clip 1 (Hook `WHAT IS A FEEDBACK LOOP?`) -> Clip 2 (Visualizing `Result → Feedback → Improve`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Result → Feedback → Improve`).

#### Video 8.3 (`u2_l8_v3_try_youtube`) — [TRY A TOOL] Try YouTube: Give Recommendation Feedback
- **Output:** `lessons/unit2/lesson8/Try YouTube.mp4` (compressed: `lessons/unit2/lesson8/compressed/Try YouTube.mp4`)
- **Character Quote (Chikoo):** “My action can become feedback for the next recommendation.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** Open YouTube → notice a recommended video you do not want → use “Not interested” when available. Your feedback can help tune future recommendations.
- **Ending Takeaway / Hook:** Feedback can change what comes next.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY YOUTUBE`) -> Clip 2 (Visualizing `Give Recommendation Feedback`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Feedback can change what comes next.`).

#### Video 8.4 (`u2_l8_v4_fresh_air`) — [STORY 8] Fresh Air: Check the Result
- **Output:** `lessons/unit2/lesson8/Fresh Air.mp4` (compressed: `lessons/unit2/lesson8/compressed/Fresh Air.mp4`)
- **Character Quote (Minkuu):** “No sign of our class... yet.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The team steps outside. The forest is bright, but the clearing looks unfamiliar. The voices have disappeared.
- **Ending Takeaway / Hook:** Their latest result changes the next decision.
- **4-Clip Shot Plan:** Clip 1 (Hook `FRESH AIR`) -> Clip 2 (Visualizing `Check the Result`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Their latest result changes the next decision.`).

#### Video 8.5 (`u2_l8_v5_try_observe_adjust`) — [AI IN ACTION] Try → Observe → Adjust: A Simple Loop
- **Output:** `lessons/unit2/lesson8/Try → Observe → Adjust.mp4` (compressed: `lessons/unit2/lesson8/compressed/Try → Observe → Adjust.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** A useful feedback loop looks like this: try something → observe the result → learn from the result → adjust the next attempt.
- **4-Clip Shot Plan:** Clip 1 (Hook `TRY → OBSERVE → ADJUST`) -> Clip 2 (Visualizing `A Simple Loop`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `A Simple Loop`).

#### Video 8.6 (`u2_l8_v6_the_clearing`) — [STORY 8] The Clearing: Something Changed
- **Output:** `lessons/unit2/lesson8/The Clearing.mp4` (compressed: `lessons/unit2/lesson8/compressed/The Clearing.mp4`)
- **Character Quote (Jadoo):** “New information. New plan.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The group checks the direction of the voices, but they fade. Jadoo updates the path and starts scanning again.
- **Ending Takeaway / Hook:** The search continues.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE CLEARING`) -> Clip 2 (Visualizing `Something Changed`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `The search continues.`).

#### Video 8.7 (`u2_l8_v7_the_cave_was_a_lesson`) — [UNIT THREAD] The Cave Was a Lesson: Clues Build on Clues
- **Output:** `lessons/unit2/lesson8/The Cave Was a Lesson.mp4` (compressed: `lessons/unit2/lesson8/compressed/The Cave Was a Lesson.mp4`)
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** In this cave, AI used signals, multiple inputs, sensor readings, memory, context, confidence, prediction, and feedback. Each idea helped the next decision.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE CAVE WAS A LESSON`) -> Clip 2 (Visualizing `Clues Build on Clues`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `Clues Build on Clues`).

#### Video 8.8 (`u2_l8_v8_the_lost_voices`) — [STORY 8] The Lost Voices: The Next Mystery
- **Output:** `lessons/unit2/lesson8/The Lost Voices.mp4` (compressed: `lessons/unit2/lesson8/compressed/The Lost Voices.mp4`)
- **Character Quote (Chikoo):** “The signal changed after we came outside.”
- **Core Script / Story Beat (adapt to lively Hinglish for Puck TTS):** The clearing is empty. Then the mysterious blue signal blinks on Jadoo’s screen again—toward a new direction.
- **Ending Takeaway / Hook:** A new clue points deeper into the forest.
- **4-Clip Shot Plan:** Clip 1 (Hook `THE LOST VOICES`) -> Clip 2 (Visualizing `The Next Mystery`) -> Clip 3 (Key detail/example from script) -> Clip 4 (Takeaway: `A new clue points deeper into the forest.`).
