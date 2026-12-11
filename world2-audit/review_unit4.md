# Review: World 2, Unit 4 (RAG), 10 lessons, 56 questions

Format: `U.L sN | severity | category | what is wrong | suggested fix`

## Unit-wide findings

- 4.* all MCQ/fill-blank | BLOCKER | wrong-answer-key (position) | Every one of the ~28 MCQ and fill-blank questions has the correct answer as option 1 (e.g. 4.1 s2, s4, s6; 4.2 s2, s3, s9; 4.3 s2, s4, s6; 4.4 s3, s7, s9; 4.5 s3, s4, s9; 4.6 s3, s7; 4.7 s3, s5, s10; 4.8 s3, s6; 4.9 s2, s4, s6; 4.10 s5, s6, s7). Because options render in stored order, a student learns "always tap the top one" and can pass the whole unit without reading. | Shuffle the stored options so the answer is spread across positions (or add a render-time shuffle); do this before anything else.
- 4.* all | HIGH | story-continuity | There is no story, no Chikoo, no Jadoo/Minkuu and no character at all. World 1 was a jungle story with Jadoo; here every lesson is a dry text card ("A language model learns patterns from its training data...") followed by a quiz. No mascot voice, no "Cosmos Era" flavour, and no hook that fits ages 10-15. | Add a thin wrapper: Chikoo (and Jadoo) wants to build a "School Helper" bot, and the same running example is used in all 10 lessons (library hours, calculator policy, uniform policy are already in the text and can be tied together).
- 4.* all | HIGH | missing media | All 90+ content screens have mediaUrl "" (no image, diagram, animation). RAG is a flow (question -> search -> context -> answer) and is exactly the kind of idea that needs a picture. | One diagram of the RAG pipeline, reused and built up step by step across lessons, plus an image for chunks and for the vector "map".
- 4.* all | HIGH | bad-distractor | Almost every MCQ, fill-blank and T/F has joke distractors that can be ruled out without knowing the topic: "A random recipe", "A list of movie names", "Only a keyboard", "A computer mouse", "pixels / passwords / hardware", "The chunks become new hardware", "Making the AI physically touch the ground", "The database repairs itself". The correct option is also usually the longest and the only one that uses the lesson's vocabulary. A kid scores 100% by pattern-matching. | Rewrite distractors as plausible misconceptions (e.g. "RAG retrains the model", "The AI searches the whole internet live", "The AI memorises the document forever", "Embeddings are a type of password"), and make all options similar length.
- 4.* all | HIGH | teaching-quality (jargon, concept-before-taught) | The core nouns are never explained for a 10-year-old: "embedding", "vector", "numerical representation", "representation of meaning", "weights", "context", "language model", "similarity". Each gets one abstract sentence, then is tested. No analogy anywhere (e.g. library index card, map coordinates, "meaning as a point on a map"). | Add an analogy screen for embedding/vector before 4.4 s3 and 4.5 s3; define "context" as "the text we paste into the AI's prompt" with a visual.
- 4.* all | MED | pacing / repetition | The same two ideas ("retrieve then generate" and "chunk the document") are quizzed over and over in 5 different types. The 4-6 step RAG order is quizzed 6 times: 4.2 s6, 4.4 s6, 4.5 s6, 4.6 s5, 4.6 s9, 4.9 s10, 4.10 s3. Chunking quizzed 5 times (4.3 s6, s8, s9, s10; 4.10 s5). Each lesson ends with a near-copy "Remember" screen. The unit feels like 10 re-wordings of one lesson. | Cut repeats; spend the space on the missing ideas (hallucination, prompt with context shown literally, trade-offs, failure modes).
- 4.* non-MCQ | MED | explanation missing | None of the fill-blank, T/F, matcher, sequence, bucket, sentence-builder or timeline questions has an explanation (about 28 questions). The T/F ones are where a "why" matters most. | Add one-line explanations, especially T/F and bucket sort.
- 4.* all | MED | missing core concept | "Hallucination" is never named and "knowledge cutoff" is never mentioned, although they are the reason RAG exists (4.1 should teach this). Also missing: that the model can still ignore/misread the context, that private docs raise access/privacy issues, and that RAG is not always embeddings (keyword search also works). | Add to 4.1 (why), 4.7 (grounded is not the same as correct), 4.9 (failure modes).
- 4.* all | LOW | consistency | Component list is inconsistent: 4.10 s2 matcher includes "Vector database" and 4.5 teaches it, but the final mental-model screen (4.10 s10, 4.9 s9) is "DOCUMENTS -> CHUNKS -> EMBEDDINGS -> RETRIEVAL -> CONTEXT -> GENERATION", which omits the vector DB and the user's question. | Use one canonical pipeline everywhere, including "Question" and "Store".

## Lesson 4.1 "Why Does AI Need External Information?" (4 questions)
Verdict: Partly. It says an AI may need outside info but never shows a model failing (no wrong/made-up answer, no "cutoff"), so the "why" is asserted, not felt.

- 4.1 s1 | MED | teaching-quality | "A language model learns patterns from its training data, but a question may require information that is new, private, or not included in what the model knows." One dense sentence, three ideas (new, private, missing) and no example. | Split into 3 short cards with one concrete case each (today's news / your school's rules / your diary).
- 4.1 s2 | MED | bad-distractor | Correct option is by far the longest; "The model cannot process any language" and "only works with images" are silly. The stem "Why might an AI model need external information?" is also nearly the same as s1's sentence. | Equalise lengths; use plausible wrong reasons ("Because it forgets everything after each chat").
- 4.1 s4 | HIGH | bad-distractor | "A random recipe / An unrelated news article / A list of movie names" - three obviously wrong options. Correct option is the only one that mentions school. | Use plausible wrong sources (last year's policy, the school's sports schedule, a general article on libraries).
- 4.1 s3 | LOW | teaching-quality | The "school library" example is good but the answer ("current policy") is given in the same card, so s4 is a free point. | Ask the question first, then reveal.
- 4.1 s6 | MED | concept-before-taught / bad-distractor | Fill blank "give it to the AI as [BLANK]" where "context" appeared once in s5 with no definition; distractors hardware/pixels/passwords are silly. No explanation. | Define context in s5 ("context = the extra text we hand the AI along with your question").
- 4.1 s7 | MED | question-quality | "Every question can always be answered correctly using only the model's internal knowledge." False is guessed from "every / always" wording, not from understanding. No explanation. | Use a concrete case ("Can an AI trained last year tell you today's cricket score without searching?").
- 4.1 s8 | LOW | teaching-quality | "Retrieval-Augmented Generation" is dropped as a 3-word jargon phrase at the end; a "Big Idea" that ends the lesson with a term nobody can parse. | Introduce "search first, answer second" in kid words, then name it.

## Lesson 4.2 "What Is RAG?" (6 questions)
Verdict: Yes for the definition, but the lesson is mostly re-quizzing the same sentence five ways.

- 4.2 s2 | LOW | bad-distractor | "Random Answer Generator / Rapid AI Guidance / Retrained Automatic Generation": an acronym-expansion question tests memory of a name, not understanding. | Keep one acronym question but move it later; put understanding first.
- 4.2 s3 | MED | pacing | Fill blank "gives it to the AI as [BLANK]" (answer: context) is the same item as 4.1 s6. Distractors "code/pixels/noise" silly. | Remove or change to "retrieves before it ____".
- 4.2 s5 | LOW | wrong-type | Matcher with only 2 pairs (Retrieval / Generation) has a 50% guess rate and is trivial. | Merge into s6 or add a third pair (Context).
- 4.2 s7 | MED | concept-before-taught | "does not normally retrain the model or permanently change its weights" - "weights" never taught. | "...does not change what the model learned during training."
- 4.2 s8 | MED | question-quality | T/F "RAG normally retrains the language model every time it retrieves information" - absurd on its face; adds nothing over s7 which gave the answer one screen earlier. | Replace with misconception-style question: "After RAG answers, the model has permanently learned your document."
- 4.2 s9 | MED | bad-distractor | "What is the simplest way to remember RAG?" is an opinion-flavoured stem; correct option is the longest, and it is a copy of s4/s10. Distractor "Only search the internet and show the results" is a good one, others are silly. | Rewrite as "What does the model do with the retrieved text?".
- 4.2 s10 | LOW | pacing | "Remember" repeats s1 almost word for word. | Delete or add the running example.

## Lesson 4.3 "How Does RAG Use Documents?" (6 questions)
Verdict: Mostly. Chunking is explained, but the "why chunks" reason (the model can only read a limited amount at once) is never stated.

- 4.3 s2 | HIGH | bad-distractor | "Only the model's screen / Only a keyboard / A computer mouse" - three hardware jokes next to "A company's internal help document". Zero thinking. | Options like "A document collection", "The previous chat only", "Live video".
- 4.3 s3 | MED | teaching-quality | "Giving an entire large document to the model for every question may be inefficient." Vague. The real reasons (limited context window, cost, noise) are absent. | Say "an AI can only read so much text at once, like a desk that fits a few pages".
- 4.3 s4 | MED | bad-distractor | Correct option is long and the only sensible one ("To make documents colorful", "To delete information..."). | Plausible wrong reasons ("to make the AI remember the document forever").
- 4.3 s5 | LOW | pacing | s5 and s7 both teach chunking (s7 titled "Chunking", s5 "Break Documents Into Chunks"); s7 is the better one (50-page example) and comes after the question that needs it. | Merge; put the 50-page example in s5.
- 4.3 s6 | MED | bad-distractor | Distractor "tokens" is a term the student may have met in earlier units and is also "pieces of text", so a careful student may hesitate. "screens", "pixels" are silly. | Replace "tokens" with a clearly different concept, or accept and explain tokens vs chunks.
- 4.3 s9 | HIGH | question-quality / factual-error | Titled "document preparation steps" but the last step is "Retrieve relevant chunks", which happens at question time, not preparation. Step 3 "Represent the chunks for searching" is vague and hides the word "embedding", which has not been taught yet (4.4). Orders of 4 can be solved without knowing it. | Make it prep-only: Start with document / Split into chunks / Convert chunks to searchable form / Store them. Move retrieval to the query-time sequence.
- 4.3 s10 | LOW | pacing | T/F restates s6 and s5 again; the third quiz on one definition. No explanation. | Delete.

## Lesson 4.4 "How Does RAG Retrieve Information?" (5 questions)
Verdict: Not really. It announces that "the question can be converted into an embedding" but never explains what an embedding is or how similarity finds the answer.

- 4.4 s2 | HIGH | concept-before-taught / teaching-quality | "The user's question can be converted into an embedding. Stored document chunks can also have embeddings." No definition, no analogy. The tested concept is introduced as a bare noun. | Add: "An embedding turns text into a list of numbers so that texts with similar meaning get similar numbers" plus a map picture ("calculator" sits near "allowed items").
- 4.4 s3 | MED | bad-distractor / teaching-quality | Correct answer "They allow the system to compare representations of meaning" uses unexplained words (representations); distractors are mostly nonsense, but "They guarantee every retrieved chunk is correct" is a good one. | Plain-language rewrite: "They let the system find chunks that mean something similar to the question".
- 4.4 s5 | MED | concept-before-taught | Matcher uses "Numerical representation" and "How closely representations are related" - words taught nowhere. A 4-pair matcher with unexplained vocabulary. | Re-word after adding the analogy.
- 4.4 s6 | LOW | pacing | Another ordering of the same flow; also asks the order of "embedding compared with stored chunk embeddings", not deducible without s4. | OK if s4 is kept; otherwise drop.
- 4.4 s7 | MED | bad-distractor | Fill blank "relevant to the user's [BLANK]" with screen/keyboard/font; answer is just the word question. No explanation. | Make it test understanding: "chunks with similar ____ to the question".
- 4.4 s1,s2 | LOW | pacing | Two text cards before the first question. | Interleave a small question after s1.
- 4.4 s4 | MED | factual-error (oversimplification) | Presents embedding similarity as THE way retrieval works; many RAG systems also use keyword search or a mix. No mention that similarity can find the wrong chunk (links to 4.9). | Add "often" / "one common way" and mention keyword search in one line.
- 4.4 s9 | LOW | bad-distractor | "To hide all information from the model", "To make the model forget its language ability" are silly. | Plausible: "Because the model can only read one word of the document".

## Lesson 4.5 "What Is a Vector Database?" (6 questions)
Verdict: Weak. "Vector" is never defined, so "stores vectors and searches for similar vectors" is circular.

- 4.5 s2 | HIGH | concept-before-taught / teaching-quality | "A vector database stores vectors and supports searching for vectors that are similar to a query vector." Defines vector database with the word vector; "vector" is not defined anywhere in the unit (embedding = "numerical representation" at best). | Insert: "A vector is a list of numbers; an embedding is a vector that stands for the meaning of text."
- 4.5 s3 | MED | bad-distractor | Correct option is a copy of s2's sentence; distractors "Only storing photographs", "Training every language model from scratch" silly. | Include plausible: "Storing the full text of chats", "Generating the answer".
- 4.5 s4 | MED | bad-distractor | Fill blank again: answer "vectors" appears in the sentence right before; "passwords/keyboards/screens" are silly. | Remove.
- 4.5 s6 | LOW | pacing | Sequence is a repeat of 4.3 s9 and 4.4 s6 with one extra step. | Merge into one "build the index" sequence.
- 4.5 s7 | LOW | wrong-type / pacing | Matcher repeats definitions already matched in 4.3 s8, 4.4 s5. | Cut definitions already tested.
- 4.5 s9 | LOW | bad-distractor | Long correct answer, others ("documents automatically deleted") silly; it repeats 4.4's content. | Replace with an applied example (which of these is a vector search? "Find chunks about calculators").
- 4.5 s10 | LOW | question-quality | "A vector database itself is the language model that writes the final answer." Obviously false; no explanation. | Make it about what the DB does NOT do ("A vector DB checks if the chunk is true").
- 4.5 s1,s2 | LOW | pacing | Two text screens before first question. | See above.

## Lesson 4.6 "How Does RAG Generate an Answer?" (5 questions)
Verdict: Partly. It says the chunks go into "the model's context" but never shows what that looks like (the pasted prompt), which is the entire point of the title.

- 4.6 s2,s4 | HIGH | teaching-quality | "The relevant chunks ... can be placed into the model's context along with the user's question." Never shows an example prompt such as "Policy: calculators allowed in math. Question: Can I bring a calculator?". Without it, "context" remains abstract. | Add a visual prompt card showing the pasted text; this is the best missing piece in the unit.
- 4.6 s3 | MED | bad-distractor | "They are always deleted / turned into computer hardware / automatically become new model weights" - only the last is a real misconception. | Keep the weights one, replace the rest.
- 4.6 s5 / s9 | MED | pacing / wrong-type | Two near-identical ordering questions in one lesson (s5 c7 four steps, s9 c6 four steps), using different types (c7 vs c6_timeline_sort) for the same kind of thing; s9 duplicates 4.2 s6 and 4.4 s6 exactly. "Timeline sort" suggests time/history. | Keep one sequence per lesson, and use c7 consistently for process order.
- 4.6 s7 | MED | bad-distractor | "It makes the AI's screen larger", "It changes the student's question" are silly; correct option the only sensible one. The question is the answer to s6's text. | Ask what the model would do without the chunk (guess/make up).
- 4.6 s10 | LOW | question-quality | "retrieval happens before the model uses the retrieved information" - tautology; always True; no explanation. | Replace.
- 4.6 s6 | LOW | teaching-quality | Good example (calculator) but only one sentence; no actual answer shown. | Show an example answer with its source.
- 4.6 s8 | LOW | pacing | The "Complete RAG Loop" arrow line restates all of 4.2.

## Lesson 4.7 "What Does Grounding Mean?" (5 questions)
Verdict: Partly. It gives the definition and citations, but does not connect grounding to hallucination, and the "Grounding is not magic" warning is the only place it admits a grounded answer can still be wrong.

- 4.7 s2 | MED | teaching-quality | "Grounding means generating an answer using relevant information from a source rather than relying only on unsupported generation." "unsupported generation" is jargon and circular. | "Grounding = the AI's answer is tied to a real source you can check, instead of just sounding right."
- 4.7 s3 | LOW | bad-distractor | "Making the AI physically touch the ground" - fun but a joke option; "Making every answer extremely long" silly. | Mix in: "Making the AI answer faster".
- 4.7 s5 | MED | question-quality / bad-distractor | "Which answer is better supported?" Three of four options are absurd ("unrelated to the question", "made from random information"); only "confident guess with no source" is a real contrast. | Use two sourced answers where one source is outdated, to teach checking.
- 4.7 s7 | LOW | pacing | Matcher of 3 trivially definitional pairs, no explanation. | Add example for each.
- 4.7 s8 | LOW | question-quality | T/F "Showing a source can help a user inspect..." - hedged ("can help"), always True; no explanation. | Make it say "A cited answer is always correct" (False).
- 4.7 s9 | MED | factual-error (gap) | "Grounding is Not Magic" only talks about bad retrieval. It misses that the model can still misread or invent despite good sources, and that citations themselves can be wrong or made up. Kids may leave believing "citation = true". | Add one line: "Even with a source, check the source."
- 4.7 s10 | LOW | bad-distractor | "The answer is guaranteed to become perfect", "The model automatically learns a new language" - silly. | Plausible: "The model will notice and ignore the irrelevant info".

## Lesson 4.8 "RAG vs Fine-Tuning" (6 questions)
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

## Lesson 4.9 "What Can Go Wrong With RAG?" (6 questions)
Verdict: Partly. Covers bad docs, bad retrieval, too much context, but the "too much context" problem is never questioned, and the biggest risks (model ignores or invents despite context; private data leakage) are absent.

- 4.9 s2 | MED | bad-distractor | "Only the color of the interface / computer wallpaper / user's keyboard" - joke options. | Plausible: "Only how big the model is".
- 4.9 s4 | LOW | bad-distractor | "RAG automatically updates the document", "The outdated document becomes correct" silly. | Add "RAG checks the web and fixes it".
- 4.9 s6 | LOW | pacing | Problem 2 question is nearly identical to 4.7 s10 and 4.9 s2.
- 4.9 s7 | MED | pacing | "Problem 3: Too Much Context" has no question testing it; the following bucket sort (s8) tests Problem 2 (relevance) instead. | Ask a question on "too much".
- 4.9 s8 | MED | question-quality | Bucket sort: "Exam timetable" marked Useful for "a question about a school's exam policy". A timetable is not policy; reasonable students would call it not useful. Other two items (pasta recipe, movie review) are jokes. | Replace with a close-but-wrong item ("Last year's exam policy" -> Not useful/outdated) which also teaches problem 1.
- 4.9 s10 | LOW | pacing | Another pipeline order: 6 items, identical to the s9 text card on the previous screen, so it is copy-typing; also repeated in 4.10. | Cut.
- 4.9 s11 | LOW | question-quality | T/F "can still produce a poor answer if the retrieved context is poor" - answer is the lesson title. | Replace with "If the retrieved chunk is correct, the answer is guaranteed correct" (False).
- 4.9 s1..s12 | MED | missing concept | No hallucination despite good context, no privacy/permission issue (the AI shown a private document may reveal it), no mention of prompt injection (age-appropriate version: "a document can contain tricky instructions"). | Add one card at least on hallucination.

## Lesson 4.10 "Build the RAG Mental Model" (7 questions)
Verdict: Partly. It is a review, not a "build"; the student never constructs or applies anything beyond reordering lines they have seen 6 times.

- 4.10 s2 | MED | wrong-type / pacing | 7-pair matcher as first question straight after a text card; heavy for ages 10-12 and 5 of the 7 pairs are previously matched. Also is the first question of a "challenge" lesson. | Split into two matchers or reduce to 4 new pairs.
- 4.10 s3 | MED | teaching-quality | 7-step sequence with vague steps "Create embeddings", "Store the representations" (representations never defined). Also omits the user's question as the trigger for retrieval, so "Retrieve relevant chunks" appears with no query. | Add "User asks a question" and say "Store the embeddings in a vector database".
- 4.10 s4 | MED | teaching-quality | "Challenge: School Assistant" then three plain MCQs (s5-s7). It is not a challenge: no decision, design, or debugging. | Give a real scenario with a failure (assistant gives last year's rule) and ask which pipeline stage to fix.
- 4.10 s5-s7 | MED | pacing / bad-distractor | Three consecutive MCQs, all with silly distractors ("It must be converted into a password", "Every page must become a separate AI model", "The chunks become new hardware", "Random pages"). | Same fix as unit-wide.
- 4.10 s8 | LOW | wrong-type | Sentence builder "RAG retrieves relevant information and uses it as context" is unique-order and fine, but it is a memorisation of the unit slogan. | Keep (it does work as a recap).
- 4.10 s9 | LOW | question-quality | T/F "RAG can combine retrieval with language generation." Definitional, always True, no explanation, repeated again from 4.2. | Replace.
- 4.10 s10 | LOW | teaching-quality | Mental model line omits the Vector Database and the Question (see unit-wide), and is plain uppercase text, no diagram. | Make it a diagram.
- 4.10 s12 | LOW | missing media | Celebration screen with empty contentBody; only celebrationText present. Fine if the renderer shows celebrationText, but check that it does.

## Top 10 problems (ranked)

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

## Counts (issues listed above)
BLOCKER 1, HIGH 12, MED 38, LOW 34 (in-body rows)
