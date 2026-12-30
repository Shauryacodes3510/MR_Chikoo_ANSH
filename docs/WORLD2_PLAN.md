# World 2: "Build Your Own Robot" (master plan)

> **Read this first in any new chat about World 2.** It holds every decision made so far (16 Dec 2026, planned with Ansh).
> Short shareable versions: `docs/World 2 Plan.pdf` (6 pages, the current one), `docs/World 2 Plan - Short.pdf` (3 pages).
> Older long version: `docs/World 2 - Build Your Own Robot.pdf` (20 pages, has every lesson's level-by-level screens).

---

## 1. The idea in one paragraph

World 1 ("AI Explorer") taught kids **what AI is**. World 2 lets them **build with it**. Every kid gets a robot Chikoo that starts as an empty shell. Each unit adds a real part (**Face → Brain → Senses → Alive**), and by the last lesson the kid has made their own AI robot that runs on their phone. The phone already has a screen, camera, mic, speaker and motion sensors, so no hardware is needed.

**Who it's for:** kids aged roughly 11–15 who finished World 1. They're fast learners: they know what ChatGPT is and can type a prompt, but know no code. **Level: intermediate.** Don't over-explain, never explain the same thing twice, and don't start from "how the internet works".

**Numbers:** 4 units · 40 lessons (10 per unit) · 3 levels per lesson · ~12 screens and ~5 minutes per lesson · ~3.5 hours in total · **₹0 AI cost per student**.

**By the end, every kid can:** build and deploy a website or app with AI · design logos and app mockups with AI · train image, sound and tiny text models · explain how ChatGPT, memory and RAG work · use phone sensors to make a robot see, hear and feel · ship their own robot with a live link.

---

## 2. Teaching rules (agreed)

1. **Build first, explain after.** The kid is hands-on within 2 screens.
2. **~5 minutes, ~12 screens a lesson**, one idea per screen. Ansh said 20 screens was too long and very short lessons don't land, so 12 is the agreed number.
3. **3 levels per lesson:**
   - **Level 1, Get it (4 screens):** 1 Mr Chikoo concept video (20–40 sec), a concept card, and 2 quick questions.
   - **Level 2, Build it (5 screens):** about 3 hands-on build steps and 2 questions in between.
   - **Level 3, Challenge (3 screens):** a harder task with no hints, 1 question, then the reward (Chikoo gets an upgrade).
4. **Never more than 2–3 lines of code at a time.**
5. **Red → Green:** a wrong line or weak prompt is highlighted red with a hint; the kid fixes it and it turns green (sound + confetti). This is the core "teach code / teach prompting" mechanic.
6. **Real results, not just Q&A:** kids see real pages and train real models.
7. **Every unit ends with a BOSS lesson that is a project**, not a quiz.
8. **Hard words are named only after the kid has done the thing.** Kid-sized names:

| Real term | What the kid sees |
|---|---|
| Overfitting | Mugging up vs really understanding |
| Temperature | Chikoo's creativity knob |
| Context window | Chikoo's memory backpack |
| System prompt | Chikoo's rulebook |
| Embeddings | The meaning map |
| RAG | An open-book exam |
| Weights | How much each tiny voter trusts a clue |
| Sensor fusion | Senses working as a team |
| State machine | Chikoo's moods |
| Function calling | Chikoo using tools |
| Deploy | Get your own link |
| Debugging | Turn the red line green |

**Videos:** **1 video per lesson** (40 in total), at the start of Level 1. Optionally add a 5–10 sec "how to use this tool" clip the first time a new tool appears (about 6–8 clips across the world). See section 7.

---

## 3. Cost rule: everything is pre-built (₹0 AI per student)

Ansh's requirement: **don't call paid AI per student.** The app fakes the AI parts with pre-built content and runs the real ML on the phone.

| Feature | How it works | AI cost |
|---|---|---|
| Prompt → website | Kid taps **chips** (goal, audience, style, colour, content, rules). Chips fill slots in pre-built HTML templates. The code "types out" with an animation, then the page shows. | ₹0 |
| Free typing (optional) | Match keywords to the nearest pre-built result. Chips are the main input. | ₹0 |
| AI images / mockups | Pre-made image sets for each style × colour × subject | ₹0 |
| Code editing + preview | Sandboxed iframe on the phone, offline | ₹0 |
| Model training (image, sound, tiny LLM, neural net) | On the phone (TF.js / plain JS) | ₹0 |
| Personality, memory, RAG | Pre-written replies + a pre-computed embedding map | ₹0 |
| Sensors | Phone hardware | ₹0 |
| Publish | Supabase storage (not AI) | very low |

- **Variety rule:** every build needs **at least 10–12 pre-built variants**, so different chip choices give different "nearby" results and kids don't get bored (see section 6).
- **Honesty:** show a small "Practice Builder" label. Lesson 1.9 introduces the real tools.

---

## 4. The 4 units

| # | Unit | What it's for | Project (boss) | Unlocks |
|---|---|---|---|---|
| 1 | **Chikoo's Face**: Build with AI | Build, design, fix and publish a real website or app using AI | **Chikoo's Home**: a live web app the kid designed, built and published | FACE + "Builder" badge |
| 2 | **Chikoo's Brain**: ML, LLMs & RAG | Understand how an AI brain learns, writes, remembers and looks things up, by training one | **Chikoo's Brain**: a model the kid trained, with personality, memory and RAG | BRAIN + "Brain Maker" |
| 3 | **Chikoo's Senses**: Sensors | Learn every sensor; train Chikoo to see, hear and feel using the phone | **Awake Chikoo**: hears "Hey Chikoo", follows your hand, reacts to a shake | SENSES + "Sense Master" |
| 4 | **Chikoo Comes Alive**: Build your robot | Join face + brain + senses into the kid's own working robot; test and ship it | **My Robot**: on the phone (on a stand = a robot), shared with a link | ALIVE + "Robot Engineer" + certificate |

Tags used below: **[V]** video · **[C]** concept card · **[B]** build · **[F]** red→green fix · **[Q]** question · **[CH]** challenge · **[R]** reward

---

### UNIT 1: Chikoo's Face (Build with AI)

**After this unit the kid can:** turn a prompt into a working page · read and tweak 2–3 lines of code · design logos and app mockups with AI · find and fix bugs · publish online and install as an app · work safely with AI agents.

| # | Lesson | What they learn | How they learn it | What we use |
|---|---|---|---|---|
| 1.1 | Your First AI Build | AI can build, not just chat. A page = HTML (bones) + CSS (clothes) + JS (brain) | Watch the demo, tap 3 chips, press Build, see a page appear | Chip Prompt Builder + templates |
| 1.2 | Hack the Code | Read and change 2–3 lines of code | Change a value, watch the page change; fix the red line | Live Code Previewer + Red→Green |
| 1.3 | Prompt Like a Pro | The 5-part builder prompt: Goal, Audience, Style, Content, Rules | Build a prompt chip by chip; fix weak prompts | Chip Prompt Builder + PromptFixer |
| 1.4 | Design Studio | Image prompts (subject + style + colour + layout), logos, mockups, user flow | Pick style and colour to get a logo and avatar; order app screens | Mockup & Image Gallery |
| 1.5 | Mockup to Real | Turning a design into a working page | Build from your mockup, side by side; fix gaps with one-line prompts | Templates + side-by-side preview |
| 1.6 | Make It Alive | A real app = HTML + CSS + JSON (data) + JS (events, state) | Build one Quiz App step by step, write your own question in JSON, play it | Live Code Previewer + Quiz App |
| 1.7 | Bug Hunter | Finding bugs, error messages, describing a bug clearly to AI | Fix red lines, test on a phone-size screen, timed bug hunt | Red→Green Fixer |
| 1.8 | Ship It! | Deploy, hosting, links, installing as an app | Tap Publish, add to home screen, ship v2 | One-tap Publish |
| 1.9 | Meet the Real Tools | Chat AI vs agents (ChatGPT, Claude, Gemini, Antigravity); safety | Approve or reject an agent's steps; catch the unsafe one | Practice Agent |
| 1.10 | **BOSS: Chikoo's Home** | Plan → build → ship | Design, build and publish Chikoo's own site or app | All Unit 1 tools |

**Levels per lesson**
- **1.1** L1: [V] chat AI answers in words vs builder AI makes a page · [C] bones/clothes/brain · [Q] match the parts. L2: [B] 3 chips (topic, colour, vibe) → Build → code types out → page · [Q] which chip changed what · [Q] spot the HTML line. L3: [CH] recreate a target page with chips in 2 tries · [R] Chikoo's screen powers on.
- **1.2** L1: [C] 3-line snippet next to its page · [Q] tap the colour line · [Q] predict what `color: red` changes. L2: [F] eye colour wrong value → fix → green · [B] change greeting text and size live · [Q] fill in the blank. L3: [CH] dark mode by changing only 2 lines · [Q] predict the output before Run.
- **1.3** L1: [V] vague vs specific prompt → 2 different pages · [Q] WhichOutputBetter · [C] the 5-part prompt. L2: [B] build the prompt chip by chip, page improves · [F] weak prompt parts glow red → fix (PromptFixer) · [Q] which part is missing. L3: [CH] recreate a target page with prompt chips only · [Q] RapidFire: 5 prompts, good or bad.
- **1.4** L1: [C] 1 subject in 4 styles (cartoon, 3D, pixel, flat) · [C] image prompt formula · [Q] which prompt made this image. L2: [B] pick subject, style, colour → Chikoo logo and avatar · [B] order 3 app screens into a user flow (SortSequence) · [Q] what does a mockup save you from. L3: [CH] spot 3 problems in a bad mockup (TapCorrectArea) · [CH] keep one style across a set.
- **1.5** L1: [C] describe a design so AI can build it (layout, sizes, colours) · [Q] which description matches. L2: [B] mockup → page, side by side · [B] fix-up chips ("make header bigger", "change only the button colour") · [Q] which prompt changes only one thing. L3: [CH] 3 differences between mockup and page, close each with one prompt.
- **1.6** L1: [V] tap → something happens; score remembered · [Q] event or state (4 cards). L2: [F] 2-line click handler with a red blank → Chikoo laughs · [B] add a score counter · [Q] why does the score reset to 0. L3: [CH] "Tap Chikoo" mini game: set timer and points, beat your best · [R] Chikoo learns to wave.
- **1.7** L1: [C] 3 kinds of break: blank page, looks wrong, button dead · [Q] match symptom → cause. L2: [F] broken line → pick the fix → green · [B] bug-report builder: vague vs exact report · [B] phone-size preview: what breaks. L3: [CH] 3 hidden bugs, timer, no hints · [R] "Bug Hunter" badge.
- **1.8** L1: [C] website vs app; deploy = your page gets a real link · [Q] order the shipping steps. L2: [B] tap Publish → own link · [B] Add to Home Screen → it's an app · [Q] why friends can open it. L3: [CH] change one thing, publish v2, check the link · [R] first live link.
- **1.9** L1: [V] chat AI answers; an agent plans, edits files, runs them · [Q] ToolMatch: which tool for which job. L2: [B] practice agent proposes 5 steps, approve or reject each · [Q] why check an agent's plan. L3: [CH] catch the unsafe step (pasting a password or API key, deleting all files) · [C] "you are the boss of the agent".
- **1.10** L1: [B] plan: purpose, 3 screens, style. L2: [B] build design + page + 1 interactive feature · [F] fix the bug that sneaks in. L3: [B] publish and share · [R] FACE unlocked + "Builder" badge.

---

### UNIT 2: Chikoo's Brain (ML, LLMs & RAG)

> **Replaced (31 Dec 2026).** Unit 2 now follows `docs/world2-unit2/SPEC_V2.md`: 11 lessons, 120 screens, one assistant built step by step
> (Meet the LLM, Tiny Chikoo-GPT, Connect Your First AI, Chatbot, Personality, Control, Memory, Knowledge Base, RAG, Fix & Protect, Boss).
> How to build a lesson: `docs/world2-unit2/BUILD_GUIDE.md`. Code: `src/features/world2/brain/`. Played from `/test` only; not in the database.
> **Still to place:** training vs testing, biased data, neurons and weights from the old list below. The spec leaves them for "Unit 3", which is Senses here.
> The old 10-lesson list is kept for reference.

**After this unit the kid can:** know when to use rules vs learning · train and test a model · spot bad and biased data · see how LLMs pick the next word · train a tiny language model · build a brain that answers from notes (RAG).

| # | Lesson | What they learn | How they learn it | What we use |
|---|---|---|---|---|
| 2.1 | Rules or Learning? | Fixed rules vs a brain that learns from examples | Write rules that break on a new fruit; give photo examples and the model learns | Mini Trainer (Teachable Machine style) |
| 2.2 | Mugging Up vs Understanding | Training vs testing, accuracy, overfitting | Split cards into train and test, train, read the accuracy | Mini Trainer + score meter |
| 2.3 | Garbage In, Garbage Out | Data quality, bias, fairness | Biased data → answers go red; balance the data → green | Mini Trainer + Red→Green |
| 2.4 | Inside Chikoo's Brain | Neurons, weights, layers, error (loss) | Move weight sliders; watch the error meter drop | Neural Net Playground |
| 2.5 | The Next-Word Game | LLMs predict the next word-piece (token) | Guess the next word, see probability bars; split sentences into tokens | Probability Bars + Tokenizer |
| 2.6 | Train a Tiny Chikoo-GPT | Training on text, temperature, hallucination | Write 15 Chikoo lines, train on the phone, turn the creativity knob | Tiny LLM Trainer (on phone) |
| 2.7 | Tiny vs Giant | Model size, pretraining, fine-tuning vs prompting | Pick the right approach for 4 situations | Sort & match cards |
| 2.8 | Personality & Memory | System prompt (rulebook), context window (backpack) | Persona chips change the chat; old messages fall out of memory | Persona Chats (pre-written) |
| 2.9 | The Meaning Map | Vectors, embeddings, semantic search, vector DB | Drop sentences on a map; search by meaning, not spelling | Meaning Map (pre-computed) |
| 2.10 | **BOSS: Open-Book Brain** | RAG: chunk → find → answer, grounding, sources | Write Chikoo's diary, ask, see the note used and its source | RAG Notebook |

**Levels per lesson**
- **2.1** L1: [C] rule-Chikoo breaks on a new fruit; learning-Chikoo learns · [Q] rules or learning: spam filter, calculator, face unlock. L2: [B] write 3 rules to sort fruits, watch them break · [B] give 10 examples, model learns · [Q] why learning won. L3: [CH] RapidFire: 6 apps, rules or ML.
- **2.2** L1: [C] the student who mugs up fails a new paper = overfitting · [Q] which data is kept for the test. L2: [B] split into train and test piles, train, see accuracy · [Q] what 80% means. L3: [CH] 100% on train, 40% on test: what happened? fix it.
- **2.3** L1: [C] trained only on red apples → says a green apple isn't an apple · [Q] spot the biased dataset. L2: [B] biased data → wrong answers red · [F] add balanced data → green. L3: [CH] fairness check on a "best player" picker: what data is missing.
- **2.4** L1: [V] a neuron is a tiny voter, a weight is trust in a clue (links back to World 1 Unit 4) · [Q] what a bigger weight means. L2: [B] weight sliders in a 3-neuron net, error meter drops · [Q] order the loop: guess, check, adjust. L3: [CH] get the error under the target in 5 moves.
- **2.5** L1: [B] guess-the-next-word, then the AI's probability bars · [C] LLMs go one word-piece at a time. L2: [B] tokenizer playground · [Q] how many tokens. L3: [CH] build a sentence from the probability bars · [Q] why "unbelievable" splits.
- **2.6** L1: [C] a model only knows what it has read · [Q] a model trained on cricket news talks about? L2: [B] write 15 Chikoo lines → train on the phone → generate · [B] creativity knob (temperature) from boring to wild. L3: [CH] make it say something false confidently = hallucination · [Q] how to catch it.
- **2.7** L1: [C] your model vs GPT, to scale · [Q] what makes giants smart (data, size, compute). L2: [B] prompting vs fine-tuning vs training from scratch for 4 situations · [Q] sort by cost and time. L3: [CH] a startup with ₹0: which approach and why.
- **2.8** L1: [C] system prompt = rulebook, context window = memory backpack · [Q] what belongs in a system prompt. L2: [B] persona chips change the same chat · [B] the backpack fills and old messages fall out. L3: [CH] fix a persona that breaks its rules · [Q] why Chikoo forgot your name.
- **2.9** L1: [C] similar meanings sit close on a map · [Q] which word lands nearest "happy". L2: [B] drop sentences, search by meaning vs exact words · [Q] what a vector database stores. L3: [CH] find the odd one out.
- **2.10** L1: [C] closed-book vs open-book exam = plain LLM vs RAG · [Q] order the steps: cut, map, find, answer. L2: [B] write Chikoo's diary, ask questions, see the matching note highlighted with its source. L3: [CH] ask something not in the diary → Chikoo must say "I don't know"; fix the made-up answer · [R] BRAIN unlocked + "Brain Maker".

---

### UNIT 3: Chikoo's Senses (Sensors & perception)

To be brainstormed in more detail after the Units 1–2 pilot. Current plan:

| # | Lesson | Learn / build | Uses |
|---|---|---|---|
| 3.1 | Sense, Think, Act | The robot loop, sensors, input/output, sampling; live sensor dashboard | Sensor Dashboard |
| 3.2 | How Chikoo Sees | Pixels, RGB, resolution; colour mixer, tap a pixel to see its numbers, guess an 8×8 image | Pixel/RGB tool |
| 3.3 | Chikoo or Aloo? | Image classification: class A and B photos → train → test → confidence; background-bias trick | Teachable-Machine Trainer (TF.js MobileNet + KNN, on phone) |
| 3.4 | Follow My Hand | Classify vs detect; hand tracking; rock-paper-scissors vs Chikoo | Hand tracking (on device) |
| 3.5 | How Chikoo Hears | Sound waves, frequency, spectrogram; live visualiser | Sound visualiser |
| 3.6 | Hey Chikoo! | Sound classifier (clap/snap/silence) + wake word; a background class cuts false alarms | Sound Trainer (TF.js speech-commands) |
| 3.7 | Listen & Talk | Speech-to-text → brain → text-to-speech; pick a voice and language | STT/TTS |
| 3.8 | Shake, Tilt, Touch | Accelerometer, gyroscope, proximity; shake to wake, tilt for dizzy, cover to sleep | Sensor Dashboard |
| 3.9 | Where Am I? | GPS, ultrasonic, LiDAR, radar, sensor fusion; self-driving car puzzles | Puzzle screens |
| 3.10 | **BOSS: Chikoo Wakes Up** | All senses together + privacy and permissions | All Unit 3 tools |

### UNIT 4: Chikoo Comes Alive (Build your own robot)

To be brainstormed in more detail later. Current plan:

| # | Lesson | Learn / build |
|---|---|---|
| 4.1 | Robot Anatomy | Sensors, brain/controller, actuators, power; label Chikoo, a Mars rover, a robot vacuum |
| 4.2 | Make Chikoo Move | Outputs (screen, speaker, vibration, lights): emotions, dances; link input → output |
| 4.3 | Chikoo's Moods | State machine: sleeping → awake → talking; [F] fix a "stuck awake" missing arrow |
| 4.4 | Chikoo Uses Tools | Agents and function calling: timer, calculator, reminder; multi-step plans |
| 4.5 | Design Your Robot | Purpose, user, 3 features, personality, mockup (study buddy, pet, guard…) |
| 4.6 | Build It | Connect face (U1) + brain (U2) + senses (U3) + tools into one app; [F] fix a broken connection |
| 4.7 | Test Like an Engineer | Test cases, edge cases (mic off, dark room, no internet), safe fallbacks |
| 4.8 | Safe & Kind Robots | Robot rulebook, safe vs unsafe actions, tricky scenarios |
| 4.9 | Ship Your Robot | Publish, install, phone on a stand = a robot; v1 → v2 + changelog |
| 4.10 | **BOSS: Showcase Day** | 30-sec demo, screen recording, share · certificate + "Robot Engineer" |

---

## 5. What we have to build (the engine)

Existing question types to **reuse**: TapRightAnswer, MatchPairs, SortSequence, FillInBlank, PromptFixer, WhichOutputBetter, RapidFire, PromptBattle, StepDebugger, ToolMatch, TapCorrectArea (in `src/components/exercises/`).

**New** pieces:

| # | Piece | What it does | Used in |
|---|---|---|---|
| 1 | **Live Code Previewer** | 2–3 lines of code on top, the page live below (sandboxed iframe `srcdoc`, offline). Edit a value → instant update. | 1.2, 1.6, 4.6 + code screens |
| 2 | **Chip Prompt Builder** | Chip rows → the prompt text writes itself → code "types out" → a pre-built result. Keyword match for free typing. | 1.1, 1.3, 1.5, 1.10, 2.8 |
| 3 | **Red → Green Fixer** | Highlights a wrong line or weak prompt part in red with a hint; correct fix → green + sound + confetti. Max 3 lines. | all units |
| 4 | **Template Library** | 10–12 pre-built variants per build (section 6) | U1, U2, U4 |
| 5 | **Mockup & Image Gallery** | Pre-made logos, avatars, app-screen mockups per style × colour × subject | 1.4, 1.5 |
| 6 | **Teachable-Machine Trainer** | Class A/B photos (camera, upload or starter pack) → train on phone → test with a confidence bar. Same engine for sounds. | 2.1–2.3, 3.3, 3.6 |
| 7 | **Neural Net Playground** | Weight sliders + error meter | 2.4 |
| 8 | **Tiny LLM Trainer** | n-gram model in plain JS trained on the kid's lines; probability bars; temperature slider; tokenizer | 2.5, 2.6 |
| 9 | **Meaning Map + RAG Notebook** | A ~60-word embedding map worked out in advance; a diary with highlighted notes and the source | 2.9, 2.10 |
| 10 | **Sensor Dashboard** | Live camera, mic, accelerometer, gyroscope, proximity, hand tracking | Unit 3, 4 |
| 11 | **Practice Agent** | Scripted agent: the kid approves or rejects steps and catches the unsafe one | 1.9, 4.4 |
| 12 | **One-tap Publish** | Saves the kid's page to Supabase storage → a live link; PWA "Add to Home Screen" | 1.8, 4.9 |
| 13 | **Concept Video player** | 1 Mr Chikoo video per lesson (Level 1) | all lessons |
| 14 | **My Chikoo Upgrade Meter** | A saved robot (per-student Supabase row) that gains a part per unit | all units |

**Gamification:** XP per screen · Chikoo upgrades per unit · boss projects · red→green wins · badges (Builder, Bug Hunter, Brain Maker, Sense Master, Robot Engineer) · hooks into the existing streak and XP leaderboard · timed "beat your best" challenges · a showcase of live links and demo videos.

---

## 6. Template library (minimum variants)

| Build | Variants | How the variety is made |
|---|---|---|
| First AI page (1.1) | 12 | 4 topics × 3 vibes; colour chips restyle each → 36+ looks |
| Prompt ladder (1.3) | 12 | 3 topics × 4 quality steps (vague → pro) |
| Logos & avatars (1.4) | 12 | 4 styles × 3 colours |
| App mockups (1.4–1.5) | 10 | 10 three-screen sets (game, study, pet, music…) |
| Mini game (1.6) | 3 games | Tap Chikoo, catch the cookie, memory flip (timer and points settings) |
| Bug hunts (1.7, 4.6) | 12 | short broken snippets, each with one red line |
| Chikoo's Home boss (1.10) | 12 | 4 layouts × 3 themes + section chips |
| Agent scripts (1.9, 4.4) | 6 | each with one unsafe step |
| Persona chats (2.8) | 10 | 10 personas × pre-written replies |
| RAG diaries (2.10) | 3 | 3 diaries × 10 questions incl. "not in the diary" traps |
| Meaning map (2.9) | ~60 words | positions worked out in advance |
| Robot designs (4.5) | 8 | study buddy, pet, guard, coach, DJ, chef, planner, storyteller |

---

## 7. Videos: how to make a World 2 lesson video

**Reference video (current): `reels/w2_video/W2 Unit 1 Lesson 1 - v5 real-world.mp4` (67 s)**, scenes in `w2l1e.py` (it reuses helpers from `w2l1.py` and transitions from `w2l1d.py`), voice `src/voice/w2_l1e.json` → `audio/w2_l1e/`. Older: v4 `w2l1d.py` (gimmicky story, rejected), v3 `w2l1c.py`. Every new World 2 video should look, sound and move like it. Watch it before starting.

### 7.1 Rules (agreed with Ansh)
1. **1 concept video per lesson**, shown at the start of Level 1. About 45–75 s (Lesson 1 is 72 s because it explains HTML, CSS and JS with 2 examples each; simpler lessons should be shorter).
2. **Vertical 1080×1920, 30 fps, H.264 + AAC**, made for the phone, like all MR Chikoo lesson videos.
3. **Mr Chikoo is the teacher**, and only the **canonical Chikoo** appears: blue otter, red hoodie, black headphones with the otter logo, brown backpack. Use the full-body poses in `reels/assets/w2_poses/cut/`. **Don't** use the hat/cap/antenna/grad-cap bust poses (q_mascots) or the old `auth_mascot`.
4. **Chikoo's voice:** Gemini TTS, voice **Puck**, Hinglish in Latin script, made only with `reels/scripts/chikoo_voice.py`. **Models:** voice `gemini-3.1-flash-tts-preview` with a direction like "friendly Indian school teacher, natural Hindi accent" (the cheap lite TTS sounded foreign, so it was rejected); images use the cheapest `gemini-3.1-flash-lite-image`. Make all lines of one video with the same model, so the voice doesn't change mid-video.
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

### 7.6 v4 style = the standard now (story + motion graphics)
- **Story with a goal and a clock:** "Jadoo ka birthday 1 minute mein!" A 60→0 timer in the top-right runs the whole video and turns green ("OK!") at the payoff. Every lesson video should have a small mission like this.
- **Explain on Chikoo himself:** HTML = X-ray scan showing his skeleton = the page's skeleton (`p_xray`); CSS = a code line makes his hoodie pink (`*_pink` poses, recoloured in code) and makes him BIG; JS = his brain glows, a tap starts DANCE MODE.
- **A mistake + fix:** "OOPS!" (red screen, shake, boing) → change one line (red → green) → "PERFECT!".
- **A viewer moment:** "Guess karo…" with a giant "?" and a 3-2-1 countdown, then the reveal.
- **Transitions between every scene** (`TRANS` list in `w2l1d.py`): zoom-in + white flash, whip slide with speed lines, yellow circle wipe, diagonal colour bars. Plus a slow camera drift in every scene, punch-ins, stamps (`stamp()`), shakes and flashes.
- **Music:** `w2_video/music_w2.wav` (an upbeat 118-bpm loop made in code, no API) at volume 0.16 under the voice (`m.BEDFILE`, `m.BEDVOL`).
- **No Gemini needed for these effects:** pink hoodie = hue-shift of an existing pose; X-ray = edge glow + drawn bones; panic = shake + sweat drops; dance = alternate poses + hop + music notes.
- **Don't use the lite TTS:** `gemini-3.8-flash-lite-tts` reads the "Say this…" direction aloud, and without it the accent sounds foreign. Use `gemini-3.1-flash-tts-preview` with a `how` that includes "natural Hindi accent".

### 7.7 Scripting rules (learned from Ansh's feedback on v4 → v5)
- **Explain with real-world examples kids use daily** (YouTube, Instagram, Amazon, Swiggy…). Say the brand names in the voice, but draw **generic look-alike apps** (no real logos or brand designs).
- **One concrete object, layer by layer:** v5 takes a shopping product page and shows HTML (what's on it: name, photo, price, button, with tag labels) → plain HTML-only version ("Bilkul plain!") → CSS lines styling it (colours/layout, big price, yellow button) → JS (Add to Cart → cart 0→1). Each concept = a visible **before → after**.
- **Then 1–2 quick extra examples** (Instagram heart, YouTube like = JS) and a **3-word recap** (HTML = kya hai, CSS = kaisa dikhe, JS = kya kare).
- **Tie back to AI** at the end (prompt → code → page), then "Tumhari baari".
- **No gimmicks that don't teach** (X-ray, hoodie colour, dancing, fake timers). Chikoo is only the host in the corner.
- **Show the script table to Ansh and get a yes before making the voice.**

### 7.5 Lesson 2 (Hack the Code): to do next
An older 16:9 silent version exists (`docs/world2-video/Lesson 2 - Hack the Code.mp4`). Remake it with this pipeline. Ideas: 3 lines of code next to the page; zoom onto the eye-colour line; dashed arrow to Chikoo's eyes; white → red, live; "whiet" typo turns the line red and the eyes vanish, then the fix turns it green; dark-mode challenge in 2 lines.

---

## 8. Constraints & decisions to remember

- **CLAUDE.md:** no Gemini or other paid API with the `.env` keys, **except** (standing OK from Ansh) Chikoo's voice via `chikoo_voice.py` and **Chikoo-only poses** via `gen-art.mjs`. Other art: reuse or edit existing assets, or ask Ansh.
- **The phone is the robot.** No hardware. (An optional micro:bit/ESP32 track was discussed but not decided.)
- **Privacy:** camera, mic, photos and voice stay on the device; **no face recognition** of people (objects and gestures only).
- **Android WebView** (`Webview_Chikoo/`) needs camera and mic permission handling for Unit 3; speech-to-text in WebView is unreliable.
- **Real AI tools have age limits** (13+/18+), so outside-the-app steps are "with a parent"; inside the app everything is the practice version.
- **Content style:** kid-friendly (11–15), Indian English is fine; Chikoo = he, Jadoo = she, Minkuu.

## 9. Existing World 2 in the database (old, theory-only)

The live DB currently has World 2 **"Understand Modern AI"**: 4 units, 36 lessons, 415 screens, all theory (how AI learns, data/bias, generative AI, prompts, hallucination, tokens, context, vectors, embeddings, semantic search, RAG). Audit: `docs/WORLD2_CONTENT_AUDIT.md` (problems: the correct answer is always option 1, 136 questions without explanations, ~12 screens that can't be graded, no audio). Fix brief: `docs/WORLD2_FIX_HANDOFF.md`. Data: `world2-audit/`.

**Plan:** the new World 2 replaces it. The old topics are not lost: they become the "Get it" content inside the new lessons (mostly Unit 2; prompts → 1.3–1.5). Not yet decided: whether the old content is merged in or moved to World 3.

**DB rules (from the fix handoff):** never change lesson, screen or module ids; don't use the admin JSON import; `module.description` is metadata; tables `worlds`, `modules`, `lessons(challenges jsonb)`, `lesson_screen_audio`.

## 10. Build order

1. **Phase 1:** engine (Live Code Previewer, Chip Prompt Builder, Red→Green Fixer, templates, Publish) + Unit 1, then **pilot Unit 1 with a small group of kids**.
2. **Phase 2:** Unit 2 (Mini Trainer, Neural Net, Tiny LLM, Meaning Map, RAG Notebook).
3. **Phase 3:** Unit 3 (image and sound trainers, Sensor Dashboard, camera and mic in the Android app).
4. **Phase 4:** Unit 4 (module connector, moods editor, tools, Showcase + certificate).

**Content needed:** 40 Mr Chikoo concept videos (lessons 1.1 and 1.2 done) · image sets for logos, avatars and mockups · Robot Chikoo art for the 4 upgrade stages · starter photo and sound packs.

## 11. Open questions

- Merge the old World 2 theory into the new lessons, or move it to World 3?
- Optional hardware track (micro:bit/ESP32)?
- ~~One-tap publish on our domain vs GitHub Pages/Netlify?~~ **Decided:** we host (real Publish link), GitHub/Vercel are explained only. See 12.4.
- Units 3 and 4 in detail: to brainstorm (Ansh plans to use Claude Code).

---

## 12. Unit 1 build status + handoff for Lessons 1.7 and 1.8

**Start here in a new chat.** "Build Lesson 7 and 8" means: follow 12.3 and 12.4 below, using the rules in 12.2.

### 12.1 Status (17 Dec 2026)

World 2 is built as an **admin-only draft world**: World 4 in the DB, module `w4_u1_face`, lessons `les_w4u1l1` to `les_w4u1lN` (order_index 0, 1, 2…). Branch `Deployment`; preview at `/test` (section "World 4 · Build Your Own Robot (admin draft)").

| # | Lesson | DB id | File | Status |
|---|---|---|---|---|
| 1.1 | Your First AI Build | les_w4u1l1 | `src/features/world2/lessons/u1l1.json` | done |
| 1.2 | Hack the Code | les_w4u1l2 | `u1l2.json` | done; kids **type** every code fix (no option buttons) |
| 1.3 | Prompt Like a Pro | les_w4u1l3 | `u1l3.json` | done; AI prompt rater (`/api/w2/rate-prompt`) with a self-check fallback |
| 1.4 | Design Studio | les_w4u1l4 | `u1l4.json` | done; kid draws their own mockup (`w2_mockup_draw`) |
| 1.5 | Mockup to Real | les_w4u1l5 | `u1l5.json` | done; send mockup to AI → fix the mismatches |
| 1.6 | Make It Alive | les_w4u1l6 | `u1l6.json` | done; **one Quiz App built step by step** (HTML → CSS → JSON → JS event → JS state → bug → play). The kid writes their own question in JSON (`w2_quiz_app`, saved in localStorage `w2_my_quiz_v1`, see `src/features/world2/myQuiz.ts`); live pages show it through `%MYQ%` / `%MYA%` / `%MYW%` placeholders |
| 1.7 | Bug Hunter | les_w4u1l7 | `u1l7.json` | done; `w2_bug_hunt` (3 hidden bugs, 60 s); card-width goal is 200px (the preview phone is ~234px wide, so 300px would still overflow) |
| 1.8 | Ship It! | les_w4u1l8 | `u1l8.json` | done; `w2_project_maker` + `w2_publish`, `projectKit.ts`, table `w2_projects` (applied), `/p/:slug`, `/showcase` with admin Review tab |
| 1.9 | Meet the Real Tools | les_w4u1l9 | `u1l9.json` | done; `w2_agent_sim` (`W2AgentSim.tsx`, modes build / ship / safety): prompt → coding agent (Claude Code, Antigravity, Cursor, Copilot) → GitHub → Vercel → link; safety challenge with 2 unsafe steps |
| 1.10 | BOSS: Chikoo's Home | les_w4u1l10 | `u1l10.json` | done; `w2_home_builder` (plan / build / badge), boss-only template `home` in `projectKit.ts`, own draft `w2_my_home_v1`, `w2_publish` with `draftKey`; Builder badge in `w2_badges_v1` |

### 12.2 How a World 2 screen / lesson is built (rules)

- **Screen contract:** every W2 screen component is `({ config, isChecked, onSelect })` and calls `onSelect(true|false)` **once**. Config shape goes in `src/features/world2/w2Types.ts` (or exported from the component).
- **Wiring** in `src/components/LessonSession.tsx`: (1) import, (2) add the type to `W2_SELF_CHECK_TYPES`, (3) add it to the `correct = optionToUse === true` case list, (4) add a render case `<X key={currentChallenge.id} config={(currentChallenge as any).<key>} isChecked={isChecked} onSelect={handleSelect} />`.
- **Preview list:** add the lesson to `src/features/world2/W2LessonPreview.tsx` (`{ label: 'Unit 1 · Lesson N: …', data: u1lN }`).
- **Reusable screen types:** `visual_lesson_screen` (concept), `c1_multiple_choice`, `c9_true_false`, `c4_concept_matcher` (pairs), `c7_sequence_builder` (steps + correctOrder), `w2_code_fix` (typing mode: `badWord` + `answers`), `w2_live_edit` (tap token, type value: `input: color|size|number|text`, optional `goals`), `w2_quiz_app` (mode json/play), `w2_robot_boot` (`{part:'face', step, total:10, message}`).
- **Live pages are real:** `liveDoc(base, lines)` in `src/features/world2/liveCode.ts`. A typo really breaks the page, so bugs must be real browser bugs (e.g. `<buton>`, `background: orang;`, `start.onclik`).
- **Kid UX:** phone-width column (375px); tap targets ≥ 30px; typing boxes start empty, except code-fix boxes (`w2_code_fix`, `w2_bug_hunt`), which start with the broken word so the kid just fixes the spelling (Ansh, 17 Dec 2026); hint after a miss, "It starts with…" after 2 misses; short English sentences, emoji OK; Chikoo stays in every lesson.
- **Lesson JSON top level:** `id, module_id: "w4_u1_face", title, description, difficulty: "Easy", xp_reward: 100, order_index, challenges[]`. Screen ids `w4u1lN_s01…`. Vary the position of the right MCQ answer.
- **DB update:** Python script reading `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` from `.env` (never print the key). **New lesson row = POST** with all columns (`/rest/v1/lessons?on_conflict=id`, `Prefer: resolution=merge-duplicates`); **existing row = PATCH** `?id=eq.les_w4u1lN` (a partial POST returns 400).
- **Checks:** typecheck `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit -p .` (takes ~10 min: run in the background). Play every screen on localhost `/test` in a 375×812 viewport (dev server name `dev`, port 3000). The phone preview iframe is sandboxed: to test the page code, build it with `liveDoc` in a separate test iframe.
- **Server changes:** routes go in `server_w2.ts` (`registerW2Routes` in `server.app.ts`). Vercel build runs `vite build && npm run build:api`.
- **Commits:** stage only your own files (Ansh has many unrelated uncommitted files), trailer `Co-Authored-By: …`, push to `Deployment`, give Ansh the `/test` link.

### 12.3 Lesson 1.7 "Bug Hunter 🐞": the kid breaks nothing, finds everything

**Story:** the kid's own **Quiz App from 1.6** has bugs (live pages use `%MYQ%`, so it is THEIR question). Bugs are normal; real coders fix them every day.

**Screens (~10):**
1. `visual_lesson_screen` "Bug Hunter 🐞": the 3 kinds of break, each tied to a builder: 😶 *something missing* → HTML · 🎨 *looks wrong* → CSS · 💤 *button does nothing* → JS. Highlight box: "Look → Guess the builder → Fix → Test".
2. `c4_concept_matcher`: symptom → builder (e.g. "No Start button on the screen" → HTML, "Button is grey, not orange" → CSS, "Tap Start, nothing happens" → JS).
3. `w2_code_fix` HTML bug: `<buton id="start">Start Quiz</button>`, badWord `buton`, answers `["button"]` (the browser shows plain text, no button).
4. `w2_code_fix` CSS bug: `button { background: orang; }`, answers `["orange"]` (button stays grey).
5. `w2_code_fix` JS bug: `start.onclik = show;`, answers `["onclick"]` (Start does nothing).
6. `c1_multiple_choice` **bug report**: "Your Start button is dead. Which message helps the AI fix it fastest?" Options: "It's broken 😡" / "When I tap Start, nothing happens. My code: start.onclik = show;" / "Fix my app pls". Explanation: a good bug report = what you did + what happened + the code.
7. `w2_live_edit` **phone-size bug**: `.card { width: 600px; }` makes the card overflow the phone. Kid types a smaller width. Needs a new goal option `{ edit: 0, max: 300 }` in `W2LiveEdit` (today goals only support `min`): add `max`.
8. **NEW `w2_bug_hunt`** (the crazy one): 6–7 lines of the Quiz App with **3 hidden bugs, no red marks**, a 60 s timer, live phone preview.
   - Tap a line you think is broken. If it is a bug, it turns red and an inline box opens to type the fix. If it is not a bug, it shakes and costs −5 s.
   - Fix all 3 → confetti + "Bug Hunter" badge. Time up → "Try again" (new run).
   - Fail only after 2 lost runs, and then show the 3 bugs.
   - Config: `{ levelTag, base, lines, bugs: [{ line, bad, answers[] }], time }`.
9. `c9_true_false`: "Even pro coders make bugs every day." → True.
10. `w2_robot_boot` step 7: "Bugs can't stop me now! 🐞🔨".

### 12.4 Lesson 1.8 "Ship It! 🚀": every kid ships THEIR OWN project, with a real link

**Decisions (Ansh, 17 Dec 2026):**
- Kids do **not** make GitHub or Vercel accounts (GitHub is 13+). We **explain** GitHub (📦 code cupboard), Vercel (🚀 shop that gives a link) and Link (🔗 address), and say MR Chikoo itself is built this way. The **Publish button is real**: we host the pages on our own domain.
- Every kid builds a **different project** from a template, with their own design. Not everyone ships the same quiz.
- A public **Showcase** page shows what kids built (counter + gallery). **Ansh approves** every project before it appears there.
- **Profile allowed:** name, age, a short hobby, their dream. **Never allowed:** phone number, email/Gmail, home address, school name, links. A filter blocks these on the client AND the server.

**Templates** (one engine: HTML/JS = template, CSS = design, JSON = kid's content):

| Template | Kid fills in |
|---|---|
| 🧠 Quiz App | up to 5 questions (the 1.6 question comes in first), topic |
| 🐶 Fan / Pet Page | who (pet, hero, sport), 3 fun facts, a ❤️ Like button |
| 🎂 Greeting Card | to whom, message; tap → confetti |
| 🎮 Tap Game | hero emoji, seconds, target score |
| 🌟 All About Me | 3 things I love (uses the profile, no personal info) |

**Design:** about 8 colour themes (or type a colour, as learned in 1.2), 3–4 fonts, a sticker or emoji, the project title (e.g. "Aarav's Dino Quiz 🦖"). Footer on every page: "Made by Aarav, 11 · Loves cricket · Dream: astronaut 🚀 · Built with MR Chikoo 🦦".

**Screens (~11):**
1. `visual_lesson_screen` "Ship it! 🚀": your app lives only on your phone; to share it you need a link. 📦 GitHub → 🚀 Vercel → 🔗 Link.
2. `c7_sequence_builder`: Write code → Save to GitHub → Vercel builds → Share the link.
3. `c4_concept_matcher`: GitHub / Vercel / Link / Home-screen icon → their jobs.
4. **NEW `w2_project_maker` step `pick`**: 5 big template cards + fill in the content, with a live phone preview.
5. `w2_project_maker` step `design`: theme, font, sticker, title.
6. `w2_project_maker` step `me`: name, age, hobby, dream, with the PII filter ("No phone numbers or emails! Keep it safe 🔒").
   - Steps 4–6 share one localStorage draft `w2_my_project_v1`.
7. **NEW `w2_publish`**: a crazy launch.
   - 3-2-1 countdown, rocket, steps light up: "📦 Saving your code (GitHub)… 🚀 Building (Vercel)… 🔗 Link ready!"
   - Shows the real link card: Copy, Open, Share (`navigator.share`) and a QR code (`qrcode` is already in package.json).
   - "Add to Home Screen" how-to.
   - Toggle "Send to Chikoo Showcase 🌟 (we check it first)".
   - If publishing fails or the kid is not logged in: friendly error, and the lesson can still continue.
8. `c1_multiple_choice`: "Your friend in another city opens your link. Why does it work?" → "It's on the internet now, not only on my phone".
9. `w2_publish` with `{ update: true }`: change one thing (title or colour) → "Ship v2" → same link, `v2` badge.
10. `c9_true_false` or MCQ about safety: "Should you put your phone number on your app?" → No.
11. `w2_robot_boot` step 8: "I'm LIVE on the internet! 🌍".

**Backend to build:**
- **Table `w2_projects`:**
  - `id uuid pk`, `slug text unique` (8 random chars), `user_id uuid`;
  - `template text`, `title text`, `data jsonb` (theme + content + maker);
  - `status text` (`private | pending | approved | rejected | removed`), `likes int default 0`, `version int default 1`;
  - `created_at`, `updated_at`.
  - RLS on with **no** public policies: only the server (service role) reads and writes.
- **Shared renderer** `src/features/world2/projectKit.ts`: types, templates, themes, `renderProjectHtml(project)` and `findPersonalInfo(text)`. The client uses it for the live preview, the server for the real page. Escape every kid string (no raw HTML from kids, ever).
- **Routes in `server_w2.ts`:**
  - `POST /api/w2/publish` (logged-in, rate-limited): validate, PII check, create or update (owner only), `version+1`, optional `showcase: true` → `status='pending'`. Returns `{ slug, url, version }`.
  - `GET /p/:slug`: the kid's page as a full HTML page, plus `/p/:slug/manifest.json` (Add to Home Screen). Add a Vercel rewrite `{ "source": "/p/(.*)", "destination": "/api/index" }` **before** the catch-all. Removed or rejected pages show "This app is resting 💤". The site already sends `X-Robots-Tag: noindex`.
  - `GET /api/w2/showcase`: approved projects (newest / popular, filter by template) + total published count.
  - `POST /api/w2/like/:slug`: rate-limited.
  - `GET /api/admin/w2/projects?status=pending` and `POST /api/admin/w2/projects/:slug/status` (admin only: `/api/admin` already checks `profiles.is_admin`).
- **Showcase page** `/showcase` (route in `src/App.tsx`, lazy-loaded):
  - Big counter "🚀 N apps built by Chikoo kids!" and a card grid with a mini preview, title, template badge, "by Aarav, 11" and ❤️.
  - Filter chips and Popular/New. Tap a card → opens `/p/:slug`. A "Build yours" button → the lesson.
  - **Admin tab "Review" (Ansh):** pending list with a preview, Approve / Reject / Remove.
  - No comments (bullying risk): only ❤️.
- Later (not in 1.8): "Remix" button; parent setting "show my child's projects in the Showcase: yes/no".
