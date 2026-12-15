// node frames.mjs stills <t...> | node frames.mjs thumb | node frames.mjs reel out.mp4
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(DIR) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const [mode, ...rest] = process.argv.slice(2);
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); }); pg.on('console', m => m.type() === 'error' && console.error('console', m.text()));
await pg.goto(`http://127.0.0.1:${port}/reel.html?render=1`); await pg.waitForFunction('window.READY===true', null, { timeout: 120000 });
const grab = async (expr, fmt = 'jpeg') => Buffer.from((await pg.evaluate(([e, fmt]) => { eval(e); return document.getElementById('cv').toDataURL('image/' + fmt, .92); }, [expr, fmt])).split(',')[1], 'base64');
const OUT = path.join(DIR, 'out'); fs.mkdirSync(OUT, { recursive: true });
if (mode === 'stills') { for (const s of rest) { const [i, lt] = s.split('@').map(Number); fs.writeFileSync(path.join(OUT, `frame_${i + 1}_${lt}.jpg`), await grab(`render(Math.round((STARTS[${i}] + ${lt}) * FPS))`)); console.log('still', s); } }
if (mode === 'thumb') { fs.writeFileSync(path.join(OUT, 'thumbnail_concept.jpg'), await grab('renderThumb()')); console.log('thumb'); }
if (mode === 'reel') {
  const nf = await pg.evaluate(() => NF), fps = await pg.evaluate(() => FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', rest[0]], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < nf; f++) { if (!ff.stdin.write(await grab(`render(${f})`))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 120 === 0) console.log('frame', f, '/', nf, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await br.close(); srv.close();
