"""Helpers to edit World 2 unit files by audit reference ("1.2 s6" = unit 1, lesson 2, screen 6 in the
ORIGINAL backup order). Screens are addressed by id, so inserts never shift later references.
Every question is written in the renderer's own shape, so the data works even before the app's
normalizer ships."""
import json, random, sys, copy, re, zlib
sys.stdout.reconfigure(encoding='utf-8')
ROOT = 'C:/Users/anshv/MR_Chikoo'
FIX = ROOT + '/world2-fix'
BACKUP = json.load(open(ROOT + '/world2-audit/BACKUP_world2_original.json', encoding='utf-8'))

REF = {}  # "1.2 s6" -> screen id
for u in BACKUP['units']:
    for li, l in enumerate(u['lessons'], 1):
        for si, s in enumerate(l['challenges'], 1):
            REF[f"{u['unitNumber']}.{li} s{si}"] = s['id']


class Unit:
    def __init__(self, n):
        self.n = n
        self.path = f'{FIX}/unit{n}.json'
        self.d = json.load(open(self.path, encoding='utf-8'))
        self.log = []  # (ref, what was wrong, what changed)
        self.audio_todo = []
        self.counter = {}

    # ---------- lookup ----------
    def lesson_of(self, ref):
        li = int(ref.split('.')[1].split(' ')[0])
        return self.d['lessons'][li - 1]

    def find(self, ref):
        sid = REF[ref] if ref in REF else ref
        for l in self.d['lessons']:
            for i, s in enumerate(l['challenges']):
                if s['id'] == sid:
                    return l, i, s
        raise KeyError(ref)

    def get(self, ref):
        return self.find(ref)[2]

    def note(self, ref, wrong, changed):
        self.log.append((ref, wrong, changed))

    def new_id(self, ref):
        key = ref.split(' ')[0].replace('.', '')
        self.counter[key] = self.counter.get(key, 0) + 1
        return f'scr_w2fix_{key}_{self.counter[key]}'

    # ---------- generic ----------
    def replace(self, ref, new, wrong='', changed=''):
        """Replace a screen's content, keeping its id."""
        l, i, old = self.find(ref)
        new = dict(new)
        new['id'] = old['id']
        l['challenges'][i] = new
        if wrong or changed:
            self.note(ref, wrong, changed)
        return new

    def insert_after(self, ref, new, wrong='', changed=''):
        l, i, _ = self.find(ref)
        new = dict(new)
        new['id'] = self.new_id(ref)
        l['challenges'].insert(i + 1, new)
        self.note(ref + ' (+new after)', wrong, changed)
        return new

    def insert_before(self, ref, new, wrong='', changed=''):
        l, i, _ = self.find(ref)
        new = dict(new)
        new['id'] = self.new_id(ref)
        l['challenges'].insert(i, new)
        self.note(ref + ' (+new before)', wrong, changed)
        return new

    def remove(self, ref, wrong='', changed='removed'):
        l, i, _ = self.find(ref)
        del l['challenges'][i]
        self.note(ref, wrong, changed)

    def move_after(self, ref, after_ref, why=''):
        l, i, s = self.find(ref)
        del l['challenges'][i]
        l2, j, _ = self.find(after_ref)
        l2['challenges'].insert(j + 1, s)
        self.note(ref, why, f'moved after {after_ref}')

    def set_expl(self, ref, text, wrong='no explanation'):
        s = self.get(ref)
        old = s.get('explanation')
        drop_expl_extras(s)
        s['explanation'] = expl(text)
        self.note(ref, wrong, 'explanation: ' + text)
        if isinstance(old, dict) and (old.get('audioUrl')):
            self.audio_todo.append(ref + ' explanation')

    # ---------- content screens ----------
    def edit_content(self, ref, wrong='', **kw):
        s = self.get(ref)
        inner = 'visualLessonScreen' if s['type'] == 'visual_lesson_screen' else 'contentScreen'
        for k, v in kw.items():
            if k in ('dialogue', 'character', 'celebrationText', 'xpReward'):
                s[k] = v
                continue
            s[k] = v
            s.setdefault(inner, {})[k] = v
        if 'audioNarrations' in s:
            s.pop('audioNarrations')
            self.audio_todo.append(ref + ' narration')
        self.note(ref, wrong, 'text: ' + ' | '.join(f'{k}={v!r}' for k, v in kw.items()))
        return s

    def save(self):
        for l in self.d['lessons']:
            for s in l['challenges']:
                if s['type'] == 'c9_true_false' and isinstance(s.get('correctAnswer'), str):
                    s['correctAnswer'] = s['correctAnswer'].strip().lower()
        json.dump(self.d, open(self.path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def drop_expl_extras(s):
    for k in list(s):
        if k.startswith('explanation_'):
            s.pop(k)


def expl(text):
    return {'text': text, 'audioUrl': '', 'audioDuration': 0}


def _shuffled(sid, items):
    items = list(items)
    random.Random('w2fix:' + sid).shuffle(items)
    return items


def content(heading, body, badge='CORE CONCEPT', subheading=''):
    inner = {'badge': badge, 'quote': '', 'heading': heading, 'mediaUrl': '', 'subheading': subheading,
             'contentBody': body, 'quoteAuthor': '', 'highlightBox': '', 'bottomMessage': ''}
    return {'type': 'content_screen', 'badge': badge, 'heading': heading, 'subheading': subheading,
            'contentBody': body, 'contentScreen': inner}


def story(heading, body, dialogue='', character='Chikoo'):
    inner = {'badge': '🎬 Visual Story', 'quote': '', 'heading': heading, 'mediaUrl': '', 'subheading': '',
             'contentBody': body, 'quoteAuthor': '', 'highlightBox': '', 'bottomMessage': ''}
    s = {'type': 'visual_lesson_screen', 'heading': heading, 'contentBody': body, 'visualLessonScreen': inner}
    if dialogue:
        s['dialogue'] = dialogue
        s['character'] = character
    return s


def mcq(question, correct, wrongs, explanation, sid='x'):
    return {'type': 'c1_multiple_choice', 'question': question,
            'options': _shuffled(sid + question, [correct] + list(wrongs)),
            'correctAnswer': correct, 'explanation': expl(explanation)}


def fib(question, correct, wrongs, explanation, sid='x'):
    assert question.count('[BLANK]') == 1, question
    return {'type': 'c2_fill_in_blank', 'question': question,
            'options': _shuffled(sid + question, [correct] + list(wrongs)),
            'correctAnswer': correct, 'explanation': expl(explanation)}


def tf(statement, answer, explanation):
    return {'type': 'c9_true_false', 'question': statement, 'options': ['True', 'False'],
            'correctAnswer': 'true' if answer else 'false', 'explanation': expl(explanation)}


def match(question, pairs, explanation):
    return {'type': 'c4_concept_matcher', 'question': question,
            'pairs': [{'left': a, 'right': b} for a, b in pairs], 'explanation': expl(explanation)}


def seq(question, steps, explanation):
    return {'type': 'c7_sequence_builder', 'question': question,
            'steps': [{'id': f'step_{i}', 'text': t} for i, t in enumerate(steps)],
            'correctOrder': [f'step_{i}' for i in range(len(steps))], 'explanation': expl(explanation)}


def timeline(question, steps, explanation):
    return {'type': 'c6_timeline_sort', 'question': question, 'items': list(steps),
            'correctOrder': list(range(len(steps))), 'explanation': expl(explanation)}


def bucket(question, buckets, items, explanation, sid='x'):
    """buckets: [label,...]; items: [(text, label), ...]. Stored in the renderer's own shape."""
    bids = {b: f'b{i}' for i, b in enumerate(buckets)}
    its = [{'id': f'item_{i}', 'text': t, 'correct_bucket': bids[b]} for i, (t, b) in enumerate(items)]
    return {'type': 'c5_bucket_sort', 'question': question,
            'buckets': [{'id': bids[b], 'label': b} for b in buckets],
            'items': _shuffled(sid + question, its), 'explanation': expl(explanation)}


def cross_out(question, keep, cross, explanation, sid='x'):
    assert question.startswith('Cross out '), question
    opts = [{'text': t, 'isCorrect': True} for t in keep] + [{'text': t, 'isCorrect': False} for t in cross]
    opts = _shuffled(sid + question, opts)
    for i, o in enumerate(opts):
        o['id'] = f'opt_w2fix_{zlib.crc32((sid + question).encode()) % 10**6}_{i}'
    opts = [{'id': o['id'], 'text': o['text'], 'isCorrect': o['isCorrect']} for o in opts]
    return {'type': 'c16_eliminate_wrong', 'question': question, 'options': opts, 'explanation': expl(explanation)}


def builder(question, sentence, distractors, explanation):
    return {'type': 'c3_sentence_builder', 'question': question, 'targetSentence': sentence,
            'chipsCorrect': sentence.split(' '), 'chipsDistractor': list(distractors),
            'explanation': expl(explanation)}


def diagram(question, steps, missing_index, wrongs, explanation, sid='x'):
    st = [{'id': f'd{i}', 'text': t, **({'isMissing': True} if i == missing_index else {})} for i, t in enumerate(steps)]
    correct = steps[missing_index]
    return {'type': 'c15_drag_complete_diagram', 'question': question, 'steps': st,
            'options': _shuffled(sid + question, [correct] + list(wrongs)), 'correctAnswer': correct,
            'explanation': expl(explanation)}
