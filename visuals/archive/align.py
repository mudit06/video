"""Real-voice alignment: no speech model needed.
  python3 -I align.py sheet <video> <voiceover.md>            -> <video>/RECORDING_SHEET.md + <video>/segments.json
  python3 -I align.py build <video> <voiceover.md> <audio dir> -> <video>/align.json (real timings), <video>/voice.wav
The script is cut into numbered SEGMENTS: N01, N02... (narrator runs between sketches/cards) and L01, L02... (one
sketch line each). Each audio file starts with its segment id (e.g. "N07.mp3", "N07 croesus.wav", "L12_law.mp3").
Inside a segment, words are timed by matching detected silences to the script's punctuation (paragraph > sentence >
comma) with a monotonic DP, then interpolating between matched pauses. Cards, the title sting and sketch gaps are
inserted as silence exactly as in the estimate, so shots anchored to phrases land on the real words."""
import sys, json, re, subprocess, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vo import parse, tokens, estimate

GAP = dict(card=3.5, sting=4.5, sketch_in=.5, sketch_out=.5, line=.3)

def segments(units):
    segs, cur = [], None
    nN = nL = 0
    for i, u in enumerate(units):
        if u['kind'] == 'narr':
            if cur is None: nN += 1; cur = dict(id=f'N{nN:02d}', kind='narr', units=[], chapter=u['chapter']); segs.append(cur)
            cur['units'].append(i)
        else:
            cur = None
            if u['kind'] == 'line': nL += 1; segs.append(dict(id=f'L{nL:02d}', kind='line', units=[i], who=u['who'], name=u['name'], chapter=u['chapter']))
    return segs

def sheet(vid, md):
    units = parse(open(md, encoding='utf-8').read()); segs = segments(units)
    out = [f'# Recording sheet: {vid}', '', 'One audio file per row. Start each file name with its ID (N01.mp3, L01.mp3...); anything after the ID is ignored. MP3, WAV or M4A.',
           'Narrator files (N): your main voice. Sketch files (L): VOICE B or VOICE C as shown, one line per file.',
           'Paste exactly the text shown. Leave the natural pauses in; trailing silence is fine. No music.', '']
    for s in segs:
        if s['kind'] == 'narr':
            txt = '\n\n'.join(units[i]['text'] for i in s['units'])
            out += [f'## {s["id"]} · NARRATOR · {s["chapter"]}  ({len(txt)} characters)', '', txt, '']
        else:
            u = units[s['units'][0]]; out += [f'## {s["id"]} · VOICE {u["who"]} ({u["name"]})', '', u['text'], '']
    p = pathlib.Path(vid); (p / 'RECORDING_SHEET.md').write_text('\n'.join(out), encoding='utf-8')
    (p / 'segments.json').write_text(json.dumps(segs))
    print(f'{vid}: {sum(s["kind"]=="narr" for s in segs)} narrator files, {sum(s["kind"]=="line" for s in segs)} sketch-line files')

def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *a], capture_output=True, text=True)

def load(path, wav):  # decode to 48k mono wav, return duration
    r = ff('-y', '-i', str(path), '-ac', '1', '-ar', '48000', str(wav))
    if r.returncode: sys.exit(r.stderr[-400:])
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)], capture_output=True, text=True).stdout)

def silences(wav, dur, noise=-38, mind=.16):
    r = ff('-i', str(wav), '-af', f'silencedetect=noise={noise}dB:d={mind}', '-f', 'null', '-')
    S, s0 = [], None
    for l in r.stderr.split('\n'):
        m = re.search(r'silence_start: (-?[\d.]+)', l)
        if m: s0 = max(0, float(m.group(1)))
        m = re.search(r'silence_end: ([\d.]+)', l)
        if m and s0 is not None: S.append((s0, float(m.group(1)))); s0 = None
    if s0 is not None: S.append((s0, dur))
    return S

def time_words(toks, S, dur):
    """toks: [(w, raw)]. Returns [(s, e)] per word, in file time."""
    lead = S[0][1] if S and S[0][0] <= .05 else 0.0                     # speech starts after leading silence
    tail = S[-1][0] if S and S[-1][1] >= dur - .05 else dur              # and ends before trailing silence
    inner = [s for s in S if s[0] > lead + .05 and s[1] < tail - .05]
    est, t = [], 0.0                                                     # estimated relative timing (same model as vo.py)
    wts = []
    for w, raw in toks:
        d = .41 * (.75 + .1 * min(len(w), 9) / 3); est.append((t, t + d)); t += d
        k = 3 if raw.endswith(('¶',)) else 2 if raw.endswith(('.', '?', '!', '"', '”', '…')) else 1 if raw.endswith((',', ';', ':')) else 0
        wts.append(k); t += (.42 if k >= 2 else .22 if k == 1 else 0)
    T = t; span = max(.1, tail - lead); sc = span / T
    B = [i for i in range(len(toks) - 1) if wts[i] > 0]                  # candidate pause boundaries (after word i)
    bt = [lead + (est[i][1] + est[i + 1][0]) / 2 * sc for i in B]
    # DP: match silences (in order) to boundaries (in order); skipping a silence costs 1.2, skipping a boundary costs by weight
    n, m = len(inner), len(B); INF = 1e9
    C = [[INF] * (m + 1) for _ in range(n + 1)]; P = [[None] * (m + 1) for _ in range(n + 1)]; C[0][0] = 0
    skipB = lambda j: {1: .15, 2: .6, 3: 1.2}[wts[B[j]]]
    for i in range(n + 1):
        for j in range(m + 1):
            c = C[i][j]
            if c >= INF: continue
            if i < n and c + 1.2 < C[i + 1][j]: C[i + 1][j] = c + 1.2; P[i + 1][j] = (i, j, 0)
            if j < m and c + skipB(j) < C[i][j + 1]: C[i][j + 1] = c + skipB(j); P[i][j + 1] = (i, j, 0)
            if i < n and j < m:
                mid = (inner[i][0] + inner[i][1]) / 2; dev = abs(mid - bt[j]) / max(1.5, .12 * span)
                dl = inner[i][1] - inner[i][0]; want = .55 if wts[B[j]] >= 2 else .25
                cc = c + dev * dev + .3 * abs(math.log(max(dl, .05) / want)) - .4 * wts[B[j]]
                if cc < C[i + 1][j + 1]: C[i + 1][j + 1] = cc; P[i + 1][j + 1] = (i, j, 1)
    i, j, pairs = n, m, []
    while (i, j) != (0, 0):
        pi, pj, mt = P[i][j]
        if mt: pairs.append((B[pj], inner[pi]))
        i, j = pi, pj
    pairs.reverse()
    # anchors: (word index boundary, real end of word, real start of next word)
    anchors = [(-1, lead, lead)] + [(b, s[0], s[1]) for b, s in pairs] + [(len(toks) - 1, tail, tail)]
    out = [None] * len(toks)
    for (b0, _, st), (b1, en, _) in zip(anchors, anchors[1:]):
        ws = list(range(b0 + 1, b1 + 1))
        if not ws: continue
        e0, e1 = est[ws[0]][0], est[ws[-1]][1]; k = (en - st) / max(1e-3, e1 - e0)
        for w in ws: out[w] = (st + (est[w][0] - e0) * k, st + (est[w][1] - e0) * k)
    return out, len(pairs), len(B)

def time_words_exact(toks, S, dur, sents):
    """Generated voice: sentence starts/ends are known exactly (from the generator's <ID>.json). Inside each
    sentence, commas are still matched to pauses as usual."""
    if sum(x['n'] for x in sents) != len(toks): return None
    out, i = [], 0
    for x in sents:
        a, b = x['s'], x['e']; sub = toks[i:i + x['n']]; i += x['n']
        if not sub: continue
        inner = [(max(0, s0 - a), min(b, s1) - a) for s0, s1 in S if s0 > a + .05 and s1 < b - .05]
        tw, _, _ = time_words(sub, inner, b - a)
        out += [(a + p, a + q) for p, q in tw]
    return out, len(sents), len(sents)

def build(vid, md, adir):
    units = parse(open(md, encoding='utf-8').read()); segs = segments(units); est = estimate(parse(open(md, encoding='utf-8').read()))
    files = {}
    for f in sorted(pathlib.Path(adir).iterdir()):
        m = re.match(r'([NL]\d+)', f.name.upper())
        if m and f.suffix.lower() in ('.mp3', '.wav', '.m4a', '.flac', '.ogg'): files.setdefault(m.group(1), f)
    missing = [s['id'] for s in segs if s['id'] not in files]
    if missing: sys.exit('missing audio for: ' + ' '.join(missing))
    tmp = pathlib.Path(vid) / '_aud'; tmp.mkdir(exist_ok=True)
    seg_of = {i: s for s in segs for i in s['units']}
    t, words, parts, prev = .6, [], [], None   # parts: (file wav, start time on master)
    done = set(); report = []
    for ui, u in enumerate(units):
        if u['kind'] == 'line' and prev != 'line': t += GAP['sketch_in']
        if u['kind'] != 'line' and prev == 'line': t += GAP['sketch_out']
        if u['kind'] in ('card', 'sting'):
            u['s'] = t; t += GAP[u['kind']]; u['e'] = t; u['w0'] = u['w1'] = len(words); prev = u['kind']; continue
        if u['kind'] == 'hold': u['s'] = t; t += u['sec']; u['e'] = t; u['w0'] = u['w1'] = len(words); prev = 'hold'; continue
        if u['kind'] == 'mark': u['s'] = u['e'] = t; u['w0'] = u['w1'] = len(words); prev = 'mark'; continue
        s = seg_of[ui]
        if s['id'] in done: prev = u['kind']; continue
        done.add(s['id']); wav = tmp / f'{s["id"]}.wav'; dur = load(files[s['id']], wav)
        toks = []
        for k, i in enumerate(s['units']):
            tk = tokens(units[i]['text'])
            if tk and k < len(s['units']) - 1: tk[-1] = (tk[-1][0], tk[-1][1] + '¶')   # paragraph break
            toks.append(tk)
        flat = [x for tk in toks for x in tk]
        S = silences(wav, dur); side = files[s['id']].with_suffix('.json'); ex = None
        if side.exists(): ex = time_words_exact(flat, S, dur, json.load(open(side))['sentences'])
        if side.exists() and ex is None: print(f"{s['id']}: timing file does not match the script, falling back to pauses")
        tw, hit, cand = ex or time_words(flat, S, dur)
        lead = tw[0][0] if tw else 0; base = t - lead + (0 if s['kind'] == 'line' else 0)
        parts.append((wav, base)); report.append(f'{s["id"]}: {dur:6.1f}s, ' + (f'exact timing, {hit} sentences' if ex else f'pauses matched {hit}/{cand}'))
        wi = 0
        for k, i in enumerate(s['units']):
            uu = units[i]; uu['w0'] = len(words); uu['s'] = round(base + tw[wi][0], 3)
            for w, raw in toks[k]:
                a, b_ = tw[wi]; words.append(dict(w=w, s=round(base + a, 3), e=round(base + b_, 3))); wi += 1
            uu['w1'] = len(words); uu['e'] = round(base + tw[wi - 1][1], 3)
        t = base + tw[-1][1] + (GAP['line'] if s['kind'] == 'line' else .55)
        prev = u['kind']
    dur = t + 1.5
    A = dict(source='audio', duration=round(dur, 2), words=words, units=units)
    p = pathlib.Path(vid)
    if (p / 'align.json').exists() and json.load(open(p / 'align.json')).get('source') == 'estimate': (p / 'align.json').rename(p / 'align_estimate.json')
    json.dump(A, open(p / 'align.json', 'w'), separators=(',', ':'))
    # master voice track: every segment placed at its start time
    inputs, flt = [], []
    for k, (wav, st) in enumerate(parts):
        inputs += ['-i', str(wav)]; flt.append(f'[{k}]adelay={int(max(0, st) * 1000)}:all=1[a{k}]')
    flt.append(''.join(f'[a{k}]' for k in range(len(parts))) + f'amix=inputs={len(parts)}:normalize=0:dropout_transition=0,apad=whole_dur={dur:.2f}[out]')
    script = tmp / 'mix.txt'; script.write_text(';'.join(flt))
    r = ff('-y', *inputs, '-filter_complex_script', str(script), '-map', '[out]', '-ar', '48000', '-ac', '2', str(p / 'voice.wav'))
    if r.returncode: sys.exit(r.stderr[-600:])
    print('\n'.join(report)); print(f'{vid}/align.json + voice.wav: {dur/60:.1f} min (estimate was {est["duration"]/60:.1f})')

if __name__ == '__main__':
    cmd, vid, md = sys.argv[1:4]
    if cmd == 'sheet': sheet(vid, md)
    elif cmd == 'build': build(vid, md, sys.argv[4])
