// scenes.js: one draw function per scene type. Signature: (lt, c, sc, f) where lt = local seconds,
// c = cue times (local seconds), sc = scene object (look, p, s, e).
const BOX = { x: 190, y: 190, w: 1540, h: 680 };
const at = (lt, t, d = .6) => prog(lt, t, d);

// ---------- generic chart
function chartStyle(look) {
  if (look === 'terminal') return { line: C.amber, glow: 'rgba(255,176,0,.35)', axis: 'rgba(255,176,0,.35)', lab: C.amber, grid: 'rgba(255,176,0,.10)' };
  if (look === 'vault') return { line: C.gold, glow: 'rgba(242,213,126,.35)', axis: 'rgba(216,222,224,.45)', lab: C.vaultPaper, grid: 'rgba(125,151,166,.18)' };
  if (look === 'riso') return { line: C.risoMust, glow: 'rgba(224,102,43,.0)', axis: C.risoBr, lab: C.risoBr, grid: 'rgba(90,58,34,.15)', mis: C.risoOr };
  if (look === 'news') return { line: C.goldDk, glow: 'rgba(201,162,39,.25)', axis: C.newsInk, lab: C.newsInk, grid: 'rgba(42,42,42,.12)' };
  return { line: C.gold, glow: 'rgba(201,162,39,.30)', axis: C.ink, lab: C.ink, grid: 'rgba(28,26,23,.10)' };
}
function view(lt, keys) { // keys: [[t,{x0,x1,y0,y1}],...] eased
  if (lt <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (lt < keys[i][0]) {
    const a = keys[i - 1], b = keys[i], u = eIO((lt - a[0]) / (b[0] - a[0])), o = {};
    for (const k in a[1]) o[k] = lerp(a[1][k], b[1][k], u); return o;
  }
  return keys[keys.length - 1][1];
}
function chart(look, f, v, from, to, opt = {}) {
  const st = chartStyle(look), B = opt.box || BOX;
  const M = (yr, p) => [B.x + (yr - v.x0) / (v.x1 - v.x0) * B.w, B.y + B.h - (p - v.y0) / (v.y1 - v.y0) * B.h];
  // grid + labels
  X.save(); X.beginPath(); X.rect(B.x - 4, B.y - 40, B.w + 8, B.h + 80); X.clip();
  const span = v.x1 - v.x0, ys = span > 30 ? 10 : span > 12 ? 5 : span > 5 ? 2 : span > 2 ? 1 : .25;
  X.font = F.mono(20); X.fillStyle = st.lab; X.textAlign = 'center';
  for (let yr = Math.ceil(v.x0 / ys) * ys; yr <= v.x1; yr += ys) {
    const [px] = M(yr, 0); X.fillStyle = st.grid; X.fillRect(px, B.y, 1, B.h);
    X.fillStyle = st.lab; X.globalAlpha = .75;
    const lab = ys < 1 ? ['JAN', 'APR', 'JUL', 'OCT'][Math.round((yr % 1) * 4) % 4] + (Math.round((yr % 1) * 4) % 4 === 0 ? ' ' + Math.round(yr) : '') : String(Math.round(yr));
    X.fillText(lab, px, B.y + B.h + 36); X.globalAlpha = 1;
  }
  X.restore();
  const pr = v.y1 - v.y0, pstep = pr > 4000 ? 1000 : pr > 1500 ? 500 : pr > 600 ? 200 : pr > 250 ? 100 : 50;
  X.font = F.mono(19); X.textAlign = 'right';
  for (let p = Math.ceil(v.y0 / pstep) * pstep; p <= v.y1; p += pstep) {
    const [, py] = M(v.x0, p); X.fillStyle = st.grid; X.fillRect(B.x, py, B.w, 1);
    X.fillStyle = st.lab; X.globalAlpha = .7; X.fillText(money(p), B.x - 14, py + 6); X.globalAlpha = 1;
  }
  inkSeg(B.x, B.y + B.h, B.x + B.w, B.y + B.h, 2.2, st.axis, 1, f, 2);
  // the gold line
  const pts = []; const G = window.GOLD;
  for (const [yr, p] of G) if (yr >= Math.max(from, v.x0 - .2) && yr <= to) pts.push(M(yr, p));
  if (to > from) pts.push(M(to, goldAt(to)));
  X.save(); X.beginPath(); X.rect(B.x, B.y - 120, B.w + 2, B.h + 124); X.clip();
  if (opt.ghost) { const gp = []; for (const [yr, p] of G) if (yr >= v.x0 - .2 && yr <= v.x1 + .2) gp.push(M(yr, p)); X.globalAlpha = .18; ink(gp, 3, st.line, 1, f, 4); X.globalAlpha = 1; }
  if (pts.length > 1) {
    if (st.mis) { X.globalAlpha = .7; X.save(); X.translate(3, 2); ink(pts, 7, st.mis, 1, f, 8); X.restore(); X.globalAlpha = 1; }
    X.save(); X.shadowColor = st.glow; X.shadowBlur = look === 'terminal' ? 22 : 10; ink(pts, 6.5, st.line, 1, f, 7); X.restore();
    if (opt.head !== false) { const e = pts[pts.length - 1]; X.fillStyle = look === 'terminal' ? '#FFE2A0' : C.goldHi; X.beginPath(); X.arc(e[0], e[1], 7, 0, 7); X.fill(); X.strokeStyle = st.line; X.lineWidth = 2; X.stroke(); }
  }
  X.restore();
  return M;
}
function label(M, yr, p, text, lt, t0, look, opts = {}) { // annotation with leader line
  const a = prog(lt, t0, .5); if (a <= 0) return;
  const st = chartStyle(look), [x, y] = M(yr, p), dx = opts.dx ?? 0, dy = opts.dy ?? -110;
  inkSeg(x, y - 10 * Math.sign(-dy || 1), x + dx, y + dy + 20, 2, opts.color || st.lab, eOut(a), f_, 3);
  X.save(); X.globalAlpha = a; const fnt = opts.font || F.hand(40);
  txt(text, x + dx, y + dy, fnt, opts.color || st.lab, opts.align || 'center'); if (opts.sub) txt(opts.sub, x + dx, y + dy + 34, F.mono(20), opts.color || st.lab, opts.align || 'center', .8);
  X.restore();
}
function bracket(M, yr, p1, p2, text, lt, t0, look, opts = {}) {
  const a = prog(lt, t0, .7); if (a <= 0) return; const [x, y1] = M(yr, p1), [, y2] = M(yr, p2); const xo = x + (opts.dx ?? 40);
  const col = opts.color || C.red;
  ink([[xo - 16, y1], [xo, y1], [xo, lerp(y1, y2, eOut(a))]], 3.5, col, 1, f_, 9);
  if (a > .9) inkSeg(xo, y2, xo - 16, y2, 3.5, col, 1, f_, 10);
  X.save(); X.globalAlpha = prog(lt, t0 + .4, .4); txt(text, xo + 18, (y1 + y2) / 2 + 18, F.mono(opts.size || 52, 1), col); X.restore();
}
function dot(M, yr, p, col, r = 9) { const [x, y] = M(yr, p); X.fillStyle = col; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
let f_ = 0;

const CHARTS = {
  open(lt, c, look, f) {
    const v = view(lt, [[0, { x0: 2024.9, x1: 2026.25, y0: 2000, y1: 6200 }], [c.today, { x0: 2024.9, x1: 2026.25, y0: 2000, y1: 6200 }], [c.today + 1.6, { x0: 2024.9, x1: 2027.05, y0: 2000, y1: 6200 }]]);
    let to = lerp(2024.95, D(2026, 1, 29), eIO(prog(lt, .2, c.peak - .2 + .6)));
    if (lt > c.drop) to = lerp(D(2026, 1, 29), D(2026, 1, 30), eOut(prog(lt, c.drop, .8)));
    if (lt > c.today) to = lerp(D(2026, 1, 30), D(2026, 12, 12), eIO(prog(lt, c.today, c.now - c.today + .6)));
    const M = chart(look, f, v, 2024.95, to);
    const shown = goldAt(to);
    txt(lt > c.today ? 'DEC 2026' : lt > c.drop ? '30 JAN 2026' : 'GOLD · USD / OZ', BOX.x, 130, F.mono(26), C.ink, 'left', .7);
    counter(Math.round(shown), BOX.x + BOX.w, 140, 92, lt > c.drop ? C.red : C.goldDk, 'right');
    label(M, D(2026, 1, 29), 5595, 'all-time high', lt, c.ath, look, { dx: -260, dy: -10, align: 'right' });
    if (lt > c.name && lt < c.drop) { X.save(); X.globalAlpha = .12 * prog(lt, c.name, .3); X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore(); }
    bracket(M, D(2026, 1, 30), 5595, 5090, '−9%', lt, c.tenth, look, { dx: 30 });
  },
  seventies(lt, c, look, f) {
    const v = { x0: 1970, x1: 1981, y0: 0, y1: 900 };
    const to = lerp(1971.6, 1979.85, prog(lt, 0, c.fifteen + 2));
    const M = chart(look, f, v, 1970, to);
    txt('GOLD · USD / OZ', BOX.x, 130, F.mono(26), C.risoBr, 'left', .75);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.risoBr, 'right');
    label(M, D(1975, 1), goldAt(D(1975, 1)), '31 Dec 1974: Americans may own gold again', lt, c.own, look, { dy: -170, font: F.hand(38), color: C.risoBr });
    // CPI 12-month inflation, secondary axis 0–16% (BLS CPI-U, annual/peak points)
    const cpi = [[1970.5, 5.7], [1971.5, 4.4], [1972.5, 3.2], [1973.5, 6.2], [1974.5, 11.0], [1975.5, 9.1], [1976.5, 5.8], [1977.5, 6.5], [1978.5, 7.6], [1979.5, 11.3], [1980.2, 14.8]];
    const a = prog(lt, c.infl, 4.5);
    if (a > 0) {
      const pts = cpi.map(([yr, r]) => [BOX.x + (yr - v.x0) / (v.x1 - v.x0) * BOX.w, BOX.y + BOX.h - r / 16 * BOX.h]);
      ink(pts, 5, C.risoOr, a, f, 12);
      for (let r = 0; r <= 15; r += 5) txt(r + '%', BOX.x + BOX.w + 14, BOX.y + BOX.h - r / 16 * BOX.h + 6, F.mono(19), C.risoOr, 'left', a);
      txt('INFLATION (CPI, %/yr)', BOX.x + BOX.w, BOX.y + 30, F.mono(22, 1), C.risoOr, 'right', prog(lt, c.infl, .5));
      if (lt > c.fifteen) { const e = pts[pts.length - 1]; txt('14.8%', e[0] - 20, e[1] - 18, F.mono(44, 1), C.risoOr, 'right', prog(lt, c.fifteen, .4)); }
    }
    label(M, 1973.9, 120, 'oil shock', lt, c.oil, look, { dy: 190, dx: 0, font: F.hand(34), color: C.risoOr });
    label(M, 1979.3, 300, 'oil shock', lt, c.oil + 1.2, look, { dy: 260, dx: -60, font: F.hand(34), color: C.risoOr });
  },
  peak80(lt, c, look, f) {
    const v = view(lt, [[0, { x0: 1970, x1: 1981, y0: 0, y1: 900 }], [c.peak + .5, { x0: 1972, x1: 1981, y0: 0, y1: 950 }]]);
    const to = lerp(1979.6, D(1980, 1, 21), eIO(prog(lt, 0, c.peak + .4)));
    const M = chart(look, f, v, 1970, to);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 96, C.risoBr, 'right');
    txt('21 JAN 1980', BOX.x, 130, F.mono(26), C.risoBr, 'left', prog(lt, c.peak, .4));
    if (lt > c.x24) {
      const a = prog(lt, c.x24, .5); const [x35, y35] = M(1972, 35);
      X.save(); X.globalAlpha = a; X.setLineDash([10, 8]); X.strokeStyle = C.risoOr; X.lineWidth = 2.5; X.beginPath(); X.moveTo(BOX.x, y35); X.lineTo(BOX.x + BOX.w, y35); X.stroke(); X.restore();
      txt('$35', BOX.x + 20, y35 - 14, F.mono(30, 1), C.risoOr, 'left', a);
      txt('×24', BOX.x + BOX.w * .62, BOX.y + 140, F.serif(150, 900), C.risoOr, 'center', a);
    }
  },
  crash80(lt, c, look, f) {
    const v = { x0: 1976, x1: 1984, y0: 0, y1: 950 };
    const to = lerp(D(1980, 1, 21), D(1982, 6, 21), eIO(prog(lt, c.broke, c.three - c.broke + .5)));
    const M = chart(look, f, v, 1976, Math.max(to, D(1980, 1, 21)));
    const [px, py] = M(D(1980, 1, 21), 850); stamp('FED', px + 10, py + 60, lt - c.broke + .3, { size: 54, seed: 1 });
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.risoBr, 'right');
    bracket(M, D(1982, 6, 21), 850, 297, '−65%', lt, c.third, look, { dx: 40, color: C.red });
    label(M, D(1982, 6, 21), 297, '≈ $300', lt, c.three, look, { dy: 120, font: F.mono(34, 1), color: C.risoBr });
  },
  flat(lt, c, look, f) {
    const d = 4.5;
    const v = view(lt, [[0, { x0: 1978, x1: 1992, y0: 0, y1: 1000 }], [d, { x0: 1995, x1: 2009, y0: 0, y1: 1000 }]]);
    const to = lerp(1980.1, D(2008, 1, 3), eIO(prog(lt, 0, d - .3)));
    const M = chart(look, f, v, 1978, to);
    const [, y850] = M(1990, 850); X.save(); X.setLineDash([12, 10]); X.strokeStyle = C.risoOr; X.lineWidth = 2.5; X.beginPath(); X.moveTo(BOX.x, y850); X.lineTo(BOX.x + BOX.w, y850); X.stroke(); X.restore();
    txt('$850', BOX.x + 10, y850 - 14, F.mono(30, 1), C.risoOr);
    txt(String(Math.floor(to)), W / 2, 160, F.serif(120, 900), C.risoBr, 'center');
    txt((Math.floor(to) - 1980) + ' YEARS', W / 2, 205, F.mono(28, 1), C.risoOr, 'center');
  },
  brown(lt, c, look, f) {
    const v = { x0: 1980, x1: 2002, y0: 0, y1: 950 };
    const to = lerp(1982.5, 2001.5, eIO(prog(lt, 0, c.bottom)));
    const M = chart(look, f, v, 1980, to, { ghost: false });
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.newsInk, 'right');
    txt('GOLD · USD / OZ', BOX.x, 130, F.mono(26), C.newsInk, 'left', .75);
    label(M, D(1999, 7), 256, '1999: UK Treasury sells 395 of its 715 tonnes', lt, c.brown, look, { dy: -260, dx: -120, font: F.hand(38), color: C.newsInk });
    label(M, D(1999, 9), 265, 'average ≈ $275 / oz', lt, c.avg, look, { dy: -200, dx: -120, font: F.mono(28, 1), color: C.newsInk });
    if (lt > c.bottom) { const [x, y] = M(D(1999, 8, 25), 252); inkEllipse(x, y, 70, 44, 4, C.red, prog(lt, c.bottom, .8), f, 21); txt("BROWN'S BOTTOM", x, y + 100, F.hand(48), C.red, 'center', prog(lt, c.bottom + .5, .4)); }
  },
  qe(lt, c, look, f) {
    const v = view(lt, [[0, { x0: 1999, x1: 2009, y0: 0, y1: 1200 }], [c.peak, { x0: 1999, x1: 2012.5, y0: 0, y1: 2100 }]]);
    const to = lerp(2001, D(2011, 9, 6), eIO(prog(lt, 0, c.peak + .3)));
    const M = chart(look, f, v, 1999, to);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.newsInk, 'right');
    label(M, D(2008, 12), goldAt(D(2008, 12)), 'Fed rate → near zero', lt, c.zero, look, { dy: -260, dx: -140, font: F.hand(40), color: C.newsInk });
    label(M, D(2010, 6), goldAt(D(2010, 6)), 'trillions in bond buying (QE)', lt, c.qe, look, { dy: -220, dx: -260, font: F.hand(40), color: C.newsInk });
    if (lt > c.peak) { dot(M, D(2011, 9, 6), 1921, C.red, 9); txt('SEP 2011', BOX.x, 130, F.mono(26), C.newsInk, 'left', prog(lt, c.peak, .4)); }
  },
  taper(lt, c, look, f) {
    const v = { x0: 2010.5, x1: 2016.3, y0: 900, y1: 2050 };
    const to = lerp(2012.8, 2016.1, eIO(prog(lt, 0, c.low + .5)));
    const M = chart(look, f, v, 2010, to);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.newsInk, 'right');
    if (lt > c.cyprus) label(M, D(2013, 4, 11), 1560, 'Cyprus gold-sale rumour', lt, c.cyprus, look, { dy: -200, dx: 120, font: F.hand(38), color: C.newsInk });
    bracket(M, D(2013, 4, 16), 1560, 1348, '−13% in 2 days', lt, c.drop, look, { dx: 30, size: 38 });
    const [px, py] = M(D(2013, 4, 11), 1560); stamp('FED', px - 40, py - 120, lt - c.drop - .5, { size: 48, seed: 2 });
    label(M, D(2015, 12, 17), 1050, '≈ $1,050 · Dec 2015', lt, c.low, look, { dy: 110, dx: -60, font: F.mono(30, 1), color: C.newsInk });
    bracket(M, D(2015, 12, 17), 1921, 1050, '−45%', lt, c.half, look, { dx: 60, size: 50 });
  },
  two(lt, c, look, f) {
    const v = { x0: 1970, x1: 2016, y0: 0, y1: 2100 };
    const M = chart(look, f, v, 1970, 2016, { head: false });
    const [ax, ay] = M(D(1980, 1, 21), 850), [bx, by] = M(D(2011, 9, 6), 1921);
    stamp('FED', ax + 20, ay - 70, lt - c.trigger, { size: 50, seed: 3 });
    stamp('FED', bx - 10, by - 70, lt - c.trigger - .45, { size: 50, seed: 4 });
    txt('two records · two crashes', W / 2, 150, F.hand(58), C.newsInk, 'center', prog(lt, .3, .5));
  },
  run(lt, c, look, f) {
    const v = view(lt, [[0, { x0: 2024.6, x1: 2026.3, y0: 2000, y1: 6200 }], [c.peak + 1, { x0: 2025.2, x1: 2026.25, y0: 2800, y1: 6200 }]]);
    let to = lerp(2024.7, D(2025, 10, 8), eIO(prog(lt, 0, c.k4 + .4)));
    if (lt > c.k4 + .4) to = lerp(D(2025, 10, 8), D(2026, 1, 26), eIO(prog(lt, c.k4 + .4, c.k5 - c.k4)));
    if (lt > c.k5 + .4) to = lerp(D(2026, 1, 26), D(2026, 1, 29), eIO(prog(lt, c.k5 + .4, c.peak - c.k5 + .3)));
    const M = chart(look, f, v, 2024.6, to);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 96, C.goldHi, 'right');
    label(M, D(2025, 10, 8), 4000, '$4,000 · Oct 2025', lt, c.k4, look, { dy: -170, dx: -150, font: F.mono(28, 1) });
    label(M, D(2026, 1, 26), 5000, '$5,000 · 26 Jan', lt, c.k5, look, { dy: 120, dx: -230, font: F.mono(28, 1) });
  },
  leak(lt, c, look, f) {
    const v = { x0: 2025.95, x1: 2026.7, y0: 3500, y1: 6000 };
    const to = lerp(D(2026, 1, 30), 2026.55, eIO(prog(lt, .3, c.four + .2)));
    const M = chart(look, f, v, D(2026, 1, 15), to);
    counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 84, C.goldDk, 'right');
    // ink drips falling from the line head
    const [hx, hy] = M(to, goldAt(to)), r = rng(5);
    for (let i = 0; i < 5; i++) { const ph = ((lt * .6 + i / 5) % 1); X.fillStyle = C.gold; X.globalAlpha = 1 - ph; X.beginPath(); X.ellipse(hx + (r() - .5) * 10, hy + 14 + ph * 120, 4, 7, 0, 0, 7); X.fill(); X.globalAlpha = 1; }
    label(M, 2026.54, 4073, '≈ $4,000 · summer 2026', lt, c.four, look, { dy: 130, dx: -180, font: F.mono(30, 1) });
  },
};
function sc_chart(lt, c, sc, f) { CHARTS[sc.p.scene](lt, c, sc.look, f); }

// ---------- coin
function coin(cx, cy, R, f, inkCol = C.goldDk, faceA = C.goldHi, faceB = C.gold) {
  const g = X.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R);
  g.addColorStop(0, faceA); g.addColorStop(1, faceB);
  X.fillStyle = g; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.fill();
  X.strokeStyle = inkCol; X.lineWidth = 3; X.beginPath(); X.arc(cx, cy, R - 6, 0, 7); X.stroke();
  for (let i = 0; i < 180; i++) { const a = i / 180 * 7; X.beginPath(); X.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)); X.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); X.lineWidth = 1.4; X.stroke(); }
  X.lineWidth = 1.5; X.beginPath(); X.arc(cx, cy, R * .72, 0, 7); X.stroke();
  for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * .14; txt('★', cx + Math.cos(a) * R * .86, cy + Math.sin(a) * R * .86 + 8, `${R * .08}px serif`, inkCol, 'center'); }
  X.save(); X.beginPath(); X.arc(cx, cy, R * .7, 0, 7); X.clip(); hatch(cx - R, cy, R * 2, R, inkCol, 6, -.6, .22); X.restore();
  txt('ONE OUNCE', cx, cy - R * .18, F.old(R * .16), inkCol, 'center');
  txt('FINE GOLD', cx, cy + R * .06, F.old(R * .16), inkCol, 'center');
  txt('1934', cx, cy + R * .44, F.old(R * .14), inkCol, 'center');
}
function sc_coin35(lt, c, sc, f) {
  const k = 1 + lt * .004; X.save(); X.translate(640, 560); X.scale(k, k);
  coin(0, 0, 330, f); X.restore();
  typeOn('30 JANUARY 1934', 1120, 400, F.type(64), C.ink, prog(lt, .4, 1.2));
  typeOn('Gold Reserve Act, signed by Franklin D. Roosevelt', 1120, 460, F.mono(22), C.ink, prog(lt, c.signed, 1.6));
  if (lt > c.stamp - .2) { typeOn('price per troy ounce, fixed by decree:', 1120, 600, F.mono(26), C.ink, prog(lt, c.stamp - 1.2, .8)); }
  stamp('$35', 1420, 720, lt - c.stamp, { size: 120, seed: 5 });
}
function sc_dates(lt, c, sc, f) {
  typeOn('30 JAN 1934', W / 2, 470, F.type(110), '#EDE4CF', prog(lt, .2, .8), 'center');
  typeOn('30 JAN 2026', W / 2, 650, F.type(110), C.goldHi, prog(lt, c.d2 + .2, .8), 'center');
  if (lt > c.worst) inkSeg(W / 2 - 360, 690, W / 2 + 360, 690, 7, C.red, eOut(prog(lt, c.worst, .5)), f, 13);
}
function goldBar(x, y, w, h, f, alpha = 1) {
  X.save(); X.globalAlpha = alpha; const g = X.createLinearGradient(x, y, x, y + h); g.addColorStop(0, C.goldHi); g.addColorStop(1, C.gold);
  X.fillStyle = g; X.beginPath(); X.moveTo(x + h * .35, y); X.lineTo(x + w - h * .35, y); X.lineTo(x + w, y + h); X.lineTo(x, y + h); X.closePath(); X.fill();
  X.strokeStyle = C.goldDk; X.lineWidth = 3; X.stroke(); hatch(x, y + h * .55, w, h * .45, C.goldDk, 7, -.7, .35);
  X.restore();
}
function sc_third(lt, c, sc, f) {
  const bx = 560, by = 420, bw = 800, bh = 260, s = eOut(prog(lt, .5, .5));
  for (let i = 0; i < 3; i++) {
    X.save(); X.beginPath(); X.rect(bx + i * bw / 3, 0, bw / 3, H); X.clip();
    let dx = (i - 1) * 24 * s, dy = 0, rot = 0;
    if (i === 2) { const q = prog(lt, 1.0, 1.4); dx += q * 120; dy = eIn(q) * 900; rot = q * .5; }
    X.translate(bx + bw * .83 + dx, by + bh / 2 + dy); X.rotate(rot); X.translate(-(bx + bw * .83), -(by + bh / 2));
    goldBar(bx, by, bw, bh, f); X.restore();
  }
  txt('−33%', W / 2, 860, F.mono(130, 1), C.red, 'center', prog(lt, 1.1, .4));
  txt('$5,595 → $3,730', W / 2, 930, F.mono(34), C.ink, 'center', prog(lt, 1.4, .4) * .8);
}
function sc_thesis(lt, c, sc, f) {
  const a1 = prog(lt, .2, .5);
  txt('A BUBBLE?', W / 2, 330, F.serif(150, 900), C.ink, 'center', a1);
  if (lt > c.nope) inkSeg(W / 2 - 440, 290, W / 2 + 440, 300, 16, C.red, eOut(prog(lt, c.nope, .4)), f, 14);
  if (lt > c.metal) { txt('a bet on a shiny metal?', W / 2, 470, F.serif(64, 400), C.ink, 'center', prog(lt, c.metal, .4)); if (lt > c.fed - .4) inkSeg(W / 2 - 330, 452, W / 2 + 330, 456, 9, C.red, eOut(prog(lt, c.fed - .4, .3)), f, 15); }
  if (lt > c.fed) { txt('A BET AGAINST', W / 2, 680, F.serif(92, 900), C.ink, 'center', prog(lt, c.fed, .3)); stamp('THE FED', W / 2, 830, lt - c.fed - .5, { size: 110, rot: -.05, seed: 6 }); }
}
function frame(x, y, w, h, col, f, p) { inkRect(x, y, w, h, 5, col, p, f, x | 0); inkRect(x + 14, y + 14, w - 28, h - 28, 2, col, p, f, (x | 0) + 1); }
function sc_frames(lt, c, sc, f) {
  const yrs = ['1980', '2013', '2026'];
  for (let i = 0; i < 3; i++) {
    const x = 300 + i * 480, y = 240, t0 = .2 + i * .35;
    frame(x, y, 360, 460, C.ink, f, eOut(prog(lt, t0, .6)));
    txt('?', x + 180, y + 300, F.serif(220, 300), C.ink, 'center', prog(lt, t0 + .4, .4) * .35);
    txt(yrs[i], x + 180, y + 540, F.mono(44, 1), C.ink, 'center', prog(lt, c.crowded + i * .25, .4));
    stamp('FED', x + 180, y + 240, lt - c.ended - i * .3, { size: 64, seed: 10 + i });
  }
}
function sc_title(lt, c, sc, f) {
  const r = eIO(prog(lt, .25, 1.1)) * 1200;
  X.save(); X.beginPath(); X.arc(W / 2, H / 2, r, 0, 7); X.clip(); X.drawImage(TEX.paper, 0, 0);
  txt('GOLD', W / 2 - 40, 500, F.serif(210, 900), C.goldDk, 'right');
  txt('vs.', W / 2 + 10, 500, F.serif(90, 400), C.ink, 'center');
  txt('THE FED', W / 2 + 70, 500, F.serif(210, 900), C.fed, 'left');
  const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([360 + u * 1200, 690 - 120 * Math.pow(u, 3) + 40 * Math.sin(u * 18) * u + (u > .92 ? (u - .92) * 1400 : 0)]); }
  ink(pts, 6, C.gold, prog(lt, .8, 2.6), f, 16);
  txt('A 92-YEAR STORY IN THREE CRASHES', W / 2, 860, F.mono(28), C.ink, 'center', prog(lt, 1.8, .6) * .75);
  X.restore();
}

// ---------- chapter I (intaglio)
function sc_datecard(lt, c, sc, f) {
  X.save(); X.translate(W / 2, H / 2 - 20); X.rotate(lt * .01); X.globalAlpha = .5; X.drawImage(TEX.guil, -310, -310); X.restore();
  txt(sc.p.big, W / 2, 560, F.serif(170, 800), C.intagInk, 'center', prog(lt, .1, .6));
  typeOn(sc.p.small, W / 2, 660, F.mono(34), C.intagInk, prog(lt, c.sub, 1.2), 'center');
}
function sc_eo6102(lt, c, sc, f) {
  const pan = eIO(prog(lt, 1.5, 9)) * -380;
  X.save(); X.translate(0, pan);
  card(460, 80, 1000, 1360, '#F3EEDD', 61, true, -.01);
  const L = [
    ['POSTMASTER: PLEASE POST IN A CONSPICUOUS PLACE', F.mono(20, 1), 130],
    ['UNDER EXECUTIVE ORDER OF THE PRESIDENT', F.old(44), 210],
    ['Issued April 5, 1933', F.old(30), 260],
    ['all persons are required to deliver', F.old(36), 330],
    ['ON OR BEFORE MAY 1, 1933', F.serif(58, 900), 410],
    ['all GOLD COIN, GOLD BULLION, AND', F.serif(46, 800), 490],
    ['GOLD CERTIFICATES now owned by them to', F.serif(46, 800), 548],
    ['a Federal Reserve Bank, branch or agency, or to', F.old(32), 610],
    ['any member bank of the Federal Reserve System.', F.old(32), 650],
    ['Executive Order', F.old(40), 740],
    ['FORBIDDING THE HOARDING OF GOLD COIN, GOLD', F.mono(24, 1), 800],
    ['BULLION AND GOLD CERTIFICATES', F.mono(24, 1), 834],
    ['Criminal Penalties for Violation of Executive Order', F.old(30), 1150],
    ['$10,000 fine or 10 years imprisonment, or both', F.serif(40, 800), 1210],
    ['WILLIAM H. WOODIN, Secretary of the Treasury.', F.mono(20), 1330],
  ];
  for (const [s, fn, y] of L) txt(s, W / 2, y, fn, '#1D1D1B', 'center');
  for (let i = 0; i < 9; i++) { X.fillStyle = 'rgba(30,30,30,.18)'; X.fillRect(560, 890 + i * 26, 800 - (i % 3) * 60, 6); } // body text (illegible small print)
  inkEllipse(735, 1196, 210, 48, 5, C.red, prog(lt, c.fine, .8), f, 30);
  inkEllipse(1085, 1196, 205, 48, 5, C.red, prog(lt, c.prison, .8), f, 31);
  X.restore();
  txt('Recreation of the 1933 public notice', 60, H - 50, F.mono(18), C.intagInk, 'left', .55);
}
function sc_paid(lt, c, sc, f) {
  coin(620, 540, 300, f, C.intagInk, '#DCD6B8', '#B7AE86');
  if (lt > c.num) counter(20.67, 1080, 560, 150, C.intagInk, 'left', 2);
  typeOn('paid per troy ounce', 1090, 630, F.mono(32), C.intagInk, prog(lt, c.num + .4, .8));
  typeOn('the official price since 1834', 1090, 690, F.mono(32), C.intagInk, prog(lt, c.century, 1));
}
function sc_revalue(lt, c, sc, f) {
  typeOn('GOLD RESERVE ACT · 30 JAN 1934', W / 2, 200, F.mono(40, 1), C.intagInk, prog(lt, c.act, 1.2), 'center');
  const v = lerp(20.67, 35, eIO(prog(lt, c.to35, 1.4)));
  counter(v, W / 2, 420, 190, C.intagInk, 'center', 2);
  const b0 = 20.67 / 35 * 1000, b1 = v / 35 * 1000;
  X.fillStyle = '#B7AE86'; X.fillRect(460, 560, b0, 70); hatch(460, 560, b0, 70, C.intagInk, 6, -.7, .5);
  txt('1933 · $20.67', 470, 610, F.mono(28, 1), C.intagInk);
  goldBar(460, 670, b1, 70, f); txt('1934 · ' + money(v, 2), 470, 720, F.mono(28, 1), C.intagInk);
  txt('+69%', 460 + 1000 + 40, 725, F.mono(80, 1), C.fed, 'left', prog(lt, c.pct, .4));
  if (lt > c.gov) { typeOn('the gain went to the Treasury', W / 2, 900, F.hand(60), C.fed, prog(lt, c.gov, 1), 'center'); }
}
function sc_devalue(lt, c, sc, f) {
  const s = lerp(1, 20.67 / 35, eIO(prog(lt, .3, 1.6)));
  X.save(); X.translate(W / 2, 470); X.scale(s, s);
  card(-560, -240, 1120, 480, '#DCE0CF', 71, true, 0);
  X.drawImage(TEX.guil, -140, -310, 280, 280); X.drawImage(TEX.guil, 300, -150, 300, 300); X.drawImage(TEX.guil, -600, -150, 300, 300);
  inkRect(-530, -210, 1060, 420, 4, C.intagInk, 1, f, 72);
  txt('ONE DOLLAR', 0, 40, F.old(110), C.intagInk, 'center');
  X.restore();
  txt('−41%', W / 2, 820, F.mono(110, 1), C.red, 'center', prog(lt, 1.4, .4));
  txt('of its value in gold, overnight', W / 2, 880, F.mono(30), C.intagInk, 'center', prog(lt, 1.7, .4) * .8);
  stamp('DECIDED', 1500, 300, lt - c.decided, { size: 70, color: C.fed, rot: .08, seed: 7 });
}
function sc_bretton(lt, c, sc, f) {
  const cx = W / 2, cy = 470, cur = ['£', '₣', '¥', 'DM', '₤', 'C$', 'ƒ', 'kr'];
  // dollar node
  const dA = prog(lt, .3, .5);
  X.save(); X.globalAlpha = dA; X.fillStyle = '#F3EEDD'; X.beginPath(); X.arc(cx, cy, 90, 0, 7); X.fill(); X.strokeStyle = C.intagInk; X.lineWidth = 4; X.stroke(); X.restore();
  txt('$', cx, cy + 40, F.serif(120, 900), C.intagInk, 'center', dA);
  cur.forEach((s, i) => {
    const a = i / cur.length * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 380, y = cy + Math.sin(a) * 300, t0 = 1 + i * .25;
    inkSeg(cx + Math.cos(a) * 95, cy + Math.sin(a) * 95, x - Math.cos(a) * 55, y - Math.sin(a) * 55, 2.5, C.intagInk, prog(lt, t0, .5), f, 40 + i);
    const q = prog(lt, t0 + .3, .4); X.save(); X.globalAlpha = q; X.fillStyle = '#F3EEDD'; X.beginPath(); X.arc(x, y, 52, 0, 7); X.fill(); X.strokeStyle = C.intagInk; X.lineWidth = 2.5; X.stroke(); X.restore();
    txt(s, x, y + 18, F.serif(50, 800), C.intagInk, 'center', q);
  });
  typeOn('BRETTON WOODS · 1944', W / 2, 130, F.mono(42, 1), C.intagInk, prog(lt, c.bw, 1), 'center');
  if (lt > c.tie) {
    inkSeg(cx, cy + 92, cx, 880, 7, C.goldDk, eOut(prog(lt, c.tie, .6)), f, 50);
    goldBar(cx - 150, 880, 300, 110, f, prog(lt, c.tie + .4, .4));
    txt('$35 / oz', cx + 180, 960, F.mono(40, 1), C.goldDk, 'left', prog(lt, c.tie + .6, .4));
  }
  if (lt > c.walk) for (let i = 0; i < 4; i++) { const q = ((lt - c.walk) * .5 + i * .25) % 1, a = [0.3, 2.4, 3.6, 5.5][i]; const x = lerp(cx, cx + Math.cos(a) * 380, q), y = lerp(900, cy + Math.sin(a) * 300, q); X.fillStyle = C.gold; X.globalAlpha = Math.sin(q * Math.PI); X.beginPath(); X.arc(x, y, 14, 0, 7); X.fill(); X.globalAlpha = 1; }
}
function sc_stockpile(lt, c, sc, f) {
  txt('U.S. GOLD RESERVES', 160, 150, F.mono(36, 1), C.intagInk);
  typeOn('the 1960s: a war in Vietnam and new social programs, paid for at once', 160, 210, F.mono(26), C.intagInk, prog(lt, c.war, 2));
  const N = 41, leftN = Math.round(lerp(41, 18, eIO(prog(lt, c.cash, c.half - c.cash + 1)))); // 1 block = 500 t
  for (let i = 0; i < N; i++) {
    const col = i % 8, row = Math.floor(i / 8), x = 160 + col * 120, y = 860 - row * 70;
    if (i < leftN) goldBar(x, y, 110, 58, f);
    else { const q = clamp((lerp(41, 18, eIO(prog(lt, c.cash, c.half - c.cash + 1))) - i) * -1, 0, 1); if (q < 1) { X.save(); X.globalAlpha = 1 - q; goldBar(x + q * 700, y - q * 120, 110, 58, f); X.restore(); } }
  }
  txt('→ foreign central banks', 1250, 520, F.hand(52), C.intagInk, 'left', prog(lt, c.cash, .5));
  const yr = Math.round(lerp(1952, 1971, eIO(prog(lt, c.cash, c.half - c.cash + 1))));
  txt(String(yr), 1700, 860, F.serif(130, 900), C.intagInk, 'right', prog(lt, c.start, .4));
  txt((leftN * 500).toLocaleString('en-US') + ' t', 1700, 930, F.mono(48, 1), C.intagInk, 'right', prog(lt, c.start, .4));
  txt('1 bar = 500 tonnes', 160, H - 40, F.mono(20), C.intagInk, 'left', .6);
}
function sc_tv(lt, c, sc, f) {
  const x = 520, y = 230, w = 880, h = 640;
  X.fillStyle = C.risoBr; X.beginPath(); X.roundRect(x, y, w, h, 40); X.fill();
  X.fillStyle = '#2A231C'; X.beginPath(); X.roundRect(x + 60, y + 60, w - 260, h - 120, 30); X.fill();
  // screen: anonymous figure at a desk (silhouette), riso tones
  X.save(); X.beginPath(); X.roundRect(x + 60, y + 60, w - 260, h - 120, 30); X.clip();
  X.fillStyle = '#6B5A45'; X.fillRect(x + 60, y + 60, w - 260, h - 120);
  X.drawImage(TEX.htMust, x, y, w, h, x, y, w, h);
  X.fillStyle = '#2A231C'; X.beginPath(); X.ellipse(x + 370, y + 260, 70, 84, 0, 0, 7); X.fill();
  X.beginPath(); X.moveTo(x + 220, y + 520); X.quadraticCurveTo(x + 230, y + 340, x + 370, y + 340); X.quadraticCurveTo(x + 510, y + 340, x + 520, y + 520); X.fill();
  X.fillStyle = '#3B3025'; X.fillRect(x + 60, y + 450, w - 260, 120);
  for (let i = 0; i < 520; i += 5) { X.fillStyle = 'rgba(0,0,0,.18)'; X.fillRect(x + 60, y + 60 + i, w - 260, 2); }
  if (lt > c.stop) { X.fillStyle = 'rgba(20,16,12,.75)'; X.fillRect(x + 60, y + 470, w - 260, 80); txt('$  →  GOLD   ✕', x + 370, y + 525, F.mono(40, 1), C.risoMust, 'center', prog(lt, c.stop, .4)); }
  X.restore();
  for (let k = 0; k < 2; k++) { X.fillStyle = '#2A231C'; X.beginPath(); X.arc(x + w - 100, y + 180 + k * 140, 36, 0, 7); X.fill(); }
  typeOn('SUNDAY · 15 AUGUST 1971 · 9 P.M.', W / 2, 150, F.mono(36, 1), C.risoBr, prog(lt, .3, 1.2), 'center');
  if (lt > c.temp) txt('"temporarily"', 1460, 720, F.hand(80), C.red, 'left', prog(lt, c.temp, .4));
}
function sc_release(lt, c, sc, f) {
  const v = { x0: 1930, x1: 1976, y0: 0, y1: 200 };
  const to = lt < c.grade ? lerp(1934, 1971.6, eIO(prog(lt, .2, 2.4))) : lerp(1971.6, 1975.0, eIO(prog(lt, c.grade, 3)));
  const M = chart('paper', f, v, 1934, to);
  const [x1, y1] = M(1952, 35); stamp('FIXED · $35', x1, y1 - 90, lt - c.set + .2, { size: 50, color: C.intagInk, seed: 8, rot: -.04 });
  if (lt > c.grade) txt('set by the market', 1580, 300, F.hand(56), C.goldDk, 'right', prog(lt, c.grade + .6, .5));
}

// ---------- chapter II (riso)
function sc_blink(lt, c, sc, f) {
  const cx = W / 2, cy = 470, open = (t) => { const b = [c.blink, c.blink + 1.2].some(tt => t > tt && t < tt + .28); return b ? .05 : 1; };
  const o = open(lt);
  X.save(); X.translate(cx, cy);
  const pts = (s) => { const a = []; for (let i = 0; i <= 60; i++) { const u = i / 60 * Math.PI; a.push([-360 * Math.cos(u), -s * 190 * Math.sin(u)]); } return a; };
  ink(pts(o), 10, C.risoBr, 1, f, 60); ink(pts(-o), 10, C.risoBr, 1, f, 61);
  if (o > .5) { X.fillStyle = C.risoOr; X.beginPath(); X.arc(0, 0, 110, 0, 7); X.fill(); X.fillStyle = C.risoBr; X.beginPath(); X.arc(0, 0, 50, 0, 7); X.fill(); }
  X.restore();
  txt('raise rates → economy wobbles → back off', W / 2, 820, F.mono(34, 1), C.risoBr, 'center', prog(lt, .6, .6));
  if (lt > c.print) { txt('the one thing it can\'t print:', 1180, 960, F.hand(54), C.risoBr, 'right', prog(lt, c.print, .4)); goldBar(1220, 900, 300, 90, f, prog(lt, c.print + .3, .4)); }
}
function sc_headlines(lt, c, sc, f) {
  const items = sc.p.items, dates = ['NOVEMBER 1979', 'DECEMBER 1979'];
  [c.h1, c.h2].forEach((t0, i) => {
    const q = eBack(prog(lt, t0 - .2, .5)); if (q <= 0) return;
    const x = 200 + i * 760, y = 220 + i * 240 + (1 - q) * 600;
    card(x, y, 760, 380, '#EDE5D2', 80 + i, true, i ? .03 : -.03);
    X.save(); X.translate(x + 380, y + 190); X.rotate(i ? .03 : -.03);
    txt(dates[i], 0, -130, F.mono(24, 1), C.risoBr, 'center');
    X.fillStyle = C.risoBr; X.fillRect(-330, -112, 660, 3);
    const words = items[i].split(' '), mid = Math.ceil(words.length / 2);
    txt(words.slice(0, mid).join(' '), 0, -30, F.serif(66, 900), '#1E1A16', 'center');
    txt(words.slice(mid).join(' '), 0, 50, F.serif(66, 900), '#1E1A16', 'center');
    for (let k = 0; k < 4; k++) { X.fillStyle = 'rgba(30,26,22,.18)'; X.fillRect(-330, 100 + k * 18, 640 - k * 50, 6); }
    X.restore(); tape(x + 380, y + 6, .05);
  });
}
function engravedHead(cx, cy, s, col, f) { // anonymous engraved bust: hatching, lapels, tie (stand-in until the archival photo)
  X.save();
  const path = () => { X.beginPath(); X.ellipse(cx, cy - s * .62, s * .36, s * .47, 0, 0, 7);
    X.moveTo(cx - s * .16, cy - s * .2); X.lineTo(cx - s * .14, cy + s * .02); X.lineTo(cx + s * .14, cy + s * .02); X.lineTo(cx + s * .16, cy - s * .2);
    X.moveTo(cx - s * 1.15, cy + s * 1.3); X.bezierCurveTo(cx - s * 1.1, cy + s * .25, cx - s * .6, cy + s * .02, cx, cy); X.bezierCurveTo(cx + s * .6, cy + s * .02, cx + s * 1.1, cy + s * .25, cx + s * 1.15, cy + s * 1.3); X.closePath(); };
  path(); X.clip();
  X.strokeStyle = col; X.lineWidth = 2.2; X.globalAlpha = .85;
  for (let i = -s * 3; i < s * 3; i += 7) { X.beginPath(); X.moveTo(cx + i, cy - s * 1.3); X.lineTo(cx + i + s * 1.2, cy + s * 1.4); X.stroke(); }
  X.globalAlpha = .55; for (let i = -s * 3; i < s * 3; i += 9) { X.beginPath(); X.moveTo(cx + i - s * .2, cy + s * .1); X.lineTo(cx + i - s * 1.2, cy + s * 1.4); X.stroke(); }
  X.restore(); X.save(); X.globalAlpha = .95;
  X.fillStyle = '#EFE6D2'; X.beginPath(); X.moveTo(cx - s * .22, cy + s * .02); X.lineTo(cx, cy + s * .75); X.lineTo(cx + s * .22, cy + s * .02); X.closePath(); X.fill(); // shirt
  X.fillStyle = col; X.beginPath(); X.moveTo(cx - s * .06, cy + s * .08); X.lineTo(cx + s * .06, cy + s * .08); X.lineTo(cx + s * .09, cy + s * .62); X.lineTo(cx, cy + s * .74); X.lineTo(cx - s * .09, cy + s * .62); X.closePath(); X.fill(); // tie
  X.strokeStyle = col; X.lineWidth = 3; X.beginPath(); X.ellipse(cx, cy - s * .62, s * .36, s * .47, 0, 0, 7); X.stroke();
  X.restore();
}
function sc_volcker(lt, c, sc, f) {
  card(300, 180, 560, 700, '#E9DFC9', 90, true, -.02);
  X.save(); X.beginPath(); X.rect(330, 210, 500, 640); X.clip(); X.fillStyle = '#CDBB97'; X.fillRect(330, 210, 500, 640); X.drawImage(TEX.htOr, 0, 0);
  engravedHead(580, 560, 230, C.risoBr, f); X.restore();
  typeOn('PAUL VOLCKER', 980, 400, F.serif(84, 900), C.risoBr, prog(lt, c.name, .8));
  typeOn('Fed chair from August 1979', 985, 460, F.mono(30), C.risoBr, prog(lt, c.name + .5, .8));
  if (lt > c.sat) {
    const q = eBack(prog(lt, c.sat, .5)); X.save(); X.translate(1250, 700); X.rotate(.04); X.scale(q, q);
    card(-150, -130, 300, 260, '#F5EFE2', 91, true); X.fillStyle = C.risoOr; X.fillRect(-150, -130, 300, 60);
    txt('SAT', 0, -86, F.mono(36, 1), '#fff', 'center'); txt('6', 0, 40, F.serif(120, 900), C.risoBr, 'center'); txt('OCT 1979', 0, 100, F.mono(26, 1), C.risoBr, 'center'); X.restore();
  }
  if (lt > c.rates) txt('rates: as high as it takes', 980, 960, F.hand(54), C.red, 'left', prog(lt, c.rates, .5));
}
function sc_rates(lt, c, sc, f) {
  const v = { x0: 1977, x1: 1983, y0: 0, y1: 21 };
  const B = BOX, M = (yr, r) => [B.x + (yr - v.x0) / (v.x1 - v.x0) * B.w, B.y + B.h - r / v.y1 * B.h];
  for (let r = 0; r <= 20; r += 5) { const [, y] = M(1977, r); X.fillStyle = 'rgba(90,58,34,.15)'; X.fillRect(B.x, y, B.w, 1); txt(r + '%', B.x - 14, y + 6, F.mono(19), C.risoBr, 'right', .75); }
  for (let yr = 1977; yr <= 1983; yr++) { const [x] = M(yr, 0); txt(String(yr), x, B.y + B.h + 36, F.mono(20), C.risoBr, 'center', .75); }
  // effective fed funds (monthly avg, approx key points) and 30-yr mortgage (Freddie Mac)
  const ff = [[1977, 4.6], [1978, 6.7], [1979, 10.1], [1979.8, 13.8], [1980.25, 17.6], [1980.55, 9.0], [1980.95, 18.9], [1981.0, 19.1], [1981.5, 19.1], [1982, 13.2], [1982.9, 8.9], [1983, 8.7]];
  const mg = [[1977, 8.7], [1978, 9.0], [1979, 10.4], [1980.3, 15.3], [1980.5, 12.3], [1981, 14.9], [1981.8, 18.6], [1982.5, 16.7], [1983, 13.3]];
  const a = prog(lt, 0, c.twenty + .6), b = prog(lt, c.mort - 1, 1.6);
  ink(ff.map(p => M(...p)), 6, C.risoOr, a, f, 70);
  ink(mg.map(p => M(...p)), 4, C.risoBr, b, f, 71);
  txt('FED FUNDS RATE', B.x + 20, B.y + 40, F.mono(24, 1), C.risoOr, 'left', prog(lt, .3, .4));
  txt('30-YR MORTGAGE', B.x + 20, B.y + 74, F.mono(24, 1), C.risoBr, 'left', prog(lt, c.mort - 1, .4));
  if (lt > c.twenty) { const [x, y] = M(1981, 19.1); txt('≈ 20%', x, y - 30, F.mono(52, 1), C.risoOr, 'center', prog(lt, c.twenty, .4)); }
  if (lt > c.mort) { const [x, y] = M(1981.8, 18.6); txt('18.6%', x + 40, y - 20, F.mono(40, 1), C.risoBr, 'left', prog(lt, c.mort, .4)); }
}
function sc_lumber(lt, c, sc, f) {
  const q = eBack(prog(lt, .1, .6)); X.save(); X.translate(W / 2, 560 - (1 - q) * 500); X.rotate(-.12);
  X.fillStyle = '#C79A5B'; X.fillRect(-720, -90, 1440, 180); X.fillStyle = '#A97B3E'; X.fillRect(-720, 60, 1440, 30);
  X.strokeStyle = 'rgba(90,58,34,.5)'; X.lineWidth = 2; for (let i = 0; i < 9; i++) { X.beginPath(); X.moveTo(-720, -70 + i * 15); for (let x = -720; x <= 720; x += 40) X.lineTo(x, -70 + i * 15 + Math.sin(x * .01 + i) * 4); X.stroke(); }
  card(-380, -70, 520, 130, '#F5EFE2', 95, true, .02);
  txt('Chairman Paul Volcker', -120, -20, F.hand(40), '#22305C', 'center'); txt('Federal Reserve Board, Washington DC', -120, 25, F.hand(30), '#22305C', 'center');
  X.fillStyle = C.risoOr; X.fillRect(220, -60, 80, 96); X.strokeStyle = '#fff'; X.setLineDash([4, 4]); X.strokeRect(224, -56, 72, 88);
  X.restore();
}
function sc_infladj(lt, c, sc, f) {
  const base = 900, sc_ = 560 / 3800, bars = [
    { v: 850, lab: '$850', sub: 'Jan 1980 peak', col: C.risoMust, t: .3 },
    { v: 3600, lab: '≈ $3,600', sub: 'the same peak in 2026 dollars*', col: C.risoOr, t: c.adj },
    { v: 3730, lab: '$3,730', sub: 'gold, Dec 2026', col: C.gold, t: c.now }];
  bars.forEach((b, i) => {
    const q = eOut(prog(lt, b.t, 1.0)), x = 380 + i * 430, h = b.v * sc_ * q;
    if (q <= 0) return; X.fillStyle = b.col; X.fillRect(x, base - h, 260, h); hatch(x, base - h, 260, h, C.risoBr, 8, -.7, .25);
    txt(b.lab, x + 130, base - h - 24, F.mono(46, 1), C.risoBr, 'center', q); txt(b.sub, x + 130, base + 50, F.mono(24), C.risoBr, 'center', q);
  });
  if (lt > c.now + .6) { const y = base - 3600 * sc_; X.save(); X.setLineDash([12, 10]); X.strokeStyle = C.red; X.lineWidth = 3; X.beginPath(); X.moveTo(810, y); X.lineTo(1500, y); X.stroke(); X.restore(); }
  txt('* inflation-adjusted with CPI-U', 380, H - 40, F.mono(20), C.risoBr, 'left', .6);
}

// ---------- chapter III (newsprint)
function sc_words(lt, c, sc, f) {
  if (lt < c.minutes) typeOn('Not with 20% interest rates this time.', W / 2, 520, F.mono(44), C.newsInk, prog(lt, .4, 1.6), 'center');
  if (lt > c.words - .1 && lt < c.minutes) inkSeg(W / 2 - 520, 505, W / 2 + 520, 508, 7, C.red, eOut(prog(lt, c.words - .1, .4)), f, 99);
  typeOn('With words.', W / 2, 220, F.serif(110, 900), C.newsInk, prog(lt, c.words, .6), 'center');
  if (lt > c.minutes - .2) {
    const q = eOut(prog(lt, c.minutes - .2, .6)); X.save(); X.translate(0, (1 - q) * 500); X.globalAlpha = q;
    card(520, 320, 880, 800, '#F7F4EC', 101, true, -.01);
    txt('MINUTES OF THE FEDERAL OPEN MARKET COMMITTEE', W / 2, 400, F.mono(26, 1), '#111', 'center');
    txt('Meeting of March 19–20, 2013 · released April 10, 2013', W / 2, 440, F.mono(22), '#333', 'center');
    for (let i = 0; i < 18; i++) { X.fillStyle = 'rgba(20,20,20,.22)'; X.fillRect(600, 500 + i * 30, 720 - (hash(i) * 120), 9); }
    const hy = 500 + 9 * 30 - 6;
    if (lt > c.slow) { X.fillStyle = 'rgba(255,214,0,.55)'; X.fillRect(590, hy, 740 * eOut(prog(lt, c.slow, .7)), 22); }
    X.restore();
    if (lt > c.slow + .5) txt('officials discuss slowing the bond purchases', 1420, hy + 340 - 150, F.hand(44), C.red, 'left', prog(lt, c.slow + .5, .5));
  }
}

// ---------- chapter IV (vault map)
function proj(lon, lat, s = 1, ox = 0, oy = 0) { return [W / 2 + ox + lon / 180 * 900 * s, H / 2 + 60 + oy - lat / 90 * 470 * s]; }
function drawWorld(s, ox, oy, fill, stroke, hl = {}) {
  for (const c of window.WORLD) {
    const g = c.g; if (!g) continue; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    X.beginPath();
    for (const poly of polys) for (const ring of poly) { let pl = null; ring.forEach(([lo0, la], i) => { let lo = lo0; if (c.n === 'Russia' && lo < 0) lo += 360; const [x, y] = proj(lo, la, s, ox, oy); (i && Math.abs(lo - pl) < 180) ? X.lineTo(x, y) : X.moveTo(x, y); pl = lo; }); }
    X.fillStyle = hl[c.n] || fill; X.fill(); X.strokeStyle = stroke; X.lineWidth = 1; X.stroke();
  }
}
function centroid(name, s, ox, oy) { const c = window.WORLD.find(o => o.n === name); let sx = 0, sy = 0, n = 0; const polys = c.g.type === 'Polygon' ? [c.g.coordinates] : c.g.coordinates; let best = polys[0]; for (const p of polys) if (p[0].length > best[0].length) best = p; for (const [lo, la] of best[0]) { sx += lo; sy += la; n++; } return proj(sx / n, sy / n, s, ox, oy); }
function sc_strange(lt, c, sc, f) {
  const cx = W / 2, cy = 540, R = 330, open = 1 - eIO(prog(lt, .6, 2.5));
  X.strokeStyle = C.vaultLine; X.lineWidth = 6; X.beginPath(); X.arc(cx, cy, R + 30, 0, 7); X.stroke();
  goldBar(cx - 130, cy + 40, 260, 90, f);
  X.save(); X.translate(cx - R + open * -2 * R * 0 , cy); X.scale(Math.max(.02, 1 - open * .98), 1);
  X.fillStyle = '#3A4650'; X.beginPath(); X.arc(R, 0, R, 0, 7); X.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 7; inkSeg(R, 0, R + Math.cos(a) * R * .8, Math.sin(a) * R * .8, 6, C.vaultLine, 1, f, 110 + i); }
  X.strokeStyle = C.vaultLine; X.lineWidth = 5; X.beginPath(); X.arc(R, 0, R * .25, 0, 7); X.stroke(); X.restore();
  txt('the biggest buyers weren\'t speculators', W / 2, 980, F.mono(32, 1), C.vaultPaper, 'center', prog(lt, c.spec, .5));
}
function sc_frozen(lt, c, sc, f) {
  const z = eIO(prog(lt, .2, 3)), s = lerp(1, 1.7, z), ox = lerp(0, -500 * 1.7, z), oy = lerp(0, -60 + 300 * 1.7 - 60, z);
  const ru = lt > c.froze ? 'rgba(200,225,235,' + (.35 + .3 * prog(lt, c.froze, .8)) + ')' : null;
  drawWorld(s, ox, oy, '#2E3A44', 'rgba(125,151,166,.55)', ru ? { 'Russia': ru } : {});
  if (lt > c.froze) stamp('$300B FROZEN', 1100, 380, lt - c.froze, { size: 76, color: '#D8EEF5', dust: 'rgba(220,240,250,.6)', seed: 12 });
  if (lt > c.usable) { ['$', '€', '£', '¥'].forEach((s2, i) => { const q = prog(lt, c.usable + i * .15, .4); txt(s2, 820 + i * 110, 650, F.serif(90, 900), `rgba(170,190,200,${.25 + .5 * (1 - q)})`, 'center'); inkSeg(790 + i * 110, 660, 850 + i * 110, 600, 5, C.termRed, q, f, 120 + i); }); }
  txt('FEBRUARY 2022', 120, 130, F.mono(32, 1), C.vaultPaper, 'left', .8);
}
function sc_lesson(lt, c, sc, f) {
  card(150, 220, 760, 640, '#28323B', 130, true); card(1010, 220, 760, 640, '#28323B', 131, true);
  txt("reserves inside someone else's system", 530, 300, F.mono(28, 1), C.vaultPaper, 'center');
  txt('gold in your own vault', 1390, 300, F.mono(28, 1), C.vaultPaper, 'center', prog(lt, c.vault - .3, .4));
  const off = prog(lt, c.off, .4);
  ['$', '€', '£', '¥'].forEach((s, i) => txt(s, 330 + i * 130, 520, F.serif(110, 900), off > .5 ? 'rgba(160,175,185,.35)' : C.vaultPaper, 'center'));
  // toggle switch
  X.fillStyle = off > .5 ? '#55606A' : '#3FA46A'; X.beginPath(); X.roundRect(410, 640, 240, 110, 55); X.fill();
  X.fillStyle = '#EEE'; X.beginPath(); X.arc(lerp(595, 465, eBack(off)), 695, 44, 0, 7); X.fill();
  txt(off > .5 ? 'OFF' : 'ON', 530, 820, F.mono(34, 1), C.vaultPaper, 'center');
  if (lt > c.vault - .3) { goldBar(1240, 480, 300, 110, f, prog(lt, c.vault - .3, .4)); txt('✓ yours', 1390, 720, F.hand(70), C.goldHi, 'center', prog(lt, c.vault + .3, .4)); }
}
function sc_buying(lt, c, sc, f) {
  const base = 880, k = 560 / 1200, bars = [['2022', 1082, c.y22], ['2023', 1037, c.y23], ['2024', 1045, c.y24]];
  txt('CENTRAL-BANK GOLD BUYING, TONNES PER YEAR', 160, 150, F.mono(30, 1), C.vaultPaper, 'left', prog(lt, .1, .5));
  typeOn('no precedent in the modern data', 160, 200, F.mono(26), C.vaultPaper, prog(lt, .6, 1.4));
  bars.forEach(([y, v, t0], i) => { // empty slots + years visible from the start, filled as each year is spoken
    const sx = 500 + i * 360, sa = prog(lt, .3 + i * .3, .5); X.save(); X.globalAlpha = sa * .5; X.setLineDash([8, 8]); X.strokeStyle = C.vaultPaper; X.lineWidth = 2; X.strokeRect(sx, base - 1082 * k, 220, 1082 * k); X.restore();
    txt(y, sx + 110, base + 50, F.mono(34, 1), C.vaultPaper, 'center', sa);
    const q = eOut(prog(lt, t0 - .3, 1.0)); if (q <= 0) return; const x = 500 + i * 360, h = v * k * q;
    const nb = Math.floor(h / 28); for (let j = 0; j < nb; j++) goldBar(x, base - (j + 1) * 28, 220, 26, f);
    txt('1,000+ t', x + 110, base - h - 26, F.mono(40, 1), C.goldHi, 'center', q);
  });
  if (lt > c.dbl) { const y = base - 473 * k, q = prog(lt, c.dbl, .6); X.save(); X.globalAlpha = q; X.setLineDash([14, 10]); X.strokeStyle = C.vaultPaper; X.lineWidth = 3; X.beginPath(); X.moveTo(380, y); X.lineTo(1660, y); X.stroke(); X.restore(); txt('2010–2021 average ≈ 470 t', 1660, y - 16, F.mono(26, 1), C.vaultPaper, 'right', q); }
  txt('Source: World Gold Council', 160, H - 40, F.mono(20), C.vaultPaper, 'left', .55);
}
function sc_buyers(lt, c, sc, f) {
  const names = ['China', 'Poland', 'Turkey', 'India'], hl = {};
  names.forEach((n, i) => { const q = prog(lt, .2 + i * .55, .4); if (q > 0) hl[n] = `rgba(201,162,39,${.35 + .6 * q})`; });
  drawWorld(1.15, -60, 20, '#2E3A44', 'rgba(125,151,166,.5)', hl);
  names.forEach((n, i) => { const q = prog(lt, .35 + i * .55, .4); if (q <= 0) return; const [x, y] = centroid(n, 1.15, -60, 20); txt(n.toUpperCase(), x, y - 26, F.mono(28, 1), C.goldHi, 'center', q); X.fillStyle = C.goldHi; X.globalAlpha = q; X.beginPath(); X.arc(x, y, 7 + 4 * Math.sin(lt * 5), 0, 7); X.fill(); X.globalAlpha = 1; });
}
function sc_floor(lt, c, sc, f) {
  const v = { x0: 2019, x1: 2026.3, y0: 0, y1: 6000 };
  const M = chart('vault', f, v, 2019, lerp(2019.2, 2025.0, eIO(prog(lt, 0, 2.5))));
  const [, yf] = M(2019, 1800); X.fillStyle = 'rgba(125,151,166,.35)'; X.fillRect(BOX.x, yf, BOX.w * eOut(prog(lt, .4, 1)), 28);
  txt('FLOOR: central-bank buying', BOX.x + 20, yf + 70, F.mono(26, 1), C.vaultPaper, 'left', prog(lt, .8, .4));
  if (lt > c.five) { const [x0, y0] = M(2025, goldAt(2025)), [x1, y1] = M(2026.05, 5000); X.save(); X.globalAlpha = prog(lt, c.five, .4); X.setLineDash([10, 10]); X.strokeStyle = C.goldHi; X.lineWidth = 3; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.restore(); txt('?', x1 + 30, y1 + 10, F.serif(90, 900), C.goldHi, 'left', prog(lt, c.five, .4)); }
  if (lt > c.fear) txt('the old fear:', 640, 330, F.hand(60), C.vaultPaper, 'left', prog(lt, c.fear, .4));
  if (lt > c.stop) typeOn('a Fed that stops fighting inflation', 640, 390, F.mono(34, 1), C.goldHi, prog(lt, c.stop, 1.2));
}
function fedBuilding(cx, by, s, col) {
  X.save(); X.strokeStyle = col; X.fillStyle = 'rgba(216,222,224,.08)'; X.lineWidth = 3;
  X.fillRect(cx - 420 * s, by - 330 * s, 840 * s, 330 * s); X.strokeRect(cx - 420 * s, by - 330 * s, 840 * s, 330 * s);
  X.beginPath(); X.moveTo(cx - 460 * s, by - 330 * s); X.lineTo(cx + 460 * s, by - 330 * s); X.lineTo(cx + 460 * s, by - 370 * s); X.lineTo(cx - 460 * s, by - 370 * s); X.closePath(); X.stroke();
  for (let i = 0; i < 6; i++) { const x = cx - 250 * s + i * 100 * s; X.strokeRect(x - 18 * s, by - 310 * s, 36 * s, 290 * s); }
  for (let i = 0; i < 4; i++) X.strokeRect(cx - 470 * s - i * 8 * s, by - i * 14 * s, (940 + i * 16) * s, 14 * s);
  X.restore();
}
function sc_pressure(lt, c, sc, f) {
  fedBuilding(W / 2, 760, 1, C.vaultPaper);
  txt('FEDERAL RESERVE', W / 2, 455, F.mono(30, 1), C.vaultPaper, 'center', .8);
  const strips = [['WHITE HOUSE DEMANDS LOWER RATES', c.attack, 160], ['PRESIDENT ATTACKS FED CHAIR, AGAIN', c.attack + 1.6, 230], ['PRESIDENT MOVES TO FIRE FED GOVERNOR LISA COOK', c.cook, 900], ['FED GOVERNOR FIGHTS REMOVAL IN COURT', c.courts, 970]];
  strips.forEach(([s, t0, y], i) => { if (lt < t0 || lt > c.q) return; const q = eOut(prog(lt, t0, .5)); const x = i % 2 ? W - 120 - q * 0 : 120; X.save(); X.globalAlpha = q; card(i % 2 ? W - 120 - 1100 : 120, y - 46, 1100, 64, '#E9E4D8', 140 + i, true, (i % 2 ? .01 : -.01)); txt(s, i % 2 ? W - 120 - 550 : 670, y, F.mono(30, 1), '#1A1A1A', 'center'); X.restore(); });
  if (lt > c.q) {
    X.save(); X.globalAlpha = prog(lt, c.q, .4); X.fillStyle = 'rgba(15,20,25,.9)'; X.fillRect(0, 0, W, H); X.restore();
    txt('Will the Fed make a mistake?', W / 2, 420, F.serif(76, 700), C.vaultPaper, 'center', prog(lt, c.q, .4));
    if (lt > c.no - 1.2) inkSeg(W / 2 - 560, 400, W / 2 + 560, 404, 10, C.termRed, eOut(prog(lt, c.no - 1.2, .4)), f, 150);
    if (lt > c.no - .9) txt('Will it be allowed to say no?', W / 2, 600, F.serif(90, 900), C.goldHi, 'center', prog(lt, c.no - .9, .5));
  }
}
function sc_careful(lt, c, sc, f) {
  const v = view(lt, [[0, { x0: 2025.2, x1: 2026.25, y0: 2800, y1: 6200 }], [6, { x0: 2025.7, x1: 2026.2, y0: 4000, y1: 6100 }]]);
  const M = chart('vault', f, v, 2024.6, D(2026, 1, 29));
  const [x, y] = M(D(2026, 1, 29), 5595); const pulse = .5 + .5 * Math.sin(lt * 3);
  X.save(); X.globalAlpha = .25 + .25 * pulse; X.fillStyle = C.goldHi; X.beginPath(); X.arc(x, y, 30 + 10 * pulse, 0, 7); X.fill(); X.restore();
  if (lt > c.careful) txt('careful.', x - 60, y + 170, F.hand(90), C.vaultPaper, 'right', prog(lt, c.careful, .5));
}

// ---------- chapter V (terminal)
function termHeader(s, lt) { txt(s, 110, 110, F.mono(28, 1), C.amber, 'left', .85); X.fillStyle = 'rgba(255,176,0,.35)'; X.fillRect(110, 130, W - 220, 2); txt('30 JAN 2026', W - 110, 110, F.mono(28, 1), C.amber, 'right', .85); }
function sc_warsh(lt, c, sc, f) {
  termHeader('> FEDERAL RESERVE · CHAIR NOMINATION', lt);
  typeOn('> nominee:', 160, 380, F.mono(44), C.amber, prog(lt, .3, .6));
  if (lt > c.name) { typeOn('KEVIN WARSH', 160, 540, F.mono(150, 1), C.amber, prog(lt, c.name, .5)); }
  X.save(); X.globalAlpha = .55; X.strokeStyle = C.amber; X.lineWidth = 3; X.strokeRect(1360, 230, 420, 520); X.restore();
  X.save(); X.beginPath(); X.rect(1360, 230, 420, 520); X.clip(); engravedHead(1570, 600, 190, 'rgba(255,176,0,.30)', f); X.restore();
}
function sc_record(lt, c, sc, f) {
  termHeader('> NOMINEE FILE', lt);
  typeOn('expected: a loyalist who cuts on request?', 160, 330, F.mono(46), C.amber, prog(lt, c.loyal - .3, 1));
  if (lt > c.diff) inkSeg(150, 315, 1300, 318, 6, C.termRed, eOut(prog(lt, c.diff, .4)), f, 160);
  typeOn('· Fed governor, 2006–2011', 160, 480, F.mono(50, 1), C.amber, prog(lt, c.gov, .8));
  typeOn('· inside critic of the Fed\'s bond buying (QE)', 160, 570, F.mono(50, 1), C.amber, prog(lt, c.gov + 2.2, 1));
  typeOn('· left the board in 2011', 160, 660, F.mono(50, 1), C.amber, prog(lt, c.left - .6, .8));
}
function sc_terminal(lt, c, sc, f) {
  termHeader('> XAU / USD', lt);
  if (lt < c.spot) typeOn('signal: the next chair might not blink', 160, 260, F.mono(40), C.amber, prog(lt, c.blink - .6, 1.2));
  if (lt > c.dollar && lt < c.spot + 1) txt('DOLLAR ▲', 160, 330, F.mono(48, 1), '#7CFF9A', 'left', prog(lt, c.dollar, .3));
  // a plain two-point line: Jan 29 high → Jan 30 (no invented intraday ticks)
  const B = { x: 160, y: 380, w: 1000, h: 560 }, hi = 5595, lo = 5090;
  const M = p => B.y + (6000 - p) / (6000 - 4800) * B.h;
  X.fillStyle = 'rgba(255,176,0,.10)'; for (let p = 4800; p <= 6000; p += 200) X.fillRect(B.x, M(p), B.w, 1);
  const q = eIO(prog(lt, c.spot, 2.2));
  X.save(); X.shadowColor = 'rgba(255,176,0,.6)'; X.shadowBlur = 20; ink([[B.x, M(hi)], [B.x + B.w * .35, M(hi)], [lerp(B.x + B.w * .35, B.x + B.w, q), lerp(M(hi), M(lo), q)]], 6, q > 0 ? C.termRed : C.amber, 1, f, 170); X.restore();
  txt(money(Math.round(lerp(hi, lo, q))), B.x + B.w, B.y - 20, F.mono(64, 1), q > 0 ? C.termRed : C.amber, 'right');
  const rows = [['XAU SPOT', '−9%', c.spot], ['GC FUTURES', '−11%', c.fut], ['SI FUTURES', '−31%', c.silver]];
  rows.forEach(([a, b, t0], i) => { if (lt < t0) return; const y = 480 + i * 140; txt(a, 1260, y, F.mono(40), C.amber, 'left', prog(lt, t0, .3)); txt(b, 1780, y, F.mono(72, 1), C.termRed, 'right', prog(lt, t0, .3)); });
  txt('approximate session moves, 30 Jan 2026', 160, H - 60, F.mono(20), C.amber, 'left', .45);
}
function sc_matchcut(lt, c, sc, f) {
  termHeader('> WORST DAY SINCE THE EARLY 1980s', lt);
  const B = { x: 260, y: 260, w: 1400, h: 600 };
  const shape = [[0, 0], [.35, 0], [1, 1]];
  const a = eIO(prog(lt, .2, 1.5));
  X.save(); X.globalAlpha = .55; ink(shape.map(([u, v]) => [B.x + u * B.w, B.y + v * B.h * .55]), 6, C.risoOr, a, f, 180); X.restore();
  txt('JAN 1980', B.x + B.w * .4, B.y + B.h * .55 + 40, F.mono(34, 1), C.risoOr, 'left', a);
  ink(shape.map(([u, v]) => [B.x + u * B.w, B.y + 60 + v * B.h * .6]), 6, C.amber, a, f, 181);
  txt('JAN 2026', B.x + B.w * .75, B.y + 60 + B.h * .6 - 40, F.mono(34, 1), C.amber, 'left', a);
  if (lt > c.volcker) txt('the Volcker years', W / 2, 980, F.hand(70), C.amber, 'center', prog(lt, c.volcker, .4));
}
function box(x, y, w, h, s, lt, t0) { const q = prog(lt, t0, .4); if (q <= 0) return; X.save(); X.globalAlpha = q; X.strokeStyle = C.amber; X.lineWidth = 3; X.strokeRect(x, y, w, h); txt(s, x + w / 2, y + h / 2 + 14, F.mono(36, 1), C.amber, 'center'); X.restore(); }
function sc_plumbing(lt, c, sc, f) {
  termHeader('> WHY IT FELL SO FAST', lt);
  typeOn('last trading day of the month', 160, 230, F.mono(38), C.amber, prog(lt, c.month, 1));
  box(160, 420, 440, 140, 'BORROWED MONEY', lt, c.borrow);
  box(740, 420, 440, 140, 'PRICE FALLS', lt, c.margin - .3);
  box(1320, 420, 440, 140, 'MARGIN CALL', lt, c.margin);
  box(740, 720, 440, 140, 'FORCED SELLING', lt, c.sell);
  inkSeg(600, 490, 735, 490, 4, C.amber, prog(lt, c.margin - .3, .4), f, 190);
  inkSeg(1180, 490, 1315, 490, 4, C.amber, prog(lt, c.margin, .4), f, 191);
  ink([[1540, 560], [1540, 790], [1185, 790]], 4, C.amber, prog(lt, c.sell, .5), f, 192);
  ink([[740, 790], [560, 790], [560, 640], [900, 640], [960, 565]], 4, C.termRed, prog(lt, c.sell + .6, .8), f, 193);
}
function sc_slide(lt, c, sc, f) {
  termHeader('> XAU / USD · 2026', lt);
  const v = { x0: 2026.0, x1: 2026.4, y0: 4200, y1: 6000 };
  const to = lerp(D(2026, 1, 29), 2026.37, eIO(prog(lt, .2, 5)));
  const M = chart('terminal', f, v, D(2026, 1, 20), to);
  counter(Math.round(goldAt(to)), BOX.x + BOX.w, 175, 70, C.amber, 'right');
  if (lt > c.never) txt('the selling never really stopped', W / 2, 1000, F.mono(32, 1), C.amber, 'center', prog(lt, c.never, .5) * .8);
}

// ---------- chapter VI (paper)
function sc_diverge(lt, c, sc, f) {
  txt('GOLD PRICE vs. CENTRAL-BANK BUYING', 160, 140, F.mono(30, 1), C.ink);
  const v = { x0: 2026.0, x1: 2027.0, y0: 3000, y1: 6000 };
  const M = chart('paper', f, v, D(2026, 1, 29), lerp(D(2026, 1, 29), 2026.95, eIO(prog(lt, .2, 3))), { box: { x: 190, y: 200, w: 900, h: 640 } });
  const qs = [['Q2 2026', 289, c.never], ['Q3 2026', 321, c.t321]];
  qs.forEach(([lab, v2, t0], i) => { const q = eOut(prog(lt, t0, .8)); if (q <= 0) return; const x = 1260 + i * 230, h = v2 * 1.6 * q; const nb = Math.floor(h / 24); for (let j = 0; j < nb; j++) goldBar(x, 840 - (j + 1) * 24, 170, 22, f); txt(v2 + ' t', x + 85, 840 - h - 20, F.mono(38, 1), C.goldDk, 'center', q); txt(lab, x + 85, 885, F.mono(24, 1), C.ink, 'center', q); });
  txt('net central-bank purchases (WGC)', 1260, 930, F.mono(20), C.ink, 'left', .6);
  if (lt > c.china) {
    typeOn("China's central bank: months of buying in a row", 160, 990, F.mono(28, 1), C.ink, prog(lt, c.china, 1));
    for (let i = 0; i < 25; i++) { const q = prog(lt, c.m25 - 1 + i * .06, .2); if (q > 0) inkSeg(1000 + i * 30, 1000, 1000 + i * 30, 960, 4, C.fed, q, f, 200 + i); }
    txt('25', 1780, 1000, F.mono(56, 1), C.fed, 'left', prog(lt, c.m25 + .5, .3));
  }
}
function sc_still(lt, c, sc, f) {
  const v = { x0: 2025.9, x1: 2027.0, y0: 3000, y1: 6000 };
  const to = lerp(2026.55, D(2026, 12, 12), eIO(prog(lt, 0, 1.8)));
  const M = chart('paper', f, v, D(2026, 1, 20), to);
  counter(Math.round(goldAt(to)), BOX.x + BOX.w, 140, 92, C.red, 'right');
  if (lt > 2.6) { X.save(); X.globalAlpha = prog(lt, 2.6, .8) * .9; X.fillStyle = '#0E0D0B'; X.fillRect(0, 0, W, H); X.restore(); txt('DRAFT · PART ONE ENDS HERE', W / 2, H / 2, F.mono(36, 1), '#EDE4CF', 'center', prog(lt, 3, .6)); }
}

const SCENES = { chart: sc_chart, coin35: sc_coin35, dates: sc_dates, third: sc_third, thesis: sc_thesis, frames: sc_frames, title: sc_title,
  datecard: sc_datecard, eo6102: sc_eo6102, paid: sc_paid, revalue: sc_revalue, devalue: sc_devalue, bretton: sc_bretton, stockpile: sc_stockpile, tv: sc_tv, release: sc_release,
  blink: sc_blink, headlines: sc_headlines, volcker: sc_volcker, rates: sc_rates, lumber: sc_lumber, infladj: sc_infladj,
  words: sc_words, strange: sc_strange, frozen: sc_frozen, lesson: sc_lesson, buying: sc_buying, buyers: sc_buyers, floor: sc_floor, pressure: sc_pressure, careful: sc_careful,
  warsh: sc_warsh, record: sc_record, terminal: sc_terminal, matchcut: sc_matchcut, plumbing: sc_plumbing, slide: sc_slide, diverge: sc_diverge, still: sc_still };

const CHAPTERS = { 7: 'I · THE PRICE WASHINGTON SET', 16: 'II · EIGHT HUNDRED AND FIFTY', 26: 'III · THE SAME FILM, TWICE MORE', 32: 'IV · THE BUYERS WHO NEVER SELL', 40: 'V · THE AFTERNOON IT BROKE', 46: 'VI · THE SLOW PART' };
