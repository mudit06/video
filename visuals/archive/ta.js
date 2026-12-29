// ta.js: "Talking Archive" building blocks on top of core.js (paper, ink, stamp, card, type).
// Living paintings (parallax + light + dust), cut-out puppets with hinged jaws, speech bubbles,
// parchment maps with ink routes and circles, the brass scale, kinetic numbers, chapter cards.
const P = { parch: '#EFE4CC', ink: '#1E1A16', shadow: '#3A2E22', gold: '#D4A62A', goldHi: '#F2D27A', red: '#B3261E' };
const IMG = {};
function loadImgs(list) {
  return Promise.all(Object.entries(list).map(([k, src]) => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(new Error('img ' + src)); i.src = src;
  })));
}

// ---------- film finish for photographic scenes
function grade(amt = .2) {
  X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = amt; X.fillStyle = P.gold; X.fillRect(0, 0, W, H); X.restore();
  X.save(); X.globalCompositeOperation = 'multiply'; X.globalAlpha = .10; X.fillStyle = '#C8A878'; X.fillRect(0, 0, W, H); X.restore();
}
function vignette(a = .55) {
  const g = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(20,12,6,0)'); g.addColorStop(1, `rgba(20,12,6,${a})`); X.fillStyle = g; X.fillRect(0, 0, W, H);
}
function lightSweep(t, period = 9, a = .16) { // soft gold band drifting across, like light through a window
  const u = (t % period) / period, x = lerp(-W * .6, W * 1.4, u);
  X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = a;
  const g = X.createLinearGradient(x - 420, 0, x + 420, H * .4);
  g.addColorStop(0, 'rgba(242,210,122,0)'); g.addColorStop(.5, 'rgba(242,210,122,1)'); g.addColorStop(1, 'rgba(242,210,122,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
}
function dust(t, n = 70, seed = 4, dark = false) {
  const r = rng(seed); X.save();
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 6 + r() * 18, sz = .6 + r() * 2.2, ph = r() * 7;
    const x = (x0 + t * sp * .6 + Math.sin(t * .5 + ph) * 20) % W, y = (y0 - t * sp * .35 + H) % H;
    X.globalAlpha = .18 + .3 * (.5 + .5 * Math.sin(t * 1.3 + ph));
    X.fillStyle = dark ? 'rgba(40,30,20,1)' : 'rgba(255,240,205,1)'; X.beginPath(); X.arc(x, y, sz, 0, 7); X.fill();
  }
  X.restore();
}
function flicker(t) { const k = (hash(Math.floor(t * 12)) - .5) * .035; X.save(); X.globalAlpha = Math.abs(k); X.fillStyle = k > 0 ? '#fff6e0' : '#000'; X.fillRect(0, 0, W, H); X.restore(); }

// ---------- living painting: plate + figure layer; camera aims at a point in the painting
// cam: {z0,z1, f0:[fx,fy], f1:[fx,fy]} with f = point of the image (0..1) placed at screen centre
// the figure layer scales a little faster than the plate (depth), which reads as 2.5D parallax
function livingPainting(bg, fg, t, dur, cam, depth = 1.6) {
  const u = eIO(clamp(t / dur)), z = lerp(cam.z0, cam.z1, u);
  const fx = lerp(cam.f0[0], cam.f1[0], u), fy = lerp(cam.f0[1], cam.f1[1], u);
  const iw = bg.width, ih = bg.height, s = Math.max(W / iw, H / ih) * z;
  const ox = clamp(W / 2 - fx * iw * s, W - iw * s, 0), oy = clamp(H / 2 - fy * ih * s, H - ih * s, 0);
  X.drawImage(bg, ox, oy, iw * s, ih * s);
  const sf = s * (1 + (depth - 1) * .09 * u), sx = ox + fx * iw * s, sy = oy + fy * ih * s;
  const drift = (depth - 1) * 26 * (u - .5);
  X.save(); X.shadowColor = 'rgba(10,5,0,.5)'; X.shadowBlur = 34;
  X.drawImage(fg, sx - fx * iw * sf + drift, sy - fy * ih * sf, iw * sf, ih * sf); X.restore();
}
// white paper border around a cut-out, as if snipped from a book with scissors
function outlined(img, r = 7, color = '#FBF6EA') {
  const c = mk(img.width + r * 2, img.height + r * 2), g = c.getContext('2d');
  const tint = mk(img.width, img.height), tg = tint.getContext('2d'); tg.drawImage(img, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = color; tg.fillRect(0, 0, img.width, img.height);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.drawImage(tint, r + Math.cos(a) * r, r + Math.sin(a) * r); }
  g.drawImage(img, r, r); c.pad = r; return c;
}
// fade the straight crop edges of a cut-out (sides: 'l','r','b','t')
function featherEdges(img, sides, px = 90) {
  const c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'destination-out';
  const L = { l: [0, 0, px, 0, 0, 0, px, img.height], r: [img.width, 0, img.width - px, 0, img.width - px, 0, px, img.height], b: [0, img.height, 0, img.height - px, 0, img.height - px, img.width, px], t: [0, 0, 0, px, 0, 0, img.width, px] };
  for (const s of sides) { const [x0, y0, x1, y1, rx, ry, rw, rh] = L[s]; const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); }
  return c;
}

// ---------- lower third: torn paper label, typed place/date + name line
function lowerThird(t, place, line) {
  if (t < 0) return; const a = eOut(prog(t, 0, .5));
  // card fits its text: line font shrinks (40 -> 30) before the card grows past 1180
  let fs = 40; X.save(); X.font = F.mono(28, 1); const pw = X.measureText(place || '').width;
  X.font = F.serif(fs, 600); let lw = X.measureText(line || '').width;
  while (lw > 1100 && fs > 30) { fs -= 2; X.font = F.serif(fs, 600); lw = X.measureText(line || '').width; } X.restore();
  const cw = Math.min(1180, Math.max(760, Math.max(pw, lw) + 90));
  X.save(); X.globalAlpha = a; X.translate(0, (1 - a) * 30);
  card(70, H - 230, cw, 150, '#EDE2C8', 11, true, -.012); tape(120, H - 226, -.3, 90);
  typeOn(place, 110, H - 170, F.mono(28, 1), P.shadow, prog(t, .3, 1.1));
  if (t > 1.3) txt(line, 110, H - 118, F.serif(fs, 600), P.ink, 'left', eOut(prog(t, 1.3, .5)));
  inkSeg(110, H - 152, 110 + (cw - 140) * eOut(prog(t, .5, .8)), H - 152, 2.5, P.gold, 1, 0, 21);
  X.restore();
}

// ---------- cut-out puppet with hinged jaw
// open 0..1 from audio loudness (here a stand-in syllable envelope until real VO exists)
function puppet(head, jaw, spec, x, y, s, open, t, flip = false) {
  const bob = Math.sin(t * 2.3) * 4 + open * 3, tilt = Math.sin(t * 1.4) * .012 - open * .01;
  X.save(); X.translate(x, y + bob); X.rotate(tilt); X.scale(flip ? -s : s, s);
  X.shadowColor = 'rgba(30,15,5,.45)'; X.shadowBlur = 24; X.shadowOffsetX = 10; X.shadowOffsetY = 14;
  const pad = head.pad || 0; X.drawImage(head, -spec.w / 2 - pad, -spec.h - pad); X.shadowColor = 'transparent';
  const [px, py] = spec.pivot; X.translate(px - spec.w / 2, py - spec.h);
  X.rotate(open * (spec.rot ?? .2)); X.translate(0, open * (spec.drop ?? 7));
  X.drawImage(jaw, -px, -py); X.restore();
}
function syllables(t, segs) { // segs: [[start,end],...] -> mouth openness
  for (const [a, b] of segs) if (t >= a && t <= b) {
    const k = Math.floor(t * 7.5), ph = (t * 7.5) % 1;
    return clamp(Math.sin(ph * Math.PI) * (.45 + .55 * hash(k + 3)) * Math.min(1, (t - a) * 8, (b - t) * 8));
  }
  return 0;
}

// ---------- speech bubble, inked edge, pops in; tail points at (tx,ty)
function wrap(s, font, maxW) {
  X.save(); X.font = font; const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (X.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  lines.push(cur); X.restore(); return lines;
}
function bubble(text, cx, cy, tx, ty, t, opts = {}) {
  if (t < 0) return; const out = opts.out ?? 99; if (t > out + .25) return;
  const k = t < .3 ? eBack(t / .3) : 1, fade = 1 - prog(t, out, .25);
  const font = F.hand(opts.size || 58), lines = wrap(text, font, opts.maxW || 620);
  X.save(); X.font = font; const tw = Math.max(...lines.map(l => X.measureText(l).width)); X.restore();
  const lh = (opts.size || 58) * 1.08, bw = tw + 90, bh = lines.length * lh + 60;
  X.save(); X.globalAlpha = fade; X.translate(cx, cy); X.scale(k, k);
  X.shadowColor = 'rgba(30,15,5,.3)'; X.shadowBlur = 16; X.shadowOffsetY = 8;
  X.fillStyle = opts.bg || '#FBF6EA'; X.beginPath(); X.roundRect(-bw / 2, -bh / 2, bw, bh, 42);
  const ax = tx - cx, ay = ty - cy, ang = Math.atan2(ay, ax), bx = Math.cos(ang) * bw * .3, by = Math.sin(ang) * bh * .3;
  X.moveTo(bx - Math.sin(ang) * 26, by + Math.cos(ang) * 26); X.lineTo(ax / k, ay / k); X.lineTo(bx + Math.sin(ang) * 26, by - Math.cos(ang) * 26);
  X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = P.ink; X.lineWidth = 4; X.lineJoin = 'round';
  X.beginPath(); X.roundRect(-bw / 2, -bh / 2, bw, bh, 42); X.stroke();
  X.fillStyle = opts.bg || '#FBF6EA'; X.beginPath(); X.moveTo(bx - Math.sin(ang) * 22, by + Math.cos(ang) * 22); X.lineTo(ax / k, ay / k); X.lineTo(bx + Math.sin(ang) * 22, by - Math.cos(ang) * 22); X.closePath(); X.fill();
  X.beginPath(); X.moveTo(bx - Math.sin(ang) * 26, by + Math.cos(ang) * 26); X.lineTo(ax / k, ay / k); X.lineTo(bx + Math.sin(ang) * 26, by - Math.cos(ang) * 26); X.stroke();
  const shown = opts.type ? Math.floor(text.length * clamp(t / Math.max(.6, text.length * .045))) : 1e9; let used = 0;
  lines.forEach((l, i) => { const vis = l.slice(0, Math.max(0, shown - used)); used += l.length + 1; txt(vis, -tw / 2, -bh / 2 + 30 + lh * (i + .78), font, opts.color || P.ink); });
  X.restore();
}

// ---------- parchment map
const MAP = { polys: [] };
async function loadLand() {
  const topo = await (await fetch(`atlas/${window.LANDFILE || 'land-50m'}.json`)).json();
  const g = topojson.feature(topo, topo.objects.land);
  const geoms = g.features ? g.features.map(f => f.geometry) : [g.geometry];
  for (const geom of geoms) for (const poly of (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates))
    for (const ring of poly) { let ok = false; for (const [lo, la] of ring) if (la > -58) { ok = true; break; } if (ok) MAP.polys.push(ring); }
}
function mapProj(cam) { const k = 25.9 * cam.z; return (lo, la) => [W / 2 + (lo - cam.lon) * k, H / 2 - (la - cam.lat) * k]; }
function drawMap(cam, t, f) {
  const pr = mapProj(cam);
  X.fillStyle = '#E9DDBF'; X.fillRect(0, 0, W, H);
  X.save(); X.globalAlpha = .45; X.drawImage(TEX.paper, 0, 0); X.restore();
  // rhumb lines, as on medieval portolan charts
  const hub = pr(10, 33); X.save(); X.lineWidth = 1.2;
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; X.strokeStyle = i % 4 === 0 ? 'rgba(160,40,30,.22)' : i % 2 ? 'rgba(60,110,60,.16)' : 'rgba(30,30,30,.12)';
    X.beginPath(); X.moveTo(hub[0], hub[1]); X.lineTo(hub[0] + Math.cos(a) * 3000, hub[1] + Math.sin(a) * 3000); X.stroke(); }
  X.restore();
  // land: fill, then a soft inner shade, then inked coast
  X.beginPath(); for (const ring of MAP.polys) ring.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? X.lineTo(x, y) : X.moveTo(x, y); });
  X.save(); X.fillStyle = '#DCC79A'; X.shadowColor = 'rgba(80,55,25,.35)'; X.shadowBlur = 18; X.fill('evenodd'); X.restore();
  X.save(); X.clip('evenodd'); hatch(0, 0, W, H, 'rgba(120,90,50,1)', 9, -.8, .08); X.restore();
  X.strokeStyle = P.shadow; X.lineWidth = 2.2; X.stroke();
  X.save(); X.globalAlpha = .25; X.lineWidth = 7; X.strokeStyle = 'rgba(90,140,170,1)'; X.stroke(); X.restore(); // sea-edge wash
}
function mapLabel(pr, lo, la, s, font, color = P.shadow, align = 'center', a = 1) { const [x, y] = pr(lo, la); txt(s, x, y, font, color, align, a); }
function route(pr, pts, p, f, color = P.red, w = 5) {
  const dense = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 30; k++) { const u = k / 30;
    const a = pr(...pts[i]), b = pr(...pts[i + 1]); const bow = Math.sin(u * Math.PI) * 28; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    dense.push([lerp(a[0], b[0], u) - dy / l * bow, lerp(a[1], b[1], u) + dx / l * bow]); }
  dense.push(pr(...pts[pts.length - 1]));
  // dashed: draw ink in short pieces
  const n = Math.floor(dense.length * clamp(p));
  for (let i = 0; i < n - 1; i += 3) ink(dense.slice(i, Math.min(i + 3, n)), w, color, 1, f, i);
  if (p > 0 && p < 1) { const h = dense[Math.max(0, n - 1)]; X.fillStyle = P.gold; X.strokeStyle = P.ink; X.lineWidth = 3; X.beginPath(); X.arc(h[0], h[1], 13, 0, 7); X.fill(); X.stroke(); }
}
function city(pr, lo, la, name, a = 1, dx = 16, dy = -14, align = 'left') {
  if (a <= 0) return; const [x, y] = pr(lo, la); X.save(); X.globalAlpha = a; X.fillStyle = P.ink; X.beginPath(); X.arc(x, y, 7, 0, 7); X.fill();
  txt(name, x + dx, y + dy, F.old(34), P.ink, align); X.restore();
}

// ---------- the brass scale (Gold's recurring object). tip: -1 (left down) .. 1 (right down)
function brassScale(cx, cy, s, tip, labels, f, ink) {
  const ang = tip * .32, arm = 300 * s;
  X.save(); X.translate(cx, cy);
  const brass = (x0, y0, x1, y1) => { const g = X.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#7A5A12'); g.addColorStop(.45, P.goldHi); g.addColorStop(1, '#8E6F12'); return g; };
  // post + base
  X.fillStyle = brass(-30 * s, 0, 30 * s, 0); X.strokeStyle = P.ink; X.lineWidth = 3;
  X.beginPath(); X.rect(-14 * s, -10 * s, 28 * s, 420 * s); X.fill(); X.stroke();
  X.beginPath(); X.ellipse(0, 420 * s, 150 * s, 30 * s, 0, 0, 7); X.fill(); X.stroke();
  X.beginPath(); X.arc(0, -16 * s, 22 * s, 0, 7); X.fill(); X.stroke();
  // beam
  X.save(); X.rotate(ang); X.fillStyle = brass(0, -12 * s, 0, 12 * s);
  X.beginPath(); X.moveTo(-arm, -6 * s); X.quadraticCurveTo(0, -26 * s, arm, -6 * s); X.lineTo(arm, 8 * s); X.quadraticCurveTo(0, -6 * s, -arm, 8 * s); X.closePath(); X.fill(); X.stroke();
  X.restore();
  // pans hang straight down from the beam ends
  for (const side of [-1, 1]) {
    const ex = Math.cos(ang) * arm * side, ey = Math.sin(ang) * arm * side, py = ey + 230 * s;
    X.strokeStyle = P.shadow; X.lineWidth = 2.5;
    for (const o of [-80, 0, 80]) { X.beginPath(); X.moveTo(ex, ey); X.lineTo(ex + o * s, py); X.stroke(); }
    X.fillStyle = brass(ex - 110 * s, py, ex + 110 * s, py); X.strokeStyle = P.ink; X.lineWidth = 3;
    X.beginPath(); X.ellipse(ex, py, 115 * s, 26 * s, 0, 0, Math.PI); X.closePath(); X.fill(); X.stroke();
    const lab = side < 0 ? labels[0] : labels[1];
    if (lab === 'GOLD') { for (let i = 0; i < 3; i++) goldIngot(ex - 60 * s + i * 40 * s - (i === 2 ? 60 * s : 0), py - 30 * s - (i === 2 ? 38 * s : 0), s); }
    else { for (let i = 0; i < 6; i++) { X.save(); X.translate(ex - 10 * s + (hash(i) - .5) * 40 * s, py - 12 * s - i * 9 * s); X.rotate((hash(i + 9) - .5) * .25);
      X.fillStyle = i % 2 ? '#C9D3B8' : '#B8C6A6'; X.strokeStyle = '#3F5A43'; X.lineWidth = 2; X.fillRect(-80 * s, -8 * s, 160 * s, 16 * s); X.strokeRect(-80 * s, -8 * s, 160 * s, 16 * s); X.restore(); } }
    txt(lab, ex, py + 78 * s, F.mono(34 * s, 1), ink || P.ink, 'center');
  }
  X.restore();
}
function goldIngot(x, y, s) {
  X.save(); X.translate(x, y); const w = 74 * s, h = 34 * s;
  const g = X.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#FFF1B8'); g.addColorStop(.4, P.gold); g.addColorStop(1, '#7A5A12');
  X.fillStyle = g; X.strokeStyle = P.ink; X.lineWidth = 2.5;
  X.beginPath(); X.moveTo(-w / 2 + 12 * s, -h / 2); X.lineTo(w / 2 - 12 * s, -h / 2); X.lineTo(w / 2, h / 2); X.lineTo(-w / 2, h / 2); X.closePath(); X.fill(); X.stroke();
  X.restore();
}

// ---------- progress ribbon (chapter n of N)
function ribbon(n, N, x, y, w, t, dark = true) {
  const gap = 10, sw = (w - gap * (N - 1)) / N;
  for (let i = 0; i < N; i++) {
    const sx = x + i * (sw + gap), on = i < n - 1, cur = i === n - 1;
    const a = eOut(prog(t, .2 + i * .05, .4));
    X.save(); X.globalAlpha = a;
    if (on) { X.fillStyle = P.gold; X.fillRect(sx, y, sw, 12); }
    else if (cur) { X.fillStyle = P.goldHi; X.fillRect(sx, y, sw * eOut(prog(t, .9, 1.2)), 12); X.strokeStyle = P.goldHi; X.lineWidth = 2; X.strokeRect(sx, y, sw, 12); }
    else { X.strokeStyle = dark ? 'rgba(237,228,207,.4)' : 'rgba(30,26,22,.35)'; X.lineWidth = 2; X.strokeRect(sx, y, sw, 12); }
    X.restore();
  }
  txt(`CHAPTER ${n} OF ${N}`, x + w, y + 52, F.mono(24, 1), dark ? 'rgba(237,228,207,.75)' : P.shadow, 'right', eOut(prog(t, .6, .5)));
}

// ---------- kinetic money number
function moneyCount(from, to, x, y, size, t, dur = 1.4, color = P.ink, align = 'left', dec = 2) {
  const v = lerp(from, to, eOut(clamp(t / dur)));
  X.save(); if (t > 0 && t < dur) { X.translate(x, y); X.scale(1 + .03 * Math.sin(t * 40), 1); X.translate(-x, -y); }
  counter(v, x, y, size, color, align, dec); X.restore();
}
