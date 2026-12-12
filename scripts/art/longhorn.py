# Draws an original Texas longhorn steer head and turns it into ASCII art.
# Usage: python3 scripts/art/longhorn.py 62 x " .':;-=+*#%@" > scripts/art/longhorn.txt  (needs Pillow)
import math, sys
from PIL import Image, ImageDraw, ImageFilter

W, H = 900, 560
img = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(img)
cx = W // 2

def horn(side):
    # A long horn: thick at the skull, sweeping out, then curling up and slightly forward.
    pts = []
    n = 60
    for i in range(n + 1):
        t = i / n
        x = cx + side * (60 + t * 370 - 25 * max(0, t - 0.75))
        y = 190 + 55 * t - 40 * t * t          # dips a little as it sweeps out
        y -= 520 * max(0, t - 0.6) ** 1.9       # then the tip curls up
        w = 58 * (1 - t) ** 0.8 + 4
        pts.append((x, y, w))
    for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
        d.line([(x0, y0), (x1, y1)], fill=235, width=int(max(w0, w1)))
        d.ellipse([x1 - w1 / 2, y1 - w1 / 2, x1 + w1 / 2, y1 + w1 / 2], fill=235)

horn(-1); horn(1)

# Poll between the horns
d.ellipse([cx - 105, 140, cx + 105, 240], fill=205)

# Face: wide brow narrowing to a long muzzle
face = [(cx - 115, 185), (cx + 115, 185), (cx + 100, 260), (cx + 74, 360), (cx + 60, 450),
        (cx + 64, 500), (cx, 530), (cx - 64, 500), (cx - 60, 450), (cx - 74, 360), (cx - 100, 260)]
d.polygon(face, fill=170)
# Blaze down the face (lighter stripe)
d.polygon([(cx - 30, 200), (cx + 30, 200), (cx + 18, 440), (cx - 18, 440)], fill=215)
# Muzzle
d.ellipse([cx - 66, 430, cx + 66, 535], fill=130)

# Ears, pointing out and down under the horns
for side in (-1, 1):
    d.polygon([(cx + side * 105, 215), (cx + side * 205, 250), (cx + side * 200, 285), (cx + side * 105, 262)], fill=150)

# Eyes and nostrils (dark)
for side in (-1, 1):
    d.ellipse([cx + side * 70 - 15, 262, cx + side * 70 + 15, 284], fill=20)
    d.ellipse([cx + side * 30 - 13, 475, cx + side * 30 + 13, 497], fill=35)

img = img.filter(ImageFilter.GaussianBlur(2))
img = img.crop(img.point(lambda v: 255 if v > 12 else 0).getbbox())
img = img.resize((img.width, int(img.height * 1.45)))
W, H = img.size

cols = int(sys.argv[1]) if len(sys.argv) > 1 else 46
rows = round(cols * H / W / 2)
ramp = sys.argv[3] if len(sys.argv) > 3 else " .:-=+*%#@"
cw, ch = W / cols, H / rows
lines = []
for r in range(rows):
    line = ""
    for c in range(cols):
        box = img.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
        v = sum(box.get_flattened_data()) / (box.width * box.height) / 255
        line += ramp[min(len(ramp) - 1, int(v * len(ramp)))]
    lines.append(line.rstrip())
print("\n".join(lines))
