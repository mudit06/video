"""
Download the transcripts of the top videos from the 20-channel study.
Uses ONLY Python's built-in libraries: nothing to install.

Run it on YOUR OWN PC (YouTube blocks cloud servers):
    1. Save this file, e.g. to your Downloads folder.
    2. In PowerShell:   cd $HOME\\Downloads
                        python get_transcripts.py
It creates a folder "transcripts" next to this file, with one .txt per
video (timestamped lines). Upload those files back to the Claude session.
"""
import html, http.cookiejar, json, pathlib, re, time, urllib.request
import xml.etree.ElementTree as ET

VIDEOS = {
    # The subscriber machines: their best videos
    "ethos_crusades_462k":            "oxkl8knOUgw",
    "ziro_russia_411k":               "piAKzRm1i_c",
    "entirewar_vietnam_1.1M":         "OqKTrSlQXSA",
    "depththeory_spermwhale_10M":     "fGcgWaswMns",
    "historysuitcase_empires_136k":   "0uzlhAdDbWE",
    # Money and history formats closest to our niche
    "ziro_korea_rich_poor_311k":      "YD-ZAxd3aFY",
    "ziro_us_latam_rich_poor_307k":   "_ZSGIhL6bRA",
    "anatomy_icemelt_1.6M":           "ByCXMrnK18o",
    "cozymachines_snowcruiser_394k":  "LDXnMuUTzCo",
    "southerly_packer_cattle":        "PMdnq53oQrg",
}

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
opener.addheaders = [("User-Agent", UA), ("Accept-Language", "en-US,en;q=0.9")]


def get(url, data=None):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with opener.open(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def fetch(vid):
    page = html.unescape(get(f"https://www.youtube.com/watch?v={vid}"))
    if 'action="https://consent.youtube.com/s"' in page:  # EU cookie wall
        m = re.search('name="v" value="(.*?)"', page)
        jar.set_cookie(http.cookiejar.Cookie(0, "CONSENT", "YES+" + (m.group(1) if m else ""), None, False,
                       ".youtube.com", True, True, "/", True, False, None, False, None, None, {}))
        page = html.unescape(get(f"https://www.youtube.com/watch?v={vid}"))
    m = re.search(r'"INNERTUBE_API_KEY":\s*"([a-zA-Z0-9_-]+)"', page)
    if not m:
        raise RuntimeError("YouTube page not readable (blocked or changed)")
    body = json.dumps({"context": {"client": {"clientName": "ANDROID", "clientVersion": "20.10.38"}},
                       "videoId": vid}).encode()
    player = json.loads(get(f"https://www.youtube.com/youtubei/v1/player?key={m.group(1)}", body))
    tracks = player.get("captions", {}).get("playerCaptionsTracklistRenderer", {}).get("captionTracks", [])
    if not tracks:
        raise RuntimeError("no captions: " + str(player.get("playabilityStatus", {}).get("reason", "")))
    # prefer hand-made English, then auto English, then anything
    en = [t for t in tracks if t["languageCode"].startswith("en")]
    track = sorted(en or tracks, key=lambda t: t.get("kind") == "asr")[0]
    xml = get(track["baseUrl"].replace("&fmt=srv3", ""))
    lines = []
    for el in ET.fromstring(xml):
        if el.text:
            s = float(el.attrib.get("start", 0))
            text = re.sub(r"<[^>]+>", "", html.unescape(el.text)).replace("\n", " ")
            lines.append(f"[{int(s // 60):02d}:{int(s % 60):02d}] {text}")
    return track["languageCode"] + (" (auto)" if track.get("kind") == "asr" else ""), lines


out = pathlib.Path(__file__).with_name("transcripts")
out.mkdir(exist_ok=True)
for name, vid in VIDEOS.items():
    try:
        lang, lines = fetch(vid)
        (out / f"{name}.txt").write_text(f"https://youtu.be/{vid}  [{lang}]\n" + "\n".join(lines), encoding="utf-8")
        print(f"OK   {name}  ({len(lines)} lines, {lang})")
    except Exception as e:
        print(f"FAIL {name}: {type(e).__name__}: {str(e)[:150]}")
    time.sleep(2)
print(f"\nDone. Upload the files in: {out}")
