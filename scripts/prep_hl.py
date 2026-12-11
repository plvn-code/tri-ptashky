"""Prepare research/raw for build.py: copy the story photos used in catalog.py from research/hl, and replace reel frames
of catalog.DETEXT reels with caption-free versions (scripts/detext.py → research/clean).
usage: ~/Desktop/nudes/research/.venv/bin/python -I scripts/prep_hl.py"""
import os, re, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
import catalog  # noqa: E402
R = os.path.join(ROOT, 'research')
ids = {x for p in catalog.PRODUCTS for c in p['colors'] for x in c[-1]} | set(catalog.ED) | set(getattr(catalog, "EXTRA_P", [])) | {c[3] for c in catalog.CATS}
hl = sorted(i for i in ids if re.match(r'^(wed|eve|maids|info)_\d{3}$', i))
for i in hl:
    dst = f'{R}/raw/{i}.jpg'
    if not os.path.exists(dst): shutil.copy(f'{R}/hl/{i}.jpg', dst)
frames = sorted(i for i in ids if '_f' in i and i.rsplit('_f', 1)[0] in catalog.DETEXT)
todo = [f for f in frames if not os.path.exists(f'{R}/clean/{f}.jpg')]
if todo:
    subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'scripts', 'detext.py'), *todo], check=True)
# keep the originals (neighbour frames are needed to detect captions) — build.py reads research/raw, so swap in a copy
os.makedirs(f'{R}/raw_orig', exist_ok=True)
for f in frames:
    o = f'{R}/raw_orig/{f}.jpg'
    if not os.path.exists(o): shutil.copy(f'{R}/raw/{f}.jpg', o)
    shutil.copy(f'{R}/clean/{f}.jpg', f'{R}/raw/{f}.jpg')
print(len(hl), 'story photos,', len(frames), 'cleaned frames')
