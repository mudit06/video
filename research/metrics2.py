import re, sys, pathlib, csv
REHOOK = [r"here'?s the (twist|strange|thing|catch|part|problem|crazy|surprise|kicker|uncomfortable)",
 r"but wait", r"it gets worse", r"and it got worse", r"but that'?s not", r"that'?s only (a|half)",
 r"turns out", r"plot twist", r"you'?d think", r"(almost )?nobody (knows|expected|saw)",
 r"surprise", r"the answer", r"you('ve| have) probably", r"but here'?s", r"here'?s where",
 r"was about to", r"is about to", r"were about to", r"are about to", r"pick one", r"by the end of this"]
def load(p):
    lines = pathlib.Path(p).read_text(encoding="utf-8-sig").splitlines()
    ts=[]; txt=[]
    for l in lines[1:]:
        m = re.match(r"\[(\d+):(\d+)\]\s*(.*)", l)
        if m: ts.append(int(m[1])*60+int(m[2])); txt.append(m[3])
    return ts, txt
rows=[]
for p in sorted(sys.argv[1:]):
    ts, txt = load(p)
    text = " ".join(txt); low = text.lower()
    mins = (ts[-1]+3)/60 if ts else 1
    words = len(re.findall(r"[A-Za-z0-9']+", re.sub(r"\[(music|laughter|applause|clears throat|snorts|gasps)\]","",text)))
    rh = sum(len(re.findall(r, low)) for r in REHOOK)
    q = text.count("?")
    rem = len(re.findall(r"\bremember\b", low))
    mp = len(re.findall(r"\bmaps?\b", low))
    dlg = text.count(">>")
    sub = [ts[i] for i,t in enumerate(txt) if "subscribe" in t.lower()]
    first_q = next((ts[i] for i,t in enumerate(txt) if "?" in t), None)
    rows.append(dict(name=pathlib.Path(p).stem, mins=round(mins,1), wpm=round(words/mins), rehook10=round(rh/mins*10,1),
        q10=round(q/mins*10,1), remember=rem, maps=mp, dialog_marks=dlg,
        sub_at=("/".join(f"{s//60}:{s%60:02d}" for s in sub) or "-"), first_q=(f"{first_q//60}:{first_q%60:02d}" if first_q is not None else "-")))
w = csv.DictWriter(sys.stdout, fieldnames=list(rows[0]), delimiter="\t"); w.writeheader(); w.writerows(rows)
