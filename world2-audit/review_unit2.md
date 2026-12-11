# Unit 2 review (World 2: Understand Modern AI) - 9 lessons

Curriculum check: the 9 lesson titles/descriptions match the plan JSON exactly. The script is short, technically cautious and mostly accurate, but weak on teaching (1-2 sentence teaching screens, no worked example, no media) and on assessment (many throwaway distractors, almost no explanations, the same fact tested 3-4 times).

Severity counts (issues, incl. 7 global): BLOCKER 0, HIGH 15, MED 47, LOW 31

## Global issues (apply to every lesson; counted once)

G1 | HIGH | missing media | Every screen in all 9 lessons has media=False. A unit about images, audio, video and diffusion has not one picture, sample output or noise-to-image illustration. | Add at least one visual per lesson (2.4 noise->image strip is essential).
G2 | HIGH | story-continuity | Chikoo appears only in the opening screen of each lesson (one sentence) and vanishes. No Jadoo, no Minkuu, nothing from the World 1 jungle story; voice switches to flat textbook text. Opening scenes are never resolved (what story did the AI write? what did the robot look like?). | Keep Chikoo reacting through the lesson; decide whether Jadoo cameos as the AI being prompted; show/resolve the scene.
G3 | MED | pacing / missing content | The last screen of every lesson ("GEN AI EXPLORER", "GEN AI CREATOR", "TEXT EXPLORER", "IMAGE EXPLORER", "PROMPT STARTER", "PROMPT BUILDER", "OUTPUT EXPLORER", "FACT CHECKER", "AI FACT CHECKER") is a content_screen with heading/badge only and empty body (raw data confirms contentBody/highlightBox all ""). Titles promise an interactive explorer/builder; nothing is delivered. Also each lesson ends with a recap screen right before it. | Remove, or turn into a real activity / "Lesson complete" card with text.
G4 | MED | explanation-mismatch | About 80% of questions have no explanation. Only 2.1 s3/s4/s7, 2.2 s4/s7, 2.3 s8, 2.6 s6 have one. All T/F, all matchers, nearly all fill-blanks. In "why" lessons (2.7, 2.8) the false statements are never explained. | Add 1-sentence explanations, esp. for False answers.
G5 | MED | bad-distractor (pattern) | Distractors are systematically absurd and the right option is the only sensible/longest/hedged one: "The computer must shut down", "The AI stops working forever", "Nothing can change", "It contains words", "A normal word", "Random extra words", "Use random words", "Ask for anything", "Say nothing else". A 10-year-old can answer without the lesson. | Rewrite with plausible misconceptions.
G6 | MED | question-quality (pattern) | Same fact asked repeatedly within and across lessons (see per-lesson notes: 2.1 s3/s4/s5, 2.4 s3/s7/s9, 2.7 s3/s8/s10, 2.8 s5/s7/s8/s9 and 2.9 s3, s10). | Cut duplicates, replace with application/"why" questions.
G7 | MED | question-quality (c16 pattern) | Five c16 questions use negated stems ("NOT", "least useful", "wrong", "bad", "avoid"): 2.2 s7, 2.6 s6, 2.7 s8, 2.8 s8, 2.9 s10. With the convention "student crosses out isCorrect:false options", a stem asking the student to pick the bad one is ambiguous (they might cross out the three good ones). The stored `ans` is the bad option in all five. | Verify isCorrect mapping in the data; reword to "Cross out the ... " and drop negation.

## 2.1 What Is Generative AI? (10 screens, 5 questions: s3 c1, s4 c2, s6 c4, s7 c1, s8 c9)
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

## 2.2 What Can Generative AI Create? (10 screens, 5 questions: s3 c5, s4 c1, s6 c4, s7 c16, s8 c1)
Verdict: Lists the five content types adequately; questions are surface-level and the lesson has zero media even though it is about images/audio/video.

2.2 s1/s2 | LOW | pacing | s1 scene ("a story, an image, a song, a video, and a computer program") and s2 ("text, images, audio, video, and code") say the same list twice. | Merge; show the five outputs.
2.2 s3 | MED | question-quality | Bucket sort has 4 items for 4 buckets (one each) so it is not really sorting, and there is no Code bucket although code is the fifth type taught. Items give away the bucket by the verb (Write/Draw/Make a song). | Add Code bucket, 2 items per bucket.
2.2 s4 | MED | bad-distractor | "A physical computer" absurd; "A photograph" is confusing because AI can generate photo-like images, and "Audio" is not parallel with a code-writing request. | Use Text/Image/Audio.
2.2 s6 | LOW | question-quality | Matcher repeats s3 almost exactly (story/robot/song/program vs text/image/audio/code), and omits video. | Replace with a different task (e.g. choose the right tool for the job).
2.2 s7 | MED | question-quality / wrong-type | c16 stem "Which one is NOT digital content that Generative AI could create?" (see G7). Answer "A physical laptop" is a trick for a 10-year-old (AI can design a laptop, control 3D printers, etc.); explanation hedges "does not directly manufacture". | Reword as "Cross out what AI can create from a prompt: a song, a video, a story, a physical laptop"; or use c1.
2.2 s8 | MED | question-quality / bad-distractor | "Why can two Generative AI tools feel different?" Vague stem ("feel"); correct is the long hedged one; others absurd ("cannot create anything", "only store files"). No explanation. | "One tool makes pictures, another writes text. Why?" with plausible distractors.
2.2 s9/s10 | MED | pacing | Recap then empty "GEN AI CREATOR" (G3).

## 2.3 How Does AI Create Text? (11 screens, 6 questions: s3 c1, s5 c2, s6 c4, s7 c7, s8 c1, s9 c9)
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

## 2.4 How Does AI Create Images? (12 screens, 6 questions: s3 c1, s5 c2, s7 c7, s8 c4, s9 c1, s10 c9)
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

## 2.5 What Is a Prompt? (10 screens, 5 questions: s2 c1, s4 c2, s6 c3, s7 c1, s8 c9)
Verdict: Defines prompt adequately, but opens with a quiz before teaching and has no examples of good/bad prompts (deferred to 2.6).

2.5 s2 | HIGH | concept-before-taught / question-quality | First screen after the scene is an MCQ before "prompt" is defined. The quoted prompt "Make a picture!" is not in the s1 text. Three of four options start with "exactly" (exact picture/colors/character) so the odd one out is obvious. | Move after s3; vary the distractors.
2.5 s3 | LOW | teaching-quality | Good definition ("create, answer, change, or do") but no example prompt. | Add two examples.
2.5 s4 | LOW | question-quality | Fill-blank answer is the word just defined; "pixel/dataset" are untaught. | OK.
2.5 s5/s9 | MED | pacing | "A Prompt Gives Direction", s3 and the recap "PROMPT = DIRECTION" all say the same sentence.
2.5 s6 | MED | wrong-type | Sentence builder "Build a clear image prompt" has only 7 chips, no distractors, one accepted order; the lesson has not shown what "clear" means (2.6). | Add distractor chips or move to 2.6.
2.5 s7 | LOW | bad-distractor | "The AI must give exactly the same result / Nothing can change / stops working forever" silly; also tension with 2.7 (results vary even with the same prompt). | Rewrite.
2.5 s8 | LOW | question-quality | "A prompt must use complicated words" - trivially False.
2.5 s10 | MED | pacing | "PROMPT STARTER" empty (G3).

## 2.6 What Makes a Prompt Good? (12 screens, 7 questions: s3 c1, s5 c4, s6 c16, s7 c3, s8 c1, s9 c9, s10 c1)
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

## 2.7 Why Can AI Give Different Answers? (12 screens, 7 questions: s3 c1, s5 c2, s6 c4, s7 c1, s8 c16, s9 c9, s10 c1)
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

## 2.8 Why Does AI Sometimes Make Things Up? (11 screens, 6 questions: s2 c1, s4 c2, s5 c9, s7 c1, s8 c16, s9 c1)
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

## 2.9 How Can We Check an AI Answer? (13 screens, 7 questions: s3 c1, s5 c1, s7 c4, s8 c7, s9 c1, s10 c16, s11 c9)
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

## Ranked top 10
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
