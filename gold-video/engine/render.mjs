// node render.mjs out.mp4 [fromSec toSec]   |   node render.mjs --stills t1 t2 ...
// Serves this folder on localhost, renders frames in headless Chromium, pipes JPEGs to ffmpeg.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(DIR) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const [out, ...rest] = process.argv.slice(2);
const br = await chromium.launch({ args: ['--disable-gpu-vsync'] }); const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
await pg.goto(`http://127.0.0.1:${port}/piece.html?render=1`); await pg.waitForFunction('window.READY===true', null, { timeout: 300000 });
const { fps, nf } = await pg.evaluate(() => ({ fps: FPS, nf: NF }));
const grab = async (f, fmt = 'jpeg') => Buffer.from((await pg.evaluate(([f, fmt]) => { render(f); return document.getElementById('cv').toDataURL('image/' + fmt, .93); }, [f, fmt])).split(',')[1], 'base64');
if (out === '--stills') {
  fs.mkdirSync(path.join(DIR, 'stills'), { recursive: true });
  for (const s of rest) fs.writeFileSync(path.join(DIR, 'stills', `s_${s}.jpg`), await grab(Math.round(+s * fps)));
} else {
  const [a, b] = rest.map(Number); const f0 = a ? Math.round(a * fps) : 0, f1 = b ? Math.min(nf, Math.round(b * fps)) : nf;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) { if (!ff.stdin.write(await grab(f))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 240 === 0) console.log('frame', f, '/', f1, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await br.close(); srv.close();
