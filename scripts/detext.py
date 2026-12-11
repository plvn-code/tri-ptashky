"""Remove burned-in reel captions: white glyphs that stay put between neighbouring frames while the scene moves.
usage: detext.py <code>_f<k> ...  → research/clean/<code>_f<k>.jpg (+ research/clean/_mask_<...>.png with --debug)"""
import os, sys
import numpy as np, cv2
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'research')
DEBUG = '--debug' in sys.argv
def load(code, k):
    for d in ('raw_orig', 'raw'):  # prep_hl.py swaps cleaned frames into raw; the originals stay in raw_orig
        p = f'{R}/{d}/{code}_f{k}.jpg'
        if os.path.exists(p): return cv2.imread(p)
    return None
def white(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    return (hsv[..., 2] > 200) & (hsv[..., 1] < 45)
def mask_for(code, k):
    im = load(code, k); H, W = im.shape[:2]
    wk = white(im)
    stat = np.zeros((H, W), bool); anystat = np.zeros((H, W), bool)
    for j in range(10):
        if j == k: continue
        o = load(code, j)
        if o is None: continue
        same = (np.abs(im.astype(int) - o.astype(int)).max(2) < 18) & white(o) & wk
        # a frame pair only counts if the scene itself moved (else everything is "static")
        moved = (np.abs(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(int) - cv2.cvtColor(o, cv2.COLOR_BGR2GRAY).astype(int)) > 25).mean()
        if moved > 0.12:
            stat |= same
            anystat |= np.abs(im.astype(int) - o.astype(int)).max(2) < 10
    # glyph-sized components only
    n, lab, st, _ = cv2.connectedComponentsWithStats(stat.astype(np.uint8), 8)
    keep = np.zeros_like(stat)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if 2 <= h <= 48 and w <= 80 and a >= 6 and y > H * 0.08: keep[lab == i] = True
    # text lines: glyphs that cluster horizontally
    line = cv2.morphologyEx(keep.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (31, 9)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(line, 8)
    box = np.zeros((H, W), np.uint8)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if w >= 50 and h <= 140 and (keep[y:y+h, x:x+w].sum() > 60):
            box[max(0, y-8):y+h+8, max(0, x-30):x+w+30] = 1
    m = ((keep | anystat) & box.astype(bool)).astype(np.uint8)
    # also catch shadow / anti-aliased rim around glyphs
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    m &= box
    return im, m
for arg in [a for a in sys.argv[1:] if not a.startswith('--')]:
    code, k = arg.rsplit('_f', 1); k = int(k)
    im, m = mask_for(code, k)
    out = cv2.inpaint(im, m * 255, 6, cv2.INPAINT_TELEA) if m.any() else im
    cv2.imwrite(f'{R}/clean/{code}_f{k}.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 94])
    if DEBUG: cv2.imwrite(f'{R}/clean/_m_{code}_f{k}.png', m * 255)
    print(arg, int(m.sum()))
