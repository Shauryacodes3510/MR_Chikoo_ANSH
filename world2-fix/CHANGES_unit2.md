# World 2 Unit 2: changes

Refs are `unit.lesson sN` in the ORIGINAL screen order (backup); screen ids never change. "(+new)" rows are new screens with new ids `scr_w2fix_*`.
Every rewritten question also got an explanation, renderer-shaped data and plausible distractors; the app now shuffles options (src/lib/challengeShape.ts).

| Screen | What was wrong | What changed |
|---|---|---|
| module | unit had no name ("Unit 2") | title -> "Generative AI and Prompts" |
| 2.1 s1 | no Jadoo/World link; story never shown | text: contentBody='Chikoo and Minkuu need a poster and a short story for the school science fair. Jadoo opens an AI app, and Chikoo types: "Write a 4-line story about a robot who loves mangoes."\n\nSeconds later, a brand-new story appears.' \| dialogue='Nobody wrote this before? The AI made it up just now?' |
| 2.1 s2 | one-line definition; no contrast with non-generative AI | text: contentBody='In Unit 1, Chikoo\'s AI recognised things: it looked at a photo and said "cat" or "dog".\n\nGenerative AI creates new content instead, such as text, images, audio, video or code.' |
| 2.1 s3 | joke/absolute distractors, answer guessable; no reference point taught | contrast with Unit 1 AI + plausible distractors |
| 2.1 s5 | repeated s2; recognise/classify/predict never taught before s6 matcher | text: heading='Four Things AI Can Do' \| contentBody='Recognise: spot what something is ("this photo shows a cat").\nClassify: put things into groups ("spam" or "not spam").\nPredict: make a likely guess ("it may rain tomorrow").\nGenerate: create something new ("a poem about mangoes").' |
| 2.1 s4 | fill-blank answer was the lesson title; now asked after the four tasks are taught | moved after 2.1 s5 |
| 2.1 s4 | fake AI types ('Sorting/Counting AI') | scenario fill-blank using the four taught tasks |
| 2.1 s6 | three of four tasks never taught; no explanation | taught on the new s5 screen; examples + explanation |
| 2.1 s7 | 'counting students' is not an AI task | real AI tasks as distractors |
| 2.1 s8 | guessable True, no explanation | False statement + explanation |
| 2.1 s10 | end screen had empty body (G3) | text: contentBody='You can now explain what Generative AI is: AI that creates new content.' |
| 2.2 s1 | same list as s2 | text: contentBody='Minkuu wants more than a story for the science fair: a poster picture, a short jingle, a tiny animation and even a quiz game.\n\nJadoo says different AI tools can make each one.' |
| 2.2 s2 | code never explained | text: contentBody='Generative AI can create text, images, audio, video and code.\n\nCode is the set of instructions that makes apps and games work, so AI can even help write a simple quiz game.' |
| 2.2 s3 | one item per bucket (not sorting); no code bucket; verbs gave the bucket away; no answer key in renderer shape | 3 buckets x 2 items, nouns not verbs, renderer shape, explanation |
| 2.2 s4 | 'A physical computer' absurd | parallel content types |
| 2.2 s6 | repeated s3; omitted video | choose-the-tool task incl. video + explanation |
| 2.2 s7 | negated c16 stem; stored answer would be graded as the keeper | 'Cross out' convention, renderer shape |
| 2.2 s8 | vague stem; long hedged answer; absurd options; no explanation | clear stem, plausible options, explanation |
| 2.2 s10 | end screen had empty body (G3) | text: contentBody='You now know the five kinds of content Generative AI can create: text, images, audio, video and code.' |
| 2.3 s1 | sentence never shown | text: contentBody='Chikoo types "Once upon a time, a brave..." and watches the AI finish it, one small piece at a time: "...robot climbed the mango tree."' |
| 2.3 s2 | 'language model' never defined; 'token' used before s4 | text: contentBody='A language model is an AI trained on huge amounts of text, so it learns which words usually follow others.\n\nIt looks at the text so far, predicts what could come next, adds it, and repeats until the answer is finished.' |
| 2.3 s3 | grammar ('What happened tomorrow'); silly distractors | plausible misconceptions + explanation |
| 2.3 s4 | no example of a token | text: contentBody='A token is a small piece of text that a language model works with. It can be a whole word, part of a word, or punctuation.\n\nFor example, "unhappy" might be split into "un" + "happy".' |
| 2.3 s5 | silly distractors ('screen', 'button') | distractors + explanation |
| 2.3 s6 | circular definitions; no explanation | clearer definitions + explanation |
| 2.3 s7 | 'Repeat' vague; string steps | clear last step, renderer shape, explanation |
| 2.3 s8 | 'sun rises' tested a world fact, not context; joke options; explanation didn't fit | context-driven example |
| 2.3 s9 | restated lesson; guessable True; no explanation | False statement + explanation |
| 2.3 s10 | never says the model picks among several likely tokens (bridge to 2.7) | text: contentBody='Language models build responses step by step by predicting the next token.\n\nAt each step, several tokens could fit, and the model picks one.' |
| 2.3 s11 | end screen had empty body (G3) | text: contentBody='You now know how AI builds text: read, predict, add, repeat.' |
| 2.4 s1 | no picture, no analogy | text: contentBody='For the poster, Chikoo asks an image AI for "a robot in a mango tree". First the screen fills with grey fuzz. Then, like fog lifting, it slowly clears until the robot appears.' |
| 2.4 s2 | request never linked to the process | text: contentBody='Many image models start with random noise and change it step by step until an image appears.\n\nAt each step, the words you typed guide what the picture should become.' |
| 2.4 s3 | silly distractors ('A printer', 'A physical camera') | plausible misconceptions + explanation |
| 2.4 s4 | defined only by what it is not | text: contentBody="Noise is random dots of colour, like the fuzzy static on an old TV. It doesn't look like anything yet." |
| 2.4 s5 | 'prompt' distractor not yet taught; no explanation | taught-word distractors + explanation |
| 2.4 s6 | omits training and that not all systems work this way | text: contentBody='Diffusion is the process of gradually turning noise into a meaningful image.\n\nThe model learned how to do this by training on millions of real images. Many image AIs work this way, but not all of them.' |
| 2.4 s7 | 3-step trivial sequence; string steps | 4 steps incl. guidance, renderer shape, explanation |
| 2.4 s8 | 'Prompt' tested before it is taught (2.5) | uses 'your request' (taught on s2) |
| 2.4 s9 | absurd sequence options; duplicated s7 | application question (sets up 2.7) |
| 2.4 s10 | no explanation | explanation: Many image AIs use diffusion, but not all of them. Different systems can use different methods. |
| 2.4 s12 | end screen had empty body (G3) | text: contentBody='You now know how many image AIs work: start with noise, then clean it up step by step.' |
| 2.5 s1 | quoted prompt not in the scene | text: contentBody='For the poster, Chikoo types just "Make a picture!" The AI shows a bowl of fruit. Not a robot in sight.' |
| 2.5 s3 | no example prompts | text: contentBody='A prompt is an instruction or request that you give to an AI. It tells the AI what you want it to create, answer, change or do.\n\nExamples: "Draw a robot in a mango tree." "Explain tokens in two sentences." "Make this story funnier."' |
| 2.5 s2 | quiz came before prompt was defined | moved after 2.5 s3 |
| 2.5 s2 | three options started with 'exactly' (odd one out obvious) | moved after definition; plausible options |
| 2.5 s4 | untaught distractors ('pixel', 'dataset'); no explanation | taught distractors + explanation |
| 2.5 s5 | repeated s3 and the recap | text: heading='Details Give Direction' \| contentBody='"Make a picture!" could be anything.\n\n"Draw a friendly robot sitting in a mango tree, cartoon style" is much closer to what Chikoo imagined.' |
| 2.5 s6 | stored as options/correctAnswer: renderer needs targetSentence/chipsCorrect (ungradable); no distractors | renderer shape, distractor chips, explanation |
| 2.5 s7 | silly distractors | scenario + plausible distractors |
| 2.5 s8 | no explanation | explanation: Simple, clear words work well. What matters is saying what you want, not using hard words. |
| 2.5 s10 | end screen had empty body (G3) | text: contentBody='You now know what a prompt is: the instruction that gives AI direction.' |
| 2.6 s1 | scene never resolved | text: contentBody='Chikoo types "Draw a robot". He gets a scary metal giant. He wanted a small, friendly robot for a kids\' poster.' |
| 2.6 s3 | opinion-flavoured stem; strawman distractors | scenario MCQ + explanation |
| 2.6 s4 | four parts in one sentence, no example prompt | text: contentBody='Chikoo\'s new prompt: "Draw a friendly robot in a mango tree, cartoon style, with no words in the picture."\n\nGoal: Draw\nSubject: a robot\nDetails: friendly, in a mango tree, cartoon style\nConstraint (a rule): no words in the picture' |
| 2.6 s5 | abstract parts hard to tell apart | matcher based on the example prompt |
| 2.6 s6 | negated 'least useful' stem; near-identical options | 'Cross out' convention with one clearly vague prompt |
| 2.6 s7 | stored as options/correctAnswer (ungradable); no distractors | renderer shape, one valid word order, distractors |
| 2.6 s8 | silly distractors | plausible distractors + explanation |
| 2.6 s9 | duplicate of 2.5 s8 ('always' trick) | new True statement + explanation |
| 2.6 s10 | abstract answer 'A clear constraint'; silly options | concrete prompt wordings as options |
| 2.6 s12 | end screen had empty body (G3) | text: contentBody='You can now write a good prompt: a goal, a subject, useful details and constraints.' |
| 2.7 s1 |  | text: contentBody='Chikoo asks the AI for a robot story twice, with the same prompt. In the first, the robot loves mangoes. In the second, it loves kites!' |
| 2.7 s2 | title promises 'why' but no reason given | text: heading='Why Do Answers Change?' \| contentBody='Remember lesson 2.3: at each step, several next tokens are likely. After "The robot loved...", "mangoes", "kites" and "music" could all fit, and the AI picks one, with a bit of chance.\n\nImage AIs start from random noise (lesson 2.4), and different noise gives a different picture.' |
| 2.7 s3 | joke option ('computer must shut down') | plausible distractors + explanation |
| 2.7 s4 | 'output' never introduced | text: contentBody='The output is whatever the AI produces.\n\nVariation means a Generative AI system can produce different outputs for similar requests.' |
| 2.7 s5 | untaught distractor 'classification' | taught distractors + explanation |
| 2.7 s6 | no explanation | explanation: The prompt is what you ask, the output is what you get, variation is how outputs differ, and a constraint is a rule that narrows them. |
| 2.7 s11 | constraints first mentioned in the recap | text: contentBody='Generative AI can produce different results. Clear prompts and constraints narrow the choices, but some variation can still happen.' |
| 2.7 s6 (+new after) | that constraints reduce variation was never taught (only in the recap) | new teaching screen before s7 |
| 2.7 s7 | off-topic (format) with silly options | tied to variation + plausible options |
| 2.7 s8 | negated stem; 3rd question on the same fact | 'why' question in cross-out convention |
| 2.7 s9 | compound statement hard to parse; no explanation | single clear statement + explanation |
| 2.7 s10 | 'AI ignored the prompt' is a real thing offered as wrong; silly options | plausible distractors + explanation |
| 2.7 s12 | end screen had empty body (G3) | text: contentBody='You now know why AI answers can change, and how clear prompts reduce it.' |
| 2.8 s1 | wrong information never shown | text: contentBody='For the poster, the AI writes: "Mount Everest is 6,250 metres tall." It sounds very sure.\n\nBut Minkuu\'s geography book says 8,849 metres.' |
| 2.8 s3 | no example; 'make things up' may suggest lying | text: contentBody="Generative AI can produce information that sounds believable but is wrong. This is called a hallucination.\n\nThe AI is not lying. It doesn't know it is wrong." |
| 2.8 s6 | the key 'why' arrived after 4 questions and did not link to 2.3 | text: contentBody='Remember lesson 2.3: a language model builds answers by predicting likely next tokens. It is not looking facts up.\n\nSo a sentence can sound smooth and sure, and still be wrong.' |
| 2.8 s2 | question came before any teaching | moved after 2.8 s3 |
| 2.8 s6 | the 'why' screen now comes before the questions | moved after 2.8 s3 |
| 2.8 s2 | absurd options ('It contains words') | moved after teaching; realistic options |
| 2.8 s4 | untaught distractors; no explanation | taught distractors + explanation |
| 2.8 s5 | no explanation | explanation: The AI sounded sure about Everest and was wrong. Confidence comes from how the text is written, not from checking facts. |
| 2.8 s7 | correct option longest and only hedged | equal-length plausible misconceptions + explanation |
| 2.8 s8 | negated stem | 'Cross out' convention, renderer shape |
| 2.8 s9 | one wrong idea three times; same as 2.9 s3 | application question: which answer is a fact |
| 2.8 s11 | end screen had empty body (G3) | text: contentBody='You can now spot why AI sometimes makes things up: confident is not the same as correct.' |
| 2.9 s1 | 'an important topic' never named | text: contentBody='Minkuu burns his finger on the hot-glue gun while building the stall. He asks AI what to do. The answer sounds helpful, but this is about health, so Chikoo decides to check it.' |
| 2.9 s3 | repeated 2.8 s9 with the same silly distractors | real scenario + plausible wrong habits |
| 2.9 s4 | 'look for strange claims' contradicted 2.8 (wrong answers sound normal) | text: contentBody='Read the answer carefully. Watch for missing sources, very exact numbers, or parts that disagree with each other.\n\nBut remember lesson 2.8: wrong answers often sound normal. So always check important facts, even when nothing looks strange.' |
| 2.9 s5 | absurd options ('A normal word') | real warning sign vs. surface features |
| 2.9 s6 | no adult option; sources can be wrong too | text: contentBody="For important facts, compare the AI's answer with a trustworthy source such as an official website, a textbook, or a teacher or parent.\n\nSources can be wrong too, so for big decisions check more than one." |
| 2.9 s7 | matcher and sequence covered the same four steps abstractly | applied to the Everest example + explanation |
| 2.9 s8 | string steps; no explanation | renderer shape + explanation |
| 2.9 s9 | lopsided distractors; no 'parent/teacher' for this age | plausible options incl. trusted adult |
| 2.9 s10 | negated stem; duplicated 2.8 s8 | new question about choosing sources |
| 2.9 s11 | trivially True; no explanation | new False statement + explanation |
| 2.9 s12 | recap mnemonic differed from the 4 steps taught | text: heading='READ → FIND → COMPARE → DECIDE' \| contentBody='AI can help you with ideas and answers. For important information, read carefully, find a reliable source, compare, then decide.' |
| 2.9 s13 | end screen had empty body (G3) | text: contentBody='You can now check AI answers. Unit 2 complete! The science-fair poster is ready, with a checked Everest fact. Next, Jadoo shows Chikoo how language models read words.' |
| 2.1 [scr_1790467913166_n1h2w] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'Generative AI can create images, audio and code, not just text.' = True |
| 2.3 [scr_1790467913367_9xf7j] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'A language model builds its answer one token at a time.' = True |
| 2.5 [scr_1790467913566_el3kb] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'Simple, everyday words can make a good prompt.' = True |
| 2.4 [scr_1790467913468_cnb8h] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'Diffusion is one of several ways AI can make images.' = True |
| 2.8 [scr_1790467913863_wmuqg] | absolute wording | T/F -> 'A confident-sounding AI answer is a sign that it is correct.' = False |
| 2.9 [scr_1790467913969_oimmx] | absolute wording | T/F -> 'If two AI chatbots give the same answer, you can skip checking it.' = False |
| 2.2 [scr_1790467913266_uib2g] | correct option was clearly the longest | options: 'One of them is broken' -> 'One of them is broken and needs fixing' |
| 2.4 [scr_1790467913467_kyarc] | correct option was clearly the longest | options: 'The AI copied two photos' -> 'The AI copied two different photos' |
| 2.6 [scr_1790467913661_bqy91] | correct option was clearly the longest | options: 'Use longer, harder words' -> 'Use longer and more difficult words' |
| 2.6 [scr_1790467913668_k8zcc] | correct option was clearly the longest | options: 'Write a lot about volcanoes' -> 'Please write a lot about volcanoes for me' |
| 2.8 [scr_1790467913865_v0pi6] | correct option was clearly the longest | options: "It predicts text, it doesn't check facts" -> 'It predicts text, not facts'; 'It looked up a bad website' -> 'It looked up a wrong website' |
| 2.9 [scr_1790467913961_6v969] | correct option was clearly the longest | options: 'Try it: AI is usually right' -> 'Try it now, because AI is usually right' |
| 2.9 [scr_1790467913967_4l754] | correct option was clearly the longest | options: 'Find one website that agrees' -> 'Find one website that agrees with the AI' |

## AUDIO TODO

- None: World 2 has no narration rows and no other explanation audio. All World 2 audio still needs generating.

## NOT FIXED / NEEDS HUMAN

- G1: no media in any Unit 2 lesson. 2.4 (noise to image) and 2.2 (sample outputs) need pictures most.
- Story screens have no art yet (visual_lesson_screen mediaUrl is empty everywhere).
- Unit description: modules have no separate description column (module.description is the lesson-order metadata), so only the unit title was set.
