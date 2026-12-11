# World 2 Unit 4: changes

Refs are `unit.lesson sN` in the ORIGINAL screen order (backup); screen ids never change. "(+new)" rows are new screens with new ids `scr_w2fix_*`.
Every rewritten question also got an explanation, renderer-shaped data and plausible distractors; the app now shuffles options (src/lib/challengeShape.ts).

| Screen | What was wrong | What changed |
|---|---|---|
| module | unit had no name ("Unit 4") | title -> "RAG: AI That Looks Things Up" |
| 4.1-4.10 | lesson descriptions empty | short descriptions added |
| 4.1 s1 (+new before) | Unit 4 had no story, mascot or link to Units 1-3 | new opening story screen (School Helper thread) |
| 4.1 s1 | three ideas in one sentence; hallucination and knowledge cutoff never named | text: contentBody="A language model only knows patterns from its training data. So it can miss:\n• New information that appeared after training (its knowledge cutoff).\n• Private information, like your school's own rules.\n\nWhen it doesn't know, it may still guess confidently: a hallucination, like the Everest mistake in lesson 2.8." |
| 4.1 s2 | joke distractors (keyboard, mouse, recipe...), answer guessable; correct option much longer | story-based MCQ, equal lengths |
| 4.1 s3 | answer given on the same card, so s4 was a free point | text: contentBody='Suppose you ask an AI, "When does our school library close?"\n\nThe model was never trained on your school\'s rules. Where could the right answer come from?' |
| 4.1 s4 | joke distractors ('random recipe', 'movie names') | plausible near-miss sources |
| 4.1 s5 | 'context' used without definition | text: contentBody='One idea: first find the relevant information, then hand it to the model together with the question.\n\nThat extra text handed to the model is called context.' |
| 4.1 s6 | silly distractors ('hardware', 'pixels', 'passwords'); no explanation | plausible distractors + explanation |
| 4.1 s7 | 'every/always' giveaway; no explanation | concrete case + explanation |
| 4.1 s8 | jargon dropped at the end with no plain-words version | text: heading='Search First, Then Answer' \| contentBody='Modern AI systems can look things up first and then write the answer. This idea is called Retrieval-Augmented Generation, or RAG.\n\nChikoo has a plan: build a School Helper for his school that uses RAG.' |
| 4.2 s1 | name never unpacked | text: contentBody="RAG stands for Retrieval-Augmented Generation:\nRetrieval = finding useful information\nAugmented = added to\nGeneration = writing the answer\n\nSo the AI's answer is helped by information it finds first." |
| 4.2 s2 | no explanation | explanation: Retrieval-Augmented Generation: the answer (generation) is boosted (augmented) by information that was found (retrieval). |
| 4.2 s3 | same item as 4.1 s6; silly distractors | tests the order idea + explanation |
| 4.2 s5 | 2-pair matcher (50% guess) | 3 pairs incl. context + explanation |
| 4.2 s6 | string steps; no explanation | renderer shape + explanation |
| 4.2 s7 | 'weights' untaught in this unit | text: contentBody="RAG does not change what the model learned in training.\n\nThe model reads the found text, uses it for this one answer, and then it's gone." |
| 4.2 s8 | absurd statement answered by the previous screen | common misconception + explanation |
| 4.2 s9 | opinion stem ('simplest way to remember'); copy of s4 | understanding question |
| 4.2 s10 | repeated s1 word for word | text: contentBody='RAG: find the library rule first, then answer using it.\n\nRetrieval finds, context carries, generation answers.' |
| 4.3 s1 | no story | text: contentBody="The School Helper will answer from the school's own documents: the 300-page handbook, the library rules, the exam policy and the FAQ.\n\nA RAG system can work with documents like these, or notes, manuals and help pages." |
| 4.3 s2 | joke distractors (keyboard, mouse, recipe...), answer guessable | plausible distractors + explanation |
| 4.3 s3 | vague 'inefficient'; real reason (context window) absent | text: contentBody="The handbook has 300 pages. Remember the desk from lesson 3.4: Jadoo's context window can't hold it all at once.\n\nAnd most pages have nothing to do with the question, so the system needs a way to find the useful parts." |
| 4.3 s4 | correct option long; silly distractors | plausible misconceptions |
| 4.3 s5 | chunking taught twice (s5, s7) | text: contentBody='A document can be split into smaller pieces called chunks, such as a section or a few paragraphs.\n\nThe 300-page handbook might become 600 chunks: one about library hours, one about uniforms, one about exams...' |
| 4.3 s6 | 'tokens' confusing without explanation; silly 'screens/pixels' | distractors + explanation separating chunks and tokens |
| 4.3 s7 | repeated s5 | text: heading='Good Chunks' \| contentBody='A good chunk holds one complete idea, like the whole library-hours rule.\n\nIf a chunk cuts a rule in half, the helper may only find part of the answer.' |
| 4.3 s8 | definitional pairs; no explanation | example-based pairs + explanation |
| 4.3 s9 | 'preparation steps' included the question-time step 'Retrieve'; hidden word 'represent' | application: pick the useful chunk |
| 4.3 s10 | 3rd quiz on the chunk definition; no explanation | good-chunk statement + explanation |
| 4.4 s1 | no story | text: contentBody='Chikoo types into the School Helper: "Can I bring a calculator to the maths exam?"\n\nThe handbook has 600 chunks. Which ones should Jadoo read?' |
| 4.4 s2 | 'embedding' used as a bare noun, no analogy | text: contentBody="Remember lesson 3.6: an embedding is a list of numbers that places text on a map of meaning. Similar meanings land close together.\n\nChikoo's question becomes an embedding. Every chunk already has one." |
| 4.4 s3 | correct answer used unexplained 'representations'; silly distractors | plain-language answer, plausible distractors |
| 4.4 s4 | presented embeddings as the only way to retrieve | text: contentBody="The system compares the question's embedding with each chunk's embedding and picks the closest ones.\n\nThis is one common way. Some systems use keyword search instead, or both together." |
| 4.4 s5 | unexplained 'numerical representation' | plain words tied to the example |
| 4.4 s6 | string steps; no explanation | renderer shape + explanation |
| 4.4 s7 | answer was just 'question'; silly distractors | tests the idea + explanation |
| 4.4 s8 |  | text: contentBody='The system usually picks just the top few chunks, often 3 to 5, instead of sending every document to the model.' |
| 4.4 s9 | silly distractors | plausible distractors + explanation |
| 4.5 s1 | no story | text: contentBody='The School Helper now has 600 chunk embeddings, and the school adds more every term.\n\nWhere should they all live so they can be searched fast?' |
| 4.5 s2 | circular: 'vector' never defined in the unit | text: contentBody='Remember lesson 3.5: a vector is an ordered list of numbers, and an embedding is a vector.\n\nA vector database stores lots of vectors and quickly finds the ones closest to a query vector. Think of a library index sorted by meaning instead of by title.' |
| 4.5 s3 | correct option copied s2; silly distractors | plausible distractors |
| 4.5 s4 | answer in the previous sentence; silly 'passwords/keyboards' | tests what it searches for |
| 4.5 s6 | string steps; no explanation | renderer shape + explanation |
| 4.5 s7 | repeated definitions already matched in 4.3/4.4 | job-to-part application |
| 4.5 s9 | long correct answer; repeated 4.4 | applied question |
| 4.5 s10 | obviously false; no explanation | misconception + explanation (sets up 4.9) |
| 4.6 s1 | no story | text: contentBody='The vector database found this chunk: "Calculators are allowed in maths exams, but not in science exams."\n\nNow Jadoo has to answer Chikoo.' |
| 4.6 s2 | never shows what context looks like (the point of the lesson) | text: heading='What Jadoo Actually Receives' \| contentBody='The system builds one message like this:\n\nCONTEXT: "Calculators are allowed in maths exams, but not in science exams." (Handbook, page 42)\nQUESTION: "Can I bring a calculator to the maths exam?"\nUse only the context to answer.' |
| 4.6 s3 | silly distractors ('computer hardware') | plausible misconceptions |
| 4.6 s5 | another order quiz (same as s9, 4.2 s6, 4.4 s6) | question about the example message |
| 4.6 s6 | no actual answer shown | text: contentBody='Jadoo reads the context and answers:\n\n"Yes! Calculators are allowed in maths exams, but not in science exams. (Handbook, page 42)"' |
| 4.6 s7 | silly distractors; answer was the s6 text | counterfactual question |
| 4.6 s8 |  | text: contentBody='QUESTION → RETRIEVE → ADD AS CONTEXT → GENERATE' |
| 4.6 s9 | duplicate order quiz (c6) | replaced with an update scenario (sets up 4.8) |
| 4.6 s10 | tautology; no explanation | statement about the example message + explanation |
| 4.7 s1 | no story | text: contentBody='Minkuu doesn\'t trust the School Helper. "How do I know it isn\'t making things up, like the Everest mistake?"\n\nChikoo points to the note at the end of the answer: (Handbook, page 42).' |
| 4.7 s2 | 'unsupported generation' jargon, circular | text: contentBody="Grounding means the AI's answer is tied to a real source you can check, instead of just sounding right." |
| 4.7 s3 | joke option ('physically touch the ground') | plausible distractors |
| 4.7 s5 | three absurd options | two sourced answers, one outdated |
| 4.7 s6 | implied citation = proof | text: contentBody='A RAG app can show which document supplied the information. This is called a citation.\n\nBut a citation is not proof: the source can be old, or the AI can quote it wrongly. Open it and check.' |
| 4.7 s7 | definitional pairs; no explanation | example pairs + explanation |
| 4.7 s8 | hedged, always-True statement; no explanation | misconception + explanation |
| 4.7 s9 | only mentioned bad retrieval; model can still misread | text: contentBody='If the system retrieves irrelevant or wrong information, the model may use it too.\n\nAnd even with good chunks, the model can misread them or add things. Grounding makes answers easier to check, not automatically true.' |
| 4.7 s10 | silly distractors | plausible misconceptions |
| 4.8 s1 | two concepts on one card; no analogy | text: contentBody='Should the School Helper use RAG or fine-tuning?\n\nRAG is like an open-book exam: the model looks up the right pages while answering. Fine-tuning is like studying more before the exam: the model is trained further on examples, which changes its settings.' |
| 4.8 s2 | matcher came before s4/s5 explained each approach | moved after 4.8 s5 |
| 4.8 s2 | 2 pairs (50% guess) | 3 pairs incl. when-to-use + explanation |
| 4.8 s3 | silly distractors ('Screen recording', 'Image compression') | plausible distractors from the unit |
| 4.8 s4 | no example | text: contentBody='Today the School Helper reads the library chunk; tomorrow, the exam chunk.\n\nSame model, different context.' |
| 4.8 s5 | didn't say fine-tuning is poor for fresh facts | text: contentBody='Fine-tuning trains a model further on chosen examples, so its behaviour changes. It is good for style, like always answering in a short, friendly way.\n\nIt is a poor way to add fresh facts: every time a rule changed, the model would need training again.' |
| 4.8 s6 | silly distractors; stem repeated s5 | distractors from the unit |
| 4.8 s7 | not in renderer shape; no grey-area item; no explanation | renderer shape, style item, explanation |
| 4.8 s9 | obvious 'exactly the same process' | common myth + explanation |
| 4.8 s10 | sentence builder had two valid word orders but one stored answer (correct kids marked wrong); ungradable shape | replaced with an unambiguous fill-blank (same id) |
| 4.9 s1 | no story | text: contentBody='The School Helper tells Minkuu the library closes at 4:00. It actually closes at 4:30 now. What went wrong?\n\nA RAG system depends on its documents, chunks, retrieval and generation.' |
| 4.9 s2 | joke distractors ('wallpaper', 'keyboard') | plausible distractors |
| 4.9 s3 | no example | text: contentBody='The helper still had the 2019 handbook, which said 4:00.\n\nIf the documents are outdated, wrong or incomplete, retrieval cannot fix that.' |
| 4.9 s4 | silly distractors | plausible misconceptions |
| 4.9 s5 | no example | text: contentBody='Minkuu asks about library fines, and the helper retrieves the chunk about library hours instead. Close in meaning, but the wrong chunk.\n\nWith poor context, the model may give an unhelpful answer.' |
| 4.9 s6 | near-duplicate of 4.7 s10 with silly options | plausible misconceptions |
| 4.9 s7 (+new after) | missing failure modes: hallucination despite context, private data | new teaching screen |
| 4.9 s8 | 'exam timetable' marked useful for a policy question; joke items; not renderer shape | outdated near-miss item, renderer shape |
| 4.9 s9 | pipeline omitted the question and the vector database | text: contentBody='PREPARE: Documents → Chunks → Embeddings → Vector database\nANSWER: Question → Retrieve → Context → Generate\n\nA problem at any step can affect the final answer.' |
| 4.9 s10 | copied the pipeline from the previous screen (6th order quiz) | debugging question |
| 4.9 s11 | answer was the lesson title; no explanation | misconception from the new Problem 4 screen |
| 4.9 s12 |  | text: contentBody='RAG does not automatically make AI correct. The documents, retrieval, context and generation all matter, and so does keeping private files out.' |
| 4.10 s1 | no story | text: contentBody='Chikoo, Minkuu and Jadoo have every piece of the School Helper. Now connect them into one system, and fix it when it breaks.' |
| 4.10 s2 | 7-pair matcher, mostly re-tested definitions | 4 pairs on later ideas |
| 4.10 s3 | vague 'store the representations'; no user question before retrieval; string steps | canonical pipeline, renderer shape, explanation |
| 4.10 s4 | not a real challenge | text: heading='Challenge: Fix the Helper' \| contentBody='A student asks if sports shoes are allowed on Fridays. The School Helper says: "No, black shoes are required." But the handbook says sports shoes are fine on Fridays.\n\nHelp Chikoo debug it.' |
| 4.10 s5 | silly distractors ('converted into a password') | debugging question |
| 4.10 s6 | silly distractors ('random pages') | chunking fix question |
| 4.10 s7 | silly distractors ('new hardware') | grounded-answer question |
| 4.10 s8 | stored as options/correctAnswer (ungradable); no distractors | renderer shape + distractor chips |
| 4.10 s9 | definitional True repeated from 4.2; no explanation | new True fact from 4.4 + explanation |
| 4.10 s10 | omitted the question and the vector database | text: contentBody='PREPARE: DOCUMENTS → CHUNKS → EMBEDDINGS → VECTOR DATABASE\nANSWER: QUESTION → RETRIEVE → CONTEXT → GENERATE' |
| 4.10 s11 | no story resolution | text: contentBody='The School Helper is live! It looks up the handbook, answers with a page number, and when a rule changes, the school just updates the document.\n\nYou now understand the basic pipeline behind many AI knowledge systems.' |
| 4.10 s12 | empty body | text: contentBody='RAG Builder unlocked! World 2 complete: from how AI learns, to how it creates, reads and looks things up. Jadoo is proud of her team.' |
| 4.9 [scr_1790468628409_aw114] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'Even with the right chunk in its context, a model can still give a wrong answer.' = True |
| 4.7 [scr_1790468628206_5qyn2] | absolute wording | T/F -> "If an answer has a citation, you don't need to check it." = False |
| 4.4 [scr_1790468627901_2mnf3] | correct option was clearly the longest | options: 'They find chunks with similar meaning' -> 'They find similar-meaning chunks'; 'They match exact words only' -> 'They match the exact words only' |
| 4.5 [scr_1790468628001_lly0d] | correct option was clearly the longest | options: 'Storing the full chat history' -> 'Storing the full chat history forever' |
| 4.5 [scr_1790468628007_67rb2] | correct option was clearly the longest | options: 'Split the handbook into chunks' -> 'Split the handbook into small chunks'; 'Write a friendly reply' -> 'Write a friendly reply to Chikoo' |
| 4.9 [scr_1790468628400_dvpwv] | correct option was clearly the longest | options: 'How politely he asked' -> 'How politely Minkuu asked the question' |
| 4.10 [scr_1790468628505_65g5r] | correct option was clearly the longest | options: 'Sports shoes are fine on Fridays' -> 'Sports shoes are fine on Fridays, I believe' |

## AUDIO TODO

- None: World 2 has no narration rows and no other explanation audio. All World 2 audio still needs generating.

## NOT FIXED / NEEDS HUMAN

- No media: one RAG pipeline diagram reused across 4.2-4.10 is the most useful single asset.
- Story screens have no art yet (visual_lesson_screen mediaUrl is empty everywhere).
- Unit description: modules have no separate description column (module.description is the lesson-order metadata), so only the unit title was set.
