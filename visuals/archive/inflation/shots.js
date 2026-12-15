// Inflation: The ENTIRE History of INFLATION. Every shot anchored to a phrase of series/06_VOICEOVER_INFLATION.md.
const c = s => '@inflation/' + s, b = s => '@bubbles/' + s, gg = s => '@gold/' + s, bt = s => '@bitcoin/' + s;
const ph = (at, img, o = {}) => ({ at, type: 'photo', img: img.startsWith('@') ? img : c(img), ...o });
const ob = (at, img, o = {}) => ({ at, type: 'object', img: img.startsWith('@') ? img : c(img), ...o });
const dc = (at, img, o = {}) => ({ at, type: 'doc', img: img.startsWith('@') ? img : c(img), h: 900, ...o });
const pt = (at, img, o = {}) => ({ at, type: 'painting', img: img.startsWith('@') ? img : c(img), ...o });
const q = (at, text, o = {}) => ({ at, type: 'question', text, ...o });
const big = (at, text, o = {}) => ({ at, type: 'big', text, ...o });
const num = (at, o) => ({ at, type: 'number', ...o });
const chap = (at, n, title, place, img, o = {}) => ({ at, type: 'card', n, num: n, of: 10, title, place, img: img && (img.startsWith('@') ? img : c(img)), ...o });
const map = (at, o) => ({ at, type: 'map', ...o });
const chart = (at, o) => ({ at, type: 'chart', ...o });
const tk = (at, date, lines, o = {}) => ({ at, type: 'ticker', date, lines, ...o });
const loaf = (at, when, text, o = {}) => ({ at, type: 'loaf', when, text, ...o });   // the loaf counter
const OPTS = { footer: 'Education, not financial advice.' };

// ---- custom shots for this film
function drawLoaf(cx, cy, s, t, f) { // a painted loaf on the counter: crust, scoring, flour
  X.save(); X.translate(cx, cy); X.scale(s, s);
  X.fillStyle = 'rgba(40,25,10,.35)'; X.beginPath(); X.ellipse(10, 105, 300, 34, 0, 0, 7); X.fill();
  const g = X.createLinearGradient(0, -130, 0, 110); g.addColorStop(0, '#D59A52'); g.addColorStop(.55, '#B5742F'); g.addColorStop(1, '#7E4A1C');
  X.fillStyle = g; X.strokeStyle = '#4A2A10'; X.lineWidth = 5; X.beginPath();
  X.moveTo(-290, 90); X.bezierCurveTo(-320, -40, -200, -135, 0, -135); X.bezierCurveTo(200, -135, 320, -40, 290, 90); X.closePath(); X.fill(); X.stroke();
  X.strokeStyle = 'rgba(70,35,10,.8)'; X.lineWidth = 9; X.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { X.beginPath(); X.moveTo(i * 105 - 45, -40 + Math.abs(i) * 18); X.quadraticCurveTo(i * 105, -95 + Math.abs(i) * 20, i * 105 + 45, -55 + Math.abs(i) * 18); X.stroke(); }
  X.fillStyle = 'rgba(245,232,205,.55)'; for (let i = 0; i < 70; i++) { const a = (i * 2.399) % 6.28, r = ((i * 37) % 100) / 100; X.beginPath(); X.arc(Math.cos(a) * 250 * r, -60 + Math.sin(a) * 60 * r, 2 + (i % 3), 0, 7); X.fill(); }
  X.restore();
}
SHOT.loaf = (t, d, p, ctx) => { // one loaf, one tag: the bread never changes, only the money does
  look('paper', ctx.f); txt(p.kicker || 'REMEMBER THE LOAF', W / 2, 110, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  // the counter
  X.save(); X.globalAlpha = ease(t, 0, .4); const wg = X.createLinearGradient(0, 720, 0, H); wg.addColorStop(0, '#7A5232'); wg.addColorStop(1, '#4E321E'); X.fillStyle = wg; X.fillRect(0, 720, W, H - 720);
  X.strokeStyle = 'rgba(30,18,8,.35)'; X.lineWidth = 2; for (let i = 0; i < 9; i++) { X.beginPath(); X.moveTo(0, 740 + i * 40); X.bezierCurveTo(600, 730 + i * 40 + 10, 1300, 750 + i * 40 - 8, W, 742 + i * 40); X.stroke(); } X.restore();
  const k = ease(t, .1, .5); X.save(); X.globalAlpha = k; drawLoaf(620, 600 + (1 - k) * 30, 1.15, t, ctx.f); X.restore();
  // the tag: a single price, or a sequence that steps on cue (and may run off the screen)
  const seq = p.seq || [{ text: p.text, at: p.go ?? .7 }];
  let cur = -1; seq.forEach((s, i) => { if (t >= at(ctx, s, 'at', .7 + i * 1.2)) cur = i; });
  const ka = ease(t, at(ctx, seq[0], 'at', .7), .4); if (ka <= 0) { dust(t, 30, ctx.seed, false); return; }
  let s = seq[Math.max(0, cur)].text, run = p.runoff && cur === seq.length - 1;
  if (p.count) { const g0 = at(ctx, p, 'countAt', 1), u = eIO(clamp((t - g0) / (p.count.dur || 4))); const v = Math.exp(lerp(Math.log(p.count.from), Math.log(p.count.to), u)); s = Math.round(u >= 1 ? p.count.to : v).toLocaleString('en-US') + ' ' + p.count.unit; run = p.runoff && u >= 1; cur = Math.max(cur, 0); }   // a log count between two sourced prices: only the ends are data
  let fs = p.size || 96; X.font = F.serif(fs, 900); while (!p.runoff && X.measureText(s).width > 640 && fs > 46) { fs -= 4; X.font = F.serif(fs, 900); }
  const tw = Math.max(700, X.measureText(s).width + 120), tx = p.runoff ? 1000 : 1330 - tw / 2, ty = 470, sw = Math.sin(t * 1.4) * .02;
  const slide = run ? eIO(clamp((t - (p.count ? at(ctx, p, 'countAt', 1) + (p.count.dur || 4) : at(ctx, seq[cur], 'at', 1))) / 2.5)) * (p.slide || 0) : 0;   // the run-off: the tag keeps going, off the right edge
  inkSeg(860, 560, tx + 40 - slide, ty - 40, 3, P.shadow, ka, ctx.f, 4);
  X.save(); X.globalAlpha = ka; X.translate(tx - slide, ty); X.rotate(-.05 + sw); card(0, -170, tw, 340, '#F4EBD6', 8, true, 0); X.strokeStyle = P.ink; X.lineWidth = 3; X.beginPath(); X.arc(40, -130, 14, 0, 7); X.stroke();
  txt(p.when || '', tw / 2, -95, F.mono(30, 1), P.shadow, 'center');
  const pop = cur >= 0 ? 1 + .08 * Math.max(0, 1 - (t - at(ctx, seq[cur], 'at', 1)) / .25) : 1;
  X.save(); X.translate(tw / 2, 30); X.scale(pop, pop); txt(s, 0, 0, F.serif(fs, 900), p.color || '#8E2A1E', 'center'); X.restore();
  if (p.unit) txt(p.unit, tw / 2, 120, F.mono(30, 1), P.shadow, 'center', ease(t, .5, .4));
  X.restore();
  if (p.note) txt(p.note, W / 2, H - 70, F.hand(58), '#F2D27A', 'center', ease(t, at(ctx, p, 'noteAt', 2.2), .5));
  if (p.stamp) stamp(p.stamp, 1500, 260, t - at(ctx, p, 'stampAt', 2), { size: 70, color: '#C4362B', rot: .07 });
  dust(t, 30, ctx.seed, false);
};
function drawBundle(x, y, r, a) { // a bundle of banknotes: stacked edges and a paper band
  X.save(); X.globalAlpha *= a; X.translate(x, y); X.rotate(r);
  X.fillStyle = 'rgba(30,20,10,.25)'; X.fillRect(-72, -26, 150, 62);
  X.fillStyle = '#D8CFAF'; X.strokeStyle = '#6B5F45'; X.lineWidth = 2; X.fillRect(-75, -32, 150, 60); X.strokeRect(-75, -32, 150, 60);
  X.strokeStyle = 'rgba(90,80,55,.55)'; X.lineWidth = 1.5; for (let i = 1; i < 6; i++) { X.beginPath(); X.moveTo(-75, -32 + i * 10); X.lineTo(75, -32 + i * 10); X.stroke(); }
  X.fillStyle = 'rgba(120,135,105,.55)'; X.fillRect(-60, -30, 40, 56); X.fillRect(25, -30, 32, 56);
  X.fillStyle = '#9C3B26'; X.fillRect(-12, -33, 24, 62);
  X.restore();
}
const PILE = [[-150, 0, -.06], [0, -6, .04], [150, 2, .05], [-80, -52, .08], [75, -58, -.05], [0, -104, .03], [-150, -100, -.1], [150, -96, .09]];
const SPILL = [[-260, 40, -.4], [-90, 60, .2], [70, 48, -.15], [240, 56, .35], [-180, 90, .1], [10, 96, -.3], [170, 100, .5], [330, 92, -.1]];
SHOT.basket = (t, d, p, ctx) => { // a story told in Berlin, 1923: the basket of banknotes outside the baker's
  look('paper', ctx.f);
  // the street: shop wall, the baker's sign, cobbles
  X.save(); X.globalAlpha = ease(t, 0, .4);
  X.fillStyle = 'rgba(120,85,55,.18)'; X.fillRect(0, 0, W, 780);
  X.strokeStyle = 'rgba(90,60,35,.2)'; X.lineWidth = 2; for (let r = 0; r < 20; r++) for (let c = -1; c < 21; c++) X.strokeRect(c * 110 + (r % 2) * 55, r * 40, 110, 40);
  X.fillStyle = '#5A3A22'; X.fillRect(1180, 150, 8, 70); X.fillRect(1180, 150, 420, 8);
  card(1230, 170, 460, 130, '#2E2418', 6, true, 0); txt('BÄCKEREI', 1460, 258, F.serif(72, 800), '#E8C877', 'center');
  // the baker's window: dark frame, glass, three loaves on a shelf
  X.fillStyle = '#3A2616'; X.fillRect(1170, 360, 580, 420); const gl = X.createLinearGradient(1190, 380, 1730, 760); gl.addColorStop(0, '#5E5446'); gl.addColorStop(1, '#2C261F'); X.fillStyle = gl; X.fillRect(1192, 382, 536, 376);
  X.fillStyle = '#6B4A2C'; X.fillRect(1192, 640, 536, 16); [1300, 1460, 1620].forEach(x => drawLoaf(x, 600, .36, t, ctx.f));
  X.strokeStyle = 'rgba(255,255,255,.12)'; X.lineWidth = 18; X.beginPath(); X.moveTo(1240, 740); X.lineTo(1420, 400); X.stroke(); X.fillStyle = '#3A2616'; X.fillRect(1455, 382, 10, 376);
  const gg = X.createLinearGradient(0, 780, 0, H); gg.addColorStop(0, '#6E665C'); gg.addColorStop(1, '#46403A'); X.fillStyle = gg; X.fillRect(0, 780, W, H - 780);
  X.strokeStyle = 'rgba(25,20,15,.45)'; X.lineWidth = 3; for (let r = 0; r < 6; r++) for (let c = -1; c < 24; c++) { X.beginPath(); X.ellipse(c * 90 + (r % 2) * 45, 805 + r * 50, 40, 20, 0, 0, 7); X.stroke(); }
  X.restore();
  const cx = 640, gy = 800, go = p.gone === true ? -1 : p.gone ? at(ctx, p, 'gone', 2) : 1e9;
  const u = go < 0 ? 1 : eIO(clamp((t - go) / .7)), fall = go < 0 ? 1 : eIO(clamp((t - go - .25) / .5));
  // the money: in the basket, then dropped on the cobbles
  const k = ease(t, .1, .5); X.save(); X.translate(cx, gy); X.scale(1.3, 1.3); X.translate(-cx, -gy);
  PILE.forEach((b, i) => { const sp = SPILL[i]; drawBundle(cx + lerp(b[0], sp[0], fall), lerp(gy - 190 + b[1], gy + sp[1] - 30, fall), lerp(b[2], sp[2], fall), k); });
  // the basket: wicker, rim and handle; on cue it is snatched away to the left
  if (u < 1) {
    X.save(); X.globalAlpha = k * (1 - u); X.translate(cx - u * 900, gy - u * 120); X.rotate(-u * .25);
    X.fillStyle = 'rgba(30,20,10,.35)'; X.beginPath(); X.ellipse(0, 10, 300, 26, 0, 0, 7); X.fill();
    const wg = X.createLinearGradient(0, -200, 0, 0); wg.addColorStop(0, '#C79A57'); wg.addColorStop(1, '#7A5124');
    X.fillStyle = wg; X.strokeStyle = '#4A2E12'; X.lineWidth = 5; X.beginPath(); X.moveTo(-270, -190); X.lineTo(270, -190); X.lineTo(210, 0); X.lineTo(-210, 0); X.closePath(); X.fill(); X.stroke();
    X.save(); X.clip(); X.strokeStyle = 'rgba(70,40,12,.6)'; X.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const y = -170 + i * 24; X.beginPath(); X.moveTo(-280, y); for (let x = -280; x <= 280; x += 40) X.quadraticCurveTo(x + 20, y + ((x / 40) % 2 ? 6 : -6), x + 40, y); X.stroke(); }
    for (let x = -260; x <= 260; x += 52) { X.beginPath(); X.moveTo(x, -190); X.lineTo(x * .78, 0); X.stroke(); }
    X.restore();
    X.lineWidth = 14; X.strokeStyle = '#8A5E2C'; X.beginPath(); X.moveTo(-280, -192); X.lineTo(280, -192); X.stroke();
    X.lineWidth = 12; X.beginPath(); X.moveTo(-200, -192); X.bezierCurveTo(-200, -470, 200, -470, 200, -192); X.stroke();
    X.restore();
  }
  X.restore();
  if (p.kicker) txt(p.kicker, W / 2, 110, F.mono(40, 1), P.shadow, 'center', ease(t, .2, .4));
  if (p.note) txt(p.note, 640, 500, F.hand(64), '#8E2A1E', 'center', ease(t, at(ctx, p, 'noteAt', 2.5), .5));
  dust(t, 30, ctx.seed, false); vignette(.4);
};
SHOT.zeros = (t, d, p, ctx) => { // a denomination too long to say: zeros type themselves out, groups of three
  look(p.look || 'black', ctx.f); const dark = LOOK[p.look || 'black'].dark;
  if (p.label) txt(p.label, W / 2, 330, F.mono(34, 1), dark ? 'rgba(237,228,207,.7)' : P.shadow, 'center', ease(t, .1, .4));
  const go = at(ctx, p, 'go', .5), n = Math.floor(clamp((t - go) / (p.dur || 3)) * p.text.length + .999);
  let fs = p.size || 120; X.font = F.mono(fs, 1); while (X.measureText(p.text).width > W - 160 && fs > 40) { fs -= 4; X.font = F.mono(fs, 1); }
  const w = X.measureText(p.text).width, x0 = W / 2 - w / 2; txt(p.text.slice(0, n), x0, H / 2 + 40, F.mono(fs, 1), p.color || P.goldHi, 'left');
  if (p.sub) txt(p.sub, W / 2, H / 2 + 160, F.hand(58), dark ? P.goldHi : '#8E2A1E', 'center', ease(t, at(ctx, p, 'subAt', go + (p.dur || 3) + .3), .5));
  dust(t, 30, ctx.seed, !dark);
};

// ---- data (approximate; key points)
const MARKS = [[1914.5, 4.2], [1918.9, 7.4], [1919.95, 47], [1920.95, 73], [1921.95, 190], [1922.5, 493], [1922.95, 7600], [1923.05, 18000], [1923.5, 353000], [1923.6, 4.6e6], [1923.7, 9.9e7], [1923.8, 2.5e10], [1923.88, 4.2e12]];
const US = [[1965, 1.6], [1966, 2.9], [1967, 3.1], [1968, 4.2], [1969, 5.5], [1970, 5.7], [1971, 4.4], [1972, 3.2], [1973, 6.2], [1974, 11], [1975, 9.1], [1976, 5.8], [1977, 6.5], [1978, 7.6], [1979, 11.3], [1980.2, 14.8], [1981, 10.3], [1982, 6.2], [1983, 3.2], [1984, 4.3], [1985, 3.6], [1986, 1.9], [1987, 3.6], [1988, 4.1], [1989, 4.8], [1990, 5.4]];
const UK = [[1970, 6.4], [1971, 9.4], [1972, 7.1], [1973, 9.2], [1974, 16], [1975.6, 26.9], [1976, 16.5], [1977, 15.8], [1978, 8.3], [1979, 13.4], [1980, 18], [1981, 11.9], [1982, 8.6], [1983, 4.6]];
const AU = [[1970, 3.4], [1971, 6.1], [1972, 5.9], [1973, 9.5], [1974, 15.1], [1975, 16.7], [1976, 13.5], [1977, 12.3], [1978, 7.9], [1979, 9.1], [1980, 10.2], [1981, 9.6], [1982, 11.1], [1983, 10.1]];
const US20 = [[2020, 2.5], [2020.35, .1], [2021, 1.4], [2021.45, 5.4], [2022, 7.5], [2022.45, 9.1], [2023, 6.4], [2023.45, 3], [2023.95, 3.4]];
const UK20 = [[2020, 1.8], [2020.6, .2], [2021, .7], [2021.5, 2.5], [2022, 5.5], [2022.8, 11.1], [2023.3, 8.7], [2023.75, 4.6], [2023.95, 4]];
const AU20 = [[2020, 2.2], [2020.45, -.3], [2021, 1.1], [2021.5, 3.8], [2022, 5.1], [2022.95, 7.8], [2023.45, 6], [2023.95, 4.1]];
const pct = v => v + '%';

const SHOTS = [
  // ================= COLD OPEN
  ob('The money in your wallet is designed to lose value', 'banknotes_modern', { look: 'black', title: 'Designed to lose value', sub: 'not by accident · on purpose', subAt: 'On purpose' }),
  tk('The central banks of America, Britain and Australia', 'THE TARGET', [{ text: 'FEDERAL RESERVE · 2%', at: 'a' }, { text: 'BANK OF ENGLAND · 2%', at: 'a' }, { text: 'RESERVE BANK OF AUSTRALIA · 2–3%', at: 'a' }, { text: 'AT 2%, PRICES DOUBLE IN ~35 YEARS', at: 'b' }], { hl: 3, cues: { a: 'two or three percent', b: 'double roughly' } }),
  ph('And this year, in America, the people who run the money', '@bitcoin/eccles', { label: ['THE FEDERAL RESERVE · 2026', 'raising interest rates again'], cam: { z0: 1.05, z1: 1.2, f0: [.5, .45], f1: [.5, .4] } }),
  { at: 'Now. Berlin, 1923.', type: 'title', text: 'BERLIN, 1923', kicker: 'NOW' },
  { at: 'A woman carries a basket full of banknotes', type: 'basket', kicker: 'BERLIN · 1923', gone: 'the basket is gone', note: 'the money is still there', noteAt: 'The money is still lying', cues: { } },
  big('The thief took the basket', 'The thief took the basket.', { look: 'black', size: 110, sub: 'the basket was worth more', subAt: 'The basket was worth' }),
  big("That's a story people were already telling", 'A story told in Berlin, 1923', { look: 'paper', size: 96, sub: 'nobody knows if it really happened', subAt: 'Nobody knows' }),
  loaf('But this part is real. At the start of 1923', 'BERLIN · 1 KG LOAF', '', { kicker: 'BUT THIS PART IS REAL', seq: [{ text: '163 marks', at: 'a' }, { text: '233,000,000,000 marks', at: 'b' }], unit: 'January 1923 → November 1923', cues: { a: 'a hundred and sixty marks', b: 'two hundred billion' } }),
  q('So how does money die?', 'How does money die?', { look: 'black', size: 120, sub: 'and could it happen to the money in your pocket?', subAt: 'could it happen' }),
  big('Remember the loaf. The bread never changes', 'Remember the loaf.', { look: 'black', size: 120, sub: 'the bread never changes · only the money does', subAt: 'Only the money' }),
  big('And to see the first time a government tried', 'A law against prices?', { look: 'paper', size: 110, sub: 'we go back to Rome', subAt: 'back to Rome' }),
  { at: '[THE ENTIRE HISTORY OF INFLATION', type: 'title', text: 'INFLATION', kicker: 'THE ENTIRE HISTORY OF' },

  // ================= CHAPTER 1: ROME
  chap('[I · THE EMPEROR', 1, 'The Emperor Who Fixed Every Price', '301 AD', 'edict_stone'),
  ph('By the year three hundred, the Roman Empire', 'roman_relief', { label: ['ROME · c. 300 AD', 'an empire with a money problem'], cam: { z0: 1.05, z1: 1.2 } }),
  ob('For decades, emperor after emperor', '@gold/antoninianus_gallienus', { look: 'paper', title: 'Almost pure silver… then not', sub: 'a copper coin with a thin silver coat', subAt: 'thin silver coat' }),
  big('We told that story in our video on gold', 'Prices soared.', { look: 'black', size: 120, label: 'WHAT HAPPENED NEXT', sub: 'soldiers’ wages bought less every year', subAt: 'Soldiers, paid' }),
  ph('So in 301, the emperor Diocletian', 'diocletian', { label: ['DIOCLETIAN · EMPEROR 284–305', 'he fixed the price of everything'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .4], f1: [.5, .35] } }),
  dc('The Edict on Maximum Prices. Carved in stone', 'edict_stone', { title: 'The Edict on Maximum Prices', sub: 'more than a thousand goods and services, each with a maximum price', side: 'right', look: 'paper', z0: 1.0, z1: 1.15 }),
  { at: 'Wheat. Wine. Shoes. A haircut', type: 'list', title: 'Maximum prices, 301 AD', items: [{ text: 'Wheat', at: 'a' }, { text: 'Wine', at: 'b' }, { text: 'Shoes', at: 'c' }, { text: 'A haircut', at: 'd' }, { text: 'A lawyer’s fee', at: 'e' }], cues: { a: 'Wheat. Wine', b: 'Wine. Shoes', c: 'Shoes. A haircut', d: 'A haircut', e: "lawyer's fee" } },
  big('And the punishment for charging more?', 'Death.', { look: 'black', size: 170, label: 'THE PUNISHMENT FOR CHARGING MORE', stamp: 'THAT’S REAL', stampAt: 'Death' }),
  ph('Pieces of those stone price lists still survive', 'edict_fragment', { label: ['STILL SURVIVING', 'a fragment of the price edict, in a museum'], cam: { z0: 1.05, z1: 1.25 } }),
  map('So what happened at the market?', { cam0: [20, 38, 1.1], cam1: [22, 39, 1.3], fly: 6, title: 'THE EDICT · PUT UP ACROSS THE EMPIRE', labels: [[12.5, 44, 'ROMAN EMPIRE', 'big']], cities: [[12.5, 41.9, 'Rome', .6], [29.9, 40.77, 'Nicomedia (Diocletian’s capital)', 1.2], [29.9, 31.2, 'Alexandria', 1.8], [36.2, 36.2, 'Antioch', 2.2]], approx: true }),
  { at: '[SKETCH: the Roman market', type: 'sketch', src: 'a Roman market, 301 AD', B: 'L', left: { puppet: 'drinker', name: 'Customer' }, right: { puppet: 'trader', name: 'Trader' }, backdrop: c('roman_relief') },
  { at: "That's a sketch. But a Roman writer called Lactantius", type: 'quote', text: 'much blood was shed for the veriest trifles; men were afraid to expose aught to sale', who: 'Lactantius, On the Deaths of the Persecutors, ch. 7 (tr. Fletcher)', size: 72, look: 'paper' },
  big('until, after many had died, the law itself', 'The law was set aside.', { look: 'paper', size: 110, sub: 'after many had died', subAt: 'after many had died' }),
  big('Lactantius hated Diocletian', 'A hostile witness.', { look: 'black', size: 110, sub: 'but the edict didn’t last', subAt: "edict didn't last" }),
  big('A law can say what a price must be', 'A law can set a price.', { look: 'paper', size: 110, sub: 'it can’t make anyone sell at it', subAt: "It can't make anyone" }),
  big('Hold on to that. Because every few centuries', 'A law instead of the money.', { look: 'black', size: 110, label: 'HOLD ON TO THAT' }),
  loaf("We'll see it again", 'ROME · 301 AD', '100 denarii', { unit: 'the legal price of wheat', note: '…and no wheat', noteAt: 1.6, color: P.ink }),

  // ================= CHAPTER 2: CONTINENTAL
  chap('[II · NOT WORTH', 2, 'Not Worth a Continental', '1775', 'continental_1'),
  pt('Jump forward almost fifteen hundred years', 'revolution_painting', { label: ['1775', 'thirteen colonies go to war with Britain'], cam: { z0: 1.05, z1: 1.2 } }),
  pt('War is expensive. And the new Continental Congress', 'constitution', { label: ['THE CONTINENTAL CONGRESS', 'John Trumbull’s painting, finished 1819'], cam: { z0: 1.05, z1: 1.2 } }),
  { at: "It can't tax anyone", type: 'list', title: 'The Continental Congress has…', items: [{ text: 'No power to tax', at: 'a', stamp: 'NO' }, { text: 'No gold', at: 'b', stamp: 'NO' }, { text: 'Almost no silver', at: 'c', stamp: 'NO' }, { text: 'A printing press', at: 'd', color: '#F2D27A' }], cues: { a: 'tax anyone', b: 'no gold', c: 'almost no silver', d: 'a printing press' } },
  ob('So it prints money. Paper dollars, called Continentals', 'continental_1', { look: 'paper', title: 'Continental Currency', sub: 'paper dollars, printed by Congress', subAt: 'printed right across' }),
  num('At first, it works. Soldiers are paid', { label: 'CONTINENTAL DOLLARS ISSUED, 1775–79', text: '$241,500,000', size: 150, sub: 'and the states printed their own on top', subAt: 'the states print' }),
  ob('And then, of course, the British start printing fake ones', 'continental_2', { look: 'paper', title: 'Counterfeits', sub: 'the British printed fake Continentals too', stamp: 'FAKE?', stampAt: 'Counterfeit Continentals', sx: 1640, sy: 460 }),
  { at: '[SKETCH: the tavern', type: 'sketch', src: 'a tavern, 1779', B: 'L', left: { puppet: 'miner', name: 'Soldier' }, right: { puppet: 'innkeeper', name: 'Innkeeper' }, backdrop: c('revolution_painting') },
  num('By 1780, Congress itself admits', { label: 'MARCH 1780 · CONGRESS REVALUES ITS OWN MONEY', text: '40 : 1', size: 200, sub: 'paper dollars : silver dollars', subAt: 'forty to one' }),
  loaf('Forty paper dollars for what one silver dollar', 'AMERICA · 1780', '×40', { unit: 'the same loaf, in Continental dollars', size: 150 }),
  big('And soon, even that\'s too generous', 'Almost worthless.', { look: 'paper', size: 120, label: 'BY 1781', sub: 'hundreds of paper dollars to one in silver, or worse', subAt: 'stopped working' }),
  big('It leaves behind a phrase', '“Not worth a Continental.”', { look: 'black', size: 110, sub: 'American slang for more than a century', subAt: 'When something was worthless' }),
  q('And it leaves the men who wrote America\'s Constitution', '“No State shall… make any Thing but gold and silver Coin a Tender in Payment of Debts”', { look: 'paper', size: 66, sub: '— U.S. Constitution, Article I, Section 10' }),

  // ================= CHAPTER 3: ASSIGNATS
  chap("[III · THE REVOLUTION", 3, 'The Revolution’s Paper', '1790', 'assignat_1'),
  pt('A few years later, France has its own revolution', 'french_revolution', { label: ['FRANCE · 1789', 'the women’s march on Versailles, for bread'], cam: { z0: 1.05, z1: 1.2 } }),
  { at: 'But the revolutionaries have an idea', type: 'list', title: 'The plan', items: [{ text: 'Take the Church’s land', at: 'a' }, { text: 'Issue paper backed by that land', at: 'b' }, { text: 'Call them “assignats”', at: 'c', color: '#F2D27A' }], cues: { a: 'So the new government takes it', b: 'paper notes backed', c: "They're called assignats" } },
  ob('In theory, it\'s brilliant', 'assignat_1', { look: 'paper', title: 'An assignat', sub: 'every note a claim on real land', subAt: 'claim on real land' }),
  big('But printing is so much easier than selling land', 'Printing is easier.', { look: 'black', size: 120, sub: 'than selling land · and there’s a war to pay for', subAt: 'war to pay for' }),
  ph('Our video on bubbles told the story of John Law', '@bubbles/john_law', { label: ['JOHN LAW · 1720', 'France had been here before'], cam: { z0: 1.05, z1: 1.2, f0: [.5, .35], f1: [.5, .3] } }),
  chart('By the spring of 1795, an assignat is worth', { title: 'What an assignat was worth', unit: '% of the value printed on it (approximate)', xr: [1790, 1796.3], yr: [0, 100], yticks: [1, 8, 50, 100], yfmt: pct, xticks: [1790, 1792, 1794, 1796], series: [[1790, 100], [1791, 85], [1792, 60], [1793, 35], [1794, 30], [1795.3, 8], [1796.1, .8]], color: '#B3261E', draw: 3, notes: [{ x: 1795.3, y: 8, text: 'spring 1795: 8%', dy: -10, dx: -60, align: 'right' }, { x: 1796.1, y: .8, text: '1796: under 1%', dy: -190, dx: -40, align: 'right', at: 'By early 1796' }], cues: { 'By early 1796': 'By early 1796' } }),
  loaf("And the people of Paris can't afford bread", 'PARIS · 1795', '×12', { unit: 'the same loaf, in assignats (spring 1795)', size: 150, note: 'and ×100 by 1796', noteAt: 1.8 }),
  pt('In the spring of 1795, crowds invade', 'prairial_1795', { label: ['PARIS · 20 MAY 1795', 'the crowd invades the Convention'], cam: { z0: 1.05, z1: 1.25 } }),
  big('Their demand is written on their hats', '“Bread.”', { look: 'black', size: 170, sub: '“Bread, and the Constitution of 1793”', subAt: 'written on their hats' }),
  big('The assignat is abandoned in 1796', 'Abandoned.', { look: 'paper', size: 120, label: '1796', sub: 'its replacement collapses even faster', subAt: 'collapses even faster' }),
  pt('A few years later, a general takes power', 'napoleon', { label: ['NAPOLEON BONAPARTE', 'France goes back to metal'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .35], f1: [.5, .3] } }),
  { at: 'According to a famous account by the historian', type: 'quote', text: 'While I live, I will never resort to irredeemable paper.', who: 'Napoleon, as quoted by Andrew Dickson White, Fiat Money Inflation in France', size: 76, look: 'paper' },
  { at: 'Remember the loaf. Three different centuries', type: 'list', title: 'Three centuries, one ending', items: [{ text: 'Rome, 301 · a law', at: 'a' }, { text: 'America, 1780 · a printing press', at: 'a' }, { text: 'France, 1795 · paper backed by land', at: 'b' }], cues: { a: 'Three different centuries', b: 'The same ending' }, stamp: 'SAME ENDING', stampAt: 'The same ending' },
  big('Now for the most famous one of all', '1923.', { look: 'black', size: 200, label: 'THE MOST FAMOUS ONE OF ALL' }),

  // ================= CHAPTER 4: 1923
  chap('[IV · 1923', 4, '1923', 'GERMANY', 'weimar_children'),
  ph('Germany, after the First World War', 'germany_1919', { label: ['VERSAILLES · 1919', 'the peace treaty, and a bill to pay'], cam: { z0: 1.0, z1: 1.12, f0: [.5, .78], f1: [.55, .72] } }),
  { at: 'It has lost the war. It owes the winners', type: 'list', title: 'Germany, 1919–1922', items: [{ text: 'Lost the war', at: 'a' }, { text: 'Owes reparations', at: 'b' }, { text: 'Already borrowed and printed for years', at: 'c' }, { text: '1922: the mark is falling fast', at: 'd', color: '#E8C9B8' }], cues: { a: 'It has lost the war', b: 'called reparations', c: 'borrowed and printed', d: 'falling fast' } },
  chart('By 1922, the mark is falling fast', { title: 'Marks for one US dollar', unit: 'log scale · each line is 1,000× the one below · approximate', log: true, xr: [1914, 1924], yr: [1, 1e13], yticks: [4.2, 1000, 1e6, 1e9, 1e12], yfmt: v => v >= 1e12 ? '4.2 trillion' : v >= 1e9 ? '1 billion' : v >= 1e6 ? '1 million' : v >= 1000 ? '1,000' : '4.2', xticks: [1914, 1918, 1920, 1922, 1924], series: MARKS.filter(p => p[0] <= 1922.96), draw: 3, notes: [{ x: 1914.5, y: 4.2, text: '1914: 4.2', dy: -70, dx: 60 }, { x: 1922.95, y: 7600, text: 'end of 1922: 7,600', dy: -90, dx: -200 }] }),
  ph('Then, in January 1923, Germany misses a delivery', 'ruhr_troops', { label: ['THE RUHR · JANUARY 1923', 'French troops arrive'], cam: { z0: 1.05, z1: 1.2 } }),
  map('Look at this map. The Ruhr', { cam0: [5, 49, 2.2], cam1: [7, 51.2, 4.2], fly: 5, title: 'THE RUHR · OCCUPIED FROM 11 JANUARY 1923', countries: [{ name: 'Germany', at: 0, color: '#C9A227', alpha: .35 }, { name: 'France', at: 0, color: '#4E6A8A', alpha: .35 }, { name: 'Belgium', at: 0, color: '#4E6A8A', alpha: .35 }], circles: [{ at_: [7.2, 51.45], rx: 120, ry: 70, at: 'The Ruhr', note: 'the Ruhr' }], arrows: [{ from: [2.6, 48.7], to: [6.6, 51.12], at: 'send troops', color: '#4E6A8A', label: 'France', ldy: 70 }, { from: [4.35, 50.85], to: [6.72, 51.38], at: 'send troops', color: '#4E6A8A', label: 'Belgium', bow: -40, ldy: 56 }], cities: [[7.01, 51.45, 'Essen', 'Coal mines', 16, -12, 'left'], [6.77, 51.23, 'Düsseldorf', 'Coal mines', 14, 36, 'left']], cues: { 'The Ruhr': 'The Ruhr. Coal', 'send troops': 'Look at this map', 'Coal mines': 'Coal mines' }, approx: true }),
  ob('And the German government tells the workers', 'ruhr_strike', { look: 'paper', h: 800, sub: '“No! You won’t force me!” · German poster, 1923', subAt: 'Go on strike' }),
  big('With what? With money it prints', 'With money it prints.', { look: 'black', size: 120, label: 'WITH WHAT?' }),
  chart("That's the moment the German mark stops falling", { title: 'Marks for one US dollar, 1923', unit: 'log scale · approximate', log: true, xr: [1914, 1924], yr: [1, 1e13], yticks: [4.2, 1000, 1e6, 1e9, 1e12], yfmt: v => v >= 1e12 ? '1 trillion' : v >= 1e9 ? '1 billion' : v >= 1e6 ? '1 million' : v >= 1000 ? '1,000' : '4.2', xticks: [1914, 1918, 1920, 1922, 1924], series: MARKS, color: '#B3261E', draw: 3, stamp: 'COLLAPSE', stampAt: 'starts collapsing' }),
  ph('By the autumn of 1923, the government\'s central bank', 'reichsbank_print', { label: ['IN A BERLIN BANK · 1923', 'banknotes stacked to the ceiling'], cam: { z0: 1.05, z1: 1.25 } }),
  ob('The notes are printed on one side only', 'mark_note', { look: 'paper', title: 'A 100-trillion-mark note', sub: 'many were printed on one side only, to save ink and time', subAt: 'save ink' }),
  loaf("Prices aren't rising every year", 'BERLIN · 1 KG LOAF · 1923', '', { seq: [{ text: '163 marks', at: .4 }], count: { from: 163, to: 233e9, unit: 'marks', dur: 4.5 }, countAt: 1.2, runoff: true, size: 104, slide: 1400, unit: 'January → November 1923' }),
  num('At the peak, in October 1923', { label: 'OCTOBER 1923 · PRICES, IN ONE MONTH', text: '× 296', size: 190, sub: 'doubling roughly every 3.7 days', subAt: 'doubling roughly' }),
  ph('Workers are paid once a day', 'weimar_wages', { label: ['GERMANY · 1923', 'crowds at the banks: money carried out by the boxful'], cam: { z0: 1.05, z1: 1.25 } }),
  { at: '[SKETCH: the factory gate', type: 'sketch', src: 'a factory gate, 1923', B: 'L', left: { puppet: 'innkeeper', name: 'Wife' }, right: { puppet: 'miner', name: 'Worker' }, backdrop: c('weimar_wages') },
  ob('There are photographs from that year', 'weimar_children', { look: 'paper', h: 780, sub: 'children building with bundles of banknotes · Germany, 1923' }),
  big('Women lighting the kitchen stove with notes', 'Cheaper than firewood.', { look: 'black', size: 120, label: 'BURNING MONEY FOR HEAT · 1923', sub: 'paper money burned longer than the wood it could buy', subAt: 'burns longer' }),
  { at: 'And the people who are destroyed are not the reckless', type: 'list', title: 'Who lost everything', items: [{ text: 'People who saved', at: 'a' }, { text: 'Pensioners', at: 'b' }, { text: 'Anyone who’d lent money', at: 'c' }, { text: 'A lifetime of savings, gone in months', at: 'd', color: '#E8C9B8' }], cues: { a: 'People who saved', b: 'Pensioners', c: "lent money", d: 'A lifetime of savings' } },
  big('Meanwhile, anyone who\'d borrowed money', 'Debts: wiped out.', { look: 'paper', size: 110, sub: 'paid off with money worth almost nothing', subAt: 'paid off' }),
  num('By November 1923, one American dollar costs', { label: '20 NOVEMBER 1923 · ONE US DOLLAR', text: '4,200,000,000,000', size: 140, sub: 'marks', subAt: 'trillion marks' }),
  big('And then, almost overnight, it stops', 'It stops.', { look: 'black', size: 150, label: 'ALMOST OVERNIGHT' }),
  ob('On the fifteenth of November, Germany launches', 'rentenmark', { look: 'paper', title: '1 Rentenmark = 1,000,000,000,000 marks', sub: '15 November 1923 · strictly limited · note shown: a 1926 issue', stamp: 'PRINTING STOPS', stampAt: 'The printing stops' }),
  big('And it works. Prices calm down', 'It works.', { look: 'paper', size: 130, sub: 'prices calm down within weeks', subAt: 'within weeks' }),
  big('But the damage isn\'t only to money', 'Savings. Government. Banks.', { look: 'black', size: 96, sub: 'all failing at once', subAt: 'fail at once' }),
  q('Historians still argue about how much', 'How much did that fear shape what came next?', { look: 'black', size: 84, sub: 'historians still argue', subAt: 'still argue' }),
  { at: 'Remember the basket. The thief took the basket', type: 'basket', gone: true, kicker: 'REMEMBER THE BASKET', note: 'the basket was worth more', noteAt: 'The basket was worth more' },
  { at: '[SUBSCRIBE LINE', type: 'subscribe', imgs: [c('edict_stone'), c('continental_1'), c('assignat_1'), c('mark_note'), c('pengo_note')], cues: { go: 'subscribe now' } },

  // ================= CHAPTER 5: HUNGARY
  chap('[V · THE WORST', 5, 'The Worst Ever', 'HUNGARY · 1946', 'pengo_note'),
  ph('The Second World War has left Budapest in ruins', 'budapest_ruins', { label: ['BUDAPEST · 1945', 'bridges destroyed, factories stripped'], cam: { z0: 1.05, z1: 1.2 } }),
  map('You\'ve seen what happened in Germany', { cam0: [12, 50, 2], cam1: [19, 47.3, 3.4], fly: 5, title: 'HUNGARY · 1946', countries: [{ name: 'Germany', at: 0, color: '#9A8F7A', alpha: .3 }, { name: 'Hungary', at: 'multiply', color: '#B3261E', alpha: .55 }], cities: [[19.04, 47.5, 'Budapest', 'multiply']], cues: { multiply: 'Now multiply it' }, approx: true }),
  num('In Hungary in July 1946, prices are doubling', { label: 'HUNGARY · JULY 1946 · PRICES DOUBLE EVERY', text: '15 hours', size: 190 }),
  big('Fifteen hours. Go to sleep, wake up', 'Go to sleep. Wake up.', { look: 'black', size: 110, sub: 'breakfast costs double', subAt: 'your breakfast has doubled' }),
  big('It\'s the fastest inflation ever recorded', 'The fastest ever recorded.', { look: 'paper', size: 110, label: 'ANYWHERE' }),
  { at: 'The government prints bigger and bigger notes', type: 'list', title: 'Bigger and bigger notes', items: [{ text: '1,000,000 pengő', at: 'a' }, { text: '1,000,000,000 pengő', at: 'b' }, { text: '…', at: 'b' }], cues: { a: 'A million', b: 'A billion' } },
  big('And then the largest-denomination banknote', 'The largest note ever issued.', { look: 'black', size: 110, label: 'HUNGARY · 1946', sub: 'one hundred quintillion pengő', subAt: 'One hundred quintillion' }),
  { at: 'A one followed by twenty zeros', type: 'zeros', text: '100,000,000,000,000,000,000', label: 'A ONE FOLLOWED BY TWENTY ZEROS', dur: 2.6 },
  ob('It wasn\'t even the biggest one they printed', 'pengo_sextillion', { look: 'paper', title: 'One sextillion pengő', sub: 'printed, but never issued', stamp: 'NEVER ISSUED', stampAt: 'never issued' }),
  loaf('The tag on the loaf?', 'BUDAPEST · JULY 1946', '', { seq: [{ text: '?,???,???,???,???,???,???,??? pengő', at: .3 }], runoff: true, size: 96, slide: 1200, unit: 'a number nobody could read out loud' }),
  { at: 'On the first of August 1946, Hungary gives up', type: 'zeros', text: '400,000,000,000,000,000,000,000,000,000', label: '1 AUGUST 1946 · PENGŐ FOR ONE FORINT', dur: 3, go: 'four hundred octillion', cues: { 'four hundred octillion': 'four hundred octillion' } },
  big('Every pengő in the country', 'All of it.', { look: 'black', size: 150, sub: 'worth less than a single coin', subAt: 'less than a single coin' }),

  // ================= CHAPTER 6: THE 1970s
  chap('[VI · THE GREAT', 6, 'The Great Inflation', '1970s', '@gold/gas_line'),
  big('Hyperinflation is rare', 'Hyperinflation is rare.', { look: 'paper', size: 110, sub: 'a war · a collapse · a government that’s lost control', subAt: 'It needs a war' }),
  big('But inflation doesn\'t have to be a disaster', 'It just goes on.', { look: 'black', size: 120, sub: 'America · Britain · Australia · the 1970s', subAt: 'Britain and Australia' }),
  ph('It starts in Washington', '@gold/nixon', { label: ['PRESIDENT NIXON', 'a televised address from the White House'], cam: { z0: 1.05, z1: 1.2 } }),
  { at: 'Our video on gold covered half of that speech', type: 'split', q: 'One speech, two halves', left: { title: 'IN OUR GOLD VIDEO', color: '#8E6F12', items: ['the dollar’s link to gold', 'cut'], at: "dollar's link to gold" }, right: { title: 'THIS VIDEO', color: '#B3261E', items: ['a freeze on wages and prices', 'the whole country · 90 days'], at: 'A freeze' } },
  big('Remember Diocletian?', 'Remember Diocletian?', { look: 'black', size: 120 }),
  { at: 'At first, the freeze is popular', type: 'list', title: 'The freeze, 1971–73', items: [{ text: 'Popular. Inflation slows.', at: 'a' }, { text: 'Loosened. Tightened.', at: 'b' }, { text: '1973: frozen again', at: 'c' }], cues: { a: 'Inflation slows', b: 'tightened again', c: 'another freeze' } },
  { at: "Farmers who can't sell at the frozen price", type: 'list', title: 'America, 1973', items: [{ text: 'Farmers destroy baby chicks rather than sell at a loss', at: 'a' }, { text: 'Cattle kept off the market', at: 'b' }, { text: 'Meat counters run empty', at: 'c', stamp: 'EMPTY' }], cues: { a: 'destroy baby chicks', b: 'keep cattle off', c: 'Meat counters' } },
  ph('And then the world changes. In October 1973', 'oil_1973', { label: ['OCTOBER 1973', 'the oil embargo'], cam: { z0: 1.05, z1: 1.2 } }),
  num('The price of oil roughly quadruples', { label: 'THE PRICE OF OIL · 1973–74', text: '×4', size: 220, sub: 'in a few months', subAt: 'in a few months' }),
  ph('Petrol queues. Fuel rationing', '@gold/gas_line', { label: ['1973–74', 'petrol queues and rationing'], cam: { z0: 1.05, z1: 1.2 } }),
  { at: "Here's the trap. Prices rise", type: 'list', title: 'The wage-price spiral', items: [{ text: 'Prices rise', at: 'a' }, { text: 'Workers ask for higher wages', at: 'b' }, { text: 'Companies pay, then raise prices', at: 'c' }, { text: 'Workers ask for more…', at: 'd', color: '#E8C9B8' }], cues: { a: "Here's the trap", b: 'higher wages', c: 'raise their prices', d: 'ask for more' } },
  big('And once everyone expects inflation', 'It feeds itself.', { look: 'black', size: 120, label: 'ONCE EVERYONE EXPECTS IT' }),
  { at: '[SKETCH: the corner shop, 1974', type: 'sketch', src: 'a corner shop, 1974', B: 'L', left: { puppet: 'mate', name: 'Shopper' }, right: { puppet: 'seller', name: 'Grocer' }, backdrop: c('supermarket_70s') },
  chart('In Britain, inflation peaks at almost twenty-seven', { title: 'Inflation, 1970–1983', unit: '% a year (approximate; UK peak month marked)', xr: [1970, 1984], yr: [0, 30], yticks: [5, 10, 20, 27], yfmt: pct, xticks: [1970, 1975, 1980], series: UK, color: '#B3261E', label: 'Britain', draw: 3, notes: [{ x: 1975.6, y: 26.9, text: 'Aug 1975: 26.9%', dy: 20, dx: 230 }], more: [{ series: AU, color: '#3E6B48', label: 'Australia', at: 'In Australia' }, { series: US.filter(p => p[0] >= 1970 && p[0] <= 1983), color: '#8E6F12', label: 'America', at: 'In America, it comes in waves' }], cues: { 'In Australia': "In Australia, it's about", 'In America, it comes in waves': 'In America, it comes in waves' } }),
  loaf('Over the decade from 1972 to 1982', 'AMERICA · 1972 → 1982', '×2.3', { unit: 'the same loaf, ten years later', size: 150, note: 'prices more than doubled', noteAt: 1.4 }),
  big('By the end of the decade, Americans', 'Can it be stopped?', { look: 'black', size: 120 }),
  big('Which is when someone decides to stop it', 'Whatever it costs.', { look: 'paper', size: 120 }),

  // ================= CHAPTER 7: VOLCKER
  chap('[VII · THE MAN', 7, 'The Man Who Broke It', '1979', '@gold/volcker'),
  ph('August 1979. A new chairman', '@gold/volcker', { label: ['PAUL VOLCKER', 'Federal Reserve chairman, 1979–1987'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .4], f1: [.5, .35] } }),
  { at: 'Six foot seven. Cheap cigars', type: 'list', title: 'Paul Volcker', items: [{ text: 'Six foot seven', at: 'a' }, { text: 'Cheap cigars', at: 'b' }, { text: 'One idea', at: 'c', color: '#F2D27A' }], cues: { a: 'Six foot seven', b: 'Cheap cigars', c: 'one idea' } },
  big('Inflation is a problem of too much money', 'Make money scarce.', { look: 'black', size: 120, sub: 'even if it hurts', subAt: 'Even if it hurts' }),
  ph('In October 1979, the Fed changes the way it works', '@bitcoin/eccles', { label: ['6 OCTOBER 1979', 'limit the money · let rates go where they go'], cam: { z0: 1.1, z1: 1.25, f0: [.5, .5], f1: [.55, .45] } }),
  chart('It takes them very high', { title: 'US inflation, 1965–1990', unit: '% a year (approximate; peak month marked)', xr: [1965, 1990.5], yr: [0, 16], yticks: [2, 5, 10, 14.8], yfmt: pct, xticks: [1965, 1970, 1975, 1980, 1985, 1990], series: US.filter(p => p[0] <= 1980.2), color: '#B3261E', draw: 3, notes: [{ x: 1980.2, y: 14.8, text: 'March 1980: 14.8%', dy: 20, dx: 260, at: 'fourteen point eight' }], cues: { 'fourteen point eight': 'fourteen point eight' } }),
  chart('So Volcker keeps squeezing', { title: 'The Fed’s key interest rate', unit: '% (approximate)', xr: [1977, 1986], yr: [0, 22], yticks: [5, 10, 20], yfmt: pct, xticks: [1977, 1979, 1981, 1983, 1985], series: [[1977, 4.7], [1978, 7.9], [1979, 11.2], [1980.3, 17.6], [1980.6, 9], [1980.95, 18.9], [1981.5, 19.1], [1982, 13.2], [1982.9, 8.9], [1984, 10.2], [1985.5, 7.9]], color: '#8E2A1E', draw: 3, notes: [{ x: 1981.5, y: 19.1, text: '1981: about 20%', dy: 20, dx: 230 }], stamp: 'PRIME RATE 21.5%', stampAt: 'twenty-one and a half' }),
  { at: '[SKETCH: the building site', type: 'sketch', src: 'a building site, 1981', B: 'L', left: { puppet: 'investor29', name: 'Builder' }, right: { puppet: 'banker', name: 'Banker' }, backdrop: c('houses_1980') },
  num("It's brutal. America falls into recession", { label: 'US UNEMPLOYMENT · END OF 1982', text: '10.8%', size: 200, sub: 'two recessions in three years', subAt: 'into another one' }),
  { at: 'And people are furious', type: 'list', title: 'Mail to the Federal Reserve', items: [{ text: 'Builders: pieces of wood', at: 'a' }, { text: 'Car dealers: keys (some in coffins)', at: 'b' }, { text: 'Farmers: tractors, outside the Fed', at: 'c' }], cues: { a: 'pieces of wood', b: 'Car dealers', c: 'tractors' } },
  big('Volcker doesn\'t move', 'He doesn’t move.', { look: 'black', size: 130 }),
  chart('And it works. By 1983, inflation is down', { title: 'US inflation, 1965–1990', unit: '% a year (approximate; peak month marked)', xr: [1965, 1990.5], yr: [0, 16], yticks: [2, 5, 10, 14.8], yfmt: pct, xticks: [1965, 1970, 1975, 1980, 1985, 1990], series: US, color: '#B3261E', draw: 3, notes: [{ x: 1980.2, y: 14.8, text: '14.8%', dy: -60, dx: 0, at: .3 }, { x: 1983, y: 3.2, text: '1983: about 3%', dy: 70, dx: 40, align: 'left' }] }),
  { at: 'It cost two recessions and millions of jobs', type: 'list', title: 'The lesson central banks learned', items: [{ text: 'Be independent', at: 'a' }, { text: 'Act early', at: 'b' }, { text: 'Tell people what you’re aiming for', at: 'c' }], cues: { a: 'Be independent', b: 'Act early', c: "what you're aiming for" } },
  big('That\'s where the two percent target', '2%', { look: 'paper', size: 220, label: 'WHERE THE TARGET COMES FROM' }),
  big('Remember the loaf. For a generation', 'For a generation: quiet.', { look: 'paper', size: 110, sub: 'but not everywhere', subAt: 'But not everywhere' }),

  // ================= CHAPTER 8: ZIMBABWE
  chap('[VIII · THE HUNDRED', 8, 'A Hundred Trillion Dollars', 'ZIMBABWE · 2008', 'zim_100t'),
  map('Zimbabwe. Once one of the most productive', { cam0: [25, -5, 1.4], cam1: [30, -19, 3.2], fly: 5, title: 'ZIMBABWE', countries: [{ name: 'Zimbabwe', at: 1, color: '#B3261E', alpha: .55 }], cities: [[31.05, -17.83, 'Harare', 2]], approx: true }),
  { at: 'Then, in the 2000s, the government seizes', type: 'list', title: 'Zimbabwe, 2000s', items: [{ text: 'Commercial farms seized', at: 'a' }, { text: 'Food production falls', at: 'b' }, { text: 'Exports dry up', at: 'c' }], cues: { a: 'seizes thousands', b: 'Food production', c: 'Exports dry up' } },
  big('It prints.', 'It prints.', { look: 'black', size: 160 }),
  big('By 2008, Zimbabwe\'s inflation is so high', 'The official figures stop making sense.', { look: 'black', size: 96, label: 'ZIMBABWE · 2008' }),
  num('One estimate puts it, for the month of November', { label: 'NOVEMBER 2008 · ONE ESTIMATE, FOR ONE MONTH', text: '79,600,000,000%', size: 150, sub: 'prices doubling roughly every day', subAt: 'doubling roughly every day' }),
  loaf('In March 2008, a loaf of bread costs', 'HARARE · MARCH 2008', 'Z$10,000,000', { unit: 'one loaf of bread', note: '…before prices really took off', noteAt: 'really take off', cues: { 'really take off': 'really take off' } }),
  ob('Shops change prices several times a day', 'zim_notes', { look: 'black', h: 560, title: 'Bigger notes, faster', sub: 'Zimbabwe notes and bearer cheques, 2006–08 · reduced size', subAt: 'Shelves stand empty' }),
  ob('And in January 2009, the central bank issues', 'zim_100t', { look: 'black', h: 500, title: 'One hundred trillion dollars', sub: 'issued 16 January 2009 · shown at reduced size', subAt: 'One hundred trillion', stamp: 'SPECIMEN', stampAt: .9, sx: 1180, sy: 600, ssize: 90 }),
  big("It's the biggest number on any banknote", 'Since Hungary, 1946.', { look: 'paper', size: 110, label: 'THE BIGGEST NUMBER ON ANY BANKNOTE' }),
  ph('Within months, Zimbabwe effectively gives up', 'zim_usd', { label: ['2009', 'US dollars and South African rand instead'], cam: { z0: 1.05, z1: 1.2 } }),
  { at: 'At a rate of thirty-five quadrillion', type: 'zeros', text: 'Z$35,000,000,000,000,000 = US$1', label: '2015 · THE FINAL SWAP', dur: 2.6, look: 'paper', color: '#8E2A1E' },
  { at: 'Remember the emperor? Zimbabwe tried price controls', type: 'list', title: 'Zimbabwe, 2007', items: [{ text: 'Shops ordered to cut prices by half', at: 'a' }, { text: 'Within weeks: bare shelves', at: 'b', stamp: 'EMPTY' }], cues: { a: 'cut their prices in half', b: 'shelves were bare' } },
  big('A law instead of the money. Again', 'A law instead of the money.', { look: 'black', size: 110, sub: 'again', subAt: 'Again' }),

  // ================= CHAPTER 9: 2021–23
  chap('[IX · IT CAME', 9, 'It Came Back', '2021–2023', 'supermarket_2022'),
  big('For decades, people in rich countries', 'History?', { look: 'paper', size: 150, sub: 'something from the 1970s, or other countries', subAt: 'Something that happened' }),
  big('Then came 2020', '2020.', { look: 'black', size: 200 }),
  { at: 'A pandemic shuts down the world', type: 'list', title: '2020', items: [{ text: 'Governments spend to keep people afloat', at: 'a' }, { text: 'Interest rates near zero', at: 'b' }, { text: 'Money created on a huge scale', at: 'c' }], cues: { a: 'Governments spend', b: 'almost zero', c: 'create money' } },
  big('Then the world reopens', 'Everyone buys at once.', { look: 'paper', size: 110, label: '2021 · THE WORLD REOPENS', sub: 'factories, ports and shipping can’t keep up', subAt: "can't keep up" }),
  big('And in February 2022, Russia invades Ukraine', 'Gas. Oil. Food.', { look: 'black', size: 150, label: 'FEBRUARY 2022 · RUSSIA INVADES UKRAINE', sub: 'prices shoot up', subAt: 'shoot up' }),
  ph('You probably remember what happened next', 'supermarket_2022', { label: ['2022', 'the chapter you lived through'], cam: { z0: 1.05, z1: 1.2 } }),
  chart('In June 2022, inflation in America hits', { title: 'Inflation, 2020–2023', unit: '% a year (approximate; peaks marked)', xr: [2020, 2024.1], yr: [-1, 12], yticks: [0, 2, 7.8, 9.1, 11.1], yfmt: pct, xticks: [2020, 2021, 2022, 2023, 2024], series: US20, color: '#8E6F12', label: 'America', draw: 2.4, hline: 2, notes: [{ x: 2022.45, y: 9.1, text: 'June 2022: 9.1%', dy: -60, dx: -150 }], more: [{ series: UK20, color: '#B3261E', label: 'Britain', at: 'In October 2022, Britain' }, { series: AU20, color: '#3E6B48', label: 'Australia', at: 'In Australia, by the end' }], cues: { 'In October 2022, Britain': 'In October 2022, Britain', 'In Australia, by the end': 'In Australia, by the end' } }),
  loaf('The loaf you bought every week', 'AMERICA · JUNE 2022', '', { seq: [{ text: '+9.1%', at: .3 }], unit: 'US prices in a year, to June 2022', note: 'the loaf · the petrol · the electricity bill', noteAt: 'The petrol', cues: { 'The petrol': 'The petrol' } }),
  big('And remember the emperor\'s idea?', 'The emperor’s idea, again?', { look: 'black', size: 110 }),
  big('Politicians in several countries debated price caps', 'Britain caps the price of energy.', { look: 'paper', size: 96, label: 'BRITAIN · 2022', sub: 'the government pays suppliers the difference', subAt: 'paid suppliers' }),
  { at: 'Supporters said it protected', type: 'split', q: 'Britain’s energy price guarantee, 2022', left: { title: 'SUPPORTERS', color: '#4E7A5A', items: ['protected families', 'from a shock nobody caused'], at: 'Supporters said' }, right: { title: 'CRITICS', color: '#B3261E', items: ['expensive', 'kept demand high'], at: 'Critics said' } },
  big('But the main weapon was the one Volcker used', 'Interest rates.', { look: 'black', size: 140, label: 'THE MAIN WEAPON' }),
  { at: 'Between 2022 and 2023, the central banks', type: 'list', title: 'Rates at their peak, 2023', items: [{ text: 'The fastest rises in a generation', at: .6, color: '#E8C9B8' }, { text: 'Federal Reserve · 5.25–5.50%', at: 'a' }, { text: 'Bank of England · 5.25%', at: 'b' }, { text: 'Reserve Bank of Australia · 4.35%', at: 'c' }], cues: { a: 'The Fed to above', b: 'The Bank of England', c: "Australia's central bank" } },
  big('Mortgages jump. House prices wobble', 'Slowly, inflation falls.', { look: 'paper', size: 110, sub: 'mortgages jump · house prices wobble', subAt: 'Mortgages jump' }),
  big('Not to zero. Prices didn\'t go back down', 'Prices didn’t come back down.', { look: 'black', size: 100, sub: 'they just stopped rising quite so fast', subAt: 'stopped rising' }),

  // ================= CHAPTER 10: 2026
  chap('[X · 2026', 10, '2026', 'NOW', '@bitcoin/eccles'),
  num('In 2026, inflation in America is still well above', { label: 'US INFLATION · NOVEMBER 2026', text: '3.7%', size: 220, sub: 'the target is 2%', subAt: 'three point seven' }),
  tk('The Fed has a new chairman, Kevin Warsh', '2026 · THE FEDERAL RESERVE', [{ text: 'MAY: KEVIN WARSH BECOMES CHAIR', at: 'a' }, { text: '16 SEP: RATES UP · 3.75–4.00%', at: 'b' }, { text: '9 DEC: RATES UP · 4.00–4.25%', at: 'c' }, { text: 'FORECASTS: MORE RISES IN 2027', at: 'd' }], { hl: 2, cues: { a: 'Kevin Warsh', b: 'In September', c: 'again in December', d: 'more rises in 2027' } }),
  { at: 'Why? Supporters of the rises say', type: 'list', title: 'For the rises', items: [{ text: 'Inflation above target for 5+ years', at: 'a' }, { text: 'The 1970s lesson: act early', at: 'b' }, { text: 'Before people expect it to last', at: 'c' }], cues: { a: 'above target for', b: 'act early', c: 'start expecting' } },
  { at: 'Critics say higher rates make mortgages', type: 'list', title: 'Against', items: [{ text: 'Dearer mortgages and loans', at: 'a' }, { text: 'Risk of a recession', at: 'b' }, { text: 'Oil and war: causes rates can’t fix', at: 'c' }], cues: { a: 'more expensive', b: 'risk a recession', c: "can't fix" } },
  ph('Both sides are arguing about the same thing Volcker', '@gold/volcker', { cam: { z0: 1.15, z1: 1.3, f0: [.5, .4], f1: [.5, .35] }, cap: 'how much pain now, for the value of money later?' }),
  q('Nobody knows how this chapter ends', 'How does this chapter end?', { look: 'black', size: 110, sub: 'a history channel, not a forecast', subAt: 'not a forecast' }),
  loaf("But here's the loaf. Today, in America", 'AMERICA · WHITE BREAD, PER POUND', '', { seq: [{ text: '$1.88', at: 'a' }, { text: '1980: about 50¢', at: 'b' }], unit: 'US average price · BLS', cues: { a: 'a dollar eighty-eight', b: 'In 1980' } }),
  big('Same bread. Different money', 'Same bread. Different money.', { look: 'black', size: 110 }),

  // ================= CLOSE
  { at: 'Go back to the basket. Berlin, 1923', type: 'basket', gone: true, kicker: 'BERLIN · 1923 · A STORY' },
  big('Whether or not that story really happened', 'Because it says something true.', { look: 'paper', size: 100, label: 'TOLD FOR MORE THAN A HUNDRED YEARS' }),
  big('Money only works while people believe in it', 'Money is a promise.', { look: 'black', size: 120, sub: 'that tomorrow it buys roughly what it buys today', subAt: "still buy roughly" }),
  { at: 'Diocletian tried to keep the promise with a law', type: 'list', title: 'How the promise breaks', items: [{ text: 'Rome · a law', at: 'a' }, { text: 'Congress · the printing press', at: 'b' }, { text: 'France · land, then printing', at: 'c' }, { text: 'Germany and Hungary · all at once', at: 'd' }, { text: 'Volcker · what it costs to win it back', at: 'e', color: '#F2D27A' }], cues: { a: 'with a law', b: 'printed it into nothing', c: 'backed it with land', d: 'Germany and Hungary', e: 'Volcker showed' } },
  big('Inflation is how a promise slowly breaks', 'How a promise slowly breaks.', { look: 'black', size: 100, sub: 'and, once in a while, all at once', subAt: 'all at once' }),
  ob('The money in your wallet is still designed to lose value', 'banknotes_modern', { look: 'black', title: 'Slowly. On purpose.', sub: 'the question is only ever how fast', subAt: 'how fast' }),
  loaf('Remember the loaf.', 'EVERY CHAPTER', '', { seq: [{ text: '100 denarii', at: .2 }, { text: '×40', at: .7 }, { text: '233,000,000,000 marks', at: 1.2 }, { text: 'Z$10,000,000', at: 1.7 }, { text: '$1.88', at: 2.2 }], unit: 'the same loaf' }),
  { at: '[END SCREEN', type: 'endscreen', img: bt('satoshi_statue'), title: 'The ENTIRE History of BITCOIN', line: 'In 2008, someone decided the answer was money no government could print.', question: 'What price shocked you most this year? One word.', qAt: 'And in the comments', cues: { 'And in the comments': 'And in the comments' } },
];

// open loops: the basket (cold open → chapter 4 payoff), the emperor's law (chapter 1 → 1971, 2007, 2022)
const LOOPS = [
  { from: 'Remember the loaf. The bread never changes', to: 'Remember the basket. The thief took the basket', text: 'the basket', img: c('weimar_children') },
];

// cue normaliser (as in the Bitcoin film): phrase-valued at/*At/go keys become cues; numbers stay numbers
for (const sh of SHOTS) {
  sh.cues = sh.cues || {};
  for (const k of Object.keys(sh)) if ((k.endsWith('At') || k === 'go') && typeof sh[k] === 'string' && !(sh[k] in sh.cues)) sh.cues[sh[k]] = sh[k];
  const walk = o => { if (!o || typeof o !== 'object') return; for (const it of Array.isArray(o) ? o : Object.values(o)) if (it && typeof it === 'object') { if (typeof it.at === 'string' && !(it.at in sh.cues)) sh.cues[it.at] = it.at; walk(it); } };
  for (const k of ['items', 'lines', 'seq', 'notes', 'nodes', 'more', 'left', 'right', 'countries', 'arrows', 'circles']) walk(sh[k]);
  for (const [k, v] of Object.entries(sh.cues)) if (typeof v === 'number') { sh[k] = v; delete sh.cues[k]; } else if (sh[k] === undefined) sh[k] = k;
}
