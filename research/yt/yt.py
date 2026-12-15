import json, re, sys, requests
S = requests.Session()
S.headers.update({"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
                  "Accept-Language": "en-US,en;q=0.9"})
S.cookies.set("CONSENT", "YES+1", domain=".youtube.com")

def page(url):
    h = S.get(url, timeout=30).text
    m = re.search(r"ytcfg\.set\((\{.*?\})\);", h)
    cfg = json.loads(m.group(1)) if m else {}
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", h)
    data = json.loads(m.group(1)) if m else {}
    return h, cfg, data

def api(cfg, ep, body):
    ctx = cfg["INNERTUBE_CONTEXT"]
    r = S.post(f"https://www.youtube.com/youtubei/v1/{ep}?prettyPrint=false", json={"context": ctx, **body}, timeout=30)
    return r.json()

def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key: yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o: yield from walk(v, key)

def transcript(vid):
    h, cfg, data = page(f"https://www.youtube.com/watch?v={vid}")
    params = next(walk(data, "getTranscriptEndpoint"), None)
    if not params: return None, "no transcript panel"
    j = api(cfg, "get_transcript", {"params": params["params"]})
    segs = []
    for s in walk(j, "transcriptSegmentRenderer"):
        t = "".join(r.get("text", "") for r in s.get("snippet", {}).get("runs", []))
        segs.append((int(s.get("startMs", 0)) / 1000, t))
    return segs, None
