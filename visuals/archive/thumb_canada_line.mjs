// Renders the code-drawn border line at 1280x720 for thumbnail A: node thumb_canada_line.mjs -> out/thumbs/_line.png
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'); const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(DIR, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const src = fs.readFileSync(path.join(DIR, 'film.mjs'), 'utf8'); if (!src) process.exit(1);
const sv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); for (const b of [DIR, ROOT]) { const f = path.join(b, p); if (f.startsWith(path.resolve(ROOT)) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r); } } r.writeHead(404); r.end(); }).listen(0, '127.0.0.1');
await new Promise(k => sv.on('listening', k)); const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
await pg.goto(`http://127.0.0.1:${sv.address().port}/film.html?v=canada&render=1`); await pg.waitForFunction('window.READY===true', null, { timeout: 120000 });
const b = await pg.evaluate(() => { const c = { f: 0, seed: 3, cue: () => null, d: 5 }; SHOT.line(4, 5, { ang: -.512, z0: 1.25, z1: 1.25, cy: 660 }, c); return document.getElementById('cv').toDataURL('image/png'); });
fs.mkdirSync(path.join(DIR, 'out/thumbs'), { recursive: true }); fs.writeFileSync(path.join(DIR, 'out/thumbs/_line.png'), Buffer.from(b.split(',')[1], 'base64')); await br.close(); sv.close();
