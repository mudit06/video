"""Automated voiceover: Kokoro reads a recording sheet and writes one finished file per segment.
  python3 -I generate.py <recording sheet .md> <out dir> [--only N01,L03,S02] [--force]
-> <out dir>/N01.wav, L01.wav ... S01.wav (48 kHz, finished), plus manifest.json.
Files whose text and voice are unchanged since the last run are skipped, so after a script edit only the
changed segments are regenerated. Numbers, years and hard names go through normalize.py first.
Each sentence is generated on its own, trimmed to its speech and joined with fixed pauses, and its exact start and
end are written to <ID>.json (with its word count, counted the way the aligner counts), so align.py places every
sentence on the exact frame instead of guessing from pauses."""
import sys, re, json, time, hashlib, pathlib, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); from normalize import normalize
sys.path.insert(0, str(HERE.parent / 'archive')); from vo import tokens

# who reads what: (voice, speed). A voice can be a blend, e.g. 'am_michael+am_fenrir'.
CAST = {'N': ('am_michael', .95),   # narrator
        'B': ('bm_lewis', .88),     # sketch VOICE B
        'C': ('am_puck', .88),      # sketch VOICE C
        'S': ('am_michael', .95)}   # Shorts openers (narrator)
LEAD, TAIL, SENT, PARA = .3, .5, .36, .8   # seconds of silence: before, after, between sentences, between paragraphs
HOLD = [   # planned silences: extra seconds after a paragraph that ends with this text (countdowns, held beats)
    ('Take a guess.', 2.4), ('Pause for a second and guess.', 2.4), ('to kill one man do you think it found?', 2.4), ("Now here's the twist.", .5),
    ('the Maine exploded.', .5), ('And one thing has never changed.', .9)]
PAD0, PAD1, THR = .03, .08, .006          # keep this much around detected speech; speech threshold (RMS, 10 ms)
FINISH = 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=200,aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=9'


def read_sheet(path):
    t = pathlib.Path(path).read_text(encoding='utf-8')
    segs = []
    for m in re.finditer(r'^## (N\d+|L\d+) · (?:NARRATOR|VOICE ([BC]))[^\n]*\n(.*?)(?=^## |\Z)', t, re.M | re.S):
        sid, who, body = m.group(1), m.group(2) or 'N', m.group(3).strip()
        segs.append(dict(id=sid, who=who, paras=[p.strip() for p in body.split('\n\n') if p.strip()]))
    for m in re.finditer(r'^- \*\*(S\d+)\*\*: (.+)$', t, re.M):
        segs.append(dict(id=m.group(1), who='S', paras=[m.group(2).strip()]))
    return segs


def sentences(p):
    """Split at . ? ! (plus closing quotes) followed by a space, but not after initials or common abbreviations."""
    out, start = [], 0
    for m in re.finditer(r'[.?!…]+["”’)]*(?=\s|$)', p):
        chunk = p[start:m.end()]
        if m.end() < len(p) and re.search(r'(\b[A-Z]\.[A-Z]\.|\b(?:Mr|Mrs|Dr|St|Mt|vs|No)\.)$', chunk): continue
        out.append(chunk.strip()); start = m.end()
    if p[start:].strip(): out.append(p[start:].strip())
    return [x for x in out if x]


def speech_span(w, sr):
    f = int(sr * .01); n = len(w) // f
    if n == 0: return 0, len(w)
    rms = np.sqrt((w[:n * f].reshape(n, f).astype(np.float64) ** 2).mean(1)); on = np.nonzero(rms > THR)[0]
    if not len(on): return 0, len(w)
    return max(0, on[0] * f - int(PAD0 * sr)), min(len(w), (on[-1] + 1) * f + int(PAD1 * sr))


def style(k, voice):
    return np.mean([k.get_voice_style(v) for v in voice.split('+')], axis=0) if '+' in voice else voice


def main():
    a = sys.argv[1:]
    force = '--force' in a; a = [x for x in a if x != '--force']
    only = None
    if '--only' in a: i = a.index('--only'); only = set(a[i + 1].split(',')); del a[i:i + 2]
    sheet, out = a[0], pathlib.Path(a[1]); out.mkdir(parents=True, exist_ok=True)
    mf = out / 'manifest.json'; man = json.loads(mf.read_text()) if mf.exists() else {}
    segs = [s for s in read_sheet(sheet) if not only or s['id'] in only]
    k = Kokoro(str(HERE / 'models/kokoro-v1.0.onnx'), str(HERE / 'models/voices-v1.0.bin'))
    t_all, made, kept, total = time.time(), 0, 0, 0.0
    for s in segs:
        voice, speed = CAST[s['who']]
        paras = [sentences(re.sub(r'\s*\[[^\]]*\]', '', p)) for p in s['paras']]    # never speak [directions]
        spoken = [[normalize(x) for x in para] for para in paras]
        hold = [next((x for h, x in HOLD if p.rstrip().endswith(h)), 0) for p in s['paras']]
        if s['paras'][-1].strip() == 'Ninety miles.': hold[-1] = 2.4   # the closing beat: the ruler holds in silence
        key = hashlib.sha1(json.dumps([voice, speed, LEAD, TAIL, SENT, PARA, PAD0, PAD1, THR, FINISH, spoken] + ([hold] if any(hold) else [])).encode()).hexdigest()
        dst = out / f"{s['id']}.wav"
        if not force and dst.exists() and (out / f"{s['id']}.json").exists() and man.get(s['id'], {}).get('key') == key:
            kept += 1; total += man[s['id']]['dur']; continue
        t0 = time.time(); lang = 'en-gb' if voice.startswith('b') else 'en-us'; st = style(k, voice)
        parts, timing, pos, sr = [], [], 0, 24000
        def gap(sec):
            nonlocal pos
            parts.append(np.zeros(int(sr * sec), dtype=np.float32)); pos += int(sr * sec)
        gap(LEAD)
        for pi, (para, sp) in enumerate(zip(paras, spoken)):
            if pi: gap(PARA + hold[pi - 1])
            for si, (orig, txt) in enumerate(zip(para, sp)):
                if si: gap(SENT)
                w, sr = k.create(txt, voice=st, speed=speed, lang=lang)
                a0, a1 = speech_span(w, sr); w = w[a0:a1].astype(np.float32)
                timing.append(dict(n=len(tokens(orig)), s=round((pos + int(PAD0 * sr)) / sr, 3), e=round((pos + len(w) - int(PAD1 * sr)) / sr, 3), para=pi, text=orig[:60]))
                parts.append(w); pos += len(w)
        gap(TAIL + hold[-1])
        wav = np.concatenate(parts)
        raw = out / f"{s['id']}.raw.wav"; sf.write(raw, wav, sr)
        tmp = out / f"{s['id']}.tmp.wav"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', FINISH, '-ar', '48000', '-c:a', 'pcm_s24le', str(tmp)], check=True)
        raw.unlink(); tmp.replace(dst)
        dur = len(wav) / sr; total += dur; made += 1
        (out / f"{s['id']}.json").write_text(json.dumps(dict(id=s['id'], voice=voice, sentences=timing), indent=0))
        man[s['id']] = dict(key=key, voice=voice, dur=round(dur, 2))
        mf.write_text(json.dumps(man, indent=1))
        print(f"{s['id']} {voice:<12} {dur:6.1f}s audio in {time.time() - t0:5.1f}s", flush=True)
    print(f'done: {made} generated, {kept} unchanged, {total / 60:.1f} min of audio, {time.time() - t_all:.0f}s', flush=True)


if __name__ == '__main__':
    main()
