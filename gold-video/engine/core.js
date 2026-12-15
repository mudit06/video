// core.js: palette, textures, ink, type, easing. Pure helpers; nothing carried between frames.
const W = 1920, H = 1080, FPS = 24;
const cv = document.getElementById('cv');
cv.width = W; cv.height = H;
const X = cv.getContext('2d', { willReadFrequently: true });

const C = {
  paper: '#EFE6D2', ink: '#1C1A17', gold: '#C9A227', goldHi: '#F2D57E', goldDk: '#8E6F12',
  fed: '#C4541E', red: '#B3261E', slate: '#2B3036',
  intagBg: '#E7E4D3', intagInk: '#2F4A3E',
  risoBg: '#F1E8D4', risoMust: '#D9A520', risoOr: '#E0662B', risoBr: '#5A3A22',
  newsBg: '#E6E1D3', newsInk: '#2A2A2A',
  vaultBg: '#1F262D', vaultLine: '#7D97A6', vaultPaper: '#D8DEE0',
  termBg: '#0D0E0F', amber: '#FFB000', termDim: '#5C4A1E', termRed: '#FF5A3C',
};
const LOOK = {
  paper:    { bg: C.paper,   ink: C.ink,      dark: false },
  black:    { bg: '#0E0D0B', ink: '#EDE4CF',  dark: true },
  intaglio: { bg: C.intagBg, ink: C.intagInk, dark: false },
  riso:     { bg: C.risoBg,  ink: C.risoBr,   dark: false },
  news:     { bg: C.newsBg,  ink: C.newsInk,  dark: false },
  vault:    { bg: C.vaultBg, ink: C.vaultPaper, dark: true },
  terminal: { bg: C.termBg,  ink: C.amber,    dark: true },
};
const F = {
  serif: (s, w = 700) => `${w} ${s}px Fraunces`,
  mono: (s, b) => `${b ? 700 : 400} ${s}px PlexMono`,
  type: s => `${s}px SpecialElite`,
  hand: (s, w = 700) => `${w} ${s}px Caveat`,
  old: s => `${s}px OldStandard`,
};

// ---------- seeded random
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- easing
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, d) => clamp((t - a) / d);
const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const eBack = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eIn = t => t * t * t;

// ---------- textures (baked once)
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const TEX = {};
function bakePaper(base, seed, dark) {
  const c = mk(W, H), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { // mottling
    const x = r() * W, y = r() * H, rad = 120 + r() * 420;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const a = dark ? 0.05 : 0.045;
    gr.addColorStop(0, r() > .5 ? `rgba(255,255,255,${a})` : `rgba(80,55,20,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 1600; i++) { // fibres
    const x = r() * W, y = r() * H, l = 6 + r() * 26, a = r() * Math.PI;
    g.strokeStyle = dark ? `rgba(255,255,255,${.015 + r() * .03})` : `rgba(90,70,40,${.03 + r() * .06})`;
    g.lineWidth = .5 + r() * .8; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 6, y + Math.sin(a) * l * .5 + (r() - .5) * 6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 2200; i++) { // specks
    g.fillStyle = dark ? `rgba(255,255,255,${r() * .06})` : `rgba(60,40,20,${r() * .18})`;
    g.fillRect(r() * W, r() * H, r() * 1.8, r() * 1.8);
  }
  const id = g.getImageData(0, 0, W, H), d = id.data; // per-pixel noise
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * (dark ? 10 : 14); d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05); // vignette
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,.55)' : 'rgba(60,40,15,.28)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return c;
}
function bakeGrain(seed) {
  const c = mk(W / 2, H / 2), g = c.getContext('2d'), id = g.createImageData(W / 2, H / 2), d = id.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - .5) * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  g.putImageData(id, 0, 0); return c;
}
function bakeHalftone(color, step, seed) { // dot field for riso
  const c = mk(W, H), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = color;
  for (let y = 0; y < H; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < W; x += step) {
    const v = .5 + .5 * Math.sin(x * .004 + seed) * Math.cos(y * .005 - seed);
    const rad = step * .42 * v * (.85 + r() * .3); if (rad < .4) continue;
    g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  return c;
}
function bakeGuilloche(color, R) {
  const c = mk(R * 2 + 20, R * 2 + 20), g = c.getContext('2d'), cx = R + 10;
  g.strokeStyle = color; g.lineWidth = .8; g.globalAlpha = .55;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 * 1 + .001; a += .002) {
      const rr = R * (.62 + k * .12) + R * .14 * Math.sin(a * (24 + k * 6)) + R * .05 * Math.sin(a * 97);
      const x = cx + Math.cos(a * 1) * rr, y = cx + Math.sin(a * 1) * rr; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    for (let j = 0; j < 36; j++) {
      g.beginPath(); const off = j / 36 * Math.PI * 2;
      for (let a = 0; a <= Math.PI * 2; a += .01) {
        const rr = R * (.28 + k * .1) + R * .1 * Math.sin(a * 6 + off);
        g.lineTo(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr);
      }
      g.globalAlpha = .12; g.stroke(); g.globalAlpha = .55;
    }
  }
  return c;
}
function bakeNewsColumns() { // faint stock-table background
  const c = mk(W, H), g = c.getContext('2d'), r = rng(77);
  g.font = F.mono(13); g.fillStyle = 'rgba(40,40,40,.13)';
  for (let col = 0; col < 9; col++) {
    const x0 = 40 + col * 212;
    for (let y = 40; y < H; y += 17) {
      let s = ''; const L = 4 + Math.floor(r() * 5);
      for (let i = 0; i < L; i++) s += String.fromCharCode(65 + Math.floor(r() * 26));
      const v = (r() * 200).toFixed(2), ch = ((r() - .5) * 6).toFixed(2);
      g.fillText(s.padEnd(9, ' ') + v.padStart(7, ' ') + ' ' + (ch > 0 ? '+' : '') + ch, x0, y);
    }
    g.fillRect(x0 - 12, 30, 1, H);
  }
  return c;
}
function bakeAll() {
  for (const k in LOOK) TEX[k] = bakePaper(LOOK[k].bg, k.length * 13 + 3, LOOK[k].dark);
  TEX.grain = [1, 2, 3, 4].map(s => bakeGrain(s * 7));
  TEX.htMust = bakeHalftone('rgba(217,165,32,.16)', 14, 1.3);
  TEX.htOr = bakeHalftone('rgba(224,102,43,.10)', 18, 2.1);
  TEX.guil = bakeGuilloche(C.intagInk, 300);
  TEX.newsCols = bakeNewsColumns();
  TEX.scan = (() => { const c = mk(W, H), g = c.getContext('2d'); g.fillStyle = 'rgba(255,176,0,.035)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2); return c; })();
}

function background(look, f) {
  X.drawImage(TEX[look], 0, 0);
  if (look === 'riso') { X.drawImage(TEX.htMust, 2, 1); X.drawImage(TEX.htOr, -1, 2); }
  if (look === 'news') X.drawImage(TEX.newsCols, 0, 0);
  if (look === 'vault') { // map grid
    X.strokeStyle = 'rgba(125,151,166,.10)'; X.lineWidth = 1;
    for (let x = 0; x < W; x += 80) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, H); X.stroke(); }
    for (let y = 0; y < H; y += 80) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); }
  }
}
function finish(look, f) {
  // film grain, cycled on 2s; weave
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = LOOK[look].dark ? .22 : .16;
  X.drawImage(TEX.grain[Math.floor(f / 2) % 4], 0, 0, W, H); X.restore();
  if (look === 'terminal') X.drawImage(TEX.scan, 0, 0);
  // occasional dust specks
  const r = rng(Math.floor(f / 2) + 5);
  X.fillStyle = LOOK[look].dark ? 'rgba(255,250,235,.35)' : 'rgba(30,20,10,.35)';
  const n = Math.floor(r() * 3);
  for (let i = 0; i < n; i++) { X.beginPath(); X.arc(r() * W, r() * H, .6 + r() * 1.6, 0, 7); X.fill(); }
}

// ---------- ink: variable-width ribbon with tapered ends, boiling on 2s
function ink(pts, w, color, p = 1, f = 0, seed = 1, wob = 1.2) {
  if (pts.length < 2 || p <= 0) return;
  const n = Math.max(2, Math.floor(pts.length * clamp(p)));
  const s = Math.floor(f / 2) + seed * 31;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const u = i / (pts.length - 1);
    const taper = Math.min(1, u * 8, (1 - u) * 8 + (p < 1 ? 1 : 0));
    const ww = w * (.55 + .45 * taper) * (.85 + .3 * hash(i * .37 + s));
    const j = (hash(i * 1.7 + s) - .5) * wob;
    const x = pts[i][0] - dy * j, y = pts[i][1] + dx * j;
    L.push([x - dy * ww / 2, y + dx * ww / 2]); R.push([x + dy * ww / 2, y - dx * ww / 2]);
  }
  X.fillStyle = color; X.beginPath(); X.moveTo(L[0][0], L[0][1]);
  for (const q of L) X.lineTo(q[0], q[1]);
  for (let i = R.length - 1; i >= 0; i--) X.lineTo(R[i][0], R[i][1]);
  X.closePath(); X.fill();
  if (p < 1) { const e = pts[n - 1]; X.beginPath(); X.arc(e[0], e[1], w * .75, 0, 7); X.fill(); }
}
function inkSeg(x1, y1, x2, y2, w, color, p = 1, f = 0, seed = 1) {
  const pts = []; for (let i = 0; i <= 24; i++) pts.push([lerp(x1, x2, i / 24), lerp(y1, y2, i / 24)]);
  ink(pts, w, color, p, f, seed);
}
function inkEllipse(cx, cy, rx, ry, w, color, p, f, seed = 3) { // hand-drawn marker circle, overshoots
  const pts = []; const r = rng(seed); const a0 = -2.2 + r() * .4;
  for (let i = 0; i <= 80; i++) {
    const a = a0 + i / 80 * Math.PI * 2.18, k = 1 + .05 * Math.sin(i * .19 + seed) + i / 80 * .07;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  ink(pts, w, color, p, f, seed, 1.6);
}
function inkRect(x, y, w, h, lw, color, p, f, seed = 5) {
  const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 2]];
  const dense = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 20; k++) dense.push([lerp(pts[i][0], pts[i + 1][0], k / 20), lerp(pts[i][1], pts[i + 1][1], k / 20)]);
  ink(dense, lw, color, p, f, seed, 1.4);
}
function hatch(x, y, w, h, color, gap = 7, ang = -.8, alpha = .5) {
  X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.strokeStyle = color; X.globalAlpha = alpha; X.lineWidth = 1;
  const d = w + h; for (let i = -d; i < d; i += gap) { X.beginPath(); X.moveTo(x + i, y); X.lineTo(x + i + Math.cos(ang) * d, y + Math.sin(-ang) * d); X.stroke(); }
  X.restore();
}

// ---------- type
function txt(s, x, y, font, color, align = 'left', alpha = 1, base = 'alphabetic') {
  X.save(); X.font = font; X.fillStyle = color; X.textAlign = align; X.textBaseline = base; X.globalAlpha *= alpha; X.fillText(s, x, y); X.restore();
}
function typeOn(s, x, y, font, color, p, align = 'left') { // typewriter reveal
  const n = Math.floor(s.length * clamp(p)); if (n <= 0) return;
  X.save(); X.font = font; X.textAlign = 'left';
  const full = X.measureText(s).width; let x0 = align === 'center' ? x - full / 2 : align === 'right' ? x - full : x;
  X.fillStyle = color; X.fillText(s.slice(0, n), x0, y);
  if (p < 1 && Math.floor(performanceFrame / 6) % 2 === 0) { const w = X.measureText(s.slice(0, n)).width; X.fillRect(x0 + w + 4, y - parseInt(font.match(/(\d+)px/)[1]) * .75, 3, parseInt(font.match(/(\d+)px/)[1]) * .85); }
  X.restore();
}
let performanceFrame = 0;
function money(v, dec = 0) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
function counter(v, x, y, size, color, align = 'left', dec = 0) { txt(money(v, dec), x, y, F.mono(size, 1), color, align); }

// ---------- stamp: slams in with overshoot, rough ink edges
function stamp(label, x, y, t, opts = {}) {
  if (t < 0) return;
  const size = opts.size || 64, col = opts.color || C.fed, rot = opts.rot ?? -.08;
  const k = t < .18 ? lerp(2.2, .94, eIn(t / .18)) : t < .32 ? lerp(.94, 1, (t - .18) / .14) : 1;
  const a = t < .18 ? t / .18 * .7 : 1;
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(k, k); X.globalAlpha = a * (opts.alpha || .92);
  X.font = F.serif(size, 900); const w = X.measureText(label).width + size * .8, h = size * 1.35;
  X.strokeStyle = col; X.lineWidth = size * .09; X.strokeRect(-w / 2, -h / 2, w, h);
  X.lineWidth = size * .035; X.strokeRect(-w / 2 + size * .14, -h / 2 + size * .14, w - size * .28, h - size * .28);
  X.fillStyle = col; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(label, 0, size * .05);
  // knock out speckles for worn ink
  X.globalCompositeOperation = 'destination-out'; const r = rng(label.length * 17 + (opts.seed || 0));
  for (let i = 0; i < 140; i++) { X.beginPath(); X.arc((r() - .5) * w, (r() - .5) * h, r() * 2.6, 0, 7); X.fill(); }
  X.restore();
  if (t > .16 && t < .7) { // dust burst
    const q = (t - .16) / .54, r2 = rng(9 + (opts.seed || 0)); X.save(); X.fillStyle = opts.dust || 'rgba(120,90,60,.5)';
    for (let i = 0; i < 26; i++) { const ang = r2() * 7, d = (40 + r2() * 160) * eOut(q); X.globalAlpha = (1 - q) * .6; X.beginPath(); X.arc(x + Math.cos(ang) * d * 1.6, y + Math.sin(ang) * d * .7, 1 + r2() * 3, 0, 7); X.fill(); }
    X.restore();
  }
}
// torn paper card
function card(x, y, w, h, color, seed = 1, shadow = true, rot = 0) {
  X.save(); X.translate(x + w / 2, y + h / 2); X.rotate(rot);
  const r = rng(seed); const pts = [];
  const edge = (x1, y1, x2, y2, n) => { for (let i = 0; i < n; i++) { const u = i / n; pts.push([lerp(x1, x2, u) + (r() - .5) * 3, lerp(y1, y2, u) + (r() - .5) * 3]); } };
  edge(-w / 2, -h / 2, w / 2, -h / 2, 40); edge(w / 2, -h / 2, w / 2, h / 2, 20); edge(w / 2, h / 2, -w / 2, h / 2, 40); edge(-w / 2, h / 2, -w / 2, -h / 2, 20);
  if (shadow) { X.save(); X.shadowColor = 'rgba(0,0,0,.28)'; X.shadowBlur = 18; X.shadowOffsetY = 8; }
  X.fillStyle = color; X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill();
  if (shadow) X.restore();
  X.restore();
}
function tape(x, y, rot, w = 120) { X.save(); X.translate(x, y); X.rotate(rot); X.fillStyle = 'rgba(235,225,190,.75)'; X.fillRect(-w / 2, -16, w, 32); X.restore(); }

// ---------- gold data lookups
function goldAt(yr) { const G = window.GOLD; if (yr <= G[0][0]) return G[0][1]; for (let i = 1; i < G.length; i++) if (G[i][0] >= yr) { const a = G[i - 1], b = G[i]; return lerp(a[1], b[1], (yr - a[0]) / (b[0] - a[0])); } return G[G.length - 1][1]; }
const D = (y, m, d = 1) => y + (m - 1) / 12 + (d - 1) / 365;
