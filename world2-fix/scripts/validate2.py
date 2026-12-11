"""Validate World 2 work files against the renderer's shapes and the backup ids.
Usage: python -I validate2.py [unitN ...]"""
import json, sys, re, collections
sys.stdout.reconfigure(encoding='utf-8')
ROOT = 'C:/Users/anshv/MR_Chikoo'
only = set(sys.argv[1:])
backup = json.load(open(ROOT + '/world2-audit/BACKUP_world2_original.json', encoding='utf-8'))
JUNK = {'', '_', 'next', 'none', 'null', 'undefined'}
JOKES = r'\b(keyboard|wallpaper|pixels?|recipe|mouse|font|football|pizza|movie names?|shoe|battery|password|button|colorful)\b'
BANNED = [r'Aibo', r'\bMinku\b', r'\bMiknu\b', r'शिव्या', r'Arey yaar']
errors, warns = [], []
ids = collections.Counter()
err = lambda loc, m: errors.append(f'{loc}: {m}')
warn = lambda loc, m: warns.append(f'{loc}: {m}')
txt = lambda v: v.strip() if isinstance(v, str) else ''

for bu in backup['units']:
    n = bu['unitNumber']
    name = f'unit{n}'
    if only and name not in only:
        continue
    unit = json.load(open(f'{ROOT}/world2-fix/{name}.json', encoding='utf-8'))
    # ids vs backup
    if unit['module']['id'] != bu['module']['id'] or unit['module']['description'] != bu['module']['description']:
        err(name, 'module id/description changed')
    if [l['id'] for l in unit['lessons']] != [l['id'] for l in bu['lessons']]:
        err(name, 'lesson ids/order changed')
    blob = json.dumps(unit, ensure_ascii=False)
    for t in BANNED:
        if re.search(t, blob):
            err(name, f'banned text /{t}/')
    for li, (l, bl) in enumerate(zip(unit['lessons'], bu['lessons']), 1):
        now_ids = {s['id'] for s in l['challenges']}
        for s in bl['challenges']:
            if s['id'] not in now_ids:
                warn(f'{n}.{li}', f'backup screen {s["id"]} ({s["type"]}) no longer in lesson')
        prev_q = None
        for si, s in enumerate(l['challenges'], 1):
            loc = f'{n}.{li} #{si} ({s.get("type")}) [{s.get("id")}]'
            ids[s.get('id')] += 1
            t = s.get('type')
            if t in ('content_screen', 'visual_lesson_screen'):
                inner = s.get('contentScreen') if t == 'content_screen' else s.get('visualLessonScreen')
                inner = inner or {}
                if txt(inner.get('heading')).lower() in JUNK: err(loc, 'heading empty')
                if txt(inner.get('contentBody')).lower() in JUNK: err(loc, 'contentBody empty')
                for k in ('heading', 'contentBody', 'subheading'):
                    if k in s and s.get(k) != inner.get(k): err(loc, f'top-level {k} != inner {k}')
                continue
            e = s.get('explanation')
            et = e.get('text') if isinstance(e, dict) else e
            if not txt(et): err(loc, 'no explanation')
            q = txt(s.get('question'))
            if not q: err(loc, 'no question text')
            opts = s.get('options')
            if t == 'c1_multiple_choice' or t == 'c2_fill_in_blank':
                if t == 'c2_fill_in_blank' and q.count('[BLANK]') != 1: err(loc, 'needs exactly one [BLANK]')
                if not opts or any(not isinstance(o, str) for o in opts): err(loc, 'options must be strings')
                elif s.get('correctAnswer') not in opts: err(loc, 'correctAnswer not in options')
                else:
                    if len({o.lower() for o in opts}) != len(opts): err(loc, 'duplicate options')
                    ca = s['correctAnswer']; others = [o for o in opts if o != ca]
                    if others and len(ca) > 1.6 * max(len(o) for o in others) and len(ca) > 25:
                        warn(loc, f'correct option much longer than others: {ca!r}')
                    for o in others:
                        if re.search(JOKES, o, re.I): warn(loc, f'joke distractor? {o!r}')
            elif t == 'c3_sentence_builder':
                ts, cc = txt(s.get('targetSentence')), s.get('chipsCorrect') or []
                if not ts or ' '.join(cc) != ts: err(loc, 'chipsCorrect must join to targetSentence')
                if not s.get('chipsDistractor'): warn(loc, 'no distractor chips')
            elif t == 'c4_concept_matcher':
                p = s.get('pairs') or []
                if not 2 <= len(p) <= 5 or any(not txt(x.get('left')) or not txt(x.get('right')) for x in p): err(loc, 'bad pairs')
            elif t == 'c5_bucket_sort':
                b = s.get('buckets') or []; it = s.get('items') or []
                if any(not isinstance(x, dict) or not x.get('id') or not x.get('label') for x in b): err(loc, 'buckets must be {id,label}')
                bids = {x.get('id') for x in b if isinstance(x, dict)}
                if any(not isinstance(x, dict) or not x.get('id') or not txt(x.get('text')) or x.get('correct_bucket') not in bids for x in it):
                    err(loc, 'items must be {id,text,correct_bucket in bucket ids}')
                used = {x.get('correct_bucket') for x in it if isinstance(x, dict)}
                if bids - used: warn(loc, 'a bucket has no items')
            elif t in ('c6_timeline_sort',):
                it = s.get('items') or []
                if len(it) < 3 or sorted(s.get('correctOrder') or []) != list(range(len(it))): err(loc, 'timeline: items + correctOrder indexes')
            elif t == 'c7_sequence_builder':
                st = s.get('steps') or []
                if any(not isinstance(x, dict) or not x.get('id') or not txt(x.get('text')) for x in st): err(loc, 'steps must be {id,text}')
                elif sorted(s.get('correctOrder') or []) != sorted(x['id'] for x in st): err(loc, 'correctOrder must list step ids')
            elif t == 'c9_true_false':
                if s.get('correctAnswer') not in ('true', 'false'): err(loc, 'correctAnswer must be "true"/"false"')
            elif t == 'c10_swipe_left_right':
                if s.get('correctAnswer') not in ('true', 'false') or s.get('cards'): err(loc, 'swipe: one statement + correctAnswer true/false, no cards')
            elif t == 'c15_drag_complete_diagram':
                st = s.get('steps') or []
                if not st or sum(1 for x in st if x.get('isMissing')) != 1 or s.get('correctAnswer') not in (opts or []):
                    err(loc, 'c15: steps with one isMissing, options, correctAnswer in options')
            elif t == 'c16_eliminate_wrong':
                if not opts or any(not isinstance(o, dict) or not o.get('id') or not txt(o.get('text')) for o in opts):
                    err(loc, 'c16 options must be {id,text,isCorrect}')
                else:
                    if not any(o.get('isCorrect') is True for o in opts) or not any(o.get('isCorrect') is False for o in opts):
                        err(loc, 'c16 needs keepers and cross-outs')
                if not q.startswith('Cross out '): err(loc, 'c16 question must start "Cross out "')
                if 'correctAnswer' in s: err(loc, 'c16 must not have correctAnswer')
            else:
                err(loc, 'unknown type')
for k, v in ids.items():
    if v > 1: err('ids', f'duplicate screen id {k} x{v}')
print(f'ERRORS: {len(errors)}')
for x in errors: print('  E', x)
print(f'WARNINGS: {len(warns)}')
for x in warns: print('  W', x)
