"""YouTube captions from an alignment: python3 -I srt.py <video> [align name] -> <video>/<video>.srt
Cues of at most two lines of 42 characters, broken at punctuation where possible, timed from the word timings.
Sketch lines are prefixed with the character's name. Cards, stings and marks get no caption."""
import sys, json, re, pathlib

vid = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 else 'align'
A = json.load(open(pathlib.Path(vid) / f'{name}.json')); W = A['words']
MAXC, MAXL = 42, 2


def ntok(word):  # how many alignment tokens a written word contributes (same normalisation as film.html)
    return len([t for t in re.sub(r'[—–…-]', ' ', word.lower().replace('’', "'")).split() if re.sub(r"[^a-z0-9']", '', t)])


def ts(t):
    t = max(0, t); ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def lines_of(words):
    out, cur = [], ''
    for w in words:
        if cur and len(cur) + 1 + len(w) > MAXC: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return out + ([cur] if cur else [])


cues = []
for u in A['units']:
    if u['kind'] not in ('narr', 'line'): continue
    words = u['text'].split(); wi = u['w0']; chunk, starts = [], []
    prefix = f"{u['name'].upper()}:" if u['kind'] == 'line' and u.get('name') else ''

    def flush(end_wi):
        if not chunk: return
        s = W[starts[0]]['s'] if starts[0] < len(W) else u['s']; e = W[min(end_wi, len(W)) - 1]['e'] if end_wi > starts[0] else s + 1
        cues.append([s, e, '\n'.join(lines_of(([prefix] if prefix and not cues_in_unit else []) + chunk))])

    cues_in_unit = 0
    for w in words:
        if not chunk: starts = [wi]
        nxt = chunk + [w]
        if len(lines_of(([prefix] if prefix and not cues_in_unit else []) + nxt)) > MAXL:
            flush(wi); cues_in_unit += 1; chunk = [w]; starts = [wi]
        else: chunk = nxt
        wi += ntok(w)
        # end a cue at a sentence end once it holds a reasonable amount
        if re.search(r'[.?!]["”]?$', w) and len(' '.join(chunk)) > 28:
            flush(wi); cues_in_unit += 1; chunk = []
    flush(wi)

# no overlaps; hold short cues a little longer when there is room
for i, c in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else c[1] + 2
    c[1] = min(max(c[1] + .25, c[0] + 1.0), nxt - .04)
out = pathlib.Path(vid) / f'{vid}.srt'
out.write_text(''.join(f'{i + 1}\n{ts(s)} --> {ts(e)}\n{t}\n\n' for i, (s, e, t) in enumerate(cues)))
print(f'{out}: {len(cues)} captions')
