// America vs CANADA: drawings made for this film (the line, maps with states and lakes, question cards, dramatised scenes, corner icons).
// Joined in front of shots_list.js by canada/build.sh to make shots.js, the single file the renderer and credits read.
const RED = '#C8102E', GRN = '#2E5E3E', NAVY = '#1F3A5F', CREAM = '#EDE4CF', GREY = '#7A7266', HANDR = '#8E1A22';
P.gold = RED; P.goldHi = '#F1DFC2'; P.red = RED;   // this film's accents
if (typeof window !== 'undefined') grade = (amt = .2) => { X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = amt; X.fillStyle = '#D4A62A'; X.fillRect(0, 0, W, H); X.restore(); X.save(); X.globalCompositeOperation = 'multiply'; X.globalAlpha = .1; X.fillStyle = '#C8A878'; X.fillRect(0, 0, W, H); X.restore(); };
const fitF = (s, max, fs, mk_) => { X.save(); X.font = mk_(fs); while (X.measureText(s).width > max && fs > 18) { fs -= 2; X.font = mk_(fs); } X.restore(); return mk_(fs); };
const poly = (pts, fill, stroke, lw = 3) => { X.beginPath(); pts.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.closePath(); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.lineJoin = 'round'; X.stroke(); } };
const disc = (x, y, r, fill, stroke, lw = 3) => { X.beginPath(); X.arc(x, y, r, 0, 7); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); } };
const oval = (x, y, rx, ry, fill, rot = 0) => { X.beginPath(); X.ellipse(x, y, rx, ry, rot, 0, 7); X.fillStyle = fill; X.fill(); };
const rr = (x, y, w, h, r, fill, stroke, lw = 3) => { X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); } };
const seg = (x0, y0, x1, y1, lw, col, cap = 'round') => { X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.strokeStyle = col; X.lineWidth = lw; X.lineCap = cap; X.stroke(); };
const tag = (s, x, y, a = 1, col = GREY, size = 26) => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.font = F.mono(size, 1); const w = X.measureText(s).width + 36; rr(x - w / 2, y - size * 1.05, w, size * 1.6, 6, col); txt(s, x, y + 1, F.mono(size, 1), '#FBF6EA', 'center'); X.restore(); };
const shade = (blur = 20, dy = 8, a = .35) => { X.shadowColor = `rgba(20,12,5,${a})`; X.shadowBlur = blur; X.shadowOffsetY = dy; };

// ================================================================ THE LINE: forest from above, the 20-foot strip, one white obelisk
const FOREST = {};
function forest(ang) {
  const key = ang.toFixed(2); if (FOREST[key]) return FOREST[key];
  const w = 2500, h = 1560, c = mk(w, h), g = c.getContext('2d'), r = rng(41), nx = -Math.sin(ang), ny = Math.cos(ang), HWD = 66;
  const dist = (x, y) => (x - w / 2) * nx + (y - h / 2) * ny;
  g.fillStyle = '#16301F'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(ang); // the cleared strip, in parchment
  const sg = g.createLinearGradient(0, -HWD - 16, 0, HWD + 16); sg.addColorStop(0, '#8E8358'); sg.addColorStop(.25, '#D9C99B'); sg.addColorStop(.7, '#E6D9B2'); sg.addColorStop(1, '#B5A671'); g.fillStyle = sg; g.fillRect(-w, -HWD - 16, w * 2, HWD * 2 + 32);
  for (let i = 0; i < 2600; i++) { const x = (r() - .5) * w * 1.3, y = (r() - .5) * HWD * 2; g.fillStyle = r() > .5 ? 'rgba(110,118,66,.35)' : 'rgba(150,128,84,.35)'; g.beginPath(); g.ellipse(x, y, 2 + r() * 8, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  g.restore();
  const T = []; for (let i = 0; i < 7200; i++) { const x = r() * (w + 60) - 30, y = r() * (h + 60) - 30, R0 = 15 + r() * 17; if (Math.abs(dist(x, y)) < HWD + R0 * .55 + r() * 9) continue; T.push([x, y, R0, r(), r() * 6]); }
  T.sort((a, b) => a[1] - b[1]);
  const star = (x, y, R0, a0, n, inn) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = a0 + k / n * Math.PI, q = k % 2 ? R0 * inn : R0; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  for (const [x, y, R0, q, a0] of T) {
    g.fillStyle = 'rgba(6,18,10,.5)'; g.beginPath(); g.ellipse(x + R0 * .55, y + R0 * .45, R0 * 1.05, R0 * .8, .5, 0, 7); g.fill();
    const L = 20 + q * 15, H0 = 138 + q * 18; g.fillStyle = `hsl(${H0},32%,${L}%)`; star(x, y, R0, a0, 9, .72);
    g.fillStyle = `hsl(${H0 - 8},32%,${L + 7}%)`; star(x - R0 * .12, y - R0 * .14, R0 * .62, a0 + .3, 8, .66);
    g.fillStyle = `hsl(${H0 - 16},34%,${L + 15}%)`; star(x - R0 * .2, y - R0 * .22, R0 * .28, a0, 6, .6);
  }
  return (FOREST[key] = c);
}
function obelisk(x, y, s) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = 'rgba(40,30,15,.38)'; X.beginPath(); X.moveTo(-14, 6); X.lineTo(20, 16); X.lineTo(150, 58); X.lineTo(146, 46); X.closePath(); X.fill();   // long thin shadow across the strip
  poly([[-27, 2], [-4, 14], [27, 4], [27, -9], [3, -19], [-27, -11]], '#CFCBC0'); poly([[-27, -11], [-4, 1], [27, -9], [3, -19]], '#F3F0E6');
  poly([[-16, -10], [-3, -3], [-3, -124], [-11, -119]], '#FFFEF8'); poly([[-3, -3], [15, -10], [9, -119], [-3, -124]], '#CFCCC2');
  poly([[-11, -119], [-3, -124], [0, -146]], '#FFFFFF'); poly([[-3, -124], [9, -119], [0, -146]], '#E0DDD3'); X.restore();
}
function drawLine(t, d, o = {}) { // returns a function from strip coordinates (along, across) to screen
  const ang = o.ang ?? -.3, c = forest(ang), u = eIO(clamp(t / Math.max(d, 1))), z = lerp(o.z0 ?? 1.0, o.z1 ?? 1.12, u), pan = lerp(o.p0 ?? -40, o.p1 ?? 40, u);
  const px = pan * Math.cos(ang), py = pan * Math.sin(ang);
  X.save(); X.translate(W / 2 - px * z, (o.cy ?? H / 2) - py * z); X.scale(z, z); X.drawImage(c, -c.width / 2, -c.height / 2); X.restore();
  const S = (a, b) => { const x = a * Math.cos(ang) - b * Math.sin(ang), y = a * Math.sin(ang) + b * Math.cos(ang); return [W / 2 + (x - px) * z, (o.cy ?? H / 2) + (y - py) * z]; };
  const g = X.createLinearGradient(-600 + t * 70, 0, 500 + t * 70, H); g.addColorStop(0, 'rgba(8,18,12,0)'); g.addColorStop(.5, 'rgba(8,18,12,.3)'); g.addColorStop(1, 'rgba(8,18,12,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);   // a cloud's shadow passes
  if (o.ob !== false) { const [x, y] = S(o.ox ?? 0, 0); obelisk(x, y, (o.os ?? 1.5) * z); }
  return S;
}
const glow = (s, x, y, font, col = '#FBF3DF', al = 'center', a = 1) => { X.save(); X.shadowColor = 'rgba(5,14,8,.95)'; X.shadowBlur = 26; txt(s, x, y, font, col, al, a); txt(s, x, y, font, col, al, a); X.restore(); };
SHOT.line = (t, d, p, ctx) => {
  const S = drawLine(t, d, p);
  if (p.walk) for (let i = 0; i < 90; i++) { const dir = i % 2 ? 1 : -1, sp = 34 + hash(i) * 30, lane = (hash(i + 50) - .5) * 1900, y = ((hash(i + 9) * 1300 + t * sp) % 1300 - 650) * dir, [x, yy] = S(lane, y), a = ease(t, .1 + hash(i + 3) * .6, .5); X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.ellipse(x + 13, yy + 13, 20, 9, .5, 0, 7); X.fill(); disc(x, yy, 15, dir > 0 ? '#DCE6F2' : '#F4C9C2', '#1b1712', 2); X.restore(); }
  if (p.crew) { const k = ease(t, at(ctx, p, 'crewAt', 1), .6), [x, y] = S(-230, 8); X.save(); X.globalAlpha = k; man(x, y + 40, .62, { coat: '#D9822B', hat: 'cap', hatc: '#E8C22E', armR: -1.2, t }); man(x + 90, y + 52, .62, { coat: '#D9822B', hat: 'cap', hatc: '#F3F0E6', armL: .9, t: t + 1 }); X.restore(); }
  if (p.flick) { const f0 = at(ctx, p, 'flickAt', 1), q = t - f0; if (q > 0 && q < 1.6) { X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = .5 * Math.abs(Math.sin(q * 11)) * (1 - q / 1.6); const [a, b] = S(-1300, 0), [c, e] = S(1300, 0); seg(a, b, c, e, 150, '#FFF3C8'); X.restore(); } }
  vignette(.55);
  if (p.title) { const ls = wrap(p.title, F.serif(p.size || 112, 900), 1620), lh = (p.size || 112) * 1.1, y0 = p.ty ?? 210; ls.forEach((l, i) => glow(l, W / 2, y0 + i * lh, F.serif(p.size || 112, 900), '#FBF3DF', 'center', ease(t, at(ctx, p, 'titleAt', .25) + i * .15, .5))); }
  if (p.sub) glow(p.sub, W / 2, p.sy0 ?? H - 120, F.hand(66), '#FFE9B8', 'center', ease(t, at(ctx, p, 'subAt', 1.2), .5));
  for (const s of p.stamps || []) stamp(s.text, s.x, s.y, t - at(ctx, s, 'at', 1), { size: s.size || 84, color: '#F7EBCB', rot: s.rot ?? -.05, alpha: 1, dust: 'rgba(240,230,200,.5)' });
};
SHOT.linetime = (t, d, p, ctx) => { // the close: the line carries 1775 to 2026
  const S = drawLine(t, d, { ang: 0, z0: 1, z1: 1.04, p0: -20, p1: 20, ob: false, cy: 560 }); vignette(.5);
  const D = p.dates, n = D.length, k = clamp((t - .4) / (p.dur || d * .8)) * (n - 1);
  D.forEach((q, i) => { const a = clamp(k - i + 1), x = 130 + i * (W - 260) / (n - 1), [, y] = S(0, 0); if (a <= 0) return; const up = i % 2 === 0;
    X.save(); X.globalAlpha = a; obelisk(x, y + 16, .62); const g = X.createRadialGradient(x, y - 20, 4, x, y - 20, 120); g.addColorStop(0, `rgba(255,236,180,${.5 * (1 - clamp(k - i - .6)) + .12})`); g.addColorStop(1, 'rgba(255,236,180,0)'); X.fillStyle = g; X.fillRect(x - 130, y - 150, 260, 260); X.restore();
    glow(q[0], x, y + (up ? -190 : 210), F.mono(44, 1), '#FBF3DF', 'center', a); wrap(q[1], F.hand(40), 250).forEach((l, j, L) => glow(l, x, y + (up ? -145 - 0 : 255) + (up ? -(L.length - 1 - j) * 0 : 0) + j * 38 - (up ? 0 : 0), F.hand(40), '#FFE9B8', 'center', a)); });
  if (p.title) glow(p.title, W / 2, 150, F.serif(76, 800), '#FBF3DF', 'center', ease(t, .2, .5));
};

// ================================================================ paper cut-out people (invented characters, for the dramatised scenes)
function man(x, y, s, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 2 + x) * 3, skin = o.skin || '#D9A97F', coat = o.coat || NAVY, pants = o.pants || '#4A3B2C', f = o.flip ? -1 : 1;
  X.save(); X.translate(x, y); X.scale(s * f, s); if (o.rot) X.rotate(o.rot);
  for (const pass of [0, 1]) { const ol = pass === 0, c = q => ol ? '#FBF3DF' : q, g = ol ? 9 : 0; X.save(); if (ol) shade(14, 8, .4);
    const limb = (a, b, c0, d0, w, col) => seg(a, b, c0, d0, w + g * 2, c(col));
    if (o.sit) { limb(-22, -92, -72, -74, 30, pants); limb(-72, -74, -74, -8, 26, pants); limb(22, -92, 62, -70, 30, pants); limb(62, -70, 70, -8, 26, pants); if (!ol) { rr(-94, -14, 42, 18, 8, '#241A12'); rr(50, -14, 42, 18, 8, '#241A12'); } }
    else if (o.legs !== false) { limb(-20, -100, -24, -12, 32, pants); limb(20, -100, 26, -12, 32, pants); if (!ol) { rr(-48, -18, 44, 20, 8, '#241A12'); rr(8, -18, 44, 20, 8, '#241A12'); } }
    const armR = o.armR ?? .35, armL = o.armL ?? .35, arm = (sx, a, dir) => { const ex = sx + Math.sin(a) * 62 * dir, ey = -214 + bob + Math.cos(a) * 62, hx = ex + Math.sin(a + .35) * 52 * dir, hy = ey + Math.cos(a + .35) * 52; limb(sx, -214 + bob, ex, ey, 30, coat); limb(ex, ey, hx, hy, 25, coat); if (!ol) disc(hx, hy, 14, skin); };
    arm(-40, armL, -1);
    X.beginPath(); X.moveTo(-50, -232 + bob); X.quadraticCurveTo(0, -256 + bob, 50, -232 + bob); X.lineTo(o.skirt ? 78 : 56, o.skirt ? -20 : -88); X.lineTo(o.skirt ? -78 : -56, o.skirt ? -20 : -88); X.closePath(); X.fillStyle = c(coat); X.fill(); if (ol) { X.strokeStyle = '#FBF3DF'; X.lineWidth = 18; X.lineJoin = 'round'; X.stroke(); }
    else { X.strokeStyle = 'rgba(0,0,0,.22)'; X.lineWidth = 3; X.beginPath(); X.moveTo(0, -240 + bob); X.lineTo(0, -92); X.stroke(); if (o.belt) poly([[-50, -226 + bob], [-34, -236 + bob], [50, -104], [40, -92]], o.belt); if (o.scarf) rr(-34, -252 + bob, 68, 22, 10, o.scarf); for (let b = 0; b < 3; b++) disc(10, -200 + b * 34 + bob, 4.5, o.btn || '#D8C48A'); }
    arm(40, armR, 1);
    X.beginPath(); X.ellipse(0, -290 + bob, 38 + g, 46 + g, 0, 0, 7); X.fillStyle = c(skin); X.fill();
    if (!ol) { disc(-13, -294 + bob, 4, '#1b1712'); disc(15, -294 + bob, 4, '#1b1712'); X.strokeStyle = '#7A4B2E'; X.lineWidth = 3.5; X.beginPath(); X.moveTo(2, -292 + bob); X.lineTo(7, -278 + bob); X.stroke(); X.beginPath(); const my = -264 + bob; X.moveTo(-12, my + (o.sad ? 5 : 0)); X.quadraticCurveTo(2, my + (o.sad ? -5 : 7), 15, my + (o.sad ? 5 : 0)); X.stroke(); if (o.beard) { X.fillStyle = o.beard; X.beginPath(); X.moveTo(-37, -284 + bob); X.quadraticCurveTo(-34, -232 + bob, 0, -230 + bob); X.quadraticCurveTo(34, -232 + bob, 37, -284 + bob); X.quadraticCurveTo(0, -250 + bob, -37, -284 + bob); X.fill(); } if (o.hair) { X.fillStyle = o.hair; X.beginPath(); X.arc(0, -300 + bob, 42, Math.PI, 0); X.lineTo(42, o.skirt ? -256 + bob : -292 + bob); X.lineTo(32, -306 + bob); X.lineTo(-32, -306 + bob); X.lineTo(-42, o.skirt ? -256 + bob : -292 + bob); X.fill(); } }
    const hc = o.hatc || '#2A221A', hy = -322 + bob; X.fillStyle = c(hc); X.strokeStyle = '#FBF3DF'; X.lineWidth = 16; X.lineJoin = 'round'; X.beginPath();
    if (o.hat === 'tricorn') { X.moveTo(-66, hy + 4); X.quadraticCurveTo(-34, hy - 44, 0, hy - 34); X.quadraticCurveTo(34, hy - 44, 66, hy + 4); X.quadraticCurveTo(0, hy + 16, -66, hy + 4); }
    else if (o.hat === 'straw') { X.ellipse(0, hy + 2, 78, 14, 0, 0, 7); X.moveTo(-40, hy); X.quadraticCurveTo(-36, hy - 50, 0, hy - 50); X.quadraticCurveTo(36, hy - 50, 40, hy); }
    else if (o.hat === 'cap') { X.moveTo(-42, hy + 6); X.quadraticCurveTo(-40, hy - 36, 0, hy - 38); X.quadraticCurveTo(40, hy - 36, 42, hy + 6); X.lineTo(62, hy + 12); X.lineTo(-42, hy + 10); }
    else if (o.hat === 'bicorne') { X.moveTo(-74, hy + 8); X.quadraticCurveTo(0, hy - 84, 74, hy + 8); X.quadraticCurveTo(0, hy - 12, -74, hy + 8); }
    else if (o.hat === 'toque') { X.moveTo(-42, hy + 10); X.quadraticCurveTo(-38, hy - 48, 2, hy - 50); X.quadraticCurveTo(40, hy - 46, 42, hy + 10); }
    if (o.hat) { X.closePath(); if (ol) X.stroke(); X.fill(); }
    X.restore(); }
  X.restore();
}
function pig(x, y, s, t = 0, o = {}) { // a paper cut-out pig, facing right (flip: left)
  X.save(); X.translate(x, y); X.scale(o.flip ? -s : s, s); const wag = Math.sin(t * 9) * .25, nod = Math.sin(t * 3) * 3, B = o.col || '#E3A596', K = '#9C5A4E';
  for (const pass of [0, 1]) { const ol = pass === 0, c = q => ol ? '#FBF3DF' : q, g = ol ? 9 : 0; X.save(); if (ol) shade(14, 8, .4);
    for (const lx of [-92, -56, 52, 88]) seg(lx, -50, lx + Math.sin(t * 5 + lx) * 3, -6, 24 + g * 2, c(lx === -56 || lx === 52 ? '#CB8A7C' : B));
    X.beginPath(); X.ellipse(0, -100, 138 + g, 74 + g, 0, 0, 7); X.fillStyle = c(B); X.fill();
    X.beginPath(); X.ellipse(132, -128 + nod, 58 + g, 52 + g, 0, 0, 7); X.fillStyle = c(B); X.fill();
    X.beginPath(); X.ellipse(184, -114 + nod, 20 + g, 24 + g, 0, 0, 7); X.fillStyle = c('#D58D7E'); X.fill();
    if (!ol) { disc(188, -120 + nod, 4, K); disc(188, -106 + nod, 4, K); disc(142, -142 + nod, 6, '#1b1712'); disc(144, -144 + nod, 2, '#fff'); poly([[96, -168 + nod], [132, -176 + nod], [110, -136 + nod]], '#CB8A7C'); X.strokeStyle = K; X.lineWidth = 3; X.beginPath(); X.arc(160, -98 + nod, 16, .3, 1.5); X.stroke(); oval(-30, -70, 60, 20, 'rgba(255,255,255,.14)'); for (const [a, b, q] of [[-60, -130, 20], [10, -140, 15], [40, -84, 18]]) oval(a, b, q, q * .7, 'rgba(90,50,40,.35)'); }
    X.save(); X.translate(-136, -120); X.rotate(wag); X.strokeStyle = c('#CB8A7C'); X.lineWidth = 9 + g; X.beginPath(); X.arc(-12, 0, 13, 0, 5); X.stroke(); X.restore(); X.restore(); }
  X.restore();
}
function folder(x, y, s, o = {}) { // manila folder; o.open 0..1 shows the page inside
  X.save(); X.translate(x, y); X.rotate(o.rot || 0); X.scale(s, s); const op = o.open || 0;
  shade(30, 14, .4); rr(-250, -330, 190, 60, 14, '#C9A56B'); rr(-250, -300, 500, 620, 12, '#C9A56B'); X.shadowColor = 'transparent';
  if (op > 0) { rr(-225, -285, 450, 580, 4, '#F6EFDD'); if (o.page) o.page(); }
  X.save(); X.transform(1 - op * 1.98, 0, 0, 1, -250 * op * 1.98, 0); X.globalAlpha = 1; const g = X.createLinearGradient(-250, 0, 250, 0); g.addColorStop(0, '#DDBC82'); g.addColorStop(1, '#D2AD70'); rr(-250, -280, 500, 600, 12, null); X.fillStyle = g; X.fill(); X.strokeStyle = 'rgba(90,60,25,.4)'; X.lineWidth = 3; X.stroke();
  if (op < .5) { if (o.label) wrap(o.label, F.type(40), 430).forEach((l, i) => txt(l, 0, -170 + i * 50, F.type(40), '#3A2E22', 'center')); if (o.secret !== false) stamp('SECRET', 0, 90, o.st ?? 9, { size: 84, color: RED, rot: -.16 }); if (o.sub) txt(o.sub, 0, 270, F.mono(28, 1), '#5A4324', 'center'); }
  X.restore(); X.restore();
}
function passport(x, y, s, rot = 0) { X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); shade(20, 10, .45); rr(-120, -170, 240, 340, 16, '#1D2F55'); X.shadowColor = 'transparent'; rr(-108, -158, 216, 316, 10, null, 'rgba(217,190,120,.5)', 2); txt('CANADA', 0, -100, F.serif(38, 800), '#D9BE78', 'center'); mapleLeaf(0, 4, 62, '#D9BE78'); txt('PASSPORT', 0, 110, F.mono(24, 1), '#D9BE78', 'center'); txt('PASSEPORT', 0, 138, F.mono(20, 1), '#D9BE78', 'center'); X.restore(); }
const LEAF = [[0, -1], [.14, -.74], [.3, -.82], [.24, -.42], [.5, -.66], [.56, -.5], [.86, -.55], [.76, -.28], [.92, -.18], [.5, .18], [.55, .34], [.06, .26], [.08, .9]];
function mapleLeaf(x, y, r, col) { X.save(); X.translate(x, y); X.scale(r, r); X.beginPath(); LEAF.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); [...LEAF].reverse().forEach(q => X.lineTo(-q[0], q[1])); X.closePath(); X.fillStyle = col; X.fill(); X.restore(); }
function flag(x, y, w, kind, t = 0) { // simple drawn flags on a pole-less cloth, gently waving
  const h = w * (kind === 'us' ? .53 : .5); X.save(); X.translate(x, y); X.transform(1, Math.sin(t * 2) * .02, 0, 1, 0, 0); shade(14, 6, .3); X.fillStyle = '#FBF7EE'; X.fillRect(0, 0, w, h); X.shadowColor = 'transparent';
  if (kind === 'ca') { X.fillStyle = RED; X.fillRect(0, 0, w * .25, h); X.fillRect(w * .75, 0, w * .25, h); mapleLeaf(w / 2, h / 2, h * .38, RED); }
  if (kind === 'us') { for (let i = 0; i < 13; i += 2) { X.fillStyle = '#B22234'; X.fillRect(0, i * h / 13, w, h / 13); } X.fillStyle = NAVY; X.fillRect(0, 0, w * .4, h * 7 / 13); X.fillStyle = '#FBF7EE'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { X.beginPath(); X.arc(w * .4 * ((c + (r % 2 ? 1 : .5)) / 6), h * 7 / 13 * ((r + .6) / 9.2), w * .006, 0, 7); X.fill(); } }
  if (kind === 'mx') { X.fillStyle = '#1F6B45'; X.fillRect(0, 0, w / 3, h); X.fillStyle = '#B22234'; X.fillRect(w * 2 / 3, 0, w / 3, h); disc(w / 2, h / 2, h * .13, null, '#8A6A3A', 4); }
  X.strokeStyle = 'rgba(40,25,10,.35)'; X.lineWidth = 2; X.strokeRect(0, 0, w, h); X.restore();
}

// ================================================================ maps: states, lakes, the border
const PROVS = ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Nova Scotia', 'Northwest Territories', 'Nunavut', 'Ontario', 'Prince Edward Island', 'Québec', 'Saskatchewan', 'Yukon'];
let MP = null; const setOf = n => n === 'US' ? Object.keys(NA.states).filter(k => !PROVS.includes(k)) : n === 'CA' ? PROVS : n === 'LOWER48' ? Object.keys(NA.states).filter(k => !PROVS.includes(k) && !['Alaska', 'Hawaii'].includes(k)) : [n];
function tint(pr, names, col, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.beginPath(); for (const n of names.flatMap(setOf)) for (const r of NA.states[n] || []) { r.forEach((q, i) => { const [x, y] = pr(q[0], q[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath(); } X.fill(); X.restore(); }
function strokeLines(pr, L, w, col, a = 1) { X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = w; X.lineJoin = 'round'; X.beginPath(); for (const l of L) l.forEach((q, i) => { const [x, y] = pr(q[0], q[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.stroke(); X.restore(); }
const MAPCACHE = {};
if (typeof window !== 'undefined') {
  mapProj = cam => { const k = 25.9 * cam.z, ky = (MP && MP.p.ky) || 1.42; return (lo, la) => [W / 2 + (lo - cam.lon) * k, H / 2 - (la - cam.lat) * k * ky]; };
  const BOX = [], POLY = []; const bbox = r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of r) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c, d]; };
  drawMap = (cam, t, f) => {
    const pr = mapProj(cam), p = MP.p, ctx = MP.ctx; if (!BOX.length) { MAP.polys.forEach(r => { const b = bbox(r); if (b[2] - b[0] > 300 && b[1] > -60) { let o = 0, pv = null; const u = r.map(q => { if (pv !== null) { if (q[0] - pv > 180) o -= 360; else if (pv - q[0] > 180) o += 360; } pv = q[0]; return [q[0] + o, q[1]]; }); POLY.push(u, u.map(q => [q[0] - 360, q[1]]), u.map(q => [q[0] + 360, q[1]])); } else POLY.push(r); }); POLY.forEach(r => BOX.push(bbox(r))); }
    X.fillStyle = '#D5D9CB'; X.fillRect(0, 0, W, H); X.save(); X.globalAlpha = .5; X.drawImage(TEX.paper, 0, 0); X.restore();
    X.save(); X.strokeStyle = 'rgba(60,80,90,.10)'; X.lineWidth = 1.2; for (let lo = -180; lo <= 180; lo += 10) { const [x] = pr(lo, 0); if (x > 0 && x < W) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, H); X.stroke(); } } for (let la = 0; la < 90; la += 10) { const [, y] = pr(0, la); if (y > 0 && y < H) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); } } X.restore();
    X.beginPath(); const src = p.fine ? NA.sanjuan : null;
    const ring = r => { r.forEach((q, i) => { const [x, y] = pr(q[0], q[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath(); };
    if (src) src.forEach(ring); else POLY.forEach((r, i) => { const b = BOX[i], [x0, y1] = pr(b[0], b[1]), [x1, y0] = pr(b[2], b[3]); if (x1 > -50 && x0 < W + 50 && y1 > -50 && y0 < H + 50) ring(r); });
    X.save(); X.fillStyle = '#E4D2A6'; X.shadowColor = 'rgba(60,70,60,.45)'; X.shadowBlur = 16; X.fill(src ? 'nonzero' : 'evenodd'); X.restore(); X.strokeStyle = P.shadow; X.lineWidth = src ? 1.2 : 2; X.stroke();
    if (!src) {
      for (const s of p.states || []) tint(pr, s.names, s.color, (s.alpha ?? .5) * ease(t, at(ctx, s, 'at', .2), .7) * (s.until ? 1 - ease(t, at(ctx, s, 'until', 99), .6) : 1));
      if (p.stlines) strokeLines(pr, Object.values(NA.states).flat(), 1.1, 'rgba(58,46,34,.45)');
      X.beginPath(); for (const r of NA.lakes) ring(r); X.fillStyle = '#C6D2CB'; X.fill(); X.strokeStyle = 'rgba(58,46,34,.6)'; X.lineWidth = 1.5; X.stroke();
      if (p.rivers !== false && cam.z > 2) strokeLines(pr, NA.rivers, 2.4, 'rgba(96,128,138,.75)');
      if (p.border !== false) { const a = ease(t, at(ctx, p, 'borderAt', .2), .8); X.save(); X.setLineDash([16, 9]); strokeLines(pr, NA.borders, cam.z > 2 ? 5 : 3.6, RED, .85 * a); X.restore(); }
    }
  };
  const smap = SHOT.map; SHOT.map = (t, d, p, ctx) => { MP = { p, ctx }; smap(t, d, p, ctx); if (p.over) { const u = eIO(prog(t, 0, Math.min(d, p.fly || 6))), c0 = p.cam0 || p.cam, c1 = p.cam1 || c0; p.over(t, d, ctx, mapProj({ lon: lerp(c0[0], c1[0], u), lat: lerp(c0[1], c1[1], u), z: lerp(c0[2], c1[2], u) })); } if (p.note) { const k = ease(t, at(ctx, p, 'noteAt', 1.5), .5); if (k > 0) { X.save(); X.globalAlpha = k; const ft = F.serif(p.nsize || 54, 800); X.font = ft; const w = X.measureText(p.note).width + 90; card(W / 2 - w / 2, H - 180, w, 96, '#EDE2C8', 5, true, -.004); txt(p.note, W / 2, H - 114, ft, P.ink, 'center'); X.restore(); } } MP = null; };
}
const US = { names: ['LOWER48', 'Alaska'], color: NAVY, alpha: .5, at: 0 }, US48 = { names: ['LOWER48'], color: NAVY, alpha: .5, at: 0 }, CA = { names: ['CA'], color: GRN, alpha: .45, at: 0 };
const ship = (x, y, s, col, sink = 0, rot = 0) => { X.save(); X.translate(x, y + sink * 40); X.rotate(rot + sink * .5); X.scale(s, s); X.globalAlpha *= 1 - sink; poly([[-60, 0], [60, 0], [44, 26], [-46, 26]], col, '#1b1712', 3); for (const m of [-30, 4, 36]) { seg(m, 0, m, -74, 4, '#1b1712'); poly([[m - 18, -66], [m + 20, -62], [m + 17, -38], [m - 20, -38]], '#F4EBD6', '#1b1712', 2); poly([[m - 22, -34], [m + 20, -34], [m + 22, -8], [m - 24, -8]], '#F4EBD6', '#1b1712', 2); } X.restore(); };
const plane = (x, y, s, rot, col) => { X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); X.fillStyle = col; X.beginPath(); X.moveTo(30, 0); X.quadraticCurveTo(26, -5, 10, -5); X.lineTo(-4, -26); X.lineTo(-11, -26); X.lineTo(-4, -5); X.lineTo(-20, -4); X.lineTo(-26, -12); X.lineTo(-31, -12); X.lineTo(-28, 0); X.lineTo(-31, 12); X.lineTo(-26, 12); X.lineTo(-20, 4); X.lineTo(-4, 5); X.lineTo(-11, 26); X.lineTo(-4, 26); X.lineTo(10, 5); X.quadraticCurveTo(26, 5, 30, 0); X.fill(); X.restore(); };
const flame = (x, y, s, t) => { X.save(); X.translate(x, y); X.scale(s, s); for (const [c, k, o] of [['#C4361B', 1, 0], ['#EE8A2B', .68, 1.3], ['#F9D65C', .38, 2.1]]) { const a = Math.sin(t * 9 + o + x) * 9, b = Math.sin(t * 13 + o * 2 + x) * 6; X.fillStyle = c; X.beginPath(); X.moveTo(-30 * k, 0); X.bezierCurveTo(-46 * k, -40 * k, -12 * k + b, -52 * k, a * k, -112 * k); X.bezierCurveTo(16 * k + b, -60 * k, 46 * k, -38 * k, 30 * k, 0); X.closePath(); X.fill(); } X.restore(); };
const smoke = (x, y, t, n = 9) => { for (let i = 0; i < n; i++) { const q = ((t * .25 + i / n) % 1); X.save(); X.globalAlpha = .22 * (1 - q); disc(x + Math.sin(i * 3 + t) * 20 * q + q * 70, y - q * 230, 14 + q * 46, '#3a322b'); X.restore(); } };

// ================================================================ cards
function ring(x, y, r, t, n = 3) { // countdown ring: n seconds
  const q = clamp(t / n), s = Math.max(1, Math.ceil(n - t)); X.save(); disc(x, y, r, 'rgba(0,0,0,.35)', 'rgba(237,228,207,.25)', 10); X.strokeStyle = RED; X.lineWidth = 14; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - q)); X.stroke(); if (t < n) { const k = 1 + .25 * (1 - eOut(t % 1)); X.translate(x, y); X.scale(k, k); txt(String(s), 0, r * .36, F.mono(r, 1), CREAM, 'center'); } X.restore();
}
SHOT.qcard = (t, d, p, ctx) => { // question, options, a 3-second countdown (the last 3 seconds of the silent hold), then the answer
  look('black', ctx.f); const gl = X.createRadialGradient(W / 2, 480, 60, W / 2, 480, 900); gl.addColorStop(0, 'rgba(200,16,46,.20)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = gl; X.fillRect(0, 0, W, H);
  const o = p.opts || [], reveal = p.answer !== undefined, t0 = reveal ? -99 : 0, tt = t - t0; txt(p.kicker || 'QUESTION', W / 2, 150, F.mono(34, 1), '#E4576B', 'center', ease(tt, .05, .3));
  const ft = F.serif(p.size || 92, 800), ls = wrap(p.q, ft, 1560); ls.forEach((l, i) => txt(l, W / 2, 275 + i * 104, ft, CREAM, 'center', ease(tt, .1 + i * .15, .35)));
  const y0 = 275 + ls.length * 104 + 60, n = o.length, cw = Math.min(520, 1600 / Math.max(1, n) - 30);
  o.forEach((s, i) => { const x = W / 2 + (i - (n - 1) / 2) * (cw + 36), a = ease(tt, .5 + i * .14, .35), hit = reveal && i === p.answer, dim = reveal && !hit ? .3 : 1; X.save(); X.globalAlpha = a * dim; X.translate(x, y0 + 80); const k = hit ? lerp(1, 1.09, eBack(clamp((t - .15) / .35))) : 1; X.scale(k, k); card(-cw / 2, -75, cw, 150, hit ? '#F6E7C4' : '#EDE2C8', i + 3, true, (i - 1) * .006); if (p.letters) { disc(-cw / 2 + 58, 0, 34, hit ? RED : '#3A2E22'); txt('ABC'[i], -cw / 2 + 58, 15, F.mono(42, 1), '#FBF6EA', 'center'); } txt(s, p.letters ? 42 : 0, 16, fitF(s, cw - (p.letters ? 140 : 50), 48, q => F.serif(q, 800)), P.ink, 'center'); X.restore(); });
  if (!reveal && p.count !== false) ring(W / 2, y0 + 270, 76, Math.max(0, t - Math.max(1.5, d - 3.1)), 3);
  if (reveal && p.stamp) stamp(p.stamp, W / 2, y0 + 330, t - at(ctx, p, 'stampAt', .5), { size: 92, color: '#E4304B', rot: -.05 });
  if (p.sub) txt(p.sub, W / 2, H - 112, F.hand(62), '#F2D9A8', 'center', ease(t, at(ctx, p, 'subAt', .9), .4));
  if (p.comment) { const y = H - 56 + Math.sin(t * 5) * 6; poly([[W / 2 - 24, y - 14], [W / 2 + 24, y - 14], [W / 2, y + 22]], RED); }
  dust(t, 30, ctx.seed);
};
SHOT.typed = (t, d, p, ctx) => { // something a real person said or wrote, typed on paper: no photo, always the date
  look(p.look || 'paper', ctx.f); const ft = p.size || 62, full = p.raw ? p.text : '“' + p.text + '”', f = F.type(ft), mw = 1360, ls = wrap(full, f, mw), lh = ft * 1.42, top = Math.max(155, 88 + ft), h = ls.length * lh + 75 + top, y = H / 2 - h / 2 - 10, a = ease(t, 0, .4);
  X.save(); X.globalAlpha = a; X.translate(0, (1 - a) * 40); card(200, y, W - 400, h, '#F7F0DE', 12, true, -.006); tape(330, y + 4, -.3); tape(W - 330, y + 4, .3); if (p.date) { X.font = F.mono(28, 1); tag(p.date, 250 + X.measureText(p.date).width / 2 + 20, y + 62, 1, P.shadow, 28); } if (p.tag) { X.font = F.mono(26, 1); tag(p.tag, W - 250 - X.measureText(p.tag).width / 2 - 20, y + 62, 1, GREY, 26); }
  const sp = p.speed || Math.min(.045, Math.max(1.2, d * .6) / full.length), n = Math.floor((t - .35) / sp); let used = 0;
  ls.forEach((l, i) => { const yy = y + top + i * lh, vis = l.slice(0, Math.max(0, n - used)); X.font = f; const w = X.measureText(l).width, x0 = W / 2 - w / 2; for (const un of p.unders || []) { const j = l.indexOf(un.t); if (j >= 0) { const k = ease(t, Math.max(at(ctx, un, 'at', 1.5), (used + j + un.t.length) * sp + .35), .6), xa = x0 + X.measureText(l.slice(0, j)).width, wb = X.measureText(un.t).width; inkSeg(xa, yy + 16, xa + wb * k, yy + 14, 8, RED, k > 0 ? 1 : 0, ctx.f, 5); } } txt(vis, x0, yy, f, P.ink, 'left'); used += l.length + 1; });
  if (p.who) txt(p.who, W / 2, y + h - 38, fitF(p.who, 1380, 30, q => F.mono(q, 1)), HANDR, 'center', ease(t, .6, .5)); X.restore();
  if (p.stamp) stamp(p.stamp, p.sx || W - 420, p.sy || H - 170, t - at(ctx, p, 'stampAt', 2), { size: p.ssize || 76, color: RED, rot: -.07 });
};
SHOT.slam = (t, d, p, ctx) => { // words drop in one by one and stay
  look(p.look || 'black', ctx.f); const dark = LOOK[p.look || 'black'].dark, n = p.words.length, lh = Math.min(210, 860 / n);
  p.words.forEach((w, i) => { const s = typeof w === 'string' ? { t: w } : w, a = at(ctx, s, 'at', .2 + i * .7), q = t - a; if (q < 0) return; const k = q < .16 ? lerp(1.9, .96, eIn(q / .16)) : lerp(.96, 1, clamp((q - .16) / .1)), y = H / 2 + (i - (n - 1) / 2) * lh + 50; X.save(); X.translate(W / 2, y); X.scale(k, k); X.globalAlpha = clamp(q / .1); txt(s.t, 0, 0, F.serif(p.size || Math.min(170, lh * .88), 900), s.color || (dark ? CREAM : P.ink), 'center'); X.restore(); if (s.y) txt(s.y, W / 2 + 560, y - 20, F.hand(58), dark ? '#E99' : HANDR, 'center', ease(t, a + .3, .3)); });
  dust(t, 30, ctx.seed, !dark);
};
SHOT.duo = (t, d, p, ctx) => { // two archive images side by side
  look('black', ctx.f); [p.a, p.b].forEach((q, i) => { const im = R(q.img), x = i ? W / 2 + 6 : 0, w = W / 2 - 6, k = ease(t, i * .25, .6); if (!im) { placeholder(q.img, x + 100, 300, 600, 400); return; } const s = Math.max(w / im.width, H / im.height) * lerp(1.04, 1.13, t / Math.max(1, d)) * (q.z || 1), fx = (q.f || [.5, .5])[0], fy = (q.f || [.5, .5])[1]; X.save(); X.globalAlpha = k; X.beginPath(); X.rect(x, 0, w, H); X.clip(); X.drawImage(im, clamp(x + w / 2 - fx * im.width * s, x + w - im.width * s, x), clamp(H / 2 - fy * im.height * s, H - im.height * s, 0), im.width * s, im.height * s); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .75 * k; X.fillStyle = '#888'; X.fillRect(x, 0, w, H); X.globalCompositeOperation = 'multiply'; X.globalAlpha = .4 * k; X.fillStyle = q.tint || '#C9A877'; X.fillRect(x, 0, w, H); X.restore(); });
  vignette(.55); [p.a, p.b].forEach((q, i) => q.label && caption(q.label, t - .4 - i * .3, i ? W / 2 + 60 : 60, H - 110, { size: 30 }));
};
SHOT.versus = (t, d, p, ctx) => { // two sides, counters facing each other
  look('paper', ctx.f); if (p.title) txt(p.title, W / 2, 130, F.serif(60, 800), P.ink, 'center', ease(t, .1, .4)); inkSeg(W / 2, 210, W / 2, H - 120, 5, RED, ease(t, .1, .5), ctx.f, 3);
  [p.l, p.r].forEach((c, s) => { const cx = s ? W * .75 : W * .25; txt(c.name, cx, 260, F.mono(42, 1), c.color || P.shadow, 'center', ease(t, .2, .4)); c.rows.forEach((q, i) => { const a = at(ctx, q, 'at', .5 + i * .8 + s * .4), y = 440 + i * (p.gap || 250), k = ease(t, a, .35); if (k <= 0) return; const v = Math.round(q.n * eOut(clamp((t - a) / 1.1))); txt((q.pre || '') + v.toLocaleString('en-US'), cx, y, F.mono(150, 1), c.color || P.ink, 'center', k); txt(q.lab, cx, y + 64, F.serif(44, 600), P.ink, 'center', k); }); });
  if (p.sub) txt(p.sub, W / 2, H - 60, F.hand(56), HANDR, 'center', ease(t, at(ctx, p, 'subAt', 2), .5));
};
SHOT.bars = (t, d, p, ctx) => { // simple hand-printed bars
  look('paper', ctx.f); txt(p.title, 220, 130, F.serif(60, 800), P.ink, 'left', ease(t, .1, .4)); if (p.unit) txt(p.unit, 220, 182, F.mono(28), 'rgba(58,46,34,.75)', 'left', ease(t, .2, .4));
  const n = p.data.length, y1 = 890, top = 300, mx = p.max || Math.max(...p.data.map(q => q.v)), bw = Math.min(300, 1300 / n * .62); inkSeg(200, y1, W - 200, y1, 4, P.ink, ease(t, 0, .5), ctx.f, 1);
  p.data.forEach((q, i) => { const a = at(ctx, q, 'at', .5 + i * .7), k = eOut(clamp((t - a) / .8)), x = W / 2 + (i - (n - 1) / 2) * (1400 / n), h = (y1 - top) * q.v / mx * k; if (k <= 0) return; X.save(); X.fillStyle = q.color || GRN; X.globalAlpha = .9; X.fillRect(x - bw / 2, y1 - h, bw, h); X.restore(); hatch(x - bw / 2, y1 - h, bw, h, 'rgba(255,255,255,1)', 11, -.8, .16); inkRect(x - bw / 2, y1 - h, bw, h, 4, P.ink, k, ctx.f, i + 2); txt(q.top, x, y1 - h - 26, F.mono(54, 1), P.ink, 'center', k); txt(q.lab, x, y1 + 60, F.serif(44, 700), P.shadow, 'center', k); });
  if (p.stamp) stamp(p.stamp, p.sx || W - 420, p.sy || 330, t - at(ctx, p, 'stampAt', 3), { size: p.ssize || 110, color: RED, rot: .07 }); if (p.sub) txt(p.sub, W / 2, H - 50, F.hand(54), HANDR, 'center', ease(t, at(ctx, p, 'subAt', 3), .5));
  if (p.mark !== undefined) { const y = y1 - (y1 - top) * p.mark / mx; X.save(); X.setLineDash([14, 10]); seg(260, y, W - 260, y, 4, RED); X.restore(); txt(p.markLab, W - 250, y - 16, F.hand(44), RED, 'right', ease(t, 1, .4)); }
};
const TRADE = [{ lab: '1929', v: 1.5, top: '$1.5 billion' }, { lab: '1931', v: 1, top: '$1 billion', color: '#7C6A34' }, { lab: '1933', v: .44, top: '$440 million', color: RED }];
function miniTrade(x, y, s, a = 1) { X.save(); X.globalAlpha *= a; X.translate(x, y); X.scale(s, s); card(-170, -130, 340, 260, '#F7F0DE', 4, true, .03); TRADE.forEach((q, i) => { X.fillStyle = [GRN, '#7C6A34', RED][i]; X.fillRect(-120 + i * 85, 70 - q.v * 95, 60, q.v * 95); txt(q.lab, -90 + i * 85, 100, F.mono(22, 1), P.shadow, 'center'); }); X.restore(); }

// ================================================================ dramatised scenes (silent, invented characters)
SHOT.scene = (t, d, p, ctx) => {
  background('riso', ctx.f); X.save(); card(60, 90, W - 120, 900, '#E4D3AE', 31, true, .003); X.beginPath(); X.rect(74, 104, W - 148, 872); X.clip(); SCENE[p.draw](t, d, p, ctx); X.restore();
  X.save(); X.font = F.mono(26, 1); const s = p.lab || 'DRAMATISED · ' + p.src; const w = X.measureText(s).width + 50; card(84, 116, w, 54, '#EDE2C8', 3, true, -.005); txt(s, 108, 153, F.mono(26, 1), P.shadow); X.restore();
  if (p.tag) tag(p.tag, W - 330, 152, ease(t, .5, .4), GREY, 28);
  if (p.cap) { const k = ease(t, at(ctx, p, 'capAt', 1.2), .4); X.save(); X.globalAlpha = k; const f0 = F.hand(62); X.font = f0; const w2 = X.measureText(p.cap).width + 80; card(W / 2 - w2 / 2, p.capY || 870, w2, 92, '#F7F0DE', 8, true, .004); txt(p.cap, W / 2, (p.capY || 870) + 65, f0, HANDR, 'center'); X.restore(); }
  for (const ln of ctx.lines) bubble(ln.text, p.bx || 900, p.by || 300, p.btx || 620, p.bty || 470, t - ln.s + .1, { size: 60, out: d });
};
const bands = (cols, y0 = 90, y1 = 990) => cols.forEach((c, i) => { X.fillStyle = c; X.fillRect(0, y0 + (y1 - y0) * i / cols.length, W, (y1 - y0) / cols.length + 2); });
const pines = (y, n, hgt, col, seed) => { const r = rng(seed); X.fillStyle = col; for (let i = 0; i < n; i++) { const x = (i + r() * .8) * W / n, h = hgt * (.7 + r() * .6); X.beginPath(); for (let k = 0; k < 4; k++) { const yy = y - h + k * h * .22, w = h * .11 * (k + 1); X.moveTo(x, yy); X.lineTo(x - w, yy + h * .34); X.lineTo(x + w, yy + h * .34); } X.fill(); X.fillRect(x - 5, y - h * .1, 10, h * .12); } };
const snow = (t, n = 260, seed = 5, a = .85) => { const r = rng(seed); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const sp = 160 + r() * 300, x0 = r() * W * 1.4, y0 = r() * H, z = 1 + r() * 4.5; const x = ((x0 - t * sp * .9) % (W * 1.2) + W * 1.2) % (W * 1.2) - 80, y = (y0 + t * sp) % (H + 20) - 10; X.globalAlpha = a * (.35 + r() * .6); X.beginPath(); X.ellipse(x, y, z * 1.3, z, .6, 0, 7); X.fill(); } X.restore(); };
const SCENE = {
  campfire(t, d, p, ctx) { bands(['#27324A', '#33405A', '#465069', '#5D6276']); pines(700, 20, 330, '#1B2A2A', 3); pines(760, 14, 420, '#13201F', 8); X.fillStyle = '#C9CCD2'; X.beginPath(); X.moveTo(0, 740); X.quadraticCurveTo(700, 690, 1300, 745); X.lineTo(W, 720); X.lineTo(W, H); X.lineTo(0, H); X.fill();
    const g = X.createRadialGradient(960, 800, 20, 960, 800, 620); g.addColorStop(0, `rgba(255,170,70,${.5 + .08 * Math.sin(t * 11)})`); g.addColorStop(1, 'rgba(255,150,50,0)'); X.fillStyle = g; X.fillRect(0, 90, W, 900);
    for (const lx of [500, 1420]) { rr(lx - 150, 792, 300, 62, 30, '#4b3320', '#2a1a0d', 4); oval(lx + 128, 823, 20, 28, '#8a6a48'); }
    man(520, 905, 1.2, { coat: '#5B6B4A', hat: 'tricorn', sit: true, sad: true, armR: 1.2, t }); man(1400, 905, 1.2, { coat: '#6E4B33', hat: 'toque', hatc: '#8A3A2A', sit: true, sad: true, flip: true, armR: 1.1, beard: '#5b4630', t: t + 1 }); man(1690, 930, 1.25, { coat: '#3F4F66', hat: 'tricorn', sad: true, flip: true, armR: .2, t: t + 2 });
    seg(800, 905, 880, 640, 12, '#3a2818'); seg(1120, 905, 1040, 640, 12, '#3a2818'); seg(860, 655, 1060, 655, 12, '#3a2818'); flame(915, 905, 1.1, t); flame(1000, 908, 1.35, t + 1); flame(960, 912, .9, t + 2); seg(960, 655, 960, 720, 4, '#15100b'); rr(880, 715, 160, 92, 30, '#201A16', '#0d0a08', 4);
    X.save(); X.translate(962, 700 + Math.sin(t * 2.5) * 8); X.rotate(-.35); X.fillStyle = '#6B4426'; X.strokeStyle = '#2c1a0d'; X.lineWidth = 4; X.beginPath(); X.moveTo(-28, 20); X.lineTo(-30, -78); X.lineTo(22, -80); X.lineTo(22, -22); X.quadraticCurveTo(74, -16, 78, 12); X.lineTo(76, 24); X.closePath(); X.fill(); X.stroke(); X.restore(); rr(880, 745, 160, 62, 26, '#201A16'); X.save(); X.globalAlpha = .5; smoke(960, 700, t, 6); X.restore(); snow(t, 130, 7, .6); },
  press(t, d, p, ctx) { bands(['#8FA7AE', '#9FB3B4', '#B5C0B8', '#C9C9B4']); X.fillStyle = '#4E6B74'; X.fillRect(0, 640, W, 400); for (let i = 0; i < 14; i++) { X.strokeStyle = 'rgba(230,238,232,.35)'; X.lineWidth = 4; X.beginPath(); const y = 665 + i * 24, o = Math.sin(t + i) * 30; X.moveTo(0, y); for (let x = 0; x <= W; x += 120) X.quadraticCurveTo(x + 60 + o, y - 12, x + 120, y); X.stroke(); }
    ship(1560, 560, 2.5, '#3B2A1C', 0, Math.sin(t) * .02); poly([[0, 830], [W, 790], [W, 1000], [0, 1000]], '#7A5A38'); for (let i = 0; i < 7; i++) seg(0, 850 + i * 26, W, 812 + i * 28, 2, 'rgba(40,25,10,.4)');
    const pull = eIO(clamp((t - .6) / Math.max(2, d - 1))) * 260; man(560 + pull, 960, 1.3, { coat: '#26406B', hat: 'bicorne', hatc: '#151922', pants: '#E8E1CF', armR: 1.3, t }); man(760 + pull, 960, 1.22, { coat: '#D9D0B8', hat: 'toque', hatc: RED, pants: '#47596B', sad: true, rot: .16, armL: 1.5, armR: -1.6, t: t * 2 }); man(960 + pull, 960, 1.3, { coat: '#26406B', hat: 'bicorne', hatc: '#151922', pants: '#E8E1CF', flip: true, armR: 1.3, t: t + 1 }); },
  potato(t, d, p, ctx) { bands(['#BFD0C6', '#CFD8C2', '#DFDDBF', '#E9DDB5']); oval(300, 560, 620, 120, '#7E9A72'); oval(1400, 580, 800, 140, '#6C8B66'); X.fillStyle = '#8C6A42'; X.fillRect(0, 620, W, 420);
    for (let r = 0; r < 5; r++) { const y = 690 + r * 72; X.strokeStyle = 'rgba(60,38,18,.45)'; X.lineWidth = 16; X.beginPath(); X.moveTo(0, y + 24); X.quadraticCurveTo(W / 2, y + 4, W, y + 24); X.stroke(); for (let c = 0; c < 13; c++) { const x = 60 + c * 150 + (r % 2) * 70; if (x > 980 && x < 1600 && r > 1) { if (c % 2) oval(x, y + 16, 20, 14, '#C9A15F'); continue; } for (const a of [-.7, -.2, .3, .8]) { X.save(); X.translate(x, y + 12); X.rotate(a + Math.sin(t * 2 + c) * .05); oval(0, -24, 10, 24, '#4E7A4A'); X.restore(); } } }
    for (let i = 0; i < 12; i++) { const x = i * 170; rr(x, 560, 20, 110, 4, '#9B7C54', '#4a3520', 2); } seg(0, 590, W, 590, 12, '#A98A60'); seg(0, 635, W, 635, 12, '#A98A60');
    man(470, 930, 1.45, { coat: '#9C3B2E', hat: 'straw', hatc: '#D9B766', pants: '#3E5068', armR: 1.5 + Math.sin(t * 8) * .2, armL: .8, beard: '#6B4A2C', sad: true, t }); pig(1320 + Math.sin(t * .8) * 20, 920, 1.45, t, { flip: true }); for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i / 5) % 1; oval(1080 - q * 90, 880 - Math.sin(q * 3.1) * 90, 12, 9, '#C9A15F'); } },
  shot(t, d, p, ctx) { bands(['#E7C9A0', '#E9D3A9', '#EBDDB4', '#E4D9AE']); oval(960, 640, 1300, 130, '#7E9A72'); X.fillStyle = '#7B8F5A'; X.fillRect(0, 640, W, 420); pines(650, 15, 240, '#3D5F46', 4); pig(1180, 880, 1.7, t, {}); const k = ease(t, .4, .4); X.save(); X.globalAlpha = k; seg(1180, 700, 1180, 600, 5, '#3a2818'); card(890, 440, 640, 170, '#F7F0DE', 6, true, -.02); txt('PROPERTY OF THE', 1210, 510, F.mono(34, 1), P.shadow, 'center'); txt('HUDSON’S BAY COMPANY', 1210, 565, F.mono(38, 1), RED, 'center'); X.restore(); man(480, 950, 1.5, { coat: '#9C3B2E', hat: 'straw', hatc: '#D9B766', pants: '#3E5068', armR: .6, armL: .5, beard: '#6B4A2C', t }); },
  river(t, d, p, ctx) { bands(['#0F1A2C', '#14233A', '#1B2E48', '#243A55']); const r = rng(6); for (let i = 0; i < 70; i++) { X.globalAlpha = .3 + .6 * Math.abs(Math.sin(t + i)); disc(r() * W, 110 + r() * 380, r() * 2.4, '#F3EBD3'); } X.globalAlpha = 1; disc(1500, 260, 62, '#EFE3BE'); disc(1526, 246, 56, '#14233A'); pines(600, 24, 150, '#0C1622', 9); for (let i = 0; i < 9; i++) rr(120 + i * 62, 560 - (i * 37 % 60), 40, 60 + (i * 37 % 60), 2, '#0A121D'); for (let i = 0; i < 16; i++) { X.globalAlpha = .8; X.fillStyle = '#F2C66B'; X.fillRect(130 + (i * 97) % 540, 575 - (i * 13) % 50, 7, 9); } X.globalAlpha = 1;
    X.fillStyle = '#0E2033'; X.fillRect(0, 600, W, 440); for (let i = 0; i < 15; i++) { X.strokeStyle = 'rgba(150,180,200,.20)'; X.lineWidth = 3; const y = 625 + i * 26; X.beginPath(); X.moveTo(0, y); for (let x = 0; x <= W; x += 140) X.quadraticCurveTo(x + 70 + Math.sin(t + i) * 30, y - 10, x + 140, y); X.stroke(); }
    const bx = 760 + t * 14, by = 850 + Math.sin(t * 1.6) * 8; X.save(); X.translate(bx, by); X.rotate(Math.sin(t * 1.6) * .015); man(-230, 30, 1.25, { coat: '#3B3F33', hat: 'cap', hatc: '#6B5B45', legs: false, armR: 1.1 + Math.sin(t * 1.8) * .35, beard: '#4b3a28', t }); [[60, 0], [230, 0], [145, -118]].forEach(([x, y]) => { rr(x - 82, y - 108, 164, 112, 4, '#B98D56', '#3a2612', 4); for (let k = 1; k < 4; k++) seg(x - 82, y - 108 + k * 28, x + 82, y - 108 + k * 28, 2, 'rgba(50,30,12,.5)'); txt('FISH', x, y - 34, F.type(50), '#3a1c10', 'center'); }); poly([[-430, 0], [430, -14], [350, 88], [-350, 88]], '#6B4A2A', '#24160a', 5); seg(-420, 24, 420, 14, 5, '#8A6238'); seg(-120, -30, -320 + Math.sin(t * 1.8) * 60, 130, 12, '#C9A26B'); X.restore(); oval(bx, by + 110, 430, 22, 'rgba(0,0,0,.35)'); },
  rug(t, d, p, ctx) { bands(['#6B4B36', '#73523B', '#7A583F', '#825E44']); for (let i = 0; i < 9; i++) { X.fillStyle = 'rgba(40,22,10,.25)'; X.fillRect(i * 230, 90, 6, 560); } rr(1290, 180, 380, 300, 6, '#2C1C10'); rr(1310, 200, 340, 260, 4, '#8FA88F'); X.save(); X.beginPath(); X.rect(1310, 200, 340, 260); X.clip(); oval(1400, 450, 130, 70, '#5F7F5A'); oval(1590, 455, 130, 85, '#4C6B49'); X.restore(); X.fillStyle = '#4A3222'; X.fillRect(0, 640, W, 400); for (let i = 0; i < 8; i++) seg(0, 660 + i * 42, W, 660 + i * 42, 2, 'rgba(0,0,0,.3)');
    poly([[420, 720], [1420, 720], [1640, 955], [200, 955]], '#9C2F2A', '#5E1714', 8); poly([[470, 742], [1370, 742], [1540, 930], [300, 930]], null, '#E0B869', 6); for (let i = 0; i < 9; i++) X.save(), X.translate(520 + i * 105, 838), X.rotate(.78), X.strokeStyle = '#E0B869', X.lineWidth = 5, X.strokeRect(-22, -22, 44, 44), X.restore();
    const k = eOut(clamp((t - .6) / .4)); X.save(); X.globalAlpha = k; X.translate(900, 838); X.rotate(-.5); X.scale(1.5, 1.1); oval(0, -42, 34, 52, '#3B2716'); oval(4, 48, 24, 28, '#3B2716'); for (const [a, b] of [[-60, 10], [58, -30], [70, 40], [-46, 70]]) oval(a, b, 9, 7, '#3B2716'); X.restore();
    rr(1380, 560, 420, 26, 6, '#2C1C10'); seg(1420, 586, 1420, 900, 20, '#2C1C10'); seg(1760, 586, 1760, 900, 20, '#2C1C10'); const sh = Math.sin(t * 34) * 4 * (t > 1 ? 1 : 0); X.save(); X.translate(1560 + sh, 560); X.rotate(sh * .012); oval(0, -4, 92, 16, '#EDE6D6'); X.fillStyle = '#F7F2E6'; X.beginPath(); X.moveTo(-54, -84); X.lineTo(54, -84); X.quadraticCurveTo(50, -10, 24, -8); X.lineTo(-24, -8); X.quadraticCurveTo(-50, -10, -54, -84); X.fill(); X.strokeStyle = '#F7F2E6'; X.lineWidth = 12; X.beginPath(); X.arc(64, -50, 22, -1.4, 1.5); X.stroke(); oval(0, -84, 54, 12, '#4B2E1A'); X.restore(); for (let i = 0; i < 5; i++) { const q = (t * 1.7 + i / 5) % 1; if (t > 1) disc(1560 + (i - 2) * 26, 470 - Math.sin(q * 3.14) * 50, 6, '#4B2E1A'); } },
  dinner(t, d, p, ctx) { bands(['#4E3A2E', '#57412F', '#604833', '#694F38']); for (const x of [330, 1590]) { rr(x - 190, 150, 380, 440, 4, '#14202F'); for (let i = 0; i < 2; i++) { const cl = eIO(clamp((t - .4) / 2)), w = lerp(40, 196, cl); X.fillStyle = '#8A2B2B'; X.fillRect(i ? x + 196 - w : x - 196, 140, w, 470); X.strokeStyle = 'rgba(40,5,5,.4)'; X.lineWidth = 5; for (let k = 1; k < 6; k++) { const xx = (i ? x + 196 - w : x - 196) + w * k / 6; X.beginPath(); X.moveTo(xx, 140); X.lineTo(xx, 610); X.stroke(); } } rr(x - 220, 128, 440, 18, 6, '#C9A15F'); }
    seg(W / 2, 90, W / 2, 250, 5, '#1d130b'); poly([[W / 2 - 110, 330], [W / 2 + 110, 330], [W / 2 + 54, 240], [W / 2 - 54, 240]], '#E4C36F', '#3a2612', 4); const g = X.createRadialGradient(W / 2, 420, 30, W / 2, 480, 760); g.addColorStop(0, 'rgba(255,214,130,.5)'); g.addColorStop(1, 'rgba(255,200,110,0)'); X.fillStyle = g; X.fillRect(0, 90, W, 900);
    const cs = ['#5A7395', '#7B5A7A', '#8A6A3A', '#4F7560', '#9A5144', '#566078'], hr = ['#3B2A1C', '#6B4A2C', '#1f1812', '#8A6A3A', '#2b2018', '#5b4630']; for (let i = 0; i < 6; i++) { const x = 400 + i * 224; rr(x - 62, 520, 124, 300, 14, '#3A2616', '#1d120a', 4); const a = at(ctx, p, 'fill', 1) + i * (p.step || .5), k = eBack(clamp((t - a) / .4)); if (k > 0) { X.save(); X.globalAlpha = clamp((t - a) / .2); man(x, 905 + (1 - k) * 60, 1.12, { coat: cs[i], hair: hr[i], legs: false, t: t + i, armL: .5, armR: .5, skirt: false }); X.restore(); } }
    poly([[250, 800], [1670, 800], [1800, 900], [120, 900]], '#F1E6CC', '#8a7350', 4); poly([[120, 900], [1800, 900], [1800, 980], [120, 980]], '#D8C9A6'); for (let i = 0; i < 6; i++) { oval(400 + i * 224, 848, 62, 17, '#FBF7EC'); oval(400 + i * 224, 848, 42, 11, '#D9CDB0'); } },
  choc(t, d, p, ctx) { bands(['#EBD9BE', '#E8D4B5', '#E4CEAB', '#DFC7A0']); oval(960, 850, 620, 50, 'rgba(70,40,15,.3)'); poly([[480, 420], [1440, 420], [1520, 840], [400, 840]], '#F4E8D0', '#6a4a2c', 5); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const a = eBack(clamp((t - .3 - (r * 6 + c) * .07) / .3)); if (a <= 0) continue; const x = 560 + c * 160 + (c - 2.5) * r * 6, y = 500 + r * 122; X.save(); X.translate(x, y); X.scale(a, a); oval(0, 20, 64, 34, '#C9AE84'); const g = X.createRadialGradient(-16, -18, 4, 0, 0, 62); g.addColorStop(0, '#9A6238'); g.addColorStop(1, '#4A2813'); X.fillStyle = g; if ((r + c) % 2) X.beginPath(), X.ellipse(0, 0, 52, 36, 0, 0, 7), X.fill(); else rr(-46, -32, 92, 62, 16, g); X.strokeStyle = '#E9CFA6'; X.lineWidth = 5; X.beginPath(); X.moveTo(-28, 4); X.quadraticCurveTo(-8, -24, 6, 0); X.quadraticCurveTo(18, 18, 32, -8); X.stroke(); X.restore(); } },
};
