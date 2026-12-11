"""Second pass across all units: True/False balance without absolute-word giveaways, and correct
options that are no longer obviously the longest. Runs after fix_unit1..4."""
import sys, os, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w2lib import *

def find_by_id(sid):
    for n in range(1, 5):
        for li, l in enumerate(UNITS[n].d['lessons'], 1):
            for s in l['challenges']:
                if s['id'] == sid:
                    return UNITS[n], f'{n}.{li}', s
    raise KeyError(sid)

UNITS = {n: Unit(n) for n in range(1, 5)}
for n in UNITS:
    UNITS[n].log, UNITS[n].audio_todo = pickle.load(open(f'log_unit{n}.pkl', 'rb'))

def tf_set(sid, statement, answer, explanation, why):
    u, loc, s = find_by_id(sid)
    s['question'] = statement
    s['correctAnswer'] = 'true' if answer else 'false'
    s['explanation'] = expl(explanation)
    u.note(f'{loc} [{sid}]', why, f'T/F -> {statement!r} = {answer}')

def opts(sid, swaps, why='correct option was clearly the longest'):
    u, loc, s = find_by_id(sid)
    for old, new in swaps.items():
        i = s['options'].index(old)
        s['options'][i] = new
        if s['correctAnswer'] == old:
            s['correctAnswer'] = new
    u.note(f'{loc} [{sid}]', why, 'options: ' + '; '.join(f'{a!r} -> {b!r}' for a, b in swaps.items()))

ABS = 'T/F leaned False (19 vs 11) and False items used absolute words'
tf_set('scr_1790467913166_n1h2w', 'Generative AI can create images, audio and code, not just text.', True,
       'Text is only one kind of output. Image, audio, video and code generators exist too.', ABS)
tf_set('scr_1790467913367_9xf7j', 'A language model builds its answer one token at a time.', True,
       'It reads the text so far, predicts the next token, adds it, and repeats until the answer is done.', ABS)
tf_set('scr_1790467913566_el3kb', 'Simple, everyday words can make a good prompt.', True,
       'A prompt works well when it is clear about what you want. Hard words are not needed.', ABS)
tf_set('scr_1790468538409_thf8h', 'Words with similar meanings usually get embeddings that are close together.', True,
       'That is the whole idea of the map of meaning: cat and dog are close, car is far away.', ABS)
tf_set('scr_1790467913468_cnb8h', 'Diffusion is one of several ways AI can make images.', True,
       'Many image AIs use diffusion, but not all of them. Different systems can use different methods.', ABS)
tf_set('scr_1790468628409_aw114', 'Even with the right chunk in its context, a model can still give a wrong answer.', True,
       'The model can misread the chunk or add made-up details, so important answers still need checking.', ABS)
tf_set('scr_1790467313492_ho5qt', 'A model is trained again each time it makes a prediction.', False,
       'Training happens first. After that, the model can make prediction after prediction using what it already learned.', 'absolute wording')
tf_set('scr_1790467313793_ra6kb', 'Adding more photos with wrong labels will fix a data-quality problem.', False,
       'More data with the same problems keeps the problems. Fixing labels, gaps and copies matters more than size.', 'absolute wording')
tf_set('scr_1790467313994_asf03', 'If two groups get different scores, the scores already tell us why.', False,
       'A difference tells us where to look, not why. We still need to investigate the data, the model and the testing.', 'absolute wording')
tf_set('scr_1790467913863_wmuqg', 'A confident-sounding AI answer is a sign that it is correct.', False,
       'The AI sounded sure about Everest and was wrong. Confidence comes from how the text is written, not from checking facts.', 'absolute wording')
tf_set('scr_1790467913969_oimmx', 'If two AI chatbots give the same answer, you can skip checking it.', False,
       'Two AIs can make the same mistake. Check important facts with a reliable source, not another AI.', 'absolute wording')
tf_set('scr_1790468538110_133q7', 'In "river bank" and "bank account", the word "bank" has the same meaning.', False,
       'The words around "bank" change its meaning: land beside a river in one, a place for money in the other.', 'absolute wording')
tf_set('scr_1790468538308_xjni4', '[255, 200, 0] and [0, 200, 255] stand for the same colour.', False,
       'Each position has a meaning. [255, 200, 0] is mango yellow, but [0, 200, 255] is sky blue.', 'absolute wording')
tf_set('scr_1790468538509_hfap1', '"The dog bit the man" and "The man bit the dog" mean the same thing.', False,
       'They use exactly the same words, but the order changes who bit whom. Shared words do not guarantee shared meaning.', 'absolute wording')
tf_set('scr_1790468628206_5qyn2', "If an answer has a citation, you don't need to check it.", False,
       'The cited source might be out of date, or the AI might misread it. A citation helps you check; it does not replace checking.', 'absolute wording')

opts('scr_1790467313290_arp3e', {'The exact look of each photo': 'The exact look of each single photo'})
opts('scr_1790467313484_ji43k', {'The label stored with a photo': 'The labels stored with the training photos'})
opts('scr_1790467313783_tur7u', {'How correct and useful the data is': 'How correct and useful it is', 'How much data there is': 'How much data there is in total'})
opts('scr_1790467313983_1bs20', {'To compare how it works for each group': 'To compare results for each group', 'To get one overall score': 'To get one score for the whole app'})
opts('scr_1790467913266_uib2g', {'One of them is broken': 'One of them is broken and needs fixing'})
opts('scr_1790467913467_kyarc', {'The AI copied two photos': 'The AI copied two different photos'})
opts('scr_1790467913661_bqy91', {'Use longer, harder words': 'Use longer and more difficult words'})
opts('scr_1790467913668_k8zcc', {'Write a lot about volcanoes': 'Please write a lot about volcanoes for me'})
opts('scr_1790467913865_v0pi6', {"It predicts text, it doesn't check facts": 'It predicts text, not facts', 'It looked up a bad website': 'It looked up a wrong website'})
opts('scr_1790467913961_6v969', {'Try it: AI is usually right': 'Try it now, because AI is usually right'})
opts('scr_1790467913967_4l754', {'Find one website that agrees': 'Find one website that agrees with the AI'})
opts('scr_1790468538203_yvn6m', {'How much text it can consider at once': 'How much text it can use at once', 'Where it stores answers forever': 'Where it stores every answer forever'})
opts('scr_1790468538211_fhc7h', {'Ask her to remember it forever': 'Ask her to remember the book forever'})
opts('scr_1790468538403_tz2jd', {'A vector that represents meaning': 'A vector that captures meaning', "A list of a word's letters": 'A list of the letters in a word'})
opts('scr_1790468627901_2mnf3', {'They find chunks with similar meaning': 'They find similar-meaning chunks', 'They match exact words only': 'They match the exact words only'})
opts('scr_1790468628001_lly0d', {'Storing the full chat history': 'Storing the full chat history forever'})
opts('scr_1790468628007_67rb2', {'Split the handbook into chunks': 'Split the handbook into small chunks', 'Write a friendly reply': 'Write a friendly reply to Chikoo'})
opts('scr_1790468628400_dvpwv', {'How politely he asked': 'How politely Minkuu asked the question'})
opts('scr_1790468628505_65g5r', {'Sports shoes are fine on Fridays': 'Sports shoes are fine on Fridays, I believe'})

for n, u in UNITS.items():
    u.save()
    pickle.dump((u.log, u.audio_todo), open(f'log_unit{n}.pkl', 'wb'))
print('balance pass done')
