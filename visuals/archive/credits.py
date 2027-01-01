"""Credits for exactly the images a film uses: python3 -I credits.py <video> -> out/final/<video>_CREDITS.csv + _CREDITS.txt"""
import sys, re, csv, pathlib
import subprocess
vid = sys.argv[1]
used = {tuple(l[1:].split('/')) for l in subprocess.run(['node', 'refs.mjs', vid], capture_output=True, text=True, check=True).stdout.split()}
rows = []
for folder in ('gold', 'bubbles', 'bitcoin', 'inflation', 'canada'):
    p = pathlib.Path('/home/user/visuals/assets') / folder / 'CREDITS.csv'
    if not p.exists(): continue
    for r in csv.DictReader(p.open()):
        if (folder, pathlib.Path(r['file']).stem) in used: rows.append(r)
out = pathlib.Path('out/final'); out.mkdir(parents=True, exist_ok=True)
with (out / f'{vid}_CREDITS.csv').open('w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['file', 'title', 'licence', 'artist', 'date', 'page', 'restrictions']); w.writeheader(); w.writerows(rows)
txt = ['IMAGE CREDITS (Wikimedia Commons)'] + [f"{r['title'][5:].rsplit('.', 1)[0][:80]}: {re.sub(r'\\s+', ' ', r['artist']) or 'unknown'}, {r['licence']}, {r['page']}" for r in rows if not re.search(r'public domain|^pd|cc0|cc-zero', r['licence'], re.I)]
txt += ['', 'All other images: public domain or CC0.']
(out / f'{vid}_CREDITS.txt').write_text('\n'.join(txt) + '\n')
missing = sorted(f'{a}/{b}' for a, b in used if not any(pathlib.Path(r['file']).stem == b for r in rows))
print(f'{vid}: {len(rows)} credited images; description text in out/final/{vid}_CREDITS.txt' + (f'; no credit row yet: {" ".join(missing)}' if missing else ''))
