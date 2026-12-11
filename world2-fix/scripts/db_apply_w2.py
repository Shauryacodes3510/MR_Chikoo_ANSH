"""Write fixed World 2 back to Supabase by id: lessons (challenges, description) and module titles.
Usage: python -I db_apply_w2.py <path to .env> [--apply]
Without --apply it is a dry run (GET only). Every row is first compared with the backup; a row that
changed since the backup (e.g. edited in the admin panel) is SKIPPED, never overwritten.
module.description (lesson-order metadata) and all ids are never sent."""
import json, sys, os, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
env_path = sys.argv[1]
apply = '--apply' in sys.argv
env = {}
for line in open(env_path, encoding='utf-8'):
    line = line.strip()
    if '=' in line and not line.startswith('#'):
        k, v = line.split('=', 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
url = env['VITE_SUPABASE_URL'].rstrip('/')
key = env['SUPABASE_SERVICE_ROLE_KEY']
H = {'apikey': key, 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'}


def call(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode('utf-8') if body is not None else None
    req = urllib.request.Request(url + '/rest/v1/' + path, data=data, method=method,
                                 headers={**H, 'Prefer': 'return=representation'})
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read().decode('utf-8') or 'null')


backup = json.load(open(f'{ROOT}/world2-audit/BACKUP_world2_original.json', encoding='utf-8'))
changed = skipped = 0
for bu in backup['units']:
    n = bu['unitNumber']
    unit = json.load(open(f'{ROOT}/world2-fix/unit{n}.json', encoding='utf-8'))
    m, bm = unit['module'], bu['module']
    assert m['id'] == bm['id'] and m['description'] == bm['description']
    live = call('GET', f'modules?select=id,title,description&id=eq.{m["id"]}')[0]
    if live['title'] != bm['title'] or live['description'] != bm['description']:
        print(f'!! module {m["id"]}: live row changed since backup, SKIPPING')
        skipped += 1
    elif m['title'] != bm['title']:
        changed += 1
        print(f'{"APPLY" if apply else "would update"} module {m["id"]}: title {bm["title"]!r} -> {m["title"]!r}')
        if apply:
            res = call('PATCH', f'modules?id=eq.{m["id"]}', {'title': m['title']})
            assert res and res[0]['id'] == m['id']
    for l, bl in zip(unit['lessons'], bu['lessons']):
        assert l['id'] == bl['id']
        live = call('GET', f'lessons?select=id,challenges,description&id=eq.{l["id"]}')[0]
        if live['challenges'] != bl['challenges'] or (live['description'] or '') != (bl['description'] or ''):
            print(f'!! {l["id"]} {l["title"]}: live row changed since backup, SKIPPING (re-pull and redo)')
            skipped += 1
            continue
        patch = {}
        if l['challenges'] != bl['challenges']:
            patch['challenges'] = l['challenges']
        if (l.get('description') or '') != (bl.get('description') or ''):
            patch['description'] = l['description']
        if not patch:
            continue
        changed += 1
        print(f'{"APPLY" if apply else "would update"} {l["id"]} {l["title"]}: {", ".join(patch)} '
              f'({len(bl["challenges"])}->{len(l["challenges"])} screens)')
        if apply:
            res = call('PATCH', f'lessons?id=eq.{l["id"]}', patch)
            assert res and res[0]['id'] == l['id'], f'update failed for {l["id"]}'
print(f'{"updated" if apply else "would update"} {changed} rows; skipped {skipped}')
