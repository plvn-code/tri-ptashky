"""Contact sheet of post covers (research/raw/<code>_0.jpg), 8 per row, labelled with the code.
usage: covers.py <name> [code …]   (no codes → all posts in research/ig.json order)"""
import json, os, sys
from PIL import Image, ImageDraw
R = 'research'; W, H, COLS = 170, 260, 8
codes = sys.argv[2:] or [p['code'] for p in json.load(open(f'{R}/ig.json'))]
os.makedirs(f'{R}/sheets', exist_ok=True)
PER = COLS * 5
for k in range(0, len(codes), PER):
    chunk = codes[k:k + PER]
    rows = (len(chunk) + COLS - 1) // COLS
    S = Image.new('RGB', (COLS * W, rows * (H + 16)), 'white'); dr = ImageDraw.Draw(S)
    for i, c in enumerate(chunk):
        f = f'{R}/raw/{c}_0.jpg'
        x, y = (i % COLS) * W, (i // COLS) * (H + 16)
        if os.path.exists(f):
            im = Image.open(f).convert('RGB'); im.thumbnail((W - 4, H))
            S.paste(im, (x + (W - im.width) // 2, y))
        dr.text((x + 3, y + H + 2), c, fill='black')
    S.save(f'{R}/sheets/{sys.argv[1]}_{k // PER:02d}.jpg', quality=80)
print((len(codes) + PER - 1) // PER, 'sheets')
