# World 1 · AI Explorer: content audit

Source: `ai_explorer_units.json` (matches the live DB exactly: 4 units, 32 lessons, 488 screens).
Screen numbers below are `unit.lesson sN` = Nth screen of that lesson, in order.

Severity: 🔴 broken in the app · 🟠 wrong or confusing content · 🟡 quality / polish

---

## 1. The biggest problems (fix these first)

| # | Sev | Problem | Where |
|---|---|---|---|
| A | 🔴 | **Timeline sort (c6) is broken.** The data stores the steps in `items`, but the player reads `steps`, so the student sees an empty list. Grading then compares string ids with the numeric `correctOrder` `[0,1,2,3]`, so it can never pass. Even after that is fixed, the items are saved already in the correct order and nothing shuffles them, so the answer would be pre-solved. Fix this in code (`LessonSession.tsx`: map `items`→`steps`, compare by index, shuffle). | 2.2 s13, 2.3 s15, 2.4 s12, 2.7 s12, 2.8 s12 |
| B | 🔴 | **Old brand "Aibo" shows on screen.** When a content screen's body is empty, the app falls back to `explanation.text`, which is the placeholder "Aibo says: Perfect observing logic!". 60 screens contain this text; on the ones below it is what the student actually sees. | 3.1 s12, 3.2 s12, 3.3 s4 s12, 3.4 s12, 3.5 s12, 3.6 s4 s12, 3.7 s12, 3.8 s4, 4.1 s19, 4.6 s18 |
| C | 🔴 | **Empty sentence-builder.** It has no target, no chips and no distractors, so the student cannot answer it. | 2.5 s13 |
| D | 🔴 | **Empty or junk screens.** `"_"`, `"next"`, `"ㅤ"` (invisible character), or blank screens with no image. | 1.3 s13 (`_`), 3.3 s13 (`next`), 3.8 s12 (`ㅤ`), 4.7 s18 (blank), 4.4 s14 (no heading) |
| E | 🟠 | **Unit 3 is an unfinished template.** All 8 lessons follow the same skeleton: every quote is "Let's check." / "Wait... what?". The correct MCQ answer is the definition copied word for word, so it is easy to spot. The same 3 distractors are used in all 8 lessons ("It is only a visual effect inside an app."), with filler questions such as "Use Stale Data for the relevant task". The "tools" are not real products: "Live weather", "Multi-model AI platforms", "Test datasets". Each lesson has only 5 questions, and about 1 of them is real. **Needs a full rewrite.** | 3.1 – 3.8 |
| F | 🟠 | **The c16 "eliminate wrong" convention is mixed.** The mechanic is that the student crosses out every option with `isCorrect:false`. Every question is worded "Which is NOT…?". In some screens the NOT-answer is kept (the student crosses out the good ones); in others the NOT-answer is the one crossed out. Same wording, opposite action. | Answer kept: 1.1 s7, 1.5 s9, 1.6 s9, 1.8 s8, 2.3 s12 · answer crossed out: 1.3 s10, 1.4 s9 |
| G | 🟠 | **The explanation is about a different question** (the roast scripts were generated for another question). | 1.1 s7 (talks about face filter/alarm clock), 1.1 s13, 1.1 s14 (Computer Vision/NLP, not the pairs), 1.2 s10, 1.2 s11 (architect 3D model/cricket), 1.3 s9 (integer/boolean/string), 1.3 s10 (rain/animals), 1.6 s9 ("backpack colour", which is not an option), 2.1 s3 (defines signal as "transmitted… in a dark cave" before the cave appears) |
| H | 🟠 | **Wrong question type.** An MCQ was saved as fill-in-blank (no `[BLANK]`), or a fill-in-blank was saved as eliminate. | 1.2 s10, 1.6 s4 (MCQ as c2), 1.5 s13 (complete sentence; the answer gets appended → "learn better Patterns"), 1.7 s14 (c16 used as a fill-blank) |
| I | 🟠 | **Opinion or story polls are graded right/wrong.** | 1.1 s16 (what's in the box?), 1.2 s17 (whose voice?), 1.8 s16 ("No" / "Maybe later" marked wrong) |

---

## 2. Unit-by-unit, lesson-by-lesson

### Unit 1 · How AI Learns (strongest unit, but has the most copy errors)

**1.1 The Bus Ride**
- 🟠 s7: typos "answering to questions", "Burhsing teeth", "Write story". The explanation doesn't match the question (see G). The c16 convention issue (F) applies here too.
- 🟠 s13: the question is just "Build the Sentence" with no prompt. The target "AI learns from data" hasn't been taught yet (this lesson teaches "works with information"). The explanation is unrelated.
- 🟠 s14: the explanation talks about Computer Vision/NLP; the pairs are Recognition/Prediction/Decision.
- 🟠 s16: poll graded as right/wrong. Its explanation "The next lesson reveals the device Jadoo" spoils the next lesson.
- 🟡 s11: the "rock with marks" clue is never picked up again.
- 🟡 s1: the screen is first-person ("I'm Chikoo"), the narration is third-person ("Chikoo was…").

**1.2 Jadoo Wakes Up**
- 🟠 s14: "New input → AI model → useful ___". The key is "Information", but s4 and s13 teach "Input → Model → **Output**", and "output" is one of the options. The answer key is wrong.
- 🟠 s10: an MCQ saved as fill-blank; the question ends with a stray " -"; the explanation is unrelated.
- 🟠 s11: the explanation (architect model, Rohit Sharma) doesn't match the pairs.
- 🟡 s1: punctuation "I open the box,A glowing watch lights up, Then it speaks."
- 🟡 s3: the body has no full stop. The image is a Bing thumbnail (`OIP.webp`).

**1.3 Jadoo Needs to See**
- 🔴 s13: the body is `"_"`.
- 🟠 s9: the explanation is about integer/boolean/string; the question is about image/audio/number/text.
- 🟠 s10: reversed c16 convention, and an off-topic explanation.
- 🟡 s7 and s14 are almost the same true/false question. s16 has the capitalisation "Delete Data".

**1.4 The First Plan**
- 🟠 s9: reversed c16 convention.
- 🟡 s13 typo "pixles"; s14 "Ask Miknu" and "Complain Jadoo"; s2 comma splice; s4 "An algorithm is a clear set of" has no `[BLANK]` and silly options (Chikoo/Computer/AI).
- 🟡 From this lesson on, explanations switch to short English with no audio; 1.1–1.3 were Hinglish roast with audio.

**1.5 A Blocked Path**
- 🟠 s13: broken fill-blank (see H).
- 🟡 s4: option "1. Computer hardware" (stray "1."). s1 comma splices. s2 reuses the image from 1.4 s1. s6 image is hot-linked from ease-educators.com.

**1.6 Strange Footprints**
- 🟠 s9: "LEAST useful for a footprint pattern" has the key "Distance between footprints", which is actually useful (stride). The explanation mentions "backpack colour", which is not an option.
- 🟠 s4: an MCQ saved as fill-blank with a "Question:" prefix.
- 🟡 s17 is a copy of s2, and its explanation is the Aibo placeholder; the lesson ends on a repeat instead of a hook.
- 🟡 s8 heading "Tiny Footprints Marks"; s11 heading is a sentence fragment ("AI can compare examples,"); s13 options are "Asking Minku / By Magic / None of the above".

**1.7 Two Paths at the River**
- 🟠 s14: a fill-blank built as c16.
- 🟡 s1: "and other does to deep water". s11 has no image.

**1.8 Almost There**
- 🟠 s7 (matcher) and s12 (recap) include **"Classification"**, which was never taught in Unit 1.
- 🟠 s16: poll graded.
- 🟡 s13: the sentence builder target is "Input process output" with mixed capitalisation, while elsewhere the unit says "result".
- 🟡 s14: the `hi` narration plays the text from s1 (wrong audio in that slot).

### Unit 2 · Stuck in the Cave (best-written unit, but no voice at all)
Overall: clean English, good concept order (signal → multimodal → sensor fusion → memory → context → confidence → prediction → feedback). But:
- 🟡 0 explanation audio and 0 Hinglish/Marathi explanations across all 8 lessons.
- 🟡 Distractors are absurd ("phone colour", "wallpaper", "battery icon", "shoe size"), so questions marked "hard" are trivially easy.
- 🟡 Point of view switches between "I" (s1) and "Chikoo/Minkuu…" (third person) inside the same lesson.
- 🟡 The blue-signal cliffhanger from 1.8 is ignored until 2.8.

| Lesson | Issues |
|---|---|
| 2.1 Not Our Group | 🟠 s3 explanation contradicts the definition (see G). 🟡 s5 Bing thumbnail. Google Lens appears again (3rd time). |
| 2.2 The Cave | 🔴 s13 c6. 🟡 s1 narration is third-person against a first-person screen. ChatGPT tool (13+ age limit). |
| 2.3 Clues in the Dark | 🔴 s15 c6. |
| 2.4 Old Tricks, New Problem | 🔴 s12 c6. 🟡 "Gemini Notebook": check the product name (Google's tool is NotebookLM). |
| 2.5 Sounds from Outside | 🔴 s13 empty builder. 🟡 s7 reuses the s1 image. s11 `hi` narration is the s1 tapping text, not the Java text. |
| 2.6 Getting Smarter | Cleanest lesson. 🟡 Confidence scores are fairly advanced for a lesson marked "Easy". |
| 2.7 The Way Out | 🔴 s12 c6. 🟠 s8 pairs use "Louder outside sound", but s7 never says any path is louder (it says the lower path is quieter); that only comes in s14. |
| 2.8 Out of the Dark | 🔴 s12 c6. 19 screens, the longest lesson. |

### Unit 3 · Finding the Bus (template stub, rewrite all of it)
Everything in **E** above, plus:
- 🟠 The story runs out of order. 3.5 ends with "They find the bus", but 3.6–3.8 keep searching ("clearing is empty", "a shape looks like the bus, it is not").
- 🟠 "Tomy and Rocky" (3.3) are never introduced.
- 🟠 It repeats Unit 2: prediction (2.7 → 3.4), confidence (2.6) → uncertainty (3.2), prediction update (2.7 → 3.8).
- 🟠 Factually wrong lines: 3.1 s5 "Stale Data becomes useful when it solves a real problem"; 3.7 s5 "Which everyday use best matches False Positive? → A practical task using Google Lens".
- 🔴 Placeholder or empty screens: see B and D.
- 🟡 Every story quote is "Let's check."; every cliffhanger is "Wait... what?".

### Unit 4 · Jadoo's Hidden Brain (OK concepts, template skeleton, half the images missing)
- 🟠 "Signal 07" is the subheading of every story screen but is never introduced; Unit 3 never mentions it.
- 🟠 The template repeats itself. "See It in Action" repeats the concept text word for word, "A Harder Clue" repeats an earlier story screen, and "When Things Go Wrong" shows the *next question's text* (so the question repeats it, and the hint gives the answer away).
- 🟠 Every lesson ends with "Wait... there's more inside Jadoo", including 4.8, the last lesson of the World, so the World has no ending.
- 🟠 Level: parameters, weights, layers, loss "under a chosen measure", "batch" are heavy for a lesson marked "Easy".
- 🟡 XP: 4.1, 4.3, 4.5, 4.6 and 4.7 give 50 XP; everything else gives 100.
- 🟡 Missing images: 4.1 s10 s12 s17–19 · 4.5 s6 s10 s12 s17 s18 · 4.6 almost every screen · 4.7 almost every screen · 4.8 s7.
- 🟡 4.6 s4 "What Is a Inference?" · 4.4 has no tool screen · TensorFlow Playground is used in 4 of 8 lessons.
- 🟡 Duplicate images: 4.2 s2 = s3, 4.2 s15 = 4.3 s2, 4.4 s3 = s14.

---

## 3. Things that apply to the whole World

- 🟡 **Character names:**
  - Jadoo is "she" in 1.2–1.5, "it" in Units 3–4, and masculine in the narrations ("Jadoo kehta hai", "जादू म्हणतो").
  - Minkuu is spelled Minkuu / Miknu / Minku.
  - The story is told in first person in Unit 1 and in third person from Unit 2 on.
- 🟡 **Tone:**
  - The roast-style Hinglish explanations (only about 20 screens, mostly 1.1–1.3) assume the student got it wrong ("AI ko 'False' bol ke…").
  - On desktop, the Explain button also shows them after a *correct* answer.
  - Some lines mock the student ("dimaag ka internet pack recharge kar lena").
  - The other ~220 explanations are dry English, so the voice changes across the World.
- 🟡 **Images:**
  - 172 are on postimg.cc and 34 on giphy.
  - Some are hot-linked from third-party or Bing/Google thumbnails, which is a copyright and link-rot risk: 1.2 s3, 2.1 s5, 2.5 s5, 3.1 s6, 4.1 s8, 4.4 s2, 4.7 s1, 1.5 s6, 4.3 s8.
- 🟡 **Tools for kids:**
  - ChatGPT (4 times), Perplexity, Otter.ai, Zapier, IFTTT and the Gemini notebook need an account, and most are 13+.
  - Decide what to do for younger students.
- 🟡 **Metadata:**
  - Every unit description is empty.
  - All 32 lessons are "Easy" with category "Cosmos Era".
  - 23 explanations are plain strings, so audio or translations can't be attached to them.

---

## 4. Chikoo's narration and explanations: what exists, in which language

The app offers **English, Hinglish (default), Marathi**. The `hi` key holds Roman Hinglish (used only as a fallback for Hinglish), not Devanagari Hindi.

**Content screens (story / concept): 244 total**

| Language | Voice ready |
|---|---|
| English | 13 |
| Hinglish | 11 |
| Marathi | 12 |
| `hi` (fallback) | 5 (4 of them hold the wrong text) |
| **No voice at all** | **231** |

Lessons with *any* content narration: 1.1 (1–2), 1.4 (1), 1.5 (1), 1.8 (2), 2.2 (2), 2.3 (1), 2.5 (1), 3.7 (1), 4.7 (2). The other 23 lessons have none.

**Question explanations ("Chikoo explains"): 244 total**

| | Count | Where |
|---|---|---|
| Has explanation text | 244 | everywhere |
| Has audio (default slot) | 19 | 1.1 (5), 1.2 (7), 1.3 (7) |
| Hinglish audio | 8 | 1.1 (1), 1.2 (6), 1.3 (1) |
| Marathi audio | 7 | 1.2 only |
| English audio | 0 | — |
| **Lessons 1.4 → 4.8** | **0 audio, English text only** | 29 lessons |

So the 3-language voice of Chikoo exists only for **Lesson 1.2**. Everything else is either English text only or a handful of screens.

---

## 5. Notes for the video replacement

Content screens (text + image) per lesson are what a video would replace:

| Unit | Content screens | Of which "Try this tool" | Suggestion |
|---|---|---|---|
| 1 | 65 (7–9 per lesson) | 8 (Lens, Teachable Machine, Otter, Scratch, Quick Draw, Lens, IFTTT, Zapier) | Per lesson: 1 story clip + 1 concept explainer + 1 tool screen-recording |
| 2 | 50 (6–8) | 8 (Lens, ChatGPT, Maps, Gemini notebook, ChatGPT, Teachable Machine, Maps, YouTube) | Same 3-clip pattern |
| 3 | 57 (7–8) | 8 (mostly not real tools) | Rewrite the script first, then make videos |
| 4 | 72 (6–11) | 7 (Teachable Machine, ChatGPT, TF Playground ×4, ChatGPT) | The missing images become video anyway; good place to start |

Before recording:
1. Fix the story bible first: Jadoo's gender, "Signal 07", the order of finding the bus, the spelling of Minkuu, first vs third person. Changing a video afterwards is expensive.
2. Decide the video language plan: 3 voice tracks (EN / Hinglish / MR) or one video + subtitles. The app's language switch currently drives narration, not video.
3. Rewrite Unit 3 *before* making its videos.
4. Each video should still be followed by a question that checks it, the same way content screens are now.
