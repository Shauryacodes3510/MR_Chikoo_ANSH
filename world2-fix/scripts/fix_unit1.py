import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w2lib import *

U = Unit(1)
S = lambda r: REF[r]
WD = 'joke/absolute distractors, answer guessable'
U.d['module']['title'] = 'How AI Learns From Data'
U.note('module', 'unit had no name ("Unit 1")', 'title -> "How AI Learns From Data" (description metadata untouched)')

# ---------------- 1.1 ----------------
U.edit_content('1.1 s1', 'no World 1 link; hook never resolved',
    heading='A New Question',
    contentBody="Back home after the jungle trip, Jadoo's screen still shows her last question: how do chatbots and image makers really work?\n\nChikoo decides to start small. With Minkuu, he collects hundreds of cat and dog photos to teach a tiny AI of his own.",
    dialogue='Jadoo, can we teach an AI to tell a cat from a dog?')
U.edit_content('1.1 s2', "circular; 'model', 'data', 'label' never defined",
    contentBody='An AI model is the part of an AI that learns. Data is what it learns from, like Chikoo\'s photos. Each photo has a label: the right answer, such as "cat" or "dog".\n\nAfter hundreds of cat photos, the model starts to notice that cats often have whiskers, pointy ears and narrow eyes.')
U.replace('1.1 s3', mcq('Chikoo wants his AI to recognise cats. What should he give it?',
    'Many labelled cat and dog photos', ['One very clear cat photo', 'A list of famous cat names', 'Many dog photos, but no cats'],
    'A model learns patterns from many labelled examples. One photo, or photos of only dogs, cannot show it what makes a cat different from a dog.', S('1.1 s3')),
    WD, 'new scenario MCQ with plausible distractors + explanation')
U.replace('1.1 s5', fib('The process of helping a model learn from data is called [BLANK].', 'training',
    ['testing', 'prediction', 'labelling'],
    'Training is when the model studies the data and slowly gets better at finding patterns. Testing comes later, to check how well it learned.', S('1.1 s5')),
    'no explanation; generation distractor untaught', 'distractors + explanation')
U.replace('1.1 s7', match('Match each word with its meaning.', [
    ('Data', 'The examples the AI learns from'),
    ('Label', 'The right answer attached to an example'),
    ('Pattern', 'A clue that repeats, like whiskers'),
    ('Training', 'Learning from the data')],
    'Data is what the model studies, labels give the right answers, patterns are the repeated clues it finds, and training is the process of finding them.'),
    "'Data' never taught; no explanation", 'Label added (now taught in s2) + explanation')
U.replace('1.1 s9', mcq('The AI sees thousands of cat and dog photos. What is it trying to learn?',
    'Clues that tell cats and dogs apart', ['The exact look of each photo', 'Which photo it saw first', 'The file name of each photo'],
    'The model looks for clues that repeat across many photos, such as ear shape. Remembering one exact photo would not help with a new cat.', S('1.1 s9')),
    WD, 'plausible distractors, equal length, explanation')
U.replace('1.1 s10', seq('Put the basic learning process in order.',
    ['Collect labelled examples', 'Train: find the patterns', 'Try it on a new photo'],
    'First you need labelled examples, then training finds patterns in them, and only then can the model use those patterns on something new.'),
    "vague 'use the learned patterns'; string steps (renderer needs {id,text})", 'clearer steps, renderer shape, explanation')
U.replace('1.1 s11', cross_out('Cross out the statements that are wrong.',
    ['A model learns from data', 'Patterns help it recognise new photos'],
    ['One example is enough to learn from', 'AI only learns rules a person types in'],
    'A model needs many examples, not one, and in this lesson it learns patterns from data instead of being given rules.', S('1.1 s11')),
    "c16 used as inverted MCQ; 'memorize' untaught; string options", 'real cross-out with 2 wrong statements taught in this lesson')
U.edit_content('1.1 s12', "recap 'useful output' vague", contentBody='EXAMPLES → PATTERNS → GOOD GUESSES ON NEW PHOTOS')

# ---------------- 1.2 ----------------
U.edit_content('1.2 s1', "'predicts' before taught; Chikoo vs his AI blurred",
    contentBody='Chikoo shows his AI a dog photo. It predicts "cat". Its prediction, its best guess, is wrong.',
    dialogue='Oops! My AI got that one wrong.')
U.edit_content('1.2 s2', "'prediction' used before 1.3 defines it",
    contentBody='A prediction is the model\'s answer for an example, like "cat".\n\nWhen training starts, many predictions are wrong. That is normal: the mistakes are how it learns.')
U.replace('1.2 s3', mcq('Chikoo\'s AI has just started training and gets many photos wrong. What does this mean?',
    "That's normal early in training", ['The AI is broken for good', 'All the labels must be wrong', 'Training is already finished'],
    'Every model starts out making lots of mistakes. Training uses those mistakes to improve, so early errors are expected.', S('1.2 s3')),
    'yes/no as MCQ, answer on previous screen', 'scenario MCQ + explanation')
U.edit_content('1.2 s4', 'hard to picture a "difference"',
    contentBody="An error is the gap between what the model predicted and the correct answer.\n\nThe more wrong the prediction, the bigger the error.")
U.replace('1.2 s5', fib('The gap between a prediction and the correct answer is called an [BLANK].', 'error',
    ['input', 'example', 'output'],
    'An error measures how far the prediction was from the right answer. Training tries to make that gap smaller.', S('1.2 s5')),
    'no explanation', 'distractors + explanation')
U.edit_content('1.2 s6', "garbled; 'adjust' (the core idea) never explained",
    heading='How Does It Adjust?',
    contentBody='Inside the model are lots of numbers, its settings. In World 1 you met them as weights: they decide how much each clue counts.\n\nThe AI said "cat" for a dog photo. So training nudges the settings a tiny bit, making floppy ears count more towards "dog". Next time, a photo like that scores closer to "dog".')
U.replace('1.2 s7', mcq('Why is an error useful during training?',
    'It shows how to change the settings', ['It tells the AI to stop training', 'It means the data must be deleted', 'It proves the AI has finished learning'],
    'The error tells training which way, and how much, to nudge the settings so the next prediction is closer to the right answer.', S('1.2 s7')),
    WD, 'plausible distractors + explanation')
U.replace('1.2 s9', seq('Build the learning loop.',
    ['Make a prediction', 'Compare it with the right answer', 'Adjust the settings', 'Repeat with more examples'],
    'The model guesses, checks the guess against the label, nudges its settings, and repeats. This loop runs thousands of times during training.'),
    "'Compare' and 'Find the error' were the same act; didn't match recap; string steps", '4 steps matching the recap, renderer shape, explanation')
U.replace('1.2 s10', bucket('Will this help Chikoo\'s AI improve?', ['Helps it improve', 'Does not help'], [
    ('Compare each prediction with its label', 'Helps it improve'),
    ('Nudge the settings after an error', 'Helps it improve'),
    ('Ignore the wrong answers', 'Does not help'),
    ('Train only on photos it already gets right', 'Does not help')],
    'Improvement comes from noticing errors and adjusting. Ignoring mistakes, or only practising what it already knows, gives the model nothing to learn from.', S('1.2 s10')),
    'c10 swipe with 4 cards and no answer key (renderer shows one card): ungradable', 'converted to a bucket sort with an answer key, 2:2 split')
U.replace('1.2 s11', cross_out('Cross out the statements that are wrong.',
    ['Models make mistakes while learning', 'Errors help adjust the settings'],
    ['A model must be perfect before training', 'After one mistake, a model stops learning'],
    'Models start imperfect and improve because of their errors; one mistake does not stop learning, it drives the next adjustment.', S('1.2 s11')),
    'absurd single wrong statement; explanation did not say why', 'real cross-out + explanation')

# ---------------- 1.3 ----------------
U.edit_content('1.3 s1', "Jadoo 'gives an AI' a picture: confusing (Jadoo is an AI)",
    contentBody="Chikoo shows his trained AI a photo it has never seen: a puppy sitting in the rain.",
    dialogue="Let's watch what happens inside the model, step by step.", character='Jadoo')
U.edit_content('1.3 s2', "uses 'input' before it is defined",
    contentBody='When a trained model gets something new, it gives an answer. That answer is its prediction.\n\nEvery prediction has three parts: the input, the model and the prediction.')
U.replace('1.3 s3', mcq('What is a prediction?',
    "The model's answer for a new input", ['The photos used in training', 'The model itself', 'The label stored with a photo'],
    'A prediction is what the model gives back after it looks at an input. Training photos, the model and labels are other parts of the system.', S('1.3 s3')),
    'distractors restated previous screen', 'plausible distractors + explanation')
U.replace('1.3 s5', fib('The photo Chikoo gives his AI is the [BLANK].', 'input',
    ['prediction', 'label', 'error'],
    'The input is the information we give the model. The prediction is what comes out.', S('1.3 s5')),
    "no explanation; 'an [BLANK]' gave away vowel words", 'reworded + explanation')
U.edit_content('1.3 s6', "one line; doesn't show what happens inside",
    contentBody='The model checks the new input for the patterns it learned in training. Pointy ears? Whiskers? Floppy ears?\n\nEach clue pushes the answer towards "cat" or "dog", and the model picks the best match.')
U.replace('1.3 s8', diagram('Fill in the missing step of the prediction flow.',
    ['Input', 'Model', 'Prediction'], 1, ['Label', 'Error', 'Test data'],
    'The input goes into the trained model, and the model produces the prediction. The model is the step in the middle.', S('1.3 s8')),
    'c15 had diagramUrl/draggableParts; renderer needs steps/options/correctAnswer: ungradable', 'rebuilt in renderer shape + explanation')
U.replace('1.3 s9', match('A translation app: match each part with its role.', [
    ('Input', 'The sentence you type in'),
    ('Model', 'The trained part that finds patterns'),
    ('Prediction', 'The translated sentence it gives back')],
    'The same three parts work for any AI, not just photos: the sentence goes in, the model works on it, and the translation comes out.'),
    'same three words tested 4 times in a row', 'non-image example (translator) + explanation')
U.replace('1.3 s10', mcq('Chikoo\'s AI looks at a puppy photo and says "dog". Which part is the input?',
    'The puppy photo', ['The answer "dog"', 'The trained model', 'The training photos'],
    'The input is what goes in: the puppy photo. "Dog" is the prediction that comes out.', S('1.3 s10')),
    'stem gave the answer', 'asks for the input instead')
U.replace('1.3 s11', tf('A model must be trained again every time it makes a prediction.', False,
    'Training happens first. After that, the model can make prediction after prediction using what it already learned.'),
    "trivial ('input comes before prediction'), no explanation", 'new False statement + explanation')

# ---------------- 1.4 ----------------
U.edit_content('1.4 s1', 'repeated 1.1 definition; no analogy or character',
    heading='Practice vs Exam', subheading='',
    contentBody='Minkuu studies for his science exam with a practice sheet. That is like training: he learns from examples.\n\nThe real exam has new questions he has not seen before. That is like testing: it checks what he really learned.')
U.replace('1.4 s2', mcq('What is the main purpose of training?',
    'To help the model learn patterns', ['To check the finished model', 'To give it the test answers', 'To make the model run faster'],
    'Training is the practice part: the model learns patterns from examples. Checking the finished model is what testing does.', S('1.4 s2')),
    WD, 'plausible distractors + explanation')
U.edit_content('1.4 s3', 'test data not said to be kept aside',
    contentBody='Testing checks how well a trained model works on test examples.\n\nTest examples are kept aside, so the model never sees them during training.')
U.replace('1.4 s4', fib('Testing checks how well a trained [BLANK] works on new examples.', 'model',
    ['label', 'dataset', 'prediction'],
    'We test the trained model: we give it new examples and see how many predictions it gets right.', S('1.4 s4')),
    "joke distractors 'password', 'screen'", 'plausible distractors + explanation')
U.replace('1.4 s6', bucket('Is this part of training or testing?', ['Training', 'Testing'], [
    ('Learn from labelled examples', 'Training'),
    ('Adjust settings after errors', 'Training'),
    ('Try photos it has never seen', 'Testing'),
    ('Score it on held-back examples', 'Testing')],
    'Learning and adjusting happen in training. Trying unseen, held-back examples and scoring them is testing.', S('1.4 s6')),
    'bucket items were strings with no answer key: ungradable; two items were synonyms', 'answer key in renderer shape, distinct items')
U.replace('1.4 s7', mcq('Why are separate test examples useful?',
    'They show how it does on new data', ['They give the model extra practice', 'They make training unnecessary', 'They are easier, so scores look good'],
    'Because the model never trained on them, test examples show whether it can handle new data, just like an exam with new questions.', S('1.4 s7')),
    'correct option longest and only hedged; distractors absolute', 'equal-length plausible distractors + explanation')
U.replace('1.4 s8', cross_out('Cross out the statements that are wrong.',
    ['Training helps the model learn', 'Test data is kept separate'],
    ['The model should study the test first', 'Testing changes the model\'s settings'],
    'If the model studied the test examples, the test would not show anything new. Testing only measures; it does not change the model.', S('1.4 s8')),
    'single wrong statement, repeated s7 distractor', 'real cross-out + explanation')

# ---------------- 1.5 ----------------
U.edit_content('1.5 s1', "no hook; 'accuracy' never defined",
    contentBody='Chikoo\'s AI scores 99% on its training photos. Its accuracy, the share of answers it gets right, is 99 out of 100! Minkuu is impressed. Jadoo is not so sure.\n\nA model can do very well on examples it has already seen without learning useful patterns.')
U.replace('1.5 s2', mcq('Chikoo\'s AI got 99% on the photos it trained on. What should he check next?',
    'How it does on new photos', ['Nothing: 99% proves it works', 'Its score on the same photos', 'How fast it answers'],
    'A high score on photos it already saw can come from remembering them. Only new photos show whether it learned patterns it can use.', S('1.5 s2')),
    'yes/no as MCQ with nonsense options', 'scenario MCQ + explanation')
U.move_after('1.5 s6', '1.5 s3', 'student analogy came after the term was already tested')
U.replace('1.5 s5', fib('When a model learns its training examples too closely, it may be [BLANK].', 'overfitting',
    ['generalizing', 'testing', 'labelling'],
    'Overfitting is like memorising the practice sheet: great on those exact questions, weak on new ones.', S('1.5 s5')),
    'no explanation', 'distractors + explanation')
U.replace('1.5 s8', fib('Using learned patterns well on new data is called [BLANK].', 'generalization',
    ['overfitting', 'training', 'memorising'],
    'Generalization means the model can handle examples it never saw, which is the real goal of training.', S('1.5 s8')),
    "'generation' look-alike distractor (reading trap); no explanation", 'distractors + explanation')
U.set_expl('1.5 s9', 'Generalizing means doing well on new data, overfitting means sticking too closely to the training examples, and new data is what the model never trained on.')
U.replace('1.5 s10', mcq('A model gets 99% on training data but does badly on new examples. What might be happening?',
    'It may be overfitting', ['It is generalizing well', 'The new examples are too easy', 'It needs fewer test examples'],
    'Great on training data but poor on new data is the classic sign of overfitting: it learned the examples, not the patterns.', S('1.5 s10')),
    'absurd distractors', 'plausible distractors + explanation')
U.replace('1.5 s11', bucket('Is this good evidence that the AI learned useful patterns?', ['Good sign', 'Not enough proof'], [
    ('A high score on photos it never saw', 'Good sign'),
    ('Similar scores on training and new photos', 'Good sign'),
    ('99% on its training photos', 'Not enough proof'),
    ('It remembers every training photo', 'Not enough proof')],
    'Doing well on new photos is the real evidence. A high training score, or remembering training photos, could just be memorising.', S('1.5 s11')),
    "c10 swipe, 4 cards, no answer key; labels didn't fit stem; poor-performance card was evidence against", 'bucket sort with fitting labels and answer key')
U.replace('1.5 s12', tf('Model A scores 99% on training photos and 60% on new ones. Model B scores 90% and 88%. Model B learned more useful patterns.', True,
    'Model B does almost as well on new photos as on training photos, so it generalizes. Model A\'s big drop shows it overfit.'),
    'third question on the same fact; no numbers; no explanation', 'numbers-based application + explanation')

# ---------------- 1.6 ----------------
U.edit_content('1.6 s1', 'abstract four-adjective definition, no example',
    heading="Chikoo's Messy Photos",
    contentBody='Minkuu helped label the photos, but in a hurry. Some dogs are labelled "cat", some photos are cropped badly, and one cat photo was copied 50 times.\n\nData quality is how correct, complete and varied the data is for the task.')
U.replace('1.6 s2', mcq('What does data quality tell us?',
    'How correct and useful the data is', ['How much data there is', 'How fast the AI runs', 'How new the photos are'],
    'Quality is about whether the data is right and useful for the task. Lots of data can still be poor quality.', S('1.6 s2')),
    "joke distractors ('colorful app', 'buttons')", 'plausible distractors + explanation')
U.replace('1.6 s4', tf('If the training data has problems, the model can learn those problems too.', True,
    'The model copies the patterns in its data. If the data has mistakes, the model learns from those mistakes as well.'),
    "fill-blank stem contained the answer; joke options 'screen', 'password', 'button'", 'T/F on the screen just taught + explanation')
U.edit_content('1.6 s5', "'label' undefined here",
    contentBody='A label is the right answer attached to an example. A dog photo labelled "cat" teaches the model something false.')
U.replace('1.6 s6', mcq('What could happen if many training photos have wrong labels?',
    'It may learn the wrong pattern', ['It will spot and fix the labels', 'It will learn faster', 'Only the test score changes'],
    'The model trusts its labels. If many say "cat" for dogs, it learns that dog features mean "cat".', S('1.6 s6')),
    'silly distractors', 'plausible distractors + explanation')
U.edit_content('1.6 s7', 'no example or consequence',
    contentBody='If every photo is cropped so the ears never show, the model cannot learn that ear shape matters.\n\nIt learns only part of the pattern.')
U.edit_content('1.6 s8', "no example; why duplicates are bad never said",
    contentBody='If one cat photo is copied 50 times, the dataset looks big but has little variety.\n\nThe model may think every cat looks like that one cat.')
U.replace('1.6 s9', bucket('Sort these examples from Chikoo\'s photo set.', ['Useful data', 'Problem data'], [
    ('A dog photo labelled "dog"', 'Useful data'),
    ('Cats of many colours and poses', 'Useful data'),
    ('A dog photo labelled "cat"', 'Problem data'),
    ('The same cat photo 50 times', 'Problem data'),
    ('Photos cropped above the ears', 'Problem data')],
    'Correct, varied examples help. Wrong labels, copies and missing information all give the model a false or partial picture.', S('1.6 s9')),
    'no answer key: ungradable; obvious wording', 'concrete items with answer key')
U.replace('1.6 s10', match('Match each problem with an example.', [
    ('Wrong label', 'A dog photo saved as "cat"'),
    ('Missing information', 'Every photo cuts off the ears'),
    ('Duplicate data', 'One photo copied 50 times')],
    'Each problem matches one of the examples from Chikoo\'s photo set on the screens before.'),
    'pairs were synonyms of each other', 'concrete examples + explanation')
U.insert_after('1.6 s10', content('More Is Not Always Better',
    'Adding 1,000 more photos with wrong labels does not fix the problem. It can make it worse.\n\nChecking labels, filling gaps and removing copies helps more than just collecting more.'),
    "'more data doesn't fix bad data' tested in s12 but never taught", 'new teaching screen')
U.replace('1.6 s11', cross_out('Cross out the photo sets that would teach the AI badly.',
    ['Clear photos with checked labels', 'Cats and dogs of many breeds'],
    ['Half the dogs labelled "cat"', 'One cat photo copied 200 times'],
    'Wrong labels and heavy copying are data-quality problems. Checked labels and lots of variety make good training data.', S('1.6 s11')),
    'absurdly obvious; mechanic ambiguous', 'cross-out with 2 problem sets + explanation')
U.set_expl('1.6 s12', 'More data with the same problems keeps the problems. Fixing labels, gaps and copies matters more than size.')

# ---------------- 1.7 ----------------
U.edit_content('1.7 s1', 'abstract; no concrete unfairness',
    heading='The App That Mishears',
    contentBody='Chikoo and Minkuu try a voice-assistant app. It understands Chikoo every time, but keeps mishearing Minkuu, who speaks with a different accent.',
    dialogue='Why does it understand you and not me?', character='Minkuu')
U.edit_content('1.7 s2', "circular definition ('unfair or unbalanced pattern')",
    contentBody='Bias in AI means it works better for some groups of people than for others, or treats them unfairly.\n\nFor example, a voice app trained mostly on one accent may make more mistakes with other accents.')
U.replace('1.7 s3', mcq('What does bias mean in this lesson?',
    'AI working worse for some groups', ['Any single mistake an AI makes', 'An AI that answers slowly', 'An opinion the AI holds'],
    'Bias is about a pattern of unfair or worse results for some groups, not one random mistake.', S('1.7 s3')),
    "silly options ('a type of computer')", 'plausible distractors + explanation')
U.edit_content('1.7 s4', 'no example',
    contentBody='If training data contains a biased pattern, an AI model can learn that pattern too.\n\nIf most voice clips come from one accent, the model learns that accent best.')
U.replace('1.7 s5', fib('If training data contains a biased pattern, the model may [BLANK] that pattern.', 'learn',
    ['fix', 'remove', 'report'],
    'A model copies the patterns in its data, the good and the bad. It cannot tell on its own that a pattern is unfair.', S('1.7 s5')),
    'explanation was a Hinglish wrong-answer roast shown on right answers; Marathi version used a swearing example',
    'neutral explanation; roast, Hinglish and Marathi versions and their audio removed')
U.audio_todo.append('1.7 s5 explanation (Marathi audio removed with the roast text)')
U.replace('1.7 s7', mcq('Why could missing examples from a group be a warning sign?',
    'The model may learn little about them', ['The AI will guess well for them anyway', 'It only changes how fast the AI runs', 'Fewer examples make the AI careful'],
    'With few examples from a group, the model sees few of their patterns, so it may make more mistakes for that group.', S('1.7 s7')),
    'absurd distractors', 'plausible distractors + explanation')
U.edit_content('1.7 s8', 'four sources in one sentence; design/use unexplained',
    contentBody='Bias can come from data with missing groups, from wrong labels, or from how a system is tested and used.\n\nFor example, testing a voice app only on the makers\' own voices would hide the problem.')
U.replace('1.7 s9', bucket('Is this a warning sign for bias in the voice app?', ['Warning sign', 'Not a warning sign'], [
    ('Very few voice clips from older people', 'Warning sign'),
    ('Tested only on one city\'s accents', 'Warning sign'),
    ('Clips from many regions and ages', 'Not a warning sign'),
    ('Scores checked for each group', 'Not a warning sign')],
    'Missing groups and narrow testing can hide unfair results. Varied data and per-group checks are what we want to see.', S('1.7 s9')),
    'no answer key: ungradable; abstract items', 'concrete items with answer key')
U.replace('1.7 s10', mcq('The voice app is right 95% of the time for Chikoo\'s accent and 70% for Minkuu\'s. What is the best next step?',
    'Add clips with Minkuu\'s accent', ['Nothing: 95% is a good score', 'Ask Minkuu to change his accent', 'Delete all accent clips'],
    'The gap comes from too little data for Minkuu\'s accent. Adding those clips and retraining targets the cause; it is not Minkuu\'s job to change.', S('1.7 s10')),
    'c10 swipe with 4 cards, no answer key; repeated s9', 'replaced with a scenario MCQ (same id)')
U.replace('1.7 s11', cross_out('Cross out the statements that are wrong.',
    ['Biased data can lead to unfair results', 'Bias can come from missing examples'],
    ['AI removes bias from data by itself', 'Bias can only come from wrong labels'],
    'AI does not clean up bias on its own, and wrong labels are only one source: missing groups and narrow testing matter too.', S('1.7 s11')),
    "absolute wrong statement; third 'NOT correct' stem", 'real cross-out + explanation')
U.edit_content('1.7 s12', 'story hook never resolved',
    contentBody='IF THE DATA HAS A PROBLEM, THE MODEL MAY LEARN THAT PROBLEM.\n\nChikoo and Minkuu send the app makers a report, with examples of the words it misheard.')

# ---------------- 1.8 ----------------
U.edit_content('1.8 s1', 'no hook',
    contentBody='The app makers read Chikoo and Minkuu\'s report and want to fix the problem. First they need to measure it.\n\nFairness testing means checking how an AI performs for different groups and situations.')
U.replace('1.8 s2', mcq('What is the purpose of fairness testing?',
    'To compare how it works for each group', ['To make the AI answer faster', 'To get one overall score', 'To train it on more data'],
    'Fairness testing looks at results group by group, so differences are not hidden.', S('1.8 s2')),
    'correct option much longer; generic distractors', 'equal-length plausible distractors + explanation')
U.edit_content('1.8 s3', "'groups' abstract",
    contentBody='First, choose the groups to compare: for a voice app that could be different accents, ages or regions.\n\nThen test the AI with examples from each group.')
U.replace('1.8 s4', mcq('Why can testing only one group be a problem?',
    'It can miss problems for other groups', ['It makes the test take longer', 'Other groups always score the same', 'It lowers the overall score'],
    'If you only test Chikoo\'s accent, you never see that Minkuu\'s accent does worse.', S('1.8 s4')),
    'absurd distractors', 'plausible distractors + explanation')
U.replace('1.8 s6', match('Match each idea with an example from the voice app.', [
    ('Group', 'People who share one accent'),
    ('Accuracy', 'Percent of answers it gets right'),
    ('Comparison', 'Putting 95% and 70% side by side')],
    'Fairness testing measures accuracy for each group and then compares the numbers.'),
    'dictionary words with definitions never shown', 'scenario matcher + explanation')
U.edit_content('1.8 s7', 'key idea told with no numbers; accuracy undefined',
    contentBody='Imagine the voice app is 90% accurate overall: it gets 90 out of 100 answers right.\n\nSplit by group: Accent A gets 96%, Accent B only 72%. The single overall score hid a big difference.')
U.replace('1.8 s8', mcq('An AI has 90% overall accuracy. Is that enough to know it works fairly for every group?',
    'No, compare each group\'s score', ['Yes, 90% is a high score', 'Yes, if many people were tested', 'No, it must reach 100% first'],
    'An overall score mixes everyone together. Only per-group scores show whether one group is doing much worse.', S('1.8 s8')),
    'non-sequitur distractors; correct option longest', 'plausible distractors + explanation')
U.edit_content('1.8 s9', 'never says what to do after investigating',
    contentBody='If two groups get different results, that does not automatically explain why.\n\nInvestigate the data, the model and the testing. Then fix it, for example by adding examples from the group with worse results, and test again.')
U.replace('1.8 s10', seq('Build a simple fairness-testing process.',
    ['Choose groups to compare', 'Test the AI on each group', 'Compare the results', 'Investigate big differences'],
    'You need groups before you can test them, results before you can compare, and a difference before there is anything to investigate.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.replace('1.8 s11', bucket('Does this help check the voice app for fairness?', ['Good fairness check', 'Not enough on its own'], [
    ('Compare scores for each accent', 'Good fairness check'),
    ('Test in quiet and noisy rooms', 'Good fairness check'),
    ('Look only at the overall score', 'Not enough on its own'),
    ('Test only with the makers\' voices', 'Not enough on its own')],
    'Comparing groups and situations reveals gaps. One overall score, or testing only familiar voices, can hide them.', S('1.8 s11')),
    'no answer key; ambiguous bucket names', 'clear buckets + answer key')
U.replace('1.8 s12', cross_out('Cross out the actions that would not help fix the voice app.',
    ['Add clips from the accents it gets wrong', 'Re-test every group after the fix'],
    ['Hide the scores for each group', 'Drop the hard accents from the test'],
    'Fixing means improving the data and checking again. Hiding scores or removing hard cases only hides the problem.', S('1.8 s12')),
    "repeated 'one score' fact a 4th time", 'new question about fixing (taught in s9)')
U.replace('1.8 s13', tf('If two groups get different scores, we automatically know the reason.', False,
    'A difference tells us where to look, not why. We still need to investigate the data, the model and the testing.'),
    'trivial True statement; no explanation', 'False statement from s9 + explanation')

# celebration screens: empty body -> use the celebration text; unit end -> story link
for l in U.d['lessons']:
    last = l['challenges'][-1]
    cs = last.get('contentScreen') or {}
    if last['type'] == 'content_screen' and not (cs.get('contentBody') or '').strip():
        last['contentBody'] = cs['contentBody'] = last.get('celebrationText') or 'Lesson complete!'
U.note('all lessons, last screen', 'celebration screen body empty', 'body = celebrationText')
last = U.d['lessons'][-1]['challenges'][-1]
last['contentBody'] = last['contentScreen']['contentBody'] = (
    "You can now test AI for fairness. Unit 1 complete! Chikoo's AI can tell cats from dogs. Next, Jadoo shows him AI that can create brand-new things.")
U.save()
print('\n'.join(f'| {r} | {w} | {c} |' for r, w, c in U.log[:3]), '...', len(U.log), 'changes')
import pickle; pickle.dump((U.log, U.audio_todo), open('log_unit1.pkl', 'wb'))
