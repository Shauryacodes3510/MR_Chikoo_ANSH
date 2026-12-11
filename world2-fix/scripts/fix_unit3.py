import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w2lib import *

U = Unit(3)
S = lambda r: REF[r]
WD = 'silly/hardware distractors, answer guessable'
U.d['module']['title'] = 'How Language Models Read'
U.note('module', 'unit had no name ("Unit 3")', 'title -> "How Language Models Read"')
DESCS = ['Find out what a language model is and what it can do.',
         'See how a language model splits text into tokens.',
         'Learn how surrounding words help AI work out meaning.',
         'Discover why a model can only consider so much text at once.',
         'Learn how lists of numbers can describe things.',
         'See how AI turns meaning into numbers.',
         'Learn how AI measures whether two texts mean similar things.',
         'Follow the steps of a search that looks for meaning, not just words.',
         'Learn why the right information helps AI give better answers.']
for l, d in zip(U.d['lessons'], DESCS):
    if not (l.get('description') or '').strip():
        l['description'] = d
U.note('3.1-3.9', 'lesson descriptions empty', 'short descriptions added')

# ---------------- 3.1 ----------------
U.edit_content('3.1 s1', "'it needs to understand' cast Chikoo as the AI; no link to earlier units",
    heading='How Does Jadoo Read?',
    contentBody='Chikoo types a question to Jadoo, and she answers in perfect sentences. But how does an AI work with words at all?\n\nThis unit looks inside: at the language model that reads and writes for her.',
    dialogue='Jadoo, how do you understand what I type?')
U.edit_content('3.1 s2', 'definition only; no familiar example; anthropomorphism never balanced',
    contentBody='A language model is an AI model trained on huge amounts of text. It learns patterns in language so it can work with text and write new text.\n\nYour phone\'s autocomplete is a tiny example: type "Happy" and it suggests "birthday". It doesn\'t understand like a person does; it uses patterns.')
U.replace('3.1 s3', mcq('What is a language model?',
    'An AI trained on lots of text', ['A dictionary stored on a computer', 'A program with fixed grammar rules', 'A list of every possible answer'],
    'A language model learns patterns from text during training. It does not just look words up or follow fixed rules.', S('3.1 s3')),
    WD + '; correct option longest', 'near-miss distractors, equal length')
U.replace('3.1 s5', fib('A language model learns patterns from large amounts of [BLANK].', 'text',
    ['pictures', 'music', 'numbers'],
    'Language models are trained on text such as books, articles and websites.', S('3.1 s5')),
    "circular stem; 'electricity/batteries' distractors", 'reworded + explanation')
U.replace('3.1 s7', match('Match each task with what the language model does.', [
    ('Summarize', 'Make a shorter version of a text'),
    ('Translate', 'Change text into another language'),
    ('Answer', 'Reply to a question'),
    ('Generate', 'Write brand-new text')],
    'All four are language tasks: the same model can shorten, translate, answer and write.'),
    "missed 'answer questions'; no explanation", 'all taught tasks + explanation')
U.replace('3.1 s8', tf('A language model can shorten a long article into a short summary.', True,
    'Summarizing works with existing text, and it is one of the tasks a language model can do.'),
    "absolute-word giveaway ('can only')", 'scenario statement + explanation')
U.replace('3.1 s10', mcq('Which of these uses a language model?',
    'A chatbot answering a question', ['Face unlock on a phone', 'A step counter on a watch', 'A calculator adding numbers'],
    'A chatbot reads and writes text, so it needs a language model. The others work with faces, steps or numbers, not language.', S('3.1 s10')),
    'third repeat of the definition', 'application question')

# ---------------- 3.2 ----------------
U.edit_content('3.2 s1', 'title promised a split sentence; none shown',
    contentBody='Jadoo shows Chikoo how she splits his sentence before reading it:\n\n"Chikoo loves unbelievable mangoes!"\n→ Chik | oo | loves | un | believ | able | mango | es | !\n\nEach piece is a token. (Real splits vary from model to model.)')
U.edit_content('3.2 s2', 'no example',
    contentBody='A token is a small piece of text that a language model processes. A token can be a whole word, part of a word, or punctuation.\n\nIn English, 3 words make roughly 4 tokens.')
U.replace('3.2 s3', mcq('What is a token?',
    'A small piece of text', ['A whole sentence', 'One letter of the alphabet', "The AI's final answer"],
    'Tokens are usually bigger than one letter and smaller than a sentence: a word, part of a word, or punctuation.', S('3.2 s3')),
    WD + '; correct option longest', 'near-miss distractors')
U.edit_content('3.2 s4', 'never gives an example',
    contentBody='Some words are split into several tokens. "unbelievable" can become "un" + "believ" + "able".\n\nPunctuation like "!" is often its own token.')
U.replace('3.2 s5', match('Match each token with its type.', [
    ('cat', 'A whole word'),
    ('un', 'Part of a word'),
    ('!', 'Punctuation')],
    'A token can be a whole word, a piece of a word, or a punctuation mark.'),
    'mixed three unrelated ideas; confusing wording', 'example tokens matched to token types')
U.replace('3.2 s6', fib('A language model processes text using smaller pieces called [BLANK].', 'tokens',
    ['letters', 'pages', 'chapters'],
    'Models read text as tokens, which are usually bigger than letters and much smaller than pages.', S('3.2 s6')),
    "image/video distractors ('pixels', 'frames'); no explanation", 'text-size distractors + explanation')
U.edit_content('3.2 s7', 'foreshadowed context window without naming it',
    contentBody='Language models process text as tokens. Each model has a limit on how much text it can handle at once, and that limit is measured in tokens.\n\nYou will meet this limit in lesson 3.4: the context window.')
U.replace('3.2 s8', tf('The word "unbelievable" can be split into more than one token.', True,
    'Long or rare words are often split, for example "un" + "believ" + "able".'),
    "absolute-word giveaway ('must always be exactly')", 'example-based statement + explanation')
U.replace('3.2 s9', mcq('How might a language model split "unhappy!" into tokens?',
    'un | happy | !', ['unhappy!', 'u | n | h | a | p | p | y | !', 'unhappy | !! | un'],
    'Tokens are often word pieces: "un" and "happy" are common pieces, and "!" is punctuation. Single letters would be far too many tokens.', S('3.2 s9')),
    'same question as s3', 'reasoning question about a real split')

# ---------------- 3.3 ----------------
U.edit_content('3.3 s1', "'context' asked in s2 before it is defined",
    contentBody='The same word can mean different things depending on the words around it.\n\nThose surrounding words and information are called context.')
U.replace('3.3 s2', mcq('What does context mean in language?',
    'The words around a word', ['The dictionary meaning of a word', 'The first word of a sentence', 'The number of letters in a word'],
    'Context is the surrounding words and information. They tell you which meaning a word has right now.', S('3.3 s2')),
    WD + '; correct option much longer', 'near-miss distractors')
U.edit_content('3.3 s3', 'two sentences in one dense paragraph',
    contentBody='1) "I put money in the bank."\n2) "We sat on the river bank."\n\nThe word "bank" means something different in each sentence. "money" and "river" are the clues.')
U.replace('3.3 s4', match('Match each sentence with the meaning of "bank".', [
    ('I put money in the bank.', 'A place that keeps money'),
    ('We sat on the river bank.', 'The land beside a river'),
    ('The blood bank needs donors.', 'A place that stores blood')],
    'In each sentence, the words around "bank" (money, river, blood) tell you which meaning fits.'),
    '2-pair matcher (50% guess)', '3 pairs + explanation')
U.edit_content('3.3 s5', 'never says how AI uses context',
    contentBody='A language model looks at all the words in the text together and gives more weight to the ones that matter, like "money" or "river".\n\nIt doesn\'t understand like a person; it uses patterns it learned from lots of text.')
U.replace('3.3 s6', fib('In "We fished from the river bank", the word [BLANK] tells you which "bank" it is.', 'river',
    ['the', 'from', 'we'],
    '"River" is the clue word: it shows that this bank is the land beside the water.', S('3.3 s6')),
    'repeated the s2 definition word for word', 'applied fill-blank')
U.replace('3.3 s7', mcq('Why is context useful to a language model?',
    'It shows which meaning fits', ['It makes the model run faster', 'It fixes spelling mistakes', 'It adds new words to the model'],
    'Context gives clues about meaning, such as "river" next to "bank".', S('3.3 s7')),
    WD, 'plausible distractors + explanation')
U.edit_content('3.3 s8', 'example later reused ambiguously',
    contentBody='Consider: "Maya couldn\'t lift the box because it was too heavy."\n\nContext tells us that "it" means the box: Maya can\'t be lifted by herself, and "heavy" describes the box.')
U.replace('3.3 s9', mcq('"The cat chased the mouse because it was hungry." What does "it" most likely refer to?',
    'The cat', ['The mouse', 'The chase', 'The sentence'],
    '"Hungry" explains why someone chased: the cat chased because the cat was hungry.', S('3.3 s9')),
    "'Maya... it was heavy' was ambiguous (could be the table)", 'unambiguous pronoun example')
U.replace('3.3 s10', tf('A word always has the same meaning, whatever words are around it.', False,
    '"Bank" showed us that the same word can mean different things. The surrounding words decide.'),
    'trivial True; no explanation', 'False statement + explanation')

# ---------------- 3.4 ----------------
U.edit_content('3.4 s1', 'no hook',
    contentBody='Chikoo pastes a very long story into Jadoo\'s chat and asks about the first page. She gets the details wrong!\n\nA language model can process only a limited amount of text at one time.')
U.edit_content('3.4 s2', 'no sense of scale',
    contentBody='A context window is the amount of text a model can consider at one time. It includes the chat so far and the answer being written.\n\nIt is measured in tokens: some models can hold a few pages, bigger ones whole books.')
U.replace('3.4 s3', mcq('What is a context window?',
    'How much text it can consider at once', ['Where it stores answers forever', 'How fast it can type a reply', 'The window the chat appears in'],
    'The context window is the model\'s working space: the amount of text it can look at in one go.', S('3.4 s3')),
    WD + '; correct option longest', 'plausible distractors')
U.replace('3.4 s4', fib('Context windows are measured in [BLANK].', 'tokens',
    ['pages', 'seconds', 'letters'],
    'Models count text in tokens, so the size of the context window is a number of tokens.', S('3.4 s4')),
    "silly options ('one keyboard'); restated definition", 'new fact from s2 + explanation')
U.edit_content('3.4 s5', 'never says what happens when the desk is full',
    contentBody='Imagine a desk with limited space. You can work with the papers on it, but when new papers pile on, the oldest ones slide off the edge.\n\nWith a full context window, the earliest text can drop out too.')
U.replace('3.4 s6', mcq('If a chat becomes extremely long, what can become a problem?',
    'Early details may no longer fit', ['The model turns into a new model', 'Every earlier answer becomes correct', 'The model learns the chat forever'],
    'Like papers sliding off the desk, the oldest parts of a long chat may no longer fit in the context window.', S('3.4 s6')),
    "silly options ('keyboard stops'); correct option much longer", 'plausible distractors')
U.edit_content('3.4 s7', 'no refresher on tokens',
    contentBody="Remember: a token is a small piece of text. Context windows are measured in tokens, so more tokens means more text can fit into the model's working space.")
U.replace('3.4 s8', match('Match each idea with its meaning.', [
    ('Token', 'A small piece of text'),
    ('Context window', 'How much text fits at once'),
    ('Very long chat', 'Early messages may drop out')],
    'The window is measured in tokens, and when a chat is longer than the window, the earliest parts can fall out.'),
    '2-pair matcher; recall only', '3 pairs incl. consequence + explanation')
U.replace('3.4 s9', tf('If a chat gets very long, the model may lose track of the earliest messages.', True,
    'Once the chat is longer than the context window, the oldest text no longer fits, so the model cannot use it.'),
    "'unlimited' giveaway; 4th test of one fact", 'consequence statement + explanation')
U.replace('3.4 s11', mcq('Chikoo wants Jadoo to answer from a 500-page book, but it won\'t fit in her context window. What is the best plan?',
    'Give her only the pages that matter', ['Paste the whole book anyway', 'Ask the question in capitals', 'Ask her to remember it forever'],
    'Only the useful pages need to fit. Choosing the right pieces is exactly what lesson 3.9 and Unit 4 build on.', S('3.4 s11')),
    'main-idea recall (4th time)', 'application question')

# ---------------- 3.5 ----------------
U.edit_content('3.5 s1', 'no bridge from context windows',
    contentBody="Jadoo can't see words the way Chikoo does. Inside, everything becomes numbers, because computers are great at comparing numbers.\n\nChikoo wonders: how can a word become numbers?",
    dialogue='How do you turn a word into numbers?')
U.edit_content('3.5 s2', 'no example of what a vector represents',
    contentBody='A vector is an ordered list of numbers.\n\nExample: a colour can be written as [red, green, blue] amounts. Mango yellow is [255, 200, 0]. Lemon yellow is [255, 240, 0]. Vectors let computers describe things and compare them.')
U.replace('3.5 s3', mcq('Which of these is a vector?',
    '[255, 200, 0]', ['mango', '255', 'red, green, blue'],
    'A vector is an ordered list of numbers. "mango" is a word, 255 is a single number, and "red, green, blue" is a list of words.', S('3.5 s3')),
    'definition recall with silly distractors', 'recognise-a-vector question')
U.replace('3.5 s4', fib('Mango yellow [255, 200, 0] and lemon yellow [255, 240, 0] are similar colours because their [BLANK] are close.', 'numbers',
    ['names', 'spellings', 'lengths'],
    'The two lists differ only a little (200 vs 240), so the colours are similar. Close numbers mean similar things.', S('3.5 s4')),
    'duplicate of s3', 'applied fill-blank using the example')
U.edit_content('3.5 s5', '',
    contentBody='Numbers allow computers to do maths. This makes it possible to compare vectors and measure how similar they are.\n\nClose numbers = similar things.')
U.replace('3.5 s6', mcq('Why are vectors useful to AI systems?',
    'Computers can compare numbers easily', ['Vectors store sentences letter by letter', 'Numbers are easier for people to read', 'Vectors are only used for drawing'],
    'Turning things into numbers lets a computer measure how close two things are with simple maths.', S('3.5 s6')),
    WD, 'plausible distractors + explanation')
U.edit_content('3.5 s7', "jump from 'different list' to 'different meaning' never taught",
    contentBody='In [255, 200, 0], position 1 is red, 2 is green and 3 is blue.\n\nSwap them to [0, 200, 255] and you get sky blue! Changing the numbers, or their order, changes what the vector represents.')
U.replace('3.5 s8', tf('Swapping the order of the numbers in a vector never changes what it represents.', False,
    'Each position has a meaning. [255, 200, 0] is mango yellow, but [0, 200, 255] is sky blue.'),
    'restated s7; no explanation', 'False statement tied to the example')
U.replace('3.5 s9', mcq('Which colour vector is closest to mango yellow [255, 200, 0]?',
    '[250, 190, 10]', ['[0, 0, 255]', '[0, 200, 255]', '[20, 20, 20]'],
    'Each number in [250, 190, 10] is close to the matching number in [255, 200, 0], so it is a very similar yellow.', S('3.5 s9')),
    'sentence builder stored as options/correctAnswer (ungradable); rote definition', 'compare-vectors question (same id)')

# ---------------- 3.6 ----------------
U.edit_content('3.6 s1', 'overstated ("represent the meaning")',
    contentBody='Vectors can describe colours. Can they describe meaning too?\n\nYes: AI can turn words and sentences into vectors that capture a lot about their meaning.')
U.edit_content('3.6 s2', 'dense jargon, no example',
    contentBody='An embedding is a vector an AI makes to represent something, like a word or sentence, so that similar meanings get similar numbers.\n\nA tiny 2-number version:\ncat → [0.9, 0.8]\ndog → [0.8, 0.9]\ncar → [0.1, 0.2]\nCat and dog are close. Car is far. (Real embeddings have hundreds of numbers.)')
U.replace('3.6 s3', mcq('What is an embedding?',
    'A vector that represents meaning', ['A dictionary definition', 'A secret code or password', "A list of a word's letters"],
    'An embedding is a list of numbers made by an AI so that similar meanings end up with similar numbers.', S('3.6 s3')),
    WD + '; correct option longest', 'near-miss distractors')
U.replace('3.6 s4', fib('An embedding turns a word into a vector of [BLANK].', 'numbers',
    ['letters', 'pictures', 'tokens'],
    'Like every vector, an embedding is a list of numbers, such as cat → [0.9, 0.8].', S('3.6 s4')),
    'awkward grammar; silly distractors', 'reworded + explanation')
U.edit_content('3.6 s5', 'did not separate the two terms',
    contentBody='Every embedding is a vector. But not every vector is an embedding: [255, 200, 0] is just a colour.\n\nAn embedding is a vector made by an AI to capture meaning.')
U.replace('3.6 s6', match('Match each term with the best example.', [
    ('Vector', 'Any number list, like [255, 200, 0]'),
    ('Embedding', 'Numbers that put "dog" near "puppy"'),
    ('Close embeddings', 'Similar meanings')],
    'A vector is any ordered list of numbers. An embedding is a special vector that captures meaning, so close embeddings mean similar meanings.'),
    'ambiguous: an embedding is also an ordered list of numbers', 'examples make each match unique')
U.edit_content('3.6 s7', "'mathematical space' jargon with no analogy",
    heading='A Map of Meaning',
    contentBody='Think of embeddings as places on a map of meaning. Words with similar meanings are neighbours: "puppy" lives near "dog", and "car" lives far away.')
U.replace('3.6 s8', mcq('On the map of meaning, which word is probably the nearest neighbour of "puppy"?',
    'dog', ['car', 'table', 'rain'],
    '"Puppy" and "dog" have very similar meanings, so their embeddings are close together.', S('3.6 s8')),
    "'searching by meaning' tested before search is taught", 'map-of-meaning application')
U.replace('3.6 s9', tf('Words with similar meanings usually get embeddings that are far apart.', False,
    'It is the other way round: similar meanings get close embeddings, like cat and dog.'),
    'plain restatement; no explanation', 'False statement + explanation')
U.replace('3.6 s10', mcq('Which pair of words would probably have the closest embeddings?',
    'happy / joyful', ['happy / table', 'happy / Tuesday', 'happy / rocket'],
    '"Happy" and "joyful" mean almost the same thing, so they sit close together on the map of meaning.', S('3.6 s10')),
    'sentence builder stored as options/correctAnswer (ungradable); rote definition', 'closeness question (same id)')

# ---------------- 3.7 ----------------
U.edit_content('3.7 s1', '',
    contentBody='Two pieces of text can use different words but still mean nearly the same thing.')
U.edit_content('3.7 s2', 'two questions run together with no quotes',
    contentBody='Minkuu: "How do I make a cake?"\nChikoo: "What are the steps for baking a cake?"\n\nDifferent words, but they ask for the same idea.')
U.replace('3.7 s3', mcq('Why are these two questions similar?',
    'They ask for the same thing', ['They use exactly the same words', 'They both mention cake', 'They have the same length'],
    'Sharing the word "cake" is not enough: they are similar because both ask how to bake one.', S('3.7 s3')),
    WD, 'near-miss distractor (shared keyword)')
U.edit_content('3.7 s4', "title asks 'how' but closeness never explained",
    contentBody='AI turns each question into an embedding: a point on the map of meaning. Then it measures the distance between the points.\n\nClose points = similar meaning. Far points = different meaning.')
U.replace('3.7 s5', seq('Put the steps for comparing meaning in order.',
    ['Take two pieces of text', 'Turn each into an embedding', 'Measure how close they are', 'Close means similar meaning'],
    'You need the text before you can embed it, and the embeddings before you can measure the distance between them.'),
    "matcher prompt described a sequence; 'Text = the original words' tautology", 'converted to a sequence')
U.edit_content('3.7 s6', "'semantic' never defined",
    contentBody='Semantic means "about meaning".\n\nA keyword search looks for the same words. A semantic search compares meaning, so related ideas can match even when the words differ.')
U.replace('3.7 s7', mcq('How is semantic similarity different from matching words?',
    'It compares meaning, not spelling', ['It only counts shared words', 'It checks which text is longer', 'It looks for the same first word'],
    'Semantic similarity uses embeddings to compare meaning, so "puppy food" and "dog meals" can match.', S('3.7 s7')),
    "all distractors began with 'only/ignores'", 'plausible distractors')
U.replace('3.7 s8', cross_out('Cross out the pairs that do not mean the same thing.',
    ['big / large', 'begin / start'],
    ['bank (money) / bank (river)', 'light (not heavy) / light (lamp)'],
    'Same spelling does not mean same meaning: the two "bank"s and two "light"s mean different things, while big/large and begin/start match.', S('3.7 s8')),
    '4th question on the same idea', 'new cross-out linking meaning and context')
U.replace('3.7 s9', tf('Two sentences that share most of their words always mean the same thing.', False,
    '"The dog bit the man" and "The man bit the dog" use the same words but mean very different things.'),
    'trivial True; no explanation', 'False statement with a counter-example')
U.replace('3.7 s10', mcq('Which pair has the most similar meaning?',
    'How can I learn Python? / What is a good way to learn Python?',
    ['How can I learn Python? / How can I teach Python?', 'How can I learn Python? / How can I learn Java?', 'How can I learn Python? / Where do pythons live?'],
    'Only the first pair asks the same thing. The others share words but change the meaning: teach vs learn, Java vs Python, or the snake!', S('3.7 s10')),
    'other three pairs were unrelated nonsense', 'near-miss pairs')

# ---------------- 3.8 ----------------
U.edit_content('3.8 s1', 'no hook',
    contentBody='Chikoo\'s school library has 500 articles. He searches for "ways to stay fit".\n\nSemantic search finds information with a similar meaning to your query (what you search for), even when the exact words are different.')
U.replace('3.8 s2', mcq('What does semantic search focus on?',
    'The meaning of the query', ['The exact spelling of the query', 'How popular each page is', 'Showing the newest page first'],
    'Semantic search compares meanings, so it can find helpful results that use different words.', S('3.8 s2')),
    "all distractors started with 'Only'; correct longest", 'varied distractors')
U.edit_content('3.8 s4', 'never says documents were embedded in advance',
    contentBody='The system turns the query into an embedding, so its meaning is now numbers.\n\nEarlier, every article in the library was also turned into an embedding and stored, ready for comparing.')
U.replace('3.8 s5', mcq('Why were the library\'s articles turned into embeddings before anyone searched?',
    'So they are ready to compare', ['So people can read them', 'So the query is not needed', 'So the articles get shorter'],
    'Comparing needs embeddings on both sides. Preparing the articles early means each search only has to embed the query.', S('3.8 s5')),
    'asked step 3 before it was taught (s6); same order asked again in s9', 'question about the step just taught')
U.replace('3.8 s7', mcq('What is the system looking for when it compares embeddings?',
    'Articles with close embeddings', ['Articles with the same title', 'Only exact copies of the query', 'The longest article'],
    'A close embedding means a similar meaning, so those articles are likely to be relevant.', S('3.8 s7')),
    WD, 'plausible distractors + explanation')
U.replace('3.8 s9', timeline('Put the semantic search process in order.',
    ['User enters a query', 'Query becomes an embedding', 'Embeddings are compared', 'Relevant information is returned'],
    'The query must become numbers before it can be compared, and results come back only after comparing.'),
    'correctOrder stored as text, not indexes; no explanation', 'index order + explanation')
U.replace('3.8 s10', fib('In step 4, the system returns the information that is most [BLANK] to the query.', 'relevant',
    ['recent', 'popular', 'long'],
    'Semantic search ranks by closeness in meaning, so it returns the most relevant information, not the newest or most popular.', S('3.8 s10')),
    "silly distractors ('file color'); 4th repeat", 'tests step 4 + explanation')
U.replace('3.8 s12', match('Chikoo searches "ways to stay fit". Match each part.', [
    ('Keyword search', 'Finds pages containing "fit"'),
    ('Semantic search', 'Also finds "healthy exercise routines"'),
    ('Embedding', 'Numbers used to compare meaning')],
    'Keyword search matches words; semantic search uses embeddings to match meaning, so it finds related pages too.'),
    '2-pair matcher repeating 3.7', 'applied 3-pair matcher')
U.replace('3.8 s13', mcq('You search "ways to stay fit" and get "healthy exercise routines". Why is it relevant?',
    'Their meanings are related', ['They share exactly the same words', 'It is the newest article', 'It is the longest article'],
    'No words are shared, but both are about keeping your body healthy, so their embeddings are close.', S('3.8 s13')),
    "silly distractors ('larger font')", 'plausible distractors')

# ---------------- 3.9 ----------------
U.edit_content('3.9 s1', "heading promised 'more is not better' but never showed it",
    contentBody='Chikoo asks Jadoo "When is my science exam?" and pastes in 30 pages: the timetable, last year\'s sports results and the canteen menu.\n\nThe date gets lost among everything else. If useful context is missing, buried or unrelated, the answer can suffer.')
U.replace('3.9 s2', mcq('Why does AI need useful context?',
    'It gives the model what it needs', ['It makes every answer correct', 'It retrains the model', 'It means no question is needed'],
    'The model can only use the information it is given. Useful context helps, but it does not guarantee a perfect answer.', S('3.9 s2')),
    'correct option much longer; absolutes', 'equal-length plausible distractors')
U.replace('3.9 s4', bucket('Chikoo asks about his school\'s science exam. Sort each piece of information.', ['Useful context', 'Not useful'], [
    ('The science exam syllabus', 'Useful context'),
    ('The exam date', 'Useful context'),
    ("Last year's sports-day results", 'Not useful'),
    ('The canteen menu', 'Not useful')],
    'Only the syllabus and the date help answer an exam question. School information about sports or food is real, but not relevant here.', S('3.9 s4')),
    'obvious items (pizza, receipt); not in renderer shape', 'school-related borderline items, renderer shape')
U.replace('3.9 s6', mcq('Minkuu asks Jadoo, "Is my exam this Friday?" but gives no timetable. What does she need?',
    'The exam timetable', ["Today's weather", 'A longer question', "The school's phone number"],
    'Without the timetable, the date is simply not in the context, so the model can only guess.', S('3.9 s6')),
    "circular; silly distractors ('wallpaper')", 'plausible distractors')
U.edit_content('3.9 s7', 'retrieval introduced in one sentence, not tied to 3.8',
    contentBody='Instead of pasting everything, a system can use semantic search (lesson 3.8) to find only the relevant pieces and give them to the AI as context.\n\nThis is called retrieval, and it is what Unit 4 is all about.')
U.replace('3.9 s8', seq('Put this context-retrieval process in order.',
    ['User asks a question', 'System finds relevant information', 'It is given to the AI as context', 'AI uses it to answer'],
    'The search needs a question first, and the AI can only use the information after it has been found and handed over.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.replace('3.9 s9', tf('Pasting in extra unrelated pages can make an AI\'s answer worse.', True,
    'Like Chikoo\'s 30 pages, unrelated text can bury the useful part and use up the context window.'),
    'strawman with absolute word; no explanation', 'statement from the s1 example + explanation')
U.replace('3.9 s10', mcq('What is the best context for a question about a school\'s attendance policy?',
    "The school's attendance policy", ["The school's sports-day photos", "Last year's exam timetable", 'A news article about schools'],
    'Only the policy document answers the question. The others are about schools but not about attendance rules.', S('3.9 s10')),
    "absurd distractors ('random recipe', 'football score')", 'school-related near misses')
U.set_expl('3.9 s12', 'Tokens are the pieces of text, context gives meaning, embeddings turn meaning into numbers, and semantic search uses them to find related information.')
U.edit_content('3.9 s13', 'jargon summary, no story',
    contentBody='Chikoo now knows how Jadoo reads: text becomes tokens, context gives meaning, embeddings turn meaning into numbers, and semantic search finds what is related.\n\nThen he has an idea: what if Jadoo could look things up in the school\'s own documents before answering?')
end_body = 'Language Explorer unlocked! Next, Chikoo and Jadoo build a School Helper that looks things up before it answers.'
U.edit_content('3.9 s14', 'empty body', contentBody=end_body)

U.save()
print(len(U.log), 'changes')
import pickle; pickle.dump((U.log, U.audio_todo), open('log_unit3.pkl', 'wb'))
