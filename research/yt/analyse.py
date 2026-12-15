import json, re, statistics as st, csv, sys
rows = [l.rstrip("\n").split("\t") for l in open("channels.tsv")]
out = []; allv = []
def load(n, t):
    try: return json.load(open(f"ch{n}_{t}.json"))["entries"] or []
    except Exception: return []
for n, name, url, best in rows:
    v = [e for e in load(n, "videos") if e.get("view_count") is not None]
    s = [e for e in load(n, "shorts") if e.get("view_count") is not None]
    views = [e["view_count"] for e in v]; durs = [e["duration"] / 60 for e in v if e.get("duration")]
    tot = sum(views) or 1
    srt = sorted(views, reverse=True)
    top1 = srt[0] / tot if srt else 0
    hits = sum(1 for x in views if x >= 100000)
    med = st.median(views) if views else 0
    # order: entries are newest first; position of best video
    order = [e["id"] for e in v][::-1]
    pos = order.index(best) + 1 if best in order else None
    out.append(dict(n=n, name=name, videos=len(v), shorts=len(s), shorts_views=sum(e["view_count"] for e in s),
        total=sum(views), median=med, top1_share=round(top1 * 100), hits100k=hits,
        med_len=round(st.median(durs), 1) if durs else None, best_upload_no=pos))
    for e in v:
        allv.append(dict(ch=name, id=e["id"], title=e["title"].strip(), views=e["view_count"], mins=round((e.get("duration") or 0) / 60, 1)))
with open("channels_summary.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=out[0].keys()); w.writeheader(); w.writerows(out)
with open("all_videos.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=allv[0].keys()); w.writeheader(); w.writerows(allv)
for r in out: print(r)
print("total long videos", len(allv))
