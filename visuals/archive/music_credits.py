"""Music credits for the description: python3 -I music_credits.py <video> -> out/final/<video>_MUSIC_CREDITS.txt
Reads the tracks music.py actually used (out/<video>/audio/music_plan.txt) and their licences (music/raw/MUSIC_CREDITS.json).
A CC BY track must be credited (title, author, licence, link); CC0/public-domain tracks are credited as a courtesy."""
import sys, json, pathlib, re, urllib.parse
vid = sys.argv[1]; R = pathlib.Path(__file__).resolve().parent
plan = (R / 'out' / vid / 'audio' / 'music_plan.txt').read_text()
used = sorted(set(re.findall(r'([a-z]+ \d+\.mp3)', plan)))
meta = {m['file']: m for m in json.load(open(R.parent / 'music/raw/MUSIC_CREDITS.json'))}
lines = ['Music']
for f in used:
    m = meta[f]; name = re.sub(r'^Kevin MacLeod - | by Kevin MacLeod$', '', urllib.parse.unquote(m['title']).rsplit('.', 1)[0])
    by = [l for l in m['licence'] if l.upper().startswith('CC BY')]
    if by:
        n = by[0].split()[-1]; lic = f'Creative Commons Attribution {n} (https://creativecommons.org/licenses/by/{n}/)'
        lines.append(f'"{name}" - Kevin MacLeod (incompetech.com). Licensed under {lic}. Source: {m["page"]}')
    else:
        lines.append(f'"{name}" - public domain / CC0 recording (Wikimedia Commons). Source: {m["page"]}')
out = R / 'out/final' / f'{vid}_MUSIC_CREDITS.txt'; out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('\n'.join(lines) + '\n'); print(out); print('\n'.join(lines))
