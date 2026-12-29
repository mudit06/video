"""YouTube chapter list from an alignment: python3 -I chapters.py <video> [align name] -> <video>/CHAPTERS.txt"""
import sys, json, re, pathlib
vid = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 else 'align'
A = json.load(open(pathlib.Path(vid) / f'{name}.json'))
def ts(t): t = int(t); return f'{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}' if t >= 3600 else f'{t // 60}:{t % 60:02d}'
out = ['0:00 Intro']
for u in A['units']:
    if u['kind'] == 'card':
        parts = re.sub(r'^([IVXL]+|PROLOGUE)\s*·\s*', '', u['text']).split(' · ')
        small = {'of', 'the', 'a', 'and', 'to', 'in', 'on', 'at', 'for', 'when', 'was', 'as'}
        ws = parts[0].lower().split()
        cap = lambda w: '-'.join(x.capitalize() for x in w.split('-'))
        title = ' '.join(cap(w) if (i == 0 or i == len(ws) - 1 or w not in small) else w for i, w in enumerate(ws)).replace("'S", "'s").replace('Ai ', 'AI ')
        out.append(f"{ts(u['s'])} {title}")
    if u['kind'] == 'mark' and u['text'] == 'END SCREEN': out.append(f"{ts(u['s'])} What happens next")
for i, u in enumerate(A['units']):  # the close: first narration after the last chapter's content that starts "Go back"
    if u['kind'] == 'narr' and u['text'].startswith('Go back to') and i > len(A['units']) * .8: out.insert(-1, f"{ts(u['s'])} The lesson"); break
else:
    CLOSE = {'cuba': 'What Never Changed', 'bitcoin': 'The Coins That Never Moved'}
    for u in A['units']:
        if u['kind'] == 'narr' and u['chapter'] == 'CLOSE': out.insert(-1, f"{ts(u['s'])} {CLOSE.get(vid, 'The lesson')}"); break
p = pathlib.Path(vid) / 'CHAPTERS.txt'; p.write_text('\n'.join(out) + '\n'); print(p.read_text())
