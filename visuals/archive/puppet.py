"""Make a talking cut-out puppet from a painting or photo, automatically.
usage: python3 -I puppet.py <image> <name> [--face i|left|right] [--box x0,y0,x1,y1] [--beard 0.35] [--wide 1.0] [--nocut]
Finds the face (MediaPipe landmarks), crops head and shoulders, cuts it out (rembg), splits off the jaw
(lower lip + chin, extended for beards), paints the mouth cavity dark, writes puppets/<name>_head.png,
_jaw.png and <name>.json {w,h,pivot,drop,rot,facesLeft}."""
import sys, json, pathlib, argparse
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

ap = argparse.ArgumentParser(); ap.add_argument("img"); ap.add_argument("name")
ap.add_argument("--face", default="0"); ap.add_argument("--box"); ap.add_argument("--beard", type=float, default=.25); ap.add_argument("--wide", type=float, default=1.0); ap.add_argument("--nocut", action="store_true")
ap.add_argument("--poly", help="x,y,x,y,... silhouette outline in image pixels: used instead of the automatic cut-out (busy engravings)")
ap.add_argument("--manual", help="fx0,fy0,fx1,fy1,mouthLx,mouthLy,mouthRx,mouthRy,chinX,chinY in image pixels (for faces the detector misses)")
a = ap.parse_args()
HERE = pathlib.Path(__file__).parent; OUT = HERE / "puppets"; OUT.mkdir(exist_ok=True)
im = Image.open(a.img).convert("RGB")
if max(im.size) > 2400: im.thumbnail((2400, 2400), Image.LANCZOS)
rgb = np.asarray(im); H, W = rgb.shape[:2]

det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=mpt.BaseOptions(model_asset_path=str(HERE.parent / "models" / "face_landmarker.task")), num_faces=6, min_face_detection_confidence=.2, min_face_presence_confidence=.2))
def detect(arr, ox=0, oy=0, k=1.0):
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(arr)))
    h_, w_ = arr.shape[:2]
    return [np.array([[ox + p.x * w_ / k, oy + p.y * h_ / k] for p in f]) for f in r.face_landmarks]
if a.manual:
    faces = []
elif a.box:
    x0, y0, x1, y1 = map(int, a.box.split(","))
    sub = im.crop((x0, y0, x1, y1)); k = 640 / max(sub.size)
    faces = detect(np.asarray(sub.resize((int(sub.size[0] * k), int(sub.size[1] * k)), Image.LANCZOS)), x0, y0, k)
else:
    faces = detect(rgb)
if not faces and not a.manual: sys.exit(f"NOFACE {a.img}")
if a.manual:  # synthesise the handful of landmarks used below from a face box, two mouth corners and the chin
    v = list(map(float, a.manual.split(","))); fx0_, fy0_, fx1_, fy1_ = v[:4]; ml, mr, ch = np.array(v[4:6]), np.array(v[6:8]), np.array(v[8:10])
    cxm, cym = (fx0_ + fx1_) / 2, (fy0_ + fy1_) / 2; L = np.tile([cxm, cym], (478, 1)).astype(float); rx_, ry_ = (fx1_ - fx0_) / 2, (fy1_ - fy0_) / 2
    oval_ids = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
    for j, i in enumerate(oval_ids): ang = -np.pi / 2 + 2 * np.pi * j / len(oval_ids); L[i] = [cxm + rx_ * np.cos(ang), cym + ry_ * np.sin(ang)]
    mid = (ml + mr) / 2; facesL = mid[0] < cxm
    L[1] = [mid[0] + (-1 if facesL else 1) * .1 * rx_, mid[1] - .35 * ry_]; L[61], L[291], L[152] = ml, mr, ch
    L[234], L[454] = [fx0_, cym], [fx1_, cym]
    for u, l in zip([78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308], [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308]): q_ = ml + (mr - ml) * ([78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308].index(u) / 10); L[u] = L[l] = q_
    # jaw contour: from the far mouth corner round the chin back to the near one, as an arc
    jaw_ids = [361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132]
    for j, i in enumerate(jaw_ids):
        u = j / 16; a_ = mr + (ch - mr) * (u * 2) if u <= .5 else ch + (ml - ch) * ((u - .5) * 2)
        bulge = np.sin(u * np.pi) * .25 * (np.linalg.norm(ch - mid)); L[i] = a_ + np.array([0, bulge * (1 - abs(u - .5) * 2) * .6])
    L[152] = ch
faces.sort(key=lambda f: -(np.ptp(f[:, 0]) * np.ptp(f[:, 1])))
if a.manual: pass
elif a.face == "left": L = min(faces, key=lambda f: f[1][0])
elif a.face == "right": L = max(faces, key=lambda f: f[1][0])
else: L = faces[int(a.face)]

fx0, fy0 = L[:, 0].min(), L[:, 1].min(); fx1, fy1 = L[:, 0].max(), L[:, 1].max(); fw, fh = fx1 - fx0, fy1 - fy0
bx0 = int(max(0, fx0 - .75 * fw * a.wide)); bx1 = int(min(W, fx1 + .75 * fw * a.wide))
by0 = int(max(0, fy0 - .9 * fh)); by1 = int(min(H, fy1 + 1.25 * fh))
if a.poly:
    PV = np.array(list(map(float, a.poly.split(",")))).reshape(-1, 2)
    bx0, by0 = int(max(0, PV[:, 0].min() - 8)), int(max(0, PV[:, 1].min() - 8)); bx1, by1 = int(min(W, PV[:, 0].max() + 8)), int(min(H, PV[:, 1].max() + 8))
crop = im.crop((bx0, by0, bx1, by1))
from rembg import remove, new_session
cut = np.asarray(remove(crop, session=new_session("isnet-general-use"))) if not a.poly else np.dstack([np.asarray(crop.convert("RGB")), np.full(crop.size[::-1], 255, np.uint8)])
al = cut[:, :, 3].astype(np.float32) / 255
al = np.clip((al - .4) / .3, 0, 1)
m = (al > .5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(m)
if n > 1:  # keep the component under the face centre
    cx, cy = int(L[1][0] - bx0), int(L[1][1] - by0); k = lab[min(cy, lab.shape[0] - 1), min(cx, lab.shape[1] - 1)]
    if k == 0: k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    al = al * cv2.dilate((lab == k).astype(np.uint8), np.ones((7, 7), np.uint8))
# make sure the face itself is opaque even where the cut-out model hesitated
oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
fm = Image.new("L", crop.size, 0); ImageDraw.Draw(fm).polygon([(L[i][0] - bx0, L[i][1] - by0) for i in oval], fill=255)
al = np.maximum(al, np.asarray(fm.filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255)
# hair, wigs and hats: union with an oval around the head
hm = Image.new("L", crop.size, 0); hcx, hcy = (fx0 + fx1) / 2 - bx0, (fy0 + fy1) / 2 - by0 - .12 * fh
ImageDraw.Draw(hm).ellipse((hcx - .78 * fw * a.wide, hcy - .82 * fh, hcx + .78 * fw * a.wide, hcy + .62 * fh), fill=255)
al = np.maximum(al, np.asarray(hm).astype(np.float32) / 255)
if a.nocut:  # dark photos the cut-out model cannot read: scissor-cut a head-and-shoulders bust by geometry
    sm = Image.new("L", crop.size, 0); scx = (fx0 + fx1) / 2 - bx0; sy = fy1 - by0 + .35 * fh
    ImageDraw.Draw(sm).ellipse((scx - 1.6 * fw, sy, scx + 1.6 * fw, sy + 2.4 * fh), fill=255)
    ImageDraw.Draw(sm).polygon([(scx - .35 * fw, fy1 - by0 - .2 * fh), (scx + .35 * fw, fy1 - by0 - .2 * fh), (scx + .55 * fw, sy + .3 * fh), (scx - .55 * fw, sy + .3 * fh)], fill=255)
    al = np.maximum(al, np.asarray(sm.filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255)
if a.poly:  # hand-traced silhouette replaces everything above
    pm = Image.new("L", crop.size, 0); ImageDraw.Draw(pm).polygon([(x - bx0, y - by0) for x, y in PV], fill=255); al = np.asarray(pm).astype(np.float32) / 255
# scissor-cut outline: close small gaps, then simplify the contour into short straight cuts
mm = cv2.morphologyEx((al > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
cs, _ = cv2.findContours(mm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
sc = np.zeros_like(mm)
for cc in cs:
    if cv2.contourArea(cc) > mm.size * .01: cv2.fillPoly(sc, [cv2.approxPolyDP(cc, max(2.0, .006 * max(crop.size)), True)], 1)
al = cv2.GaussianBlur(sc.astype(np.float32), (0, 0), .8)
P = lambda i: (L[i][0] - bx0, L[i][1] - by0)
# mouth line = midway between upper and lower inner lip; jaw = below it, down the jaw contour (+ beard)
up = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308]; lo = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308]
mouth = [((P(u)[0] + P(l)[0]) / 2, (P(u)[1] + P(l)[1]) / 2) for u, l in zip(up, lo)]
lc, rc = P(61), P(291)
jawline = [P(i) for i in [361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132]]
chin = np.array(P(152)); down = np.array(P(152)) - np.array(P(1)); down = down / (np.linalg.norm(down) + 1e-6)
ext = [tuple(np.array(p) + down * a.beard * fh * (1 - abs(i - 8) / 10)) for i, p in enumerate(jawline)]
poly = [lc] + mouth + [rc] + [P(i) for i in [291]] + ext + [P(61)]
jm = Image.new("L", crop.size, 0); ImageDraw.Draw(jm).polygon(poly, fill=255); jm = jm.filter(ImageFilter.GaussianBlur(1.5))
jmask = np.asarray(jm).astype(np.float32) / 255
c = np.asarray(crop).astype(np.float32)
jaw = np.dstack([c, al * jmask * 255]).astype(np.uint8)
inner = cv2.erode(np.asarray(jm), np.ones((5, 5), np.uint8)).astype(np.float32)[..., None] / 255
dark = np.array([38, 14, 10], np.float32)
head = np.dstack([c * (1 - inner * .92) + dark * inner * .92, al * 255]).astype(np.uint8)
Image.fromarray(head).save(OUT / f"{a.name}_head.png"); Image.fromarray(jaw).save(OUT / f"{a.name}_jaw.png")
facesLeft = bool(L[1][0] < (L[234][0] + L[454][0]) / 2)   # nose tip left of the ears' midpoint
back = rc if facesLeft else lc                                 # hinge at the mouth corner away from the chin direction
spec = dict(w=crop.size[0], h=crop.size[1], pivot=[float(back[0]), float(back[1])], drop=float(.075 * fh), rot=.07 * (-1 if facesLeft else 1), facesLeft=facesLeft, src=str(a.img))
_bb = Image.fromarray(head).getchannel("A").getbbox(); spec["ch"] = int(_bb[3] - _bb[1]) if _bb else spec["h"]   # visible height, for equal on-screen size
(OUT / f"{a.name}.json").write_text(json.dumps(spec))
print("puppet", a.name, crop.size, "facesLeft" if facesLeft else "facesRight", f"{len(faces)} face(s)")
