// node film.mjs <video> check                  -> anchor errors + missing assets + shot count
// node film.mjs <video> sheet [from to]        -> contact sheets, one frame per shot (out/<video>/sheet_*.jpg)
// node film.mjs <video> cues                   -> out/<video>/sfx_cues.json for sfx_synth.py
// node film.mjs <video> stills t1 t2 ...       -> frames at times (seconds)
// node film.mjs <video> video out.mp4 [--fps 12] [--workers 3] [--cap] [--from s --to s]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(DIR) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const [vid, mode, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf('--' + k); return i < 0 ? undefined : rest[i + 1]; };
const cap = rest.includes('--cap');
const br = await chromium.launch();
async function open() {
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  pg.on('console', m => m.type() === 'error' && console.error('console:', m.text().slice(0, 600)));
  await pg.goto(`http://127.0.0.1:${port}/film.html?v=${vid}&render=1${cap ? '&cap=1' : ''}${opt('align') ? '&align=' + opt('align') : ''}`);
  await pg.waitForFunction('window.READY===true', null, { timeout: 300000 }); return pg;
}
const grab = async (pg, f, q = .9) => Buffer.from((await pg.evaluate(([f, q]) => { render(f); return document.getElementById('cv').toDataURL('image/jpeg', q); }, [f, q])).split(',')[1], 'base64');
const OUT = path.join(DIR, 'out', vid); fs.mkdirSync(OUT, { recursive: true });
const pg = await open();
const info = await pg.evaluate(() => ({ nf: NF, fps: FPS, tl: TLX, errs: ERRS, missing: MISSING }));
if (mode === 'check') {
  console.log(`${info.tl.length} shots, ${(info.nf / info.fps / 60).toFixed(1)} min`);
  console.log('anchor errors:', info.errs.length ? info.errs.join('\n  ') : 'none');
  console.log('missing assets:', info.missing.length ? info.missing.join(' ') : 'none');
  const long = info.tl.map((e, i) => [i, e]).filter(([i, e]) => e.d > 14 && !['sketch', 'map', 'chart'].includes(e.type)); console.log('long holds (>14s):', long.map(([i, e]) => `#${i} ${e.type} ${e.d.toFixed(1)}s "${e.at.slice(0, 40)}"`).join('\n  ') || 'none');
}
if (mode === 'timeline') fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(info.tl));
if (mode === 'sheet') {
  const { execFileSync } = await import('child_process');
  const a = +(rest[0] || 0), b = +(rest[1] || info.tl.length); const tmp = fs.mkdtempSync(path.join(OUT, 'tmp'));
  for (let i = a; i < Math.min(b, info.tl.length); i++) { const e = info.tl[i]; const at = opt('at') || 'mid'; const t = at === 'early' ? e.s + Math.min(.9, e.d * .3) : at === 'late' ? e.s + Math.max(e.d * .5, e.d - .25) : e.s + Math.min(e.d * .7, Math.max(2.2, e.d * .55)); fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.jpg`), await grab(pg, Math.round(t * info.fps), .8)); }
  execFileSync('python3', ['-I', path.join(DIR, 'sheet.py'), tmp, path.join(OUT, `sheet_${a}-${b - 1}${opt('at') ? '_' + opt('at') : ''}.jpg`), JSON.stringify(info.tl.slice(a, b).map((e, k) => `#${a + k} ${e.type} ${Math.floor(e.s / 60)}:${String(Math.floor(e.s % 60)).padStart(2, '0')}`))]);
  fs.rmSync(tmp, { recursive: true }); console.log('sheet', a, b);
}
if (mode === 'cues') { const c = await pg.evaluate(() => sfxCues()); fs.writeFileSync(path.join(OUT, 'sfx_cues.json'), JSON.stringify(c)); const k = {}; c.cues.forEach(x => k[x.type] = (k[x.type] || 0) + 1); console.log('cues', c.cues.length, JSON.stringify(k)); }
if (mode === 'stills') for (const s of rest.filter(x => !x.startsWith('--'))) { fs.writeFileSync(path.join(OUT, `still_${s}.jpg`), await grab(pg, Math.round(+s * info.fps))); console.log('still', s); }
if (mode === 'video') {
  const out = rest[0], fps = +(opt('fps') || 24), step = Math.round(info.fps / fps), nw = +(opt('workers') || 3);
  const f0 = Math.round((+(opt('from') || 0)) * info.fps), f1 = Math.min(info.nf, Math.round((+(opt('to') || 1e9)) * info.fps));
  const frames = []; for (let f = f0; f < f1; f += step) frames.push(f);
  const chunk = Math.ceil(frames.length / nw), parts = [], t0 = Date.now();
  await Promise.all([...Array(nw)].map(async (_, w) => {
    const my = frames.slice(w * chunk, (w + 1) * chunk); if (!my.length) return; const p = w === 0 ? pg : await open();
    const part = path.join(OUT, `part_${w}.mp4`); parts[w] = part;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', opt('crf') || (fps < 24 ? '24' : '18'), '-pix_fmt', 'yuv420p', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let k = 0; k < my.length; k++) { if (!ff.stdin.write(await grab(p, my[k], .88))) await new Promise(r => ff.stdin.once('drain', r)); if (w === 0 && k % 600 === 0) console.log(`worker0 ${k}/${my.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  fs.writeFileSync(path.join(OUT, 'parts.txt'), parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  const { execFileSync } = await import('child_process');
  const aud = opt('audio'), mus = opt('music'), sfx = opt('sfx'), from = +(opt('from') || 0);
  if (!aud) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt'), '-c', 'copy', '-movflags', '+faststart', out]);
  else { // voice + optional effects + optional music ducked under the voice; two-pass loudness to -14 LUFS for YouTube
    const a = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt'), '-ss', String(from), '-i', aud];
    const F = 'aformat=sample_rates=48000:channel_layouts=stereo'; let n = 2, mix = ['[v]'];
    const duck = sfx && opt('sfxvol'); let fc = `[1:a]${F}${mus && duck ? ',asplit=3[v][sc][sf]' : mus ? ',asplit[v][sc]' : duck ? ',asplit[v][sf]' : '[v]'}`;   // --sfxvol: effects at this level, and ducked while the narrator speaks
    if (sfx) { a.push('-ss', String(from), '-i', sfx); fc += duck ? `;[${n}:a]${F},volume=${duck}[f0];[f0][sf]sidechaincompress=threshold=0.02:ratio=5:attack=4:release=260[fx]` : `;[${n}:a]${F},volume=0.8[fx]`; mix.push('[fx]'); n++; }
    if (mus) { a.push('-stream_loop', '-1', '-i', mus); fc += `;[${n}:a]${F},volume=${opt('musvol') || 0.32},equalizer=f=2400:width_type=o:width=1.2:g=-4[m];[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[md]`; mix.push('[md]'); n++; }
    fc += `;${mix.join('')}amix=inputs=${mix.length}:duration=first:normalize=0[mx]`;
    const LN = `I=-14:TP=${opt('tp') || -1.5}:LRA=11`;
    const { spawnSync } = await import('child_process');
    const meas = spawnSync('ffmpeg', [...a.map(x => x === 'error' ? 'info' : x), '-filter_complex', fc + `;[mx]loudnorm=${LN}:print_format=json[out]`, '-map', '[out]', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr || '';
    let ln = `loudnorm=${LN}`;
    try { // second pass: apply the measured values (falls back to one pass if ffmpeg printed nothing)
      const j = JSON.parse((String(meas).match(/\{[^{}]*"input_i"[^{}]*\}/) || [])[0]);
      ln += `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
    } catch (e) {}
    if (opt('tp')) ln += ',aresample=48000,alimiter=limit=0.75:attack=3:release=60:level=false';   // keep AAC overshoot under -1 dBTP
    execFileSync('ffmpeg', [...a, '-filter_complex', fc + `;[mx]${ln}[out]`, '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  }
  for (const p of parts) if (p) fs.rmSync(p); console.log('done', out, ((Date.now() - t0) / 60000).toFixed(1), 'min');
}
await br.close(); srv.close();
