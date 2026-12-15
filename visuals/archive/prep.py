"""Turn one archive image into Talking Archive layers.
usage: python3 -I prep.py <image> <slug> [puppet.json]
  -> layers/<slug>_bg.jpg   background plate, figures removed (inpainted), for parallax
     layers/<slug>_fg.png   figures only, hard-edged alpha (no ghosts)
     layers/<slug>_head.png + <slug>_jaw.png + <slug>_puppet.json   if a puppet spec is given
Puppet spec (pixel coords on the image as stored):
  {"box":[x0,y0,x1,y1], "jaw":[[x,y],...], "pivot":[x,y]}
  box = head-and-shoulders crop; jaw = polygon of the moving part (chin/beard below the mouth);
  pivot = hinge point (near the ear). Jaw opens by rotating about pivot; the gap shows mouth-dark.
"""
import sys, json, pathlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session

src, slug = sys.argv[1], sys.argv[2]
spec = json.loads(pathlib.Path(sys.argv[3]).read_text()) if len(sys.argv) > 3 else None
OUT = pathlib.Path(__file__).parent / "layers"; OUT.mkdir(exist_ok=True)
im = Image.open(src).convert("RGB")
if max(im.size) > 1920: im.thumbnail((1920, 1920), Image.LANCZOS)

cut = remove(im, session=new_session("isnet-general-use"))
a = np.asarray(cut)[:, :, 3].astype(np.float32) / 255
a = np.clip((a - .45) / .25, 0, 1)                      # kill ghosts, keep soft edge
m = (a > .5).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(m)   # drop specks < 0.3% of frame
keep = np.zeros_like(m)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > m.size * .012: keep[lab == i] = 1
a = a * cv2.dilate(keep, np.ones((9, 9), np.uint8))
a = cv2.GaussianBlur(a, (0, 0), 1.2)
rgb = np.asarray(im)
fg = np.dstack([rgb, (a * 255).astype(np.uint8)])
Image.fromarray(fg).save(OUT / f"{slug}_fg.png")

# background plate: inside the figure hole use a heavy blur of the painting, darkened;
# parallax moves are small (20-40 px), so this reads as depth of field, never as blobs
hole = cv2.dilate((a > .08).astype(np.uint8) * 255, np.ones((31, 31), np.uint8))
soft = cv2.GaussianBlur(rgb.astype(np.float32), (0, 0), 28) * .72
hb = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 14)[..., None]
plate = (cv2.GaussianBlur(rgb.astype(np.float32), (0, 0), 2.5) * (1 - hb) + soft * hb).clip(0, 255).astype(np.uint8)
Image.fromarray(plate).save(OUT / f"{slug}_bg.jpg", quality=92)
print("layers", slug, im.size)

if spec:
    x0, y0, x1, y1 = spec["box"]
    head = Image.fromarray(fg).crop((x0, y0, x1, y1))
    jawpoly = [(x - x0, y - y0) for x, y in spec["jaw"]]
    jm = Image.new("L", head.size, 0); ImageDraw.Draw(jm).polygon(jawpoly, fill=255)
    jm = jm.filter(ImageFilter.GaussianBlur(1.5))
    ha = np.asarray(head)[:, :, 3].astype(np.float32)
    jawA = ha * np.asarray(jm) / 255
    jaw = np.dstack([np.asarray(head)[:, :, :3], jawA.astype(np.uint8)])
    # head without jaw; the hole is painted mouth-dark so an open jaw reveals a mouth
    dark = np.array([40, 16, 10], np.float32)
    k = (np.asarray(jm).astype(np.float32) / 255)[..., None]
    hrgb = np.asarray(head)[:, :, :3].astype(np.float32)
    inner = cv2.erode(np.asarray(jm), np.ones((7, 7), np.uint8)).astype(np.float32)[..., None] / 255
    hrgb = hrgb * (1 - inner * .9) + dark * inner * .9
    hd = np.dstack([hrgb.astype(np.uint8), ha.astype(np.uint8)])
    Image.fromarray(hd).save(OUT / f"{slug}_head.png"); Image.fromarray(jaw).save(OUT / f"{slug}_jaw.png")
    px, py = spec["pivot"]
    (OUT / f"{slug}_puppet.json").write_text(json.dumps({"w": x1 - x0, "h": y1 - y0, "pivot": [px - x0, py - y0]}))
    print("puppet", slug, head.size)
