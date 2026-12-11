# World 2 Unit 3: changes

Refs are `unit.lesson sN` in the ORIGINAL screen order (backup); screen ids never change. "(+new)" rows are new screens with new ids `scr_w2fix_*`.
Every rewritten question also got an explanation, renderer-shaped data and plausible distractors; the app now shuffles options (src/lib/challengeShape.ts).

| Screen | What was wrong | What changed |
|---|---|---|
| module | unit had no name ("Unit 3") | title -> "How Language Models Read" |
| 3.1-3.9 | lesson descriptions empty | short descriptions added |
| 3.1 s1 | 'it needs to understand' cast Chikoo as the AI; no link to earlier units | text: heading='How Does Jadoo Read?' \| contentBody='Chikoo types a question to Jadoo, and she answers in perfect sentences. But how does an AI work with words at all?\n\nThis unit looks inside: at the language model that reads and writes for her.' \| dialogue='Jadoo, how do you understand what I type?' |
| 3.1 s2 | definition only; no familiar example; anthropomorphism never balanced | text: contentBody='A language model is an AI model trained on huge amounts of text. It learns patterns in language so it can work with text and write new text.\n\nYour phone\'s autocomplete is a tiny example: type "Happy" and it suggests "birthday". It doesn\'t understand like a person does; it uses patterns.' |
| 3.1 s3 | silly/hardware distractors, answer guessable; correct option longest | near-miss distractors, equal length |
| 3.1 s5 | circular stem; 'electricity/batteries' distractors | reworded + explanation |
| 3.1 s7 | missed 'answer questions'; no explanation | all taught tasks + explanation |
| 3.1 s8 | absolute-word giveaway ('can only') | scenario statement + explanation |
| 3.1 s10 | third repeat of the definition | application question |
| 3.2 s1 | title promised a split sentence; none shown | text: contentBody='Jadoo shows Chikoo how she splits his sentence before reading it:\n\n"Chikoo loves unbelievable mangoes!"\n→ Chik \| oo \| loves \| un \| believ \| able \| mango \| es \| !\n\nEach piece is a token. (Real splits vary from model to model.)' |
| 3.2 s2 | no example | text: contentBody='A token is a small piece of text that a language model processes. A token can be a whole word, part of a word, or punctuation.\n\nIn English, 3 words make roughly 4 tokens.' |
| 3.2 s3 | silly/hardware distractors, answer guessable; correct option longest | near-miss distractors |
| 3.2 s4 | never gives an example | text: contentBody='Some words are split into several tokens. "unbelievable" can become "un" + "believ" + "able".\n\nPunctuation like "!" is often its own token.' |
| 3.2 s5 | mixed three unrelated ideas; confusing wording | example tokens matched to token types |
| 3.2 s6 | image/video distractors ('pixels', 'frames'); no explanation | text-size distractors + explanation |
| 3.2 s7 | foreshadowed context window without naming it | text: contentBody='Language models process text as tokens. Each model has a limit on how much text it can handle at once, and that limit is measured in tokens.\n\nYou will meet this limit in lesson 3.4: the context window.' |
| 3.2 s8 | absolute-word giveaway ('must always be exactly') | example-based statement + explanation |
| 3.2 s9 | same question as s3 | reasoning question about a real split |
| 3.3 s1 | 'context' asked in s2 before it is defined | text: contentBody='The same word can mean different things depending on the words around it.\n\nThose surrounding words and information are called context.' |
| 3.3 s2 | silly/hardware distractors, answer guessable; correct option much longer | near-miss distractors |
| 3.3 s3 | two sentences in one dense paragraph | text: contentBody='1) "I put money in the bank."\n2) "We sat on the river bank."\n\nThe word "bank" means something different in each sentence. "money" and "river" are the clues.' |
| 3.3 s4 | 2-pair matcher (50% guess) | 3 pairs + explanation |
| 3.3 s5 | never says how AI uses context | text: contentBody='A language model looks at all the words in the text together and gives more weight to the ones that matter, like "money" or "river".\n\nIt doesn\'t understand like a person; it uses patterns it learned from lots of text.' |
| 3.3 s6 | repeated the s2 definition word for word | applied fill-blank |
| 3.3 s7 | silly/hardware distractors, answer guessable | plausible distractors + explanation |
| 3.3 s8 | example later reused ambiguously | text: contentBody='Consider: "Maya couldn\'t lift the box because it was too heavy."\n\nContext tells us that "it" means the box: Maya can\'t be lifted by herself, and "heavy" describes the box.' |
| 3.3 s9 | 'Maya... it was heavy' was ambiguous (could be the table) | unambiguous pronoun example |
| 3.3 s10 | trivial True; no explanation | False statement + explanation |
| 3.4 s1 | no hook | text: contentBody="Chikoo pastes a very long story into Jadoo's chat and asks about the first page. She gets the details wrong!\n\nA language model can process only a limited amount of text at one time." |
| 3.4 s2 | no sense of scale | text: contentBody='A context window is the amount of text a model can consider at one time. It includes the chat so far and the answer being written.\n\nIt is measured in tokens: some models can hold a few pages, bigger ones whole books.' |
| 3.4 s3 | silly/hardware distractors, answer guessable; correct option longest | plausible distractors |
| 3.4 s4 | silly options ('one keyboard'); restated definition | new fact from s2 + explanation |
| 3.4 s5 | never says what happens when the desk is full | text: contentBody='Imagine a desk with limited space. You can work with the papers on it, but when new papers pile on, the oldest ones slide off the edge.\n\nWith a full context window, the earliest text can drop out too.' |
| 3.4 s6 | silly options ('keyboard stops'); correct option much longer | plausible distractors |
| 3.4 s7 | no refresher on tokens | text: contentBody="Remember: a token is a small piece of text. Context windows are measured in tokens, so more tokens means more text can fit into the model's working space." |
| 3.4 s8 | 2-pair matcher; recall only | 3 pairs incl. consequence + explanation |
| 3.4 s9 | 'unlimited' giveaway; 4th test of one fact | consequence statement + explanation |
| 3.4 s11 | main-idea recall (4th time) | application question |
| 3.5 s1 | no bridge from context windows | text: contentBody="Jadoo can't see words the way Chikoo does. Inside, everything becomes numbers, because computers are great at comparing numbers.\n\nChikoo wonders: how can a word become numbers?" \| dialogue='How do you turn a word into numbers?' |
| 3.5 s2 | no example of what a vector represents | text: contentBody='A vector is an ordered list of numbers.\n\nExample: a colour can be written as [red, green, blue] amounts. Mango yellow is [255, 200, 0]. Lemon yellow is [255, 240, 0]. Vectors let computers describe things and compare them.' |
| 3.5 s3 | definition recall with silly distractors | recognise-a-vector question |
| 3.5 s4 | duplicate of s3 | applied fill-blank using the example |
| 3.5 s5 |  | text: contentBody='Numbers allow computers to do maths. This makes it possible to compare vectors and measure how similar they are.\n\nClose numbers = similar things.' |
| 3.5 s6 | silly/hardware distractors, answer guessable | plausible distractors + explanation |
| 3.5 s7 | jump from 'different list' to 'different meaning' never taught | text: contentBody='In [255, 200, 0], position 1 is red, 2 is green and 3 is blue.\n\nSwap them to [0, 200, 255] and you get sky blue! Changing the numbers, or their order, changes what the vector represents.' |
| 3.5 s8 | restated s7; no explanation | False statement tied to the example |
| 3.5 s9 | sentence builder stored as options/correctAnswer (ungradable); rote definition | compare-vectors question (same id) |
| 3.6 s1 | overstated ("represent the meaning") | text: contentBody='Vectors can describe colours. Can they describe meaning too?\n\nYes: AI can turn words and sentences into vectors that capture a lot about their meaning.' |
| 3.6 s2 | dense jargon, no example | text: contentBody='An embedding is a vector an AI makes to represent something, like a word or sentence, so that similar meanings get similar numbers.\n\nA tiny 2-number version:\ncat → [0.9, 0.8]\ndog → [0.8, 0.9]\ncar → [0.1, 0.2]\nCat and dog are close. Car is far. (Real embeddings have hundreds of numbers.)' |
| 3.6 s3 | silly/hardware distractors, answer guessable; correct option longest | near-miss distractors |
| 3.6 s4 | awkward grammar; silly distractors | reworded + explanation |
| 3.6 s5 | did not separate the two terms | text: contentBody='Every embedding is a vector. But not every vector is an embedding: [255, 200, 0] is just a colour.\n\nAn embedding is a vector made by an AI to capture meaning.' |
| 3.6 s6 | ambiguous: an embedding is also an ordered list of numbers | examples make each match unique |
| 3.6 s7 | 'mathematical space' jargon with no analogy | text: heading='A Map of Meaning' \| contentBody='Think of embeddings as places on a map of meaning. Words with similar meanings are neighbours: "puppy" lives near "dog", and "car" lives far away.' |
| 3.6 s8 | 'searching by meaning' tested before search is taught | map-of-meaning application |
| 3.6 s9 | plain restatement; no explanation | False statement + explanation |
| 3.6 s10 | sentence builder stored as options/correctAnswer (ungradable); rote definition | closeness question (same id) |
| 3.7 s1 |  | text: contentBody='Two pieces of text can use different words but still mean nearly the same thing.' |
| 3.7 s2 | two questions run together with no quotes | text: contentBody='Minkuu: "How do I make a cake?"\nChikoo: "What are the steps for baking a cake?"\n\nDifferent words, but they ask for the same idea.' |
| 3.7 s3 | silly/hardware distractors, answer guessable | near-miss distractor (shared keyword) |
| 3.7 s4 | title asks 'how' but closeness never explained | text: contentBody='AI turns each question into an embedding: a point on the map of meaning. Then it measures the distance between the points.\n\nClose points = similar meaning. Far points = different meaning.' |
| 3.7 s5 | matcher prompt described a sequence; 'Text = the original words' tautology | converted to a sequence |
| 3.7 s6 | 'semantic' never defined | text: contentBody='Semantic means "about meaning".\n\nA keyword search looks for the same words. A semantic search compares meaning, so related ideas can match even when the words differ.' |
| 3.7 s7 | all distractors began with 'only/ignores' | plausible distractors |
| 3.7 s8 | 4th question on the same idea | new cross-out linking meaning and context |
| 3.7 s9 | trivial True; no explanation | False statement with a counter-example |
| 3.7 s10 | other three pairs were unrelated nonsense | near-miss pairs |
| 3.8 s1 | no hook | text: contentBody='Chikoo\'s school library has 500 articles. He searches for "ways to stay fit".\n\nSemantic search finds information with a similar meaning to your query (what you search for), even when the exact words are different.' |
| 3.8 s2 | all distractors started with 'Only'; correct longest | varied distractors |
| 3.8 s4 | never says documents were embedded in advance | text: contentBody='The system turns the query into an embedding, so its meaning is now numbers.\n\nEarlier, every article in the library was also turned into an embedding and stored, ready for comparing.' |
| 3.8 s5 | asked step 3 before it was taught (s6); same order asked again in s9 | question about the step just taught |
| 3.8 s7 | silly/hardware distractors, answer guessable | plausible distractors + explanation |
| 3.8 s9 | correctOrder stored as text, not indexes; no explanation | index order + explanation |
| 3.8 s10 | silly distractors ('file color'); 4th repeat | tests step 4 + explanation |
| 3.8 s12 | 2-pair matcher repeating 3.7 | applied 3-pair matcher |
| 3.8 s13 | silly distractors ('larger font') | plausible distractors |
| 3.9 s1 | heading promised 'more is not better' but never showed it | text: contentBody='Chikoo asks Jadoo "When is my science exam?" and pastes in 30 pages: the timetable, last year\'s sports results and the canteen menu.\n\nThe date gets lost among everything else. If useful context is missing, buried or unrelated, the answer can suffer.' |
| 3.9 s2 | correct option much longer; absolutes | equal-length plausible distractors |
| 3.9 s4 | obvious items (pizza, receipt); not in renderer shape | school-related borderline items, renderer shape |
| 3.9 s6 | circular; silly distractors ('wallpaper') | plausible distractors |
| 3.9 s7 | retrieval introduced in one sentence, not tied to 3.8 | text: contentBody='Instead of pasting everything, a system can use semantic search (lesson 3.8) to find only the relevant pieces and give them to the AI as context.\n\nThis is called retrieval, and it is what Unit 4 is all about.' |
| 3.9 s8 | string steps; no explanation | renderer shape + explanation |
| 3.9 s9 | strawman with absolute word; no explanation | statement from the s1 example + explanation |
| 3.9 s10 | absurd distractors ('random recipe', 'football score') | school-related near misses |
| 3.9 s12 | no explanation | explanation: Tokens are the pieces of text, context gives meaning, embeddings turn meaning into numbers, and semantic search uses them to find related information. |
| 3.9 s13 | jargon summary, no story | text: contentBody="Chikoo now knows how Jadoo reads: text becomes tokens, context gives meaning, embeddings turn meaning into numbers, and semantic search finds what is related.\n\nThen he has an idea: what if Jadoo could look things up in the school's own documents before answering?" |
| 3.9 s14 | empty body | text: contentBody='Language Explorer unlocked! Next, Chikoo and Jadoo build a School Helper that looks things up before it answers.' |
| 3.6 [scr_1790468538409_thf8h] | T/F leaned False (19 vs 11) and False items used absolute words | T/F -> 'Words with similar meanings usually get embeddings that are close together.' = True |
| 3.3 [scr_1790468538110_133q7] | absolute wording | T/F -> 'In "river bank" and "bank account", the word "bank" has the same meaning.' = False |
| 3.5 [scr_1790468538308_xjni4] | absolute wording | T/F -> '[255, 200, 0] and [0, 200, 255] stand for the same colour.' = False |
| 3.7 [scr_1790468538509_hfap1] | absolute wording | T/F -> '"The dog bit the man" and "The man bit the dog" mean the same thing.' = False |
| 3.4 [scr_1790468538203_yvn6m] | correct option was clearly the longest | options: 'How much text it can consider at once' -> 'How much text it can use at once'; 'Where it stores answers forever' -> 'Where it stores every answer forever' |
| 3.4 [scr_1790468538211_fhc7h] | correct option was clearly the longest | options: 'Ask her to remember it forever' -> 'Ask her to remember the book forever' |
| 3.6 [scr_1790468538403_tz2jd] | correct option was clearly the longest | options: 'A vector that represents meaning' -> 'A vector that captures meaning'; "A list of a word's letters" -> 'A list of the letters in a word' |

## AUDIO TODO

- None: World 2 has no narration rows and no other explanation audio. All World 2 audio still needs generating.

## NOT FIXED / NEEDS HUMAN

- 3.4 s10 keeps its existing image; check it still fits.
- Media for the token split (3.2 s1), colour vectors (3.5 s2/s7) and the map of meaning (3.6 s7, 3.7 s4) would help a lot.
- Story screens have no art yet (visual_lesson_screen mediaUrl is empty everywhere).
- Unit description: modules have no separate description column (module.description is the lesson-order metadata), so only the unit title was set.
