"""Chapter-aware music bed: python3 -I music.py <video> <music folder>  -> out/<video>/audio/music.wav
Each chapter gets a mood (MOODS below). A track is picked for it by the mood word at the start of its file name
("dark 1.mp3", "calm - Track Name.mp3"...), rotating so neighbouring chapters never share a track. Tracks are
evened out in loudness, chained with crossfades when a chapter is longer than one track, and chapters change
with a 3-second crossfade that starts on the chapter card (when no one is speaking). The renderer then ducks
it under the voice. Moods are YouTube Audio Library's mood filter names."""
import sys, json, re, pathlib, subprocess, hashlib

MOODS = {  # one per section: cold open, title, each chapter card..., the lesson, the end screen
    'gold': ['dramatic', 'calm', 'inspirational', 'dark', 'bright', 'dark', 'calm', 'bright', 'dramatic', 'dark', 'dramatic', 'calm', 'dramatic', 'inspirational', 'calm'],
    'bubbles': ['dramatic', 'calm', 'bright', 'dark', 'calm', 'inspirational', 'dramatic', 'bright', 'calm', 'bright', 'dark', 'dramatic', 'inspirational', 'calm'],
    # cold open, title + Ch1 first block, Ch2 pizza, Ch3 dark market, Ch4 Mt. Gox, Ch5 2017 mania, Ch6 countries, Ch7 2022, Ch8 Wall Street, Ch9 fall of 2026, close, end screen
    'bitcoin': ['dramatic', 'calm', 'bright', 'dark', 'dramatic', 'bright', 'inspirational', 'dramatic', 'inspirational', 'dark', 'calm', 'inspirational'],
    # cold open, title + Ch1 Rome, Ch2 Continental, Ch3 assignats, Ch4 1923, Ch5 Hungary, Ch6 1970s, Ch7 Volcker, Ch8 Zimbabwe, Ch9 2021-23, Ch10 2026, close, end screen
    'inflation': ['dramatic', 'calm', 'inspirational', 'dark', 'dramatic', 'dark', 'calm', 'dramatic', 'dark', 'dramatic', 'calm', 'inspirational', 'calm'],
    # cold open, title + Ch1 apple, Ch2 Maine, Ch3 strings, Ch4 revolution, Ch5 Bay of Pigs, Ch6 secret war, Ch7 thirteen days, Ch8 standoff, Ch9 2026 (calm, neutral), close, end screen
    'cuba': ['dramatic', 'calm', 'dramatic', 'bright', 'inspirational', 'dramatic', 'dark', 'dramatic', 'inspirational', 'calm', 'inspirational', 'calm'],
}
LESSON = {'cuba': 'In 1823, John Quincy Adams said', 'bitcoin': "But there's one part of this story"}   # where the closing section starts (default: 'Go back to')
XF, LEVEL = 3.0, -18   # crossfade seconds; per-track loudness before the renderer's own music level


def ff(*a):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-v', 'error', '-y', *a], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-800:])


def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)], capture_output=True, text=True).stdout)


def boundaries(A, vid=''):
    b = [0.0]
    for u in A['units']:
        if u['kind'] in ('sting', 'card') and u['s'] - b[-1] > 10: b.append(u['s'])
    for i, u in enumerate(A['units']):
        if u['kind'] == 'narr' and u['text'].startswith(LESSON.get(vid, 'Go back to')) and i > len(A['units']) * .8: b.append(u['s']); break
    b += [u['s'] for u in A['units'] if u['kind'] == 'mark' and u['text'] == 'END SCREEN']
    return b + [A['duration']]


def main():
    vid, mdir = sys.argv[1], pathlib.Path(sys.argv[2])
    A = json.load(open(pathlib.Path(vid) / 'align.json'))
    if A.get('source') != 'audio': print('note: timings are still the estimate, not the real voice')
    b = boundaries(A, vid); n = len(b) - 1; moods = MOODS[vid]
    if len(moods) != n: print(f'note: {n} sections but {len(moods)} moods; cycling'); moods = [moods[i % len(moods)] for i in range(n)]
    out = pathlib.Path('out') / vid / 'audio'; cache = out / 'music_tracks'; cache.mkdir(parents=True, exist_ok=True)
    lib = {}
    for f in sorted(mdir.iterdir()):
        if f.suffix.lower() not in ('.mp3', '.wav', '.m4a', '.flac', '.ogg'): continue
        m = re.match(r'([a-z]+)', f.name.lower())
        c = cache / (hashlib.sha1(str(f.resolve()).encode()).hexdigest()[:12] + '.wav')
        if not c.exists(): ff('-i', str(f), '-af', f'loudnorm=I={LEVEL}:TP=-2:LRA=11', '-ar', '48000', '-ac', '2', str(c))
        lib.setdefault(m.group(1) if m else 'any', []).append((f.name, c, dur(c)))
    if not lib: sys.exit(f'no music files in {mdir}')
    every = [t for v in lib.values() for t in v]
    turn, last, plan, secs = {}, None, [], []
    for i in range(n):
        L = b[i + 1] - b[i] + (XF if i < n - 1 else 0)
        pool = lib.get(moods[i]) or every
        chain, got = [], 0.0
        while got < L + XF:   # enough music for the section, chaining tracks of the same mood
            k = turn.get(moods[i], 0); t = pool[k % len(pool)]; turn[moods[i]] = k + 1
            if not chain and t[0] == last and len(pool) > 1: continue   # no repeat across a chapter change
            chain.append(t); got += t[2] - (XF if len(chain) > 1 else 0)
        last = chain[-1][0]
        sec = out / f'_sec{i:02d}.wav'; ins = sum([['-i', str(t[1])] for t in chain], [])
        fc, cur = '', '[0]'
        for j in range(1, len(chain)): fc += f'{cur}[{j}]acrossfade=d={XF}[c{j}];'; cur = f'[c{j}]'
        fade_in = 0.5 if i == 0 else 0.01
        fc += f'{cur}atrim=0:{L:.3f},afade=t=in:d={fade_in}' + (f',afade=t=out:st={L - 6:.3f}:d=6' if i == n - 1 else '') + '[o]'
        ff(*ins, '-filter_complex', fc, '-map', '[o]', str(sec)); secs.append(sec)
        plan.append(f'{int(b[i]) // 60}:{int(b[i]) % 60:02d}  {moods[i]:<13} ' + ' + '.join(t[0] for t in chain))
        if moods[i] not in lib: plan[-1] += f'   (no "{moods[i]}" track: used other moods)'
    ins = sum([['-i', str(s)] for s in secs], []); fc, cur = '', '[0]'
    for j in range(1, len(secs)): fc += f'{cur}[{j}]acrossfade=d={XF}:c1=tri:c2=tri[x{j}];'; cur = f'[x{j}]'
    fc = fc + f'{cur}anull[o]' if fc else '[0]anull[o]'
    ff(*ins, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', str(out / 'music.wav'))
    for s in secs: s.unlink()
    (out / 'music_plan.txt').write_text('\n'.join(plan) + '\n')
    print('\n'.join(plan)); print(f'{out}/music.wav: {dur(out / "music.wav") / 60:.2f} min (video {A["duration"] / 60:.2f})')


if __name__ == '__main__':
    main()
