# CHANGES: Unit 3 "Finding the Bus" (full rewrite)

All 8 lessons were rewritten from the template stub. Lesson ids, titles, order and concepts are unchanged. Every old screen object was reused: its id and mediaUrl were kept, and all of its text was rewritten. Nothing was deleted. New screens use ids `scr_w1fix_3<lesson>_<n>`, and new c16 options use `opt_w1fix_3<lesson>_q<n>_<k>`.

## Applied in every lesson
| Where | What was wrong | What changed |
|---|---|---|
| All content screens | The "Aibo says: Perfect observing logic!" placeholder was in `explanation` (it showed as the body on the null-body screens), every quote was "Let's check." or "Wait... what?", and there were junk screens (`next` in 3.3 s13, `ㅤ`, null "Concept Unlocked" bodies) | New heading, subheading, body, quote and bottom message. `contentScreen` and `visualLessonScreen` are identical, and `explanation` is `{text: contentBody, audioUrl: "", audioDuration: 0}`. The stale `explanation_marathi*` / `explanation_audio_url` fields were removed. Badges are now STORY n / NEW CONCEPT / REAL LIFE / TRY A TOOL / RECAP. |
| All question screens | The definition was copied as the correct answer, the same 3 distractors appeared in every lesson, there were filler questions, fake tools, and a factually wrong line ("X becomes useful when it solves a real problem") | Every question was rebuilt. Distractors are plausible misconceptions, explanations are 1–3 sentences on why the answer is right, explanation objects are `{text,audioUrl,audioDuration}`, and xpValue is 10 (15 for c4). The template `explanation_*` fields were removed. The correct answer's position varies. |
| Lesson shape | 5 questions, story out of order | Each lesson now runs: story opener → concept → 2 checks (c1 + c9) → everyday example → c16/c4/c1 + c2 → real tool → tool question → story beat → story question → harder applied question → c6/c3/c4 → recap → story hook. |
| lesson.description | Generic | Rewritten to describe the story beat plus the concept. xp_reward = 100 for all lessons (unchanged). |
| module.description | — | **Not changed.** It holds the app's ordering metadata. |

## Per lesson
| Lesson | Screens before → after | Questions before → after | Story beat | Tool |
|---|---|---|---|---|
| 3.1 Something Changed (stale data) | 12 → 15 | 5 → 8 (c1×4, c9, c16, c2, c6) | They follow the blue signal out of the empty clearing. Jadoo's saved map (34 days old) shows a bridge, but it is "CLOSED FOR REPAIR – Forest Department". They trust the newer sign and cross on stepping stones. Hook: a deep "paaam" sound. | Google Maps, Live vs Typical traffic |
| 3.2 The Sound Gets Louder (uncertainty) | 12 → 15 | 5 → 8 (c1×4, c9, c4, c2, c3) | Jadoo shows "Bus horn 60% / truck 25% / other 15%", which rises to 75% as the sound gets louder. Chikoo: "likely is not certain". Hook: two dogs in orange harnesses. | Google weather, chance of rain % |
| 3.3 Tomy and Rocky (evidence) | 13 → 16 | 5 → 8 (c1×4, c9, c16, c2, c4) | **Tomy and Rocky are introduced** as trained tracking dogs of the Forest Guide Team (tags on their harnesses). Tomy follows diesel and tyre tracks; Rocky finds a water bottle with the school logo. Both point north-east, the same way as the blue signal. Hook: "turn all the clues into one prediction". The old junk screen `chal_541476` ("next") is now the "Meet the Trackers" story screen (s2). | Perplexity / Google, check numbered sources |
| 3.4 Making a Prediction (combining evidence) | 12 → 15 | 5 → 8 (c1×4, c9, c16, c2, c6) | Builds on 2.7 (opens with "In the cave you learned…"). One old, dried footprint points to the river, but it counts less than the fresh clues. Jadoo's prediction: north-east, at the quarry clearing, medium confidence. Hook: "get a second opinion". | Akinator (combines many answers into one guess) |
| 3.5 Three Opinions (ensemble) | 12 → 15 | 5 → 8 (c1×4, c9, c2, c16, c3) | Three independent checks (Jadoo's signal, the dogs' noses, Minkuu's view from a rock) agree on **north-east**. The bus is NOT found here. Hook: "time to test our prediction". | Ask three sources (Google weather, a phone weather app, a weather website) and compare |
| 3.6 Testing the Guess (AI evaluation) | 12 → 15 | 5 → 8 (c1×5, c9, c2, c6) | The quarry clearing is **empty**. They evaluate the prediction: the direction was right, the place was wrong (it came from the old map, so stale data again). Fresh tyre marks lead on. Hook: "Something big and white… Bus: 82%". | Teachable Machine, test with new, unseen objects |
| 3.7 Found It (false positive) | 12 → 15 | 5 → 8 (c1×4, c9, c16, c2, c4) | The shape is a **parked forest-department truck** (green stripe, ladders, a "Bridge Repair" toolbox, which links back to 3.1). Jadoo: "Correction… false positive". Hook: the horn very close, to the north, and Tomy finds fresh tracks. | Google Lens with look-alikes (strawberry eraser, toy dinosaur) |
| 3.8 Updating the Guess (prediction update) | 12 → 16 | 5 → 8 (c1×5, c9, c2, c6) | Old guess "east" becomes "north, 300 m, high confidence" (horn + fresh tracks + Rocky). They **find the bus and the class** (new screen `scr_w1fix_38_4`). The guides arrive and Tomy and Rocky run to them. Hook: on the dashboard is a device with the blue symbol labelled **"SIGNAL 07"**, the source of the signal, and Jadoo connects to it, leading into Unit 4. The c6 question recalls the whole unit's search in order. | Google weather, watch the forecast update during the day |

Old → new positions: in every lesson old s1, s2, s3 stay at the start; old s4 (example) → s5; s5 → s6; s6 (tool) → s8; s7 → s9; s8 (story) → s10; s9 → s11; s10 → s12; old s12 (recap) → s14; old s11 (hook) → s15, so the hook now comes after the recap. In 3.3 everything shifts by one because old s13 became s2. In 3.8 the new reunion screen is s12. The new questions are s4 (c9), s7 (c2) and s13 (c6/c3/c4); in 3.8 they are s4, s7 and s14.

## Proposed unit description (NOT applied; module.description holds ordering metadata)
> Chikoo, Minkuu and Jadoo follow the blue signal through the forest to find their bus, learning how AI handles old data, uncertainty, evidence, predictions, ensembles, testing, false alarms and updates.

## AUDIO TODO
All of these were content-screen "explanation" or narration audio for the old template text, which no longer matches. Removed:
| Screen | Removed |
|---|---|
| 3.2 s8 `scr_1790893301239_6loo1` (tool) | explanation hinglish.mp3 + mr.mp3 (+ Marathi text) |
| 3.3 s2 `chal_541476` (was "next") | explanation hinglish.mp3 + mr.mp3. These pointed at the files of `scr_1790893301334_hs1zc` |
| 3.4 s5 `scr_1790893301437_6avy7` | explanation hinglish.mp3 + mr.mp3 |
| 3.4 s8 `scr_1790893301439_vmc1l` | explanation hinglish.mp3 + mr.mp3 |
| 3.4 s10 `scr_1790893301441_lnfpw` | explanation hinglish.mp3 + mr.mp3 (the mr file belonged to the s1 screen) |
| 3.4 s15 `scr_1790893301444_5bkn9` | explanation hinglish.mp3 + mr.mp3 |
| 3.4 s14 `scr_1790893301445_xbrj4` | explanation hinglish.mp3 + mr.mp3 (pointed at the s11 files) |
| 3.7 s1 `scr_1790893301734_jsnwo` | explanation hinglish.mp3 + mr.mp3 |
| 3.7 s5 `scr_1790893301737_sv8ei` | `audioNarrations` en / english / mr / marathi / hi / hinglish (the hinglish one had failed TTS) |
| 3.7 s14 `scr_1790893301745_ttn06` | explanation hinglish.mp3 + mr.mp3 (said "Aibo") |

Unit 3 now has no audio at all. Every screen needs new narration (EN / Hinglish / MR). The mp3 files are still in storage, and nothing references them any more.

## NOT FIXED / NEEDS HUMAN
- **Images:** every reused image was made for the old template text, so they all need a look. Most likely to be wrong now:
  - 3.1 s5 (giphy; now the "last year's timetable" example) and s8 (`OIP.webp`, a hot-linked Bing thumbnail; now the Google Maps tool).
  - 3.2 s5 (giphy; now the cricket win predictor) and s8 (giphy; now Google weather).
  - 3.3 s2 (`chal_541476`, giphy; now "Meet the Trackers"). Check whether any 3.3 image actually shows two dogs.
  - 3.4 s8 (`U3-L4-IG-4.png`; was "weather apps", now Akinator).
  - 3.5 s8 (giphy; now "ask three sources").
  - 3.6 s8 (giphy; now Teachable Machine).
  - 3.7 s8 (`images-(1).webp`, a probable hot-linked thumbnail; now Google Lens) and s5 (giphy).
  - 3.8 s2 and s8 (giphy).
  - The story images in 3.5–3.8 (old s1/s8/s11) must not show the bus before 3.8, and 3.7 should show a white forest-department truck.
- **Screens with no image** (validator warnings): 3.4 s14 and s15 (they had none before) and 3.8 s12 (new reunion screen). They are waiting for video.
- **Tool caveats:**
  - Google Maps "Typical traffic" is only in the desktop Traffic layer, so the screen says "On a computer".
  - Perplexity and Akinator are web sites with ads and/or optional sign-up. The 3.3 tool screen tells kids to ask a parent or teacher before signing up.
  - Teachable Machine needs a webcam; the screen says "ask an adult first".
- **Lesson difficulty** is still "Easy" for all lessons. 3.6 (accuracy, training vs test gap) and 3.8 are closer to Medium.
- **Story names:** the class's teacher and the forest guides are left unnamed on purpose. The school name is never stated, only "their school's name / logo". Unit 4 should start from Jadoo connected to Signal 07 on the bus dashboard.
