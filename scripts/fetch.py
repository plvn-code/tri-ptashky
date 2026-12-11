"""Download Instagram images listed in research/ig.json into research/raw/<code>_<i>.jpg.
usage: fetch.py [covers|<code> <code> ...]"""
import json, sys, os, concurrent.futures as cf, urllib.request
R = os.path.join(os.path.dirname(__file__), '..', 'research')
d = {p['code']: p for p in json.load(open(os.path.join(R, 'ig.json')))}
os.makedirs(os.path.join(R, 'raw'), exist_ok=True)
jobs = []
args = sys.argv[1:]
if args == ['covers']:
    for c, p in d.items(): jobs.append((c, 0, p['imgs'][0]['u']))
else:
    for c in args:
        for i, im in enumerate(d[c]['imgs']): jobs.append((c, i, im['u']))
def get(j):
    c, i, u = j
    f = os.path.join(R, 'raw', f'{c}_{i}.jpg')
    if os.path.exists(f): return
    for attempt in range(3):
        try:
            req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as r: open(f, 'wb').write(r.read())
            return
        except Exception as e:
            err = e
    print('FAILED', c, i, err)
with cf.ThreadPoolExecutor(12) as ex:
    for j, r in zip(jobs, ex.map(lambda j: (get(j), None)[1] if True else None, jobs)): pass
print(len(jobs), 'jobs')
