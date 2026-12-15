// Bitcoin: The ENTIRE History of BITCOIN. Every shot anchored to a phrase of series/05_VOICEOVER_BITCOIN.md.
const c = s => '@bitcoin/' + s, b = s => '@bubbles/' + s, gg = s => '@gold/' + s;
const ph = (at, img, o = {}) => ({ at, type: 'photo', img: c(img), ...o });
const ob = (at, img, o = {}) => ({ at, type: 'object', img: c(img), ...o });
const dc = (at, img, o = {}) => ({ at, type: 'doc', img: c(img), h: 900, ...o });
const q = (at, text, o = {}) => ({ at, type: 'question', text, ...o });
const big = (at, text, o = {}) => ({ at, type: 'big', text, ...o });
const num = (at, o) => ({ at, type: 'number', ...o });
const chap = (at, n, title, place, img, o = {}) => ({ at, type: 'card', n, num: n, of: 9, title, place, img: img && c(img), ...o });
const map = (at, o) => ({ at, type: 'map', ...o });
const chart = (at, o) => ({ at, type: 'chart', ...o });
const meterAt = (at, stage, o = {}) => ({ at, type: 'meter', stage, ...o });
const tk = (at, date, lines, o = {}) => ({ at, type: 'ticker', date, lines, ...o });
const pz = (at, v, from, when, price, o = {}) => ({ at, type: 'pizza', v, from, when, price, ...o });   // the pizza counter
const OPTS = { footer: 'Education, not financial advice.' };

// bitcoin's price, key points only (US$, approximate; 2026 shown by its known points only)
const BTC = [[2010.39, .0041], [2010.55, .08], [2011.1, 1], [2011.44, 31], [2011.9, 2.2], [2012.5, 7], [2013.0, 13], [2013.27, 230], [2013.32, 70], [2013.75, 125], [2013.91, 1150], [2014.15, 560], [2014.5, 640], [2015.04, 172], [2015.9, 430], [2016.5, 670], [2017.0, 1000], [2017.4, 2500], [2017.7, 4300], [2017.96, 19700], [2018.1, 6900], [2018.5, 6300], [2018.96, 3200], [2019.5, 12000], [2019.95, 7200], [2020.2, 3900], [2020.6, 11000], [2020.99, 29000], [2021.29, 64000], [2021.55, 30000], [2021.86, 69000], [2022.45, 19000], [2022.89, 15500], [2023.3, 30000], [2023.95, 42000], [2024.2, 73000], [2024.6, 58000], [2024.93, 100000], [2025.27, 77000], [2025.55, 118000], [2025.76, 126000], [2025.99, 87500], [2026.93, 40800], [2026.95, 47700]];
const upto = x => BTC.filter(p => p[0] <= x + 1e-6);
const usd = v => v >= 1e9 ? '$' + (v / 1e9).toFixed(2) + ' billion' : v >= 1e6 ? '$' + (v >= 1e8 ? Math.round(v / 1e6) : (v / 1e6).toFixed(1)) + ' million' : '$' + Math.round(v).toLocaleString('en-US');
const LOGY = { log: true, yr: [.002, 250000], yticks: [.01, 1, 100, 10000, 100000], yfmt: v => v < 1 ? Math.round(v * 100) + '¢' : '$' + v.toLocaleString('en-US') };

// ---- custom shots for this film
SHOT.pizza = (t, d, p, ctx) => { // two pizza boxes and a price tag: what those 10,000 coins are worth now
  look('paper', ctx.f); txt('REMEMBER THE PIZZA', W / 2, 120, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  const k = ease(t, .1, .5), bx = 600, by = 600;
  X.save(); X.globalAlpha = k;
  for (let i = 1; i >= 0; i--) { const y = by + i * 70 - 60, w = 560, h = 70; // two boxes, stacked
    X.save(); X.translate(bx + i * 14, y); X.rotate(-.02 + i * .03); X.fillStyle = '#D8C29A'; X.strokeStyle = P.ink; X.lineWidth = 4;
    X.beginPath(); X.moveTo(-w / 2, -h / 2); X.lineTo(w / 2, -h / 2); X.lineTo(w / 2 - 20, h / 2); X.lineTo(-w / 2 + 20, h / 2); X.closePath(); X.fill(); X.stroke();
    X.fillStyle = '#C9B184'; X.beginPath(); X.moveTo(-w / 2, -h / 2); X.lineTo(-w / 2 + 70, -h / 2 - 200); X.lineTo(w / 2 - 70, -h / 2 - 200); X.lineTo(w / 2, -h / 2); X.closePath(); if (i === 0) { X.fill(); X.stroke(); txt('PIZZA', 0, -h / 2 - 85, F.hand(84), '#8E2A1E', 'center'); txt('× 2', 150, -h / 2 - 30, F.hand(48), P.shadow, 'center'); } X.restore(); }
  // steam
  X.strokeStyle = 'rgba(90,70,50,.35)'; X.lineWidth = 4; for (let s = 0; s < 3; s++) { X.beginPath(); for (let u = 0; u <= 1; u += .05) { const x = bx - 120 + s * 120 + Math.sin(u * 9 + t * 2 + s) * 14, y = by - 330 - u * 160; u ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); }
  X.restore();
  // the string and the tag
  const go = at(ctx, p, 'go', .6), u = eOut(clamp((t - go) / (p.dur || 1.8))), lo = Math.log(Math.max(1, p.from || 1)), hi = Math.log(p.v), v = Math.exp(lerp(lo, hi, u));
  const tx = 1330, ty = 520, sw = Math.sin(t * 1.4) * .025;
  inkSeg(bx + 240, by - 70, tx - 300, ty - 60, 3, P.shadow, k, ctx.f, 4);
  X.save(); X.translate(tx, ty); X.rotate(-.06 + sw); card(-330, -170, 660, 340, '#F4EBD6', 8, true, 0); X.strokeStyle = P.ink; X.lineWidth = 3; X.beginPath(); X.arc(-290, -130, 14, 0, 7); X.stroke();
  txt(p.when || '', 0, -95, F.mono(30, 1), P.shadow, 'center');
  const up = !(p.from > p.v), col = p.from === undefined || p.from === 0 ? P.ink : up ? '#3E6B48' : '#B3261E';
  const s = u >= 1 && p.text ? p.text : usd(v); X.font = F.serif(96, 900); let fs = 96; while (X.measureText(s).width > 600 && fs > 54) { fs -= 4; X.font = F.serif(fs, 900); }
  txt(s, 0, 30, F.serif(fs, 900), col, 'center');
  if (p.from) txt(up ? '▲' : '▼', 300, -100, F.serif(44, 900), col, 'center', ease(t, go + .3, .3));
  txt('10,000 BTC × ' + (p.price || ''), 0, 120, F.mono(30, 1), P.shadow, 'center', ease(t, go + .4, .4));
  X.restore();
  if (p.note) txt(p.note, W / 2, H - 120, F.hand(54), '#8E2A1E', 'center', ease(t, at(ctx, p, 'noteAt', go + 1.8), .5));
  if (p.stamp) stamp(p.stamp, 1560, 830, t - at(ctx, p, 'stampAt', go + 2), { size: 70, color: '#C4362B', rot: .07 });
  dust(t, 30, ctx.seed, false);
};
SHOT.post = (t, d, p, ctx) => { // an old forum post, typed out (the words are the poster's own, as published)
  look('paper', ctx.f); const x = 260, y = 230, w = W - 520, h = 600;
  card(x, y, w, h, '#F7F2E6', 12, true, -.004); X.save(); X.fillStyle = '#D9D2BE'; X.fillRect(x + 6, y + 6, w - 12, 90); X.restore();
  txt(p.title || '', x + 40, y + 64, F.serif(44, 700), P.ink, 'left', ease(t, .1, .3));
  txt(p.by || '', x + 40, y + 150, F.mono(28, 1), P.shadow, 'left', ease(t, .3, .3)); inkSeg(x + 40, y + 180, x + w - 40, y + 180, 2, 'rgba(58,46,34,.4)', ease(t, .3, .4), ctx.f, 3);
  const go = at(ctx, p, 'go', .8), pr = clamp((t - go) / (p.dur || 4)), fs = p.text.length < 40 ? 84 : 52, ls = wrap(p.text, F.type(fs), w - 120); let n = Math.floor(pr * p.text.length), off = 0;
  ls.forEach((l, i) => { const show = l.slice(0, Math.max(0, n - off)); off += l.length + 1; const yy = y + (fs > 52 ? 330 : 270) + i * fs * 1.38; txt(show, x + 60, yy, F.type(fs), '#2A2A2A'); if (pr < 1 && show.length < l.length && show.length > 0 && Math.sin(t * 10) > 0) { X.font = F.type(fs); txt('▌', x + 66 + X.measureText(show).width, yy, F.type(fs), '#2A2A2A'); } });
  if (p.src) txt(p.src, x + w, y + h + 50, F.mono(22), P.shadow, 'right', .75);
  if (p.stamp) stamp(p.stamp, x + w - 220, y + h - 60, t - at(ctx, p, 'stampAt', go + (p.dur || 4) + .4), { size: 56, color: '#C4362B', rot: .06 });
};
SHOT.chain = (t, d, p, ctx) => { // a public ledger, copied everywhere; blocks; the mining race
  look('paper', ctx.f); const aCopy = at(ctx, p, 'copy', .8), aBlock = at(ctx, p, 'block', 3), aRace = at(ctx, p, 'race', 5), aWin = at(ctx, p, 'win', 7.5), aChain = at(ctx, p, 'chain', 9.5);
  txt(t < aBlock ? 'ONE LEDGER · THOUSANDS OF COPIES' : t < aChain ? 'A NEW BLOCK EVERY FEW MINUTES' : 'THE BLOCKCHAIN', W / 2, 110, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  const win = 6, cols = 6, rows = 2;
  for (let i = 0; i < cols * rows; i++) { const k = ease(t, aCopy + i * .12, .4); if (k <= 0) continue; const x = 260 + (i % cols) * 280, y = 230 + Math.floor(i / cols) * 190;
    const racing = t > aRace && t < aWin + .6, won = t >= aWin && i === win;
    X.save(); X.globalAlpha = k; X.fillStyle = won ? '#DCE6C9' : '#E9E0CA'; X.strokeStyle = won ? '#3E6B48' : P.ink; X.lineWidth = won ? 6 : 3; X.fillRect(x - 100, y - 60, 200, 120); X.strokeRect(x - 100, y - 60, 200, 120);
    if (racing && !won) { X.font = F.mono(22); X.fillStyle = 'rgba(58,46,34,.75)'; X.textAlign = 'center'; const r = Math.floor(t * 20 + i * 7); X.fillText(((r * 2654435761) >>> 0).toString(16).slice(0, 8), x, y + 8); }
    else for (let l = 0; l < 4; l++) { X.fillStyle = 'rgba(58,46,34,.55)'; X.fillRect(x - 80, y - 38 + l * 24, 160 - ((l * 37 + 11) % 50), 8); }
    X.fillStyle = P.ink; X.fillRect(x - 30, y + 60, 60, 12); X.restore();
    if (won) { txt('+ new coins', x, y - 82, F.hand(46), '#3E6B48', 'center', ease(t, aWin + .2, .3)); stamp('SOLVED', x, y, t - aWin - .1, { size: 34, color: '#3E6B48', rot: -.08 }); } }
  // the chain of blocks
  const nb = t < aBlock ? 0 : Math.min(7, 3 + Math.floor((t - aBlock) / 1.6) + (t > aWin ? 1 : 0));
  for (let i = 0; i < nb; i++) { const x = 300 + i * 220, y = 820, k = ease(t, aBlock + i * .15, .4), last = i === nb - 1 && t > aWin;
    X.save(); X.globalAlpha = k; X.fillStyle = last ? '#F2D27A' : '#D9C9A3'; X.strokeStyle = P.ink; X.lineWidth = 4; X.fillRect(x - 80, y - 70, 160, 140); X.strokeRect(x - 80, y - 70, 160, 140);
    txt('#' + (i + 1), x, y - 30, F.mono(26, 1), P.shadow, 'center'); for (let l = 0; l < 3; l++) { X.fillStyle = 'rgba(58,46,34,.5)'; X.fillRect(x - 60, y - 5 + l * 20, 120 - l * 22, 7); }
    if (i) inkSeg(x - 140, y, x - 80, y, 6, P.ink, k, ctx.f, i + 3); X.restore(); }
  if (t > aChain) txt('each block locked to the one before', W / 2, H - 50, F.hand(50), '#8E2A1E', 'center', ease(t, aChain + .3, .5));
};
SHOT.halving = (t, d, p, ctx) => { // the new-coin reward halves about every four years
  look('paper', ctx.f); txt(p.title || 'NEW COINS PER BLOCK', W / 2, 120, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  const E = [[2009, 50], [2012.9, 25], [2016.5, 12.5], [2020.4, 6.25], [2024.3, 3.125], [2028.3, 1.5625]], x0 = 220, x1 = W - 200, fx = y => lerp(x0, x1, (y - 2009) / (2032 - 2009)), y1 = 900, fy = v => y1 - v * 11;
  inkSeg(x0, y1, x1, y1, 3, P.ink, ease(t, 0, .5), ctx.f, 1);
  let prevA = .1; E.forEach(([yr, v], i) => { const a = p['e' + i] != null ? at(ctx, p, 'e' + i, .6 + i * .7) : prevA + .5; prevA = a; const k = ease(t, a, .5); if (k <= 0) return; const xe = fx(E[i + 1] ? E[i + 1][0] : 2032), x = fx(yr), proj = yr > 2026;
    X.save(); X.globalAlpha = k * (proj ? .45 : 1); X.fillStyle = i === 4 && p.hl ? '#E0A34A' : '#D4A62A'; X.fillRect(x + 4, fy(v), xe - x - 8, y1 - fy(v)); X.strokeStyle = P.ink; X.lineWidth = 3; X.strokeRect(x + 4, fy(v), xe - x - 8, y1 - fy(v)); X.restore();
    txt(String(v), (x + xe) / 2, fy(v) - 20, F.serif(46, 800), P.ink, 'center', k); txt(proj ? '…' : String(Math.floor(yr)), x + 6, y1 + 46, F.mono(26), P.shadow, 'left', k); });
  if (p.cap) stamp(p.cap, W - 520, 300, t - at(ctx, p, 'capAt', 4.5), { size: 64, color: '#C4362B', rot: .05 });
};
SHOT.drawdowns = (t, d, p, ctx) => { // every fall of more than three-quarters, side by side
  look('paper', ctx.f); txt(p.title || 'EVERY FALL OF MORE THAN THREE-QUARTERS', W / 2, 120, F.mono(38, 1), P.shadow, 'center', ease(t, .1, .4));
  const y0 = 230, sc = 6.4, n = p.items.length, gap = (W - 400) / n; inkSeg(180, y0, W - 180, y0, 4, P.ink, ease(t, 0, .5), ctx.f, 2); txt('the peak', 170, y0 + 10, F.mono(24), P.shadow, 'right', ease(t, .2, .4));
  p.items.forEach((it, i) => { const a = at(ctx, it, 'at', .8 + i * 1.2), k = eOut(clamp((t - a) / .9)); if (k <= 0) return; const x = 200 + gap * (i + .5), h = it.pct * sc * k, col = it.color || '#B3261E';
    X.save(); X.fillStyle = col; X.globalAlpha = .85; X.fillRect(x - gap * .3, y0, gap * .6, h); X.restore(); inkRect(x - gap * .3, y0, gap * .6, h, 3, P.ink, 1, ctx.f, i + 4);
    txt('−' + it.pct + '%', x, y0 + h + 60, F.serif(60, 900), col, 'center', ease(t, a + .6, .3)); txt(it.label, x, y0 + h + 104, F.mono(26, 1), P.shadow, 'center', ease(t, a + .6, .3)); });
};

const SHOTS = [
  // ================= COLD OPEN
  chart('Fourteen months ago, bitcoin hit the highest price', { title: 'Bitcoin, Oct 2025 – Dec 2026', unit: 'US$ per bitcoin (approximate; key points only)', xr: [2025.6, 2027], yr: [0, 135000], yticks: [40800, 87500, 126000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2025.76, 2026, 2026.95], xfmt: v => ({ 2025.76: 'Oct 2025', 2026: 'Jan 2026', 2026.95: 'Dec 2026' })[v], series: [[2025.76, 126000], [2025.99, 87500], [2026.93, 40800], [2026.95, 47700]], color: '#B3261E', draw: 3, stamp: '−60%+', stampAt: 'more than sixty percent', notes: [{ x: 2025.76, y: 126000, text: 'all-time high', dy: 20, dx: 170 }] }),
  big("And this isn't even its worst crash", 'Not even its worst crash.', { look: 'black', size: 110, sub: 'not even close', subAt: 'Not even close' }),
  tk("There's a decent chance some of your retirement", 'SINCE JANUARY 2024', [{ text: 'BITCOIN FUNDS ON THE STOCK MARKET', at: 'Wall Street' }, { text: 'Bought like any other share', at: 'any other share' }, { text: 'Some pension funds have bought them', at: 'pension funds' }], { hl: 2, cues: { 'Wall Street': 'Wall Street has sold', 'any other share': 'any other share', 'pension funds': 'some pension funds' } }),
  { at: 'Now. Go back to the twenty-second of May, 2010', type: 'title', text: '22 MAY 2010', kicker: 'NOW GO BACK' },
  ph('Jacksonville, Florida. A programmer opens', 'pizza_day', { label: ['JACKSONVILLE, FLORIDA', 'a plaque at the pizza shop, today'], cam: { z0: 1.05, z1: 1.2, f0: [.5, .45], f1: [.5, .4] } }),
  big("And he's paying for them, in a roundabout way", 'Paid for with…', { look: 'black', size: 120, sub: 'something almost nobody on Earth has heard of', subAt: 'almost nobody' }),
  num('Ten thousand bitcoin. Worth, that evening', { label: 'TWO PIZZAS · 22 MAY 2010', text: '10,000 BTC', size: 170, sub: '≈ $41', }),
  pz('Fifteen years later, those same ten thousand coins', 1.26e9, 41, 'OCTOBER 2025', '≈ $126,000', { text: '$1.26 billion' }),
  pz('And this month, they lost almost half', 4.77e8, 1.26e9, 'DECEMBER 2026', '≈ $47,700', { text: '$477 million' }),
  q('So what is this thing? A currency', 'Currency? Bubble? Revolution?', { size: 120, hl: ['Currency?', 'Bubble?', 'Revolution?'] }),
  ph('Who invented it? And why did they vanish', 'satoshi_statue', { label: ['WHO INVENTED IT?', 'a faceless statue of “Satoshi Nakamoto”, Lugano'], cam: { z0: 1.0, z1: 1.1, f0: [.5, .35], f1: [.5, .3] } }),
  big('Remember the pizza. Because every chapter', 'Remember the pizza.', { look: 'black', size: 130, sub: 'every chapter comes with a price tag', subAt: 'every chapter' }),
  ph('And to understand it, we start in the worst year', 'lehman_ts', { label: ['NEW YORK · 2008', 'the worst year for banks in 80 years'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .6], f1: [.5, .5] } }),
  { at: '[THE ENTIRE HISTORY', type: 'title', text: 'BITCOIN', kicker: 'THE ENTIRE HISTORY OF' },

  // ================= I. A MESSAGE IN THE FIRST BLOCK
  chap('[I · A MESSAGE IN THE FIRST BLOCK', 1, 'A Message in the First Block', '2008–2011', 'genesis'),
  ph('September 2008. Lehman Brothers', 'lehman_day', { label: ['LEHMAN BROTHERS · 15 SEPTEMBER 2008', 'bankrupt'], cam: { z0: 1.0, z1: 1.18, f0: [.5, .55], f1: [.5, .45] } }),
  tk('Within weeks, governments on both sides', 'OCTOBER 2008', ['US AND UK GOVERNMENTS RESCUE THEIR BANKS', { text: 'Hundreds of billions of public money', at: 'hundreds of billions' }], { hl: 1, cues: { 'hundreds of billions': 'hundreds of billions' } }),
  ph('Ordinary people lose their jobs', 'lehman_ts', { cam: { z0: 1.2, z1: 1.35, f0: [.5, .8], f1: [.5, .85] }, cap: 'the banks get rescued' }),
  q('Why do we trust these people', 'Why do we trust these people with our money at all?', { hl: ['trust'] }),
  { at: 'On the thirty-first of October 2008, a short paper', type: 'quote', text: 'Bitcoin: A Peer-to-Peer Electronic Cash System', who: 'Satoshi Nakamoto · a cryptography mailing list · 31 October 2008 · 9 pages', size: 62, look: 'paper' },
  big('The author calls themselves Satoshi Nakamoto', 'Satoshi Nakamoto', { label: 'THE AUTHOR CALLS THEMSELVES', sub: 'a man? a woman? a group? · never proved, to this day', subAt: 'nobody has proved' }),
  { at: 'The paper solves a problem computer scientists', type: 'list', title: 'Digital things can be copied', items: [{ text: 'A song', at: 'a' }, { text: 'A photo', at: 'b' }, { text: 'A file', at: 'c' }, { text: '…money, spent twice?', at: 'd', color: '#E8C9B8' }], cues: { a: 'A song', b: 'a photo', c: 'a file', d: 'spent twice' } },
  big('The usual answer is: a bank', 'THE BANK KEEPS THE LEDGER', { label: 'THE USUAL ANSWER', look: 'paper', size: 96 }),
  ph('But there\'s a much older answer. On the Pacific island', 'yap_village', { label: ['YAP · WESTERN PACIFIC', 'stone money, still standing'], cam: { z0: 1.0, z1: 1.18, f0: [.5, .5], f1: [.55, .5] } }),
  dc('So when a stone changed hands', 'yap_1903', { title: 'It didn’t move', sub: 'everyone remembered who owned it now', side: 'left', cap: 'stone money of Yap, photographed c. 1903' }),
  { at: "There's a famous story that one of these stones", type: 'painting', img: c('yap_1883'), label: ['THE FAMOUS STORY', 'a stone lost at sea, still counted as money'], cam: { z0: 1.0, z1: 1.2, f0: [.5, .6], f1: [.5, .7] }, flat: true },
  big("That's the idea. Money as a shared memory", 'Money as a shared memory.', { look: 'black', size: 110 }),
  big("Satoshi's answer is: no bank at all", 'No bank at all.', { look: 'paper', size: 140 }),
  { at: "Satoshi's version of Yap is a computer network", type: 'chain', cues: { copy: 'Thousands of computers', block: 'bundled into a block', race: 'race to solve', win: 'The winner gets paid', chain: 'that chain of blocks' } },
  { at: 'Then comes the part that matters most', type: 'halving', title: 'NEW COINS PER BLOCK · HALVED ABOUT EVERY 4 YEARS', cap: '21 MILLION. NO MORE.', capAt: 'twenty-one million', cues: { 'twenty-one million': 'twenty-one million', e0: 'Roughly every four', e1: 'cut in half', e2: 'until the new' } },
  q('Money that no government could print', 'Money that no government could print.', { size: 84, hl: ['no', 'government'], sub: 'more in our Inflation video', subAt: 'video on inflation' }),
  big('On the third of January 2009, Satoshi switches', 'The genesis block.', { label: '3 JANUARY 2009', look: 'black', size: 120, subAt: 'genesis block' }),
  dc('And hidden inside it, in the code', 'genesis', { title: 'Hidden in the code', sub: 'the first block’s raw data: read the right-hand column', side: 'left', look: 'paper', z0: 1.0, z1: 1.25 }),
  { at: '"Chancellor on brink of second bailout for banks." Hold', type: 'quote', text: 'Chancellor on brink of second bailout for banks', who: 'The Times (London), 3 January 2009 · as written into Bitcoin’s first block', size: 92, look: 'paper' },
  big("Hold on to that headline. It's the reason", 'Hold on to that headline.', { look: 'black', size: 110, sub: 'it’s the reason Bitcoin exists', subAt: 'the reason Bitcoin exists' }),
  ph('Nine days later, Satoshi sends ten bitcoin', 'finney', { label: ['HAL FINNEY · 1956–2014', 'the first person to receive bitcoin'], cam: { z0: 1.0, z1: 1.15, f0: [.4, .35], f1: [.4, .3] } }),
  { at: 'Two days before that, Finney had posted', type: 'post', title: '10 January 2009', by: 'Hal Finney · public post', text: 'Running bitcoin', dur: 1.2, cues: { go: 'Running bitcoin' } },
  ph('Later that year, he was diagnosed with ALS', 'finney', { cam: { z0: 1.2, z1: 1.3, f0: [.4, .35], f1: [.42, .33] }, cap: 'he kept writing code for as long as he could' }),
  { at: 'For the next two years, Satoshi writes the code', type: 'timeline', title: 'Satoshi, 2009–2010', from: 2008.9, to: 2011.4, points: [{ x: 2009.2, year: '2009', label: 'writes the code', at: 'a' }, { x: 2009.9, year: '2009–10', label: 'answers questions on a forum', at: 'b' }, { x: 2010.6, year: 'early days', label: 'mines a huge number of coins', at: 'c', color: '#5A1A14' }], cues: { a: 'writes the code', b: 'answers questions', c: 'mines a huge' } },
  { at: 'And then, in the spring of 2011, Satoshi', type: 'post', title: 'Spring 2011 · a private email', by: 'Satoshi Nakamoto, to another developer', text: '"…I\'ve moved on to other things."', dur: 1.6, cues: { go: 'moved on' }, stamp: 'GONE', stampAt: 'gone' },

  // ================= II. THE PIZZA
  chap('[II · THE PIZZA', 2, 'The Pizza', '2010', 'pizza_day'),
  num('In the beginning, bitcoin isn\'t worth anything', { label: 'THE PRICE OF A BITCOIN, 2009', text: '$0', size: 220, sub: 'nobody is buying or selling', subAt: 'nobody is buying' }),
  big('The first attempt at a price comes in October 2009', 'The first price', { label: 'OCTOBER 2009 · “NEW LIBERTY STANDARD”', look: 'paper', size: 130, sub: 'what it costs in electricity to mine a coin', subAt: 'how much electricity' }),
  num('One dollar buys you one thousand', { label: 'OCTOBER 2009', from: 0, to: 1309, prefix: '$1 = ', suffix: ' BTC', size: 150, go: .2 }),
  big('For a year, bitcoin is a hobby', 'A hobby.', { label: '2009–2010', look: 'paper', size: 150, sub: 'a few hundred people on a forum, sending coins to each other for fun', subAt: 'A few hundred' }),
  big('One of them is Laszlo Hanyecz', 'Laszlo Hanyecz', { label: 'A PROGRAMMER IN JACKSONVILLE, FLORIDA', look: 'paper', size: 130 }),
  ph("He's one of the first people to work out", 'mining_rig', { label: ['MINING WITH GRAPHICS CARDS', 'much faster than a normal processor (a later rig)'], cam: { z0: 1.0, z1: 1.18, f0: [.5, .5], f1: [.45, .5] } }),
  { at: 'And on the eighteenth of May 2010', type: 'post', title: 'Pizza for bitcoins?', by: 'laszlo · Bitcoin forum · 18 May 2010', text: "I'll pay 10,000 bitcoins for a couple of pizzas.. like maybe 2 large ones so I have some left over for the next day.", dur: 5.5, cues: { go: "I'll pay" }, src: 'the post as published (public forum)' },
  big('Nobody takes him up on it', 'Nobody bites.', { look: 'black', size: 130, sub: 'for days', subAt: 'For days' }),
  big('Now, you might picture him phoning', 'IMAGINE IT LIKE THIS', { label: 'NOT HOW IT HAPPENED', look: 'paper', size: 96 }),
  { at: '[SKETCH: the pizza counter', type: 'sketch', src: 'imagined: paying with bitcoin, 2010', B: 'L', left: { puppet: 'investor29', name: 'Customer' }, right: { puppet: 'innkeeper', name: 'Pizza clerk' }, backdrop: c('pizza_day') },
  { at: "That's not how it happened", type: 'real', img: c('pizza_day'), text: 'NOT HOW IT HAPPENED', src: 'he never spoke to the pizza shop at all' },
  { at: 'On the twenty-second of May, another member', type: 'list', title: '22 May 2010: how it really worked', items: [{ text: 'A forum member takes the deal', at: 'a' }, { text: 'Orders two Papa John’s pizzas on his own card', at: 'b' }, { text: 'Delivered to Laszlo’s house', at: 'c' }, { text: 'Laszlo sends him 10,000 bitcoin', at: 'd', color: '#F2D27A' }], cues: { a: 'agrees to the deal', b: 'pays with his own', c: 'delivered to', d: 'Laszlo sends him' } },
  { at: 'That night, Laszlo posts again', type: 'post', title: 'Re: Pizza for bitcoins?', by: 'laszlo · 22 May 2010', text: 'I just want to report that I successfully traded 10,000 bitcoins for pizza.', dur: 4, cues: { go: 'I just want' }, stamp: '+ PHOTOS', stampAt: 'With photos' },
  pz('Ten thousand bitcoin. About forty-one dollars', 41, 0, '22 MAY 2010', '≈ $0.004', { dur: 1 }),
  ph("It's the first time anyone is known to have bought", 'pizza_day', { label: ['BITCOIN PIZZA DAY', '22 May, every year'], cam: { z0: 1.15, z1: 1.3, f0: [.45, .4], f1: [.45, .35] } }),
  num("And here's the part people forget. He didn't stop", { label: 'HE’S SAID HE SPENT ON PIZZA, 2010', text: '≈ 100,000 BTC', size: 150 }),
  q('Does he regret it?', 'Does he regret it?', { look: 'paper', sub: 'he’s said, many times, that he doesn’t', subAt: 'many times' }),
  big('Someone had to start it', '“Someone had to start it.”', { look: 'black', size: 100, label: 'LASZLO HANYECZ, IN INTERVIEWS' }),
  chart('Seven weeks after the pizza, a popular technology news site', { title: 'The first taste: July 2010', unit: 'US$ per bitcoin (approximate)', xr: [2010.5, 2010.6], yr: [0, .1], yticks: [.008, .08], yfmt: v => '$' + v, xticks: [2010.52, 2010.54], xfmt: v => ({ 2010.52: '11 Jul', 2010.54: '17 Jul' })[v], series: [[2010.5, .006], [2010.52, .008], [2010.53, .03], [2010.535, .05], [2010.54, .08], [2010.56, .07], [2010.59, .065]], draw: 3, sx: 1400, sy: 400 }),
  big('Ten times, in less than a week', '10× in a week.', { look: 'black', size: 150, sub: 'the first taste of something that will happen again and again', subAt: 'first taste' }),
  big('Remember the pizza. Because the next time', 'The next real use wasn’t pizza.', { look: 'black', size: 96 }),

  // ================= III. THE DARK MARKET
  chap('[III · THE DARK MARKET', 3, 'The Dark Market', '2011–2013', 'glen_park_lib'),
  big('February 2011. A new website goes live', 'A WEBSITE YOU CAN’T GOOGLE', { label: 'FEBRUARY 2011', look: 'black', size: 90, sub: 'special software hides who you are, and where', subAt: 'special software' }),
  big("It's called Silk Road. And it sells drugs", 'Silk Road', { look: 'black', size: 160, sub: 'and it sells drugs', subAt: 'it sells drugs' }),
  { at: 'It looks a bit like an online shop', type: 'list', title: 'Like an online shop…', items: [{ text: 'Sellers. Reviews. Star ratings.', at: 'a' }, { text: 'No bank will touch it', at: 'b', stamp: 'NO' }, { text: 'No card company will process it', at: 'c', stamp: 'NO' }], cues: { a: 'Sellers', b: 'no bank will touch', c: 'No card company' } },
  ob('So it uses the one kind of money', 'paper_wallet', { look: 'paper', title: 'The one money that doesn’t need a bank', sub: 'a paper wallet: a bitcoin address (left) and its secret key (right)' }),
  big('This is where bitcoin gets its first real job', 'Bitcoin’s first real job', { look: 'paper', size: 100, sub: 'paying for things people didn’t want anyone to see', subAt: 'Paying for things' }),
  tk('In June 2011, a news website publishes', 'JUNE 2011', ['NEWS ARTICLE EXPOSES SILK ROAD', { text: 'A US senator calls for it to be shut down', at: 'senator' }], { hl: 1, cues: { senator: 'United States senator' } }),
  chart("And bitcoin's price goes wild", { title: 'Bitcoin’s first crash, 2011', unit: 'US$ per bitcoin (approximate)', xr: [2011, 2012], yr: [0, 35], yticks: [2, 10, 20, 31], yfmt: v => '$' + v, xticks: [2011.1, 2011.44, 2011.9], xfmt: v => ({ 2011.1: 'Feb', 2011.44: 'Jun', 2011.9: 'Nov' })[v], series: upto(2011.9).filter(p => p[0] >= 2011), color: '#B3261E', draw: 4, notes: [{ x: 2011.44, y: 31, text: '≈ $31', dy: 20, dx: 110 }, { x: 2011.9, y: 2.2, text: '≈ $2', dy: -90, dx: -40 }], stamp: '−90%+', stampAt: 'more than ninety' }),
  big("Bitcoin's first crash. Far from its last", 'Crash #1.', { look: 'black', size: 150, sub: 'far from the last', subAt: 'Far from its last' }),
  tk("And it isn't only Silk Road. That same June", '19 JUNE 2011', ['THE BIGGEST BITCOIN EXCHANGE IS HACKED', { text: 'On its screens, a bitcoin briefly: $0.01', at: 'one cent' }], { hl: 1, cues: { 'one cent': 'one cent' }, src: 'remember that exchange' }),
  big('Remember that exchange', 'Remember that exchange.', { look: 'black', size: 100, sub: 'it’s coming back', subAt: 'coming back' }),
  q("Here's the thing people get wrong", 'Bitcoin isn’t actually anonymous.', { hl: ['isn’t'], sub: 'every transaction sits on that public ledger, forever', subAt: 'Every single transaction' }),
  ph('If anyone ever connects a name to a wallet', 'paper_wallet', { label: ['A NAME + A WALLET', '= follow the money all the way back'], cam: { z0: 1.15, z1: 1.3, f0: [.2, .5], f1: [.25, .5] } }),
  big('The person running Silk Road calls himself', '“Dread Pirate Roberts”', { look: 'black', size: 110, sub: 'a name borrowed from The Princess Bride: passed from one person to the next', subAt: 'borrowed' }),
  { at: "The trail that leads to him isn't high-tech", type: 'list', title: 'The trail', items: [{ text: 'A tax investigator reads old forum posts', at: 'a' }, { text: '“altoid” promotes the site, early 2011', at: 'b' }, { text: 'Months later: a job advert', at: 'c' }, { text: '…with a personal email address', at: 'd', color: '#E8C9B8' }], cues: { a: 'tax investigator', b: 'altoid', c: 'job advert', d: 'personal email' } },
  big('The email address has a real name in it', 'A real name.', { look: 'black', size: 150 }),
  ph('On the first of October 2013, in a public library', 'glen_park_lib', { label: ['SAN FRANCISCO · 1 OCTOBER 2013', 'Glen Park branch library'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .55], f1: [.5, .5] } }),
  big('They take his laptop', 'Laptop: open. Logged in.', { look: 'black', size: 110 }),
  tk("He's convicted of running Silk Road", 'THE CASE', [{ text: 'CONVICTED OF RUNNING SILK ROAD', at: 'convicted' }, { text: '2015: LIFE IN PRISON, WITHOUT PAROLE', at: 'life in prison' }], { hl: 1, cues: { convicted: 'convicted', 'life in prison': 'life in prison' } }),
  num('The government seizes about a hundred and seventy-four thousand', { label: 'SEIZED IN THE SILK ROAD CASE', text: '≈ 174,000 BTC', size: 150, sub: 'auctioned 2014–15, a few hundred dollars per coin', subAt: 'auctions them' }),
  pz('Remember the pizza. On the day of the arrest', 1.2e6, 41, '1 OCTOBER 2013', '≈ $120', { text: '$1.2 million' }),
  tk('And in January 2025, nearly twelve years', '21 JANUARY 2025', ['ROSS ULBRICHT RECEIVES A FULL PRESIDENTIAL PARDON'], { hl: 0 }),
  ph('But by 2013, bitcoin is moving out of the shadows', 'btc_atm', { label: ['2013', 'ordinary people want to buy it'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .45], f1: [.5, .4] } }),

  // ================= IV. THE CARD-GAME EXCHANGE
  chap('[IV · THE CARD-GAME EXCHANGE', 4, 'The Card-Game Exchange', 'TOKYO · 2014', 'shibuya'),
  ph('The place is called Mt. Gox', 'shibuya', { label: ['TOKYO', 'home of Mt. Gox'], cam: { z0: 1.0, z1: 1.2, f0: [.5, .5], f1: [.5, .55] } }),
  { at: 'The name sounds like a mountain', type: 'quote', text: 'Magic: The Gathering Online eXchange', who: 'what “Mt. Gox” stands for: first a site for trading fantasy game cards', size: 84, look: 'paper' },
  { at: 'In 2010, its founder turns it into a bitcoin exchange', type: 'timeline', title: 'From card game to bitcoin bank', from: 2009.5, to: 2013.8, points: [{ x: 2010.5, year: '2010', label: 'becomes a bitcoin exchange', at: 'a' }, { x: 2011.2, year: '2011', label: 'sold to a programmer in Tokyo', at: 'b' }, { x: 2013.3, year: '2013', label: '≈ 70% of the world’s trading', at: 'c', color: '#5A1A14' }], cues: { a: 'turns it into', b: 'he sells it', c: 'seventy percent' } },
  { at: '[SKETCH: the exchange', type: 'sketch', src: 'a bitcoin exchange, early 2010s', B: 'L', left: { puppet: 'shareholder', name: 'Customer' }, right: { puppet: 'official', name: 'Clerk' }, backdrop: c('shibuya') },
  { at: 'That conversation never happened', type: 'real', img: c('shibuya'), text: 'NEVER HAPPENED', src: '…but by the end of this chapter, it might as well have' },
  ph("2013 is bitcoin's first big boom", 'laiki_notice', { label: ['CYPRUS · MARCH 2013', 'savers with large deposits lose part of their money'], cam: { z0: 1.0, z1: 1.2, f0: [.45, .45], f1: [.4, .4] } }),
  q('Remember the headline in the genesis block', 'Proof that Satoshi had a point?', { look: 'paper', hl: ['point?'] }),
  chart('In November, a bitcoin briefly costs more', { title: 'The 2013 boom', unit: 'US$ per bitcoin (approximate)', xr: [2013, 2014], yr: [0, 1300], yticks: [13, 230, 1150], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2013.0, 2013.27, 2013.91], xfmt: v => ({ 2013: 'Jan', 2013.27: 'Apr', 2013.91: 'late Nov' })[v], series: upto(2013.92).filter(p => p[0] >= 2013), draw: 3, notes: [{ x: 2013.91, y: 1150, text: '> an ounce of gold', dy: 30, dx: -250 }] }),
  pz('Remember the pizza.', 1.1e7, 1.2e6, 'LATE 2013', '≈ $1,100', { text: '$11 million' }),
  tk('But inside Mt. Gox, things are going badly wrong', 'MT. GOX · 2014', [{ text: 'WITHDRAWALS: WEEKS. THEN MONTHS.', at: 'weeks' }, { text: 'FEBRUARY: WITHDRAWALS STOPPED', at: 'altogether' }, { text: '25 FEBRUARY: THE WEBSITE GOES BLANK', at: 'blank', color: 'red' }], { hl: 2, cues: { weeks: 'waiting weeks', altogether: 'altogether', blank: 'goes blank' } }),
  num('Three days later, Mt. Gox files for bankruptcy', { label: 'MT. GOX, BANKRUPT · 28 FEBRUARY 2014', text: '≈ 850,000 BTC missing', size: 112, color: '#B3261E', sub: 'most of it customers’ · roughly half a billion dollars then', subAt: 'Most of them' }),
  { at: 'It turns out hackers had been draining', type: 'list', title: 'What happened', items: [{ text: 'Hackers drained it for years. Nobody noticed.', at: 'a' }, { text: '≈ 200,000 coins found in a forgotten wallet', at: 'b' }], cues: { a: 'hackers had been', b: 'two hundred thousand' } },
  ph('The man who ran it is later convicted', 'shibuya', { cam: { z0: 1.2, z1: 1.35, f0: [.5, .4], f1: [.55, .45] }, cap: 'its boss: convicted of falsifying data, cleared of embezzlement' }),
  num('And the customers? Their first repayments', { label: 'MT. GOX CUSTOMERS · FIRST REPAYMENTS', text: '2024', size: 220, sub: 'ten years after the collapse', subAt: 'Ten years after' }),
  chart('After Mt. Gox, the price slides for a year', { title: 'After Mt. Gox', unit: 'US$ per bitcoin (approximate)', xr: [2013.8, 2015.2], yr: [0, 1300], yticks: [172, 560, 1150], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2014, 2015], series: upto(2015.04).filter(p => p[0] >= 2013.9), color: '#B3261E', draw: 3, notes: [{ x: 2015.04, y: 172, text: 'Jan 2015: < $200', dy: -110, dx: -150 }] }),
  pz('Newspapers write bitcoin\'s obituary', 1.8e6, 1.1e7, 'JANUARY 2015', '< $200', { text: '< $2 million', stamp: 'R.I.P.?', stampAt: 'And again' }),
  q('And the lesson of Mt. Gox gets turned into a saying', '“Not your keys, not your coins.”', { hl: ['keys,', 'coins.”'], sub: 'if someone holds it for you, you’re trusting them', subAt: 'you\'re trusting' }),
  { at: '[SUBSCRIBE LINE', type: 'subscribe', imgs: [c('genesis'), c('pizza_day'), c('paper_wallet'), c('antminer'), c('btc_atm')], cues: { go: 'subscribe now' } },

  // ================= V. EVERYONE'S TALKING ABOUT IT
  chap("[V · EVERYONE'S TALKING ABOUT IT", 5, "Everyone's Talking About It", '2017', 'btc_pos'),
  big('In 2015, a new network called Ethereum launches', 'Ethereum', { label: '2015', look: 'black', size: 150, sub: 'anyone can create their own coin in an afternoon', subAt: 'On Ethereum, anyone' }),
  big('And if you can create a coin, you can sell it', 'Create a coin. Sell it.', { look: 'paper', size: 110, sub: 'all you need: a website and a white paper', subAt: 'All you need' }),
  num('This is the ICO. The initial coin offering', { label: 'RAISED BY “INITIAL COIN OFFERINGS”, 2017', text: '≈ $5 billion', size: 160, sub: 'some serious · many: a website, a logo, and not much else', subAt: 'Some are serious' }),
  { at: "If you've seen our video on bubbles, this will sound familiar", type: 'quote', text: 'an undertaking of great advantage, but nobody to know what it is', who: 'a London company prospectus, 1720 (as told by Mackay) · our Bubbles video', size: 72, img: b('exchange_alley') },
  big('Three hundred years later, the same idea', 'Same idea. Now with a token.', { look: 'black', size: 100 }),
  big('In December 2017, a game where you collect', 'Cartoon cats slow down Ethereum', { label: 'DECEMBER 2017', look: 'paper', size: 84, sub: 'some sell for more than $100,000', subAt: 'Some of the cats' }),
  big("And then it's not just crypto companies", 'Not just crypto companies…', { look: 'black', size: 110 }),
  tk('On the twenty-first of December 2017', '21 DECEMBER 2017', ['LONG ISLAND ICED TEA CORP. RENAMES ITSELF', { text: '“LONG BLOCKCHAIN CORP.”', at: 'Long Blockchain' }, { text: 'It still sells iced tea. Shares: +183%', at: 'hundred and eighty-three' }], { hl: 2, cues: { 'Long Blockchain': 'To Long Blockchain', 'hundred and eighty-three': 'hundred and eighty-three' } }),
  { at: 'Look at the bubble meter. Stage one', type: 'meter', stage: 0, desc: ['The blockchain', 'The boom', 'Everyone buys because it’s going up', '', ''], stages: [{ stage: 1, at: 'Stage one' }, { stage: 2, at: 'Stage two' }, { stage: 3, at: 'stage three' }], cues: { 'Stage one': 'Stage one', 'Stage two': 'Stage two', 'stage three': 'stage three' } },
  chart('At the start of 2017, a bitcoin costs', { title: '2017', unit: 'US$ per bitcoin (approximate)', xr: [2017, 2018.05], yr: [0, 21000], yticks: [1000, 10000, 19700], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2017, 2017.5, 2017.96], xfmt: v => ({ 2017: 'Jan', 2017.5: 'Jul', 2017.96: 'mid-Dec' })[v], series: upto(2017.96).filter(p => p[0] >= 2017), draw: 4, notes: [{ x: 2017.96, y: 19700, text: 'almost $20,000', dy: 20, dx: -240 }] }),
  ph('Suddenly, everyone has an opinion', 'btc_atm', { cap: 'taxi drivers · hairdressers · family dinners', cam: { z0: 1.1, z1: 1.25, f0: [.5, .4], f1: [.5, .35] } }),
  { at: '[SKETCH: the family dinner', type: 'sketch', src: 'a family dinner, December 2017', B: 'L', left: { puppet: 'mate', name: 'Grandson' }, right: { puppet: 'shareholder1849', name: 'Grandpa' }, backdrop: b('radio_family') },
  pz('Remember the pizza. Two pizzas. Two hundred million', 1.97e8, 1.8e6, 'DECEMBER 2017', '≈ $19,700', { text: '$200 million' }),
  ph('And that same month, the big Chicago futures', 'cbot', { label: ['CHICAGO · DECEMBER 2017', 'bitcoin futures: bet on it, or against it'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .4], f1: [.5, .3] } }),
  big('The biggest of them opens for business', 'The very weekend bitcoin peaks.', { look: 'black', size: 96, label: '17–18 DECEMBER 2017' }),
  meterAt('Stage four. Stage five.', 4, { stages: [{ stage: 4, at: 0 }, { stage: 5, at: 'Stage five' }], cues: { 'Stage five': 'Stage five' } }),
  chart('Over the next twelve months, bitcoin falls', { title: '2018', unit: 'US$ per bitcoin (approximate)', xr: [2017, 2019.05], yr: [0, 21000], yticks: [1000, 3200, 19700], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2017, 2018, 2019], series: upto(2018.96).filter(p => p[0] >= 2017), color: '#B3261E', draw: 4, stamp: '−84%', stampAt: 'eighty-four', notes: [{ x: 2018.96, y: 3200, text: '≈ $3,200', dy: -100, dx: -60 }] }),
  pz('Most of the ICO coins become worthless', 3.2e7, 1.97e8, 'DECEMBER 2018', '≈ $3,200', { text: '$32 million' }),
  meterAt('Every stage of the bubble meter, in a single year', 5, { showDesc: false, tag: 'all five stages in one year' }),
  big('And Grandpa? He\'ll be back', 'Grandpa will be back.', { look: 'black', size: 110 }),

  // ================= VI. COUNTRIES JOIN IN
  chap('[VI · COUNTRIES JOIN IN', 6, 'Countries Join In', '2020–2021', 'zonte_atm'),
  ph('March 2020. The pandemic hits', 'covid_nyc', { label: ['MARCH 2020', 'bitcoin falls under $5,000 in a couple of days'], labelAt: 'Bitcoin falls' }),
  ph('And then governments and central banks', 'eccles', { label: ['THE FEDERAL RESERVE', 'trillions of dollars · interest rates near zero'], cam: { z0: 1.0, z1: 1.15, f0: [.5, .45], f1: [.5, .4] } }),
  q("Remember Satoshi's pitch", 'Money that no government can print.', { hl: ['no', 'government'], look: 'paper', sub: 'and right now, governments are printing like never before', subAt: 'printing like never' }),
  tk('In August 2020, an American software company', '2020–2021', [{ text: 'AUG 2020: A SOFTWARE COMPANY SWAPS ITS CASH FOR BITCOIN', at: 'software' }, { text: 'THEN BORROWS TO BUY MORE', at: 'borrows' }, { text: 'FEB 2021: TESLA HAS BOUGHT $1.5 BILLION', at: 'Tesla' }], { hl: 2, cues: { software: 'software company', borrows: 'borrows money', Tesla: 'Tesla announces' } }),
  ob('But that same year, the world starts paying attention', 'antminer', { look: 'paper', title: 'Remember mining?', sub: 'computers racing to solve puzzles', subAt: 'racing to solve' }),
  ph('By now, there are whole warehouses', 'mining_farm', { label: ['MINING, 2021', 'warehouses of machines, day and night'] }),
  ph('Researchers at the University of Cambridge', 'hut8_aerial', { label: ['MORE ELECTRICITY THAN MANY COUNTRIES', 'Cambridge estimate · a mine in Alberta, Canada'] }),
  { at: 'Supporters say much of it uses cheap, clean power', type: 'split', q: 'The energy argument', left: { title: 'SUPPORTERS', color: '#4E7A5A', items: ['cheap, clean power', 'that would go to waste'], at: 'Supporters' }, right: { title: 'CRITICS', color: '#B3261E', items: ['an enormous amount of energy', 'for a payment system'], at: 'Critics' }, cues: { Supporters: 'Supporters say', Critics: 'Critics say' } },
  ob('In May 2021, Tesla stops accepting bitcoin', 'tesla3', { look: 'paper', title: 'May 2021: Tesla stops taking bitcoin', sub: 'citing the energy used to mine it' }),
  ph('And everywhere else, crypto turns into a game', 'shiba2', { cam: { z0: 1.0, z1: 1.15, f0: [.5, .5], f1: [.5, .45] }, cap: 'remember Grandpa?' }),
  { at: '[SKETCH: Grandpa returns', type: 'sketch', src: 'the same family dinner, 2021', B: 'L', left: { puppet: 'mate', name: 'Grandson' }, right: { puppet: 'shareholder1849', name: 'Grandpa' }, backdrop: c('shiba2') },
  ob('The dog coin, at least, is real', 'shiba', { look: 'paper', title: 'Dogecoin: created in 2013 as a joke', sub: '2021: worth tens of billions of dollars', subAt: 'In 2021' }),
  map('And then, whole countries get involved', { cam0: [-60, 20, .7], cam1: [-89, 13.7, 3.4], fly: 7, title: 'EL SALVADOR · 7 SEPTEMBER 2021', countries: [{ name: 'El Salvador', at: 'seventh of September', color: '#4E7A5A', alpha: .8 }], cities: [[-89.2, 13.7, 'El Salvador: bitcoin is legal tender', 'seventh of September', 0, -90, 'center']], cues: { 'seventh of September': 'seventh of September' }, approx: true }),
  ph('Shops are supposed to accept it', 'zonte_atm', { label: ['EL SALVADOR · 2021', '$30 of bitcoin for every citizen who signs up'], labelAt: 'thirty dollars' }),
  tk('On launch day, the app struggles', '7 SEPTEMBER 2021', ['EL SALVADOR’S APP STRUGGLES ON LAUNCH DAY', { text: 'Bitcoin’s price falls sharply', at: 'falls sharply' }], { hl: 1, cues: { 'falls sharply': 'falls sharply' } }),
  map('At the other end of the map, China', { cam0: [-89, 13.7, 1.2], cam1: [55, 15, .62], fly: 6, title: 'BITCOIN AND THE STATE · 2021–2023', countries: [{ name: 'El Salvador', at: 0, color: '#4E7A5A', alpha: .8 }, { name: 'China', at: 'China goes', color: '#B3261E', alpha: .5 }, { name: 'Central African Rep.', at: 'Central African Republic', color: '#4E7A5A', alpha: .6 }], cities: [[-89.2, 13.7, 'El Salvador: adopts, 2021', .3], [104, 35, 'China: bans mining, then all crypto trading, 2021', 'China goes', -16, -14, 'right'], [20.9, 6.6, 'Central African Rep.: adopts 2022, reverses 2023', 'reverses', 16, 40, 'center']], cues: { 'China goes': 'China goes', 'Central African Republic': 'Central African Republic', reverses: 'reverses course' }, approx: true }),
  num('And in El Salvador itself? A university survey', { label: 'EL SALVADOR · 2023 · UNIVERSITY SURVEY', text: '≈ 9 in 10', size: 200, sub: 'didn’t use bitcoin to buy anything at all', subAt: 'buy anything' }),
  tk('In early 2025, as part of a loan deal', 'EARLY 2025 · IMF LOAN DEAL', ['EL SALVADOR MAKES ACCEPTING BITCOIN VOLUNTARY', { text: 'Shops no longer have to take it', at: 'have to take' }], { hl: 1, cues: { 'have to take': 'have to take' } }),
  chart('But back in November 2021', { title: '2019–2021', unit: 'US$ per bitcoin (approximate)', xr: [2019, 2022], yr: [0, 75000], yticks: [3900, 29000, 69000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2019, 2020, 2021], series: upto(2021.86).filter(p => p[0] >= 2018.96), draw: 3, notes: [{ x: 2021.86, y: 69000, text: 'Nov 2021: ≈ $69,000', dy: 20, dx: -300 }] }),
  pz('Remember the pizza. Two pizzas. Six hundred', 6.9e8, 3.2e7, 'NOVEMBER 2021', '≈ $69,000', { text: '$690 million' }),

  // ================= VII. THE YEAR IT ALL BROKE
  chap('[VII · THE YEAR IT ALL BROKE', 7, 'The Year It All Broke', '2022', 'courthouses'),
  ph('In March 2022, the cheap money stops', 'eccles', { label: ['MARCH 2022', 'the Fed starts raising rates, fast'], cam: { z0: 1.15, z1: 1.3, f0: [.5, .4], f1: [.5, .35] } }),
  big('And when the cheap money stops', 'What was built on cheap money?', { look: 'black', size: 96 }),
  { at: 'First, Terra. Terra was a "stablecoin"', type: 'list', title: 'Terra: a “stablecoin”', items: [{ text: 'meant to stay at $1', at: 'a' }, { text: 'not backed by dollars', at: 'b' }, { text: 'held up by an algorithm…', at: 'c' }, { text: '…and a sister coin, Luna', at: 'd' }], cues: { a: 'exactly one dollar', b: "wasn't backed", c: 'algorithm', d: 'called Luna' } },
  num('People were being offered around twenty percent', { label: 'OFFERED FOR HOLDING IT', text: '≈ 20% a year', size: 170, sub: 'when banks paid almost nothing', subAt: 'banks paid' }),
  chart('In May 2022, the dollar coin slips below one dollar', { title: 'May 2022: the “dollar” coin', unit: 'US$ (approximate)', xr: [0, 14], yr: [0, 1.1], yticks: [.1, .5, 1], yfmt: v => '$' + v, xticks: [1, 7, 13], xfmt: v => ({ 1: '7 May', 7: '13 May', 13: '19 May' })[v], series: [[0, 1], [1, 1], [2, .99], [3, .7], [4, .6], [5, .3], [6, .15], [8, .12], [10, .07], [14, .05]], color: '#B3261E', draw: 5, hline: 1, stamp: 'BROKEN', stampAt: 'almost worthless' }),
  num('Tens of billions of dollars, gone in about a week', { label: 'TERRA + LUNA · MAY 2022', text: 'tens of billions', size: 130, color: '#B3261E', sub: 'gone in about a week' }),
  num('And bitcoin gets dragged in directly', { label: 'TERRA’S BITCOIN RESERVE', text: '≈ 80,000 BTC', size: 150, sub: 'almost all of it spent trying to save the coin', subAt: 'almost all of that' }),
  { at: 'Like dominoes, the lenders and funds', type: 'list', title: 'Dominoes, 2022', items: [{ text: 'June: lender Celsius freezes withdrawals', at: 'a', stamp: 'FROZEN' }, { text: 'A big crypto hedge fund collapses', at: 'b', stamp: 'GONE' }, { text: 'Then another lender', at: 'c', stamp: 'GONE' }], cues: { a: 'Celsius', b: 'hedge fund', c: 'another lender' } },
  big('And then, the biggest one of all', 'FTX', { look: 'black', size: 200, subAt: 'biggest one' }),
  { at: 'FTX was one of the largest crypto exchanges', type: 'list', title: 'FTX, 2021–22', items: [{ text: 'A Super Bowl advert, with a famous comedian', at: 'a' }, { text: 'Its name on a basketball arena in Miami', at: 'b' }, { text: 'Its young founder on magazine covers', at: 'c' }], cues: { a: 'Super Bowl', b: 'basketball arena', c: 'magazine covers' } },
  { at: "If you've seen our bubbles video: Pets.com", type: 'timeline', title: 'Super Bowl adverts', from: 1998, to: 2024, points: [{ x: 2000.07, year: '2000', label: 'Pets.com', at: 0 }, { x: 2022.1, year: '2022', label: 'FTX', at: .8, color: '#5A1A14' }] },
  tk('In November 2022, a crypto news site publishes', '2 NOVEMBER 2022', ['A LEAKED BALANCE SHEET: FTX’S SISTER TRADING FIRM', { text: 'Much of its money: a token FTX created itself', at: 'created itself' }], { hl: 1, cues: { 'created itself': 'created itself' } }),
  big('Customers panic. In three days', 'And it isn’t there.', { look: 'black', size: 120, label: 'BILLIONS, IN THREE DAYS', subAt: "it isn't there" }),
  num('On the eleventh of November 2022, FTX files', { label: 'FTX, BANKRUPT · 11 NOVEMBER 2022', text: '≈ $8 billion', size: 170, color: '#B3261E', sub: 'of customers’ money missing', subAt: 'customers' }),
  q('Remember Mt. Gox. Same lesson', '“Not your keys, not your coins.”', { hl: ['keys,', 'coins.”'], sub: 'eight years later', subAt: 'Eight years later' }),
  ph('In November 2023, FTX\'s founder', 'courthouses', { label: ['FEDERAL COURTS, NEW YORK', 'Nov 2023: guilty · Mar 2024: 25 years'], labelAt: 'found guilty', cam: { z0: 1.0, z1: 1.15, f0: [.5, .5], f1: [.5, .4] } }),
  num("In March 2024, he's sentenced", { label: 'MARCH 2024 · THE SENTENCE', text: '25 years', size: 190, color: '#B3261E' }),
  pz('Bitcoin falls to around fifteen and a half thousand', 1.55e8, 6.9e8, 'NOVEMBER 2022', '≈ $15,500', { text: '$155 million' }),
  { at: "And here's the strange postscript", type: 'list', title: 'The strange postscript', items: [{ text: 'Most customers promised back more than they lost', at: 'a' }, { text: '…in dollars', at: 'b' }, { text: '…at November 2022 prices', at: 'c', color: '#E8C9B8' }], cues: { a: 'promised back', b: 'measured in dollars', c: 'November 2022 prices' } },
  big("If you'd had one bitcoin on FTX", '1 bitcoin → its November 2022 price', { look: 'paper', size: 78, label: 'PAID BACK IN DOLLARS', sub: 'close to the very bottom', subAt: 'very bottom' }),
  big('That year, a lot of people said crypto was finished', 'Finished?', { look: 'black', size: 170, sub: 'not in the way anyone expected', subAt: 'not in the way' }),

  // ================= VIII. WALL STREET MOVES IN
  chap('[VIII · WALL STREET MOVES IN', 8, 'Wall Street Moves In', '2024–2025', 'cbot'),
  big('For ten years, the crypto industry', 'A bitcoin ETF', { label: 'WHAT THE INDUSTRY WANTED', look: 'paper', size: 130, sub: 'own bitcoin through a normal brokerage account', subAt: 'normal brokerage' }),
  big('For ten years, the answer was no', 'NO.', { look: 'black', size: 220, sub: 'for ten years' }),
  tk('Then, in 2023, a court rules', '10 JANUARY 2024', [{ text: '2023: A COURT SAYS THE REGULATOR’S REASONING DOESN’T HOLD UP', at: 'court' }, { text: 'ELEVEN BITCOIN FUNDS APPROVED, SAME DAY', at: 'Eleven' }], { hl: 1, cues: { court: 'a court rules', Eleven: 'Eleven bitcoin funds' } }),
  num('The biggest is run by BlackRock', { label: 'BLACKROCK’S BITCOIN FUND', text: '$70 billion', size: 180, sub: 'in less than a year: faster than any fund of its kind in history', subAt: 'less than a year' }),
  { at: "If you've seen our video on gold, here's the comparison", type: 'timeline', title: 'Days to reach $70 billion', from: 0, to: 1800, points: [{ x: 341, year: '341 days', label: 'BlackRock’s bitcoin fund', at: .4, color: '#5A1A14' }, { x: 1691, year: '1,691 days', label: 'the biggest gold fund', at: 'b' }], cues: { b: 'biggest gold fund' } },
  { at: 'In April 2024, the halving arrives again', type: 'halving', hl: true, title: 'APRIL 2024: THE FOURTH HALVING', cap: 'LAST COIN ≈ 2140', capAt: 'year 2140', cues: { 'year 2140': 'year 2140', e0: 0.2, e1: .5, e2: .8, e3: 1.1, e4: 'just over three', e5: 'More than nineteen' } },
  pz('In December 2024, for the first time', 1e9, 1.55e8, '5 DECEMBER 2024', '$100,000', { text: '$1 billion' }),
  tk('And then, in March 2025, the President', '6 MARCH 2025', ['EXECUTIVE ORDER: A STRATEGIC BITCOIN RESERVE', { text: 'Filled with coins seized in criminal cases', at: 'seized' }, { text: 'Not to be sold', at: 'not to sell' }], { hl: 2, cues: { seized: 'already seized', 'not to sell': 'not to sell' } }),
  { at: 'Think about that. The same government', type: 'split', q: 'The same government', left: { title: '2014–15', color: '#B3261E', items: ['auctions the dark market’s bitcoin', 'a few hundred dollars a coin'], at: 'auctioned' }, right: { title: '2025', color: '#4E7A5A', items: ['a reserve of it', 'not to be sold'], at: 'now has a reserve' }, cues: { auctioned: 'auctioned off', 'now has a reserve': 'now has a reserve' } },
  chart('On the sixth of October 2025, bitcoin hits', { title: '2022–2025', unit: 'US$ per bitcoin (approximate)', xr: [2022.8, 2026], yr: [0, 135000], yticks: [15500, 69000, 126000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2023, 2024, 2025], series: upto(2025.76).filter(p => p[0] >= 2022.89), draw: 4, notes: [{ x: 2025.76, y: 126000, text: '6 Oct 2025: ≈ $126,000', dy: 30, dx: -340 }] }),
  pz('Remember the pizza. Two pizzas. One point two six billion', 1.26e9, 1e9, '6 OCTOBER 2025', '≈ $126,000', { text: '$1.26 billion', note: 'two pizzas' }),
  tk('Four days later, on the tenth of October', '10–11 OCTOBER 2025', ['THE BIGGEST DAY OF FORCED SELLING IN CRYPTO HISTORY', { text: '≈ $19 billion of borrowed bets wiped out', at: 'nineteen billion' }], { hl: 1, cues: { 'nineteen billion': 'nineteen billion' } }),
  meterAt("Look at the bubble meter. The price hasn't collapsed", 4, { showDesc: false, tag: 'the borrowed money has started to run' }),

  // ================= IX. THE FALL OF 2026
  chap('[IX · THE FALL OF 2026', 9, 'The Fall of 2026', '2026', 'eccles'),
  chart('Bitcoin starts 2026 at about eighty-seven thousand', { title: '2026', unit: 'US$ per bitcoin (approximate; key points only)', xr: [2025.7, 2027], yr: [0, 135000], yticks: [40800, 87500, 126000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2025.76, 2026, 2026.95], xfmt: v => ({ 2025.76: 'Oct 2025', 2026: 'Jan 2026', 2026.95: 'Dec 2026' })[v], series: [[2025.76, 126000], [2025.99, 87500]], draw: 2, notes: [{ x: 2025.99, y: 87500, text: '≈ $87,500', dy: -80, dx: 140 }] }),
  { at: 'One. The money that rushed into those Wall Street funds', type: 'list', title: 'The reported reasons', items: [{ text: '1. Six weeks of fund withdrawals: ≈ $7.8 billion', at: 'a' }, { text: '2. The Fed raises rates: September & December', at: 'b' }, { text: '3. Fears about future quantum computers', at: 'c' }], cues: { a: 'six weeks', b: 'Two. Interest rates', c: 'Three. A newer fear' } },
  big('Those funds were supposed to bring in steady', 'Steady, long-term money?', { look: 'paper', size: 110, sub: 'many people did buy and hold', subAt: 'buy and hold' }),
  { at: 'But a door that makes it easy to get in', type: 'split', q: 'A door works both ways', left: { title: '2024–25', color: '#4E7A5A', items: ['money pours in'], at: 'mostly swung one way' }, right: { title: 'LATE 2026', color: '#B3261E', items: ['money pours out'], at: 'swings the other' }, cues: { 'mostly swung one way': 'mostly swung one way', 'swings the other': 'swings the other' } },
  ph('Two. Interest rates. The Federal Reserve', 'eccles', { label: ['THE FEDERAL RESERVE · 2026', 'rates raised in September, and again in December'], cam: { z0: 1.05, z1: 1.2, f0: [.55, .4], f1: [.55, .35] } }),
  big('Three. A newer fear', 'Quantum computers?', { look: 'black', size: 130, sub: 'many experts say the worry is premature', subAt: 'Many experts' }),
  big('But in a falling market, fear', 'Fear doesn’t wait for experts.', { look: 'black', size: 96 }),
  chart('On the fifth of December, bitcoin touches', { title: '2026', unit: 'US$ per bitcoin (approximate; key points only)', xr: [2025.7, 2027], yr: [0, 135000], yticks: [40800, 87500, 126000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2025.76, 2026, 2026.95], xfmt: v => ({ 2025.76: 'Oct 2025', 2026: 'Jan 2026', 2026.95: 'Dec 2026' })[v], series: [[2025.76, 126000], [2025.99, 87500], [2026.93, 40800], [2026.95, 47700]], color: '#B3261E', draw: 3, notes: [{ x: 2026.93, y: 40800, text: '5 Dec: ≈ $41k', dy: -90, dx: -170 }, { x: 2026.95, y: 47700, text: '12 Dec: ≈ $47.7k', dy: -200, dx: -60, at: 'On the twelfth' }], cues: { 'On the twelfth': 'On the twelfth' } }),
  pz('Remember the pizza. Two pizzas. Four hundred', 4.77e8, 1.26e9, '12 DECEMBER 2026', '≈ $47,700', { text: '$477 million', note: '≈ $785 million less than 14 months ago', noteAt: 'almost eight hundred' }),
  { at: 'Now look at this chart. Every time bitcoin has fallen', type: 'drawdowns', items: [{ pct: 93, label: '2011', at: '2011' }, { pct: 85, label: '2013–15', at: '2013 to 2015' }, { pct: 84, label: '2017–18', at: '2017 to 2018' }, { pct: 77, label: '2021–22', at: '2021 to 2022' }, { pct: 68, label: '2025–26 (so far)', at: 'This fall', color: '#5A1A14' }], cues: { '2011': '2011. Down', '2013 to 2015': '2013 to 2015', '2017 to 2018': '2017 to 2018', '2021 to 2022': '2021 to 2022', 'This fall': 'This fall' } },
  chart('Every one of those times, people wrote', { title: 'Every crash, 2010–2026', unit: 'US$ per bitcoin · log scale (each line is 100× the one below) · approximate', xr: [2010.3, 2027.2], ...LOGY, xticks: [2011, 2014, 2017, 2020, 2023, 2026], series: BTC, draw: 5, foot: 'key points only' }),
  q('Is this time different? Nobody knows', 'Is this time different?', { size: 120, hl: ['different?'], sub: 'nobody knows · not the experts · not the funds · not us', subAt: 'Nobody knows' }),
  big('But there\'s one part of this story', 'One thing hasn’t changed since 2010.', { look: 'black', size: 90 }),

  // ================= CLOSE
  num('Somewhere on that public ledger', { label: 'NEVER MOVED', text: '≈ 1,000,000 BTC', size: 160, look: 'black' }),
  dc('Researchers who studied the very first blocks', 'genesis', { title: 'One early miner', sub: 'about a million coins · believed to be Satoshi’s · never proved', side: 'left', look: 'paper', z0: 1.15, z1: 1.3 }),
  { at: 'Not one of those coins has ever been spent', type: 'list', title: 'Never spent…', items: [{ text: 'at $1,000', at: 'a' }, { text: 'at $20,000', at: 'b' }, { text: 'at $126,000', at: 'c' }], cues: { a: 'Not at a thousand', b: 'Not at twenty', c: 'Not at a hundred' } },
  ph('Whoever controls them could be one of the richest', 'satoshi_statue', { cam: { z0: 1.2, z1: 1.4, f0: [.5, .45], f1: [.5, .4] }, cap: 'if they’re still alive · if they still have the keys' }),
  big("They've never said a word", 'Not a word.', { look: 'black', size: 150 }),
  dc('Now go back to the beginning. January 2009', 'genesis', { title: 'January 2009', sub: 'the genesis block', side: 'left', look: 'paper', z0: 1.0, z1: 1.1 }),
  { at: '"Chancellor on brink of second bailout for banks." A coin', type: 'quote', text: 'Chancellor on brink of second bailout for banks', who: 'The Times, 3 January 2009', size: 92, look: 'paper' },
  { at: 'A coin invented because nobody trusted the banks', type: 'list', title: 'Invented because nobody trusted the banks…', items: [{ text: 'Now sold by Wall Street', at: 'a' }, { text: 'Held in pension funds', at: 'b' }, { text: 'Kept in a government reserve', at: 'c', color: '#E8C9B8' }], cues: { a: 'Now sold', b: 'Held in pension', c: 'government reserve' } },
  q('Currency. Bubble. Revolution', 'Currency. Bubble. Revolution.', { hl: ['Currency.', 'Bubble.', 'Revolution.'], sub: 'it’s been called all three', subAt: 'called all three' }),
  ph('And in a house in Florida, a man who once paid', 'pizza_day', { cam: { z0: 1.0, z1: 1.15, f0: [.5, .45], f1: [.5, .4] }, cap: 'he still says he doesn’t regret it' }),
  pz('Remember the pizza.', 4.77e8, 41, 'TWO PIZZAS', '≈ $47,700 today', { text: '$477 million', dur: 2.5 }),
  { at: '[END SCREEN', type: 'endscreen', kicker: 'WATCH NEXT', title: 'The ENTIRE History of Stock Market BUBBLES', img: b('tulip_semper'), line: 'Every bubble in history follows the same five stages. Which stage is bitcoin in?', question: 'Currency, bubble, or digital gold? One word.', cues: { qAt: 'And in the comments' }, qAt: 'qAt' },
];
const LOOPS = [
  { from: "Hold on to that headline. It's the reason", to: 'Now go back to the beginning. January 2009', text: 'the headline', img: c('genesis') },
];
// phrases used directly as cue names (stampAt: 'some words', items' at: 'some words'…) become cues of their own,
// and every cue name is also set on the shot so custom shots can read it
(function norm() {
  const KEYS = /^(at|go|.*At)$/;
  const walk = (o, cues, top) => { if (!o || typeof o !== 'object') return; for (const k in o) { const v = o[k];
    if (typeof v === 'string' && KEYS.test(k) && !(top && k === 'at') && !(v in cues)) cues[v] = v;
    else if (typeof v === 'object' && k !== 'cues') walk(v, cues, false); } };
  for (const sh of SHOTS) { sh.cues = sh.cues || {}; walk(sh, sh.cues, true); for (const k in sh.cues) { if (typeof sh.cues[k] === 'number') { if (sh[k] === undefined) sh[k] = sh.cues[k]; delete sh.cues[k]; } else if (sh[k] === undefined) sh[k] = k; } }
})();
