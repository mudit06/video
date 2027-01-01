"""Finds stretches where the picture barely changes for 5 seconds or more: python3 -I static_check.py <film.mp4> <timeline.json> [limit]
timeline.json comes from: node film.mjs <film> timeline"""
import sys, json, subprocess, numpy as np
mp4, tl = sys.argv[1], json.load(open(sys.argv[2])); lim = float(sys.argv[3]) if len(sys.argv) > 3 else 1.3
w, h, fps = 160, 90, 2
raw = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '4', '-skip_frame', 'nokey' if '--key' in sys.argv else 'default', '-i', mp4, '-vf', f'fps={fps},scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16); n = len(F); k = 5 * fps
# 5-second windows in which no frame differs from the first one by more than `lim` grey levels on average
bad = [i for i in range(n - k) if max(np.abs(F[i + j] - F[i]).mean() for j in range(2, k + 1, 2)) < lim]
runs = []
for i in bad:
    if runs and i <= runs[-1][1] + 1: runs[-1][1] = i
    else: runs.append([i, i])
tot = 0
for a, b in runs:
    s, e = a / fps, b / fps + 5; tot += e - s; ids = [i for i, x in enumerate(tl) if x['s'] < e - .5 and x['s'] + x['d'] > s + .5]
    print(f"{int(s // 60)}:{s % 60:04.1f} {e - s:4.1f}s  " + ', '.join(f"#{i} {tl[i]['type']} \"{tl[i]['at'][:34]}\"" for i in ids))
print(f'{len(runs)} static stretches, {tot:.0f}s of {n / fps:.0f}s')
