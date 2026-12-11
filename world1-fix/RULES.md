# World 1 fix: shared rules for every agent

Work files: `world1-fix/unit1.json` … `unit4.json`. Each holds one unit, pulled from the live DB:
`{ unitNumber, module: {id,title,description,sort_order}, lessons: [ {id,title,description,difficulty,xp_reward,order_index,challenges:[screen,...]} ] }`.
`challenges` = the lesson's screens in order. `BACKUP_world1_original.json` is the untouched original: **never edit it**.
The audit of everything wrong: `docs/WORLD1_CONTENT_AUDIT.md` (screen refs are `unit.lesson sN`, 1-based position in `challenges`).

## How to edit
- Edit **only your own unit file(s)**. Do it with small Python scripts (`json.load` → change → `json.dump(..., ensure_ascii=False, indent=1)`), run with `python -I`. Keep your scripts in your own temp folder, not in `world1-fix/`.
- **Never change** a lesson `id`, a screen `id`, or the module `id`. Never delete a whole lesson.
- A **new** screen needs a new unique id: `scr_w1fix_<unit><lesson>_<n>` (e.g. `scr_w1fix_35_1`). New c16 options need ids: `opt_w1fix_<something unique>`.
- Keep every field you don't need to change (images, xpValue, mascotMessage, etc.).
- Validate before you finish: `python -I C:/Users/anshv/AppData/Local/Temp/claude/s/484985515114/scratchpad/scripts/validate.py C:/Users/anshv/MR_Chikoo/world1-fix unitN`. Errors in your unit must be **0**. Warnings: fix what you can; "no image/media" warnings are expected (videos will replace images).

## Screen formats (how the app renders and grades them)
- `content_screen`: text lives in `contentScreen` **and** an identical copy in `visualLessonScreen` (heading, subheading, contentBody, quote, quoteAuthor, bottomMessage, mediaUrl, mediaType, badge, sceneType). Keep both identical. `contentBody` and `heading` must never be empty or junk. If `explanation.text` exists on a content screen, set it to the same text as `contentBody`: the app falls back to it when the body is empty.
- `c1_multiple_choice`: `options` = array of strings, `correctAnswer` = one option, copied exactly.
- `c2_fill_in_blank`: `question` contains exactly one `[BLANK]`; `options` strings; `correctAnswer` exactly one of them. The sentence must read correctly with the answer in place.
- `c3_sentence_builder`: `targetSentence`; `chipsCorrect` = its words, which must join with single spaces to exactly `targetSentence`; `chipsDistractor` = 2–4 plausible wrong words. `question` = a real prompt (not just "Build the Sentence").
- `c4_concept_matcher`: `pairs` = [{left,right}], 3–5 pairs.
- `c6_timeline_sort`: `items` = steps as strings in correct order, `correctOrder` = [0..n-1]. (The app code is being fixed to shuffle and grade these.)
- `c9_true_false`: `correctAnswer` = `"true"` or `"false"` (lowercase).
- `c16_eliminate_wrong`: **CONVENTION.** The student crosses out every option with `isCorrect:false` and keeps every option with `isCorrect:true`. So:
  - `options` = objects `{id, text, isCorrect}` (never plain strings);
  - the odd-one-out (the thing that does NOT fit) has `isCorrect:false`, and the options that DO fit have `isCorrect:true`;
  - the `question` must start with **"Cross out "**, e.g. "Cross out the option that is NOT a common AI task.";
  - delete any `correctAnswer` field on c16.
- Question screens: `explanation` is an object `{text, audioUrl, audioDuration, ...}`. Some also have `explanation_concept`, `explanation_example`, `explanation_confused`, `explanation_takeaway`, `explanation_speech_script`, `explanation_audio_url`, `explanation_audio_duration`, `explanation.hinglish {text,audioUrl,audioDuration}`, `explanation.marathi {...}`.

## Audio rule (the user is handling voice separately)
If you change the **meaning** of text that has audio, the old audio is now wrong. In that case:
- For a question explanation: set `explanation.audioUrl=""` and `audioDuration=0`; also empty `audioUrl`/`audioDuration` in `explanation.hinglish` / `explanation.marathi`. Remove `explanation_audio_url` / `explanation_audio_duration`. Update or remove the `explanation_*` text fields so they match the new text; remove hinglish/marathi `text` that no longer matches.
- For a content screen's `audioNarrations`: remove the language entries whose text no longer matches the screen.
- Record every screen where you did this in the **AUDIO TODO** list of your changelog.

Pure typo or punctuation fixes do NOT require dropping audio.

## Story canon (apply everywhere)
- **Jadoo** = an AI smartwatch, pronoun **she/her** (as introduced in 1.2: "introduces herself as Jadoo"). Never "it" or "he" for Jadoo.
- **Minkuu** (exact spelling), Chikoo's classmate; pronoun he. **Chikoo** = he.
- Unit 1: Chikoo narrates in first person ("I"). Units 2–4 may use third person. Don't rewrite point of view wholesale; just keep each single screen internally consistent.
- Story arc:
  - Unit 1: lost in the jungle, meets Jadoo, a mysterious blue signal.
  - Unit 2: cave, comes out into an empty clearing, and the blue signal blinks toward a new direction.
  - **Unit 3** "Finding the Bus": follows the signal and clues. The team only actually finds the bus in the **last lesson (3.8)**; earlier lessons get close or are fooled (3.7 = a shape that looks like the bus but isn't).
  - At the end of **3.8**, the class is reunited at the bus. On the bus dashboard, Chikoo finds a small device with the same blue symbol, labelled **"SIGNAL 07"**. It was the source of the blue signal. Jadoo connects to it.
  - **Unit 4**: Signal 07's logs let Chikoo look inside Jadoo's "hidden brain" (labels, features, parameters, weights, layers, inference, neurons, loss).
  - **4.8 ends the World**: closure (the mystery of the signal is explained), and a short teaser for World 2 "Understand Modern AI".
- Tomy and Rocky (Unit 3) = two trained tracking dogs belonging to the forest guide team, introduced properly the first time they appear.

## Quality bar
- Kid-friendly (roughly ages 10–15), short sentences, Indian-English is fine.
- Wrong options must be **plausible** (a real misconception), not "phone colour / battery / wallpaper / shoe size". The correct option must not be obviously longer than the others, or an exact copy of the definition screen.
- Never grade an opinion or a guess. Story "what do you think?" moments become either a content screen, or a question answerable from clues already shown.
- Explanations: plain English, 1–3 sentences, explain **why** the right answer is right, about **this** question. Don't touch the tone of existing Hinglish "roast" explanations unless they are about the wrong question.
- Don't introduce a concept in a question before it has been taught.
- Don't invent tools. Real, free, web-based tools only (Google Lens, Google Maps, Teachable Machine, Quick, Draw!, TensorFlow Playground, Scratch, Google weather, Perplexity, etc.).

## Your changelog
Write `world1-fix/CHANGES_unit<N>.md` (one per unit you own). For every screen you changed, one row:
`| 1.2 s14 | what was wrong | what you changed |`
Then a section `## AUDIO TODO` (screens whose audio you removed as stale, plus the language), and `## NOT FIXED / NEEDS HUMAN` (images to review, anything you couldn't decide).
