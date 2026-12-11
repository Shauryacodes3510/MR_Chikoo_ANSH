# World 2 "Understand Modern AI": content audit

Audit date: 10 Dec 2026. Scope: all 4 units, 36 lessons, 415 screens (185 story/teaching, 214 questions), read from the live database. Nothing was changed: this is a findings document only. Curriculum plan compared: `understand_modern_ai_units.json` (lesson titles and screen counts match the live DB exactly).

## 1. The short version

World 2 is **technically loaded and teaches the right topics in the right order**, but as a quiz it is **not ready**: the answers can be guessed, a dozen screens probably cannot be graded, most questions never explain themselves, and there is no audio, almost no media, and no story link to World 1.

### Biggest problems (verified)

| # | Problem | Where | Evidence |
|---|---|---|---|
| 1 | **Correct answer is always option 1** (and the app does not shuffle options). A student who taps the first option gets every multiple-choice and fill-in-the-blank right. | All 4 units, 85 of 85 MCQ + all fill-in-the-blank | Position count over the data; `TapRightAnswer.tsx` renders options in stored order. True/false also leans True (16 vs 13); in Unit 1 the cross-out answer is almost always the last option. **World 1 has the same flaw (121 of 157 MCQ at option 1), and my World 1 polish did not fix it.** |
| 2 | **About 12 screens look ungradable** because the stored data does not match what the app reads: bucket sort (8; items have no `correct_bucket`), swipe left/right (3; has `cards`, no `correctAnswer`), drag-to-complete diagram (1; has `draggableParts`/`diagramUrl`, not `steps`/`options`/`correctAnswer`). | Units 1-4 | Read from `LessonSession.tsx` grading code vs data shape. **Not run in the live app**: an import step might convert them, so test one of each before assuming. |
| 3 | **136 of 214 questions have no explanation at all**; lessons 2.4, 2.5, 2.7, 2.8, 2.9 have none. Another 78 have a one-line text. | All units | Data |
| 4 | **Concepts tested before they are taught**: "prediction" (1.2, taught in 1.3), "embedding"/"vector" (tested in 4.4-4.5 but never explained), "context" (3.3 s2), "semantic" (3.7), step 3 of the ordering in 3.8 s5. | Units 1, 3, 4 | Agent review |
| 5 | **Distractors are jokes** (keyboard, wallpaper, pixels, recipe) and the correct option is usually the longest, so kids can pass without reading. | All units | 23 caught by script; more by reading |
| 6 | **Same fact asked 3-4 times in a row** in many lessons (and RAG order/chunking repeated across Unit 4). | All units | Agent review |
| 7 | **No audio**: no narration rows exist for any World 2 screen. **No media**: 5 of 200 story screens have an image/video. | All | DB query / data |
| 8 | **Story is thin**: Chikoo appears in opening screens then vanishes; no Jadoo/Minkuu; Unit 4 has no story or mascot at all. Units have no names ("Unit 1".."Unit 4") and empty descriptions. | All | Data + agent review |
| 9 | **Specific wrong/ambiguous content**: 1.7 s5 explanation is a wrong-answer "roast" shown for right answers, and its Marathi version uses swearing from a neighbour as the example; 1.2 s6 garbled and "adjust" never explained; 4.8 s10 sentence builder accepts only one of two valid word orders; 4.3 s9 puts a question-time step in "preparation steps"; 3.6 s6 Vector vs Embedding matcher ambiguous; 6 sentence-builder screens whose chips do not join to the target sentence. | Units 1-4 | Script + agent review |

### Counts

| Unit | Lessons | Questions | Issues found (agent review) | Blocker / High / Med / Low |
|---|---|---|---|---|
| 1 | 8 | 51 | 70 | 5 / 7 / 32 / 26 |
| 2 | 9 | 54 | 93 (incl. 7 global) | 0 / 15 / 47 / 31 |
| 3 | 9 | 53 | 71 | 1 / 7 / 32 / 31 |
| 4 | 10 | 56 | 85 | 1 / 12 / 38 / 34 |

(The four reviewers filed the answer-position problem at different severities, so the Blocker counts are not comparable between units.)

### What is good
- Lesson order inside each unit is sensible and matches the plan; all lessons are 100 XP; no empty lessons and no duplicate ids.
- Unit 1.4 "Training or Testing?" is the cleanest lesson; 1.5 scenario questions are good.
- No leftover "Aibo" branding.

### Suggested fix order (if you want me to fix it)
1. Shuffle options in the app (one code change, fixes World 1 and World 2) or randomise correct positions in data.
2. Test one bucket-sort, one swipe and the diagram screen in the live app; fix data shapes or renderer.
3. Add an explanation to every question (136 missing); fix the wrong ones listed per unit.
4. Replace joke distractors; remove repeated questions; teach terms before testing them.
5. Add story hooks and unit names; then audio and media.

Automated check output: `world2-audit/auto_checks.txt` (note: its "story body empty" rows are mostly end-of-lesson celebration screens, not errors).

---

## 2.1 Unit 1: key findings

### Per-lesson verdicts

- **1.1 How Does AI Learn?** (6 questions): Partially: teaches 'examples -> patterns' but never shows how patterns are found; 'model' and 'data' undefined.
- **1.2 How Does AI Learn From Mistakes?** (6 questions): Partially: names the loop but 'adjust' (the point) is unexplained and it depends on 'prediction' taught only in 1.3.
- **1.3 How Does AI Make a Prediction?** (6 questions): Delivers the Input -> Model -> Prediction labels, not how a model decides; 4 trivial questions in a row.
- **1.4 Training or Testing?** (5 questions): Yes, the cleanest lesson, but opening repeats 1.1 and lacks a concrete analogy.
- **1.5 Did AI Actually Learn?** (7 questions): Mostly: overfitting and generalization defined, scenario questions good; no numbers, swipe poorly framed.
- **1.6 Good Data, Bad Data** (7 questions): Partially: three problems listed but 2 and 3 have no example or consequence.
- **1.7 Can AI Be Unfair?** (6 questions): No: defines bias abstractly, never shows unfairness; Hinglish roast explanation inappropriate.
- **1.8 How Do We Test AI for Fairness?** (8 questions): Mostly: good process (test/compare/investigate) but 'one score hides differences' never shown with numbers.

### Top 10

1. All 25 MCQ/fill-blank answers are option 1 with no shuffle; T/F mostly True; c16 answer always last - the quiz is gameable (unit-wide).
2. Data shapes for c5 (no correct_bucket), c10 (cards, no correctAnswer), c15, c7 (string steps), c16 (strings) do not match the renderer: ~13 screens likely ungradable (verify in app).
3. 1.7 s5 Hinglish roast explanation (and Marathi 'swearing neighbour' version) is wrong-answer-toned, shown for right answers, and out of style with the unit.
4. 1.7 whole lesson: bias taught with no concrete example of unfairness; story hook never resolved.
5. 1.2 s6: 'adjust' - the core of 'learning from mistakes' - is unexplained and the sentence is garbled.
6. Terms used before taught: prediction (1.2 before 1.3), model, data, label, accuracy (unit-wide); consider reordering 1.2/1.3.
7. 1.8 s7 and 1.5: 'one score hides differences' and 'train vs test score' are told, never shown with numbers; accuracy undefined.
8. 1.5 s11 swipe: labels Not Enough/Strong Evidence do not fit the stem; the poor-performance card is evidence against, not 'not enough'.
9. Distractor quality: nearly every MCQ has 2-3 joke options plus an obvious hedged correct option (1.1 s3/s9, 1.2 s3/s7, 1.4 s4/s7, 1.5 s10, 1.6 s2/s4/s6, 1.7 s7, 1.8 s4/s8).
10. Repetition and weak feedback: same fact tested 3-4 times (1.3 s8-s11, 1.5 s10-s12, 1.7 s9-s10, 1.8 s8/s11/s12), ~60% of questions have no explanation, and the story is one-off single screens with no World 1 link.

## 2.2 Unit 2: key findings

### Unit-wide findings

G1 | HIGH | missing media | Every screen in all 9 lessons has media=False. A unit about images, audio, video and diffusion has not one picture, sample output or noise-to-image illustration. | Add at least one visual per lesson (2.4 noise->image strip is essential).
G2 | HIGH | story-continuity | Chikoo appears only in the opening screen of each lesson (one sentence) and vanishes. No Jadoo, no Minkuu, nothing from the World 1 jungle story; voice switches to flat textbook text. Opening scenes are never resolved (what story did the AI write? what did the robot look like?). | Keep Chikoo reacting through the lesson; decide whether Jadoo cameos as the AI being prompted; show/resolve the scene.
G3 | MED | pacing / missing content | The last screen of every lesson ("GEN AI EXPLORER", "GEN AI CREATOR", "TEXT EXPLORER", "IMAGE EXPLORER", "PROMPT STARTER", "PROMPT BUILDER", "OUTPUT EXPLORER", "FACT CHECKER", "AI FACT CHECKER") is a content_screen with heading/badge only and empty body (raw data confirms contentBody/highlightBox all ""). Titles promise an interactive explorer/builder; nothing is delivered. Also each lesson ends with a recap screen right before it. | Remove, or turn into a real activity / "Lesson complete" card with text.
G4 | MED | explanation-mismatch | About 80% of questions have no explanation. Only 2.1 s3/s4/s7, 2.2 s4/s7, 2.3 s8, 2.6 s6 have one. All T/F, all matchers, nearly all fill-blanks. In "why" lessons (2.7, 2.8) the false statements are never explained. | Add 1-sentence explanations, esp. for False answers.
G5 | MED | bad-distractor (pattern) | Distractors are systematically absurd and the right option is the only sensible/longest/hedged one: "The computer must shut down", "The AI stops working forever", "Nothing can change", "It contains words", "A normal word", "Random extra words", "Use random words", "Ask for anything", "Say nothing else". A 10-year-old can answer without the lesson. | Rewrite with plausible misconceptions.
G6 | MED | question-quality (pattern) | Same fact asked repeatedly within and across lessons (see per-lesson notes: 2.1 s3/s4/s5, 2.4 s3/s7/s9, 2.7 s3/s8/s10, 2.8 s5/s7/s8/s9 and 2.9 s3, s10). | Cut duplicates, replace with application/"why" questions.
G7 | MED | question-quality (c16 pattern) | Five c16 questions use negated stems ("NOT", "least useful", "wrong", "bad", "avoid"): 2.2 s7, 2.6 s6, 2.7 s8, 2.8 s8, 2.9 s10. With the convention "student crosses out isCorrect:false options", a stem asking the student to pick the bad one is ambiguous (they might cross out the three good ones). The stored `ans` is the bad option in all five. | Verify isCorrect mapping in the data; reword to "Cross out the ... " and drop negation.

### Top 10

1. G1 / 2.4 s1-s2 - No media anywhere; the image-diffusion lesson has no image, 2.2 has no samples.
2. 2.4 s8 - "Prompt" tested in a matcher one lesson before it is taught (also 2.4 s5 distractor).
3. 2.7 s2 - Lesson titled "Why" gives no real reason; no link to token choice (2.3) or random noise (2.4); 4 of 7 questions repeat "outputs can differ".
4. 2.9 s4/s5 - "Strange or unsupported claim" as warning sign contradicts 2.8's point that wrong answers sound normal; s5 distractors are absurd.
5. 2.1 s6 - Recognize/Classify/Predict never taught before the matcher.
6. 2.3 s2 / s8 - "language model" and "token" used before definition; "sun rises" example does not illustrate context and its explanation does not match.
7. G7 - five c16 negated-stem questions (2.2 s7, 2.6 s6, 2.7 s8, 2.8 s8, 2.9 s10): verify isCorrect mapping and reword to "cross out".
8. 2.5 s2 / 2.8 s2 - quiz question before any teaching, with absurd options.
9. G3 - nine empty "EXPLORER/BUILDER/CHECKER" screens promise activities that do not exist.
10. G2/G4/G5 - Chikoo is a one-line cameo, no Jadoo/Minkuu; about 80% of questions have no explanation; distractors are consistently silly.

## 2.3 Unit 3: key findings

### Unit-wide findings

- 3.* all MCQ + fill-blank | BLOCKER | wrong-answer-key (position) | In stored order the correct answer is option 1 in EVERY c1 and c2 question of the unit (about 31 of 31: e.g. 3.1 s3/s5/s10, 3.2 s3/s6/s9, 3.3 s2/s6/s7/s9, 3.4 s3/s4/s6/s11, 3.5 s3/s4/s6, 3.6 s3/s4/s8, 3.7 s3/s7/s8/s10, 3.8 s2/s7/s10/s13, 3.9 s2/s6/s10). A student who always taps the first option scores 100%. | Shuffle options at render time, or re-order stored options so the answer is spread across positions.
- 3.* MCQ/fill distractors | HIGH | bad-distractor | Distractors are almost always hardware/visual nonsense ("computer screen", "keyboard", "font", "wallpaper", "pixels", "frames", "folders", "file color", "football score", "random recipe"). Many are repeated across lessons (screen, font, keyboard). The correct option is the only one that is on-topic, so questions can be solved with zero understanding. Several correct options are also much longer than the rest (3.2 s3, 3.3 s2, 3.4 s6/s11, 3.6 s3/s8, 3.8 s2, 3.9 s2). | Write at least 2 plausible distractors per question (near-misses such as "A token is always one whole word", "Vectors are lists of letters", "Context window = how long the model has been running"), and equalise option length.
- 3.* all lessons | HIGH | teaching-quality | The unit has no worked concrete example of its core ideas. Tokens never shown being split (e.g. "unhappiness" -> "un / happi / ness"); vectors never shown representing something real; embeddings never shown with "cat is close to dog, far from car"; context window has no size example. Kids are asked to memorise definitions. | Add one concrete example screen (with media) in 3.2, 3.5, 3.6, 3.4.
- 3.* all lessons | HIGH | pacing / question-quality | Every lesson re-asks the same definition 3 to 4 times (MCQ "What is X?", fill-blank "X is ... [BLANK]", true/false restating it, MCQ "main idea of X", sentence builder of the definition, Remember screen). Example: 3.4 s3, s4, s9, s11 are one fact; 3.5 s3, s4, s9(builder) all "ordered list of numbers". Little application or reasoning. | Cut to 1 recall question per fact and replace the rest with applied scenarios (spot the token split, pick which context to add, which of two sentences is closest in meaning).
- 3.* story | MED | story-continuity | Only 3 of 9 lessons open with a visual story screen (3.1, 3.2, 3.5) and each is one sentence with no follow-up. Chikoo disappears after screen 1; Jadoo/Minkuu and the World 1 jungle never appear; no mention of what happened in Unit 1/2. In 3.1 s1 "Chikoo wants to answer a question, but first it needs to understand the words" casts the mascot as the AI itself, which clashes with World 1 where Jadoo was the AI. | Pick one framing (Chikoo as the learner/explorer, or Chikoo running a language model "pet"), reuse it in every lesson opener and in the Unit Complete screen.
- 3.* c9 true/false | LOW | question-quality | T/F items use absolute giveaways ("can only", "must always be exactly", "always better", "unlimited") for every False answer (3.1 s8, 3.2 s8, 3.4 s9, 3.9 s9) and a plain restatement for every True. Students learn the "absolute word = False" trick. | Include a True statement with a qualifier and a False statement without absolutes.
- 3.* | LOW | factual-error (anthropomorphism) | "understand", "Chikoo ... needs to understand the words" and "AI looks at surrounding words ... to understand which meaning makes sense" are used throughout without noting that models predict from patterns. Acceptable for age 10 but never balanced anywhere. | One line in 3.1 or 3.3: "It does not understand like a person; it uses patterns".

### Top 10

1. UNIT-WIDE | BLOCKER | Correct answer is option 1 in every MCQ and fill-blank (about 31 questions); no shuffle, so first-tap always scores. Shuffle or re-order.
2. UNIT-WIDE | HIGH | Distractors are silly hardware words (screen, font, keyboard, wallpaper) repeated across lessons; correct option often longest. Rewrite with plausible near-misses.
3. 3.8 s5 | HIGH | Sequence question asks for step 3 before step 3 is taught.
4. UNIT-WIDE | HIGH | No concrete examples for tokens (3.2), vectors (3.5), embeddings (3.6), context window scale (3.4); tokenisation never shown.
5. UNIT-WIDE | HIGH | Each definition is asked 3-4 times (recall-only); few application questions.
6. 3.5 s9 / 3.6 s10 | MED | Sentence builders have broken chipsCorrect and are rote definition recital; may mark correct answers wrong.
7. 3.6 s6 | MED | Vector vs Embedding matcher is ambiguous (an embedding is also an ordered list of numbers).
8. 3.3 s1-s2 | MED | "Context" asked before it is defined; 3.3 s9 pronoun item ambiguous.
9. 3.6 s8 / 3.7 s6-s7 | MED | "searching by meaning" and "semantic" tested before search/semantic are taught.
10. 3.9 s13-s14 and unit story | MED | Chikoo disappears after one-line openers, no World 1 continuity, and the unit-complete screen is empty/jargon.

## 2.4 Unit 4: key findings

### Unit-wide findings

- 4.* all MCQ/fill-blank | BLOCKER | wrong-answer-key (position) | Every one of the ~28 MCQ and fill-blank questions has the correct answer as option 1 (e.g. 4.1 s2, s4, s6; 4.2 s2, s3, s9; 4.3 s2, s4, s6; 4.4 s3, s7, s9; 4.5 s3, s4, s9; 4.6 s3, s7; 4.7 s3, s5, s10; 4.8 s3, s6; 4.9 s2, s4, s6; 4.10 s5, s6, s7). Because options render in stored order, a student learns "always tap the top one" and can pass the whole unit without reading. | Shuffle the stored options so the answer is spread across positions (or add a render-time shuffle); do this before anything else.
- 4.* all | HIGH | story-continuity | There is no story, no Chikoo, no Jadoo/Minkuu and no character at all. World 1 was a jungle story with Jadoo; here every lesson is a dry text card ("A language model learns patterns from its training data...") followed by a quiz. No mascot voice, no "Cosmos Era" flavour, and no hook that fits ages 10-15. | Add a thin wrapper: Chikoo (and Jadoo) wants to build a "School Helper" bot, and the same running example is used in all 10 lessons (library hours, calculator policy, uniform policy are already in the text and can be tied together).
- 4.* all | HIGH | missing media | All 90+ content screens have mediaUrl "" (no image, diagram, animation). RAG is a flow (question -> search -> context -> answer) and is exactly the kind of idea that needs a picture. | One diagram of the RAG pipeline, reused and built up step by step across lessons, plus an image for chunks and for the vector "map".
- 4.* all | HIGH | bad-distractor | Almost every MCQ, fill-blank and T/F has joke distractors that can be ruled out without knowing the topic: "A random recipe", "A list of movie names", "Only a keyboard", "A computer mouse", "pixels / passwords / hardware", "The chunks become new hardware", "Making the AI physically touch the ground", "The database repairs itself". The correct option is also usually the longest and the only one that uses the lesson's vocabulary. A kid scores 100% by pattern-matching. | Rewrite distractors as plausible misconceptions (e.g. "RAG retrains the model", "The AI searches the whole internet live", "The AI memorises the document forever", "Embeddings are a type of password"), and make all options similar length.
- 4.* all | HIGH | teaching-quality (jargon, concept-before-taught) | The core nouns are never explained for a 10-year-old: "embedding", "vector", "numerical representation", "representation of meaning", "weights", "context", "language model", "similarity". Each gets one abstract sentence, then is tested. No analogy anywhere (e.g. library index card, map coordinates, "meaning as a point on a map"). | Add an analogy screen for embedding/vector before 4.4 s3 and 4.5 s3; define "context" as "the text we paste into the AI's prompt" with a visual.
- 4.* all | MED | pacing / repetition | The same two ideas ("retrieve then generate" and "chunk the document") are quizzed over and over in 5 different types. The 4-6 step RAG order is quizzed 6 times: 4.2 s6, 4.4 s6, 4.5 s6, 4.6 s5, 4.6 s9, 4.9 s10, 4.10 s3. Chunking quizzed 5 times (4.3 s6, s8, s9, s10; 4.10 s5). Each lesson ends with a near-copy "Remember" screen. The unit feels like 10 re-wordings of one lesson. | Cut repeats; spend the space on the missing ideas (hallucination, prompt with context shown literally, trade-offs, failure modes).
- 4.* non-MCQ | MED | explanation missing | None of the fill-blank, T/F, matcher, sequence, bucket, sentence-builder or timeline questions has an explanation (about 28 questions). The T/F ones are where a "why" matters most. | Add one-line explanations, especially T/F and bucket sort.
- 4.* all | MED | missing core concept | "Hallucination" is never named and "knowledge cutoff" is never mentioned, although they are the reason RAG exists (4.1 should teach this). Also missing: that the model can still ignore/misread the context, that private docs raise access/privacy issues, and that RAG is not always embeddings (keyword search also works). | Add to 4.1 (why), 4.7 (grounded is not the same as correct), 4.9 (failure modes).
- 4.* all | LOW | consistency | Component list is inconsistent: 4.10 s2 matcher includes "Vector database" and 4.5 teaches it, but the final mental-model screen (4.10 s10, 4.9 s9) is "DOCUMENTS -> CHUNKS -> EMBEDDINGS -> RETRIEVAL -> CONTEXT -> GENERATION", which omits the vector DB and the user's question. | Use one canonical pipeline everywhere, including "Question" and "Store".

### Top 10

1. All ~28 MCQ/fill-blank answers are option 1 (unshuffled): the unit can be passed by always tapping the first option.
2. Joke distractors across the unit (keyboard, mouse, pixels, recipe, "touch the ground") and the correct option is longest/only sensible: nearly every question can be answered without learning anything.
3. "Embedding" and "vector" are never actually explained (4.4 s2, 4.5 s2) yet are tested immediately; no analogy anywhere. This is the unit's core hard idea.
4. No story, mascot or character; zero continuity with World 1 (Chikoo/Jadoo/Minkuu), and all screens lack media (a pipeline unit with no diagram).
5. 4.6 never shows the actual "context" (the pasted prompt) even though that is what the lesson is titled for; "context" is never defined.
6. 4.8 s10 sentence builder has two valid orderings but one stored answer: a correct kid can be marked wrong.
7. 4.3 s9 "document preparation steps" includes the query-time step "Retrieve relevant chunks" and the hidden word "represent"; question mixes two processes.
8. Massive repetition: the same 4-6 step RAG order quizzed 6+ times and chunking 5 times; every lesson ends with a restating "Remember" card; the unit is about 3 lessons of content spread over 10.
9. Hallucination / knowledge cutoff (why RAG exists, 4.1) and the real failure modes (model still wrong despite sources, citations not proof, private data, 4.7/4.9) are missing; "grounding" can be read as "correct".
10. 4.8 "RAG vs Fine-Tuning" gives only definitions: no comparison criteria, analogy, or the key point that fine-tuning is not the way to add fresh facts; plus ~28 questions (all non-MCQ) with no explanation.


---

# Appendix: full unit reports (every finding, screen by screen)

## Review: World 2, Unit 1 (8 lessons)

Scope: every screen of dump_unit1.txt checked against unit1.json, the curriculum plan (lesson titles and descriptions match the plan exactly; the plan has no separate learning-objective field) and the grading/renderer code in src/components/LessonSession.tsx. Items already in auto_checks.txt (missing explanations, empty reward body, c16 plain strings, repeated stems) are only re-mentioned where built on.

### Severity counts

- BLOCKER: 5
- HIGH: 7
- MED: 32
- LOW: 26
- Total: 70

### Per-lesson verdicts

- **1.1 How Does AI Learn?** (6 questions): Partially: teaches 'examples -> patterns' but never shows how patterns are found; 'model' and 'data' undefined.
- **1.2 How Does AI Learn From Mistakes?** (6 questions): Partially: names the loop but 'adjust' (the point) is unexplained and it depends on 'prediction' taught only in 1.3.
- **1.3 How Does AI Make a Prediction?** (6 questions): Delivers the Input -> Model -> Prediction labels, not how a model decides; 4 trivial questions in a row.
- **1.4 Training or Testing?** (5 questions): Yes, the cleanest lesson, but opening repeats 1.1 and lacks a concrete analogy.
- **1.5 Did AI Actually Learn?** (7 questions): Mostly: overfitting and generalization defined, scenario questions good; no numbers, swipe poorly framed.
- **1.6 Good Data, Bad Data** (7 questions): Partially: three problems listed but 2 and 3 have no example or consequence.
- **1.7 Can AI Be Unfair?** (6 questions): No: defines bias abstractly, never shows unfairness; Hinglish roast explanation inappropriate.
- **1.8 How Do We Test AI for Fairness?** (8 questions): Mostly: good process (test/compare/investigate) but 'one score hides differences' never shown with numbers.

### Problems (U.L sN | severity | category | what is wrong | suggested fix)

- 1.* (all MCQ/fill-blank) | BLOCKER | bad-distractor | Answer position: in ALL 17 c1 MCQs and ALL 8 c2 fill-blanks the correct option is option 1 (e.g. 1.1 s3 'Examples and data', 1.2 s3 'Yes', 1.5 s2 'No', 1.8 s8 'No. We should also compare...'). With stored-order rendering a child learns 'tap the first one' and scores 100% without learning. In c16 the wrong statement is always option 4; T/F is True 3 of 4 times (1.3 s11, 1.5 s12, 1.8 s13 = True; only 1.6 s12 = False). | Shuffle options at render time (best), or re-order stored options so the answer position varies (~25% each) and mix True/False answers.
- 1.* (c5 / c10 / c15 / c16 / c7 data shape) | BLOCKER | wrong-type | Stored data does not match what LessonSession.tsx grades. c5 bucket_sort: items are plain strings, grading needs items[].{id,correct_bucket} (1.4 s6, 1.6 s9, 1.7 s9, 1.8 s11 - no answer key exists anywhere). c10 swipe: data has a 'cards' array and NO correctAnswer; the renderer shows ONE card and grades against correctAnswer 'true'/'false' (1.2 s10, 1.5 s11, 1.7 s10). c15 (1.3 s8): has diagramUrl+draggableParts, renderer expects steps/options/correctAnswer. c7 (1.1 s10, 1.2 s9, 1.8 s10): steps are plain strings but renderer reads step.id. c16: options are strings, renderer needs {id,isCorrect} (auto-check already flagged). Unless an import step converts these, ~13 screens are ungradable or always wrong. | Verify the import/conversion path; convert to renderer shapes (correct_bucket per item, one card per screen with correctAnswer, {id,text} steps, {id,text,isCorrect} c16 options) or confirm a transform exists. Test each type in the running app.
- 1.* (reward screens) | LOW | pacing | Last screen of every lesson ('Pattern Finder!', 'Prediction Pro!', ...) has empty body and relies on celebrationText/xpReward; xpReward 150-170 differs from lesson xp 100. | Confirm the celebration screen renders; align XP values.
- 1.* (story) | MED | story-continuity | Only 4 of 8 lessons open with a visual_lesson_screen (1.1, 1.2, 1.3, 1.7); each is a single screen never referred to again (Chikoo's wrong 'cat' prediction in 1.2 s1 is not revisited when the loop is taught). No Minkuu, Jadoo only in 1.3, no link to the World 1 jungle story and no hook telling the student why World 2 exists. Lessons 1.4, 1.5, 1.6, 1.8 start with a bare definition and no character. | Add a 2-3 line World 2 bridge in 1.1 s1, thread one running example (Chikoo's cat/dog AI) through 1.1-1.5, give 1.4/1.5/1.6/1.8 an opening story beat.
- 1.* (explanations) | HIGH | explanation-mismatch | Of ~51 questions only ~19 have an explanation; all matchers, sequence builders, bucket sorts, swipes, T/F and fill-blanks (except 1.7 s5) have none, so a wrong answer gets no teaching. Existing ones mostly restate ('Training helps the model learn from data'). | Add a one-sentence 'why' to every question, especially for c5/c10/c16.
- 1.* (c16 usage) | MED | wrong-type | All 6 c16 'cross out the wrong ones' screens (1.1 s11, 1.2 s11, 1.4 s8, 1.6 s11, 1.7 s11, 1.8 s12) contain exactly ONE wrong statement and ask 'Which statement is WRONG / NOT correct?' - a plain MCQ with an inverted stem, not a cross-out task. Stem and mechanic also conflict in 1.6 s11 where the stored answer is the NON-problem. Stems repeat ('NOT correct' 3x, 'WRONG' 2x) and the wrong option is always an absolute ('must', 'every', 'automatically', 'always', 'guarantee'). | Make c16 'Cross out the 2 statements that are wrong' with 2-3 wrong options, vary stems, use plausible misconceptions instead of absolutes.
- 1.* (terms never defined) | MED | concept-before-taught | 'Model' is used from 1.1 s2 but never defined on a screen (1.3 s6 is one line). 'Data' is a matcher item (1.1 s7) but no teaching screen defines it. 'Label/labeled' used in 1.1 s8 and 1.6 s5 undefined. 'Accuracy' (99% in 1.5 s11, 90% in 1.8 s7) never explained. 'Prediction/predicts' used in 1.2 s1, s4, s5, s9 before 1.3 defines it. | Add one-line plain definitions at first use (model, label, accuracy) or reorder 1.3 before 1.2.
- 1.* (concreteness) | LOW | teaching-quality | The unit is abstract: no number, picture or scenario beyond cat/dog. Ages 10-12 get 'generalization', 'overfitting' with one-sentence definitions and no analogy before the question. | Add one worked example per lesson (see per-lesson notes).
- 1.1 s1 | LOW | story-continuity | Visual story has no media; Chikoo's question 'How can you tell which one is a cat?' is never answered later; no link to World 1. | Resolve the hook in s12 and add art.
- 1.1 s2 | MED | teaching-quality | 'AI can learn by studying examples. These examples give the model information to learn from.' Circular and thin; 'model' undefined; nothing says HOW learning from examples works even loosely. | Add: 'After seeing 1000 cats it notices they tend to have whiskers and pointy ears.'
- 1.1 s3 | MED | bad-distractor | 'What does an AI learn from?' - 'Only one example', 'Random guesses', 'Nothing' are silly; answer is option 1 and restates the previous screen. | Use plausible wrong ideas ('Only from rules a programmer typed in').
- 1.1 s5 | LOW | question-quality | Fill-blank is verbatim recall of the s4 definition. | Fine after shuffle.
- 1.1 s7 | MED | concept-before-taught | Matcher asks 'Data' = 'Information or examples used by AI' but no screen defines data. Right-hand texts copy screen subheadings verbatim, so it tests text recognition. | Add a 'What is data?' line in s2/s4.
- 1.1 s9 | MED | bad-distractor | 'The name of every photographer' and 'A random answer for each picture' are joke options; the correct option is the longest and echoes s8. | Replace with believable alternatives.
- 1.1 s10 | LOW | question-quality | 3-step order is trivially obvious; 'Use the learned patterns' is vague (prediction not yet taught). | Use 'Show examples -> Find patterns -> Try on a new picture'.
- 1.1 s11 | MED | concept-before-taught | Wrong statement 'AI must memorize every example exactly' - memorization/overfitting is not mentioned anywhere in 1.1 (first appears in 1.5). Answer is only guessable from 'must... exactly'. The explanation introduces 'memorize' as a new idea. | Use a misconception taught in 1.1 ('AI needs only one example to learn') or move to 1.5.
- 1.1 s12 | LOW | teaching-quality | Recap 'EXAMPLES -> PATTERNS -> USEFUL OUTPUT': 'useful output' is vague and untaught here. | 'EXAMPLES -> PATTERNS -> GOOD GUESSES on new pictures'.
- 1.2 s1 | LOW | story-continuity | 'Chikoo's AI ... predicts cat' but dialogue is Chikoo in first person ('Oops! I got that one wrong.'), blurring Chikoo and its AI; 'predicts' used before 1.3. | 'Oops! My AI got that one wrong.'
- 1.2 s3 | MED | bad-distractor | 'Can an AI make mistakes while training?' Yes/No/'Only after training'/'Only when it sees pictures': answer given on the previous screen, two options nonsense; a yes/no question as MCQ. | Make T/F or ask 'What should the AI do after a wrong answer?'
- 1.2 s4 | LOW | factual-error | 'An error is the difference between what the model predicted and the correct answer' - for cat vs dog there is no 'difference' a child can picture; in real training error is a number (loss). Easy to read as 'error = wrong answer'. | Add 'The bigger the miss, the bigger the error'.
- 1.2 s6 | HIGH | teaching-quality | Title promises 'learn from mistakes' but the crux is hollow and garbled: 'An error can show the training process that something needs to change. The model can use this information to adjust.' Nothing says WHAT adjusts or how, so the student cannot explain the loop. | Rewrite: 'The AI said cat but it was a dog, so it slightly changes its inner settings so next time dog-like pictures score higher.' Reuse Chikoo's example.
- 1.2 s7 | MED | bad-distractor | 'It deletes the training data' / 'It stops the model from learning' / 'It automatically makes every answer correct' are straw men; correct is the only measured ('can') option. | Use plausible wrong ideas ('Errors mean the AI is broken').
- 1.2 s9 | MED | question-quality | 5-step loop: 'Compare with the answer' and 'Find the error' are the same act, either order defensible. s12 recap drops 'find the error' (PREDICT -> COMPARE -> ADJUST -> REPEAT) so the lesson contradicts itself. | Use 4 steps matching the recap.
- 1.2 s10 | HIGH | wrong-type | Swipe: 3 of 4 cards 'Can Help', only 'Ignore every mistake' is the odd one - trivial; data has no answer key (see data-shape item); cards repeat the s9 steps. | One card per screen with stored answer, 50/50 mix.
- 1.2 s11 | LOW | explanation-mismatch | Wrong statement 'A model must be perfect before training starts' is absurd; explanation 'Models can make mistakes while they are learning' does not say why the option is wrong. | Explain that models start imperfect and improve.
- 1.3 s1 | MED | story-continuity | Visual story switches to Jadoo ('Jadoo gives an AI a picture of an animal') while 1.1/1.2/1.7 use Chikoo. Jadoo is itself an AI smartwatch in World 1, so 'gives an AI' is confusing, and Jadoo never reappears. | Pick one guide for the unit; if Jadoo, 'When you show me a photo, here is what happens inside me'.
- 1.3 s2-s3 | LOW | concept-before-taught | s2 defines prediction using 'input' and s3 options use 'output' before s4 defines input; s3 just repeats s2. | Swap s2/s4 ordering.
- 1.3 s6 | MED | teaching-quality | 'Step 2: Model' is one line ('uses patterns learned during training to process the new input'); 'model' never defined; no example of what happens inside, though that is the lesson title. | Add: 'It checks the new picture for the patterns it learned (pointy ears? whiskers?) and picks the best match.'
- 1.3 s8 | BLOCKER | wrong-type | c15 diagram depends on an external postimg diagramUrl (content unverified) and its shape (draggableParts only, no mapping) does not match the renderer (see data-shape item). | Verify image and fix shape.
- 1.3 s8-s11 | MED | pacing | Four consecutive questions (drag diagram, matcher, MCQ, T/F) test the same three words Input/Model/Prediction with no teaching between. s10 gives its answer in the stem ('predicts "dog" ... What is the prediction?' -> Dog); s11 'The input comes before the prediction' is trivially True. | Cut s11, make s10 'Which part is the input?', add a non-image input example (sentence, sound).
- 1.4 s1 | MED | pacing | Opens with 'What Is Training?' nearly identical to 1.1 s4; s2 MCQ and 1.1 s5/s7 already tested 'what is training'. No hook, no character. | Open with the exam analogy (study vs test) and teach only what is new.
- 1.4 s4 | MED | bad-distractor | 'Testing checks how well a trained [BLANK] works': model/password/screen/dataset - 'password' and 'screen' are jokes. | Use believable confusions.
- 1.4 s5 | LOW | teaching-quality | The key idea 'separate test data' is told without a concrete example (practice sheet vs real exam, which 1.5 s6 uses later); not stated that test data is kept hidden. | Move the student analogy here.
- 1.4 s6 | BLOCKER | wrong-type | Bucket sort has no stored bucket per item (data-shape item). 'Check performance' and 'Evaluate test examples' are near-synonyms, so half the task is one idea; 'Adjust the model' was only taught in 1.2. | Add correct_bucket; use more distinct items.
- 1.4 s7 | MED | bad-distractor | 'They teach the model every test answer', 'remove the need for training', 'guarantee perfect accuracy': absolutes; correct option is the longest and the only hedged one. 'teach the model every test answer' reappears as s8's wrong statement, giving it away. | Equalise lengths; vary s8's wrong statement.
- 1.5 s2 | MED | question-quality | Yes/No as MCQ: 'Only for image AI' nonsense, 'Only when the score is 100%' a fair trap but the explanation does not address it; answer 'No' follows from the one sentence in s1. | Make it a scenario or T/F.
- 1.5 s5, s8 | LOW | bad-distractor | Two near-verbatim fill-blanks of just-shown definitions; s8 'generalization' vs 'generation' look alike (reading trap). | Merge into one scenario question.
- 1.5 s6 | LOW | teaching-quality | Best explanation in the lesson (student memorizes the practice sheet) arrives AFTER the term is already tested at s5; 'memorize' never defined. | Put it before 'What Is Overfitting?'.
- 1.5 s10 | MED | bad-distractor | Great scenario but 'It definitely learned perfectly', 'Testing is unnecessary', 'The model has no training data' are absurd; correct is the only hedged ('may'). | Use plausible alternatives ('The test data is wrong').
- 1.5 s11 | HIGH | question-quality | Swipe labels 'Not Enough' / 'Strong Evidence' do not answer 'Does this alone prove...?'. 'Poor performance on new examples' is evidence AGAINST learning, not 'Not Enough'; 'Good performance on unseen examples' is good evidence yet 'alone prove' is debatable. No answer key stored. | Relabel 'Not enough proof' vs 'Good sign', drop or recast the poor-performance card, add key.
- 1.5 s12 | LOW | pacing | Third question on the same fact (s10, s11, s12); no explanation. | Replace with a new application ('How would you check?').
- 1.5 (lesson) | MED | teaching-quality | Objective 'tell if a model learned or memorized' is only told (s3, one sentence) never shown with numbers (train 99% vs new-data 60%); 'accuracy' undefined. | Add a small two-model score table.
- 1.6 s1 | MED | teaching-quality | Opens with an abstract definition ('useful, correct, complete, and reliable') - four adjectives, no example. | Open with a cat/dog set containing a mislabeled picture.
- 1.6 s2, s4 | MED | bad-distractor | s2 'How colorful the app is', 'How many buttons the app has' (also 'app' is off-topic); s4 'screen', 'password', 'button' joke options and the stem already contains the answer ('learns patterns from its training data'). | Plausible alternatives or drop s4.
- 1.6 s5 | MED | concept-before-taught | 'Wrong Labels' presumes the student knows what a label is; never defined. | Define: 'A label is the correct answer attached to an example, like "dog".'
- 1.6 s6 | LOW | bad-distractor | 'Nothing can happen' / 'automatically fixes all labels' are silly; correct is the only hedged 'may'. | Rework.
- 1.6 s7-s8 | MED | pacing | Problem 2 and 3 are back-to-back text screens with no example: 'useful information is missing' (what? a blurry or cropped photo?) and duplicates 'less variety' (why bad? never said). Student is then asked to sort them. | Give each an example and a consequence; put a question between.
- 1.6 s9 | BLOCKER | wrong-type | Bucket sort without per-item answer (data shape). 'Clear examples' never taught as a term; wording makes split obvious. | Fix shape; use items needing judgment.
- 1.6 s10 | LOW | question-quality | Matcher pairs restate the same words ('Missing information' <-> 'Important details are absent', 'Duplicate data' <-> 'The same example appears repeatedly'); 'Wrong label' <-> 'A dog image labeled as cat' is the s5 sentence. Tests synonyms. | Use new concrete scenarios on the right.
- 1.6 s11 | MED | question-quality | 'Which one is NOT a data-quality problem?' -> 'Correct and useful examples': absurdly obvious; explanation vague; cross-out mechanic ambiguous (see c16 item). | Ask which of 4 dataset descriptions is the worst.
- 1.6 s12 | MED | concept-before-taught | 'Simply collecting more data always fixes every data-quality problem' = False is guessable from 'always/every'; no screen says more data does not fix bad data. No explanation. It is the real insight of the lesson but untaught. | Teach it ('1,000 wrong labels are worse than 100 right ones') and add an explanation.
- 1.7 s1 / lesson | HIGH | teaching-quality | 'Can AI Be Unfair?' never gives one concrete example of unfairness affecting people (face tool worse on some skin tones, voice assistant missing some accents). 'Groups' stays abstract in s1, s6, s9, s10. The story ('notices that the results are different') is never resolved. Bias is defined, but a child never learns why it matters. | Add one age-appropriate real-world example in s1/s4 and resolve the story in s12.
- 1.7 s2/s4 | LOW | teaching-quality | Definition 'an unfair or unbalanced pattern' and s4 'a biased pattern' are circular; 'unbalanced' is not the same as 'unfair'. | Define via who gets worse results.
- 1.7 s3 | LOW | bad-distractor | 'What does bias mean in this lesson?' options 'A type of computer', 'A way to train faster' silly. | Plausible misconceptions ('Any mistake an AI makes').
- 1.7 s5 | HIGH | explanation-mismatch | Explanation field holds a Hinglish roast written for a wrong answer: 'Arey yaar! Tumne toh AI ko swarg se utra hua farishta samajh liya... Ab AI ko zyada shaktimaan mat samjho'. It is shown for correct answers too, is the only question in the unit in this style (all others plain English), and its Marathi version uses learning bad words/'शिव्या' from a neighbour uncle as the example. The lying-child analogy is off-topic for bias; 'wo ek copycat hai' oversimplifies. | Replace with a short neutral explanation; keep Hinglish/Marathi roast for wrong-answer feedback only; remove the swearing example.
- 1.7 s5 | LOW | bad-distractor | Options 'delete', 'hide', 'ignore' vs 'learn': stem nearly gives the answer. | Rework.
- 1.7 s7 | MED | bad-distractor | 'Missing examples always make AI faster', 'automatically creates the missing examples', 'can never affect AI' absurd; correct is hedged. | Plausible options.
- 1.7 s8 | LOW | teaching-quality | Four new sources in one sentence; 'how an AI system is designed or used' is new and unexplained. | Split or give examples.
- 1.7 s9-s10 | MED | pacing | Bucket sort and swipe test the same four ideas back to back (barely represented / missing / groups represented / tested across groups). 'Not Clearly a Warning Sign' holds only the two positive items (trivial); swipe has no answer key. | Merge into one; make items less obvious.
- 1.7 s11 | LOW | question-quality | 'AI automatically removes every bias' is an absolute; 3rd 'NOT correct' stem in unit. | Vary.
- 1.8 s1 | MED | missing-media | media=True is an external giphy GIF with a long token URL (unverified, can disappear, not the app's own CDN like other lessons' postimg webp); relevance/age-appropriateness cannot be confirmed. | Use own-hosted image; check the GIF.
- 1.8 s2 | LOW | bad-distractor | Correct option much longer than the others (auto WARN); distractors generic ('To make the AI faster', 'To remove all training data'). | Equalise length.
- 1.8 s4 | MED | bad-distractor | 'Why can testing only one group be a problem?' wrong options 'always makes the model more accurate', 'removes the need for testing', 'guarantees fairness' absurd. | Plausible options.
- 1.8 s6 | LOW | question-quality | Matcher tests dictionary words 'Groups', 'Performance', 'Comparison' - not concepts the lesson introduced, and the right-hand definitions were never on screen. | Use a scenario matcher.
- 1.8 s7 | HIGH | teaching-quality | The key idea ('90% overall can hide differences') is told abstractly with no numbers and 'accuracy' undefined; nothing shows e.g. Group A 98% vs Group B 70%. | Add a mini table of per-group results.
- 1.8 s8 | MED | bad-distractor | 'Yes. Fairness cannot be tested' and 'No. Accuracy should never be measured' are non-sequiturs; the same fact is tested again in s11 and s12 (3-4 times in one lesson). | Cut s12 or s8.
- 1.8 s10 | LOW | question-quality | Sequence has 4 steps ('Choose groups', 'Test', 'Compare', 'Investigate') but s3/s5/s9 label Step 1-3 and recap is 3 words. | Match them.
- 1.8 s11 | MED | question-quality | Buckets 'Useful Check' vs 'Not Enough Alone': every item is 'not enough alone', so the second bucket is ambiguous; 3:1 split; answer key missing. | Use 'Good fairness check' vs 'Doesn't help'.
- 1.8 s13 | LOW | question-quality | T/F 'Testing different groups can help reveal differences in AI performance' is trivial; no explanation. | Replace with a scenario.
- 1.8 (lesson) | LOW | teaching-quality | Never says what to do after investigating (fix data, add examples), nor what 'groups' means for kids (accent, region, age). | Add a one-liner and examples.

### Top 10

1. All 25 MCQ/fill-blank answers are option 1 with no shuffle; T/F mostly True; c16 answer always last - the quiz is gameable (unit-wide).
2. Data shapes for c5 (no correct_bucket), c10 (cards, no correctAnswer), c15, c7 (string steps), c16 (strings) do not match the renderer: ~13 screens likely ungradable (verify in app).
3. 1.7 s5 Hinglish roast explanation (and Marathi 'swearing neighbour' version) is wrong-answer-toned, shown for right answers, and out of style with the unit.
4. 1.7 whole lesson: bias taught with no concrete example of unfairness; story hook never resolved.
5. 1.2 s6: 'adjust' - the core of 'learning from mistakes' - is unexplained and the sentence is garbled.
6. Terms used before taught: prediction (1.2 before 1.3), model, data, label, accuracy (unit-wide); consider reordering 1.2/1.3.
7. 1.8 s7 and 1.5: 'one score hides differences' and 'train vs test score' are told, never shown with numbers; accuracy undefined.
8. 1.5 s11 swipe: labels Not Enough/Strong Evidence do not fit the stem; the poor-performance card is evidence against, not 'not enough'.
9. Distractor quality: nearly every MCQ has 2-3 joke options plus an obvious hedged correct option (1.1 s3/s9, 1.2 s3/s7, 1.4 s4/s7, 1.5 s10, 1.6 s2/s4/s6, 1.7 s7, 1.8 s4/s8).
10. Repetition and weak feedback: same fact tested 3-4 times (1.3 s8-s11, 1.5 s10-s12, 1.7 s9-s10, 1.8 s8/s11/s12), ~60% of questions have no explanation, and the story is one-off single screens with no World 1 link.


---

## Unit 2 review (World 2: Understand Modern AI) - 9 lessons

Curriculum check: the 9 lesson titles/descriptions match the plan JSON exactly. The script is short, technically cautious and mostly accurate, but weak on teaching (1-2 sentence teaching screens, no worked example, no media) and on assessment (many throwaway distractors, almost no explanations, the same fact tested 3-4 times).

Severity counts (issues, incl. 7 global): BLOCKER 0, HIGH 15, MED 47, LOW 31

### Global issues (apply to every lesson; counted once)

G1 | HIGH | missing media | Every screen in all 9 lessons has media=False. A unit about images, audio, video and diffusion has not one picture, sample output or noise-to-image illustration. | Add at least one visual per lesson (2.4 noise->image strip is essential).
G2 | HIGH | story-continuity | Chikoo appears only in the opening screen of each lesson (one sentence) and vanishes. No Jadoo, no Minkuu, nothing from the World 1 jungle story; voice switches to flat textbook text. Opening scenes are never resolved (what story did the AI write? what did the robot look like?). | Keep Chikoo reacting through the lesson; decide whether Jadoo cameos as the AI being prompted; show/resolve the scene.
G3 | MED | pacing / missing content | The last screen of every lesson ("GEN AI EXPLORER", "GEN AI CREATOR", "TEXT EXPLORER", "IMAGE EXPLORER", "PROMPT STARTER", "PROMPT BUILDER", "OUTPUT EXPLORER", "FACT CHECKER", "AI FACT CHECKER") is a content_screen with heading/badge only and empty body (raw data confirms contentBody/highlightBox all ""). Titles promise an interactive explorer/builder; nothing is delivered. Also each lesson ends with a recap screen right before it. | Remove, or turn into a real activity / "Lesson complete" card with text.
G4 | MED | explanation-mismatch | About 80% of questions have no explanation. Only 2.1 s3/s4/s7, 2.2 s4/s7, 2.3 s8, 2.6 s6 have one. All T/F, all matchers, nearly all fill-blanks. In "why" lessons (2.7, 2.8) the false statements are never explained. | Add 1-sentence explanations, esp. for False answers.
G5 | MED | bad-distractor (pattern) | Distractors are systematically absurd and the right option is the only sensible/longest/hedged one: "The computer must shut down", "The AI stops working forever", "Nothing can change", "It contains words", "A normal word", "Random extra words", "Use random words", "Ask for anything", "Say nothing else". A 10-year-old can answer without the lesson. | Rewrite with plausible misconceptions.
G6 | MED | question-quality (pattern) | Same fact asked repeatedly within and across lessons (see per-lesson notes: 2.1 s3/s4/s5, 2.4 s3/s7/s9, 2.7 s3/s8/s10, 2.8 s5/s7/s8/s9 and 2.9 s3, s10). | Cut duplicates, replace with application/"why" questions.
G7 | MED | question-quality (c16 pattern) | Five c16 questions use negated stems ("NOT", "least useful", "wrong", "bad", "avoid"): 2.2 s7, 2.6 s6, 2.7 s8, 2.8 s8, 2.9 s10. With the convention "student crosses out isCorrect:false options", a stem asking the student to pick the bad one is ambiguous (they might cross out the three good ones). The stored `ans` is the bad option in all five. | Verify isCorrect mapping in the data; reword to "Cross out the ... " and drop negation.

### 2.1 What Is Generative AI? (10 screens, 5 questions: s3 c1, s4 c2, s6 c4, s7 c1, s8 c9)
Verdict: Gets across "it creates new content" but by repetition; no real example of a tool/output, and the recognize/classify/predict contrast it relies on is never taught.

2.1 s1 | LOW | story-continuity | "Chikoo asks an AI to write a short story..." No AI character, no Jadoo link, story never shown. | Show the story or tie to Jadoo.
2.1 s2 | MED | teaching-quality | One-line definition; lists "text, images, audio, video, or code" with no concrete example or sample prompt->output. | Add one example.
2.1 s3 | LOW | bad-distractor | "It only counts things / only sorts information / only stores files": correct is the only option without "only". The stem "What makes Generative AI different?" has no reference point since non-generative AI was not described. | Add the contrast on s1/s2.
2.1 s4 | MED | question-quality | "AI that creates new content is called [BLANK] AI" - answer is the lesson title; "Sorting/Searching/Counting AI" are not real AI types; redundant with s3. | Merge with s3 or make scenario-based.
2.1 s5 | MED | pacing | "Generate = Create: When an AI system creates new content, we call this Generative AI" repeats s2 (and s9 says it a third time). | Replace with an example screen.
2.1 s6 | HIGH | concept-before-taught / wrong-type | Matcher pairs Recognize, Classify, Predict, Generate. Only "Generate" is explained; the other three have no teaching screen in the lesson or unit. No explanation. Also "Predict = make a likely guess" glosses over that generative text is itself prediction (2.3). | Add a screen teaching the four AI tasks before s6, or drop to Generate-vs-not.
2.1 s7 | LOW | bad-distractor | "Counting students", "Sorting names alphabetically" are not AI tasks at all; only "Checking whether a photo has a cat" is a real contrast. | Use AI tasks (spam detection, recommendations).
2.1 s8 | LOW | question-quality | "Generative AI can create more than just text." True, guessable, no explanation. | Add explanation; pair with a False statement.
2.1 s9 | LOW | factual-error (mild) | "creates new digital content from an instruction or request" - fine for age, but it silently introduces "instruction" (prompt) before 2.5. | Acceptable.
2.1 s10 | MED | pacing/missing content | "GEN AI EXPLORER" empty (G3).

### 2.2 What Can Generative AI Create? (10 screens, 5 questions: s3 c5, s4 c1, s6 c4, s7 c16, s8 c1)
Verdict: Lists the five content types adequately; questions are surface-level and the lesson has zero media even though it is about images/audio/video.

2.2 s1/s2 | LOW | pacing | s1 scene ("a story, an image, a song, a video, and a computer program") and s2 ("text, images, audio, video, and code") say the same list twice. | Merge; show the five outputs.
2.2 s3 | MED | question-quality | Bucket sort has 4 items for 4 buckets (one each) so it is not really sorting, and there is no Code bucket although code is the fifth type taught. Items give away the bucket by the verb (Write/Draw/Make a song). | Add Code bucket, 2 items per bucket.
2.2 s4 | MED | bad-distractor | "A physical computer" absurd; "A photograph" is confusing because AI can generate photo-like images, and "Audio" is not parallel with a code-writing request. | Use Text/Image/Audio.
2.2 s6 | LOW | question-quality | Matcher repeats s3 almost exactly (story/robot/song/program vs text/image/audio/code), and omits video. | Replace with a different task (e.g. choose the right tool for the job).
2.2 s7 | MED | question-quality / wrong-type | c16 stem "Which one is NOT digital content that Generative AI could create?" (see G7). Answer "A physical laptop" is a trick for a 10-year-old (AI can design a laptop, control 3D printers, etc.); explanation hedges "does not directly manufacture". | Reword as "Cross out what AI can create from a prompt: a song, a video, a story, a physical laptop"; or use c1.
2.2 s8 | MED | question-quality / bad-distractor | "Why can two Generative AI tools feel different?" Vague stem ("feel"); correct is the long hedged one; others absurd ("cannot create anything", "only store files"). No explanation. | "One tool makes pictures, another writes text. Why?" with plausible distractors.
2.2 s9/s10 | MED | pacing | Recap then empty "GEN AI CREATOR" (G3).

### 2.3 How Does AI Create Text? (11 screens, 6 questions: s3 c1, s5 c2, s6 c4, s7 c7, s8 c1, s9 c9)
Verdict: Best lesson; the read-predict-add-repeat loop is taught and tested well, but jargon is front-loaded and the "sun rises" question is a poor illustration.

2.3 s1 | LOW | teaching-quality | "How Did It Know?" - the sentence being completed is never shown.
2.3 s2 | HIGH | concept-before-taught | First teaching screen: "A language model looks at the text so far and predicts what token could come next." "Language model" is never given its own definition (only appears in the s6 matcher) and "token" is only defined two screens later on s4. | Define language model in kid words; introduce a concrete example before "token".
2.3 s3 | MED | typo/bad-distractor | "What happened tomorrow" is ungrammatical (should be "will happen"); "What is inside your computer" and "Which button you will press" are silly. | Fix grammar; use realistic distractors.
2.3 s4 | LOW | teaching-quality | Token defined with no example. Kids will ask what the tokens of "unhappy" are. | Add "un + happy".
2.3 s5 | MED | question-quality | Fill-blank "The model predicts the next [BLANK]": distractors screen/image/button are silly; duplicates s3. | Merge s3 and s5.
2.3 s6 | LOW | question-quality | "Prediction = What could come next" and "Generation = Creating the response" are circular; "Language model = AI model that works with language" is vague. No explanation.
2.3 s7 | LOW | question-quality | Good activity, but the step "Repeat" is vague (repeat until when?). | "Repeat until the answer is finished".
2.3 s8 | HIGH | question-quality / explanation-mismatch | "Complete: 'The sun rises in the...'" - options east/sandwich/keyboard/ocean (3 silly). It demonstrates a world fact, not context-dependent prediction, and the explanation ("The words already written give context for predicting") does not fit; it also suggests the AI "knows" facts, setting up 2.8's confusion. | Use "Once upon a time, a brave ..." with two plausible endings.
2.3 s9 | LOW | question-quality | T/F restates the lesson; true is guessable; no explanation.
2.3 s10 | MED | teaching-quality | Recap never says the model picks among several likely tokens - the bridge to 2.7 (variation). | Add one line.
2.3 s11 | MED | pacing | "TEXT EXPLORER" empty (G3).

### 2.4 How Does AI Create Images? (12 screens, 6 questions: s3 c1, s5 c2, s7 c7, s8 c4, s9 c1, s10 c9)
Verdict: States the noise-to-image idea in words only; with no image or analogy the objective ("diffusion") is just a labelled sentence, and one matcher uses an untaught term.

2.4 s1/s2 | HIGH | teaching-quality / missing media | "From Noise to Picture" with not a single picture; "random visual noise" has no analogy (TV static, fog clearing). | Add an image strip and an analogy.
2.4 s3 | LOW | bad-distractor | "A printer", "A physical camera" silly; "A finished image" is not wrong in general (editing starts from images). | Replace printer.
2.4 s4 | LOW | teaching-quality | "Noise" defined by what it is not. | Add "like TV static".
2.4 s5 | MED | question-quality / concept-before-taught | Fill-blank reuses the definition wording; distractor "prompt" is not taught until 2.5, and "code"/"token" are from other lessons. | Use unrelated distractors.
2.4 s6 | LOW | factual (mild) | Omits that the text prompt guides the denoising, and that models were trained on real images; fine simplification but leaves the prompt out of the process entirely. | Add one line.
2.4 s7 | LOW | pacing | Three-step sequence is trivial and s3 and s9 ask the same thing (three questions, one fact).
2.4 s8 | HIGH | concept-before-taught | Matcher includes "Prompt - Describes what to create". Prompt appears nowhere in lesson 2.4 and is taught in 2.5. | Teach prompt first or reorder lessons.
2.4 s9 | MED | bad-distractor | "Image -> printer -> noise", "Prompt -> physical camera -> image", "Noise -> music -> image" are absurd; duplicates s7. | Remove.
2.4 s10 | MED | question-quality | "Every Generative AI system creates images using exactly the same process." False, but the lesson only said "many" systems; no screen mentions that others differ, no explanation. | Add the fact to teaching text/explanation.
2.4 s11/s12 | MED | pacing | Recap then empty "IMAGE EXPLORER" (G3).

### 2.5 What Is a Prompt? (10 screens, 5 questions: s2 c1, s4 c2, s6 c3, s7 c1, s8 c9)
Verdict: Defines prompt adequately, but opens with a quiz before teaching and has no examples of good/bad prompts (deferred to 2.6).

2.5 s2 | HIGH | concept-before-taught / question-quality | First screen after the scene is an MCQ before "prompt" is defined. The quoted prompt "Make a picture!" is not in the s1 text. Three of four options start with "exactly" (exact picture/colors/character) so the odd one out is obvious. | Move after s3; vary the distractors.
2.5 s3 | LOW | teaching-quality | Good definition ("create, answer, change, or do") but no example prompt. | Add two examples.
2.5 s4 | LOW | question-quality | Fill-blank answer is the word just defined; "pixel/dataset" are untaught. | OK.
2.5 s5/s9 | MED | pacing | "A Prompt Gives Direction", s3 and the recap "PROMPT = DIRECTION" all say the same sentence.
2.5 s6 | MED | wrong-type | Sentence builder "Build a clear image prompt" has only 7 chips, no distractors, one accepted order; the lesson has not shown what "clear" means (2.6). | Add distractor chips or move to 2.6.
2.5 s7 | LOW | bad-distractor | "The AI must give exactly the same result / Nothing can change / stops working forever" silly; also tension with 2.7 (results vary even with the same prompt). | Rewrite.
2.5 s8 | LOW | question-quality | "A prompt must use complicated words" - trivially False.
2.5 s10 | MED | pacing | "PROMPT STARTER" empty (G3).

### 2.6 What Makes a Prompt Good? (12 screens, 7 questions: s3 c1, s5 c4, s6 c16, s7 c3, s8 c1, s9 c9, s10 c1)
Verdict: Names goal/subject/details/constraint but never shows a weak prompt being improved; constraints are only tested in one question.

2.6 s1 | LOW | story-continuity | Robot scene is never resolved.
2.6 s2/s3 | MED | question-quality | s3 "What matters most in a useful prompt?" is opinion-flavoured; strawman distractors (longest sentence, complicated vocabulary, repeating). Duplicates s9 and the s11 recap. | Cut one.
2.6 s4 | HIGH | teaching-quality | The four parts (goal/subject/details/constraints) are given in one sentence with no example prompt broken into parts - the core of the lesson. | Show one prompt colour-coded into the 4 parts.
2.6 s5 | MED | question-quality | Goal vs Subject vs Details are abstract and hard to tell apart without an example; kids will guess. | Base the matcher on a highlighted example prompt.
2.6 s6 | HIGH | question-quality / wrong-type | c16 "Which prompt gives the LEAST useful direction?" -> "Robot." (see G7). The other three are near-identical, and "Make a picture of a robot on Mars." is vaguer than the "blue robot walking" ones, so ranking is arguable. | Reword to "Cross out the prompt that is too vague" with one clearly vague option.
2.6 s7 | LOW | wrong-type | Sentence builder with no distractors; "for a student" vs s8 "for a beginner" (inconsistent). | Add distractor chips.
2.6 s8 | MED | bad-distractor | "Use random complicated words / Say nothing else / Ask it to guess" silly; correct option is the only sensible one.
2.6 s9 | LOW | question-quality | "A good prompt must always be very long" - duplicate of 2.5 s8, "always" trick.
2.6 s10 | MED | question-quality | "Chikoo wants exactly 5 bullet points. What should he add? A clear constraint" - constraint got one sentence on s4; options "Nothing / Random extra words / completely different topic" silly. | Offer concrete prompt wordings as options.
2.6 s12 | MED | pacing | "PROMPT BUILDER" empty (G3); 3 teaching screens vs 7 recall questions.

### 2.7 Why Can AI Give Different Answers? (12 screens, 7 questions: s3 c1, s5 c2, s6 c4, s7 c1, s8 c16, s9 c9, s10 c1)
Verdict: Says THAT outputs vary but never explains WHY, which the title promises; four of seven questions test the same fact.

2.7 s2 | HIGH | teaching-quality | The only reason given: "generation can involve different possible choices." No link to the token choice (2.3) or random starting noise (2.4). | Add: several next words are likely and the AI may pick a different one; images start from different noise.
2.7 s3 | MED | bad-distractor | "The stories must always be identical / AI cannot write stories / The computer must shut down" - the last is a joke option.
2.7 s4/s5 | MED | question-quality / concept-before-taught | Fill-blank asks back the word just defined; distractors "training" and "classification" were never taught in this unit. | Use taught words.
2.7 s6 | LOW | question-quality | Third matcher of the same form; "Output" is used as a term without ever being introduced. | Introduce "output".
2.7 s7 | MED | question-quality | "If you need AI to follow a specific format, what can help?" Off-topic (format control, not variation); distractors "Give no instructions / Use random words / Ask for anything". | Move to 2.6 or reword.
2.7 s8 | MED | question-quality / wrong-type | c16 "Which statement is wrong?" (see G7). Duplicate of s3 and s10; "must be exactly identical" is a strawman. | Replace with a "why" question.
2.7 s9 | MED | question-quality | Compound statement ("Clear instructions can guide... even though generation can still vary") - True; hard for kids to parse. No explanation. | Split in two.
2.7 s10 | MED | bad-distractor / factual | "The AI ignored the prompt completely" is a real thing AI image tools do and is offered as a wrong answer; "images must be copied" silly. | Replace the distractor.
2.7 s11 | LOW | teaching-quality | Recap says constraints/clear prompts can guide results - first time stated, never taught. | Move into s2.
2.7 s12 | MED | pacing | "OUTPUT EXPLORER" empty (G3).

### 2.8 Why Does AI Sometimes Make Things Up? (11 screens, 6 questions: s2 c1, s4 c2, s5 c9, s7 c1, s8 c16, s9 c1)
Verdict: Delivers "sounds right but can be wrong - check it"; the "why" is one sentence and no real hallucination example is ever shown.

2.8 s1 | MED | teaching-quality | "some information is wrong" - the wrong information is never shown. | Show a concrete fake fact.
2.8 s2 | HIGH | concept-before-taught / bad-distractor | Question before the teaching screen; options "It is written in sentences / It contains words / It answers a question" could never be "the problem". | Move after s3; realistic options.
2.8 s3 | MED | teaching-quality | No example; "make things up" in the title may suggest lying/intent - never clarified that the AI is predicting likely text, not lying. | Add example and one line on that.
2.8 s5 | LOW | question-quality | "If an AI sounds confident, its answer must be correct." Obvious False, no explanation.
2.8 s6 | MED | teaching-quality | The key "why" ("built to generate likely text") arrives after 4 questions, is one sentence and does not reference the 2.3 loop. | Add earlier and link to 2.3.
2.8 s7 | LOW | bad-distractor | Correct option is the longest and only hedged one; restates s6.
2.8 s8 | MED | question-quality / wrong-type | c16 "Which is a bad way to treat an important AI answer?" (see G7); duplicates s5, s9 and 2.9 s10.
2.8 s9 | MED | bad-distractor / pacing | "Believe it immediately / Share it without checking / Assume it must be true" are one wrong idea three times. Nearly identical to 2.9 s3.
2.8 s11 | MED | pacing | "FACT CHECKER" empty (G3).

### 2.9 How Can We Check an AI Answer? (13 screens, 7 questions: s3 c1, s5 c1, s7 c4, s8 c7, s9 c1, s10 c16, s11 c9)
Verdict: Gives a usable 4-step check (read, find source, compare, decide) but never applies it to an example and its "warning sign" advice contradicts 2.8.

2.9 s1 | LOW | teaching-quality | "an important topic" never named.
2.9 s3 | HIGH | pacing / redundancy | "What should you do with an important AI-generated fact? Check it with a reliable source" repeats 2.8 s9 with the same silly distractors ("Trust it immediately", "Share it immediately", "Assume it is correct"). | Replace with a scenario.
2.9 s4 | HIGH | teaching-quality / factual | "Look for strange claims, missing details, contradictions" - but 2.8 taught that hallucinations sound believable, not strange. Telling kids to rely on strangeness is misleading. | Add: "wrong answers often sound normal, so always check important facts."
2.9 s5 | HIGH | bad-distractor / question-quality | "What is one warning sign in an AI answer?" options "A clear sentence / A short answer / A normal word" are absurd; and clear, confident, normal-sounding text is exactly the 2.8 risk. | Use real warning signs (no source, very precise numbers, contradicts itself).
2.9 s6 | LOW | teaching-quality | Good sources list; add "ask a teacher/parent" and note that sources can be wrong too.
2.9 s7/s8 | MED | pacing | Matcher and sequence cover the same four steps; Find a source vs Compare descriptions overlap. One exercise suffices.
2.9 s9 | MED | age-appropriateness / question-quality | Good safety message (medical/legal/financial -> expert), but distractors are lopsided ("Share it immediately") and a 10-15 year old audience needs "a doctor, parent or teacher".
2.9 s10 | MED | question-quality / wrong-type | c16 "Which habit should you avoid?" (see G7); duplicates 2.8 s8.
2.9 s11 | LOW | question-quality | "especially important when the information could affect an important decision" - trivially True.
2.9 s12 | LOW | teaching-quality | Recap uses a 3-step mnemonic (USE AI -> THINK -> CHECK) that differs from the 4-step process taught.
2.9 s13 | MED | pacing/missing content | "AI FACT CHECKER" empty (G3). The unit ends with no worked example or hands-on "check this answer" activity, which is the lesson's real objective.

### Ranked top 10
1. G1 / 2.4 s1-s2 - No media anywhere; the image-diffusion lesson has no image, 2.2 has no samples.
2. 2.4 s8 - "Prompt" tested in a matcher one lesson before it is taught (also 2.4 s5 distractor).
3. 2.7 s2 - Lesson titled "Why" gives no real reason; no link to token choice (2.3) or random noise (2.4); 4 of 7 questions repeat "outputs can differ".
4. 2.9 s4/s5 - "Strange or unsupported claim" as warning sign contradicts 2.8's point that wrong answers sound normal; s5 distractors are absurd.
5. 2.1 s6 - Recognize/Classify/Predict never taught before the matcher.
6. 2.3 s2 / s8 - "language model" and "token" used before definition; "sun rises" example does not illustrate context and its explanation does not match.
7. G7 - five c16 negated-stem questions (2.2 s7, 2.6 s6, 2.7 s8, 2.8 s8, 2.9 s10): verify isCorrect mapping and reword to "cross out".
8. 2.5 s2 / 2.8 s2 - quiz question before any teaching, with absurd options.
9. G3 - nine empty "EXPLORER/BUILDER/CHECKER" screens promise activities that do not exist.
10. G2/G4/G5 - Chikoo is a one-line cameo, no Jadoo/Minkuu; about 80% of questions have no explanation; distractors are consistently silly.


---

## Unit 3 audit (World 2: Understand Modern AI), 9 lessons, 53 questions

Format: `U.L sN | severity | category | problem | fix`. Items already in auto_checks.txt (missing explanations, long-correct-option warnings, 2-pair matchers, chipsCorrect mismatch on 3.5 s9 / 3.6 s10, empty 3.9 s14 body) are not repeated unless built on.

### Unit-wide findings

- 3.* all MCQ + fill-blank | BLOCKER | wrong-answer-key (position) | In stored order the correct answer is option 1 in EVERY c1 and c2 question of the unit (about 31 of 31: e.g. 3.1 s3/s5/s10, 3.2 s3/s6/s9, 3.3 s2/s6/s7/s9, 3.4 s3/s4/s6/s11, 3.5 s3/s4/s6, 3.6 s3/s4/s8, 3.7 s3/s7/s8/s10, 3.8 s2/s7/s10/s13, 3.9 s2/s6/s10). A student who always taps the first option scores 100%. | Shuffle options at render time, or re-order stored options so the answer is spread across positions.
- 3.* MCQ/fill distractors | HIGH | bad-distractor | Distractors are almost always hardware/visual nonsense ("computer screen", "keyboard", "font", "wallpaper", "pixels", "frames", "folders", "file color", "football score", "random recipe"). Many are repeated across lessons (screen, font, keyboard). The correct option is the only one that is on-topic, so questions can be solved with zero understanding. Several correct options are also much longer than the rest (3.2 s3, 3.3 s2, 3.4 s6/s11, 3.6 s3/s8, 3.8 s2, 3.9 s2). | Write at least 2 plausible distractors per question (near-misses such as "A token is always one whole word", "Vectors are lists of letters", "Context window = how long the model has been running"), and equalise option length.
- 3.* all lessons | HIGH | teaching-quality | The unit has no worked concrete example of its core ideas. Tokens never shown being split (e.g. "unhappiness" -> "un / happi / ness"); vectors never shown representing something real; embeddings never shown with "cat is close to dog, far from car"; context window has no size example. Kids are asked to memorise definitions. | Add one concrete example screen (with media) in 3.2, 3.5, 3.6, 3.4.
- 3.* all lessons | HIGH | pacing / question-quality | Every lesson re-asks the same definition 3 to 4 times (MCQ "What is X?", fill-blank "X is ... [BLANK]", true/false restating it, MCQ "main idea of X", sentence builder of the definition, Remember screen). Example: 3.4 s3, s4, s9, s11 are one fact; 3.5 s3, s4, s9(builder) all "ordered list of numbers". Little application or reasoning. | Cut to 1 recall question per fact and replace the rest with applied scenarios (spot the token split, pick which context to add, which of two sentences is closest in meaning).
- 3.* story | MED | story-continuity | Only 3 of 9 lessons open with a visual story screen (3.1, 3.2, 3.5) and each is one sentence with no follow-up. Chikoo disappears after screen 1; Jadoo/Minkuu and the World 1 jungle never appear; no mention of what happened in Unit 1/2. In 3.1 s1 "Chikoo wants to answer a question, but first it needs to understand the words" casts the mascot as the AI itself, which clashes with World 1 where Jadoo was the AI. | Pick one framing (Chikoo as the learner/explorer, or Chikoo running a language model "pet"), reuse it in every lesson opener and in the Unit Complete screen.
- 3.* c9 true/false | LOW | question-quality | T/F items use absolute giveaways ("can only", "must always be exactly", "always better", "unlimited") for every False answer (3.1 s8, 3.2 s8, 3.4 s9, 3.9 s9) and a plain restatement for every True. Students learn the "absolute word = False" trick. | Include a True statement with a qualifier and a False statement without absolutes.
- 3.* | LOW | factual-error (anthropomorphism) | "understand", "Chikoo ... needs to understand the words" and "AI looks at surrounding words ... to understand which meaning makes sense" are used throughout without noting that models predict from patterns. Acceptable for age 10 but never balanced anywhere. | One line in 3.1 or 3.3: "It does not understand like a person; it uses patterns".

### 3.1 What Is a Language Model? (5 questions)
Verdict: Defines the term correctly but never names a real example (ChatGPT/Gemini/Claude) so it stays abstract; objective partly met.
- 3.1 s2 | MED | teaching-quality | Definition only; no familiar example (chatbot, autocomplete on a phone). "Trained", "patterns in text" are not unpacked. | Add "like the autocomplete on your phone, but much bigger" and show one example sentence.
- 3.1 s3 | LOW | bad-distractor | "A computer screen for writing text" and "A database containing every sentence" are weak; "A machine that only translates" is the only plausible one. Correct option is the longest. | Better wrong options: "A program that follows fixed spelling rules", "A dictionary stored on a computer".
- 3.1 s5 | MED | question-quality | "A language model learns patterns in [language]" is circular and the answer is the lesson's own noun; distractors "electricity / screens / batteries" are silly. Also option order puts answer first. | Change to "learns patterns from large amounts of [text]" with distractors like "pictures", "music".
- 3.1 s7 | LOW | wrong-type / explanation | Matcher covers 3 of the 5 tasks just taught (answer questions missing); no explanation. Fine as a check but "Generate -> Create new text" is vague next to "Summarize". | Add "Answer questions" or make it a scenario sort.
- 3.1 s8 | LOW | question-quality | "can only generate text and cannot work with existing text" is an absolute-word giveaway. | Rephrase to a scenario: "A language model can shorten a long article".
- 3.1 s10 | LOW | pacing | Third repeat of the same definition (s3, s5, s10, s9 Remember). | Replace with an application item.

### 3.2 What Are Tokens? (5 questions)
Verdict: Gives the definition but fails to show tokenisation, so a student cannot actually answer "how is this text split?"; objective weakly met.
- 3.2 s1 | MED | teaching-quality / missing media | Title "Chikoo Breaks a Sentence Apart" promises a visual breakdown; the screen is one sentence of text with no sentence shown being split. | Show "Chikoo loves unbelievable pizza" split into tokens, with media.
- 3.2 s2, s4 | HIGH | teaching-quality | "A token can be a whole word, part of a word, punctuation, or another small piece" and "Some words can be represented as multiple tokens" never give one example. Kids cannot tell what is or is not a token. | Add concrete split example and note that a token is roughly 3/4 of an English word.
- 3.2 s5 | MED | question-quality | Matcher "Word -> A unit of language that can contain one or more tokens" is confusing (a word can be split into tokens, not "contain" in the usual sense), and "Punctuation -> Symbols such as commas" is not related to tokens. Mixes three unrelated ideas. | Match example strings (e.g. "un", "!", "cat") to "part of a word / punctuation / whole word" token types.
- 3.2 s6 | LOW | bad-distractor | pixels / frames / folders are image/video words; "tokens" is the only text word. No explanation. | Use "letters", "chapters", "pages" as distractors.
- 3.2 s7 | MED | concept-before-taught | "models have limits on how much text they can handle at once" foreshadows context windows (taught in 3.4) with no name; the claim "the number of tokens matters" is asserted but not tied to anything students can see (cost, limits). | Link explicitly: "That limit is measured in tokens; you will meet it in lesson 4."
- 3.2 s8, s3, s9 | LOW | pacing | s3 and s9 are the same question ("What is a token?" / "Why are tokens important?" with the same correct option wording as the definition). Correct options both much longer. | Merge; replace s9 with "How many tokens might 'unbelievable' be?"-style reasoning.
- 3.2 s10 | LOW | pacing | Remember screen is the last screen and there is no final check after it. Fine.

### 3.3 How Does AI Understand Context? (6 questions)
Verdict: The "bank" example is good, but context is asked about before it is defined and the lesson never says how AI uses it; objective partly met.
- 3.3 s1/s2 | MED | concept-before-taught | s1 never uses the word "context"; s2 immediately asks "What does context mean in language?" So the definition appears only in the answer options. | Add the word and definition to s1 (or move s2 after s3).
- 3.3 s3 | LOW | teaching-quality | The two bank sentences are in one dense paragraph with no highlight or media. | Use highlightBox / two lines / picture of money vs river.
- 3.3 s4 | LOW | wrong-type | Two-pair matcher is trivial (2 items, 50% guess). | Add a third sense ("a bank of snow", "blood bank") or use MCQ.
- 3.3 s6 | MED | question-quality | Fill-blank repeats the s2 definition word for word, and the answer is already in the s2 answer list. | Replace with applied item (which words in the sentence tell you which "bank"?).
- 3.3 s9 | MED | question-quality | "Maya put the book on the table because it was heavy": "it" can plausibly be the table (classic Winograd-style ambiguity: a heavy table is why the book was put there? less likely, but "The table" is not clearly wrong to a 10 year old). Explanation says "most naturally", which admits ambiguity. | Use an unambiguous pair: "The cat chased the mouse because it was hungry/it was fast".
- 3.3 s5, s8 | MED | teaching-quality | Says "AI looks at surrounding words" but never explains how (the model reads the whole sentence at once). Pronoun screen is introduced out of nowhere and is not in the title/objective. | One line on how the model weighs nearby words.
- 3.3 s10 | LOW | question-quality | Trivial True; no explanation.

### 3.4 What Is a Context Window? (6 questions)
Verdict: Idea is delivered clearly with a good desk analogy, but no sense of scale and the same fact is asked four times.
- 3.4 s2 | MED | concept-before-taught | "context window" explained with "information a model can consider" using the word "context" from 3.3 only loosely; no numbers/scale (e.g. thousands of tokens, about pages of text). | Add scale example.
- 3.4 s4 | LOW | bad-distractor | "one year / one screen color / one keyboard" is silly; question restates the definition just given in s2/s3. | Remove or turn into a scenario.
- 3.4 s5, s10 | LOW | teaching-quality / missing media | The desk analogy and "Why It Matters" are the best screens but have no picture; s10 has media=True while the desk screen does not. s5 desk analogy says "cannot keep putting unlimited papers" but never says what happens to the old papers (they fall off/forgotten), which is the key consequence. | Show a desk with papers falling off the edge.
- 3.4 s6 | LOW | question-quality | Fine, but the "long conversation" consequence was never taught before this question (s1/s5 only imply it). | Add a sentence to s5.
- 3.4 s7 | LOW | factual-error | "More tokens mean more text can fit" is OK, but tokens first appeared two lessons ago with no refresher; also the output of the model also counts toward the window (omitted). | One-line refresher.
- 3.4 s8, s9, s11 | MED | pacing | Three consecutive recall items (matcher, T/F, main idea) after only one new screen; s3, s4, s9, s11 test the same fact. s9 "unlimited" giveaway. | Drop s9 or s11.
- 3.4 s10 | LOW | teaching-quality | "Good AI systems need the right information, not just more information" is stated here and again in 3.9 s1, but never as a question. Fine as foreshadowing; there is no question until s11.

### 3.5 What Is a Vector? (5 questions)
Verdict: Defines "ordered list of numbers" but never shows what such a list represents, so the "why" of the title is missing; weakest conceptual lesson of the unit.
- 3.5 s1 | LOW | story-continuity | "Chikoo now needs a way to represent information using numbers so computers can compare it" is a non sequitur from 3.4 (context window); no bridge. | Add a bridge line.
- 3.5 s2-s7 | HIGH | teaching-quality | The only example vector, [2, 5, 8], arrives on s7 (after 3 questions) and represents nothing. No example like a colour [255, 0, 0], a point on a map, or [height, weight]. Vectors being "positions" and "similar when close" is never visualised. | Put a concrete example in s2 and use it in the questions.
- 3.5 s4 | LOW | pacing | Fill-blank duplicates s3 (answer is again "numbers"; option 1). | Remove or make it use the example.
- 3.5 s6 | LOW | bad-distractor | "Vectors replace every AI model", "only useful for drawing" are silly; correct is the longest. | Realistic wrong options ("Vectors store full sentences letter by letter").
- 3.5 s7/s8 | MED | question-quality | s7 text says "changing the numbers or their positions changes the vector"; s8 asks whether changing numbers "can change what the vector represents". The jump from "different list" to "different meaning" was never taught. | Align wording or show a two-colour example.
- 3.5 s9 | MED | wrong-type | Sentence builder of the definition is rote memorisation and (auto check) chipsCorrect do not join to targetSentence, so it may mark a correct build wrong. The chip "A" is capitalised, giving the first word away. | Replace by "Which of these is a vector? [3,7,1] / 'cat' / 7 / ..." ; if kept, fix chips.

### 3.6 What Are Embeddings? (6 questions)
Verdict: Accurate but abstract, jargon-heavy and example-free; a 10 year old will memorise "numbers that capture meaning" without seeing it.
- 3.6 s2 | HIGH | teaching-quality | "numerical representation of information that captures useful patterns of meaning" and "embedding can represent what the text means in a vector" are dense jargon with no example. | Add "cat -> [0.2, 0.9...], dog -> close numbers, car -> far numbers" illustration.
- 3.6 s1/s2 | LOW | factual-error | "AI can represent the meaning of text using numbers" and "represent what the text means" overstate; an embedding captures some aspects of meaning learned from data, not meaning itself. | Say "captures a lot about the meaning".
- 3.6 s4 | LOW | typo/grammar + bad-distractor | "An embedding represents information using [BLANK] in a vector" is awkward ("numbers in a vector"); distractors "colors / sounds / screens" are silly; duplicates s3. | "An embedding turns information into a vector of [numbers]".
- 3.6 s5/s6 | MED | wrong-answer-key (ambiguous matcher) | Matcher: Vector = "An ordered list of numbers", Embedding = "A vector representation that captures useful meaning or features". An embedding is also an ordered list of numbers, so the Vector description fits both; only elimination works. 2 pairs only. | Match "Vector" to "[3, 1, 4]" example and "Embedding" to "Numbers that place 'dog' near 'puppy'".
- 3.6 s7 | MED | teaching-quality | "close to each other in a mathematical space" is jargon with no analogy (map, coordinates). | Add a map analogy: similar things are neighbours.
- 3.6 s8 | MED | concept-before-taught | "searching by meaning" appears before search, keyword vs semantic search are taught (3.7/3.8). Also correct option is the longest. | Move to 3.8 or ask about "compared".
- 3.6 s9 | LOW | question-quality | Plain restatement of s2 True/no explanation. 
- 3.6 s10 | MED | wrong-type | Sentence builder of a definition; chipsCorrect mismatch (auto); "An" capital gives the start. | Replace with a "which are close in meaning" item.

### 3.7 How Does AI Find Similar Meaning? (6 questions)
Verdict: Demonstrates the idea of similar meaning (cake example) but never explains how a computer measures "similar" despite the title.
- 3.7 s2 | MED | typo/grammar | "How do I make a cake? and What are the steps for baking a cake? use different words" has no quotes/line breaks, so it reads as one confusing sentence. | Put each question on its own line or in quotes.
- 3.7 s2-s4 | MED | teaching-quality | Lesson title asks "how"; content only says embeddings are "compared". The idea of distance/closeness (closer numbers = more similar) taught in a picture is missing. | Add a simple 2-D picture.
- 3.7 s5 | MED | wrong-type | Prompt says "Match the step with what happens", which is a sequence (text -> embedding -> comparison), but it is a matcher where "Text -> The original words" is a tautology. | Use c7 sequence builder.
- 3.7 s6/s7 | MED | concept-before-taught | "keyword search" and "semantic system" appear in s6 text (semantic never defined as "about meaning") and s7 asks "semantic similarity" directly. Semantic search is the next lesson's topic. | Define "semantic = about meaning" on s6.
- 3.7 s7, s8, s9, s3 | MED | pacing | All four test "similar meaning, not same words" (s3, s7, s8, s9, s10). Five questions on one idea. | Cut s8 and s9.
- 3.7 s7 | LOW | bad-distractor | "It only counts the number of words / ignores meaning / only punctuation" are all absurd and begin with "only/ignores". 
- 3.7 s10 | LOW | question-quality | Too easy: the other three pairs ("The sky is blue", "My shoes are wet", "The train arrived late") are unrelated nonsense; no near-miss (e.g. "How can I learn Java?"). Explanation says "ways to learn Python", fine. | Add a hard distractor like "How can I teach Python?".

### 3.8 How Does Semantic Search Work? (7 questions)
Verdict: Clear step-by-step pipeline, but heavy overlap with 3.7 and 3.6, and the order questions are asked twice.
- 3.8 s1/s2 | LOW | bad-distractor | Options "Only exact spelling / Only the number of words / Only the file names" all start with "Only" (pattern giveaway, same in s7 "Only exact copies"). Correct option longest. | Vary.
- 3.8 s5 | HIGH | concept-before-taught | The sequence question lists "The embedding is compared with stored information" as step 3, but Step 3 is only taught on s6, after the question. A student must guess. | Move s5 after s6 or ask only steps 1-2.
- 3.8 s5 and s9 | MED | pacing | Same sequence tested twice (3 steps, then 4 steps), c7 then c6 types for the same content. `steps` equal `correct order` in the data; confirm the UI shuffles. | Keep s9 only.
- 3.8 s4/s6 | MED | factual-error (omission) | The pipeline never mentions that the stored documents were turned into embeddings in advance; kids may assume the system embeds everything at query time. | Add "the library was already converted earlier".
- 3.8 s10 | LOW | bad-distractor | "screen size / font / file color": silly; answer repeated from s2/s7 (fourth time). No explanation.
- 3.8 s11/s12 | MED | pacing | s11 re-teaches keyword vs semantic, already taught in 3.7 s6; s12 is a 2-pair matcher (trivial). | Merge with 3.7.
- 3.8 s13 | LOW | bad-distractor | Good scenario but distractors ("same number of letters", "larger font") repeat the earlier silly set. |

### 3.9 Why Does AI Need the Right Context? (7 questions)
Verdict: Idea (relevant context helps) is fine but the lesson is shallow and ends flat; the headline promise "more info is not better" is never actually shown.
- 3.9 s1 | MED | teaching-quality | Heading "More Information Is Not Always Better" but the body only says missing/unrelated context hurts; it never demonstrates "too much" hurting. | Show an example where extra text distracts the answer.
- 3.9 s2 | MED | question-quality | Asked before any example (s3 comes after); correct option is much longer than the other three. |
- 3.9 s4 | MED | bad-distractor | Bucket sort: "A list of pizza toppings" and "A shopping receipt" are obviously irrelevant, and the science syllabus/exam date obviously relevant; no borderline item. Also a sort for a "school's science exam" requires that the AI know which school. | Add borderline items ("Last year's results", "The principal's lunch menu").
- 3.9 s6 | MED | question-quality | The question is circular ("When is my exam?" -> missing "exam timetable or date"); distractors "favorite color / wallpaper / keyboard size" are silly. | Use a question where several details could be missing.
- 3.9 s9 | LOW | question-quality | "Giving an AI more random information is always better than relevant information" is a strawman; absolute word; no explanation. 
- 3.9 s10 | LOW | pacing | Third question on "pick the relevant document"; distractors absurd. 
- 3.9 s7/s8 | MED | teaching-quality | Retrieval (RAG-style) is introduced in one sentence with no name or example, then a sequence question. Not in the title and not connected to Unit 3 earlier lessons in a visible way. | Tie explicitly to semantic search from 3.8.
- 3.9 s11/s12 | LOW | pacing | Recap and a 4-pair matcher that repeats definitions from 3.1-3.8; fine as unit review but there is no capstone scenario.
- 3.9 s13/s14 | MED | story-continuity / missing media | "Unit 3 Complete" is a 4-sentence jargon summary; "Language Explorer Unlocked!" has an empty body and no Chikoo celebration, no mention of World 1 characters. | Add a short Chikoo celebration and badge art.

### Ranked top 10
1. UNIT-WIDE | BLOCKER | Correct answer is option 1 in every MCQ and fill-blank (about 31 questions); no shuffle, so first-tap always scores. Shuffle or re-order.
2. UNIT-WIDE | HIGH | Distractors are silly hardware words (screen, font, keyboard, wallpaper) repeated across lessons; correct option often longest. Rewrite with plausible near-misses.
3. 3.8 s5 | HIGH | Sequence question asks for step 3 before step 3 is taught.
4. UNIT-WIDE | HIGH | No concrete examples for tokens (3.2), vectors (3.5), embeddings (3.6), context window scale (3.4); tokenisation never shown.
5. UNIT-WIDE | HIGH | Each definition is asked 3-4 times (recall-only); few application questions.
6. 3.5 s9 / 3.6 s10 | MED | Sentence builders have broken chipsCorrect and are rote definition recital; may mark correct answers wrong.
7. 3.6 s6 | MED | Vector vs Embedding matcher is ambiguous (an embedding is also an ordered list of numbers).
8. 3.3 s1-s2 | MED | "Context" asked before it is defined; 3.3 s9 pronoun item ambiguous.
9. 3.6 s8 / 3.7 s6-s7 | MED | "searching by meaning" and "semantic" tested before search/semantic are taught.
10. 3.9 s13-s14 and unit story | MED | Chikoo disappears after one-line openers, no World 1 continuity, and the unit-complete screen is empty/jargon.

### Counts (approx.)
BLOCKER 1, HIGH 7, MED 32, LOW 31 (counted from the findings above, excluding the ranked list).


---

## Review: World 2, Unit 4 (RAG), 10 lessons, 56 questions

Format: `U.L sN | severity | category | what is wrong | suggested fix`

### Unit-wide findings

- 4.* all MCQ/fill-blank | BLOCKER | wrong-answer-key (position) | Every one of the ~28 MCQ and fill-blank questions has the correct answer as option 1 (e.g. 4.1 s2, s4, s6; 4.2 s2, s3, s9; 4.3 s2, s4, s6; 4.4 s3, s7, s9; 4.5 s3, s4, s9; 4.6 s3, s7; 4.7 s3, s5, s10; 4.8 s3, s6; 4.9 s2, s4, s6; 4.10 s5, s6, s7). Because options render in stored order, a student learns "always tap the top one" and can pass the whole unit without reading. | Shuffle the stored options so the answer is spread across positions (or add a render-time shuffle); do this before anything else.
- 4.* all | HIGH | story-continuity | There is no story, no Chikoo, no Jadoo/Minkuu and no character at all. World 1 was a jungle story with Jadoo; here every lesson is a dry text card ("A language model learns patterns from its training data...") followed by a quiz. No mascot voice, no "Cosmos Era" flavour, and no hook that fits ages 10-15. | Add a thin wrapper: Chikoo (and Jadoo) wants to build a "School Helper" bot, and the same running example is used in all 10 lessons (library hours, calculator policy, uniform policy are already in the text and can be tied together).
- 4.* all | HIGH | missing media | All 90+ content screens have mediaUrl "" (no image, diagram, animation). RAG is a flow (question -> search -> context -> answer) and is exactly the kind of idea that needs a picture. | One diagram of the RAG pipeline, reused and built up step by step across lessons, plus an image for chunks and for the vector "map".
- 4.* all | HIGH | bad-distractor | Almost every MCQ, fill-blank and T/F has joke distractors that can be ruled out without knowing the topic: "A random recipe", "A list of movie names", "Only a keyboard", "A computer mouse", "pixels / passwords / hardware", "The chunks become new hardware", "Making the AI physically touch the ground", "The database repairs itself". The correct option is also usually the longest and the only one that uses the lesson's vocabulary. A kid scores 100% by pattern-matching. | Rewrite distractors as plausible misconceptions (e.g. "RAG retrains the model", "The AI searches the whole internet live", "The AI memorises the document forever", "Embeddings are a type of password"), and make all options similar length.
- 4.* all | HIGH | teaching-quality (jargon, concept-before-taught) | The core nouns are never explained for a 10-year-old: "embedding", "vector", "numerical representation", "representation of meaning", "weights", "context", "language model", "similarity". Each gets one abstract sentence, then is tested. No analogy anywhere (e.g. library index card, map coordinates, "meaning as a point on a map"). | Add an analogy screen for embedding/vector before 4.4 s3 and 4.5 s3; define "context" as "the text we paste into the AI's prompt" with a visual.
- 4.* all | MED | pacing / repetition | The same two ideas ("retrieve then generate" and "chunk the document") are quizzed over and over in 5 different types. The 4-6 step RAG order is quizzed 6 times: 4.2 s6, 4.4 s6, 4.5 s6, 4.6 s5, 4.6 s9, 4.9 s10, 4.10 s3. Chunking quizzed 5 times (4.3 s6, s8, s9, s10; 4.10 s5). Each lesson ends with a near-copy "Remember" screen. The unit feels like 10 re-wordings of one lesson. | Cut repeats; spend the space on the missing ideas (hallucination, prompt with context shown literally, trade-offs, failure modes).
- 4.* non-MCQ | MED | explanation missing | None of the fill-blank, T/F, matcher, sequence, bucket, sentence-builder or timeline questions has an explanation (about 28 questions). The T/F ones are where a "why" matters most. | Add one-line explanations, especially T/F and bucket sort.
- 4.* all | MED | missing core concept | "Hallucination" is never named and "knowledge cutoff" is never mentioned, although they are the reason RAG exists (4.1 should teach this). Also missing: that the model can still ignore/misread the context, that private docs raise access/privacy issues, and that RAG is not always embeddings (keyword search also works). | Add to 4.1 (why), 4.7 (grounded is not the same as correct), 4.9 (failure modes).
- 4.* all | LOW | consistency | Component list is inconsistent: 4.10 s2 matcher includes "Vector database" and 4.5 teaches it, but the final mental-model screen (4.10 s10, 4.9 s9) is "DOCUMENTS -> CHUNKS -> EMBEDDINGS -> RETRIEVAL -> CONTEXT -> GENERATION", which omits the vector DB and the user's question. | Use one canonical pipeline everywhere, including "Question" and "Store".

### Lesson 4.1 "Why Does AI Need External Information?" (4 questions)
Verdict: Partly. It says an AI may need outside info but never shows a model failing (no wrong/made-up answer, no "cutoff"), so the "why" is asserted, not felt.

- 4.1 s1 | MED | teaching-quality | "A language model learns patterns from its training data, but a question may require information that is new, private, or not included in what the model knows." One dense sentence, three ideas (new, private, missing) and no example. | Split into 3 short cards with one concrete case each (today's news / your school's rules / your diary).
- 4.1 s2 | MED | bad-distractor | Correct option is by far the longest; "The model cannot process any language" and "only works with images" are silly. The stem "Why might an AI model need external information?" is also nearly the same as s1's sentence. | Equalise lengths; use plausible wrong reasons ("Because it forgets everything after each chat").
- 4.1 s4 | HIGH | bad-distractor | "A random recipe / An unrelated news article / A list of movie names" - three obviously wrong options. Correct option is the only one that mentions school. | Use plausible wrong sources (last year's policy, the school's sports schedule, a general article on libraries).
- 4.1 s3 | LOW | teaching-quality | The "school library" example is good but the answer ("current policy") is given in the same card, so s4 is a free point. | Ask the question first, then reveal.
- 4.1 s6 | MED | concept-before-taught / bad-distractor | Fill blank "give it to the AI as [BLANK]" where "context" appeared once in s5 with no definition; distractors hardware/pixels/passwords are silly. No explanation. | Define context in s5 ("context = the extra text we hand the AI along with your question").
- 4.1 s7 | MED | question-quality | "Every question can always be answered correctly using only the model's internal knowledge." False is guessed from "every / always" wording, not from understanding. No explanation. | Use a concrete case ("Can an AI trained last year tell you today's cricket score without searching?").
- 4.1 s8 | LOW | teaching-quality | "Retrieval-Augmented Generation" is dropped as a 3-word jargon phrase at the end; a "Big Idea" that ends the lesson with a term nobody can parse. | Introduce "search first, answer second" in kid words, then name it.

### Lesson 4.2 "What Is RAG?" (6 questions)
Verdict: Yes for the definition, but the lesson is mostly re-quizzing the same sentence five ways.

- 4.2 s2 | LOW | bad-distractor | "Random Answer Generator / Rapid AI Guidance / Retrained Automatic Generation": an acronym-expansion question tests memory of a name, not understanding. | Keep one acronym question but move it later; put understanding first.
- 4.2 s3 | MED | pacing | Fill blank "gives it to the AI as [BLANK]" (answer: context) is the same item as 4.1 s6. Distractors "code/pixels/noise" silly. | Remove or change to "retrieves before it ____".
- 4.2 s5 | LOW | wrong-type | Matcher with only 2 pairs (Retrieval / Generation) has a 50% guess rate and is trivial. | Merge into s6 or add a third pair (Context).
- 4.2 s7 | MED | concept-before-taught | "does not normally retrain the model or permanently change its weights" - "weights" never taught. | "...does not change what the model learned during training."
- 4.2 s8 | MED | question-quality | T/F "RAG normally retrains the language model every time it retrieves information" - absurd on its face; adds nothing over s7 which gave the answer one screen earlier. | Replace with misconception-style question: "After RAG answers, the model has permanently learned your document."
- 4.2 s9 | MED | bad-distractor | "What is the simplest way to remember RAG?" is an opinion-flavoured stem; correct option is the longest, and it is a copy of s4/s10. Distractor "Only search the internet and show the results" is a good one, others are silly. | Rewrite as "What does the model do with the retrieved text?".
- 4.2 s10 | LOW | pacing | "Remember" repeats s1 almost word for word. | Delete or add the running example.

### Lesson 4.3 "How Does RAG Use Documents?" (6 questions)
Verdict: Mostly. Chunking is explained, but the "why chunks" reason (the model can only read a limited amount at once) is never stated.

- 4.3 s2 | HIGH | bad-distractor | "Only the model's screen / Only a keyboard / A computer mouse" - three hardware jokes next to "A company's internal help document". Zero thinking. | Options like "A document collection", "The previous chat only", "Live video".
- 4.3 s3 | MED | teaching-quality | "Giving an entire large document to the model for every question may be inefficient." Vague. The real reasons (limited context window, cost, noise) are absent. | Say "an AI can only read so much text at once, like a desk that fits a few pages".
- 4.3 s4 | MED | bad-distractor | Correct option is long and the only sensible one ("To make documents colorful", "To delete information..."). | Plausible wrong reasons ("to make the AI remember the document forever").
- 4.3 s5 | LOW | pacing | s5 and s7 both teach chunking (s7 titled "Chunking", s5 "Break Documents Into Chunks"); s7 is the better one (50-page example) and comes after the question that needs it. | Merge; put the 50-page example in s5.
- 4.3 s6 | MED | bad-distractor | Distractor "tokens" is a term the student may have met in earlier units and is also "pieces of text", so a careful student may hesitate. "screens", "pixels" are silly. | Replace "tokens" with a clearly different concept, or accept and explain tokens vs chunks.
- 4.3 s9 | HIGH | question-quality / factual-error | Titled "document preparation steps" but the last step is "Retrieve relevant chunks", which happens at question time, not preparation. Step 3 "Represent the chunks for searching" is vague and hides the word "embedding", which has not been taught yet (4.4). Orders of 4 can be solved without knowing it. | Make it prep-only: Start with document / Split into chunks / Convert chunks to searchable form / Store them. Move retrieval to the query-time sequence.
- 4.3 s10 | LOW | pacing | T/F restates s6 and s5 again; the third quiz on one definition. No explanation. | Delete.

### Lesson 4.4 "How Does RAG Retrieve Information?" (5 questions)
Verdict: Not really. It announces that "the question can be converted into an embedding" but never explains what an embedding is or how similarity finds the answer.

- 4.4 s2 | HIGH | concept-before-taught / teaching-quality | "The user's question can be converted into an embedding. Stored document chunks can also have embeddings." No definition, no analogy. The tested concept is introduced as a bare noun. | Add: "An embedding turns text into a list of numbers so that texts with similar meaning get similar numbers" plus a map picture ("calculator" sits near "allowed items").
- 4.4 s3 | MED | bad-distractor / teaching-quality | Correct answer "They allow the system to compare representations of meaning" uses unexplained words (representations); distractors are mostly nonsense, but "They guarantee every retrieved chunk is correct" is a good one. | Plain-language rewrite: "They let the system find chunks that mean something similar to the question".
- 4.4 s5 | MED | concept-before-taught | Matcher uses "Numerical representation" and "How closely representations are related" - words taught nowhere. A 4-pair matcher with unexplained vocabulary. | Re-word after adding the analogy.
- 4.4 s6 | LOW | pacing | Another ordering of the same flow; also asks the order of "embedding compared with stored chunk embeddings", not deducible without s4. | OK if s4 is kept; otherwise drop.
- 4.4 s7 | MED | bad-distractor | Fill blank "relevant to the user's [BLANK]" with screen/keyboard/font; answer is just the word question. No explanation. | Make it test understanding: "chunks with similar ____ to the question".
- 4.4 s1,s2 | LOW | pacing | Two text cards before the first question. | Interleave a small question after s1.
- 4.4 s4 | MED | factual-error (oversimplification) | Presents embedding similarity as THE way retrieval works; many RAG systems also use keyword search or a mix. No mention that similarity can find the wrong chunk (links to 4.9). | Add "often" / "one common way" and mention keyword search in one line.
- 4.4 s9 | LOW | bad-distractor | "To hide all information from the model", "To make the model forget its language ability" are silly. | Plausible: "Because the model can only read one word of the document".

### Lesson 4.5 "What Is a Vector Database?" (6 questions)
Verdict: Weak. "Vector" is never defined, so "stores vectors and searches for similar vectors" is circular.

- 4.5 s2 | HIGH | concept-before-taught / teaching-quality | "A vector database stores vectors and supports searching for vectors that are similar to a query vector." Defines vector database with the word vector; "vector" is not defined anywhere in the unit (embedding = "numerical representation" at best). | Insert: "A vector is a list of numbers; an embedding is a vector that stands for the meaning of text."
- 4.5 s3 | MED | bad-distractor | Correct option is a copy of s2's sentence; distractors "Only storing photographs", "Training every language model from scratch" silly. | Include plausible: "Storing the full text of chats", "Generating the answer".
- 4.5 s4 | MED | bad-distractor | Fill blank again: answer "vectors" appears in the sentence right before; "passwords/keyboards/screens" are silly. | Remove.
- 4.5 s6 | LOW | pacing | Sequence is a repeat of 4.3 s9 and 4.4 s6 with one extra step. | Merge into one "build the index" sequence.
- 4.5 s7 | LOW | wrong-type / pacing | Matcher repeats definitions already matched in 4.3 s8, 4.4 s5. | Cut definitions already tested.
- 4.5 s9 | LOW | bad-distractor | Long correct answer, others ("documents automatically deleted") silly; it repeats 4.4's content. | Replace with an applied example (which of these is a vector search? "Find chunks about calculators").
- 4.5 s10 | LOW | question-quality | "A vector database itself is the language model that writes the final answer." Obviously false; no explanation. | Make it about what the DB does NOT do ("A vector DB checks if the chunk is true").
- 4.5 s1,s2 | LOW | pacing | Two text screens before first question. | See above.

### Lesson 4.6 "How Does RAG Generate an Answer?" (5 questions)
Verdict: Partly. It says the chunks go into "the model's context" but never shows what that looks like (the pasted prompt), which is the entire point of the title.

- 4.6 s2,s4 | HIGH | teaching-quality | "The relevant chunks ... can be placed into the model's context along with the user's question." Never shows an example prompt such as "Policy: calculators allowed in math. Question: Can I bring a calculator?". Without it, "context" remains abstract. | Add a visual prompt card showing the pasted text; this is the best missing piece in the unit.
- 4.6 s3 | MED | bad-distractor | "They are always deleted / turned into computer hardware / automatically become new model weights" - only the last is a real misconception. | Keep the weights one, replace the rest.
- 4.6 s5 / s9 | MED | pacing / wrong-type | Two near-identical ordering questions in one lesson (s5 c7 four steps, s9 c6 four steps), using different types (c7 vs c6_timeline_sort) for the same kind of thing; s9 duplicates 4.2 s6 and 4.4 s6 exactly. "Timeline sort" suggests time/history. | Keep one sequence per lesson, and use c7 consistently for process order.
- 4.6 s7 | MED | bad-distractor | "It makes the AI's screen larger", "It changes the student's question" are silly; correct option the only sensible one. The question is the answer to s6's text. | Ask what the model would do without the chunk (guess/make up).
- 4.6 s10 | LOW | question-quality | "retrieval happens before the model uses the retrieved information" - tautology; always True; no explanation. | Replace.
- 4.6 s6 | LOW | teaching-quality | Good example (calculator) but only one sentence; no actual answer shown. | Show an example answer with its source.
- 4.6 s8 | LOW | pacing | The "Complete RAG Loop" arrow line restates all of 4.2.

### Lesson 4.7 "What Does Grounding Mean?" (5 questions)
Verdict: Partly. It gives the definition and citations, but does not connect grounding to hallucination, and the "Grounding is not magic" warning is the only place it admits a grounded answer can still be wrong.

- 4.7 s2 | MED | teaching-quality | "Grounding means generating an answer using relevant information from a source rather than relying only on unsupported generation." "unsupported generation" is jargon and circular. | "Grounding = the AI's answer is tied to a real source you can check, instead of just sounding right."
- 4.7 s3 | LOW | bad-distractor | "Making the AI physically touch the ground" - fun but a joke option; "Making every answer extremely long" silly. | Mix in: "Making the AI answer faster".
- 4.7 s5 | MED | question-quality / bad-distractor | "Which answer is better supported?" Three of four options are absurd ("unrelated to the question", "made from random information"); only "confident guess with no source" is a real contrast. | Use two sourced answers where one source is outdated, to teach checking.
- 4.7 s7 | LOW | pacing | Matcher of 3 trivially definitional pairs, no explanation. | Add example for each.
- 4.7 s8 | LOW | question-quality | T/F "Showing a source can help a user inspect..." - hedged ("can help"), always True; no explanation. | Make it say "A cited answer is always correct" (False).
- 4.7 s9 | MED | factual-error (gap) | "Grounding is Not Magic" only talks about bad retrieval. It misses that the model can still misread or invent despite good sources, and that citations themselves can be wrong or made up. Kids may leave believing "citation = true". | Add one line: "Even with a source, check the source."
- 4.7 s10 | LOW | bad-distractor | "The answer is guaranteed to become perfect", "The model automatically learns a new language" - silly. | Plausible: "The model will notice and ignore the irrelevant info".

### Lesson 4.8 "RAG vs Fine-Tuning" (6 questions)
Verdict: Definitions only. The title promises a comparison, but there is no criterion (when to use which, new facts vs new style/behaviour, cost, up-to-date info) and no kid-level analogy (open-book exam vs. studying).

- 4.8 s1 | MED | teaching-quality | One card for two concepts, "Fine-tuning changes the model by training it further on examples", no analogy. | Add "RAG = open-book exam; fine-tuning = studying more beforehand".
- 4.8 s2 | MED | pacing / wrong-type | Matcher placed before s4 and s5 explain each; only 2 pairs, effectively 50/50. | Move after s5 and add a third item.
- 4.8 s3 | HIGH | bad-distractor | "Screen recording / Image compression" as distractors, with the answer "RAG" given away by s1 and s2 immediately above (word match on "retrieve"). | Use "RAG / Fine-tuning / Chunking / Embedding" style plausible options.
- 4.8 s6 | MED | bad-distractor | "Changing the color of an AI application", "Splitting a document into screens" silly; stem repeats s5 definition. | As above.
- 4.8 s7 | LOW | wrong-type | Bucket sort is a good fit; check that the 4 items per bucket are visible (dump truncated). No explanation. | Add a gray-area item ("Teach the model to always answer in a pirate style" -> fine-tuning).
- 4.8 s9 | MED | question-quality | "RAG and fine-tuning are exactly the same process." False - obviously, the lesson is built on them being different. | Replace with common myth: "To teach an AI today's news you should fine-tune it every day." 
- 4.8 s10 | HIGH | wrong-answer-key | Sentence builder; stored answer "RAG retrieves information while fine-tuning further trains a model". The chips also allow "fine-tuning further trains a model while RAG retrieves information", which is equally correct. If graded by exact string a correct kid gets marked wrong. | Make the sentence order-unique (e.g. "RAG retrieves information, but fine-tuning trains the model" with fixed punctuation) or accept both orders in the checker.
- 4.8 s5 | LOW | factual-error (misleading) | "Fine-tuning trains a model further ... so its behavior or capabilities can change." Doesn't say fine-tuning is poor for adding fresh facts, which is the exact confusion kids (and adults) have, and which makes the RAG-vs-FT choice meaningful. | State it.
- 4.8 s4 | LOW | teaching-quality | "RAG Changes the Context" is a good line, but there is no example.

### Lesson 4.9 "What Can Go Wrong With RAG?" (6 questions)
Verdict: Partly. Covers bad docs, bad retrieval, too much context, but the "too much context" problem is never questioned, and the biggest risks (model ignores or invents despite context; private data leakage) are absent.

- 4.9 s2 | MED | bad-distractor | "Only the color of the interface / computer wallpaper / user's keyboard" - joke options. | Plausible: "Only how big the model is".
- 4.9 s4 | LOW | bad-distractor | "RAG automatically updates the document", "The outdated document becomes correct" silly. | Add "RAG checks the web and fixes it".
- 4.9 s6 | LOW | pacing | Problem 2 question is nearly identical to 4.7 s10 and 4.9 s2.
- 4.9 s7 | MED | pacing | "Problem 3: Too Much Context" has no question testing it; the following bucket sort (s8) tests Problem 2 (relevance) instead. | Ask a question on "too much".
- 4.9 s8 | MED | question-quality | Bucket sort: "Exam timetable" marked Useful for "a question about a school's exam policy". A timetable is not policy; reasonable students would call it not useful. Other two items (pasta recipe, movie review) are jokes. | Replace with a close-but-wrong item ("Last year's exam policy" -> Not useful/outdated) which also teaches problem 1.
- 4.9 s10 | LOW | pacing | Another pipeline order: 6 items, identical to the s9 text card on the previous screen, so it is copy-typing; also repeated in 4.10. | Cut.
- 4.9 s11 | LOW | question-quality | T/F "can still produce a poor answer if the retrieved context is poor" - answer is the lesson title. | Replace with "If the retrieved chunk is correct, the answer is guaranteed correct" (False).
- 4.9 s1..s12 | MED | missing concept | No hallucination despite good context, no privacy/permission issue (the AI shown a private document may reveal it), no mention of prompt injection (age-appropriate version: "a document can contain tricky instructions"). | Add one card at least on hallucination.

### Lesson 4.10 "Build the RAG Mental Model" (7 questions)
Verdict: Partly. It is a review, not a "build"; the student never constructs or applies anything beyond reordering lines they have seen 6 times.

- 4.10 s2 | MED | wrong-type / pacing | 7-pair matcher as first question straight after a text card; heavy for ages 10-12 and 5 of the 7 pairs are previously matched. Also is the first question of a "challenge" lesson. | Split into two matchers or reduce to 4 new pairs.
- 4.10 s3 | MED | teaching-quality | 7-step sequence with vague steps "Create embeddings", "Store the representations" (representations never defined). Also omits the user's question as the trigger for retrieval, so "Retrieve relevant chunks" appears with no query. | Add "User asks a question" and say "Store the embeddings in a vector database".
- 4.10 s4 | MED | teaching-quality | "Challenge: School Assistant" then three plain MCQs (s5-s7). It is not a challenge: no decision, design, or debugging. | Give a real scenario with a failure (assistant gives last year's rule) and ask which pipeline stage to fix.
- 4.10 s5-s7 | MED | pacing / bad-distractor | Three consecutive MCQs, all with silly distractors ("It must be converted into a password", "Every page must become a separate AI model", "The chunks become new hardware", "Random pages"). | Same fix as unit-wide.
- 4.10 s8 | LOW | wrong-type | Sentence builder "RAG retrieves relevant information and uses it as context" is unique-order and fine, but it is a memorisation of the unit slogan. | Keep (it does work as a recap).
- 4.10 s9 | LOW | question-quality | T/F "RAG can combine retrieval with language generation." Definitional, always True, no explanation, repeated again from 4.2. | Replace.
- 4.10 s10 | LOW | teaching-quality | Mental model line omits the Vector Database and the Question (see unit-wide), and is plain uppercase text, no diagram. | Make it a diagram.
- 4.10 s12 | LOW | missing media | Celebration screen with empty contentBody; only celebrationText present. Fine if the renderer shows celebrationText, but check that it does.

### Top 10 problems (ranked)

1. All ~28 MCQ/fill-blank answers are option 1 (unshuffled): the unit can be passed by always tapping the first option.
2. Joke distractors across the unit (keyboard, mouse, pixels, recipe, "touch the ground") and the correct option is longest/only sensible: nearly every question can be answered without learning anything.
3. "Embedding" and "vector" are never actually explained (4.4 s2, 4.5 s2) yet are tested immediately; no analogy anywhere. This is the unit's core hard idea.
4. No story, mascot or character; zero continuity with World 1 (Chikoo/Jadoo/Minkuu), and all screens lack media (a pipeline unit with no diagram).
5. 4.6 never shows the actual "context" (the pasted prompt) even though that is what the lesson is titled for; "context" is never defined.
6. 4.8 s10 sentence builder has two valid orderings but one stored answer: a correct kid can be marked wrong.
7. 4.3 s9 "document preparation steps" includes the query-time step "Retrieve relevant chunks" and the hidden word "represent"; question mixes two processes.
8. Massive repetition: the same 4-6 step RAG order quizzed 6+ times and chunking 5 times; every lesson ends with a restating "Remember" card; the unit is about 3 lessons of content spread over 10.
9. Hallucination / knowledge cutoff (why RAG exists, 4.1) and the real failure modes (model still wrong despite sources, citations not proof, private data, 4.7/4.9) are missing; "grounding" can be read as "correct".
10. 4.8 "RAG vs Fine-Tuning" gives only definitions: no comparison criteria, analogy, or the key point that fine-tuning is not the way to add fresh facts; plus ~28 questions (all non-MCQ) with no explanation.

### Counts (issues listed above)
BLOCKER 1, HIGH 12, MED 38, LOW 34 (in-body rows)


---

