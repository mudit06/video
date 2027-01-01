"""Manifest-driven asset fetcher for Wikimedia Commons (polite: standard thumb sizes, slow pacing).
manifest line:  slug | query  or  File:Exact title | kind   (# comments allowed)
kind: p painting (layers), h photo, o object (cut-out), d document/print, f face (puppet)
usage: python3 -I assets.py <manifest> <outdir> [--only slug,slug] [--redo]
       python3 -I assets.py sheet <outdir>          -> contact sheets for review
Choices are saved in <outdir>/resolved.json (slug -> title, licence, candidates)."""
import sys, json, pathlib, re, time, csv, io, urllib.request, urllib.parse, html
UA = {"User-Agent": "DocumentaryAssetFetcher/1.0 (educational video production)"}
API = "https://commons.wikimedia.org/w/api.php"
STD = [330, 500, 960, 1280, 1920]
OKLIC = lambda l: re.search(r"public domain|^pd|cc0|cc by|cc-by|no restrictions", l or "", re.I) and not re.search(r"\bnc\b|-nc|nd\b|-nd", l or "", re.I)
last = [0.0]
def pace(sec):
    d = time.time() - last[0]
    if d < sec: time.sleep(sec - d)
    last[0] = time.time()
def get(url, sec=3.0, binary=False):
    for i in range(8):
        pace(sec)
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
            return r if binary else json.loads(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                w_ = (4 if "upload." in url else 30) * (i + 1); print("  429", url.split("/")[2], "waiting", w_, flush=True); time.sleep(w_); continue
            if e.code == 404: raise
            time.sleep(5 * (i + 1))
        except Exception:
            time.sleep(5 * (i + 1))
    raise RuntimeError("gave up " + url[:120])
import hashlib
BASE = "https://commons.wikimedia.org"
def page(url, sec=1.5):
    for i in range(6):
        pace(sec)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code == 404: return ""
            print("  http", e.code, "waiting", 20 * (i + 1), flush=True); time.sleep(20 * (i + 1))
        except Exception:
            time.sleep(5 * (i + 1))
    raise RuntimeError("gave up " + url[:100])
def strip(s): return html.unescape(re.sub(r"<[^>]+>", " ", s or "")).strip()
def thumb_url(title, width):
    name = title[5:].replace(" ", "_"); h = hashlib.md5(name.encode()).hexdigest(); q = urllib.parse.quote(name)
    suf = ".jpg" if name.lower().endswith((".tif", ".tiff")) else ""
    if name.lower().endswith(".png") or name.lower().endswith(".gif"): suf = ""
    return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{width}px-{q}{suf}"
def info(title):
    s = page(BASE + "/wiki/" + urllib.parse.quote(title.replace(" ", "_")))
    if not s: return None
    s = re.sub(r"<style.*?</style>", "", s.replace("&#95;", "_"), flags=re.S)   # Commons now writes its field ids with an encoded underscore
    cats = re.search(r'"wgCategories":\[(.*?)\]', s); cats = json.loads("[" + cats.group(1) + "]") if cats else []
    lic = [c for c in cats if re.match(r"(pd|public domain|cc-zero|cc0|cc-by|cc by|no restrictions|flickr-no known copyright)", c, re.I)]
    bad = [c for c in cats if re.search(r"(-nc|-nd|\bnc\b|non-commercial|fair use)", c, re.I)]
    m = re.search(r'class="fileInfo">\(([\d,]+) × ([\d,]+)', s)
    w, hgt = (int(m.group(1).replace(",", "")), int(m.group(2).replace(",", ""))) if m else (0, 0)
    a = re.search(r'id="fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', s, re.S)
    d = re.search(r'id="fileinfotpl_date"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', s, re.S)
    return dict(title=title, w=w, h=hgt, licence="; ".join(lic[:2]), ok=bool(lic) and not bad, page=BASE + "/wiki/" + urllib.parse.quote(title.replace(" ", "_")),
                artist=re.sub(r"\s+", " ", strip(a.group(1)))[:90] if a else "", date=re.sub(r"\s+", " ", strip(d.group(1)))[:40] if d else "")
def lic_ok(lic):
    return bool(re.search(r"public domain|^pd|cc0|cc-zero|cc by|cc-by|no restrictions|attribution", lic or "", re.I)) and not re.search(r"\bnc\b|-nc|\bnd\b|-nd|non-commercial", lic or "", re.I)
def candidates(src, q, width=1920):
    """One API call: members of a category (or one exact file) with size, licence and a standard-size thumb URL."""
    base = dict(action="query", prop="imageinfo", iiprop="size|url|extmetadata", iiurlwidth=width, iiextmetadatafilter="LicenseShortName|Artist|DateTimeOriginal", format="json")
    if src.startswith("File:"): base["titles"] = src
    else: base.update(generator="categorymembers", gcmtitle=src, gcmtype="file", gcmlimit=60)
    try: d = get(API + "?" + urllib.parse.urlencode(base), sec=6)
    except Exception as e: print("  apifail", src, e, flush=True); return []
    kw = [w.lower() for w in re.findall(r"[A-Za-z]{4,}", q)]; out = []
    for pg in d.get("query", {}).get("pages", {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]; ti = pg["title"]; m = ii.get("extmetadata", {}); g = lambda k: strip(m.get(k, {}).get("value", ""))
        if not ti.lower().endswith((".jpg", ".jpeg", ".png", ".tif", ".tiff")): continue
        w_, h_ = ii.get("width", 0), ii.get("height", 0)
        c = dict(title=ti, w=w_, h=h_, licence=g("LicenseShortName"), artist=g("Artist")[:90], date=g("DateTimeOriginal")[:40], thumb=ii.get("thumburl") or ii.get("url"), page=ii.get("descriptionurl", ""))
        c["score"] = (sum(12 for w in kw if w in ti.lower()) + min(8, w_ * h_ / 1e6)) if (lic_ok(c["licence"]) and min(w_, h_) >= 600) else -1e9
        out.append(c)
    return sorted(out, key=lambda c: -c["score"])
def api(**p):
    p["format"] = "json"; return get(API + "?" + urllib.parse.urlencode(p))
def resolve(q, cats=()):
    if q.startswith("File:"): return [q]
    if q.startswith("Category:"):
        s = page(BASE + "/wiki/" + urllib.parse.quote(q.replace(" ", "_")))
        return list(dict.fromkeys(html.unescape(x) for x in re.findall(r'title="(File:[^"]+\.(?:jpe?g|png|tiff?))"', s, re.I)))
    for i in range(2 if cats else 6):
        s = page(BASE + "/w/index.php?" + urllib.parse.urlencode(dict(search=q, ns6=1, fulltext=1, limit=12)), sec=8)
        if "too busy" in s or "too many requests" in s.lower():
            if cats: break
            print("  search busy, waiting", 45 * (i + 1), flush=True); time.sleep(45 * (i + 1)); continue
        ts = [html.unescape(x) for x in re.findall(r'class="mw-search-result-heading"><a href="[^"]*" title="(File:[^"]+)"', s)]
        ts = [x for x in ts if x.lower().endswith((".jpg", ".jpeg", ".png", ".tif", ".tiff"))]
        if ts: return ts
        break
    out = []
    for c in cats: out += cat_files(c, q)
    return out

def cat_html(cat, q, depth=1):
    """Category page -> [(title, w, h)] from the gallery text, plus subcategories when it holds few files."""
    s = page(BASE + "/wiki/" + urllib.parse.quote(cat.replace(" ", "_")), sec=1.5)
    if not s: print("  nocat", cat, flush=True); return []
    out = []
    for box in s.split('class="gallerybox"')[1:]:
        t = re.search(r'title="(File:[^"]+)"', box)
        if not t: continue
        ti = html.unescape(t.group(1))
        if not ti.lower().endswith((".jpg", ".jpeg", ".png", ".tif", ".tiff")): continue
        m = re.search(r'([\d,.]+)\s*[×x]\s*([\d,.]+)', strip(box.split('class="gallerytext"')[-1]))
        try: w_, h_ = (int(re.sub(r"[,.\s]", "", m.group(1))), int(re.sub(r"[,.\s]", "", m.group(2)))) if m else (0, 0)
        except ValueError: w_, h_ = 0, 0
        out.append((ti, w_, h_))
    if depth and len(out) < 6:
        sub = s.split('id="mw-subcategories"')[1].split('id="mw-pages"')[0] if 'id="mw-subcategories"' in s else ""
        for sc in list(dict.fromkeys(re.findall(r'href="/wiki/(Category:[^"#]+)"', sub)))[:4]:
            out += cat_html(urllib.parse.unquote(sc).replace("_", " "), q, 0)
    return out

def pick_html(srcs, q, floor=600):
    kw = [w.lower() for w in re.findall(r"[A-Za-z]{4,}", q)]; seen = []
    for src in srcs:
        if src.startswith("File:"): cs = [(src, 9999, 9999)]
        else: cs = cat_html(src, q)
        cs = [c for c in cs if c[0] not in seen and (c[1] == 0 or min(c[1], c[2]) >= floor)]
        cs.sort(key=lambda c: -(sum(12 for w in kw if w in c[0].lower()) + min(8, c[1] * c[2] / 1e6)))
        for ti, w_, h_ in cs[:4]:
            seen.append(ti); i = info(ti)
            if i and i["ok"] and min(i["w"], i["h"]) >= floor:
                i["alts"] = [c[0] for c in cs[:8] if c[0] != ti]; return i
            print("  skip", ti[:70], (i or {}).get("licence"), (i or {}).get("w"), flush=True)
    return None

def main():
    man, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    redo = "--redo" in sys.argv
    rj = out / "resolved.json"; R = json.loads(rj.read_text()) if rj.exists() else {}
    cr = out / "CREDITS.csv"; credits = {}
    if cr.exists():
        for row in csv.DictReader(cr.open()): credits[row["file"]] = row
    for line in man.read_text().splitlines():
        line = line.split("#")[0].strip()
        if not line: continue
        parts = [x.strip() for x in line.split("|")]; slug, q, kind = parts[:3]
        cats = [c.strip() for c in parts[3].split(";")] if len(parts) > 3 and parts[3] else []
        if only and slug not in only: continue
        have = list(out.glob(slug + ".*")); have = [h for h in have if h.suffix in (".jpg", ".png")]
        if have and not redo: continue
        try:
            srcs = ([q] if q.startswith("File:") else []) + cats
            floor = int(parts[4]) if len(parts) > 4 and parts[4] else 600   # optional 5th column: accept a smaller scan (shown as a taped print, never full frame)
            c = pick_html(srcs, q, floor)
            if not c: print("NONE", slug, srcs, flush=True); continue
            want = 1920 if c["w"] > 1920 else max([s for s in STD if s < c["w"]] or [330])
            try: data = get(thumb_url(c["title"], want), sec=2.5, binary=True)
            except Exception: data = get(BASE + "/w/thumb.php?" + urllib.parse.urlencode(dict(f=c["title"][5:], w=want)), sec=6, binary=True)
            from PIL import Image
            im = Image.open(io.BytesIO(data)); ext = ".png" if im.mode in ("RGBA", "LA", "P") and kind == "o" else ".jpg"
            im = im.convert("RGBA" if ext == ".png" else "RGB"); f = out / (slug + ext)
            for h in have: h.unlink()
            im.save(f, quality=92) if ext == ".jpg" else im.save(f)
            R[slug] = dict(title=c["title"], licence=c["licence"], kind=kind, query=q, alts=c.get("alts", []))
            credits[f.name] = dict(file=f.name, title=c["title"], licence=c["licence"], artist=c["artist"], date=re.sub(r"\s*date QS:.*$", "", c["date"] or ""), page=c["page"], restrictions="")
            print("OK", slug, "|", c["title"][:70], "|", c["licence"], im.size, flush=True)
        except Exception as e:
            print("FAIL", slug, e, flush=True)
        rj.write_text(json.dumps(R, indent=1))
        with cr.open("w", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=["file", "title", "licence", "artist", "date", "page", "restrictions"]); w.writeheader()
            for row in credits.values():
                if (out / row["file"]).exists(): w.writerow({k: row.get(k, "") for k in w.fieldnames})

def sheet():
    from PIL import Image, ImageDraw, ImageFont
    out = pathlib.Path(sys.argv[2]); files = sorted([p for p in out.iterdir() if p.suffix in (".jpg", ".png") and not p.name.startswith("_")])
    font = ImageFont.load_default(size=16) if hasattr(ImageFont, "load_default") else None
    per, cols, tw, th = 30, 6, 320, 230
    for k in range(0, len(files), per):
        s = Image.new("RGB", (cols * tw, ((min(per, len(files) - k) + cols - 1) // cols) * th), (40, 40, 40)); d = ImageDraw.Draw(s)
        for i, f in enumerate(files[k:k + per]):
            im = Image.open(f); im.thumbnail((tw - 10, th - 34))
            x, y = (i % cols) * tw, (i // cols) * th
            bg = Image.new("RGB", im.size, (0, 160, 80)); bg.paste(im, (0, 0), im.convert("RGBA")); s.paste(bg, (x + 5, y + 5))
            d.text((x + 6, y + th - 26), f.stem[:30], fill=(255, 255, 0), font=font)
        p = out / f"_sheet_{k // per + 1}.jpg"; s.save(p, quality=80); print(p)

if __name__ == "__main__":
    sheet() if sys.argv[1] == "sheet" else main()
