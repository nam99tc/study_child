"""Draws icon.ico (our own puppy) and wizard.bmp (installer side picture). Needs Pillow; run again only to change the drawing."""
import io
import struct
import sys
from pathlib import Path

from PIL import Image, ImageDraw

S = 1024


def ellipse(d, cx, cy, rx, ry, fill):
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=fill)


def tilted(img, cx, cy, rx, ry, angle, fill):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ellipse(ImageDraw.Draw(layer), cx, cy, rx, ry, fill)
    img.alpha_composite(layer.rotate(angle, center=(cx, cy), resample=Image.BICUBIC))


img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle((16, 16, S - 16, S - 16), 230, fill="#5cc6ff")
tilted(img, 215, 470, 120, 270, -14, "#8a5230")
tilted(img, 809, 470, 120, 270, 14, "#8a5230")
d = ImageDraw.Draw(img)
ellipse(d, 512, 530, 320, 340, "#f6c885")
ellipse(d, 512, 700, 205, 165, "#fff6e6")
tilted(img, 645, 450, 115, 135, 12, "#c98a52")
d = ImageDraw.Draw(img)
for x in (385, 639):
    ellipse(d, x, 480, 60, 72, "#2b2118")
    ellipse(d, x + 20, 452, 21, 24, "#ffffff")
ellipse(d, 512, 625, 78, 56, "#2b2118")
d.pieslice((432, 690, 592, 860), 0, 180, fill="#ff6f7d")
d.line((512, 670, 512, 775), fill="#2b2118", width=20)
d.arc((372, 655, 512, 795), 10, 170, fill="#2b2118", width=20)
d.arc((512, 655, 652, 795), 10, 170, fill="#2b2118", width=20)


def bmp(im):
    n = im.width
    header = struct.pack("<IiiHHIIiiII", 40, n, n * 2, 1, 32, 0, 0, 0, 0, 0, 0)
    pixels = im.transpose(Image.FLIP_TOP_BOTTOM).tobytes("raw", "BGRA")
    return header + pixels + bytes(((n + 31) // 32) * 4 * n)


def png(im):
    out = io.BytesIO()
    im.save(out, "PNG")
    return out.getvalue()


sizes = [16, 20, 24, 32, 40, 48, 64, 256]
images = []
for n in sizes:
    small = img.resize((n, n), Image.LANCZOS)
    images.append(png(small) if n == 256 else bmp(small))
offset = 6 + 16 * len(sizes)
ico = struct.pack("<HHH", 0, 1, len(sizes))
for n, data in zip(sizes, images):
    ico += struct.pack("<BBBBHHII", n % 256, n % 256, 0, 0, 1, 32, len(data), offset)
    offset += len(data)
Path(__file__).with_name("icon.ico").write_bytes(ico + b"".join(images))

side = Image.new("RGBA", (164 * 4, 314 * 4), "#5cc6ff")
sd = ImageDraw.Draw(side)
ellipse(sd, 328, 1330, 620, 360, "#7ed957")
for x, y in ((110, 130), (520, 250)):
    for dx, r in ((-50, 38), (0, 56), (52, 40)):
        ellipse(sd, x + dx, y, r, r, "#ffffff")
side.alpha_composite(img.resize((560, 560), Image.LANCZOS), (48, 420))
side.resize((164, 314), Image.LANCZOS).convert("RGB").save(Path(__file__).with_name("wizard.bmp"))

if len(sys.argv) > 1:
    img.resize((256, 256), Image.LANCZOS).save(sys.argv[1])
