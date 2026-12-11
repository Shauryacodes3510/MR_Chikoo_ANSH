# Unit 3 audit (World 2: Understand Modern AI), 9 lessons, 53 questions

Format: `U.L sN | severity | category | problem | fix`. Items already in auto_checks.txt (missing explanations, long-correct-option warnings, 2-pair matchers, chipsCorrect mismatch on 3.5 s9 / 3.6 s10, empty 3.9 s14 body) are not repeated unless built on.

## Unit-wide findings

- 3.* all MCQ + fill-blank | BLOCKER | wrong-answer-key (position) | In stored order the correct answer is option 1 in EVERY c1 and c2 question of the unit (about 31 of 31: e.g. 3.1 s3/s5/s10, 3.2 s3/s6/s9, 3.3 s2/s6/s7/s9, 3.4 s3/s4/s6/s11, 3.5 s3/s4/s6, 3.6 s3/s4/s8, 3.7 s3/s7/s8/s10, 3.8 s2/s7/s10/s13, 3.9 s2/s6/s10). A student who always taps the first option scores 100%. | Shuffle options at render time, or re-order stored options so the answer is spread across positions.
- 3.* MCQ/fill distractors | HIGH | bad-distractor | Distractors are almost always hardware/visual nonsense ("computer screen", "keyboard", "font", "wallpaper", "pixels", "frames", "folders", "file color", "football score", "random recipe"). Many are repeated across lessons (screen, font, keyboard). The correct option is the only one that is on-topic, so questions can be solved with zero understanding. Several correct options are also much longer than the rest (3.2 s3, 3.3 s2, 3.4 s6/s11, 3.6 s3/s8, 3.8 s2, 3.9 s2). | Write at least 2 plausible distractors per question (near-misses such as "A token is always one whole word", "Vectors are lists of letters", "Context window = how long the model has been running"), and equalise option length.
- 3.* all lessons | HIGH | teaching-quality | The unit has no worked concrete example of its core ideas. Tokens never shown being split (e.g. "unhappiness" -> "un / happi / ness"); vectors never shown representing something real; embeddings never shown with "cat is close to dog, far from car"; context window has no size example. Kids are asked to memorise definitions. | Add one concrete example screen (with media) in 3.2, 3.5, 3.6, 3.4.
- 3.* all lessons | HIGH | pacing / question-quality | Every lesson re-asks the same definition 3 to 4 times (MCQ "What is X?", fill-blank "X is ... [BLANK]", true/false restating it, MCQ "main idea of X", sentence builder of the definition, Remember screen). Example: 3.4 s3, s4, s9, s11 are one fact; 3.5 s3, s4, s9(builder) all "ordered list of numbers". Little application or reasoning. | Cut to 1 recall question per fact and replace the rest with applied scenarios (spot the token split, pick which context to add, which of two sentences is closest in meaning).
- 3.* story | MED | story-continuity | Only 3 of 9 lessons open with a visual story screen (3.1, 3.2, 3.5) and each is one sentence with no follow-up. Chikoo disappears after screen 1; Jadoo/Minkuu and the World 1 jungle never appear; no mention of what happened in Unit 1/2. In 3.1 s1 "Chikoo wants to answer a question, but first it needs to understand the words" casts the mascot as the AI itself, which clashes with World 1 where Jadoo was the AI. | Pick one framing (Chikoo as the learner/explorer, or Chikoo running a language model "pet"), reuse it in every lesson opener and in the Unit Complete screen.
- 3.* c9 true/false | LOW | question-quality | T/F items use absolute giveaways ("can only", "must always be exactly", "always better", "unlimited") for every False answer (3.1 s8, 3.2 s8, 3.4 s9, 3.9 s9) and a plain restatement for every True. Students learn the "absolute word = False" trick. | Include a True statement with a qualifier and a False statement without absolutes.
- 3.* | LOW | factual-error (anthropomorphism) | "understand", "Chikoo ... needs to understand the words" and "AI looks at surrounding words ... to understand which meaning makes sense" are used throughout without noting that models predict from patterns. Acceptable for age 10 but never balanced anywhere. | One line in 3.1 or 3.3: "It does not understand like a person; it uses patterns".

## 3.1 What Is a Language Model? (5 questions)
Verdict: Defines the term correctly but never names a real example (ChatGPT/Gemini/Claude) so it stays abstract; objective partly met.
- 3.1 s2 | MED | teaching-quality | Definition only; no familiar example (chatbot, autocomplete on a phone). "Trained", "patterns in text" are not unpacked. | Add "like the autocomplete on your phone, but much bigger" and show one example sentence.
- 3.1 s3 | LOW | bad-distractor | "A computer screen for writing text" and "A database containing every sentence" are weak; "A machine that only translates" is the only plausible one. Correct option is the longest. | Better wrong options: "A program that follows fixed spelling rules", "A dictionary stored on a computer".
- 3.1 s5 | MED | question-quality | "A language model learns patterns in [language]" is circular and the answer is the lesson's own noun; distractors "electricity / screens / batteries" are silly. Also option order puts answer first. | Change to "learns patterns from large amounts of [text]" with distractors like "pictures", "music".
- 3.1 s7 | LOW | wrong-type / explanation | Matcher covers 3 of the 5 tasks just taught (answer questions missing); no explanation. Fine as a check but "Generate -> Create new text" is vague next to "Summarize". | Add "Answer questions" or make it a scenario sort.
- 3.1 s8 | LOW | question-quality | "can only generate text and cannot work with existing text" is an absolute-word giveaway. | Rephrase to a scenario: "A language model can shorten a long article".
- 3.1 s10 | LOW | pacing | Third repeat of the same definition (s3, s5, s10, s9 Remember). | Replace with an application item.

## 3.2 What Are Tokens? (5 questions)
Verdict: Gives the definition but fails to show tokenisation, so a student cannot actually answer "how is this text split?"; objective weakly met.
- 3.2 s1 | MED | teaching-quality / missing media | Title "Chikoo Breaks a Sentence Apart" promises a visual breakdown; the screen is one sentence of text with no sentence shown being split. | Show "Chikoo loves unbelievable pizza" split into tokens, with media.
- 3.2 s2, s4 | HIGH | teaching-quality | "A token can be a whole word, part of a word, punctuation, or another small piece" and "Some words can be represented as multiple tokens" never give one example. Kids cannot tell what is or is not a token. | Add concrete split example and note that a token is roughly 3/4 of an English word.
- 3.2 s5 | MED | question-quality | Matcher "Word -> A unit of language that can contain one or more tokens" is confusing (a word can be split into tokens, not "contain" in the usual sense), and "Punctuation -> Symbols such as commas" is not related to tokens. Mixes three unrelated ideas. | Match example strings (e.g. "un", "!", "cat") to "part of a word / punctuation / whole word" token types.
- 3.2 s6 | LOW | bad-distractor | pixels / frames / folders are image/video words; "tokens" is the only text word. No explanation. | Use "letters", "chapters", "pages" as distractors.
- 3.2 s7 | MED | concept-before-taught | "models have limits on how much text they can handle at once" foreshadows context windows (taught in 3.4) with no name; the claim "the number of tokens matters" is asserted but not tied to anything students can see (cost, limits). | Link explicitly: "That limit is measured in tokens; you will meet it in lesson 4."
- 3.2 s8, s3, s9 | LOW | pacing | s3 and s9 are the same question ("What is a token?" / "Why are tokens important?" with the same correct option wording as the definition). Correct options both much longer. | Merge; replace s9 with "How many tokens might 'unbelievable' be?"-style reasoning.
- 3.2 s10 | LOW | pacing | Remember screen is the last screen and there is no final check after it. Fine.

## 3.3 How Does AI Understand Context? (6 questions)
Verdict: The "bank" example is good, but context is asked about before it is defined and the lesson never says how AI uses it; objective partly met.
- 3.3 s1/s2 | MED | concept-before-taught | s1 never uses the word "context"; s2 immediately asks "What does context mean in language?" So the definition appears only in the answer options. | Add the word and definition to s1 (or move s2 after s3).
- 3.3 s3 | LOW | teaching-quality | The two bank sentences are in one dense paragraph with no highlight or media. | Use highlightBox / two lines / picture of money vs river.
- 3.3 s4 | LOW | wrong-type | Two-pair matcher is trivial (2 items, 50% guess). | Add a third sense ("a bank of snow", "blood bank") or use MCQ.
- 3.3 s6 | MED | question-quality | Fill-blank repeats the s2 definition word for word, and the answer is already in the s2 answer list. | Replace with applied item (which words in the sentence tell you which "bank"?).
- 3.3 s9 | MED | question-quality | "Maya put the book on the table because it was heavy": "it" can plausibly be the table (classic Winograd-style ambiguity: a heavy table is why the book was put there? less likely, but "The table" is not clearly wrong to a 10 year old). Explanation says "most naturally", which admits ambiguity. | Use an unambiguous pair: "The cat chased the mouse because it was hungry/it was fast".
- 3.3 s5, s8 | MED | teaching-quality | Says "AI looks at surrounding words" but never explains how (the model reads the whole sentence at once). Pronoun screen is introduced out of nowhere and is not in the title/objective. | One line on how the model weighs nearby words.
- 3.3 s10 | LOW | question-quality | Trivial True; no explanation.

## 3.4 What Is a Context Window? (6 questions)
Verdict: Idea is delivered clearly with a good desk analogy, but no sense of scale and the same fact is asked four times.
- 3.4 s2 | MED | concept-before-taught | "context window" explained with "information a model can consider" using the word "context" from 3.3 only loosely; no numbers/scale (e.g. thousands of tokens, about pages of text). | Add scale example.
- 3.4 s4 | LOW | bad-distractor | "one year / one screen color / one keyboard" is silly; question restates the definition just given in s2/s3. | Remove or turn into a scenario.
- 3.4 s5, s10 | LOW | teaching-quality / missing media | The desk analogy and "Why It Matters" are the best screens but have no picture; s10 has media=True while the desk screen does not. s5 desk analogy says "cannot keep putting unlimited papers" but never says what happens to the old papers (they fall off/forgotten), which is the key consequence. | Show a desk with papers falling off the edge.
- 3.4 s6 | LOW | question-quality | Fine, but the "long conversation" consequence was never taught before this question (s1/s5 only imply it). | Add a sentence to s5.
- 3.4 s7 | LOW | factual-error | "More tokens mean more text can fit" is OK, but tokens first appeared two lessons ago with no refresher; also the output of the model also counts toward the window (omitted). | One-line refresher.
- 3.4 s8, s9, s11 | MED | pacing | Three consecutive recall items (matcher, T/F, main idea) after only one new screen; s3, s4, s9, s11 test the same fact. s9 "unlimited" giveaway. | Drop s9 or s11.
- 3.4 s10 | LOW | teaching-quality | "Good AI systems need the right information, not just more information" is stated here and again in 3.9 s1, but never as a question. Fine as foreshadowing; there is no question until s11.

## 3.5 What Is a Vector? (5 questions)
Verdict: Defines "ordered list of numbers" but never shows what such a list represents, so the "why" of the title is missing; weakest conceptual lesson of the unit.
- 3.5 s1 | LOW | story-continuity | "Chikoo now needs a way to represent information using numbers so computers can compare it" is a non sequitur from 3.4 (context window); no bridge. | Add a bridge line.
- 3.5 s2-s7 | HIGH | teaching-quality | The only example vector, [2, 5, 8], arrives on s7 (after 3 questions) and represents nothing. No example like a colour [255, 0, 0], a point on a map, or [height, weight]. Vectors being "positions" and "similar when close" is never visualised. | Put a concrete example in s2 and use it in the questions.
- 3.5 s4 | LOW | pacing | Fill-blank duplicates s3 (answer is again "numbers"; option 1). | Remove or make it use the example.
- 3.5 s6 | LOW | bad-distractor | "Vectors replace every AI model", "only useful for drawing" are silly; correct is the longest. | Realistic wrong options ("Vectors store full sentences letter by letter").
- 3.5 s7/s8 | MED | question-quality | s7 text says "changing the numbers or their positions changes the vector"; s8 asks whether changing numbers "can change what the vector represents". The jump from "different list" to "different meaning" was never taught. | Align wording or show a two-colour example.
- 3.5 s9 | MED | wrong-type | Sentence builder of the definition is rote memorisation and (auto check) chipsCorrect do not join to targetSentence, so it may mark a correct build wrong. The chip "A" is capitalised, giving the first word away. | Replace by "Which of these is a vector? [3,7,1] / 'cat' / 7 / ..." ; if kept, fix chips.

## 3.6 What Are Embeddings? (6 questions)
Verdict: Accurate but abstract, jargon-heavy and example-free; a 10 year old will memorise "numbers that capture meaning" without seeing it.
- 3.6 s2 | HIGH | teaching-quality | "numerical representation of information that captures useful patterns of meaning" and "embedding can represent what the text means in a vector" are dense jargon with no example. | Add "cat -> [0.2, 0.9...], dog -> close numbers, car -> far numbers" illustration.
- 3.6 s1/s2 | LOW | factual-error | "AI can represent the meaning of text using numbers" and "represent what the text means" overstate; an embedding captures some aspects of meaning learned from data, not meaning itself. | Say "captures a lot about the meaning".
- 3.6 s4 | LOW | typo/grammar + bad-distractor | "An embedding represents information using [BLANK] in a vector" is awkward ("numbers in a vector"); distractors "colors / sounds / screens" are silly; duplicates s3. | "An embedding turns information into a vector of [numbers]".
- 3.6 s5/s6 | MED | wrong-answer-key (ambiguous matcher) | Matcher: Vector = "An ordered list of numbers", Embedding = "A vector representation that captures useful meaning or features". An embedding is also an ordered list of numbers, so the Vector description fits both; only elimination works. 2 pairs only. | Match "Vector" to "[3, 1, 4]" example and "Embedding" to "Numbers that place 'dog' near 'puppy'".
- 3.6 s7 | MED | teaching-quality | "close to each other in a mathematical space" is jargon with no analogy (map, coordinates). | Add a map analogy: similar things are neighbours.
- 3.6 s8 | MED | concept-before-taught | "searching by meaning" appears before search, keyword vs semantic search are taught (3.7/3.8). Also correct option is the longest. | Move to 3.8 or ask about "compared".
- 3.6 s9 | LOW | question-quality | Plain restatement of s2 True/no explanation. 
- 3.6 s10 | MED | wrong-type | Sentence builder of a definition; chipsCorrect mismatch (auto); "An" capital gives the start. | Replace with a "which are close in meaning" item.

## 3.7 How Does AI Find Similar Meaning? (6 questions)
Verdict: Demonstrates the idea of similar meaning (cake example) but never explains how a computer measures "similar" despite the title.
- 3.7 s2 | MED | typo/grammar | "How do I make a cake? and What are the steps for baking a cake? use different words" has no quotes/line breaks, so it reads as one confusing sentence. | Put each question on its own line or in quotes.
- 3.7 s2-s4 | MED | teaching-quality | Lesson title asks "how"; content only says embeddings are "compared". The idea of distance/closeness (closer numbers = more similar) taught in a picture is missing. | Add a simple 2-D picture.
- 3.7 s5 | MED | wrong-type | Prompt says "Match the step with what happens", which is a sequence (text -> embedding -> comparison), but it is a matcher where "Text -> The original words" is a tautology. | Use c7 sequence builder.
- 3.7 s6/s7 | MED | concept-before-taught | "keyword search" and "semantic system" appear in s6 text (semantic never defined as "about meaning") and s7 asks "semantic similarity" directly. Semantic search is the next lesson's topic. | Define "semantic = about meaning" on s6.
- 3.7 s7, s8, s9, s3 | MED | pacing | All four test "similar meaning, not same words" (s3, s7, s8, s9, s10). Five questions on one idea. | Cut s8 and s9.
- 3.7 s7 | LOW | bad-distractor | "It only counts the number of words / ignores meaning / only punctuation" are all absurd and begin with "only/ignores". 
- 3.7 s10 | LOW | question-quality | Too easy: the other three pairs ("The sky is blue", "My shoes are wet", "The train arrived late") are unrelated nonsense; no near-miss (e.g. "How can I learn Java?"). Explanation says "ways to learn Python", fine. | Add a hard distractor like "How can I teach Python?".

## 3.8 How Does Semantic Search Work? (7 questions)
Verdict: Clear step-by-step pipeline, but heavy overlap with 3.7 and 3.6, and the order questions are asked twice.
- 3.8 s1/s2 | LOW | bad-distractor | Options "Only exact spelling / Only the number of words / Only the file names" all start with "Only" (pattern giveaway, same in s7 "Only exact copies"). Correct option longest. | Vary.
- 3.8 s5 | HIGH | concept-before-taught | The sequence question lists "The embedding is compared with stored information" as step 3, but Step 3 is only taught on s6, after the question. A student must guess. | Move s5 after s6 or ask only steps 1-2.
- 3.8 s5 and s9 | MED | pacing | Same sequence tested twice (3 steps, then 4 steps), c7 then c6 types for the same content. `steps` equal `correct order` in the data; confirm the UI shuffles. | Keep s9 only.
- 3.8 s4/s6 | MED | factual-error (omission) | The pipeline never mentions that the stored documents were turned into embeddings in advance; kids may assume the system embeds everything at query time. | Add "the library was already converted earlier".
- 3.8 s10 | LOW | bad-distractor | "screen size / font / file color": silly; answer repeated from s2/s7 (fourth time). No explanation.
- 3.8 s11/s12 | MED | pacing | s11 re-teaches keyword vs semantic, already taught in 3.7 s6; s12 is a 2-pair matcher (trivial). | Merge with 3.7.
- 3.8 s13 | LOW | bad-distractor | Good scenario but distractors ("same number of letters", "larger font") repeat the earlier silly set. |

## 3.9 Why Does AI Need the Right Context? (7 questions)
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

## Ranked top 10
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

## Counts (approx.)
BLOCKER 1, HIGH 7, MED 32, LOW 31 (counted from the findings above, excluding the ranked list).
