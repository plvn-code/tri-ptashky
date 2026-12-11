"""Favicon (icon.png), apple-icon.png and the link preview ([lang]/opengraph-image.jpg) from the wordmark.
usage: brand.py "WORDMARK" "SUBLINE" <ed1> <ed2> <ed3>     (ed ids = public/images/ed/<id>.webp)
Run: ~/Desktop/nudes/research/.venv/bin/python -I scripts/brand.py …"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "src", "app")
word, sub, eds = sys.argv[1], sys.argv[2], sys.argv[3:6]
FONT = "/System/Library/Fonts/HelveticaNeue.ttc"
# MIAS: the wordmark is set in Playfair Display SemiBold (as on the site); the variable woff2 is copied from .next/static/media
SERIF = os.path.join(ROOT, "research", "fonts", "playfair.woff2")


def serif(size):
    f = ImageFont.truetype(SERIF, size)
    try:
        f.set_variation_by_axes([400])
    except Exception:
        pass
    return f


def tracked(d, xy, text, font, fill, track, center=True):
    w = sum(d.textlength(c, font=font) + track for c in text) - track
    x, y = xy
    if center:
        x -= w / 2
    for c in text:
        d.text((x, y), c, font=font, fill=fill)
        x += d.textlength(c, font=font) + track


def mark(size):
    s = size * 4
    im = Image.new("RGB", (s, s), (248, 245, 240))
    d = ImageDraw.Draw(im)
    f = serif(round(s * 0.62))
    ch = word.strip()[0].upper()
    bb = d.textbbox((0, 0), ch, font=f)
    d.text(((s - (bb[2] - bb[0])) / 2 - bb[0], (s - (bb[3] - bb[1])) / 2 - bb[1]), ch, font=f, fill=(27, 26, 24))
    return im.resize((size, size), Image.LANCZOS)


mark(64).save(os.path.join(APP, "icon.png"))
mark(180).save(os.path.join(APP, "apple-icon.png"))

og = Image.new("RGB", (1200, 630), (255, 255, 255))
for i, fid in enumerate(eds):
    ph = Image.open(os.path.join(ROOT, "public", "images", "ed", f"{fid}.webp")).convert("RGB")
    k = max(400 / ph.width, 630 / ph.height)
    ph = ph.resize((round(ph.width * k), round(ph.height * k)), Image.LANCZOS)
    x, y = (ph.width - 400) // 2, round((ph.height - 630) * 0.25)
    og.paste(ph.crop((x, y, x + 400, y + 630)), (i * 400, 0))
og = Image.alpha_composite(og.convert("RGBA"), Image.new("RGBA", (1200, 630), (12, 12, 12, 120)))
d = ImageDraw.Draw(og)
size = 76 if len(word) <= 10 else 56
f = serif(size + 20)
tracked(d, (600, 236), word.upper(), f, (255, 255, 255, 255), round(size * 0.18))
f2 = ImageFont.truetype(FONT, 22, index=0)
tracked(d, (600, 380), sub.upper(), f2, (255, 255, 255, 255), 5)
og.convert("RGB").save(os.path.join(APP, "[lang]", "opengraph-image.jpg"), quality=86)
print("ok")
