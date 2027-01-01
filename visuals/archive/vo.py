"""Parse a voiceover .md into spoken units and an ESTIMATED word-level alignment.
usage: python3 -I vo.py <voiceover.md> <out align.json>
Units: narr (narrator paragraph), line (sketch line, who=B/C, name), card, sting, mark (subscribe/end screen...).
Estimated timing: narrator 146 wpm with punctuation pauses; sketch lines a bit faster; cards 3.5 s; title sting 4.5 s.
When the real voiceover exists, the same file is regenerated from the audio (forced alignment), with the
same words and units, so every shot anchored to a phrase moves to the real time automatically."""
import re, sys, json

def tokens(text):
    out = []
    for raw in text.replace('—', ' ').replace('–', ' ').replace('…', ' ').split():
        for part in raw.split('-'):
            w = re.sub(r"[^a-z0-9']", '', part.lower().replace('’', "'"))
            if w: out.append((w, raw))
    return out

HOLD = {'QUESTION CARD': 4.8, 'POLL CARD': 4.0}   # seconds: read the question, then a 3-second countdown

def parse(md):
    units, chapter = [], 'open'
    head = re.search(r'^Target: about', md, re.M)   # scripts with a prose preamble: start at the first heading
    if head: md = md[re.search(r'^## ', md, re.M).start():]
    for block in re.split(r'\n\s*\n', md):
        b = block.strip()
        if not b or b.startswith('---') or b.startswith('**') or b.startswith('Recording rules') or b.startswith('Set the title') or b.startswith('- '):
            continue
        if b.startswith('# '): continue
        if b.startswith('## '):
            h = b[3:].strip()
            if h.startswith('FACT LIST'): break
            chapter = h; continue
        for line in b.split('\n'):
            s = line.strip()
            if not s: continue
            m = re.match(r'\[(CARD|TITLE STING):\s*(.*)\]$', s)
            if m:
                units.append(dict(kind='card' if m.group(1) == 'CARD' else 'sting', text=m.group(2), chapter=chapter)); continue
            m = re.match(r'\[(SUBSCRIBE LINE|END SCREEN|MAP BEAT|CHAPTER \d+ CONTINUES|SKETCH:[^\]]*)\]$', s)
            if m:
                units.append(dict(kind='mark', text=m.group(1), chapter=chapter)); continue
            m = re.match(r'\[(QUESTION CARD|POLL CARD|QUOTE|PAUSE)\b[^"\d]*(.*)\]$', s)   # silent holds: a card the viewer reads, no narration
            if m:
                k, rest = m.groups(); sec = float(rest) if k == 'PAUSE' else float(re.search(r'hold ([\d.]+)s', rest).group(1)) if re.search(r'hold ([\d.]+)s', rest) else HOLD[k] if k in HOLD else round(1.2 + .04 * len(rest.split('"')[1]), 1)
                units.append(dict(kind='hold', text=f'{k}: {rest}', sec=sec, chapter=chapter)); continue
            if re.match(r'\[SKETCH:.*\]$', s): units.append(dict(kind='mark', text=s[1:-1], chapter=chapter)); continue
            if re.match(r'\[END SCREEN:.*\]$', s): units.append(dict(kind='mark', text='END SCREEN', chapter=chapter)); continue
            if re.match(r'\[(MAP|CHART|SPLIT SCREEN)\b.*\]$', s): continue   # edit notes
            if s == 'NARRATOR:': continue
            m = re.match(r'VOICE ([BC]) \(([^)]*)\):\s*(.*)$', s)
            if m:
                units.append(dict(kind='line', who=m.group(1), name=m.group(2), text=m.group(3), chapter=chapter)); continue
            s = re.sub(r'\s*\[ON SCREEN\b[^\]]*\]', '', s).strip()  # screen directions anywhere in a line
            s = re.sub(r'\{[A-Z]\d+\}', '', s).strip()
            if not s: continue
            if units and units[-1]['kind'] == 'line' and not units[-1]['text']: units[-1]['text'] = s; continue   # the line sits under its "VOICE B (NAME):" tag
            if units and units[-1]['kind'] == 'narr' and units[-1].get('open'):
                units[-1]['text'] += ' ' + s
            else:
                units.append(dict(kind='narr', text=s, chapter=chapter, open=True))
            units[-1]['open'] = False  # each source line is its own paragraph in these scripts
    return units

def estimate(units):
    t, words = 0.6, []
    prev = None
    for u in units:
        if u['kind'] == 'line' and prev != 'line': t += .5
        if u['kind'] != 'line' and prev == 'line': t += .5
        if u['kind'] in ('card', 'sting'):
            u['s'] = t; t += 3.5 if u['kind'] == 'card' else 4.5; u['e'] = t; u['w0'] = u['w1'] = len(words); prev = u['kind']; continue
        if u['kind'] == 'mark':
            u['s'] = u['e'] = t; u['w0'] = u['w1'] = len(words); prev = 'mark'; continue
        if u['kind'] == 'hold':
            u['s'] = t; t += u['sec']; u['e'] = t; u['w0'] = u['w1'] = len(words); prev = 'hold'; continue
        per = 60 / 146 if u['kind'] == 'narr' else 60 / 165
        u['s'] = t; u['w0'] = len(words)
        for w, raw in tokens(u['text']):
            d = per * (0.75 + 0.1 * min(len(w), 9) / 3)
            words.append(dict(w=w, s=round(t, 3), e=round(t + d, 3)))
            t += d
            if raw.endswith((',', ';', ':')): t += .22
            elif raw.endswith(('.', '?', '!', '"', '…')): t += .42
        u['e'] = t; u['w1'] = len(words)
        t += .55 if u['kind'] == 'narr' else .3
        prev = u['kind']
    for u in units: u.pop('open', None); u['s'] = round(u['s'], 3); u['e'] = round(u['e'], 3)
    return dict(source='estimate', duration=round(t + 1.0, 2), words=words, units=units)

if __name__ == '__main__':
    A = estimate(parse(open(sys.argv[1], encoding='utf-8').read()))
    json.dump(A, open(sys.argv[2], 'w'), separators=(',', ':'))
    n = sum(1 for u in A['units'] if u['kind'] == 'narr'); l = sum(1 for u in A['units'] if u['kind'] == 'line')
    print(f"{sys.argv[2]}: {len(A['words'])} words, {n} paragraphs, {l} sketch lines, {A['duration']/60:.1f} min (estimated)")
