# World 2 Unit 1: changes

Refs are `unit.lesson sN` in the ORIGINAL screen order (backup); screen ids never change. "(+new)" rows are new screens with new ids `scr_w2fix_*`.
Every rewritten question also got an explanation, renderer-shaped data and plausible distractors; the app now shuffles options (src/lib/challengeShape.ts).

| Screen | What was wrong | What changed |
|---|---|---|
| module | unit had no name ("Unit 1") | title -> "How AI Learns From Data" (description metadata untouched) |
| 1.1 s1 | no World 1 link; hook never resolved | text: heading='A New Question' \| contentBody="Back home after the jungle trip, Jadoo's screen still shows her last question: how do chatbots and image makers really work?\n\nChikoo decides to start small. With Minkuu, he collects hundreds of cat and dog photos to teach a tiny AI of his own." \| dialogue='Jadoo, can we teach an AI to tell a cat from a dog?' |
| 1.1 s2 | circular; 'model', 'data', 'label' never defined | text: contentBody='An AI model is the part of an AI that learns. Data is what it learns from, like Chikoo\'s photos. Each photo has a label: the right answer, such as "cat" or "dog".\n\nAfter hundreds of cat photos, the model starts to notice that cats often have whiskers, pointy ears and narrow eyes.' |
| 1.1 s3 | joke/absolute distractors, answer guessable | new scenario MCQ with plausible distractors + explanation |
| 1.1 s5 | no explanation; generation distractor untaught | distractors + explanation |
| 1.1 s7 | 'Data' never taught; no explanation | Label added (now taught in s2) + explanation |
| 1.1 s9 | joke/absolute distractors, answer guessable | plausible distractors, equal length, explanation |
| 1.1 s10 | vague 'use the learned patterns'; string steps (renderer needs {id,text}) | clearer steps, renderer shape, explanation |
| 1.1 s11 | c16 used as inverted MCQ; 'memorize' untaught; string options | real cross-out with 2 wrong statements taught in this lesson |
| 1.1 s12 | recap 'useful output' vague | text: contentBody='EXAMPLES → PATTERNS → GOOD GUESSES ON NEW PHOTOS' |
| 1.2 s1 | 'predicts' before taught; Chikoo vs his AI blurred | text: contentBody='Chikoo shows his AI a dog photo. It predicts "cat". Its prediction, its best guess, is wrong.' \| dialogue='Oops! My AI got that one wrong.' |
| 1.2 s2 | 'prediction' used before 1.3 defines it | text: contentBody='A prediction is the model\'s answer for an example, like "cat".\n\nWhen training starts, many predictions are wrong. That is normal: the mistakes are how it learns.' |
| 1.2 s3 | yes/no as MCQ, answer on previous screen | scenario MCQ + explanation |
| 1.2 s4 | hard to picture a "difference" | text: contentBody='An error is the gap between what the model predicted and the correct answer.\n\nThe more wrong the prediction, the bigger the error.' |
| 1.2 s5 | no explanation | distractors + explanation |
| 1.2 s6 | garbled; 'adjust' (the core idea) never explained | text: heading='How Does It Adjust?' \| contentBody='Inside the model are lots of numbers, its settings. In World 1 you met them as weights: they decide how much each clue counts.\n\nThe AI said "cat" for a dog photo. So training nudges the settings a tiny bit, making floppy ears count more towards "dog". Next time, a photo like that scores closer to "dog".' |
| 1.2 s7 | joke/absolute distractors, answer guessable | plausible distractors + explanation |
| 1.2 s9 | 'Compare' and 'Find the error' were the same act; didn't match recap; string steps | 4 steps matching the recap, renderer shape, explanation |
| 1.2 s10 | c10 swipe with 4 cards and no answer key (renderer shows one card): ungradable | converted to a bucket sort with an answer key, 2:2 split |
| 1.2 s11 | absurd single wrong statement; explanation did not say why | real cross-out + explanation |
| 1.3 s1 | Jadoo 'gives an AI' a picture: confusing (Jadoo is an AI) | text: contentBody='Chikoo shows his trained AI a photo it has never seen: a puppy sitting in the rain.' \| dialogue="Let's watch what happens inside the model, step by step." \| character='Jadoo' |
| 1.3 s2 | uses 'input' before it is defined | text: contentBody='When a trained model gets something new, it gives an answer. That answer is its prediction.\n\nEvery prediction has three parts: the input, the model and the prediction.' |
| 1.3 s3 | distractors restated previous screen | plausible distractors + explanation |
| 1.3 s5 | no explanation; 'an [BLANK]' gave away vowel words | reworded + explanation |
| 1.3 s6 | one line; doesn't show what happens inside | text: contentBody='The model checks the new input for the patterns it learned in training. Pointy ears? Whiskers? Floppy ears?\n\nEach clue pushes the answer towards "cat" or "dog", and the model picks the best match.' |
| 1.3 s8 | c15 had diagramUrl/draggableParts; renderer needs steps/options/correctAnswer: ungradable | rebuilt in renderer shape + explanation |
| 1.3 s9 | same three words tested 4 times in a row | non-image example (translator) + explanation |
| 1.3 s10 | stem gave the answer | asks for the input instead |
| 1.3 s11 | trivial ('input comes before prediction'), no explanation | new False statement + explanation |
| 1.4 s1 | repeated 1.1 definition; no analogy or character | text: heading='Practice vs Exam' \| subheading='' \| contentBody='Minkuu studies for his science exam with a practice sheet. That is like training: he learns from examples.\n\nThe real exam has new questions he has not seen before. That is like testing: it checks what he really learned.' |
| 1.4 s2 | joke/absolute distractors, answer guessable | plausible distractors + explanation |
| 1.4 s3 | test data not said to be kept aside | text: contentBody='Testing checks how well a trained model works on test examples.\n\nTest examples are kept aside, so the model never sees them during training.' |
| 1.4 s4 | joke distractors 'password', 'screen' | plausible distractors + explanation |
| 1.4 s6 | bucket items were strings with no answer key: ungradable; two items were synonyms | answer key in renderer shape, distinct items |
| 1.4 s7 | correct option longest and only hedged; distractors absolute | equal-length plausible distractors + explanation |
| 1.4 s8 | single wrong statement, repeated s7 distractor | real cross-out + explanation |
| 1.5 s1 | no hook; 'accuracy' never defined | text: contentBody="Chikoo's AI scores 99% on its training photos. Its accuracy, the share of answers it gets right, is 99 out of 100! Minkuu is impressed. Jadoo is not so sure.\n\nA model can do very well on examples it has already seen without learning useful patterns." |
| 1.5 s2 | yes/no as MCQ with nonsense options | scenario MCQ + explanation |
| 1.5 s6 | student analogy came after the term was already tested | moved after 1.5 s3 |
| 1.5 s5 | no explanation | distractors + explanation |
| 1.5 s8 | 'generation' look-alike distractor (reading trap); no explanation | distractors + explanation |
| 1.5 s9 | no explanation | explanation: Generalizing means doing well on new data, overfitting means sticking too closely to the training examples, and new data is what the model never trained on. |
| 1.5 s10 | absurd distractors | plausible distractors + explanation |
| 1.5 s11 | c10 swipe, 4 cards, no answer key; labels didn't fit stem; poor-performance card was evidence against | bucket sort with fitting labels and answer key |
| 1.5 s12 | third question on the same fact; no numbers; no explanation | numbers-based application + explanation |
| 1.6 s1 | abstract four-adjective definition, no example | text: heading="Chikoo's Messy Photos" \| contentBody='Minkuu helped label the photos, but in a hurry. Some dogs are labelled "cat", some photos are cropped badly, and one cat photo was copied 50 times.\n\nData quality is how correct, complete and varied the data is for the task.' |
| 1.6 s2 | joke distractors ('colorful app', 'buttons') | plausible distractors + explanation |
| 1.6 s4 | fill-blank stem contained the answer; joke options 'screen', 'password', 'button' | T/F on the screen just taught + explanation |
| 1.6 s5 | 'label' undefined here | text: contentBody='A label is the right answer attached to an example. A dog photo labelled "cat" teaches the model something false.' |
| 1.6 s6 | silly distractors | plausible distractors + explanation |
| 1.6 s7 | no example or consequence | text: contentBody='If every photo is cropped so the ears never show, the model cannot learn that ear shape matters.\n\nIt learns only part of the pattern.' |
| 1.6 s8 | no example; why duplicates are bad never said | text: contentBody='If one cat photo is copied 50 times, the dataset looks big but has little variety.\n\nThe model may think every cat looks like that one cat.' |
| 1.6 s9 | no answer key: ungradable; obvious wording | concrete items with answer key |
| 1.6 s10 | pairs were synonyms of each other | concrete examples + explanation |
| 1.6 s10 (+new after) | 'more data doesn't fix bad data' tested in s12 but never taught | new teaching screen |
| 1.6 s11 | absurdly obvious; mechanic ambiguous | cross-out with 2 problem sets + explanation |
| 1.6 s12 | no explanation | explanation: More data with the same problems keeps the problems. Fixing labels, gaps and copies matters more than size. |
| 1.7 s1 | abstract; no concrete unfairness | text: heading='The App That Mishears' \| contentBody='Chikoo and Minkuu try a voice-assistant app. It understands Chikoo every time, but keeps mishearing Minkuu, who speaks with a different accent.' \| dialogue='Why does it understand you and not me?' \| character='Minkuu' |
| 1.7 s2 | circular definition ('unfair or unbalanced pattern') | text: contentBody='Bias in AI means it works better for some groups of people than for others, or treats them unfairly.\n\nFor example, a voice app trained mostly on one accent may make more mistakes with other accents.' |
| 1.7 s3 | silly options ('a type of computer') | plausible distractors + explanation |
| 1.7 s4 | no example | text: contentBody='If training data contains a biased pattern, an AI model can learn that pattern too.\n\nIf most voice clips come from one accent, the model learns that accent best.' |
| 1.7 s5 | explanation was a Hinglish wrong-answer roast shown on right answers; Marathi version used a swearing example | neutral explanation; roast, Hinglish and Marathi versions and their audio removed |
| 1.7 s7 | absurd distractors | plausible distractors + explanation |
| 1.7 s8 | four sources in one sentence; design/use unexplained | text: contentBody="Bias can come from data with missing groups, from wrong labels, or from how a system is tested and used.\n\nFor example, testing a voice app only on the makers' own voices would hide the problem." |
| 1.7 s9 | no answer key: ungradable; abstract items | concrete items with answer key |
| 1.7 s10 | c10 swipe with 4 cards, no answer key; repeated s9 | replaced with a scenario MCQ (same id) |
| 1.7 s11 | absolute wrong statement; third 'NOT correct' stem | real cross-out + explanation |
| 1.7 s12 | story hook never resolved | text: contentBody='IF THE DATA HAS A PROBLEM, THE MODEL MAY LEARN THAT PROBLEM.\n\nChikoo and Minkuu send the app makers a report, with examples of the words it misheard.' |
| 1.8 s1 | no hook | text: contentBody="The app makers read Chikoo and Minkuu's report and want to fix the problem. First they need to measure it.\n\nFairness testing means checking how an AI performs for different groups and situations." |
| 1.8 s2 | correct option much longer; generic distractors | equal-length plausible distractors + explanation |
| 1.8 s3 | 'groups' abstract | text: contentBody='First, choose the groups to compare: for a voice app that could be different accents, ages or regions.\n\nThen test the AI with examples from each group.' |
| 1.8 s4 | absurd distractors | plausible distractors + explanation |
| 1.8 s6 | dictionary words with definitions never shown | scenario matcher + explanation |
| 1.8 s7 | key idea told with no numbers; accuracy undefined | text: contentBody='Imagine the voice app is 90% accurate overall: it gets 90 out of 100 answers right.\n\nSplit by group: Accent A gets 96%, Accent B only 72%. The single overall score hid a big difference.' |
| 1.8 s8 | non-sequitur distractors; correct option longest | plausible distractors + explanation |
| 1.8 s9 | never says what to do after investigating | text: contentBody='If two groups get different results, that does not automatically explain why.\n\nInvestigate the data, the model and the testing. Then fix it, for example by adding examples from the group with worse results, and test again.' |
| 1.8 s10 | string steps; no explanation | renderer shape + explanation |
| 1.8 s11 | no answer key; ambiguous bucket names | clear buckets + answer key |
| 1.8 s12 | repeated 'one score' fact a 4th time | new question about fixing (taught in s9) |
| 1.8 s13 | trivial True statement; no explanation | False statement from s9 + explanation |
| all lessons, last screen | celebration screen body empty | body = celebrationText |
| 1.3 [scr_1790467313492_ho5qt] | absolute wording | T/F -> 'A model is trained again each time it makes a prediction.' = False |
| 1.6 [scr_1790467313793_ra6kb] | absolute wording | T/F -> 'Adding more photos with wrong labels will fix a data-quality problem.' = False |
| 1.8 [scr_1790467313994_asf03] | absolute wording | T/F -> 'If two groups get different scores, the scores already tell us why.' = False |
| 1.1 [scr_1790467313290_arp3e] | correct option was clearly the longest | options: 'The exact look of each photo' -> 'The exact look of each single photo' |
| 1.3 [scr_1790467313484_ji43k] | correct option was clearly the longest | options: 'The label stored with a photo' -> 'The labels stored with the training photos' |
| 1.6 [scr_1790467313783_tur7u] | correct option was clearly the longest | options: 'How correct and useful the data is' -> 'How correct and useful it is'; 'How much data there is' -> 'How much data there is in total' |
| 1.8 [scr_1790467313983_1bs20] | correct option was clearly the longest | options: 'To compare how it works for each group' -> 'To compare results for each group'; 'To get one overall score' -> 'To get one score for the whole app' |

## AUDIO TODO

- 1.7 s5 explanation (Marathi audio removed with the roast text)

## NOT FIXED / NEEDS HUMAN

- 1.4 s1, 1.5 s1, 1.6 s1: these screens keep their existing mediaUrl; the text changed (exam analogy, 99% score, messy photos), so check the images still fit.
- 1.8 s1: media is an external giphy GIF (unverified, can disappear). Replace with an own-hosted image.
- 1.3 s8: the old diagramUrl (postimg) is no longer used; the diagram is now built from text steps.
- Story screens have no art yet (visual_lesson_screen mediaUrl is empty everywhere).
- Unit description: modules have no separate description column (module.description is the lesson-order metadata), so only the unit title was set.
