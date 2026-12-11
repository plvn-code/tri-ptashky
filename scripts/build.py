"""scripts/catalog.py + research/raw/*.jpg → src/data/catalog.json + public/images/{p,ed}/*.webp

Run: ~/Desktop/nudes/research/.venv/bin/python -I scripts/build.py
Texts in catalog.py are either a plain string (one language) or a (primary, kz) pair.
Ids ending in L/R (e.g. ABC_2L) take the left/right half of a two-photo collage.
Product photos are cut to catalog.RATIO (default 2:3) — ids in catalog.PAD are padded with white instead of cropped;
catalog.FOCUS = {id: 0..1} moves the vertical crop. Editorial photos (catalog.ED) keep their native ratio.
Existing WebPs are kept (raw frames can be deleted after a build). Delete a WebP to re-export it.
"""
import json
import os
import sys

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import catalog  # noqa: E402

RAW = os.path.join(ROOT, "research", "raw")
OUT_P = os.path.join(ROOT, "public", "images", "p")
OUT_ED = os.path.join(ROOT, "public", "images", "ed")
os.makedirs(OUT_P, exist_ok=True)
os.makedirs(OUT_ED, exist_ok=True)
FOCUS = getattr(catalog, "FOCUS", {})
PAD = set(getattr(catalog, "PAD", ()))
RATIO = getattr(catalog, "RATIO", 2 / 3)
BG = getattr(catalog, "BG", (255, 255, 255))
# CROP = {id: (x0, y0, x1, y1)} — fractional box cut before the ratio crop (drops captions burnt into a frame)
CROP = getattr(catalog, "CROP", {})


def crop_ratio(im, ratio, fy=0.42):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio)
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio)
    y = max(0, min(h - nh, round((h - nh) * fy)))
    return im.crop((0, y, w, y + nh))


def edge_color(im):
    """median-ish colour of the photo's border, so white padding blends with an off-white studio background"""
    w, h = im.size
    px = [im.getpixel((x, y)) for x in (0, w // 4, w // 2, 3 * w // 4, w - 1) for y in (0, h - 1)]
    px += [im.getpixel((x, y)) for y in (h // 4, h // 2, 3 * h // 4) for x in (0, w - 1)]
    return tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))


def pad_ratio(im, ratio):
    w, h = im.size
    if abs(w / h - ratio) < 0.01:
        return im
    bg = edge_color(im) if BG == (255, 255, 255) else BG
    if w / h > ratio:
        nh = round(w / ratio)
        out = Image.new("RGB", (w, nh), bg)
        out.paste(im, (0, (nh - h) // 2))
    else:
        nw = round(h * ratio)
        out = Image.new("RGB", (nw, h), bg)
        out.paste(im, ((nw - w) // 2, 0))
    return out


missing = []
sizes_ed = {}


def export(pid, out_dir, ratio, max_w, q):
    dst = os.path.join(out_dir, f"{pid}.webp")
    if os.path.exists(dst):
        if ratio is None:
            sizes_ed[pid] = Image.open(dst).size
        return True
    # «<code>_<i>L» / «…R» = left / right half of a side-by-side collage
    half = pid[-1] if pid[-1] in "LR" and pid.rsplit("_", 1)[-1][:-1].lstrip("f").isdigit() else ""
    src = os.path.join(RAW, f"{pid[:-1] if half else pid}.jpg")
    if not os.path.exists(src):
        missing.append(pid)
        return False
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    if half:
        w, h = im.size
        im = im.crop((0, 0, w // 2, h)) if half == "L" else im.crop((w - w // 2, 0, w, h))
    if pid in CROP:
        x0, y0, x1, y1 = CROP[pid]
        w, h = im.size
        im = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    if ratio:
        im = pad_ratio(im, ratio) if pid in PAD else crop_ratio(im, ratio, FOCUS.get(pid, 0.42))
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=q, method=6)
    if ratio is None:
        sizes_ed[pid] = im.size
    return True


def t2(x):
    if isinstance(x, (tuple, list)):
        return {"ru": x[0], "kz": x[1]}
    return {"ru": x}


products = []
for p in catalog.PRODUCTS:
    assert p["slug"].isascii(), p["slug"]
    assert p["fabric"] in catalog.FABRICS, p["fabric"]
    colors = []
    for c in p["colors"]:
        if len(c) == 5:
            cid, ru, kz, hexv, photos = c
            name = {"ru": ru, "kz": kz}
        else:
            cid, nm, hexv, photos = c
            name = t2(nm)
        ok = [x for x in photos if export(x, OUT_P, RATIO, 900, 84)]
        colors.append({"id": cid, "name": name, "hex": hexv, "photos": ok})
    parts = []
    for x in p.get("parts", []):
        if len(x) == 5:
            i, ru, kz, pr, sz = x
            nm = {"ru": ru, "kz": kz}
        else:
            i, n, pr, sz = x
            nm = t2(n)
        parts.append({"id": i, "name": nm, "price": pr, "old": None, "sizes": sz})
    products.append(
        {
            "slug": p["slug"],
            "cat": p["cat"],
            "fabric": p["fabric"],
            "name": t2(p["name"]),
            "price": p["price"],
            "old": p.get("old"),
            "sale": bool(p.get("old")),
            "parts": parts,
            "sizes": p["sizes"],
            "lead": t2(p["lead"]),
            "details": [t2(d) for d in p.get("details", [])],
            "colors": colors,
            "photos": [x for c in colors for x in c["photos"]],
            "source": p["source"],
            "date": p["date"],
            "isNew": p.get("new", False),
        }
    )
    assert products[-1]["photos"], f"no photos: {p['slug']}"

cats = []
for cid, name, lead, cover in catalog.CATS:
    export(cover, OUT_P, RATIO, 900, 84)
    if any(p["cat"] == cid for p in products):
        cats.append({"id": cid, "name": t2(name), "lead": t2(lead), "cover": cover})
for p in products:
    assert any(c["id"] == p["cat"] for c in cats), f"unknown cat {p['cat']}"

for pid in getattr(catalog, "EXTRA_P", []):
    export(pid, OUT_P, RATIO, 900, 84)
for pid in catalog.ED:
    export(pid, OUT_ED, None, 1400, 82)

slugs = [p["slug"] for p in products]
assert len(slugs) == len(set(slugs)), "duplicate slug"
os.makedirs(os.path.join(ROOT, "src", "data"), exist_ok=True)
fabrics = {k: t2(v) for k, v in catalog.FABRICS.items()}
with open(os.path.join(ROOT, "src", "data", "catalog.json"), "w", encoding="utf-8") as f:
    json.dump({"products": products, "fabrics": fabrics, "cats": cats, "ed": {k: list(v) for k, v in sizes_ed.items()}}, f, ensure_ascii=False, indent=1)

print(f"{len(products)} products, {sum(len(p['photos']) for p in products)} photos, {len(cats)} cats, {len(sizes_ed)} editorial")
if missing:
    print("MISSING:", " ".join(sorted(set(missing))))
