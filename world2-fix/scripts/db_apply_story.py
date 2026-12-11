"""Round 2: write lesson challenges that changed since world2-fix/live_v1 (the state written on 11 Dec).
Each live row must still equal live_v1, else it is SKIPPED. Usage: python -I db_apply_story.py <.env> [--apply]"""
import json, sys, os, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
env = {}
for line in open(sys.argv[1], encoding='utf-8'):
    line = line.strip()
    if '=' in line and not line.startswith('#'):
        k, v = line.split('=', 1); env[k.strip()] = v.strip().strip('"').strip("'")
apply = '--apply' in sys.argv
url = env['VITE_SUPABASE_URL'].rstrip('/'); key = env['SUPABASE_SERVICE_ROLE_KEY']
H = {'apikey': key, 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'Prefer': 'return=representation'}
def call(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode('utf-8') if body is not None else None
    with urllib.request.urlopen(urllib.request.Request(url + '/rest/v1/' + path, data=data, method=method, headers=H)) as r:
        return json.loads(r.read().decode('utf-8') or 'null')
changed = skipped = 0
for n in range(1, 5):
    new = json.load(open(f'{ROOT}/unit{n}.json', encoding='utf-8'))
    old = json.load(open(f'{ROOT}/live_v1/unit{n}.json', encoding='utf-8'))
    for l, ol in zip(new['lessons'], old['lessons']):
        assert l['id'] == ol['id']
        if l['challenges'] == ol['challenges']: continue
        live = call('GET', f'lessons?select=challenges&id=eq.{l["id"]}')[0]
        if live['challenges'] != ol['challenges']:
            print(f'!! {l["id"]} {l["title"]}: live row changed since last write, SKIPPING'); skipped += 1; continue
        changed += 1
        print(f'{"APPLY" if apply else "would update"} {l["id"]} {l["title"]} ({len(ol["challenges"])}->{len(l["challenges"])} screens)')
        if apply:
            res = call('PATCH', f'lessons?id=eq.{l["id"]}', {'challenges': l['challenges']})
            assert res and res[0]['id'] == l['id']
print(f'{"updated" if apply else "would update"} {changed} rows; skipped {skipped}')
