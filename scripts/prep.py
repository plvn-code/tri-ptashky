"""~/Desktop/_ig/<name>.json (scraped profile) → research/ig.json, vids.json, profile.json, posts.txt
Keeps posts since CUT (default 2026-09-01). usage: prep.py <name> [YYYY-MM-DD]"""
import json, os, sys, datetime as dt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, 'research'); os.makedirs(R, exist_ok=True)
name = sys.argv[1]
cut = dt.datetime.fromisoformat(sys.argv[2] if len(sys.argv) > 2 else '2026-09-01').replace(tzinfo=dt.timezone.utc).timestamp()
d = json.load(open(os.path.expanduser(f'~/Desktop/_ig/{name}.json')))
if isinstance(d, str):
    d = json.loads(d)
posts = [p for p in d['posts'] if p['t'] >= cut]
json.dump(posts, open(f'{R}/ig.json', 'w'), ensure_ascii=False, indent=1)
vids = {}
for p in posts:
    for i, im in enumerate(p['imgs']):
        if im.get('vu'):
            vids[p['code'] if len(p['imgs']) == 1 else f"{p['code']}_{i}"] = [{'u': im['vu']}]
json.dump(vids, open(f'{R}/vids.json', 'w'), indent=1)
json.dump({k: d[k] for k in ('user', 'meta', 'prof', 'hl')}, open(f'{R}/profile.json', 'w'), ensure_ascii=False, indent=1)
with open(f'{R}/posts.txt', 'w') as f:
    for p in posts:
        day = dt.datetime.fromtimestamp(p['t'], dt.timezone.utc).strftime('%Y-%m-%d')
        kind = 'REEL' if p.get('product') == 'clips' else f"{len(p['imgs'])}img"
        cap = ' '.join(p['cap'].split())
        f.write(f"{day} {p['code']} {kind}: {cap[:700]}\n")
print(len(posts), 'posts,', len(vids), 'videos')
