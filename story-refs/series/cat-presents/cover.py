"""CUSTOM COVER (Harshit, 2026-12-07): turn the caption-free cover render into a clickable 1080x1920 cover.

    node tools/capture.mjs cover renders/cover_raw.png        (renders the `cover` shot from shots.js, no captions)
    python3 tools/cover.py .                                  (reads cover.json, writes renders/cover.jpg)

cover.json (in the project folder):
{
  "bg": "renders/cover_raw.png",          background image (the cover shot; a video frame also works)
  "text": ["DON'T", "*{r}PRESS IT"],      1-2 lines, 2-4 words total, NOT the title's words; *word = yellow, *{r}word = red
  "text_y": 250,                          top of the text block (keep it in the top third: 150-600)
  "arrow": [x1, y1, x2, y2],              optional red arrow pointing AT the scary detail (tip at x2, y2)
  "circle": [x, y, r],                    optional red ring around the scary detail
  "tag": "6:09 AM"                        optional small badge under the text (a number, time or count)
}
Coordinates are in the 1080x1920 frame. Keep the bottom 420 px and the right 140 px free of important things: the Shorts
and Reels apps put the title, buttons and captions there.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
spec = json.loads((P / 'cover.json').read_text())
W, H = 1080, 1920
FONT = str(P / 'fonts/Inter-Black.otf')
COL = {'y': (255, 229, 59), 'r': (255, 64, 64), 'p': (169, 139, 255), 'g': (47, 217, 106), 'c': (79, 224, 240), 'w': (255, 255, 255)}

im = Image.open(P / spec.get('bg', 'renders/cover_raw.png')).convert('RGB').resize((W, H), Image.LANCZOS)
# punchier than the video: more contrast and colour, a touch sharper, darker edges so the middle pops
im = ImageEnhance.Contrast(im).enhance(spec.get('contrast', 1.15))
im = ImageEnhance.Color(im).enhance(spec.get('saturation', 1.2))
im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
vig = Image.new('L', (W, H), 0); dv = ImageDraw.Draw(vig)
for i in range(60):
    k = i / 60; dv.rectangle([int(W * 0.5 * k * 0.25), int(H * 0.5 * k * 0.2), W - int(W * 0.5 * k * 0.25), H - int(H * 0.5 * k * 0.2)], fill=int(255 * k))
vig = vig.filter(ImageFilter.GaussianBlur(80))
im = Image.composite(im, ImageEnhance.Brightness(im).enhance(0.45), vig)
# a dark band behind the text so it reads at feed size on any background
ty = spec.get('text_y', 250)
band = Image.new('L', (W, H), 0); ImageDraw.Draw(band).rectangle([0, max(0, ty - 140), W, ty + 560], fill=150)
band = band.filter(ImageFilter.GaussianBlur(90))
im = Image.composite(Image.new('RGB', (W, H), (8, 6, 14)), im, band)
d = ImageDraw.Draw(im)

def parse(line):
    out = []
    for w in line.split():
        if w.startswith('*{') and '}' in w: out.append((w[w.index('}') + 1:].upper(), COL.get(w[2].lower(), COL['y'])))
        elif w.startswith('*'): out.append((w[1:].upper(), COL['y']))
        else: out.append((w.upper(), COL['w']))
    return out

def arrow(x1, y1, x2, y2, col=(255, 52, 52)):
    import math
    a = math.atan2(y2 - y1, x2 - x1); L = 120; sp = 0.48
    back = (x2 - math.cos(a) * L * 0.8, y2 - math.sin(a) * L * 0.8)
    head = [(x2, y2), (x2 - L * math.cos(a - sp), y2 - L * math.sin(a - sp)), (x2 - L * math.cos(a + sp), y2 - L * math.sin(a + sp))]
    for w, c in ((52, (0, 0, 0)), (34, col)):
        d.line([(x1, y1), back], fill=c, width=w)
    d.polygon(head, fill=col, outline=(0, 0, 0), width=9)

if spec.get('circle'):
    x, y, r = spec['circle']
    d.ellipse([x - r, y - r, x + r, y + r], outline=(0, 0, 0), width=26); d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 52, 52), width=14)
if spec.get('arrow'):
    arrow(*spec['arrow'])

y = ty
lines = spec.get('text', [])
for li, line in enumerate(lines):
    words = parse(line)
    size = 210 if len(lines) > 1 else 190
    while True:
        f = ImageFont.truetype(FONT, size); sp = size * 0.22
        widths = [d.textlength(w, font=f) for w, _ in words]; tw = sum(widths) + sp * (len(words) - 1)
        if tw <= W - 110 or size < 90: break
        size -= 6
    x = (W - tw) / 2; stroke = max(10, size // 11)
    for (w, c), ww in zip(words, widths):
        d.text((x + 8, y + 12), w, font=f, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0))   # drop shadow
        d.text((x, y), w, font=f, fill=c, stroke_width=stroke, stroke_fill=(0, 0, 0))
        x += ww + sp
    y += int(size * 1.02)
if spec.get('tag'):
    f = ImageFont.truetype(FONT, 78); t = spec['tag']; tw = d.textlength(t, font=f)
    bx, by = (W - tw) / 2 - 40, y + 26
    d.rounded_rectangle([bx, by, bx + tw + 80, by + 116], radius=58, fill=tuple(spec.get('tag_bg', [216, 40, 40])), outline=(0, 0, 0), width=8)
    d.text((bx + 40, by + 14), t, font=f, fill=tuple(spec.get('tag_fg', [255, 255, 255])))

out = P / spec.get('out', 'renders/cover.jpg')
q = 92
while True:
    im.save(out, quality=q, optimize=True)
    if out.stat().st_size < 1_900_000 or q < 60: break
    q -= 6
print(f'{out} ({out.stat().st_size // 1024} KB)')
