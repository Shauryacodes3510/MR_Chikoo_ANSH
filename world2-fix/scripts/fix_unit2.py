import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w2lib import *

U = Unit(2)
S = lambda r: REF[r]
WD = 'joke/absolute distractors, answer guessable'
U.d['module']['title'] = 'Generative AI and Prompts'
U.note('module', 'unit had no name ("Unit 2")', 'title -> "Generative AI and Prompts"')

def end(ref, body):
    U.edit_content(ref, 'end screen had empty body (G3)', contentBody=body)

# ---------------- 2.1 ----------------
U.edit_content('2.1 s1', 'no Jadoo/World link; story never shown',
    contentBody='Chikoo and Minkuu need a poster and a short story for the school science fair. Jadoo opens an AI app, and Chikoo types: "Write a 4-line story about a robot who loves mangoes."\n\nSeconds later, a brand-new story appears.',
    dialogue='Nobody wrote this before? The AI made it up just now?')
U.edit_content('2.1 s2', 'one-line definition; no contrast with non-generative AI',
    contentBody='In Unit 1, Chikoo\'s AI recognised things: it looked at a photo and said "cat" or "dog".\n\nGenerative AI creates new content instead, such as text, images, audio, video or code.')
U.replace('2.1 s3', mcq('What makes Generative AI different from Chikoo\'s cat-or-dog AI?',
    'It creates new content', ['It only labels photos', 'It needs no training data', 'It always gives one answer'],
    'Chikoo\'s Unit 1 AI chose a label for a photo. Generative AI makes something new, like a story. It still learns from training data.', S('2.1 s3')),
    WD + '; no reference point taught', 'contrast with Unit 1 AI + plausible distractors')
U.edit_content('2.1 s5', 'repeated s2; recognise/classify/predict never taught before s6 matcher',
    heading='Four Things AI Can Do',
    contentBody='Recognise: spot what something is ("this photo shows a cat").\nClassify: put things into groups ("spam" or "not spam").\nPredict: make a likely guess ("it may rain tomorrow").\nGenerate: create something new ("a poem about mangoes").')
U.move_after('2.1 s4', '2.1 s5', 'fill-blank answer was the lesson title; now asked after the four tasks are taught')
U.replace('2.1 s4', fib('An app that writes a brand-new poem is AI that can [BLANK].', 'generate',
    ['classify', 'recognise', 'sort'],
    'Writing something new is generating. Classifying and recognising work with things that already exist.', S('2.1 s4')),
    "fake AI types ('Sorting/Counting AI')", 'scenario fill-blank using the four taught tasks')
U.replace('2.1 s6', match('Match each AI task with an example.', [
    ('Recognise', 'Spot a cat in a photo'),
    ('Classify', 'Sort emails into spam or not'),
    ('Predict', 'Guess if it will rain tomorrow'),
    ('Generate', 'Write a new poem')],
    'Only generating makes something new. The other three tasks label, sort or guess about things that already exist.'),
    'three of four tasks never taught; no explanation', 'taught on the new s5 screen; examples + explanation')
U.replace('2.1 s7', mcq('Which is an example of Generative AI?',
    'Writing a new poem', ['Spotting spam emails', 'Finding a cat in a photo', 'Guessing tomorrow\'s weather'],
    'A new poem is newly created content. The others classify, recognise or predict.', S('2.1 s7')),
    "'counting students' is not an AI task", 'real AI tasks as distractors')
U.replace('2.1 s8', tf('Generative AI can only create text.', False,
    'It can also create images, audio, video and code. You will see all of them in the next lesson.'),
    'guessable True, no explanation', 'False statement + explanation')
end('2.1 s10', 'You can now explain what Generative AI is: AI that creates new content.')

# ---------------- 2.2 ----------------
U.edit_content('2.2 s1', 'same list as s2',
    contentBody='Minkuu wants more than a story for the science fair: a poster picture, a short jingle, a tiny animation and even a quiz game.\n\nJadoo says different AI tools can make each one.')
U.edit_content('2.2 s2', 'code never explained',
    contentBody='Generative AI can create text, images, audio, video and code.\n\nCode is the set of instructions that makes apps and games work, so AI can even help write a simple quiz game.')
U.replace('2.2 s3', bucket('What kind of content is each science-fair item?', ['Text', 'Image', 'Code'], [
    ('A birthday message', 'Text'), ('A summary of a chapter', 'Text'),
    ('A poster of a flying elephant', 'Image'), ('A cartoon of a robot', 'Image'),
    ('A small quiz game', 'Code'), ('A program that adds numbers', 'Code')],
    'Messages and summaries are text, posters and cartoons are images, and anything that makes an app or game work is code.', S('2.2 s3')),
    'one item per bucket (not sorting); no code bucket; verbs gave the bucket away; no answer key in renderer shape',
    '3 buckets x 2 items, nouns not verbs, renderer shape, explanation')
U.replace('2.2 s4', mcq('You ask an AI to write a Python calculator. What is it creating?',
    'Code', ['An image', 'Audio', 'A video'],
    'A Python program is code: instructions a computer can run.', S('2.2 s4')),
    "'A physical computer' absurd", 'parallel content types')
U.replace('2.2 s6', match('Match each science-fair job with the right AI tool.', [
    ('A jingle for the stall', 'Audio generator'),
    ('A 10-second animation', 'Video generator'),
    ('The poster picture', 'Image generator'),
    ('A quiz game', 'Code assistant')],
    'Each tool is built for one kind of content, so you pick the tool that matches what you need.'),
    'repeated s3; omitted video', 'choose-the-tool task incl. video + explanation')
U.replace('2.2 s7', cross_out('Cross out what an AI generator cannot make from a prompt.',
    ['A song', 'A short video', 'A story'], ['A real, working laptop'],
    'Generators make digital content. An AI could help design a laptop, but it cannot build a real one from a prompt.', S('2.2 s7')),
    "negated c16 stem; stored answer would be graded as the keeper", "'Cross out' convention, renderer shape")
U.replace('2.2 s8', mcq('One AI tool makes pictures and another writes stories. Why?',
    'Each was built for a different job', ['One of them is broken', 'Pictures need no AI at all', 'Only one is real AI'],
    'Tools are trained on different kinds of data for different jobs: an image tool learns from pictures, a writing tool from text.', S('2.2 s8')),
    "vague stem; long hedged answer; absurd options; no explanation", 'clear stem, plausible options, explanation')
end('2.2 s10', 'You now know the five kinds of content Generative AI can create: text, images, audio, video and code.')

# ---------------- 2.3 ----------------
U.edit_content('2.3 s1', 'sentence never shown',
    contentBody='Chikoo types "Once upon a time, a brave..." and watches the AI finish it, one small piece at a time: "...robot climbed the mango tree."')
U.edit_content('2.3 s2', "'language model' never defined; 'token' used before s4",
    contentBody='A language model is an AI trained on huge amounts of text, so it learns which words usually follow others.\n\nIt looks at the text so far, predicts what could come next, adds it, and repeats until the answer is finished.')
U.replace('2.3 s3', mcq('What does a language model predict while creating text?',
    'What could come next', ['The whole answer at once', 'What the user is thinking', 'Which website to copy'],
    'It builds the answer piece by piece, each time predicting what is likely to come next.', S('2.3 s3')),
    "grammar ('What happened tomorrow'); silly distractors", 'plausible misconceptions + explanation')
U.edit_content('2.3 s4', 'no example of a token',
    contentBody='A token is a small piece of text that a language model works with. It can be a whole word, part of a word, or punctuation.\n\nFor example, "unhappy" might be split into "un" + "happy".')
U.replace('2.3 s5', fib('The model predicts the next [BLANK] to continue the response.', 'token',
    ['page', 'chapter', 'image'],
    'Language models work in tokens, small pieces of text, adding one at a time.', S('2.3 s5')),
    "silly distractors ('screen', 'button')", 'distractors + explanation')
U.replace('2.3 s6', match('Match each term with its meaning.', [
    ('Language model', 'AI trained on lots of text'),
    ('Token', 'A small piece of text, like "un"'),
    ('Prediction', 'Its guess for the next token'),
    ('Generation', 'Building the answer token by token')],
    'A language model predicts one token at a time, and generation is repeating that until the answer is built.'),
    'circular definitions; no explanation', 'clearer definitions + explanation')
U.replace('2.3 s7', seq('Put the text-generation loop in order.',
    ['Read the text so far', 'Predict the next token', 'Add that token', 'Repeat until the answer is done'],
    'Each new token depends on the text before it, so the model must read, predict, add, and then go round again.'),
    "'Repeat' vague; string steps", 'clear last step, renderer shape, explanation')
U.replace('2.3 s8', mcq('"Minkuu opened his umbrella because it was starting to..." Which next word is most likely?',
    'rain', ['dance', 'sleep', 'sing'],
    'Words already in the sentence, like "umbrella", make "rain" much more likely. The model uses the text so far as clues.', S('2.3 s8')),
    "'sun rises' tested a world fact, not context; joke options; explanation didn't fit", 'context-driven example')
U.replace('2.3 s9', tf('A language model writes its whole answer in one go, all at once.', False,
    'It builds the answer one token at a time, using everything written so far to choose the next one.'),
    'restated lesson; guessable True; no explanation', 'False statement + explanation')
U.edit_content('2.3 s10', 'never says the model picks among several likely tokens (bridge to 2.7)',
    contentBody='Language models build responses step by step by predicting the next token.\n\nAt each step, several tokens could fit, and the model picks one.')
end('2.3 s11', 'You now know how AI builds text: read, predict, add, repeat.')

# ---------------- 2.4 ----------------
U.edit_content('2.4 s1', 'no picture, no analogy',
    contentBody='For the poster, Chikoo asks an image AI for "a robot in a mango tree". First the screen fills with grey fuzz. Then, like fog lifting, it slowly clears until the robot appears.')
U.edit_content('2.4 s2', 'request never linked to the process',
    contentBody='Many image models start with random noise and change it step by step until an image appears.\n\nAt each step, the words you typed guide what the picture should become.')
U.replace('2.4 s3', mcq('What can the image-generation process start with?',
    'Random visual noise', ['A photo copied from the internet', 'A drawing made by a person', 'A list of colours'],
    'Diffusion models start from random noise, not from a copied photo, and turn it into a new image step by step.', S('2.4 s3')),
    "silly distractors ('A printer', 'A physical camera')", 'plausible misconceptions + explanation')
U.edit_content('2.4 s4', 'defined only by what it is not',
    contentBody='Noise is random dots of colour, like the fuzzy static on an old TV. It doesn\'t look like anything yet.')
U.replace('2.4 s5', fib('Random dots used as a messy starting point are called [BLANK].', 'noise',
    ['a pattern', 'a label', 'an outline'],
    'Noise is the random, fuzzy starting point that the model slowly cleans up into a picture.', S('2.4 s5')),
    "'prompt' distractor not yet taught; no explanation", 'taught-word distractors + explanation')
U.edit_content('2.4 s6', 'omits training and that not all systems work this way',
    contentBody='Diffusion is the process of gradually turning noise into a meaningful image.\n\nThe model learned how to do this by training on millions of real images. Many image AIs work this way, but not all of them.')
U.replace('2.4 s7', seq('Put the diffusion process in order.',
    ['Start with random noise', 'Remove a little noise, guided by the request', 'Repeat many times', 'A clear image appears'],
    'The picture appears gradually: each round removes a bit more noise, steered by what you asked for.'),
    '3-step trivial sequence; string steps', '4 steps incl. guidance, renderer shape, explanation')
U.replace('2.4 s8', match('Match each idea with its role.', [
    ('Your request', 'Describes what to create'),
    ('Noise', 'Messy starting point'),
    ('Diffusion', 'Step-by-step clean-up process'),
    ('Final image', 'The finished result')],
    'Your request guides the clean-up, diffusion turns the noise into a picture, and the final image is what you get.'),
    "'Prompt' tested before it is taught (2.5)", "uses 'your request' (taught on s2)")
U.replace('2.4 s9', mcq('Chikoo asks for the same robot twice and gets two different pictures. Based on this lesson, why?',
    'Each began from different noise', ['The AI copied two photos', 'The second one is an error', 'He typed it differently'],
    'Each image starts from its own random noise, so even the same request can end in a different picture.', S('2.4 s9')),
    'absurd sequence options; duplicated s7', 'application question (sets up 2.7)')
U.set_expl('2.4 s10', 'Many image AIs use diffusion, but not all of them. Different systems can use different methods.')
end('2.4 s12', 'You now know how many image AIs work: start with noise, then clean it up step by step.')

# ---------------- 2.5 ----------------
U.edit_content('2.5 s1', "quoted prompt not in the scene",
    contentBody='For the poster, Chikoo types just "Make a picture!" The AI shows a bowl of fruit. Not a robot in sight.')
U.edit_content('2.5 s3', 'no example prompts',
    contentBody='A prompt is an instruction or request that you give to an AI. It tells the AI what you want it to create, answer, change or do.\n\nExamples: "Draw a robot in a mango tree." "Explain tokens in two sentences." "Make this story funnier."')
U.move_after('2.5 s2', '2.5 s3', 'quiz came before prompt was defined')
U.replace('2.5 s2', mcq('Chikoo typed "Make a picture!" Why didn\'t he get his robot?',
    'He didn\'t say what he wanted', ['The AI was broken', 'Image AIs can\'t draw robots', 'He needed harder words'],
    'The AI only knows what the prompt tells it. "Make a picture!" says nothing about a robot.', S('2.5 s2')),
    "three options started with 'exactly' (odd one out obvious)", 'moved after definition; plausible options')
U.replace('2.5 s4', fib('An instruction or request given to an AI is called a [BLANK].', 'prompt',
    ['model', 'label', 'token'],
    'A prompt is what you type or say to tell the AI what you want.', S('2.5 s4')),
    "untaught distractors ('pixel', 'dataset'); no explanation", 'taught distractors + explanation')
U.edit_content('2.5 s5', 'repeated s3 and the recap',
    heading='Details Give Direction',
    contentBody='"Make a picture!" could be anything.\n\n"Draw a friendly robot sitting in a mango tree, cartoon style" is much closer to what Chikoo imagined.')
U.replace('2.5 s6', builder('Build a clear prompt for Chikoo\'s poster.',
    'Draw a friendly robot in a mango tree', ['something', 'maybe', 'whatever'],
    'A clear prompt says what to make (a robot), what it is like (friendly) and where it is (in a mango tree).'),
    'stored as options/correctAnswer: renderer needs targetSentence/chipsCorrect (ungradable); no distractors',
    'renderer shape, distractor chips, explanation')
U.replace('2.5 s7', mcq('Chikoo changes "a robot" to "a robot wearing a raincoat". What happens?',
    'The picture changes to match', ['Nothing: the picture stays the same', 'The AI ignores the new words', 'The AI has to be retrained'],
    'The prompt steers the result, so new details in the prompt change what the AI makes. No retraining is needed.', S('2.5 s7')),
    'silly distractors', 'scenario + plausible distractors')
U.set_expl('2.5 s8', 'Simple, clear words work well. What matters is saying what you want, not using hard words.')
end('2.5 s10', 'You now know what a prompt is: the instruction that gives AI direction.')

# ---------------- 2.6 ----------------
U.edit_content('2.6 s1', 'scene never resolved',
    contentBody='Chikoo types "Draw a robot". He gets a scary metal giant. He wanted a small, friendly robot for a kids\' poster.')
U.replace('2.6 s3', mcq('Chikoo got a scary robot instead of a friendly one. What should he change?',
    'Add details: "small, friendly"', ['Type the same prompt again', 'Use longer, harder words', 'Remove the word "robot"'],
    'The AI can only follow details it is given. Adding "small" and "friendly" tells it what Chikoo imagined.', S('2.6 s3')),
    'opinion-flavoured stem; strawman distractors', 'scenario MCQ + explanation')
U.edit_content('2.6 s4', 'four parts in one sentence, no example prompt',
    contentBody='Chikoo\'s new prompt: "Draw a friendly robot in a mango tree, cartoon style, with no words in the picture."\n\nGoal: Draw\nSubject: a robot\nDetails: friendly, in a mango tree, cartoon style\nConstraint (a rule): no words in the picture')
U.replace('2.6 s5', match('Match each part of Chikoo\'s prompt.', [
    ('Goal', 'Draw'),
    ('Subject', 'a robot'),
    ('Details', 'friendly, in a mango tree'),
    ('Constraint', 'no words in the picture')],
    'The goal is the action, the subject is what it is about, details describe it, and a constraint is a rule the result must follow.'),
    'abstract parts hard to tell apart', 'matcher based on the example prompt')
U.replace('2.6 s6', cross_out('Cross out the prompt that is too vague.',
    ['Draw a blue robot walking on Mars.', 'Draw a small robot waving, cartoon style.', 'Draw a robot reading in a library.'],
    ['Robot.'],
    '"Robot." has no goal, details or constraint, so the AI has to guess everything else.', S('2.6 s6')),
    "negated 'least useful' stem; near-identical options", "'Cross out' convention with one clearly vague prompt")
U.replace('2.6 s7', builder('Minkuu wants a short, simple explanation. Build his prompt.',
    'Explain photosynthesis in three short sentences', ['long', 'maybe', 'paragraphs'],
    '"In three short sentences" is a constraint: it tells the AI exactly how long the answer should be.'),
    'stored as options/correctAnswer (ungradable); no distractors', 'renderer shape, one valid word order, distractors')
U.replace('2.6 s8', mcq('Which detail helps when asking AI to explain a difficult topic?',
    'Explain it for a beginner', ['Use as many big words as you can', 'Make it as long as possible', 'Explain it any way you like'],
    'Saying who the answer is for helps the AI pick simple words and examples.', S('2.6 s8')),
    'silly distractors', 'plausible distractors + explanation')
U.replace('2.6 s9', tf('A short prompt can be a good prompt if it is clear.', True,
    'Length doesn\'t make a prompt good. "List 5 volcano facts" is short but clear.'),
    "duplicate of 2.5 s8 ('always' trick)", 'new True statement + explanation')
U.replace('2.6 s10', mcq('Chikoo wants exactly 5 bullet points about volcanoes. Which prompt is best?',
    'List 5 volcano facts as bullet points', ['Tell me about volcanoes', 'Volcanoes, please, thank you', 'Write a lot about volcanoes'],
    'Only this prompt has a constraint ("5", "bullet points") that tells the AI the exact format.', S('2.6 s10')),
    "abstract answer 'A clear constraint'; silly options", 'concrete prompt wordings as options')
end('2.6 s12', 'You can now write a good prompt: a goal, a subject, useful details and constraints.')

# ---------------- 2.7 ----------------
U.edit_content('2.7 s1', '',
    contentBody='Chikoo asks the AI for a robot story twice, with the same prompt. In the first, the robot loves mangoes. In the second, it loves kites!')
U.edit_content('2.7 s2', "title promises 'why' but no reason given",
    heading='Why Do Answers Change?',
    contentBody='Remember lesson 2.3: at each step, several next tokens are likely. After "The robot loved...", "mangoes", "kites" and "music" could all fit, and the AI picks one, with a bit of chance.\n\nImage AIs start from random noise (lesson 2.4), and different noise gives a different picture.')
U.replace('2.7 s3', mcq('You ask AI twice for a story, using the same prompt. What can happen?',
    'The stories can be different', ['The second must be identical', 'The AI refuses to answer twice', 'Only the title can change'],
    'Because the AI picks among several likely tokens, the same prompt can lead to different stories.', S('2.7 s3')),
    "joke option ('computer must shut down')", 'plausible distractors + explanation')
U.edit_content('2.7 s4', "'output' never introduced",
    contentBody='The output is whatever the AI produces.\n\nVariation means a Generative AI system can produce different outputs for similar requests.')
U.replace('2.7 s5', fib('Different results from the same request are called [BLANK].', 'variation',
    ['training', 'error', 'prediction'],
    'Variation is the natural difference between outputs. It is not an error.', S('2.7 s5')),
    "untaught distractor 'classification'", 'taught distractors + explanation')
U.set_expl('2.7 s6', 'The prompt is what you ask, the output is what you get, variation is how outputs differ, and a constraint is a rule that narrows them.')
U.edit_content('2.7 s11', 'constraints first mentioned in the recap',
    contentBody='Generative AI can produce different results. Clear prompts and constraints narrow the choices, but some variation can still happen.')
U.insert_after('2.7 s6', content('Less Variation, Please',
    'Clear instructions and constraints narrow the choices the AI can make.\n\n"Write a story" can go anywhere. "Write a 3-line story about a robot who loves mangoes" varies much less.'),
    'that constraints reduce variation was never taught (only in the recap)', 'new teaching screen before s7')
U.replace('2.7 s7', mcq('Chikoo needs the AI to always reply in exactly 3 lines. What reduces the variation?',
    'Adding "in exactly 3 lines"', ['Asking the same thing again', 'Giving fewer details', 'Nothing can change it'],
    'A constraint like "in exactly 3 lines" narrows what the AI can produce, so the format stays the same.', S('2.7 s7')),
    'off-topic (format) with silly options', 'tied to variation + plausible options')
U.replace('2.7 s8', cross_out('Cross out the wrong reasons why AI answers can vary.',
    ['Several next tokens can fit', 'Images start from different noise'],
    ['The AI forgets its training each time', 'The AI is broken'],
    'Answers vary because of choices among likely tokens and different starting noise. The AI is not broken and keeps its training.', S('2.7 s8')),
    'negated stem; 3rd question on the same fact', "'why' question in cross-out convention")
U.replace('2.7 s9', tf('Clear instructions can make AI answers vary less.', True,
    'Clear instructions and constraints narrow the choices, so outputs become more alike, though some variation can remain.'),
    'compound statement hard to parse; no explanation', 'single clear statement + explanation')
U.replace('2.7 s10', mcq('Two pictures from the same prompt look slightly different. What does this show?',
    'Generation can vary', ['Each was copied from the web', 'One of the pictures is wrong', 'The AI was retrained in between'],
    'Different starting noise gives different pictures. Both can be correct answers to the same prompt.', S('2.7 s10')),
    "'AI ignored the prompt' is a real thing offered as wrong; silly options", 'plausible distractors + explanation')
end('2.7 s12', 'You now know why AI answers can change, and how clear prompts reduce it.')

# ---------------- 2.8 ----------------
U.edit_content('2.8 s1', 'wrong information never shown',
    contentBody='For the poster, the AI writes: "Mount Everest is 6,250 metres tall." It sounds very sure.\n\nBut Minkuu\'s geography book says 8,849 metres.')
U.edit_content('2.8 s3', "no example; 'make things up' may suggest lying",
    contentBody='Generative AI can produce information that sounds believable but is wrong. This is called a hallucination.\n\nThe AI is not lying. It doesn\'t know it is wrong.')
U.edit_content('2.8 s6', "the key 'why' arrived after 4 questions and did not link to 2.3",
    contentBody='Remember lesson 2.3: a language model builds answers by predicting likely next tokens. It is not looking facts up.\n\nSo a sentence can sound smooth and sure, and still be wrong.')
U.move_after('2.8 s2', '2.8 s3', 'question came before any teaching')
U.move_after('2.8 s6', '2.8 s3', "the 'why' screen now comes before the questions")
U.replace('2.8 s2', mcq('What is the problem with the AI\'s Everest answer?',
    'It sounds sure but is wrong', ['It is written too simply', 'It does not sound confident', 'It answered too quickly'],
    'The number is wrong even though the sentence sounds confident. That is a hallucination.', S('2.8 s2')),
    "absurd options ('It contains words')", 'moved after teaching; realistic options')
U.replace('2.8 s4', fib('A believable but wrong AI-generated answer is called a [BLANK].', 'hallucination',
    ['variation', 'prediction', 'constraint'],
    'A hallucination sounds real but is false. Variation is just a different, still-valid answer.', S('2.8 s4')),
    'untaught distractors; no explanation', 'taught distractors + explanation')
U.set_expl('2.8 s5', 'The AI sounded sure about Everest and was wrong. Confidence comes from how the text is written, not from checking facts.')
U.replace('2.8 s7', mcq('Why can an AI answer sound believable even when it is wrong?',
    'It predicts text, it doesn\'t check facts', ['It wanted to trick Minkuu', 'It looked up a bad website', 'Its prompt had a typo'],
    'The model writes what is likely to come next. Likely-sounding is not the same as true, and it has no wish to trick anyone.', S('2.8 s7')),
    'correct option longest and only hedged', 'equal-length plausible misconceptions + explanation')
U.replace('2.8 s8', cross_out('Cross out the bad habits with an important AI answer.',
    ['Check important facts', 'Compare with a trusted source'],
    ['Trust it because it sounds sure', 'Share it before checking'],
    'Sounding sure is not proof. Checking and comparing first stops a hallucination from spreading.', S('2.8 s8')),
    'negated stem', "'Cross out' convention, renderer shape")
U.replace('2.8 s9', mcq('Which AI answer most needs checking before Chikoo uses it?',
    'The height of Everest', ['Ideas for a poster title', 'A funny name for the robot', 'Colour ideas for the poster'],
    'Facts can be right or wrong, so they need checking. Creative ideas like titles and colours are suggestions, not facts.', S('2.8 s9')),
    'one wrong idea three times; same as 2.9 s3', 'application question: which answer is a fact')
end('2.8 s11', 'You can now spot why AI sometimes makes things up: confident is not the same as correct.')

# ---------------- 2.9 ----------------
U.edit_content('2.9 s1', "'an important topic' never named",
    contentBody='Minkuu burns his finger on the hot-glue gun while building the stall. He asks AI what to do. The answer sounds helpful, but this is about health, so Chikoo decides to check it.')
U.replace('2.9 s3', mcq('The AI says: "Put butter on a burn." What should Minkuu do?',
    'Check with an adult or first-aid guide', ['Try it: AI is usually right', 'Ask the AI again until it agrees', 'Share the tip with friends'],
    'Butter on a burn is a common myth; first-aid guides say cool running water. For health questions, check a trusted source or ask an adult.', S('2.9 s3')),
    'repeated 2.8 s9 with the same silly distractors', 'real scenario + plausible wrong habits')
U.edit_content('2.9 s4', "'look for strange claims' contradicted 2.8 (wrong answers sound normal)",
    contentBody='Read the answer carefully. Watch for missing sources, very exact numbers, or parts that disagree with each other.\n\nBut remember lesson 2.8: wrong answers often sound normal. So always check important facts, even when nothing looks strange.')
U.replace('2.9 s5', mcq('Which of these is a warning sign in an AI answer?',
    'No source for a big claim', ['It uses clear sentences', 'It sounds polite', 'It uses simple words'],
    'A big claim with nothing to back it up is worth checking. Clear, polite, simple writing says nothing about whether it is true.', S('2.9 s5')),
    "absurd options ('A normal word')", 'real warning sign vs. surface features')
U.edit_content('2.9 s6', 'no adult option; sources can be wrong too',
    contentBody="For important facts, compare the AI's answer with a trustworthy source such as an official website, a textbook, or a teacher or parent.\n\nSources can be wrong too, so for big decisions check more than one.")
U.replace('2.9 s7', match('Match each step with what Chikoo did for the Everest fact.', [
    ('Read carefully', 'Noticed it gave no source'),
    ('Find a source', 'Opened his geography book'),
    ('Compare', 'Saw 6,250 m vs 8,849 m'),
    ('Decide', "Used the book's number")],
    'These are the four checking steps, applied to the Everest mistake from lesson 2.8.'),
    'matcher and sequence covered the same four steps abstractly', 'applied to the Everest example + explanation')
U.replace('2.9 s8', seq('Put the fact-checking steps in order.',
    ['Read the AI answer', 'Find a reliable source', 'Compare the claim', 'Decide whether to use it'],
    'You can only compare once you have a source, and you can only decide after comparing.'),
    'string steps; no explanation', 'renderer shape + explanation')
U.replace('2.9 s9', mcq('AI gives you a health, legal or money claim. What is especially important?',
    'Check with a doctor, parent or teacher', ['Trust it if it sounds sure', 'Ask the AI to say it again', 'Find one website that agrees'],
    'Mistakes here can really hurt. A qualified person or trusted adult can check it properly; asking the AI again just repeats the guess.', S('2.9 s9')),
    "lopsided distractors; no 'parent/teacher' for this age", 'plausible options incl. trusted adult')
U.replace('2.9 s10', cross_out('Cross out the sources that are not reliable for checking a science fact.',
    ['A school textbook', 'An official science website'],
    ['A random comment online', 'The same AI, asked again'],
    'Textbooks and official sites are checked by experts. A random comment, or the same AI again, can repeat the same mistake.', S('2.9 s10')),
    'negated stem; duplicated 2.8 s8', 'new question about choosing sources')
U.replace('2.9 s11', tf('If two AI chatbots give the same answer, it must be true.', False,
    'Two AIs can make the same mistake. Check important facts with a reliable source, not another AI.'),
    'trivially True; no explanation', 'new False statement + explanation')
U.edit_content('2.9 s12', 'recap mnemonic differed from the 4 steps taught',
    heading='READ → FIND → COMPARE → DECIDE',
    contentBody='AI can help you with ideas and answers. For important information, read carefully, find a reliable source, compare, then decide.')
end('2.9 s13', "You can now check AI answers. Unit 2 complete! The science-fair poster is ready, with a checked Everest fact. Next, Jadoo shows Chikoo how language models read words.")

U.save()
print(len(U.log), 'changes')
import pickle; pickle.dump((U.log, U.audio_todo), open('log_unit2.pkl', 'wb'))
