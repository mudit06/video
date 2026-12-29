"""Thumbnails 1280x720 in the Talking Archive look: python3 -I thumbs.py <name> -> out/thumbs/<name>.jpg"""
import sys, pathlib, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
R = pathlib.Path(__file__).resolve().parent; F = R / 'fonts'; OUT = R / 'out/thumbs'; OUT.mkdir(parents=True, exist_ok=True)
W, H = 1280, 720
def font(n, s): return ImageFont.truetype(str(F / n), s)
def grain(im, a=10):
    n = np.random.default_rng(1).normal(0, a, (H, W, 1)); return Image.fromarray(np.clip(np.asarray(im).astype(float) + n, 0, 255).astype(np.uint8))
def vignette(im, k=.55):
    y, x = np.mgrid[0:H, 0:W]; d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    m = np.clip(1 - k * (d - .4), .25, 1)[..., None]; return Image.fromarray((np.asarray(im).astype(float) * m).astype(np.uint8))
def cut(p):
    im = Image.open(p).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); return im.crop(bb)
def cut_half(c):  # the scan shows both faces side by side: keep the left one (Liberty)
    h = c.crop((0, 0, c.width // 2, c.height)); bb = h.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); return h.crop(bb)
def text(d, xy, s, f, fill, stroke=0, sc=(0, 0, 0), anchor='la'):
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sc, anchor=anchor)
def stamp(base, s, xy, size, ang, col=(196, 40, 30)):
    f = font('SpecialElite.ttf', size); tw = int(f.getlength(s)) + size; L = Image.new('RGBA', (tw, int(size * 1.7)), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.rounded_rectangle((4, 4, tw - 4, int(size * 1.7) - 4), radius=10, outline=col + (235,), width=max(6, size // 11))
    d.text((tw / 2, size * .85), s, font=f, fill=col + (235,), anchor='mm')
    a = np.asarray(L).copy(); rng = np.random.default_rng(3); a[..., 3] = (a[..., 3] * (rng.random(a.shape[:2]) > .18)).astype(np.uint8)
    L = Image.fromarray(a).rotate(ang, expand=True, resample=Image.BICUBIC); base.alpha_composite(L, (int(xy[0] - L.width / 2), int(xy[1] - L.height / 2)))

def gold_a():
    bg = Image.new('RGB', (W, H), (24, 18, 12)); bg = vignette(bg)
    im = bg.convert('RGBA'); coin = cut(R / 'layers/gold__double_eagle_1907_fg.png'); coin = cut_half(coin); k = 660 / coin.height; coin = coin.resize((int(coin.width * k), 640), Image.LANCZOS)
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((900 - 380, 360 - 380, 900 + 380, 360 + 380), fill=(230, 170, 60, 90)); im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    im.alpha_composite(coin, (W - coin.width - 60, (H - coin.height) // 2))
    d = ImageDraw.Draw(im); f = font('OldStandard-Bold.ttf', 150)
    for i, w in enumerate(['HAND', 'IT', 'OVER']): text(d, (60, 70 + i * 168), w, f, (244, 232, 205) if i < 2 else (240, 186, 70), 6, (10, 8, 6))
    stamp(im, 'ORDER 6102', (900, 600), 64, 9)
    grain(im.convert('RGB')).save(OUT / 'gold_A.jpg', quality=92)

def gold_b():
    src = Image.open(R.parent / 'assets/gold/mansa_musa_atlas.jpg').convert('RGB'); sw, sh_ = src.size
    src = src.crop((0, int(sh_ * .02), int(sw * .66), int(sh_ * .66))); k = H / src.height; src = src.resize((int(src.width * k), H), Image.LANCZOS)
    im = Image.new('RGB', (W, H), (20, 15, 10)); im.paste(ImageOps.autocontrast(src, 1), (0, 0)); im = im.convert('RGBA')
    fade = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fd = ImageDraw.Draw(fade)
    for x in range(600, W): fd.line([(x, 0), (x, H)], fill=(20, 15, 10, int(min(255, (x - 600) * 2.2))))
    im.alpha_composite(fade); im = vignette(im.convert('RGB'), .45).convert('RGBA')
    d = ImageDraw.Draw(im); f = font('OldStandard-Bold.ttf', 118)
    for i, w in enumerate(['RICHEST', 'MAN', 'EVER?']): text(d, (W - 40, 90 + i * 160), w, f, (244, 232, 205) if i != 1 else (240, 186, 70), 6, (10, 8, 6), 'ra')
    grain(im.convert('RGB')).save(OUT / 'gold_B.jpg', quality=92)


STAGES = ['SOMETHING NEW', 'BOOM', 'EUPHORIA', 'SMART MONEY SELLS', 'PANIC']
def gauge(im, cx, cy, r, needle):  # five-stage bubble meter, needle on a stage number (1-5)
    import math
    d = ImageDraw.Draw(im); cols = [(120, 140, 110), (200, 170, 80), (230, 140, 50), (215, 90, 40), (190, 40, 30)]
    for i in range(5):
        a0, a1 = 180 + i * 36 + 1.5, 180 + (i + 1) * 36 - 1.5
        d.pieslice((cx - r, cy - r, cx + r, cy + r), a0, a1, fill=cols[i] + (255,))
    d.pieslice((cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .62), 180, 360, fill=(24, 18, 12, 255))
    f = font('PlexMono-Bold.ttf', int(r * .16))
    for i in range(5):
        a = math.radians(180 + (i + .5) * 36); d.text((cx + math.cos(a) * r * .81, cy + math.sin(a) * r * .81), str(i + 1), font=f, fill=(20, 15, 10), anchor='mm')
    a = math.radians(180 + (needle - .5) * 36); tip = (cx + math.cos(a) * r * .97, cy + math.sin(a) * r * .97)
    d.line([(cx, cy), tip], fill=(250, 240, 220), width=int(r * .05)); d.ellipse((cx - r * .07, cy - r * .07, cx + r * .07, cy + r * .07), fill=(250, 240, 220))
    lab = font('PlexMono-Bold.ttf', int(r * .1)); d.text((cx, cy + r * .2), STAGES[needle - 1], font=lab, fill=(244, 232, 205), anchor='mm')

def bubbles_a():
    im = vignette(Image.new('RGB', (W, H), (24, 18, 12))).convert('RGBA')
    tl = Image.open(R.parent / 'assets/bubbles/tulip_marrel.jpg').convert('RGB'); k = H / tl.height; tl = tl.resize((int(tl.width * k), H), Image.LANCZOS)
    tl = tl.crop((0, 0, 620, H)).convert('RGBA')
    m = Image.new('L', tl.size, 255); md = ImageDraw.Draw(m)
    for x in range(420, 620): md.line([(x, 0), (x, H)], fill=int(255 * (620 - x) / 200))
    tl.putalpha(m); im.alpha_composite(tl, (0, 0))
    gauge(im, 940, 640, 250, 4)
    d = ImageDraw.Draw(im); f = font('OldStandard-Bold.ttf', 132)
    text(d, (940, 30), 'STAGE', f, (244, 232, 205), 6, (10, 8, 6), 'ma'); text(d, (940, 168), 'FOUR?', f, (240, 186, 70), 6, (10, 8, 6), 'ma')
    grain(im.convert('RGB')).save(OUT / 'bubbles_A.jpg', quality=92)

def bubbles_b():
    src = Image.open(R.parent / 'assets/bubbles/brueghel_satire.jpg').convert('RGB'); sw, sh_ = src.size
    cw = int(sw * .58); ch = min(sh_, int(cw * H / (W - 380))); x0 = sw - cw; y0 = sh_ - ch
    im = src.crop((x0, y0, sw, sh_)).resize((W - 380, H), Image.LANCZOS)
    base = Image.new('RGB', (W, H), (22, 16, 11)); base.paste(ImageOps.autocontrast(im, 1), (380, (H - im.height) // 2)); im = base.convert('RGBA')
    fade = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fd = ImageDraw.Draw(fade)
    for x in range(380, 640): fd.line([(x, 0), (x, H)], fill=(22, 16, 11, int(255 * (640 - x) / 260)))
    im.alpha_composite(fade); im = vignette(im.convert('RGB'), .4).convert('RGBA')
    d = ImageDraw.Draw(im); f = font('OldStandard-Bold.ttf', 150)
    text(d, (40, 170), 'NOBODY', f, (244, 232, 205), 7, (10, 8, 6)); text(d, (40, 360), 'BID.', f, (230, 80, 50), 7, (10, 8, 6))
    grain(im.convert('RGB')).save(OUT / 'bubbles_B.jpg', quality=92)

def sepia(im, k=.85):
    g = ImageOps.grayscale(im); s = ImageOps.colorize(g, (28, 20, 12), (238, 222, 190)); return Image.blend(im.convert('RGB'), s, k)
BTC = float(__import__('os').environ.get('BTC_PRICE', '47700'))   # bitcoin's price on upload day: the pizza is 10,000 x this
def bitcoin_a():  # the 2010 pizza plaque, and what those 10,000 coins are worth today
    src = sepia(Image.open(R.parent / 'assets/bitcoin/pizza_day.jpg').convert('RGB')); sw, sh_ = src.size
    k = 1.05; src = src.resize((int(sw * k), int(sh_ * k)), Image.LANCZOS); cw = min(src.width, 720); x0 = (src.width - cw) // 2; y0 = int(src.height * .27)   # below the shop's name: the date and the two pizzas
    ph = src.crop((x0, y0, x0 + cw, y0 + H)).convert('RGBA'); m = Image.new('L', ph.size, 255); md = ImageDraw.Draw(m)
    for x in range(0, 200): md.line([(x, 0), (x, H)], fill=int(255 * x / 200))
    ph.putalpha(m); im = vignette(Image.new('RGB', (W, H), (24, 18, 12))).convert('RGBA'); im.alpha_composite(ph, (W - cw, 0))
    v = 10000 * BTC; val = f'${v / 1e9:.2f}B'.replace('.00B', 'B') if v >= 1e9 else f'${v / 1e6:.0f}M'
    d = ImageDraw.Draw(im)
    text(d, (50, 150), val, font('OldStandard-Bold.ttf', 190), (240, 186, 70), 8, (10, 8, 6))
    text(d, (56, 390), 'PIZZA', font('OldStandard-Bold.ttf', 170), (244, 232, 205), 8, (10, 8, 6))
    grain(im.convert('RGB')).save(OUT / 'bitcoin_A.jpg', quality=92)

def bitcoin_b():  # every fall of more than three-quarters, as hanging red bars
    im = vignette(Image.new('RGB', (W, H), (226, 214, 188)), .45).convert('RGBA'); d = ImageDraw.Draw(im)
    top = 120; d.line([(620, top), (1250, top)], fill=(58, 46, 34), width=5)
    for i, (pct, yr) in enumerate([(93, '2011'), (85, '2014'), (84, '2018'), (77, '2022')]):
        x = 660 + i * 150; h = int(pct * 5.0); d.rectangle((x, top, x + 110, top + h), fill=(178, 38, 30), outline=(90, 20, 15), width=3)
        text(d, (x + 55, top + h + 12), f'-{pct}%', font('OldStandard-Bold.ttf', 50), (150, 30, 22), 0, (0, 0, 0), 'ma')
    text(d, (40, 210), 'AGAIN?', font('OldStandard-Bold.ttf', 138), (40, 30, 20), 0, (0, 0, 0))
    text(d, (46, 420), 'bitcoin, peak to bottom', font('Caveat.ttf', 64), (150, 30, 22))
    grain(im.convert('RGB'), 8).save(OUT / 'bitcoin_B.jpg', quality=92)

def inflation_a():  # 1923: a Berlin bank clerk and a wall of banknotes
    src = sepia(Image.open(R.parent / 'assets/inflation/reichsbank_print.jpg').convert('RGB'), .9); sw, sh_ = src.size
    k = H / sh_ * 1.08; src = src.resize((int(sw * k), int(sh_ * k)), Image.LANCZOS); cw = min(src.width, 860); x0 = src.width - cw - int(src.width * .02); y0 = int((src.height - H) * .35)
    ph = src.crop((x0, y0, x0 + cw, y0 + H)).convert('RGBA'); m = Image.new('L', ph.size, 255); md = ImageDraw.Draw(m)
    for x in range(0, 220): md.line([(x, 0), (x, H)], fill=int(255 * x / 220))
    ph.putalpha(m); im = vignette(Image.new('RGB', (W, H), (24, 18, 12))).convert('RGBA'); im.alpha_composite(ph, (W - cw, 0))
    d = ImageDraw.Draw(im)
    text(d, (50, 120), 'MONEY', font('OldStandard-Bold.ttf', 172), (244, 232, 205), 8, (10, 8, 6))
    text(d, (50, 320), 'DIED', font('OldStandard-Bold.ttf', 172), (240, 186, 70), 8, (10, 8, 6))
    text(d, (58, 540), 'Berlin, 1923', font('Caveat.ttf', 76), (232, 200, 120), 4, (10, 8, 6))
    grain(im.convert('RGB')).save(OUT / 'inflation_A.jpg', quality=92)
def inflation_b():  # the loaf that never changes, and its 1923 price tag
    src = Image.open(R / 'layers/inflation_loaf_still.jpg').convert('RGB').crop((250, 215, 250 + 1480, 215 + 832)).resize((W, H), Image.LANCZOS)
    im = src.convert('RGBA'); d = ImageDraw.Draw(im)
    text(d, (40, 590), 'ONE LOAF OF BREAD', font('OldStandard-Bold.ttf', 100), (244, 232, 205), 6, (30, 18, 10))
    grain(im.convert('RGB'), 6).save(OUT / 'inflation_B.jpg', quality=92)

def cuba_a():  # the Florida Straits on parchment, Cuba red, a brass ruler over the ninety miles (plate: node thumb_plate.mjs)
    im = Image.open(OUT / 'cuba_map.png').convert('RGB').resize((W, H), Image.LANCZOS); a = np.asarray(im).astype(float)
    a = np.clip((a - 128) * 1.2 + 152, 0, 255) * np.array([1.06, 1.0, .9]); im = vignette(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), .22).convert('RGBA'); d = ImageDraw.Draw(im)
    text(d, (650, 130), '90', font('OldStandard-Bold.ttf', 270), (40, 28, 18), 9, (246, 236, 212)); text(d, (650, 372), 'MILES', font('OldStandard-Bold.ttf', 150), (193, 39, 45), 8, (246, 236, 212))
    text(d, (40, 40), '200 YEARS', font('PlexMono-Bold.ttf', 46), (40, 28, 18), 5, (246, 236, 212))
    grain(im.convert('RGB'), 6).save(OUT / 'cuba_A.jpg', quality=93)

def cuba_b():  # the real page 8 of the 1962 Northwoods memo; the circle is round its real words "blame Cuba"
    src = Image.open(R.parent / 'assets/cuba/northwoods8.jpg').convert('RGB'); sw, sh_ = src.size
    pg = src.crop((int(sw * .105), int(sh_ * .393), int(sw * .68), int(sh_ * .575))); k = 1230 / pg.width; pg = pg.resize((1230, int(pg.height * k)), Image.LANCZOS)
    g = np.asarray(ImageOps.grayscale(pg)).astype(float) / 255; g = np.clip((g - .12) / .8, 0, 1)[..., None]; pg = Image.fromarray((np.array([30, 22, 16]) * (1 - g) + np.array([240, 228, 198]) * g).astype(np.uint8)).convert('RGBA')
    pd = ImageDraw.Draw(pg); x = (.206 - .105) / .575 * 1230; y = (.4775 - .393) / .182 * pg.height
    for i, (dx, dy) in enumerate([(0, 0), (5, 4), (-4, 3)]): pd.arc((x - 142 + dx, y - 50 + dy, x + 142 + dx, y + 50 + dy), 8 * i, 352 + 6 * i, fill=(200, 30, 34, 255), width=12)
    pg = pg.rotate(2.2, expand=True, resample=Image.BICUBIC); im = vignette(Image.new('RGB', (W, H), (52, 34, 22)), .5).convert('RGBA')
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.paste((0, 0, 0, 190), (40, 250), pg.getchannel('A')); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18))); im.alpha_composite(pg, (22, 230), (0, 0))
    d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 215), fill=(20, 14, 10, 255)); f = font('OldStandard-Bold.ttf', 160); text(d, (W / 2, 100), 'DECLASSIFIED', f if f.getlength('DECLASSIFIED') < 1200 else font('OldStandard-Bold.ttf', int(160 * 1200 / f.getlength('DECLASSIFIED'))), (244, 232, 205), 0, (0, 0, 0), 'mm')
    bk = Image.new('RGBA', (640, 150), (240, 228, 198, 255)).rotate(5, expand=True, resample=Image.BICUBIC); im.alpha_composite(bk, (925 - bk.width // 2, 615 - bk.height // 2)); stamp(im, 'TOP SECRET', (925, 615), 92, 5, (193, 39, 45)); grain(im.convert('RGB'), 6).save(OUT / 'cuba_B.jpg', quality=93)

for n in sys.argv[1:]: globals()[n](); print('ok', n)
