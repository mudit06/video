"""Search / download Wikimedia Commons files with licence metadata.
usage: commons.py search "<query>" [n]      -> candidates with licence
       commons.py get "<File:Title>" <outdir> <slug> [width]  -> download + append CREDITS.csv
"""
import sys, json, urllib.request, urllib.parse, csv, pathlib, re, time, html
UA = {"User-Agent": "DocumentaryAssetFetcher/1.0 (educational video production)"}
API = "https://commons.wikimedia.org/w/api.php"
def api(**p):
    p.update(format="json")
    for i in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(API + "?" + urllib.parse.urlencode(p), headers=UA), timeout=40)
            return json.load(r)
        except Exception as e:
            time.sleep(2 * (i + 1)); err = e
    raise err
def strip(s): return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()
def info(titles, width=2400):
    d = api(action="query", titles="|".join(titles), prop="imageinfo", iiprop="url|size|extmetadata|mime", iiurlwidth=width)
    out = []
    for pg in d["query"]["pages"].values():
        if "imageinfo" not in pg: continue
        ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
        g = lambda k: strip(m.get(k, {}).get("value", ""))
        out.append(dict(title=pg["title"], w=ii["width"], h=ii["height"], mime=ii["mime"], url=ii.get("thumburl") or ii["url"],
                        page=ii["descriptionurl"], licence=g("LicenseShortName"), artist=g("Artist")[:80], date=g("DateTimeOriginal")[:40],
                        credit=g("Credit")[:80], restrictions=g("Restrictions")))
    return out
if sys.argv[1] == "search":
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 5
    d = api(action="query", list="search", srsearch=sys.argv[2] + " filetype:bitmap", srnamespace=6, srlimit=n)
    ts = [x["title"] for x in d["query"]["search"]]
    for x in (info(ts) if ts else []):
        print(f"{x['licence'][:22]:22} {x['w']}x{x['h']:<5} {x['title'][:90]}  | {x['artist'][:40]} {x['date'][:20]}")
elif sys.argv[1] == "get":
    title, outdir, slug = sys.argv[2], pathlib.Path(sys.argv[3]), sys.argv[4]
    width = int(sys.argv[5]) if len(sys.argv) > 5 else 1920
    STD = [250, 330, 500, 960, 1280, 1920, 3840]  # Wikimedia standard thumb widths (w.wiki/GHai)
    x = info([title], width)[0]
    if x["w"] <= width:  # never fetch originals: ask for the largest standard width below the original
        sw = max([s for s in STD if s < x["w"]] or [250]); x = info([title], sw)[0]
    ok = re.search(r"public domain|^pd|cc0|cc by|cc-by", x["licence"], re.I) and not re.search(r"nc|nd", x["licence"], re.I)
    if not ok: print("SKIP licence:", x["licence"], title); sys.exit(1)
    outdir.mkdir(parents=True, exist_ok=True)
    ext = ".png" if x["url"].lower().endswith(".png") else ".jpg"
    if x["url"].lower().endswith((".tif",".tiff")): ext = ".jpg"
    f = outdir / (slug + ext)
    data = None
    for i in range(5):
        try:
            data = urllib.request.urlopen(urllib.request.Request(x["url"], headers=UA), timeout=180).read(); break
        except Exception as e:
            err = e; time.sleep(5 * (i + 1))
    if data is None: print("FAIL download", title, err); sys.exit(2)
    from PIL import Image; import io
    im = Image.open(io.BytesIO(data)); im = im.convert("RGBA" if im.mode in ("RGBA","LA","P") and ext == ".png" else "RGB")
    if max(im.size) > width: im.thumbnail((width, width), Image.LANCZOS)
    im.save(f, quality=92) if ext == ".jpg" else im.save(f)
    cr = outdir / "CREDITS.csv"; new = not cr.exists()
    with cr.open("a", newline="") as fh:
        w = csv.writer(fh)
        if new: w.writerow(["file", "title", "licence", "artist", "date", "page", "restrictions"])
        w.writerow([f.name, x["title"], x["licence"], x["artist"], x["date"], x["page"], x["restrictions"]])
    print("OK", f, x["licence"], f"{x['w']}x{x['h']}")
