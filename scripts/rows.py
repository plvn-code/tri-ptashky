"""Contact sheets: one row per post (cover _0 + frames _f0.._f9). usage: rows.py <name> <code>..."""
import os, sys
from PIL import Image, ImageDraw
R = 'research'; W, H, ROWS = 128, 228, 10
codes = sys.argv[2:]; out = sys.argv[1]
os.makedirs(f'{R}/sheets', exist_ok=True)
for k in range(0, len(codes), ROWS):
    chunk = codes[k:k+ROWS]
    S = Image.new('RGB', (11*W + 4, len(chunk)*(H+14)), 'white'); dr = ImageDraw.Draw(S)
    for r, c in enumerate(chunk):
        for i, n in enumerate(['0'] + [f'f{j}' for j in range(10)]):
            f = f'{R}/raw/{c}_{n}.jpg'
            if not os.path.exists(f): continue
            im = Image.open(f).convert('RGB'); im.thumbnail((W-2, H))
            S.paste(im, (i*W + (W-im.width)//2, r*(H+14)))
        dr.text((3, r*(H+14)+H+1), c + '   0 | f0 f1 f2 f3 f4 f5 f6 f7 f8 f9', fill='black')
    S.save(f'{R}/sheets/{out}_{k//ROWS:02d}.jpg', quality=78)
print('ok')
