import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont
src, out, labels = pathlib.Path(sys.argv[1]), sys.argv[2], json.loads(sys.argv[3])
fs = sorted(src.glob("*.jpg")); cols, tw, th = 4, 480, 270
s = Image.new("RGB", (cols * tw, ((len(fs) + cols - 1) // cols) * (th + 26)), (20, 20, 20)); d = ImageDraw.Draw(s)
font = ImageFont.load_default(size=18)
for i, f in enumerate(fs):
    im = Image.open(f).resize((tw - 4, th - 4)); x, y = (i % cols) * tw, (i // cols) * (th + 26)
    s.paste(im, (x + 2, y + 2)); d.text((x + 6, y + th + 2), labels[i] if i < len(labels) else f.stem, fill=(255, 230, 80), font=font)
s.save(out, quality=82)
