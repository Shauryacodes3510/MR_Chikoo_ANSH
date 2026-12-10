# World 1 final review

**Scope.** I read every screen of all 32 lessons in `unit1.json`…`unit4.json`: headings, bodies, quotes, bottom messages, questions, options, keys, explanations, and the audio/narration text. Then I compared it with `docs/WORLD1_CONTENT_AUDIT.md`, the four changelogs and `BACKUP_world1_original.json`.

**Not checked.** Image hosting, tool age limits and narration coverage were out of scope.

**Screen refs.** Refs are `unit.lesson sN`, the position in the **current** file. Unit 3 positions changed in the rewrite. 4.4 and 4.8 have inserted screens. 4.1, 4.6 and 4.7 each lost one screen.

`module.description` was not touched.

---

## (a) Audit coverage checklist

### Section 1: biggest problems

| # | Item | Status | Where / notes |
|---|---|---|---|
| A | c6 timeline sort broken | **Data fixed / code NOT** | All c6 screens have `items` plus `correctOrder` [0..n-1], and the wording is OK. `LessonSession.tsx` still passes `steps` (not `items`), compares string ids with numbers and doesn't shuffle, so **every c6 screen is still broken in the app**. The Unit 3 rewrite added 4 more (3.1 s13, 3.4 s13, 3.6 s13, 3.8 s14), so there are now **9 c6 screens**: 2.2 s13, 2.3 s15, 2.4 s12, 2.7 s12, 2.8 s12 plus those 4. See (c). |
| B | "Aibo" placeholder shown | Fixed | No "Aibo" anywhere (validator). Unit 3 content screens have `explanation.text = contentBody`. 4.1 old s19 and 4.6 old s18 were removed. |
| C | Empty sentence builder 2.5 s13 | Fixed | Target "understand a clue using surrounding information"; the chips join correctly. |
| D | Empty/junk screens | Fixed | 1.3 s13 has a real body. 3.3 old s13 "next" is now 3.3 s2 "Meet the Trackers". 3.8 "ㅤ" was rewritten. 4.7 old s18 was removed. 4.4 s16 (old s14) has a heading. |
| E | Unit 3 unfinished template | Fixed | Full rewrite. Real tools, plausible distractors, 8 questions per lesson, no "Let's check." / "Wait... what?". |
| F | c16 convention mixed | Fixed | All 12 c16 screens start with "Cross out". Keepers are `isCorrect:true` and the odd one is false. No `correctAnswer`. Covers 1.1 s7, 1.3 s10, 1.4 s9, 1.5 s9, 1.6 s9, 1.8 s8, 2.3 s12, 3.1 s6, 3.3 s7, 3.4 s6, 3.5 s9, 3.7 s6. |
| G | Explanation about a different question | Fixed | 1.1 s7, s13, s14; 1.2 s10, s11; 1.3 s9, s10; 1.6 s9; 2.1 s3. **In this review** I also fixed the 8 Unit 4 matchers whose explanation was just "Match each idea to the role it plays." |
| H | Wrong question type | Fixed | 1.2 s10 and 1.6 s4 are now c1. 1.5 s13 and 1.7 s14 are now proper c2 with `[BLANK]`. |
| I | Opinion polls graded | Fixed | 1.1 s16 (answer from the clues), 1.2 s17 (answer from s12), 1.8 s16 (check-clues question). |

### Section 2: Unit 1

| Item | Status | Notes |
|---|---|---|
| 1.1 s7 typos / convention / explanation | Fixed | |
| 1.1 s13 prompt, untaught target, explanation | Fixed | |
| 1.1 s14 explanation | Fixed | |
| 1.1 s16 graded poll + spoiler | Fixed | |
| 1.1 s11 rock clue never picked up | **Fixed in review** | 1.6 s15 now links the new marks to "the strange rock I found near the road". |
| 1.1 s1 first-person screen vs third-person narration | Not fixed | Audio exists. See (c). |
| 1.2 s14 answer key | Fixed | Key is "output". |
| 1.2 s10, s11, s1, s3 | Fixed | The s3 image is out of scope. |
| 1.3 s13, s9, s10, s7/s14 duplicate, s16 | Fixed | |
| 1.4 s9, s13, s14, s2, s4 | Fixed | |
| 1.4 tone switch (roast → plain English) | Not fixed | Product decision. See (c). |
| 1.5 s13, s4, s1 | Fixed | The s2/s6 images are out of scope. |
| 1.6 s9, s4, s17, s8, s11, s13 | Fixed | |
| 1.7 s14, s1 | Fixed | The s11 image is out of scope. |
| 1.8 s7/s12 "Classification" | Fixed | In review I also removed "classifier/labelled" from 1.5 s7's `explanation_example`. |
| 1.8 s16, s13, s14 | Fixed | |

### Section 2: Unit 2

| Item | Status | Notes |
|---|---|---|
| Absurd distractors | Fixed | Across all 8 lessons. |
| POV switches inside lessons | Partly | Each screen is now internally consistent (2.2 s1 is third person). Lessons still mix "I" (2.1 s1) and third person. |
| Blue-signal cliffhanger ignored until 2.8 | **Fixed in review** | 2.1 s15 now shows the faint blue signal on Jadoo's screen as they enter the cave. |
| 2.1 s3 explanation | Fixed | |
| 2.4 "Gemini Notebook" | Fixed | Now NotebookLM. |
| 2.5 s13, s11 `hi` narration | Fixed | |
| 2.7 s8 "louder" pairs vs s7 | Fixed | **In review** I also fixed a new contradiction in 2.7 s1. Its path description didn't match s7/s14/s15. |
| 2.6 confidence too advanced | Not fixed | Product decision. |
| No audio in Unit 2 | Out of scope | |

### Section 2: Unit 3

| Item | Status | Notes |
|---|---|---|
| Story order | Fixed | The bus is found only in 3.8 s12. 3.6 is the empty clearing and 3.7 a forest-department truck. |
| Tomy and Rocky | Fixed | Unnamed hook in 3.2 s15; properly introduced in 3.3 s1–s2 as Forest Guide Team tracking dogs. |
| Repeats Unit 2 | Partly | 3.2, 3.4 and 3.8 now say "In the cave you learned…" and build on it. Prediction-update still overlaps with 2.7. |
| Factually wrong lines | Fixed | Neither line exists any more. |
| Placeholder / empty screens | Fixed | |
| "Let's check." / "Wait... what?" | Fixed | |
| Jadoo's blue signal | **Fixed in review** | Four Unit 3 screens (3.1 s1, 3.3 s11, s16, 3.5 s10) plus 2.8 s18 called it "Jadoo's / her / my" signal. That contradicts 1.8's "That signal is not from me". |

### Section 2: Unit 4

| Item | Status | Notes |
|---|---|---|
| Signal 07 never introduced | Fixed | Found on the bus dashboard in 3.8 s16; 4.1 s1 picks up from there. |
| "See It in Action" / "A Harder Clue" / "When Things Go Wrong" repeat text or leak the answer | Fixed | **In review** I also replaced 3 leftover template bottom messages on the "Harder Clue" screens. |
| Every lesson ends "Wait... there's more inside Jadoo" / no World ending | Fixed | 4.8 s15 is the recap, s16 explains the mystery and s17 is the World 2 teaser. **In review** I tightened s16: it now names the Forest Guide Team, says why Signal 07 had logs about Jadoo, and explains how Jadoo picked up the signal. |
| Level too heavy | Partly | Rewritten in kid words; still "Easy". |
| XP | Fixed | All lessons give 100. |
| 4.6 s4 "a Inference" | Fixed | |
| 4.4 no tool | Fixed | 4.4 s7–s8 added. |
| TF Playground in 4 lessons | Not fixed | Now 5 lessons. See (c). |
| Missing / duplicate images | Out of scope | Validator warnings only. |
| Concepts tested before taught | **Fixed in review** | 4.1 s9, 4.2 s9 and 4.4 s9 used feature/weight/layer/neuron/loss early. |

### Section 3: whole World

| Item | Status | Notes |
|---|---|---|
| Jadoo "it" in Units 3–4 | Fixed | No English "it/he" for Jadoo is left. |
| Hinglish "kehta" | Fixed | None left. |
| Marathi masculine forms | **Fixed in review** | 5 Marathi texts still used masculine verbs for Jadoo: 2.4 s6, 2.5 s7, 2.6 s1, 4.2 s1, 4.3 s18. Unit 4's changelog listed one of them as "needs re-voicing" but left it. |
| Minkuu spelling | Fixed | |
| Unit 1 first person vs Units 2–4 third person | Accepted | Allowed by RULES. |
| Roast tone / shown after correct answers / mocking lines | Not fixed | Product decision. See (c). |
| Unit descriptions empty | Not changed (by instruction) | `module.description` is metadata. Proposed sentences are in the CHANGES files. |
| All lessons "Easy" / category | Not fixed | Product decision. |
| 23 plain-string explanations | **Fixed in review** | 17 were still strings (Unit 2 c2/c6 and Unit 4 c2). Converted to objects with the text unchanged. |
| Images, tool ages, narration coverage | Out of scope | |

---

## (b) Issues found and fixed in this review

**Totals:** 61 screen edits covering 22 distinct issues.

### Correctness: answer keys, options and concept order

| Screen | Problem | Fix |
|---|---|---|
| 4.8 s13 | The key "No, they may be measured in different ways" rests on an idea 4.8 never teaches. The taught idea (low training loss ≠ good on new data, s7/s10) leads to "No" for a different reason. | Key is now "No, you should also test both on new examples". The "measured differently" point moved into the explanation, which was rewritten. |
| 3.5 s12 | Asked what "the ensemble" should do with 10/11/10/45. Averaging (19 min) is exactly what an ensemble does, so two answers were defensible. | Question is now "…What is the most sensible next step?" The key "Look into the 45 before trusting it" now has only one defensible reading. |
| 4.1 s9 | Distractors used "feature" (taught 4.2) and "weight" (taught 4.4). | Replaced with "A detail found in every photo" and "A setting that makes training faster". |
| 4.2 s9 | Distractors used weights (4.4), layers (4.5) and loss (4.8). | Replaced with label / number of training photos / final answer. |
| 4.4 s9 | The question said "neural-network visualisation" (taught 4.5); an option said "neurons" (taught 4.7). | Question is now "In TensorFlow Playground…"; the option is now "How many circles are on the screen". |
| 4.4 s14 | The correct option was about twice as long as the others. | Key is now "The weight changes how much an input counts". |
| 4.8 s10 | The correct option was much longer than the others, and the distractors were weak ("Loss is another word for label"). | Shorter key "Training loss alone doesn’t prove it works on new data". Distractors are now plausible: "The new examples must all be labelled wrongly", "Its loss on new examples must be just as low", "Loss and label mean exactly the same thing". |
| 1.5 s7 | `explanation_example` used "classifier" and "labelled pictures", never taught in Unit 1. | Now "A model can learn from many example pictures of cats." |
| 4.1 s14, 4.2 s13, 4.3 s14, 4.4 s12, 4.5 s14, 4.6 s13, 4.7 s13, 4.8 s11 | The explanation was the generic "Match each idea to the role it plays." | Each one now explains its own pairs in one sentence. No audio was attached. |

### Story continuity

| Screen | Problem | Fix |
|---|---|---|
| 2.8 s18 | "Chikoo looks at Jadoo’s blue signal". Canon says the signal is not Jadoo's ("That signal is not from me"). | "…the mysterious blue signal blinks on Jadoo’s screen again…". The Hinglish fallback text (no audio) was updated to match. |
| 3.1 s1 | "Jadoo's blue signal blinks…" | "The blue signal blinks on Jadoo's screen…" |
| 3.3 s11 | Jadoo said "My blue signal points north-east". The bottle was also announced as a surprise, but the s4 question had already named it. | Now "The blue signal I am tracking…", and the bottle scene is a confirmation ("Everyone checks it: it really has their school logo on it!"). |
| 3.3 s16 | "We have Jadoo's signal…" | "We have the blue signal…" |
| 3.5 s10 | "Jadoo reads her signal" | "Jadoo reads the blue signal" |
| 4.8 s16 | Named a "trip guide team" (3.3 calls it the Forest Guide Team). It also didn't say why Signal 07 holds "logs about me" (3.8 s16). | Now names the Forest Guide Team, adds "its logs also recorded how Jadoo learned", and says the location pings were sent "to guide lost students back. Jadoo kept picking them up: that was the blue signal all along." |
| 2.1 s15 | The 1.8 cliffhanger signal was never mentioned in Unit 2 until 2.8 (audit). "Jadoo flashes blue" also suggested Jadoo is the blue light. | "Jadoo points to a rocky opening nearby. For a second, the faint blue signal blinks on her screen too, then it is gone." |
| 2.7 s1 | The three paths were described as rising / sloping down / "one feels warmer". But s7/s8/s14/s15 use upward / middle (still) / lower (warm). | "One rises, one stays level, and one slopes down and feels warmer." Hinglish fallback text updated. |
| 1.7 s16 | Jadoo said "That signal is not from me." here, then exactly the same line again in 1.8 s14, where it is the Unit 1 cliffhanger. | The 1.7 quote is now "Did you see that? I don’t know where that came from." |
| 1.6 s15 | Audit 1.1 s11: the "rock with marks" clue was never picked up. | "They look like the marks on the strange rock I found near the road." |
| 2.8 s7 | Minkuu's quote "That was not our class... yet." made no sense, because no class was seen. | "No sign of our class... yet." |

### Jadoo's gender in Marathi, and wrong-language text

| Screen | Problem | Fix |
|---|---|---|
| 2.4 s6, 2.5 s7, 2.6 s1, 4.2 s1, 4.3 s18 | The Marathi explanation text and its audio used masculine verbs for Jadoo (करतो, देतो, तपासतो, उघडतो). | Text is now feminine (करते, देते, तपासते, उघडते), in both `explanation.marathi.text` and `explanation_marathi`. The Marathi audio was removed per the RULES audio rule. |
| 4.2 s2 | The Marathi text was English junk ("What Matters?. Signal 07. The photo has…") with Marathi audio attached. | Now in Marathi: "फोटोमध्ये चाकं, खिडक्या, सावल्या आणि झाडं आहेत." The Marathi audio was removed. |

### Language, format and polish

| Screen | Problem | Fix |
|---|---|---|
| 1.6 s11 | Badge typo "Rememer". | "REMEMBER" |
| 1.2 s13, 1.6 s2, 1.7 s6, 1.7 s16 | Lowercase / odd badges: "remember", "Comparison", "new tool", "something mysterious". | "REMEMBER", "COMPARISON", "TOOL TO TRY", "MYSTERY" |
| 4.4 s2 | Badge "STORY 3" on the second story screen. | "STORY 2" |
| 1.7 s13 | Heading "They Cross Safely" (third person in the first-person Unit 1; the body says "We cross safely"). | "We Cross Safely" |
| 2.7 s14 | "a few steps up the upward path" | "up the rising path" |
| 4.1 s10, 4.3 s10, 4.5 s10 | Template bottom message "The same idea can appear in different situations." didn't fit. | Screen-specific lines. |
| 2.1 s11, 2.2 s11, 2.2 s13, 2.3 s10, 2.3 s15, 2.4 s12, 2.5 s10, 2.7 s10, 2.7 s12, 2.8 s10, 2.8 s12, 4.1 s15, 4.3 s15, 4.4 s13, 4.5 s15, 4.6 s14, 4.7 s14 | `explanation` was a plain string (RULES and audit §3 say it must be an object). | Converted to `{text, audioUrl:"", audioDuration:0}`; text unchanged. |

### What I checked and found clean

- **c2:** every sentence reads correctly with the answer in `[BLANK]`.
- **c3:** chips join to `targetSentence`, and no distractor chip is also a correct chip.
- **c9:** all answers are lowercase. Some c9 screens still have `options:['True','False']`; the player ignores them.
- **Placeholders:** none left ("Aibo", "Let's check.", "Wait... what?", "None", "_", "next").
- **Text:** no doubled words or broken punctuation spacing.
- **Screens:** `contentScreen` equals `visualLessonScreen` on every screen.
- **Answers:** every MCQ key is in its options.

---

## (c) Issues found but left for a human

1. **c6 timeline sort is still broken in the app (code, not content).** `LessonSession.tsx` renders `steps={currentChallenge.steps}` (the data has `items`). It grades `ord[idx] === correctOrder[idx]` (string ids vs numbers) and never shuffles. There are now **9** c6 screens (2.2 s13, 2.3 s15, 2.4 s12, 2.7 s12, 2.8 s12, 3.1 s13, 3.4 s13, 3.6 s13, 3.8 s14). Each one shows an empty list and can't be passed until the code is fixed. Either fix it before release, or swap these to c1/c4.
2. **Physical blue light vs. signal pings.** Unit 1 shows the signal as a physical light: "a faint blue light blinks three times in the trees" (1.7 s16), "a tiny blue light flashes beside the path" (1.8 s10). From 2.1 on it is on Jadoo's screen, and 4.8 s16 says Signal 07 on the bus sent location pings. 4.8 s16 now says "Jadoo kept picking them up", but a light *in the trees* is not explained. Decide whether to reword 1.7 s16 / 1.8 s10 / 1.8 s14 (all have audio or narration) or add a line, e.g. "Jadoo's antenna flickers blue when the ping arrives".
3. **Where Jadoo came from is never explained.** She is found in a warm box in the jungle (1.1), and 4.8 s16 now says Signal 07's logs "recorded how Jadoo learned". A one-line origin (e.g. a guide-team device lost in the storm) would close it. That is a story decision, so I did not invent one.
4. **The bus's "east" guess in 3.8 appears from nowhere.** 3.8 s1, s11 and s13 refer to an earlier "east" guess, but 3.5–3.7 only ever say north-east. It is self-contained in 3.8 and not wrong, but it could be smoothed.
5. **1.1 s1 / 1.8 s1 / 1.8 s14:** the screens are first person but the English narrations are third person ("Chikoo was…"). Left alone because the audio exists. Re-record or accept.
6. **Content screens whose `explanation.text` (with audio) differs from `contentBody`:** 1.1 s6, 1.2 s2, 1.2 s3, 1.2 s7, 1.5 s6. The text is only a fallback when the body is empty, so nothing shows wrongly. But if the app plays `explanation.audioUrl` on content screens, the voice won't match the body.
7. **Hinglish roast explanations** (1.1–1.3) assume a wrong answer, are also shown after a correct one, and some mock the student. Some keep weak distractors because the joke refers to them (1.2 s6 battery/folder, 1.2 s15, 1.3 s4, 1.3 s5). This is a tone decision.
8. **Hinglish fallback text is often English.** Many screens set `explanation.hinglish.text` to the same English text, so Hinglish users see English there. This is harmless as a fallback, but it is not real Hinglish.
9. **2.1 s11 question narration** (mr/marathi) reads the literal "[BLANK]" token. Regenerate it with a pause or "रिकामी जागा".
10. **Meta labels visible to kids.** These look like author notes: Unit 1 subheadings "First-person story", "Direct concept teaching", "Direct clarification", and the Unit 4 bottom messages "The tool is a place to experiment, not the whole concept.", "You can explain this concept in your own words.", "Now try a new example.", "Continue the adventure." Consider replacing them in one copy pass.
11. **TensorFlow Playground** is now in 5 lessons (4.3, 4.4, 4.5, 4.7, 4.8), and Google Lens appears 4+ times across the World. Variety is a product choice.
12. **Difficulty / level.** All 32 lessons are "Easy". 2.6 (confidence %), 3.6 (evaluation, overfitting gap) and most of Unit 4 are closer to Medium.
13. **Unit 2 POV.** Lessons still mix "I" and third-person narration across screens (each screen is consistent).
14. **Images:** Unit 3's reused images were made for the old template text. Unit 4 is missing images. New screens have none (3.4 s14/s15, 3.8 s12, 4.4 s7, 4.8 s16/s17). 1.6 s17 has an image that doesn't match. See the per-unit CHANGES files.
15. **Tools and age limits** (ChatGPT, NotebookLM, Perplexity, Otter.ai, IFTTT, Zapier, Akinator): out of scope, still open.
16. **`module.description`** is unchanged on purpose. Proposed unit sentences are in CHANGES_unit1/2/3/4 if a real description field is added.

---

## (d) AUDIO TODO additions (from this review)

| Screen | Screen id | Removed | Script to record (new text) |
|---|---|---|---|
| 2.4 s6 | scr_1790638765819_0tuk1 | Marathi: `explanation.marathi.audioUrl` and `explanation_marathi_audio_url` | चीकूला आठवतं की त्याने हेच चिन्ह शाळेच्या वाटेवर पाहिलं होतं. जादू लगेच त्या जुन्या आठवणीची या नव्या चिन्हासोबत तुलना करते. |
| 2.5 s7 | scr_1790638765920_oir5d | Marathi (same fields) | तो टकटक आवाज पुन्हा येतो, यावेळी हळू आणि मोठा. चीकूला वाटतं की ही पावलांची चाहूल असू शकते, पण जादू त्याला आठवण करून देते की खरा अर्थ इतर माहितीवर अवलंबून असतो. |
| 2.6 s1 | scr_1790638766014_dsc1l | Marathi (same fields) | बोगदा सैल दगडांच्या एका भिंतीपाशी येऊन संपतो. जादू ते दगड काळजीपूर्वक तपासते—काही सुरक्षित दिसतात, तर काही डळमळीत वाटतात. |
| 4.2 s1 | scr_1791714646370_kdclj | Marathi (same fields) | जादू चमकणाऱ्या आउटलाइन्ससह बसचा एक फोटो हायलाइट करते. |
| 4.2 s2 | scr_1791714646371_lxtvs | Marathi (same fields); the old file read English text | फोटोमध्ये चाकं, खिडक्या, सावल्या आणि झाडं आहेत. |
| 4.3 s18 | scr_1791714646487_21xiw | Marathi (same fields) | सिग्नल 07 अपडेट्स! एक व्हॅल्यू दुसऱ्यापेक्षा जास्त प्रभावी वाटतेय. प्रत्येक क्लू किती महत्त्वाचा ठरू शकतो, हे दाखवण्यासाठी जादू एक नवीन स्क्रीन उघडते. |

On all six screens the English/Hinglish audio was kept, because the English text did not change.

### Stale-audio check on the other agents' work

I compared every screen against the backup. No other screen with changed meaning still carries audio. The screens that changed and kept audio are all fine:

- 1.1 s4, 1.2 s5, 1.3 s16: only distractors changed, and the roast still fits.
- 1.2 s1, 1.2 s3, 1.4 s8: punctuation or pronoun changes only.
- 1.2 s7, 4.2 s1, 4.3 s18, 4.4 s16, 4.7 s17: heading, quote or bottom message changed, which is not in the audio.
- 2.2 s1: the narration already matched the new third-person body.
- 2.1 s6, s13, s14: question narrations; the question text did not change.

**Still to re-record from earlier work:**

- 1.1 s1, 1.8 s1, 1.8 s14: third-person narration on first-person screens. See (c) 5.
- 2.1 s11: the Marathi narration reads "[BLANK]". See (c) 9.

---

## (e) Final validator / idcheck results

```
validate.py world1-fix        → ERRORS: 0   WARNINGS: 33 (all "no image/media", expected; videos will replace)
idcheck.py world1-fix 1       → module id same: True | module.description same: True | lesson ids+order same: True
idcheck.py world1-fix 2       → module id same: True | module.description same: True | lesson ids+order same: True
idcheck.py world1-fix 3       → module id same: True | module.description same: True | lesson ids+order same: True
idcheck.py world1-fix 4       → module id same: True | module.description same: True | lesson ids+order same: True
```

**Screen ids.** No screen id was changed, added or removed in this review. All screen counts are the same as after the three agents' work:

- U1: 129 screens
- U2: 127 screens
- U3: 3 or 4 screens added per lesson (all `scr_w1fix_3x_n`)
- U4: 4.4 and 4.8 gained 2 screens each; 4.1, 4.6 and 4.7 lost 1 each

Lesson `xp_reward` is 100 everywhere.
