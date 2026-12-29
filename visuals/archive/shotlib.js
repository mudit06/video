// shotlib.js: generic shot types for Talking Archive films. Each: SHOT[type](t, d, p, ctx)
// t = seconds into the shot, d = shot length, p = params from the shot list, ctx = {cue(name), lines, f, seed}
// Image refs are '@video/slug' (resolved through assets index); missing images draw a labelled placeholder.
const SHOT = {};
const IDX = { files: {}, layers: {}, puppets: {} };
function R(ref) { return ref && IMG[ref]; }
const lkey = ref => ref.slice(1).replace('/', '__');
const CUT = {};
function cutOf(ref) { // a cut-out layer cropped to its visible pixels (objects, coins); falls back to the plain image
  if (!ref) return null; const k = lkey(ref), fg = IMG['@L/' + k + '_fg']; if (!fg) return R(ref); if (CUT[k]) return CUT[k];
  const s = Math.min(1, 600 / Math.max(fg.width, fg.height)), c = document.createElement('canvas'); c.width = Math.round(fg.width * s); c.height = Math.round(fg.height * s);
  const g = c.getContext('2d'); g.drawImage(fg, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return (CUT[k] = fg); const pad = 6, X0 = Math.max(0, (x0 - pad) / s), Y0 = Math.max(0, (y0 - pad) / s), X1 = Math.min(fg.width, (x1 + pad) / s), Y1 = Math.min(fg.height, (y1 + pad) / s);
  const o = document.createElement('canvas'); o.width = Math.round(X1 - X0); o.height = Math.round(Y1 - Y0); o.getContext('2d').drawImage(fg, X0, Y0, o.width, o.height, 0, 0, o.width, o.height); return (CUT[k] = o);
}
function layerOf(ref) { if (!ref) return null; const stem = lkey(ref); const L = IDX.layers[stem]; return L && IMG['@L/' + stem + '_fg'] ? { bg: IMG['@L/' + stem + '_bg'], fg: IMG['@L/' + stem + '_fg'] } : null; }
function placeholder(name, x = W / 2 - 400, y = H / 2 - 250, w = 800, h = 500) {
  X.save(); X.fillStyle = '#2b2622'; X.fillRect(x, y, w, h); X.strokeStyle = '#C4362B'; X.lineWidth = 4; X.strokeRect(x, y, w, h);
  txt('MISSING IMAGE', x + w / 2, y + h / 2 - 20, F.mono(36, 1), '#C4362B', 'center'); txt(String(name), x + w / 2, y + h / 2 + 30, F.mono(26), '#EDE4CF', 'center'); X.restore();
}
const ease = (t, a, d) => eOut(prog(t, a, d));
function at(ctx, p, k, dflt) { // a time inside the shot: number, or a cue name resolved from phrases
  const v = p[k]; if (v === undefined) return dflt; if (typeof v === 'number') return v; const c = ctx.cue(v); return c === undefined ? dflt : c;
}
function look(name, f) { background(name || 'paper', f); }
function caption(text, t, x = 90, y = H - 90, opts = {}) { // small typed caption, lower left, on a torn strip
  if (!text || t < 0) return; X.save(); X.font = F.mono(opts.size || 26, 1); const w = X.measureText(text).width + 60; X.restore();
  X.save(); X.globalAlpha = ease(t, 0, .4); card(x - 30, y - 44, w, 64, opts.bg || '#EDE2C8', 7, true, -.006); typeOn(text, x, y, F.mono(opts.size || 26, 1), opts.color || P.shadow, prog(t, .1, Math.max(.6, text.length * .03))); X.restore();
}
function photoLook(amt = 1) { // desaturate + warm sepia, for archive photographs
  X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .9 * amt; X.fillStyle = '#808080'; X.fillRect(0, 0, W, H); X.restore();
  X.save(); X.globalCompositeOperation = 'multiply'; X.globalAlpha = .28 * amt; X.fillStyle = '#C9A877'; X.fillRect(0, 0, W, H); X.restore();
}
function drawCover(img, cam, u) { // Ken Burns on a single image: cam {z0,z1,f0,f1}
  const z = lerp(cam.z0, cam.z1, u), fx = lerp(cam.f0[0], cam.f1[0], u), fy = lerp(cam.f0[1], cam.f1[1], u);
  const iw = img.width, ih = img.height, s = Math.max(W / iw, H / ih) * z;
  const ox = clamp(W / 2 - fx * iw * s, W - iw * s, 0), oy = clamp(H / 2 - fy * ih * s, H - ih * s, 0);
  X.drawImage(img, ox, oy, iw * s, ih * s); return { ox, oy, s };
}
function defCam(p, seed) { const r = rng(seed * 7 + 3); const fx = .4 + r() * .2, fy = .38 + r() * .2; const f1 = [fx + (r() - .5) * .08, fy + (r() - .5) * .06]; return { z0: 1.02, z1: 1.14, f0: [fx, fy], f1, ...(p.cam || {}) }; }   // a partial cam keeps the seeded focus

// ---------------------------------------------------------------- painting / photo
SHOT.painting = (t, d, p, ctx) => {
  const img = R(p.img); if (!img) { look('black', ctx.f); placeholder(p.img); return; }
  const cam = defCam(p, ctx.seed), u = eIO(clamp(t / Math.max(d, 1)));
  const Ly = p.flat ? null : layerOf(p.img);
  let geo;
  if (Ly) { livingPainting(Ly.bg, Ly.fg, t, Math.max(d, 1), cam, p.depth || 1.6); const z = lerp(cam.z0, cam.z1, u), s = Math.max(W / img.width, H / img.height) * z, fx = lerp(cam.f0[0], cam.f1[0], u), fy = lerp(cam.f0[1], cam.f1[1], u); geo = { ox: clamp(W / 2 - fx * img.width * s, W - img.width * s, 0), oy: clamp(H / 2 - fy * img.height * s, H - img.height * s, 0), s }; }
  else geo = drawCover(img, cam, u);
  if (p.photo) photoLook(); else grade(.2);
  if (p.mono) { X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .8; X.fillStyle = '#888'; X.fillRect(0, 0, W, H); X.restore(); }
  if (p.light !== false && !p.photo) lightSweep(t + ctx.seed, 9, .12);
  dust(t, p.photo ? 30 : 55, ctx.seed, false); vignette(p.photo ? .7 : .58); if (p.photo) flicker(t);
  const ip = (x, y) => [geo.ox + x * img.width * geo.s, geo.oy + y * img.height * geo.s];
  for (const c of p.circles || []) { const a = at(ctx, c, 'at', .8); const [x, y] = ip(c.x, c.y); inkEllipse(x, y, c.rx || 120, c.ry || 90, 7, c.color || '#C4362B', ease(t, a, .8), ctx.f, 5); if (c.note) { X.save(); X.shadowColor = c.ncolor ? 'rgba(245,236,214,.9)' : 'rgba(0,0,0,.9)'; X.shadowBlur = 14; txt(c.note, x + (c.nx || 0), y + (c.ny || (c.ry || 90) + 70), F.hand(54), c.ncolor || '#F2D27A', 'center', ease(t, a + .6, .4)); X.restore(); } }
  for (const n of p.notes || []) { const a = at(ctx, n, 'at', 1); const [x, y] = ip(n.x, n.y); X.save(); X.globalAlpha = ease(t, a, .4); X.shadowColor = 'rgba(0,0,0,.8)'; X.shadowBlur = 12; txt(n.text, x, y, F.hand(n.size || 56), n.color || '#F2D27A', n.align || 'center'); X.restore(); }
  if (p.label) lowerThird(t - at(ctx, p, 'labelAt', .6), p.label[0], p.label[1]);
  if (p.cap) caption(p.cap, t - .5);
};
SHOT.photo = (t, d, p, ctx) => SHOT.painting(t, d, Object.assign({ photo: true, flat: true }, p), ctx);

// ---------------------------------------------------------------- object on a surface
SHOT.object = (t, d, p, ctx) => {
  look(p.look || 'black', ctx.f);
  const dark = LOOK[p.look || 'black'].dark;
  const g = X.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 800); g.addColorStop(0, dark ? 'rgba(212,166,42,.28)' : 'rgba(255,250,235,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const stem = p.img && lkey(p.img); const src = cutOf(p.img);
  const items = p.imgs ? p.imgs.map(r => cutOf(r)) : [src];
  const n = items.length;
  items.forEach((im, i) => {
    if (!im) { placeholder(p.img || p.imgs[i], 200 + i * 500, 300, 400, 400); return; }
    const a = ease(t, .15 + i * (p.stagger ?? .5), .6); if (a <= 0) return;
    let sx = 0, sy = 0, sw = im.width, sh = im.height; if (p.crop) { sx = p.crop[0] * im.width; sy = p.crop[1] * im.height; sw = (p.crop[2] - p.crop[0]) * im.width; sh = (p.crop[3] - p.crop[1]) * im.height; }
    const maxH = (p.h || 720) * (n > 1 ? .8 : 1), maxW = (W * .78) / n, k = Math.min(maxH / sh, maxW / sw);
    const cx = (p.x ?? W / 2) + (i - (n - 1) / 2) * (W * .8 / n), cy = (p.y ?? H / 2 - 30) + Math.sin(t * 1.1 + i) * 8;
    X.save(); X.globalAlpha = a; X.translate(cx, cy + (1 - a) * 40); X.rotate((p.rot || 0) + Math.sin(t * .6 + i) * .015); X.scale(lerp(.96, 1.05, clamp(t / Math.max(d, 1))), lerp(.96, 1.05, clamp(t / Math.max(d, 1))));
    X.shadowColor = dark ? 'rgba(255,200,90,.35)' : 'rgba(30,15,5,.45)'; X.shadowBlur = 50; X.shadowOffsetY = dark ? 0 : 18;
    X.drawImage(im, sx, sy, sw, sh, -sw * k / 2, -sh * k / 2, sw * k, sh * k); X.restore();
    if (p.names) txt(p.names[i], cx, cy + sh * k / 2 + 60, F.mono(30, 1), dark ? '#EDE4CF' : P.ink, 'center', a);
  });
  if (p.title) txt(p.title, W / 2, 120, F.serif(64, 700), dark ? '#EDE4CF' : P.ink, 'center', ease(t, .3, .5));
  if (p.sub) txt(p.sub, W / 2, H - 80, F.mono(30, 1), dark ? 'rgba(237,228,207,.8)' : P.shadow, 'center', ease(t, .7, .5));
  if (p.stamp) stamp(p.stamp, p.sx || W - 380, p.sy || 260, t - at(ctx, p, 'stampAt', 1.2), { size: p.ssize || 80, color: '#C4362B', rot: .08 });
  dust(t, 40, ctx.seed, !dark); vignette(.45);
};

// ---------------------------------------------------------------- document taped to the wall
SHOT.doc = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f);
  const img = R(p.img); if (!img) { placeholder(p.img); return; }
  const u = eIO(clamp(t / Math.max(d, 1))), z = lerp(p.z0 || 1, p.z1 || 1.12, u);
  const k = Math.min((p.h || 900) / img.height, (p.w || (p.side ? 840 : 1500)) / img.width) * z;  // side docs leave room for the text column
  const cx = p.x || W / 2 + (p.side === 'left' ? -440 : p.side === 'right' ? 440 : 0), cy = H / 2 + 10;
  const fx = p.focus ? lerp(.5, p.focus[0], u) : .5, fy = p.focus ? lerp(.5, p.focus[1], u) : .5;
  const ox = cx - fx * img.width * k, oy = cy - fy * img.height * k;
  X.save(); X.translate(cx, cy); X.rotate(p.rot ?? -.015); X.translate(-cx, -cy);
  X.shadowColor = 'rgba(30,15,5,.4)'; X.shadowBlur = 26; X.shadowOffsetY = 14; X.drawImage(img, ox, oy, img.width * k, img.height * k); X.shadowColor = 'transparent';
  tape(ox + img.width * k * .2, oy + 4, -.3); tape(ox + img.width * k * .8, oy + 4, .3);
  for (const c of p.circles || []) { const a = at(ctx, c, 'at', .8); inkEllipse(ox + c.x * img.width * k, oy + c.y * img.height * k, c.rx * img.width * k, c.ry * img.height * k, 7, c.color || '#C4362B', ease(t, a, .8), ctx.f, 4); }
  for (const c of p.unders || []) { const a = at(ctx, c, 'at', .8); inkSeg(ox + c.x0 * img.width * k, oy + c.y * img.height * k, ox + (c.x0 + (c.x1 - c.x0) * ease(t, a, .6)) * img.width * k, oy + c.y * img.height * k, 6, c.color || '#C4362B', 1, ctx.f, 6); }
  X.restore();
  const tx = p.side === 'left' ? 1420 : p.side === 'right' ? 500 : W / 2;  // text column clear of the (zooming) document
  let ty = p.side ? 420 : 110;
  if (p.title) { const tf = F.serif(p.side ? 72 : 60, 800), tl = p.side ? wrap(p.title, tf, 780) : [p.title]; ty -= (tl.length - 1) * 42 * (p.side ? 1 : 0);
    tl.forEach((l, i) => txt(l, tx, ty + i * 84, tf, P.ink, 'center', ease(t, .4, .5))); ty += (tl.length - 1) * 84; }
  if (p.sub) { const ls = wrap(p.sub, F.serif(40, 500), p.side ? 700 : 1400); ls.forEach((l, i) => txt(l, tx, (p.side ? ty + 100 : H - 60) + i * 52, F.serif(40, 500), P.shadow, 'center', ease(t, .9 + i * .2, .5))); }
  if (p.stamp) stamp(p.stamp, p.sx || (p.side ? tx : W - 360), p.sy || (p.side ? 760 : 300), t - at(ctx, p, 'stampAt', 1.5), { size: p.ssize || 84, color: '#C4362B', rot: -.07 });
  if (p.cap) caption(p.cap, t - .5);
};

// ---------------------------------------------------------------- kinetic number
SHOT.number = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark, col = dark ? '#EDE4CF' : P.ink, acc = p.color || (dark ? P.goldHi : '#8E6F12');
  if (p.img) { const im = cutOf(p.img); if (im) { const k = Math.min(520 / im.height, 620 / im.width); X.save(); X.globalAlpha = .9 * ease(t, 0, .6); X.translate(W - 380, H / 2 + Math.sin(t) * 6); X.rotate(.05); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 30; X.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); X.restore(); } }
  const cx = p.img ? 780 : W / 2, go = at(ctx, p, 'go', .3), dur = p.dur || 1.6;
  const fmt = v => (p.prefix || '') + (p.dec ? v.toFixed(p.dec) : Math.round(v).toLocaleString('en-US')) + (p.suffix || '');
  if (p.label) txt(p.label, cx, H / 2 - 190, F.mono(36, 1), dark ? 'rgba(237,228,207,.75)' : P.shadow, 'center', ease(t, .1, .4));
  if (p.text !== undefined) { const k = ease(t, go, .5); X.save(); X.globalAlpha = k; X.translate(cx, H / 2 + 60); const sc = lerp(1.08, 1, eOut(clamp((t - go) / .8))); X.scale(sc, sc); txt(p.text, 0, 0, F.serif(p.size || 150, 900), acc, 'center'); X.restore(); }
  else if (p.from !== undefined && p.arrow) {
    txt(fmt(p.from), cx - 40, H / 2 + 60, F.mono(120, 1), col, 'right', ease(t, .1, .3));
    if (t > go) { const v = lerp(p.from, p.to, eOut(clamp((t - go) / dur))); txt(fmt(v), cx + 140, H / 2 + 60, F.mono(120, 1), acc, 'left'); inkSeg(cx - 10, H / 2 + 20, cx + 100, H / 2 + 20, 7, col, ease(t, go - .2, .3), ctx.f, 2); }
  } else {
    const v = t < go ? (p.from ?? 0) : lerp(p.from ?? 0, p.to, eOut(clamp((t - go) / dur)));
    X.save(); const sc = 1 + .04 * Math.sin(clamp((t - go) / dur) * Math.PI); X.translate(cx, H / 2 + 80); X.scale(sc, sc);
    txt(fmt(v), 0, 0, F.mono(p.size || 210, 1), acc, 'center'); X.restore();
  }
  if (p.sub) { const ls = wrap(p.sub, F.serif(46, 600), 1300); ls.forEach((l, i) => txt(l, cx, H / 2 + 230 + i * 58, F.serif(46, 600), col, 'center', ease(t, go + dur * .7 + i * .2, .5))); }
  if (p.stamp) stamp(p.stamp, p.sx || cx + 420, p.sy || H / 2 - 300, t - at(ctx, p, 'stampAt', go + dur + .2), { size: 90, color: '#C4362B', rot: .08 });
  dust(t, 30, ctx.seed, !dark);
};

// ---------------------------------------------------------------- the brass scale (Gold callback)
SHOT.scale = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark;
  const g = X.createRadialGradient(W / 2, 470, 60, W / 2, 470, 760); g.addColorStop(0, 'rgba(242,210,122,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const tip = lerp(p.from ?? 0, p.tip ?? -.6, eBack(clamp(prog(t, at(ctx, p, 'go', .8), 1.1))));
  brassScale(W / 2, 330, .95, tip + Math.sin(t * 2.2) * .01, p.labels || ['GOLD', 'TRUST'], ctx.f, dark ? '#EDE4CF' : P.ink);
  txt(p.line || 'Remember the scale.', W / 2, 150, F.serif(70, 700), dark ? '#EDE4CF' : P.ink, 'center', ease(t, .2, .5));
  if (p.sub) txt(p.sub, W / 2, H - 70, F.hand(58), dark ? '#E8A27A' : '#8E2A1E', 'center', ease(t, at(ctx, p, 'go', .8) + .6, .5));
};

// ---------------------------------------------------------------- the bubble meter (Bubbles callback)
const STAGES = ['SOMETHING NEW', 'BOOM', 'EUPHORIA', 'SMART MONEY SELLS', 'PANIC'];
function meter(x, y, w, stage, t, opts = {}) {
  const n = 5, gap = 14, sw = (w - gap * 4) / n, cols = ['#7E9C6B', '#C9A227', '#E0662B', '#B3261E', '#5A1A14'];
  for (let i = 0; i < n; i++) {
    const sx = x + i * (sw + gap), lit = i < stage, cur = i === stage - 1;
    X.save(); X.fillStyle = lit ? cols[i] : 'rgba(30,26,22,.08)'; X.strokeStyle = P.ink; X.lineWidth = 4;
    const k = cur ? 1 + .06 * Math.max(0, Math.sin(t * 5)) * (1 - prog(t, 2.5, 1)) : 1;
    X.translate(sx + sw / 2, y + 45); X.scale(k, k); X.beginPath(); X.roundRect(-sw / 2, -45, sw, 90, 18); X.fill(); X.stroke(); X.restore();
    txt(String(i + 1), sx + sw / 2, y + 62, F.mono(46, 1), lit ? '#FBF6EA' : 'rgba(30,26,22,.35)', 'center');
    if (opts.labels !== false) txt(STAGES[i], sx + sw / 2, y + 140, F.mono(opts.small ? 18 : 22, 1), lit ? P.ink : 'rgba(30,26,22,.4)', 'center');
  }
  if (stage > 0) { const sx = x + (stage - 1) * (sw + gap) + sw / 2; X.fillStyle = P.ink; X.beginPath(); X.moveTo(sx, y - 16); X.lineTo(sx - 18, y - 46); X.lineTo(sx + 18, y - 46); X.fill(); }
}
SHOT.meter = (t, d, p, ctx) => {
  look('paper', ctx.f);
  const stage = p.stages ? p.stages.reduce((s, q) => t >= at(ctx, q, 'at', 0) ? q.stage : s, p.stages[0].stage) : p.stage;
  txt(p.title || 'THE BUBBLE METER', W / 2, 200, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  meter(260, 420, W - 520, stage, t);
  const desc = p.desc || ['Something genuinely new appears', 'Prices rise. Borrowed money pours in', 'Everyone buys because the price is going up', 'Insiders quietly start selling', 'Everyone runs for the exit'];
  if (stage > 0 && p.showDesc !== false) txt(desc[stage - 1], W / 2, 760, F.serif(58, 600), P.ink, 'center', ease(t, .3, .4));
  if (p.tag) txt(p.tag, W / 2, 880, F.hand(54), '#8E2A1E', 'center', ease(t, .9, .4));
};
// small meter badge in a corner, used over other shots via p.badge on the shot list
function meterBadge(stage, t) { X.save(); X.translate(W - 30, 14); X.scale(.6, .6); X.translate(-580, 0); X.globalAlpha = .95; card(0, 0, 580, 150, '#EDE2C8', 3, true, .01); X.globalAlpha = 1; meter(30, 26, 520, stage, t + 3, { small: true }); X.restore(); }

// ---------------------------------------------------------------- parchment map
SHOT.map = (t, d, p, ctx) => {
  const u = eIO(prog(t, 0, Math.min(d, p.fly || 6))), c0 = p.cam0 || p.cam, c1 = p.cam1 || c0;
  const cam = { lon: lerp(c0[0], c1[0], u), lat: lerp(c0[1], c1[1], u), z: lerp(c0[2], c1[2], u) };
  drawMap(cam, t, ctx.f); const pr = mapProj(cam);
  for (const cty of p.countries || []) { const a = ease(t, at(ctx, cty, 'at', .5), .8); if (a <= 0) continue; const C = (window.WORLD || []).find(w => w.n === cty.name); if (!C) continue;
    X.save(); X.globalAlpha = a * (cty.alpha || .55); X.fillStyle = cty.color || '#C9A227'; X.beginPath();
    for (const poly of (C.g.type === 'Polygon' ? [C.g.coordinates] : C.g.coordinates)) for (const ring of poly) ring.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? X.lineTo(x, y) : X.moveTo(x, y); });
    X.fill('evenodd'); X.restore(); }
  for (const r of p.routes || []) route(pr, r.pts, prog(t, at(ctx, r, 'at', .6), r.dur || 3), ctx.f, r.color || '#B3261E', r.w || 5);
  for (const a of p.arrows || []) { const k = ease(t, at(ctx, a, 'at', 1), a.dur || 1.2); if (k <= 0) continue; const [x0, y0] = pr(...a.from), [x1, y1] = pr(...a.to);
    const pts = []; for (let i = 0; i <= 30; i++) { const q = i / 30, bow = Math.sin(q * Math.PI) * (a.bow ?? 80); const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; pts.push([lerp(x0, x1, q) + dy / l * bow, lerp(y0, y1, q) - dx / l * bow]); }
    ink(pts, a.w || 7, a.color || '#8E6F12', k, ctx.f, 11); if (k >= 1) { const e = pts[30], b = pts[27], an = Math.atan2(e[1] - b[1], e[0] - b[0]); X.save(); X.translate(e[0], e[1]); X.rotate(an); X.fillStyle = a.color || '#8E6F12'; X.beginPath(); X.moveTo(8, 0); X.lineTo(-22, -14); X.lineTo(-22, 14); X.fill(); X.restore(); }
    if (a.label) { const m = pts[15]; txt(a.label, m[0], m[1] - 20 + (a.ldy || 0), F.hand(44), a.color || '#8E6F12', 'center', ease(t, at(ctx, a, 'at', 1) + .8, .4)); } }
  for (const l of p.labels || []) mapLabel(pr, l[0], l[1], l[2], l[3] === 'sea' ? F.hand(44, 400) : l[3] === 'big' ? F.old(60) : F.old(42), l[3] === 'sea' ? 'rgba(40,70,90,.7)' : 'rgba(58,46,34,.8)', 'center', ease(t, .3, .5));
  for (const c of p.cities || []) city(pr, c[0], c[1], c[2], ease(t, typeof c[3] === 'number' ? c[3] : (c[3] ? ctx.cue(c[3]) ?? .5 : .5), .4), c[4] ?? 16, c[5] ?? -14, c[6] || 'left');
  for (const c of p.circles || []) { const [x, y] = pr(c.at_[0], c.at_[1]); const a = at(ctx, c, 'at', 1.2); inkEllipse(x, y, c.rx || 90, c.ry || 70, 7, '#C4362B', ease(t, a, .9), ctx.f, 9);
    if (c.note) { const ls = c.note.split('\n'); ls.forEach((s, i) => txt(s, x + (c.nx || 0), y + (c.ny || 150) + i * 52, F.hand(52), '#8E2A1E', 'center', ease(t, a + .7, .4))); } }
  if (p.inset) { const im = R(p.inset.img), ia = ease(t, at(ctx, p.inset, 'at', 1.4), .6); if (im && ia > 0) { const w = p.inset.w || 340, h = w * im.height / im.width, x = p.inset.x || 330, y = p.inset.y || 300;
      X.save(); X.globalAlpha = ia; X.translate(x, y); X.rotate(-.04); X.shadowColor = 'rgba(30,15,5,.4)'; X.shadowBlur = 20; X.shadowOffsetY = 10; X.drawImage(im, -w / 2, -h / 2, w, h); X.restore();
      tape(x, y - h / 2 - 8, -.1, 110); if (p.inset.cap) txt(p.inset.cap, x, y + h / 2 + 40, F.hand(34), P.shadow, 'center', ia); } }
  if (p.title) { X.save(); card(60, 50, 40 + p.title.length * 22, 80, '#EDE2C8', 9, true, -.01); txt(p.title, 90, 103, F.mono(32, 1), P.shadow); X.restore(); }
  if (p.approx) txt('approximate', W - 90, H - 50, F.mono(20), P.shadow, 'right', .6);
  vignette(.35);
};

// ---------------------------------------------------------------- hand-printed chart
SHOT.chart = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark, ink_ = dark ? '#EDE4CF' : P.ink, sub = dark ? 'rgba(237,228,207,.6)' : 'rgba(58,46,34,.7)';
  const x0 = 220, x1 = W - 160, y0 = 210, y1 = H - 170, [ax, bx] = p.xr, [ay, by] = p.yr, lg = p.log;
  const fy = v => lg ? lerp(y1, y0, (Math.log(v) - Math.log(ay)) / (Math.log(by) - Math.log(ay))) : lerp(y1, y0, (v - ay) / (by - ay));
  const fx = v => lerp(x0, x1, (v - ax) / (bx - ax));
  if (p.title) txt(p.title, x0, 120, F.serif(56, 700), ink_, 'left', ease(t, .1, .4));
  if (p.unit) txt(p.unit, x0, 170, F.mono(26), sub, 'left', ease(t, .2, .4));
  // axes and gridlines
  inkSeg(x0, y1, x1, y1, 3, ink_, ease(t, 0, .5), ctx.f, 1); inkSeg(x0, y1, x0, y0, 3, ink_, ease(t, 0, .5), ctx.f, 2);
  for (const v of p.yticks || []) { const y = fy(v); X.save(); X.globalAlpha = .25 * ease(t, .3, .5); X.strokeStyle = ink_; X.setLineDash([6, 8]); X.beginPath(); X.moveTo(x0, y); X.lineTo(x1, y); X.stroke(); X.restore(); txt((p.yfmt || (v => v.toLocaleString('en-US')))(v), x0 - 20, y + 9, F.mono(24), sub, 'right', ease(t, .3, .5)); }
  for (const v of p.xticks || []) txt((p.xfmt || String)(v), fx(v), y1 + 44, F.mono(24), sub, 'center', ease(t, .3, .5));
  if (p.hline !== undefined) { const y = fy(p.hline); X.save(); X.globalAlpha = .7 * ease(t, .4, .5); X.strokeStyle = '#C4362B'; X.lineWidth = 3; X.setLineDash([14, 10]); X.beginPath(); X.moveTo(x0, y); X.lineTo(x1, y); X.stroke(); X.restore(); }
  // the line draws itself
  const S = p.series, dd = p.draw || Math.min(4, d * .6), go = at(ctx, p, 'go', .5), q = clamp((t - go) / dd);
  const pts = S.map(([x, y]) => [fx(x), fy(y)]);
  const dense = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) dense.push([lerp(pts[i][0], pts[i + 1][0], k / 8), lerp(pts[i][1], pts[i + 1][1], k / 8)]);
  dense.push(pts[pts.length - 1]);
  if (p.fill && q > 0) { const n = Math.max(2, Math.floor(dense.length * q)); X.save(); X.globalAlpha = .18; X.fillStyle = p.color || P.gold; X.beginPath(); X.moveTo(dense[0][0], y1); dense.slice(0, n).forEach(pt => X.lineTo(pt[0], pt[1])); X.lineTo(dense[n - 1][0], y1); X.fill(); X.restore(); }
  ink(dense, 7, p.color || (dark ? P.goldHi : '#8E6F12'), q, ctx.f, 3, .8);
  for (const [mi, m] of (p.more || []).entries()) { const mg = at(ctx, m, 'at', go + dd * (mi + 1) * .5), mq = clamp((t - mg) / (m.draw || dd)); if (mq <= 0) continue;   // extra lines (other countries...), each with its label
    const mp = m.series.map(([x, y]) => [fx(x), fy(y)]), md = []; for (let i = 0; i < mp.length - 1; i++) for (let k = 0; k < 8; k++) md.push([lerp(mp[i][0], mp[i + 1][0], k / 8), lerp(mp[i][1], mp[i + 1][1], k / 8)]); md.push(mp[mp.length - 1]);
    ink(md, 6, m.color, mq, ctx.f, 7 + mi, .8); if (m.label) { const e = md[Math.max(0, Math.floor(md.length * mq) - 1)]; txt(m.label, e[0] + (m.ldx ?? 14), e[1] + (m.ldy ?? 10), F.hand(44), m.color, 'left', ease(t, mg + .3, .4)); } }
  if (p.label && q > 0) { const e = dense[Math.max(0, Math.floor(dense.length * q) - 1)]; txt(p.label, e[0] + (p.ldx ?? 14), e[1] + (p.ldy ?? 10), F.hand(44), p.color || '#8E6F12', 'left', ease(t, go + .3, .4)); }
  if (q > 0 && q < 1) { const h = dense[Math.max(0, Math.floor(dense.length * q) - 1)]; X.fillStyle = '#C4362B'; X.beginPath(); X.arc(h[0], h[1], 10, 0, 7); X.fill(); }
  for (const n of p.notes || []) { const a = at(ctx, n, 'at', go + dd * ((n.x - ax) / (bx - ax))); const k = ease(t, a, .4); if (k <= 0) continue; const x = fx(n.x), y = fy(n.y);
    X.save(); X.globalAlpha = k; X.fillStyle = n.color || '#C4362B'; X.beginPath(); X.arc(x, y, 11, 0, 7); X.fill(); X.restore();
    const lx = x + (n.dx || 0), ly = y + (n.dy ?? -60), below = ly > y + 20, side = !below && ly > y - 30;  // leader ends at the text's near edge
    let ex = lx; if (side) { X.save(); X.font = F.hand(n.size || 52); const w = X.measureText(n.text).width; X.restore(); const al = n.align || 'center', L = al === 'right' ? lx - w : al === 'left' ? lx : lx - w / 2, Rr = L + w; ex = x > Rr ? Rr + 12 : L - 12; }  // stop at the text's near edge, never through it
    inkSeg(side ? (x > ex ? x - 14 : x + 14) : x, below ? y + 12 : side ? y : y - 12, ex, below ? ly - 46 : side ? ly - 14 : ly + 16, 3, n.color || '#C4362B', k, ctx.f, 5);
    txt(n.text, lx, ly, F.hand(n.size || 52), n.color || '#C4362B', n.align || 'center', k); if (n.sub) txt(n.sub, lx, ly + 40, F.mono(24, 1), sub, n.align || 'center', k); }
  if (p.foot) txt(p.foot, x1, H - 60, F.mono(20), sub, 'right', .7);
  if (p.stamp) { const fall = S[S.length - 1][1] < S[0][1]; stamp(p.stamp, p.sx || (fall ? 560 : W - 460), p.sy || H - 330, t - at(ctx, p, 'stampAt', go + dd + .3), { size: 96, color: '#C4362B', rot: .08 }); }
};

// ---------------------------------------------------------------- chapter card / title sting
SHOT.card = (t, d, p, ctx) => {
  look('black', ctx.f);
  const g = X.createRadialGradient(1340, 520, 50, 1340, 520, 700); g.addColorStop(0, 'rgba(212,166,42,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const im = R(p.img);
  if (im) { const z = lerp(1, 1.08, t / Math.max(d, 1)); const k = Math.max(600 / im.width, 760 / im.height) * z; const fx = p.focus ? p.focus[0] : .5, fy = p.focus ? p.focus[1] : .4;
    X.save(); X.translate(1340, 500); X.beginPath(); X.ellipse(0, 0, 300, 380, 0, 0, 7); X.clip(); const iw = im.width * k, ih = im.height * k; X.drawImage(im, Math.min(-300, Math.max(300 - iw, -fx * iw)), Math.min(-380, Math.max(380 - ih, -fy * ih)), iw, ih); X.restore();
    X.save(); X.translate(1340, 500); X.strokeStyle = P.gold; X.lineWidth = 14; X.beginPath(); X.ellipse(0, 0, 306, 386, 0, 0, 7); X.stroke(); X.strokeStyle = '#8E6F12'; X.lineWidth = 3; X.beginPath(); X.ellipse(0, 0, 322, 402, 0, 0, 7); X.stroke(); X.restore(); }
  const tx = im ? 140 : W / 2, al = im ? 'left' : 'center';
  txt(p.n ? `CHAPTER ${p.n}` : (p.kicker || ''), tx, 330, F.mono(34, 1), P.gold, al, ease(t, .2, .5));
  const lines = wrap(p.title, F.serif(118, 800), im ? 860 : 1500);
  X.save(); const a = ease(t, .5, .7); X.globalAlpha = a; X.translate(0, (1 - a) * 20); lines.forEach((l, i) => txt(l, tx - 6, 470 + i * 128, F.serif(118, 800), '#EDE4CF', al)); X.restore();
  if (p.place) txt(p.place, tx, 470 + lines.length * 128 + 10, F.mono(32, 1), 'rgba(237,228,207,.75)', al, ease(t, 1.1, .5));
  if (p.num) ribbon(p.num, p.of, im ? 140 : W / 2 - 410, 900, 820, t);
  dust(t, 40, ctx.seed);
};
SHOT.title = (t, d, p, ctx) => {
  look('black', ctx.f); const g = X.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 900); g.addColorStop(0, 'rgba(212,166,42,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const a = ease(t, .2, .8), k = lerp(1.08, 1, eOut(clamp(t / 1.4)));
  X.save(); X.translate(W / 2, H / 2); X.scale(k, k); X.globalAlpha = a;
  txt(p.kicker || 'THE ENTIRE HISTORY OF', 0, -90, F.mono(44, 1), P.goldHi, 'center');
  X.font = F.serif(210, 900); X.textAlign = 'center'; const tg = X.createLinearGradient(0, -20, 0, 160); tg.addColorStop(0, '#FFF1B8'); tg.addColorStop(.5, p.color || '#F2D27A'); tg.addColorStop(1, p.color2 || '#D4A62A'); X.fillStyle = tg; X.fillText(p.text, 0, 140);
  X.restore(); lightSweep(t * 2.5, 4, .18); dust(t, 60, 9);
};

// ---------------------------------------------------------------- puppet sketch
function drawSide(side, s, t, f, open, ctx) {
  const x = side === 'L' ? 470 : 1450;
  if (s.puppet && IDX.puppets[s.puppet]) {
    const P_ = IDX.puppets[s.puppet], head = IMG['@P/' + s.puppet + '_headO'], jaw = IMG['@P/' + s.puppet + '_jaw'];
    const sc = s.scale || Math.min(2.0, 540 / (P_.ch || P_.h));   // same on-screen height for every puppet, by its visible figure
    puppet(head, jaw, P_, x + (s.dx || 0), 850 + (P_.cb || 0) * sc, sc, open, t, (side === 'R') !== !!P_.facesLeft);
  } else if (s.draw && DRAW[s.draw]) DRAW[s.draw](x, 850, t, open, f);
  else placeholder(s.puppet || s.draw, x - 220, 420, 440, 400);
}
const DRAW = {};
SHOT.sketch = (t, d, p, ctx) => {
  background('riso', ctx.f);
  const bd = R(p.backdrop);
  X.save(); card(60, 120, W - 120, 700, '#E4D3AE', 31, true, .004); X.restore();
  if (bd) { X.save(); X.beginPath(); X.rect(70, 130, W - 140, 680); X.clip(); X.filter = 'blur(5px) sepia(.6)'; X.globalAlpha = .45; drawCover(bd, { z0: 1.05, z1: 1.1, f0: [.5, .5], f1: [.5, .5] }, clamp(t / Math.max(d, 1))); X.filter = 'none'; X.restore(); }
  hatch(60, 120, W - 120, 700, 'rgba(90,58,34,1)', 11, -.7, .07);
  txt('DRAMATISED · ' + (p.src || ''), 96, 170, F.mono(24, 1), P.shadow, 'left', .85);
  const L = p.B === 'R' ? 'C' : 'B';   // which voice is on the left
  const env = who => { for (const ln of ctx.lines) if (ln.who === who && t >= ln.s && t <= ln.e) return syllables(t, [[ln.s, ln.e]]); return 0; };
  drawSide('L', p.left, t, ctx.f, env(L), ctx); drawSide('R', p.right, t, ctx.f, env(L === 'B' ? 'C' : 'B'), ctx);
  card(30, 800, W - 60, 150, '#5A3A22', 77, true, -.003); hatch(30, 800, W - 60, 150, 'rgba(20,10,5,1)', 6, -.9, .18);
  txt((p.left.name || '').toUpperCase(), 470, 885, F.mono(30, 1), '#EDE2C8', 'center'); txt((p.right.name || '').toUpperCase(), 1450, 885, F.mono(30, 1), '#EDE2C8', 'center');
  // bubbles: the current line only; the previous one pops out as the next pops in
  ctx.lines.forEach((ln, i) => {
    const left = ln.who === L, nxt = ctx.lines[i + 1], out = (nxt ? nxt.s : d) - ln.s + (nxt ? -.05 : 0);  // gone as the reply pops in: the two bubbles share the middle of the frame
    const bx = left ? 850 : 1080, by = 300 + (left ? 0 : 10), tx = left ? 600 : 1360, ty = left ? 520 : 520;
    bubble(ln.text, bx, by, tx, ty, t - ln.s + .1, { out: Math.max(.6, out), size: ln.text.length > 60 ? 50 : 58 });
  });
};

// ---------------------------------------------------------------- "THAT'S REAL." stamp
SHOT.real = (t, d, p, ctx) => {
  const im = R(p.img);
  if (im) { drawCover(im, p.cam || { z0: 1.12, z1: 1.2, f0: [.5, .4], f1: [.5, .38] }, clamp(t / Math.max(d, 1))); X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .75; X.fillStyle = '#888'; X.fillRect(0, 0, W, H); X.restore(); grade(.15); vignette(.7); }
  else look('paper', ctx.f);
  stamp(p.text || "THAT'S REAL.", W / 2, H / 2 - 40, t - .3, { size: 120, color: '#C4362B', rot: -.07 });
  if (p.src && t > 1) { X.save(); X.font = F.mono(30, 1); const w = X.measureText(p.src).width + 80; X.restore(); card(W / 2 - w / 2, H / 2 + 110, w, 90, '#EDE2C8', 5, true, .01); typeOn(p.src, W / 2, H / 2 + 168, F.mono(30, 1), P.shadow, prog(t, 1.1, 1), 'center'); }
};

// ---------------------------------------------------------------- quote card
SHOT.quote = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark, col = dark ? '#EDE4CF' : P.ink;
  const im = R(p.img); const left = im ? 820 : W / 2, al = im ? 'left' : 'center', mw = im ? 1000 : 1500;
  if (im) { const k = Math.min(760 / im.height, 560 / im.width); X.save(); X.translate(380, H / 2); X.rotate(-.03); X.shadowColor = 'rgba(30,15,5,.4)'; X.shadowBlur = 24; X.shadowOffsetY = 12;
    X.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); X.restore(); if (p.photo) { X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = '#888'; X.fillRect(100, 100, 560, 880); X.restore(); } tape(380, H / 2 - im.height * k / 2, .2); }
  const font = F.serif(p.size || 72, 600), ls = wrap('“' + p.text + '”', font, mw), lh = (p.size || 72) * 1.2, y0 = H / 2 - ls.length * lh / 2 + 30;
  const shown = Math.floor(('“' + p.text + '”').length * clamp((t - .3) / Math.max(1, p.text.length * .035))); let used = 0;
  ls.forEach((l, i) => { const vis = l.slice(0, Math.max(0, shown - used)); used += l.length + 1; txt(vis, im ? left : W / 2, y0 + i * lh, font, col, al); });
  if (p.who) txt('— ' + p.who, im ? left : W / 2, y0 + ls.length * lh + 40, F.mono(32, 1), dark ? P.goldHi : '#8E6F12', al, ease(t, p.text.length * .035 + .3, .5));
  if (p.stamp) stamp(p.stamp, p.sx || W - 420, p.sy || H - 230, t - at(ctx, p, 'stampAt', p.text.length * .035 + 1.2), { size: 70, color: '#C4362B', rot: -.08 });
};

// ---------------------------------------------------------------- list, question, ticker, timeline, split
SHOT.list = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark, col = dark ? '#EDE4CF' : P.ink;
  if (p.title) txt(p.title, W / 2, 150, F.serif(60, 700), col, 'center', ease(t, .1, .4));
  const n = p.items.length, cols = p.cols || (n > 4 ? 2 : 1), rows = Math.ceil(n / cols);
  p.items.forEach((it, i) => {
    const s = typeof it === 'string' ? { text: it } : it, a = at(ctx, s, 'at', .4 + i * (p.step || .7)), k = ease(t, a, .4); if (k <= 0) return;
    const c = i % cols, r = Math.floor(i / cols), cw = (W - 300) / cols, x = 150 + c * cw + cw / 2, y = 270 + r * Math.min(150, (H - 380) / rows) + 40;
    X.save(); X.globalAlpha = k; X.translate(x, y + (1 - k) * 30); X.rotate(((i * 37) % 7 - 3) * .006);
    card(-cw / 2 + 30, -52, cw - 60, 104, s.color || '#EDE2C8', i + 3, true, 0);
    txt(s.text, 0, 16, F.serif(s.size || 46, 600), P.ink, 'center'); X.restore();
    if (s.stamp) stamp(s.stamp, x + cw / 2 - 120, y - 10, t - a - .5, { size: 40, color: '#C4362B', rot: .1 });
  });
  if (p.sub) txt(p.sub, W / 2, H - 70, F.hand(54), '#8E2A1E', 'center', ease(t, at(ctx, p, 'subAt', .5 + n * (p.step || .7)), .5));
};
SHOT.question = (t, d, p, ctx) => {
  look(p.look || 'black', ctx.f); const dark = LOOK[p.look || 'black'].dark, col = dark ? '#EDE4CF' : P.ink;
  const words = p.text.split(' '), font = F.serif(p.size || 96, 800), ls = wrap(p.text, font, 1500), lh = (p.size || 96) * 1.15;
  let wi = 0; const y0 = H / 2 - (ls.length - 1) * lh / 2 + 20;
  ls.forEach((l, i) => { X.save(); X.font = font; let x = W / 2 - X.measureText(l).width / 2; X.restore();
    for (const w of l.split(' ')) { const a = ease(t, .1 + wi * .09, .3); X.save(); X.font = font; const ww = X.measureText(w + ' ').width; X.restore();
      txt(w, x, y0 + i * lh + (1 - a) * 18, font, (p.hl || []).includes(w.replace(/[^\w']/g, '')) ? (dark ? P.goldHi : '#C4362B') : col, 'left', a); x += ww; wi++; } });
  if (p.sub) txt(p.sub, W / 2, y0 + ls.length * lh + 40, F.mono(32, 1), dark ? 'rgba(237,228,207,.7)' : P.shadow, 'center', ease(t, .4 + words.length * .09, .5));
};
SHOT.ticker = (t, d, p, ctx) => { // teletype card for modern events (our own words; no news footage)
  look('terminal', ctx.f);
  txt(p.date || '', 140, 200, F.mono(44, 1), C.amber, 'left', ease(t, .1, .3));
  let y = 330; (p.lines || []).forEach((l, i) => { const a = at(ctx, typeof l === 'string' ? {} : l, 'at', .5 + i * 1.3); const s = typeof l === 'string' ? l : l.text;
    const ls = wrap(s, F.mono(52, 1), 1600); let a2 = a; ls.forEach(q => { const dd = Math.max(.5, q.length * .025); typeOn(q, 140, y, F.mono(52, 1), i === (p.hl ?? -1) ? '#FF5A3C' : C.amber, prog(t, a2, dd)); a2 += dd; y += 74; }); y += 26; });
  if (p.big) { const a = at(ctx, p, 'bigAt', 2); X.save(); X.globalAlpha = ease(t, a, .3); txt(p.big, W - 140, H - 140, F.mono(150, 1), p.bigColor || '#FF5A3C', 'right'); X.restore(); }
  if (p.src) txt(p.src, 140, H - 70, F.mono(22), 'rgba(255,176,0,.55)');
};
SHOT.timeline = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const x0 = 160, x1 = W - 160, y = 620, fx = v => lerp(x0, x1, (v - p.from) / (p.to - p.from));
  if (p.title) txt(p.title, W / 2, 150, F.serif(60, 700), P.ink, 'center', ease(t, .1, .4));
  inkSeg(x0, y, x1, y, 5, P.ink, ease(t, 0, 1), ctx.f, 7);
  p.points.forEach((pt, i) => { const a = at(ctx, pt, 'at', .6 + i * .8), k = ease(t, a, .4); if (k <= 0) return; const x = fx(pt.x), up = i % 2 === 0;
    X.save(); X.globalAlpha = k; X.fillStyle = pt.color || '#C4362B'; X.beginPath(); X.arc(x, y, 14, 0, 7); X.fill(); X.restore();
    inkSeg(x, y + (up ? -16 : 16), x, y + (up ? -110 : 110), 3, P.shadow, k, ctx.f, i);
    txt(String(pt.year ?? pt.x), x, y + (up ? -130 : 160), F.mono(34, 1), P.shadow, 'center', k);
    txt(pt.label, x, y + (up ? -180 : 214), F.serif(40, 700), P.ink, 'center', k); if (pt.sub) txt(pt.sub, x, y + (up ? -226 : 258), F.hand(38), '#8E2A1E', 'center', k); });
  if (p.sub) txt(p.sub, W / 2, H - 70, F.hand(54), '#8E2A1E', 'center', ease(t, at(ctx, p, 'subAt', 1 + p.points.length * .8), .5));
};
SHOT.split = (t, d, p, ctx) => {
  look('paper', ctx.f); if (p.q) txt(p.q, W / 2, 140, F.serif(64, 800), P.ink, 'center', ease(t, .1, .4));
  inkSeg(W / 2, 220, W / 2, H - 80, 4, P.shadow, ease(t, .2, .6), ctx.f, 3);
  [['left', W / 4 + 20], ['right', W * 3 / 4 - 20]].forEach(([k, cx], s) => { const c = p[k]; const a0 = at(ctx, c, 'at', .5 + s * 1.5);
    txt(c.title, cx, 300, F.mono(44, 1), c.color || (s ? '#4E7A5A' : '#B3261E'), 'center', ease(t, a0, .4));
    (c.items || []).forEach((it, i) => { const a = a0 + .6 + i * (c.step || .9); const ls = wrap(it, F.serif(40, 600), 780); ls.forEach((l, j) => txt(l, cx, 400 + i * 130 + j * 48, F.serif(40, 600), P.ink, 'center', ease(t, a, .4))); }); });
};
SHOT.montage = (t, d, p, ctx) => { // quick sequence of images, one per cue (or evenly spaced)
  const n = p.imgs.length; let i = 0;
  if (p.cues) { for (let k = 0; k < n; k++) if (t >= (ctx.cue(p.cues[k]) ?? k * d / n)) i = k; } else i = Math.min(n - 1, Math.floor(t / (d / n)));
  const st = p.cues ? (ctx.cue(p.cues[i]) ?? i * d / n) : i * d / n, nx = p.cues && i < n - 1 ? (ctx.cue(p.cues[i + 1]) ?? d) : (i + 1) * d / n;
  const im = R(p.imgs[i]); if (!im) { look('black', ctx.f); placeholder(p.imgs[i]); return; }
  const fc = (p.focus && p.focus[i]) || [.5, .42]; drawCover(im, { z0: 1.04, z1: 1.16, f0: fc, f1: [fc[0] + (i % 2 ? .04 : -.04), fc[1] - .02] }, clamp((t - st) / Math.max(.5, nx - st)));
  if (p.photo && p.photo[i]) photoLook(); else grade(.2); vignette(.6);
  if (p.labels && p.labels[i]) caption(p.labels[i], t - st - .1, 90, H - 90);
  if (p.mono) { X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .7; X.fillStyle = '#888'; X.fillRect(0, 0, W, H); X.restore(); }
};
SHOT.subscribe = (t, d, p, ctx) => {
  look('paper', ctx.f);
  const coins = p.imgs || []; coins.forEach((r, i) => { const im = cutOf(r); if (!im) return; const k = 220 / Math.max(im.width, im.height), a = ease(t, .2 + i * .25, .4);
    X.save(); X.globalAlpha = a; X.translate(260 + i * (W - 520) / Math.max(1, coins.length - 1), 330 + Math.sin(t * 1.3 + i) * 10); X.shadowColor = 'rgba(30,15,5,.4)'; X.shadowBlur = 20; X.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); X.restore(); });
  inkSeg(200, 520, W - 200, 520, 4, P.shadow, ease(t, .3, 1.5), ctx.f, 4);
  txt(p.title || 'THE HISTORY OF MONEY', W / 2, 640, F.serif(80, 800), P.ink, 'center', ease(t, .6, .5));
  const a = at(ctx, p, 'go', 2), k = t < a ? 0 : eBack(clamp((t - a) / .5)), done = t > a + 1.6;
  X.save(); X.translate(W / 2, 800); X.scale(k, k); X.fillStyle = done ? '#5A5550' : '#C4362B'; X.beginPath(); X.roundRect(-230, -55, 460, 110, 55); X.fill();
  txt(done ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 16, F.mono(48, 1), '#FBF6EA', 'center'); X.restore();
  if (t > a + 1.1 && t < a + 1.9) { const q = (t - a - 1.1) / .8; X.save(); X.globalAlpha = 1 - q; X.fillStyle = P.ink; X.beginPath(); X.arc(W / 2 + 60, 820, 20 + q * 40, 0, 7); X.fill(); X.restore(); }
};
SHOT.endscreen = (t, d, p, ctx) => {
  look('black', ctx.f);
  const im = R(p.img); X.save(); X.translate(W - 560, 430); // the box YouTube's end-screen video element sits on
  if (im) { X.save(); X.beginPath(); X.rect(-400, -225, 800, 450); X.clip(); drawCover2(im, -400, -225, 800, 450, t); X.restore(); }
  X.strokeStyle = P.gold; X.lineWidth = 8; X.strokeRect(-400, -225, 800, 450); X.restore();
  txt(p.kicker || 'WATCH NEXT', W - 560, 170, F.mono(36, 1), P.goldHi, 'center', ease(t, .2, .4));
  wrap(p.title || '', F.serif(56, 800), 820).forEach((l, i) => txt(l, W - 560, 740 + i * 64, F.serif(56, 800), '#EDE4CF', 'center', ease(t, .4, .4)));
  const ls = wrap(p.line || '', F.serif(50, 600), 700); ls.forEach((l, i) => txt(l, 120, 300 + i * 66, F.serif(50, 600), '#EDE4CF', 'left', ease(t, .8 + i * .2, .4)));
  if (p.question) { const a = at(ctx, p, 'qAt', 4), ka = ease(t, a - .3, .4); if (ka > 0) { X.save(); X.globalAlpha = ka; X.translate(0, (1 - ka) * 20); card(100, 700, 760, 230, '#EDE2C8', 4, true, -.01); X.restore(); } const qs = wrap(p.question, F.hand(54), 680); qs.forEach((l, i) => txt(l, 130, 770 + i * 58, F.hand(54), P.ink, 'left', ease(t, a + i * .3, .4))); }
  dust(t, 40, 3);
};
function drawCover2(im, x, y, w, h, t) { const s = Math.max(w / im.width, h / im.height) * (1.05 + .03 * Math.sin(t * .4)); X.drawImage(im, x + w / 2 - im.width * s / 2, y + h / 2 - im.height * s / 2, im.width * s, im.height * s); }

// ---------------------------------------------------------------- open-loop reminder (top-right polaroid until the payoff)
function loopBadge(L, t) {
  const im = L.img && R(L.img); const a = clamp(t / .5);
  X.save(); X.globalAlpha = .92 * a; X.translate(W - 170, 150); X.rotate(.05);
  X.fillStyle = '#FBF6EA'; X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 14; X.fillRect(-110, -110, 220, 250); X.shadowColor = 'transparent';
  if (im) { const s = Math.max(190 / im.width, 170 / im.height); X.save(); X.beginPath(); X.rect(-95, -95, 190, 170); X.clip(); X.drawImage(im, -im.width * s / 2, -10 - im.height * s / 2, im.width * s, im.height * s); X.restore(); }
  txt(L.text, 0, 118, F.hand(36), P.ink, 'center'); X.restore(); tape(W - 170, 40, -.2, 90);
}

// ---------------------------------------------------------------- big statement (with optional object + stamp)
SHOT.big = (t, d, p, ctx) => {
  look(p.look || 'paper', ctx.f); const dark = LOOK[p.look || 'paper'].dark, col = dark ? '#EDE4CF' : P.ink;
  const im = p.img && cutOf(p.img);
  if (im) { const k = Math.min(420 / im.height, 520 / im.width); X.save(); X.globalAlpha = ease(t, 0, .5); X.translate(W / 2, 300 + Math.sin(t) * 6); X.shadowColor = dark ? 'rgba(255,200,90,.35)' : 'rgba(0,0,0,.35)'; X.shadowBlur = 36; X.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); X.restore(); }
  if (p.label) txt(p.label, W / 2, im ? 600 : 330, F.mono(34, 1), dark ? 'rgba(237,228,207,.7)' : P.shadow, 'center', ease(t, .1, .4));
  const font = F.serif(p.size || 120, 900), ls = wrap(p.text, font, 1600), lh = (p.size || 120) * 1.08, y0 = (im ? 760 : H / 2 + 40) - (ls.length - 1) * lh / 2;
  const k = lerp(1.06, 1, eOut(clamp((t - .2) / .7)));
  X.save(); X.translate(W / 2, y0); X.scale(k, k); ls.forEach((l, i) => txt(l, 0, i * lh, font, p.color || (dark ? P.goldHi : col), 'center', ease(t, .2 + i * .15, .4))); X.restore();
  if (p.sub) txt(p.sub, W / 2, y0 + ls.length * lh + 30, F.hand(58), dark ? P.goldHi : '#8E2A1E', 'center', ease(t, at(ctx, p, 'subAt', 1.2), .5));
  if (p.stamp) stamp(p.stamp, p.sx || W - 400, p.sy || 230, t - at(ctx, p, 'stampAt', 1.4), { size: p.ssize || 84, color: '#C4362B', rot: .08 });
  dust(t, 30, ctx.seed, !dark);
};
