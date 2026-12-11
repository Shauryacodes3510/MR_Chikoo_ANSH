import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w2lib import *

U = Unit(4)
S = lambda r: REF[r]
WD = 'joke distractors (keyboard, mouse, recipe...), answer guessable'
U.d['module']['title'] = 'RAG: AI That Looks Things Up'
U.note('module', 'unit had no name ("Unit 4")', 'title -> "RAG: AI That Looks Things Up"')
DESCS = ['Find out why AI sometimes needs information from outside.',
         'Learn what RAG is: find information first, then answer.',
         'See how RAG splits documents into chunks.',
         'Learn how RAG finds the chunks that match a question.',
         'Discover where RAG keeps embeddings so it can search them fast.',
         'See how found information becomes context for the answer.',
         'Learn how sources make AI answers easier to check.',
         'Compare looking things up with training the model further.',
         'Spot what can go wrong in a RAG system.',
         'Put the whole RAG system together and fix a broken one.']
for l, d in zip(U.d['lessons'], DESCS):
    if not (l.get('description') or '').strip():
        l['description'] = d
U.note('4.1-4.10', 'lesson descriptions empty', 'short descriptions added')

# ---------------- 4.1 ----------------
U.insert_before('4.1 s1', story('The School Helper Idea',
    'Chikoo asks Jadoo: "When does our school library close?" She answers "5 pm" with total confidence.\n\nIt actually closes at 4:30, and that rule changed this term.',
    'Jadoo, you made that up! How can we stop that?'),
    'Unit 4 had no story, mascot or link to Units 1-3', 'new opening story screen (School Helper thread)')
U.edit_content('4.1 s1', 'three ideas in one sentence; hallucination and knowledge cutoff never named',
    contentBody="A language model only knows patterns from its training data. So it can miss:\n• New information that appeared after training (its knowledge cutoff).\n• Private information, like your school's own rules.\n\nWhen it doesn't know, it may still guess confidently: a hallucination, like the Everest mistake in lesson 2.8.")
U.replace('4.1 s2', mcq('Why did Jadoo get the library time wrong?',
    "It wasn't in her training data", ['She forgets everything after each chat', 'She can only work with images', 'She was trained too recently'],
    "The school's new rule was never in Jadoo's training data, so she guessed. That guess was a hallucination.", S('4.1 s2')),
    WD + '; correct option much longer', 'story-based MCQ, equal lengths')
U.edit_content('4.1 s3', 'answer given on the same card, so s4 was a free point',
    contentBody='Suppose you ask an AI, "When does our school library close?"\n\nThe model was never trained on your school\'s rules. Where could the right answer come from?')
U.replace('4.1 s4', mcq('What would help the AI answer the library question correctly?',
    "This term's library rules", ["Last year's library rules", "The school's sports schedule", 'An article about libraries'],
    "Only this term's rules have the current closing time. Last year's rules would give the old, wrong time.", S('4.1 s4')),
    "joke distractors ('random recipe', 'movie names')", 'plausible near-miss sources')
U.edit_content('4.1 s5', "'context' used without definition",
    contentBody='One idea: first find the relevant information, then hand it to the model together with the question.\n\nThat extra text handed to the model is called context.')
U.replace('4.1 s6', fib('A system can first find relevant information and give it to the AI as [BLANK].', 'context',
    ['training data', 'weights', 'labels'],
    'Information handed over with the question is context. It is used for this answer only; it is not training data.', S('4.1 s6')),
    "silly distractors ('hardware', 'pixels', 'passwords'); no explanation", 'plausible distractors + explanation')
U.replace('4.1 s7', tf("An AI trained last year can tell you this term's library hours without looking anything up.", False,
    'The new hours were never in its training data. Without looking them up, it can only guess.'),
    "'every/always' giveaway; no explanation", 'concrete case + explanation')
U.edit_content('4.1 s8', 'jargon dropped at the end with no plain-words version',
    heading='Search First, Then Answer',
    contentBody='Modern AI systems can look things up first and then write the answer. This idea is called Retrieval-Augmented Generation, or RAG.\n\nChikoo has a plan: build a School Helper for his school that uses RAG.')

# ---------------- 4.2 ----------------
U.edit_content('4.2 s1', 'name never unpacked',
    contentBody="RAG stands for Retrieval-Augmented Generation:\nRetrieval = finding useful information\nAugmented = added to\nGeneration = writing the answer\n\nSo the AI's answer is helped by information it finds first.")
U.set_expl('4.2 s2', 'Retrieval-Augmented Generation: the answer (generation) is boosted (augmented) by information that was found (retrieval).')
U.replace('4.2 s3', fib('In RAG, retrieval happens [BLANK] generation.', 'before',
    ['after', 'instead of', 'without'],
    'The system must find the information first; only then can the model use it to write the answer.', S('4.2 s3')),
    'same item as 4.1 s6; silly distractors', 'tests the order idea + explanation')
U.replace('4.2 s5', match('Match each part of RAG with its job.', [
    ('Retrieval', 'Find useful information'),
    ('Context', 'Found text handed to the model'),
    ('Generation', 'Write the answer')],
    'Retrieval finds the text, it is handed over as context, and generation writes the answer using it.'),
    '2-pair matcher (50% guess)', '3 pairs incl. context + explanation')
U.replace('4.2 s6', seq('Put the basic RAG process in order.',
    ['User asks a question', 'System retrieves relevant information', 'Information is given to the model', 'Model generates an answer'],
    'Retrieval needs a question to search for, and the model can only use the information after it has been found and handed over.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.edit_content('4.2 s7', "'weights' untaught in this unit",
    contentBody="RAG does not change what the model learned in training.\n\nThe model reads the found text, uses it for this one answer, and then it's gone.")
U.replace('4.2 s8', tf('After a RAG answer, the model has permanently learned the document.', False,
    'RAG only hands the document over as context for one answer. The model itself does not change.'),
    "absurd statement answered by the previous screen", 'common misconception + explanation')
U.replace('4.2 s9', mcq('What does the model do with the retrieved text?',
    'Uses it to write the answer', ['Memorises it forever', 'Shows it without answering', 'Ignores it and guesses'],
    'The retrieved text is context: the model reads it and uses it to write this answer.', S('4.2 s9')),
    "opinion stem ('simplest way to remember'); copy of s4", 'understanding question')
U.edit_content('4.2 s10', 'repeated s1 word for word',
    contentBody='RAG: find the library rule first, then answer using it.\n\nRetrieval finds, context carries, generation answers.')

# ---------------- 4.3 ----------------
U.edit_content('4.3 s1', 'no story',
    contentBody="The School Helper will answer from the school's own documents: the 300-page handbook, the library rules, the exam policy and the FAQ.\n\nA RAG system can work with documents like these, or notes, manuals and help pages.")
U.replace('4.3 s2', mcq('Which could be a source for the School Helper?',
    'The school handbook', ['A random website about schools', "Chikoo's guess about the rules", 'A photo of the school gate'],
    "The handbook is the school's own, official text. A random website or a guess would not have this school's rules.", S('4.3 s2')),
    WD, 'plausible distractors + explanation')
U.edit_content('4.3 s3', "vague 'inefficient'; real reason (context window) absent",
    contentBody="The handbook has 300 pages. Remember the desk from lesson 3.4: Jadoo's context window can't hold it all at once.\n\nAnd most pages have nothing to do with the question, so the system needs a way to find the useful parts.")
U.replace('4.3 s4', mcq('Why does the School Helper need retrieval?',
    'To find the pages that matter', ['To memorise the handbook forever', 'To retrain Jadoo on the handbook', 'To make the handbook shorter'],
    'The whole handbook will not fit, so retrieval picks out the few parts that answer the question.', S('4.3 s4')),
    'correct option long; silly distractors', 'plausible misconceptions')
U.edit_content('4.3 s5', 'chunking taught twice (s5, s7)',
    contentBody='A document can be split into smaller pieces called chunks, such as a section or a few paragraphs.\n\nThe 300-page handbook might become 600 chunks: one about library hours, one about uniforms, one about exams...')
U.replace('4.3 s6', fib('A large document can be divided into smaller pieces called [BLANK].', 'chunks',
    ['tokens', 'vectors', 'prompts'],
    'Chunks are sections of a document, each made of many tokens. Tokens are much smaller pieces of text.', S('4.3 s6')),
    "'tokens' confusing without explanation; silly 'screens/pixels'", 'distractors + explanation separating chunks and tokens')
U.edit_content('4.3 s7', 'repeated s5',
    heading='Good Chunks',
    contentBody='A good chunk holds one complete idea, like the whole library-hours rule.\n\nIf a chunk cuts a rule in half, the helper may only find part of the answer.')
U.replace('4.3 s8', match('Match each term with an example from the School Helper.', [
    ('Document', 'The whole 300-page handbook'),
    ('Chunk', 'The section on library hours'),
    ('Retrieval', 'Finding chunks that match a question')],
    'The handbook is the document, its sections are chunks, and retrieval finds the right chunks for each question.'),
    'definitional pairs; no explanation', 'example-based pairs + explanation')
U.replace('4.3 s9', mcq('Which chunk is most useful for "When does the library close?"',
    'Library: open 8 am to 4:30 pm on weekdays', ['Library: please return books on time', 'Uniform: black shoes on Mondays', 'Exams: bring two pens'],
    'Only this chunk contains the closing time. The other library chunk is about the right topic but does not answer the question.', S('4.3 s9')),
    "'preparation steps' included the question-time step 'Retrieve'; hidden word 'represent'", 'application: pick the useful chunk')
U.replace('4.3 s10', tf('If a chunk cuts the library rule in half, the helper might miss part of the answer.', True,
    'Retrieval returns whole chunks. If the rule is split, the chunk it finds may hold only half of it.'),
    '3rd quiz on the chunk definition; no explanation', 'good-chunk statement + explanation')

# ---------------- 4.4 ----------------
U.edit_content('4.4 s1', 'no story',
    contentBody='Chikoo types into the School Helper: "Can I bring a calculator to the maths exam?"\n\nThe handbook has 600 chunks. Which ones should Jadoo read?')
U.edit_content('4.4 s2', "'embedding' used as a bare noun, no analogy",
    contentBody='Remember lesson 3.6: an embedding is a list of numbers that places text on a map of meaning. Similar meanings land close together.\n\nChikoo\'s question becomes an embedding. Every chunk already has one.')
U.replace('4.4 s3', mcq('Why can embeddings help RAG retrieve information?',
    'They find chunks with similar meaning', ['They write the final answer', 'They prove each chunk is true', 'They match exact words only'],
    'Close embeddings mean similar meaning, so the system can find chunks about calculators in exams even if the words differ.', S('4.4 s3')),
    "correct answer used unexplained 'representations'; silly distractors", 'plain-language answer, plausible distractors')
U.edit_content('4.4 s4', 'presented embeddings as the only way to retrieve',
    contentBody="The system compares the question's embedding with each chunk's embedding and picks the closest ones.\n\nThis is one common way. Some systems use keyword search instead, or both together.")
U.replace('4.4 s5', match('Match each part of the retrieval process.', [
    ('Query', "Chikoo's calculator question"),
    ('Embedding', 'Its spot on the map of meaning'),
    ('Chunk', 'A section of the handbook'),
    ('Similarity', 'How close two spots are')],
    'The query and each chunk get spots on the map of meaning; similarity is how close those spots are.'),
    "unexplained 'numerical representation'", 'plain words tied to the example')
U.replace('4.4 s6', seq('Put the retrieval process in order.',
    ['User asks a question', 'Question becomes an embedding', 'It is compared with chunk embeddings', 'The closest chunks are picked'],
    'The question must become an embedding before it can be compared, and the closest chunks are picked only after comparing.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.replace('4.4 s7', fib('Retrieval looks for chunks with a similar [BLANK] to the question.', 'meaning',
    ['length', 'title', 'spelling'],
    'Embeddings capture meaning, so retrieval finds chunks that mean something close to the question.', S('4.4 s7')),
    "answer was just 'question'; silly distractors", 'tests the idea + explanation')
U.edit_content('4.4 s8', '',
    contentBody='The system usually picks just the top few chunks, often 3 to 5, instead of sending every document to the model.')
U.replace('4.4 s9', mcq('Why might the School Helper retrieve only a few chunks?',
    'To give focused context', ['So the other chunks get deleted', 'So Jadoo can be retrained', 'Because only one chunk is true'],
    'A few relevant chunks fit in the context window and keep the model focused on what answers the question.', S('4.4 s9')),
    'silly distractors', 'plausible distractors + explanation')

# ---------------- 4.5 ----------------
U.edit_content('4.5 s1', 'no story',
    contentBody='The School Helper now has 600 chunk embeddings, and the school adds more every term.\n\nWhere should they all live so they can be searched fast?')
U.edit_content('4.5 s2', "circular: 'vector' never defined in the unit",
    contentBody='Remember lesson 3.5: a vector is an ordered list of numbers, and an embedding is a vector.\n\nA vector database stores lots of vectors and quickly finds the ones closest to a query vector. Think of a library index sorted by meaning instead of by title.')
U.replace('4.5 s3', mcq('What is a vector database used for?',
    'Storing vectors, finding close ones', ['Storing the full chat history', 'Writing the final answer', 'Checking if each chunk is true'],
    'It keeps embeddings ready and finds the ones closest to the question. It does not write answers or check facts.', S('4.5 s3')),
    'correct option copied s2; silly distractors', 'plausible distractors')
U.replace('4.5 s4', fib('A vector database finds the stored vectors that are [BLANK] to the query vector.', 'closest',
    ['newest', 'longest', 'largest'],
    'Closest vectors mean the most similar meaning, which is what retrieval needs.', S('4.5 s4')),
    "answer in the previous sentence; silly 'passwords/keyboards'", 'tests what it searches for')
U.replace('4.5 s6', seq('Put the storage process in order.',
    ['Start with documents', 'Split them into chunks', 'Create an embedding for each chunk', 'Store them in a vector database'],
    'This all happens before anyone asks a question, so the chunks are ready to search.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.replace('4.5 s7', match('Match each School Helper job with the part that does it.', [
    ('Keep 600 embeddings ready to search', 'Vector database'),
    ('Split the handbook into sections', 'Chunking'),
    ('Write the reply to Chikoo', 'Language model')],
    'Chunking prepares the pieces, the vector database stores and searches them, and the language model writes the answer.'),
    'repeated definitions already matched in 4.3/4.4', 'job-to-part application')
U.replace('4.5 s9', mcq('Which of these is a vector-database search?',
    'Find chunks close to "calculator rules"', ['Write a friendly reply', 'Split the handbook into chunks', 'Translate the answer into Hindi'],
    'Searching for the nearest embeddings is the vector database\'s job. Writing, splitting and translating are done by other parts.', S('4.5 s9')),
    'long correct answer; repeated 4.4', 'applied question')
U.replace('4.5 s10', tf('A vector database checks whether each chunk is true.', False,
    'It only finds chunks with similar meaning. If a stored chunk is wrong or out of date, it will still be found.'),
    'obviously false; no explanation', 'misconception + explanation (sets up 4.9)')

# ---------------- 4.6 ----------------
U.edit_content('4.6 s1', 'no story',
    contentBody='The vector database found this chunk: "Calculators are allowed in maths exams, but not in science exams."\n\nNow Jadoo has to answer Chikoo.')
U.edit_content('4.6 s2', 'never shows what context looks like (the point of the lesson)',
    heading='What Jadoo Actually Receives',
    contentBody='The system builds one message like this:\n\nCONTEXT: "Calculators are allowed in maths exams, but not in science exams." (Handbook, page 42)\nQUESTION: "Can I bring a calculator to the maths exam?"\nUse only the context to answer.')
U.replace('4.6 s3', mcq('What happens to the retrieved chunks in a RAG system?',
    'They go to the model as context', ['They become new model weights', 'They are deleted after the search', 'They replace the question'],
    'Chunks are added to the message as context, next to the question. The model\'s weights do not change.', S('4.6 s3')),
    "silly distractors ('computer hardware')", 'plausible misconceptions')
U.replace('4.6 s5', mcq('In the message Jadoo receives, which part is the context?',
    'The handbook text about calculators', ["Chikoo's question", "Jadoo's final answer", 'The line "Use only the context"'],
    'The context is the retrieved handbook text. The question and the instruction are separate parts of the same message.', S('4.6 s5')),
    'another order quiz (same as s9, 4.2 s6, 4.4 s6)', 'question about the example message')
U.edit_content('4.6 s6', 'no actual answer shown',
    contentBody='Jadoo reads the context and answers:\n\n"Yes! Calculators are allowed in maths exams, but not in science exams. (Handbook, page 42)"')
U.replace('4.6 s7', mcq('What would Jadoo probably do without the calculator chunk?',
    'Guess, and maybe get it wrong', ['Look it up in the handbook herself', 'Refuse to answer anything', 'Know the school rule anyway'],
    'Without context she only has her training, which never included this school\'s rules, so she might hallucinate like the library answer.', S('4.6 s7')),
    'silly distractors; answer was the s6 text', 'counterfactual question')
U.edit_content('4.6 s8', '', contentBody='QUESTION → RETRIEVE → ADD AS CONTEXT → GENERATE')
U.replace('4.6 s9', mcq('Next term the calculator rule changes. What does the School Helper need?',
    'An updated handbook chunk', ['A brand-new language model', 'Chikoo to ask more politely', 'Nothing: Jadoo will just know'],
    'RAG reads the documents at question time, so updating the document is enough. The model itself never changes.', S('4.6 s9')),
    'duplicate order quiz (c6)', 'replaced with an update scenario (sets up 4.8)')
U.replace('4.6 s10', tf('The message the model receives contains both the question and the retrieved chunks.', True,
    'That is what "add as context" means: the chunks travel to the model together with the question.'),
    'tautology; no explanation', 'statement about the example message + explanation')

# ---------------- 4.7 ----------------
U.edit_content('4.7 s1', 'no story',
    contentBody='Minkuu doesn\'t trust the School Helper. "How do I know it isn\'t making things up, like the Everest mistake?"\n\nChikoo points to the note at the end of the answer: (Handbook, page 42).')
U.edit_content('4.7 s2', "'unsupported generation' jargon, circular",
    contentBody="Grounding means the AI's answer is tied to a real source you can check, instead of just sounding right.")
U.replace('4.7 s3', mcq('What does grounding mean in an AI system?',
    'Tying an answer to a source', ['Making the AI answer faster', 'Making answers extra long', 'Training the AI on more data'],
    'A grounded answer comes from, and points to, real source text that you can check.', S('4.7 s3')),
    "joke option ('physically touch the ground')", 'plausible distractors')
U.replace('4.7 s5', mcq('Which answer is best supported?',
    'Closes at 4:30 (Handbook 2026)', ['Closes at 4:00 (Handbook 2019)', 'Closes at 5:00, I think', 'Closes at 4:30 (no source)'],
    'It gives a source you can check, and the source is current. An old handbook is a source too, but it is out of date.', S('4.7 s5')),
    'three absurd options', 'two sourced answers, one outdated')
U.edit_content('4.7 s6', 'implied citation = proof',
    contentBody='A RAG app can show which document supplied the information. This is called a citation.\n\nBut a citation is not proof: the source can be old, or the AI can quote it wrongly. Open it and check.')
U.replace('4.7 s7', match('Match each idea with an example.', [
    ('Source', 'The school handbook'),
    ('Retrieved chunk', 'The library-hours section'),
    ('Citation', '(Handbook, page 12)')],
    'The source is the whole document, the chunk is the part that was found, and the citation tells you where to look.'),
    'definitional pairs; no explanation', 'example pairs + explanation')
U.replace('4.7 s8', tf('An answer with a citation is always correct.', False,
    'The cited source might be out of date, or the AI might misread it. A citation helps you check; it does not replace checking.'),
    "hedged, always-True statement; no explanation", 'misconception + explanation')
U.edit_content('4.7 s9', 'only mentioned bad retrieval; model can still misread',
    contentBody='If the system retrieves irrelevant or wrong information, the model may use it too.\n\nAnd even with good chunks, the model can misread them or add things. Grounding makes answers easier to check, not automatically true.')
U.replace('4.7 s10', mcq('What can happen if a RAG system retrieves irrelevant information?',
    'The answer may be wrong or unhelpful', ['The model will spot and ignore it', 'The answer gets more detailed', 'The chunk gets corrected'],
    'The model works with whatever context it receives. Poor context usually means a poor answer.', S('4.7 s10')),
    'silly distractors', 'plausible misconceptions')

# ---------------- 4.8 ----------------
U.edit_content('4.8 s1', 'two concepts on one card; no analogy',
    contentBody='Should the School Helper use RAG or fine-tuning?\n\nRAG is like an open-book exam: the model looks up the right pages while answering. Fine-tuning is like studying more before the exam: the model is trained further on examples, which changes its settings.')
U.move_after('4.8 s2', '4.8 s5', 'matcher came before s4/s5 explained each approach')
U.replace('4.8 s2', match('Match each idea with what it does.', [
    ('RAG', 'Looks up pages while answering'),
    ('Fine-tuning', 'Trains the model further on examples'),
    ('A rule changes', 'With RAG, just update the document')],
    'RAG changes what the model reads; fine-tuning changes the model. That is why RAG is easier when facts change.'),
    '2 pairs (50% guess)', '3 pairs incl. when-to-use + explanation')
U.replace('4.8 s3', mcq('Which approach looks up current information from documents while answering?',
    'RAG', ['Fine-tuning', 'Chunking', 'Embedding'],
    'RAG retrieves information at question time. Fine-tuning happens before, and chunking and embedding are steps inside RAG.', S('4.8 s3')),
    "silly distractors ('Screen recording', 'Image compression')", 'plausible distractors from the unit')
U.edit_content('4.8 s4', 'no example',
    contentBody='Today the School Helper reads the library chunk; tomorrow, the exam chunk.\n\nSame model, different context.')
U.edit_content('4.8 s5', "didn't say fine-tuning is poor for fresh facts",
    contentBody='Fine-tuning trains a model further on chosen examples, so its behaviour changes. It is good for style, like always answering in a short, friendly way.\n\nIt is a poor way to add fresh facts: every time a rule changed, the model would need training again.')
U.replace('4.8 s6', mcq('Which statement describes fine-tuning?',
    'Training a model more on examples', ['Looking up documents while answering', 'Splitting documents into chunks', 'Storing vectors in a database'],
    'Fine-tuning is extra training. The other options are parts of RAG.', S('4.8 s6')),
    'silly distractors; stem repeated s5', 'distractors from the unit')
U.replace('4.8 s7', bucket('Sort each idea for the School Helper into RAG or Fine-tuning.', ['RAG', 'Fine-tuning'], [
    ('Look up the policy during a question', 'RAG'),
    ("Answer from this term's new timetable", 'RAG'),
    ('Add found chunks to the context', 'RAG'),
    ('Train the model on extra examples', 'Fine-tuning'),
    ('Always reply in a cheerful style', 'Fine-tuning')],
    'Anything about finding current facts is RAG. Changing how the model behaves, like its style, is fine-tuning.', S('4.8 s7')),
    'not in renderer shape; no grey-area item; no explanation', 'renderer shape, style item, explanation')
U.replace('4.8 s9', tf("To teach an AI today's news, you should fine-tune it again every day.", False,
    'Fresh facts are what RAG is for: just give the model today\'s articles as context.'),
    "obvious 'exactly the same process'", 'common myth + explanation')
U.replace('4.8 s10', fib('For facts that change every term, the school should use [BLANK].', 'RAG',
    ['fine-tuning', 'chunking only', 'a bigger model'],
    'With RAG, the school just updates the document. Fine-tuning would mean retraining every time a rule changed.', S('4.8 s10')),
    'sentence builder had two valid word orders but one stored answer (correct kids marked wrong); ungradable shape',
    'replaced with an unambiguous fill-blank (same id)')

# ---------------- 4.9 ----------------
U.edit_content('4.9 s1', 'no story',
    contentBody='The School Helper tells Minkuu the library closes at 4:00. It actually closes at 4:30 now. What went wrong?\n\nA RAG system depends on its documents, chunks, retrieval and generation.')
U.replace('4.9 s2', mcq('Which part can affect the quality of a RAG answer?',
    'The information it retrieves', ['How fast Minkuu typed', 'The time of day he asked', 'How politely he asked'],
    'The answer is built from the retrieved information. If that is wrong or off-topic, the answer will be too.', S('4.9 s2')),
    "joke distractors ('wallpaper', 'keyboard')", 'plausible distractors')
U.edit_content('4.9 s3', 'no example',
    contentBody='The helper still had the 2019 handbook, which said 4:00.\n\nIf the documents are outdated, wrong or incomplete, retrieval cannot fix that.')
U.replace('4.9 s4', mcq("If the school's document is outdated, what can happen?",
    'It may retrieve the old rule', ['RAG checks the web and fixes it', 'The model knows the new rule anyway', 'Retrieval skips old documents itself'],
    'RAG can only find what is stored. An old document gives an old answer, said just as confidently.', S('4.9 s4')),
    'silly distractors', 'plausible misconceptions')
U.edit_content('4.9 s5', 'no example',
    contentBody='Minkuu asks about library fines, and the helper retrieves the chunk about library hours instead. Close in meaning, but the wrong chunk.\n\nWith poor context, the model may give an unhelpful answer.')
U.replace('4.9 s6', mcq('What happens if the system retrieves the wrong chunk?',
    'The answer may be off-topic or wrong', ['The model will notice and fix it', 'The wrong chunk is ignored by itself', 'The database repairs the chunk'],
    'The model trusts the context it is given, so a wrong chunk leads to a wrong or unhelpful answer.', S('4.9 s6')),
    'near-duplicate of 4.7 s10 with silly options', 'plausible misconceptions')
U.insert_after('4.9 s7', content('Problem 4: Slips and Secrets',
    "Even with the right chunk, the model can misread it or add made-up details.\n\nPrivate documents need care too: if the helper could read staff-only files, it might repeat them to students. Only give it documents its users are allowed to see."),
    'missing failure modes: hallucination despite context, private data', 'new teaching screen')
U.replace('4.9 s8', bucket('For a question about this year\'s exam policy, sort the retrieved chunks.', ['Useful', 'Not useful'], [
    ("This year's exam policy", 'Useful'),
    ('The rule on calculators in exams', 'Useful'),
    ("Last year's exam policy", 'Not useful'),
    ('The canteen menu', 'Not useful')],
    "Only current, on-topic chunks help. Last year's policy is on topic but outdated, and too many extra chunks bury the useful ones.", S('4.9 s8')),
    "'exam timetable' marked useful for a policy question; joke items; not renderer shape", 'outdated near-miss item, renderer shape')
U.edit_content('4.9 s9', 'pipeline omitted the question and the vector database',
    contentBody='PREPARE: Documents → Chunks → Embeddings → Vector database\nANSWER: Question → Retrieve → Context → Generate\n\nA problem at any step can affect the final answer.')
U.replace('4.9 s10', mcq('The helper says 4:00, but the current handbook says 4:30. What should the school check first?',
    'Which handbook is stored', ["Minkuu's spelling", 'How big the model is', 'How fast the answer came'],
    'The wrong time matches the old 2019 handbook, so the stored document is the likely problem.', S('4.9 s10')),
    'copied the pipeline from the previous screen (6th order quiz)', 'debugging question')
U.replace('4.9 s11', tf('If the retrieved chunk is correct, the answer is guaranteed to be correct.', False,
    'The model can still misread the chunk or add made-up details, so important answers still need checking.'),
    'answer was the lesson title; no explanation', 'misconception from the new Problem 4 screen')
U.edit_content('4.9 s12', '',
    contentBody='RAG does not automatically make AI correct. The documents, retrieval, context and generation all matter, and so does keeping private files out.')

# ---------------- 4.10 ----------------
U.edit_content('4.10 s1', 'no story',
    contentBody='Chikoo, Minkuu and Jadoo have every piece of the School Helper. Now connect them into one system, and fix it when it breaks.')
U.replace('4.10 s2', match('Match each part with its job.', [
    ('Vector database', 'Finds the closest chunk embeddings'),
    ('Context', 'Chunks sent with the question'),
    ('Citation', 'Shows which page the answer used'),
    ('Fine-tuning', 'Best for style, not fresh facts')],
    'These are the four parts that make RAG answers useful and checkable, plus the one tool that is not for facts.'),
    '7-pair matcher, mostly re-tested definitions', '4 pairs on later ideas')
U.replace('4.10 s3', seq('Build the complete School Helper pipeline.',
    ['Collect documents', 'Split them into chunks', 'Create embeddings', 'Store them in a vector database', 'User asks a question', 'Retrieve the closest chunks', 'Generate an answer from the context'],
    'First the documents are prepared and stored. Then, for each question, the closest chunks are retrieved and used as context.'),
    "vague 'store the representations'; no user question before retrieval; string steps", 'canonical pipeline, renderer shape, explanation')
U.edit_content('4.10 s4', 'not a real challenge',
    heading='Challenge: Fix the Helper',
    contentBody='A student asks if sports shoes are allowed on Fridays. The School Helper says: "No, black shoes are required." But the handbook says sports shoes are fine on Fridays.\n\nHelp Chikoo debug it.')
U.replace('4.10 s5', mcq('The retrieved chunk was about Monday uniform, not Friday. Which step went wrong?',
    'Retrieval picked the wrong chunk', ['The question was too short', 'The vector database deleted it', 'The model needs fine-tuning'],
    'The right rule exists, but the search found a different chunk. That is a retrieval problem.', S('4.10 s5')),
    "silly distractors ('converted into a password')", 'debugging question')
U.replace('4.10 s6', mcq('The Friday rule was cut in half between two chunks. What should Chikoo fix?',
    'Keep each rule whole in one chunk', ['Fine-tune the model on uniforms', 'Ask students to retype', 'Remove the citations'],
    'A good chunk holds one complete idea. Re-chunking so the Friday rule stays together lets retrieval find all of it.', S('4.10 s6')),
    "silly distractors ('random pages')", 'chunking fix question')
U.replace('4.10 s7', mcq('After the fix, which answer should the helper give?',
    'Sports shoes are fine on Fridays (Handbook, p. 18)', ['Sports shoes are fine on Fridays', 'Black shoes every day (Handbook 2019)', 'I think any shoes are fine'],
    'It is correct, grounded in the current handbook, and gives a citation so anyone can check it.', S('4.10 s7')),
    "silly distractors ('new hardware')", 'grounded-answer question')
U.replace('4.10 s8', builder('Build the core RAG idea.',
    'RAG retrieves relevant information and uses it as context', ['retrains', 'forever', 'deletes'],
    'This is the whole unit in one line: find the right information first, then hand it to the model as context.'),
    'stored as options/correctAnswer (ungradable); no distractors', 'renderer shape + distractor chips')
U.replace('4.10 s9', tf('RAG can work without embeddings, for example by using keyword search.', True,
    'Lesson 4.4 showed that embeddings are one common way to retrieve; keyword search, or a mix of both, also works.'),
    'definitional True repeated from 4.2; no explanation', 'new True fact from 4.4 + explanation')
U.edit_content('4.10 s10', 'omitted the question and the vector database',
    contentBody='PREPARE: DOCUMENTS → CHUNKS → EMBEDDINGS → VECTOR DATABASE\nANSWER: QUESTION → RETRIEVE → CONTEXT → GENERATE')
U.edit_content('4.10 s11', 'no story resolution',
    contentBody='The School Helper is live! It looks up the handbook, answers with a page number, and when a rule changes, the school just updates the document.\n\nYou now understand the basic pipeline behind many AI knowledge systems.')
U.edit_content('4.10 s12', 'empty body',
    contentBody="RAG Builder unlocked! World 2 complete: from how AI learns, to how it creates, reads and looks things up. Jadoo is proud of her team.")

U.save()
print(len(U.log), 'changes')
import pickle; pickle.dump((U.log, U.audio_todo), open('log_unit4.pkl', 'wb'))
