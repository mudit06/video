// Bubbles: The ENTIRE History of Stock Market Bubbles. Every shot anchored to a phrase of series/04_VOICEOVER_BUBBLES.md.
const b = s => '@bubbles/' + s, gg = s => '@gold/' + s;
const pt = (at, img, o = {}) => ({ at, type: 'painting', img: b(img), ...o });
const ph = (at, img, o = {}) => ({ at, type: 'photo', img: b(img), ...o });
const ob = (at, img, o = {}) => ({ at, type: 'object', img: b(img), ...o });
const dc = (at, img, o = {}) => ({ at, type: 'doc', img: b(img), h: 900, ...o });
const q = (at, text, o = {}) => ({ at, type: 'question', text, ...o });
const big = (at, text, o = {}) => ({ at, type: 'big', text, ...o });
const num = (at, o) => ({ at, type: 'number', ...o });
const chap = (at, n, title, place, img, o = {}) => ({ at, type: 'card', n, num: n, of: 10, title, place, img: img && b(img), ...o });
const map = (at, o) => ({ at, type: 'map', ...o });
const chart = (at, o) => ({ at, type: 'chart', ...o });
const meterAt = (at, stage, o = {}) => ({ at, type: 'meter', stage, ...o });
const DIFF = (at, o = {}) => q(at, 'This time is different.', { size: 120, hl: ['different.'], ...o });
const OPTS = { footer: 'Education, not financial advice.' };

// ---- custom shots for this film
SHOT.margin = (t, d, p, ctx) => { // $100 down, $900 borrowed: +10% doubles you, −10% wipes you out
  look('paper', ctx.f); txt('BUYING ON MARGIN', W / 2, 140, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  const up = at(ctx, p, 'up', 99), down = at(ctx, p, 'down', 99), x0 = 360, w = 1200, y = 420, h = 150;
  const mv = t < up ? 0 : t < down ? eOut(clamp((t - up) / .8)) * .1 : -eOut(clamp((t - down) / .8)) * .1; // market move
  const total = 1000 * (1 + mv), yours = Math.max(0, total - 900), sx = w / 1100;
  X.save(); X.fillStyle = '#B9AFA0'; X.fillRect(x0 + 100 * sx, y, 900 * sx, h); X.fillStyle = '#7E9C6B'; X.fillRect(x0, y, Math.max(0, yours) * sx, h);
  if (mv > 0) { X.fillStyle = '#7E9C6B'; X.fillRect(x0 + 1000 * sx, y, 100 * mv * 10 * sx, h); }
  X.restore(); inkRect(x0, y, 1000 * sx, h, 4, P.ink, ease(t, .2, .6), ctx.f, 4);
  txt('$900 BORROWED', x0 + 550 * sx, y + 92, F.mono(44, 1), '#3A332C', 'center', ease(t, at(ctx, p, 'borrow', 1), .4));
  txt('$100 yours', x0 + 50 * sx, y - 30, F.hand(52), '#4E7A5A', 'center', ease(t, at(ctx, p, 'put', .6), .4));
  if (t > up && t < down) { txt('+10%', W / 2, 760, F.serif(110, 900), '#4E7A5A', 'center', ease(t, up + .3, .4)); txt('your $100 → $200', W / 2, 860, F.hand(64), '#4E7A5A', 'center', ease(t, up + .8, .4)); }
  if (t >= down) { txt('−10%', W / 2, 760, F.serif(110, 900), '#B3261E', 'center', ease(t, down + .3, .4)); txt('your $100 → $0', W / 2, 860, F.hand(64), '#B3261E', 'center', ease(t, down + .8, .4)); stamp('WIPED OUT', W - 420, 260, t - down - 1.2, { size: 70, color: '#C4362B', rot: .06 }); }
};
SHOT.loop = (t, d, p, ctx) => { // a self-feeding cycle (John Law's machine; the AI circle)
  look('paper', ctx.f); if (p.title) txt(p.title, W / 2, 130, F.serif(60, 700), P.ink, 'center', ease(t, .1, .4));
  const n = p.nodes.length, cx = W / 2, cy = 570, r = 300;
  p.nodes.forEach((s, i) => { const a = at(ctx, typeof s === 'string' ? {} : s, 'at', .4 + i * 1.1), k = ease(t, a, .4), ang = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + Math.cos(ang) * r * 1.35, y = cy + Math.sin(ang) * r;
    const lab = typeof s === 'string' ? s : s.text; X.save(); X.globalAlpha = k; X.translate(x, y); card(-230, -60, 460, 120, i === (p.hl ?? -1) ? '#E8C9B8' : '#EDE2C8', i + 2, true, 0); const ls = wrap(lab, F.serif(40, 700), 420); ls.forEach((l, j) => txt(l, 0, 14 + (j - (ls.length - 1) / 2) * 44, F.serif(40, 700), P.ink, 'center')); X.restore();
    const a2 = ang + 2 * Math.PI / n, k2 = ease(t, a + .5, .5); if (k2 > 0) { X.save(); X.strokeStyle = '#8E2A1E'; X.lineWidth = 6; X.beginPath(); const s0 = ang + .42, s1 = lerp(s0, a2 - .42, k2); for (let u = 0; u <= 1.001; u += .05) { const q_ = lerp(s0, s1, u); const px = cx + Math.cos(q_) * r * 1.35 * .78, py = cy + Math.sin(q_) * r * .78; u ? X.lineTo(px, py) : X.moveTo(px, py); } X.stroke();
      const px = cx + Math.cos(s1) * r * 1.35 * .78, py = cy + Math.sin(s1) * r * .78, dx = -Math.sin(s1) * 1.35, dy = Math.cos(s1), m = Math.hypot(dx, dy); X.fillStyle = '#8E2A1E'; X.beginPath(); X.moveTo(px + dx / m * 22, py + dy / m * 22); X.lineTo(px - dy / m * 14, py + dx / m * 14); X.lineTo(px + dy / m * 14, py - dx / m * 14); X.fill(); X.restore(); } });
  if (p.center) txt(p.center, cx, cy + 20, F.hand(64), '#8E2A1E', 'center', ease(t, at(ctx, p, 'centerAt', n * 1.1 + .8), .5));
  if (p.sub) txt(p.sub, W / 2, H - 60, F.hand(54), '#8E2A1E', 'center', ease(t, at(ctx, p, 'subAt', n * 1.1 + 1.5), .5));
};
const CALI = [[-124.2, 42], [-120, 42], [-120, 39], [-114.6, 35], [-114.7, 32.7], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.7, 39], [-124.4, 40.4]];
SHOT.palace = (t, d, p, ctx) => { // ~1.5 km² of palace gardens vs all of California
  look('paper', ctx.f); txt('“WORTH MORE THAN ALL OF CALIFORNIA”', W / 2, 140, F.mono(38, 1), P.shadow, 'center', ease(t, .1, .4)); txt('a popular calculation, late 1980s', W / 2, 190, F.hand(40), '#8E2A1E', 'center', ease(t, .4, .4));
  const k = ease(t, at(ctx, p, 'cal', 1.2), 1.2); X.save(); X.translate(1160, 540); const s = 52; X.beginPath(); CALI.forEach(([lo, la], i) => { const x = (lo + 119.4) * s * .78, y = -(la - 37.2) * s; i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath();
  X.globalAlpha = k; X.fillStyle = '#D9C9A3'; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 4; X.stroke(); X.restore();
  txt('CALIFORNIA', 1160, 900, F.mono(40, 1), P.ink, 'center', k); txt('≈ 424,000 km²', 1160, 950, F.mono(30, 1), P.shadow, 'center', k);
  const k2 = ease(t, .6, .5), gx = 420, gy = 560; X.save(); X.globalAlpha = k2; const g_ = X.createLinearGradient(gx - 30, gy - 30, gx + 30, gy + 30); g_.addColorStop(0, '#FFF1B8'); g_.addColorStop(1, '#8E6F12'); X.fillStyle = g_; X.fillRect(gx - 7, gy - 7, 14, 14); X.restore();
  if (k2 > 0) { X.save(); X.strokeStyle = '#C4362B'; X.lineWidth = 4; X.beginPath(); X.arc(gx, gy, 60 + 6 * Math.sin(t * 3), 0, 7); X.stroke(); X.restore(); }
  txt('IMPERIAL PALACE, TOKYO', gx, gy + 140, F.mono(34, 1), P.ink, 'center', k2); txt('≈ 1.5 km²  (the dot)', gx, gy + 190, F.hand(46), '#8E2A1E', 'center', k2);
  txt('=', 760, 580, F.serif(150, 900), P.ink, 'center', ease(t, at(ctx, p, 'cal', 1.2) + 1.2, .4)); txt('?', 760, 420, F.serif(70, 900), '#C4362B', 'center', ease(t, at(ctx, p, 'cal', 1.2) + 1.6, .4));
};
SHOT.verdict = (t, d, p, ctx) => { // the meter split in two: LIKE 1929 / LIKE THE RAILWAYS
  look('paper', ctx.f); const aL = at(ctx, p, 'left', .5), aR = at(ctx, p, 'right', 6);
  meter(560, 70, 800, 3 + (Math.sin(t * 1.3) > 0 ? 1 : 0) * (t > aL ? 1 : 0), t, { labels: false }); txt('?', 1420, 140, F.serif(110, 900), '#C4362B', 'center', ease(t, .5, .4));
  inkSeg(W / 2, 260, W / 2, H - 80, 4, P.shadow, ease(t, .2, .6), ctx.f, 3);
  [['LIKE 1929', '#B3261E', W / 4 + 10, aL, p.L], ['LIKE THE RAILWAYS', '#4E7A5A', W * 3 / 4 - 10, aR, p.R]].forEach(([ti, col, cx, a0, items], s) => {
    txt(ti, cx, 330, F.mono(50, 1), col, 'center', ease(t, a0, .4));
    items.forEach((it, i) => { const a = at(ctx, it, 'at', a0 + .8 + i * 1.2), k = ease(t, a, .4); if (k <= 0) return; X.save(); X.globalAlpha = k; X.translate(cx, 440 + i * 125 + (1 - k) * 20); X.rotate(((i * 31 + s * 17) % 7 - 3) * .006); card(-400, -50, 800, 100, s ? '#D5DFC8' : '#EBD3C8', i + 2 + s * 5, true, 0); txt(it.text, 0, 14, F.serif(38, 600), P.ink, 'center'); X.restore(); });
  });
};
DRAW.sock = (x, y, t, open, f) => { // a hand-drawn sock puppet (generic, not any company's mascot)
  X.save(); X.translate(x, y); X.fillStyle = '#C9B8A0'; X.strokeStyle = P.ink; X.lineWidth = 5;
  X.beginPath(); X.moveTo(-90, 0); X.lineTo(-80, -300); X.quadraticCurveTo(-60, -470, 80, -440); X.quadraticCurveTo(190, -410, 170, -330 + open * 10); X.lineTo(40, -330); X.lineTo(70, 0); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#5A1A14'; X.beginPath(); X.moveTo(40, -330); X.lineTo(170, -330 + open * 10); X.lineTo(150, -300 + open * 40); X.lineTo(50, -300 + open * 30); X.closePath(); X.fill();
  for (const [ex, ey] of [[40, -400], [100, -405]]) { X.fillStyle = '#FBF6EA'; X.beginPath(); X.arc(ex, ey, 20, 0, 7); X.fill(); X.stroke(); X.fillStyle = P.ink; X.beginPath(); X.arc(ex + 4, ey + 2, 8, 0, 7); X.fill(); }
  X.restore();
};

const SHOTS = [
  // ================= COLD OPEN
  chart('You could have lost eighty-nine percent', { title: 'Your savings, 1929–1932', unit: 'the Dow Jones, index points', xr: [1929.5, 1932.8], yr: [0, 420], yticks: [41, 381], xticks: [1930, 1931, 1932], series: [[1929.67, 381], [1929.83, 230], [1930.3, 294], [1930.95, 160], [1931.95, 75], [1932.52, 41]], color: '#B3261E', draw: 2, stamp: '−89%', stampAt: 'savings' }),
  meterAt('Every bubble since 1637 has followed', 0, { title: 'SINCE 1637: THE SAME FIVE STAGES', stages: [{ stage: 1, at: .3 }, { stage: 2, at: .7 }, { stage: 3, at: 1.1 }, { stage: 4, at: 1.5 }, { stage: 5, at: 1.9 }], showDesc: false }),
  q('So where is AI right now?', 'So where is AI right now?', { size: 120, hl: ['AI'] }),
  { at: 'If you have a pension', type: 'ticker', date: 'YOUR RETIREMENT MONEY', lines: [{ text: 'Pension. 401(k). Super fund.', at: 'pension' }, { text: 'Part of it is riding on AI', at: 'riding' }], hl: 1, cues: { pension: 'pension', riding: 'riding' } },
  big('A handful of AI-linked companies', 'A HANDFUL OF AI COMPANIES', { label: 'a huge slice of the biggest stock indexes on Earth', look: 'black' }),
  ph('On the ninth of December 2026', 'datacenter', { label: ['WEST VIRGINIA · 9 DECEMBER 2026', 'an AI data-centre build pauses'], notes: [] }),
  { at: 'It was still hunting for the money', type: 'ticker', date: '9–10 DECEMBER 2026', lines: ['AI DATA CENTRE BUILD PAUSED: FINANCING', { text: 'S&P 500: almost −3% the next day', at: 'fell almost' }], hl: 1, big: '−2.9%', bigAt: 'fell almost', cues: { 'fell almost': 'fell almost' } },
  { at: 'Now. Go back almost four hundred years', type: 'title', text: '1637', kicker: 'NOW GO BACK ALMOST 400 YEARS' },
  pt('Haarlem, in the Netherlands. February 1637', 'haarlem', { label: ['HAARLEM · FEBRUARY 1637', 'Jacob van Ruisdael, View of Haarlem'] }),
  pt('A room above a tavern', 'tavern', { cam: { z0: 1.0, z1: 1.18, f0: [.5, .5], f1: [.45, .45] } }),
  ob('The thing for sale is a flower bulb', 'tulip_semper', { look: 'black', title: 'A tulip.', sub: 'the most expensive flower in the world' }),
  num('In the weeks before, the rarest tulip bulbs', { img: b('tulip_marrel'), label: 'THE RAREST BULBS, WINTER 1636–37', text: '= a house', size: 170 }),
  pt('The auctioneer opens the bidding', 'tavern2', { cam: { z0: 1.05, z1: 1.3, f0: [.5, .5], f1: [.5, .4] } }),
  big('And nobody bids', 'Nobody bids.', { look: 'black', sub: 'not one person in the room', subAt: 'Not one person' }),
  { at: "Here's the strange part. That silent room", type: 'montage', imgs: [b('tulip_semper'), b('exchange_alley'), b('lmr'), b('radio_family'), b('crt_computer')], cues: ['again and again', 'Over shares', 'Over railways', 'radios', 'websites'], photo: [0, 0, 0, 1, 1], labels: ['1637 · tulips', '1720 · a company nobody understood', '1845 · railways', '1929 · radio', '2000 · websites'] },
  DIFF('This time is different.'),
  q('So why do humans keep doing this', 'How do you tell a bubble from a real revolution, before it’s too late?', { hl: ['bubble', 'revolution'] }),
  { at: 'An investor named John Templeton', type: 'quote', text: "this time it's different", who: 'the four most dangerous words in investing, according to Sir John Templeton', size: 100, look: 'black' },
  big('Remember those words', 'Said before every crash in history.', { look: 'black', size: 90 }),
  pt('And to hear them the first time', 'brueghel_satire', { cam: { z0: 1.0, z1: 1.15, f0: [.5, .5], f1: [.45, .45] } }),
  { at: '[THE ENTIRE HISTORY', type: 'title', text: 'BUBBLES', kicker: 'THE ENTIRE HISTORY OF STOCK MARKET' },

  // ================= THE BUBBLE METER
  meterAt('Before we start, one tool', 0, { title: 'ONE TOOL: THE BUBBLE METER', showDesc: false }),
  { at: 'Economists who study manias describe five stages', type: 'meter', stage: 0, tag: 'after Kindleberger & Minsky', stages: [{ stage: 0, at: 0 }, { stage: 1, at: 'Stage one' }, { stage: 2, at: 'Stage two' }, { stage: 3, at: 'Stage three' }, { stage: 4, at: 'Stage four' }, { stage: 5, at: 'Stage five' }], cues: { 'Stage one': 'Stage one', 'Stage two': 'Stage two', 'Stage three': 'Stage three', 'Stage four': 'Stage four', 'Stage five': 'Stage five' } },
  meterAt('Keep your eye on this meter', 5, { showDesc: false, tag: 'by the end, you’ll read it yourself' }),

  // ================= I. TULIPS
  chap('[I · THE FLOWER', 1, 'The Flower That Cost a House', 'THE DUTCH REPUBLIC · 1637', 'tulip_semper'),
  map('Look at this map. In the 1600s, the Dutch Republic', { cam0: [5, 52, 3.2], cam1: [20, 20, .42], fly: 7, title: 'THE DUTCH REPUBLIC · 1630s', labels: [[5.3, 52.6, 'DUTCH\nREPUBLIC', 'big']], countries: [{ name: 'Netherlands', at: .5, color: '#E0662B', alpha: .5 }], routes: [{ pts: [[4.9, 52.4], [-5, 49], [-18, 28], [-15, 5], [18, -35], [60, -20], [80, 5], [105, -6], [120, 20], [130, 33]], at: 'Japan', dur: 3 }, { pts: [[4.9, 52.4], [-5, 49], [-30, 25], [-62, 15]], at: 'Caribbean', dur: 2 }], cities: [[4.9, 52.37, 'Amsterdam', 'stock exchange']], cues: { Japan: 'from Japan', Caribbean: 'Caribbean', 'stock exchange': 'stock exchange' }, approx: true }),
  pt("It has the world's first big stock exchange", 'exchange_ams', { label: ['AMSTERDAM', 'the courtyard of the Exchange'], cam: { z0: 1.0, z1: 1.2, f0: [.5, .55], f1: [.5, .5] } }),
  pt('And the most fashionable way to show off', 'syndics', { notes: [{ x: .5, y: .8, text: 'money to show off', at: .4 }] }),
  ob('Tulips came from the Ottoman Empire', 'iznik_tulip', { title: 'From the Ottoman Empire', sub: 'exotic, and beautiful' }),
  ob('And the most beautiful of all were the "broken" tulips', 'tulip_marrel', { look: 'black', title: '“Broken” tulips', sub: 'flames and feathers of colour' }),
  ob("Here's the twist nobody knew at the time", 'aphid', { look: 'paper', title: 'The flames were a virus', sub: 'carried by tiny insects (aphids)', stamp: 'SICK', stampAt: 'were sick' }),
  ob('And because nobody understood the virus', 'tulip_cos', { look: 'paper', title: 'Every flamed bulb: a lottery ticket', sub: 'tulip book, 1637' }),
  meterAt('Stage one on the meter', 1),
  { at: 'By the mid-1630s, ordinary people start to join in', type: 'montage', imgs: [b('weaver'), b('baker'), b('tavern2')], cues: ['Weavers', 'Bakers', 'Innkeepers'], labels: ['weavers', 'bakers', 'innkeepers'], badge: 2 },
  { at: 'And they discover a trick', type: 'list', title: "You don't have to own the bulb", items: [{ text: 'Bulbs sit in the ground all winter', at: 'a' }, { text: 'So people trade pieces of paper', at: 'b' }, { text: 'Promises to deliver a bulb in the spring', at: 'c' }], cues: { a: 'Bulbs sit', b: 'trade pieces of paper', c: 'Promises to deliver' } },
  { at: '[SKETCH: the wind trade', type: 'sketch', src: 'Dutch tavern trading, 1636–37', B: 'L', left: { puppet: 'trader', name: 'Trader' }, right: { puppet: 'seller', name: 'Seller' }, backdrop: b('tavern') },
  { at: "That's real, or close to it", type: 'real', img: b('tavern'), text: 'WINDHANDEL', src: '“trading in wind”' },
  num('Stage two. Stage three. Prices for the rarest bulbs', { label: 'THE RAREST BULBS', text: 'thousands of guilders', size: 120, sub: 'a skilled craftsman: a few hundred a year', badge: 3 }),
  pt('And then, in the first week of February 1637', 'haarlem', { cam: { z0: 1.15, z1: 1.3, f0: [.5, .5], f1: [.55, .5] }, label: ['HAARLEM · FEBRUARY 1637', 'the buyers don’t turn up'] }),
  dc('Within days, the panic spreads', 'tulip_cos', { title: 'Worthless paper', sub: 'promises to buy bulbs', side: 'left', cap: 'a tulip catalogue page, 1630s' }),
  meterAt('Stage five.', 5),
  { at: "Now, here's where we have to be honest", type: 'list', title: 'You may have heard…', items: [{ text: 'It ruined the Dutch economy', at: 'a', stamp: 'MYTH' }, { text: 'People threw themselves into canals', at: 'b', stamp: 'MYTH' }, { text: 'A sailor ate a bulb thinking it was an onion', at: 'c', stamp: 'MYTH' }], cues: { a: 'ruined the Dutch', b: 'canals', c: 'onion' } },
  dc('Most of that comes from a book written two hundred years later', 'mackay', { title: 'Mackay, 1841', sub: 'written 200 years later', side: 'left', cap: 'Extraordinary Popular Delusions and the Madness of Crowds' }),
  pt('When the historian Anne Goldgar', 'floras_wagon', { label: ['THE RECORDS SAY', 'few bankruptcies · the economy barely noticed'] }),
  big('The legend is much bigger than the crash', 'The legend is bigger than the crash.', { size: 100 }),
  meterAt('But the shape of it, the meter, was real', 5, { showDesc: false, tag: 'next time: money itself' }),

  // ================= II. JOHN LAW
  chap('[II · THE MAN WHO PRINTED FRANCE', 2, 'The Man Who Printed France', 'PARIS · 1720', 'john_law'),
  pt('Meet John Law', 'john_law', { flat: true, label: ['JOHN LAW · 1671–1729', 'gambler · mathematician · convicted murderer'] }),
  pt('In 1694, in London, he kills a man in a duel', 'london_1720', { label: ['LONDON · 1694', 'a duel · a death sentence · an escape'], labelAt: 'kills a man' }),
  pt('Twenty years later, he\'s in Paris', 'regent', { flat: true }),
  pt('France is broke. The old king, Louis the Fourteenth', 'louis14', { label: ['LOUIS XIV · d. 1715', 'wars + Versailles = enormous debt'] }),
  pt('his palace at Versailles', 'versailles'),
  pt('And now he\'s dead, and the man running France', 'regent', { flat: true, label: ['THE REGENT', 'Philippe, Duke of Orléans'] }),
  { at: "Law's idea is this", type: 'list', title: "Law's idea", items: [{ text: 'Gold and silver are too scarce', at: 'a' }, { text: 'Let a bank issue paper money', at: 'b' }, { text: 'More money → more trade → more taxes', at: 'c' }, { text: 'Problem solved.', at: 'd', color: '#E8C9B8' }], cues: { a: 'too scarce', b: 'paper money instead', c: 'More money', d: 'Problem solved' } },
  meterAt('Stage one. Something new: paper money', 1, { desc: ['Paper money in France', '', '', '', ''] }),
  dc('The Regent says yes. In 1716, Law opens a bank', 'louisiana', { title: 'The Mississippi Company', sub: 'France’s colony along the Mississippi', side: 'left', cues: {}, cap: 'Delisle, Carte de la Louisiane, 1718' }),
  ob('And then he combines the two', 'banknote_1720', { look: 'black', title: 'Bank + Company', sub: 'notes from one, shares in the other' }),
  { at: '[SKETCH: the plan', type: 'sketch', src: 'the Mississippi System, 1719', B: 'L', left: { puppet: 'law', name: 'John Law' }, right: { puppet: 'regent', name: 'The Regent' }, backdrop: b('versailles') },
  { at: "That's real. The bank printed notes", type: 'loop', title: "That's real.", hl: 0, nodes: [{ text: 'The bank prints notes', at: 'printed notes' }, { text: 'People buy shares with them', at: 'buy shares' }, { text: 'The share price rises', at: 'price rose' }, { text: 'People want more notes', at: 'more notes' }], center: 'and the bank prints more', centerAt: 'printed more', cues: { 'printed notes': 'bank printed notes', 'buy shares': 'notes to buy shares', 'price rose': 'share price rose', 'more notes': 'wanted more notes', 'printed more': 'bank printed more' } },
  q('Hold on to that. When the money buying the shares', 'When the money buying the shares is printed by the people selling them, the bubble has no floor.', { size: 76, hl: ['no', 'floor.'] }),
  chart('In 1719, shares in the Mississippi Company', { title: 'Mississippi Company shares', unit: 'livres per share (approximate)', xr: [1719, 1721.2], yr: [0, 11000], yticks: [500, 5000, 10000], xticks: [1719, 1720, 1721], series: [[1719, 500], [1719.4, 650], [1719.6, 1100], [1719.7, 3000], [1719.8, 6000], [1719.9, 9500], [1719.97, 10000]], draw: 3, notes: [{ x: 1719, y: 500, text: '≈ 500', dy: -70, dx: 40 }, { x: 1719.97, y: 10000, text: '≈ 10,000', dy: 10, dx: 140 }], badge: 2, foot: 'simplified' }),
  dc('Crowds pack a narrow street in Paris', 'quincampoix', { title: 'Rue Quincampoix', sub: 'trading day and night', side: 'left' }),
  big('A hunchback reportedly rents out his back', 'millionaire', { label: 'A NEW WORD IS BORN · PARIS, 1719', subAt: 'millionaire', size: 170, color: '#8E6F12', sub: '(the hunchback desk: a famous anecdote)' }),
  meterAt('Stage three. Euphoria.', 3),
  pt('In January 1720, John Law, the gambler', 'john_law', { flat: true, label: ['JANUARY 1720', 'Controller-General of the finances of France'], cam: { z0: 1.1, z1: 1.35, f0: [.5, .35], f1: [.5, .28] } }),
  ob('And then people do the sensible thing', 'banknote_1720', { look: 'paper', title: 'paper → gold', sub: 'they start turning their paper back into gold', badge: 4 }),
  meterAt('Stage four.', 4),
  { at: 'Law tries everything', type: 'list', title: 'Law tries everything', items: [{ text: 'Bans holding much gold', at: 'a' }, { text: 'Devalues the shares by decree', at: 'b' }, { text: 'Nothing works.', at: 'c', color: '#E8C9B8' }], cues: { a: 'He bans', b: 'devalues', c: 'Nothing works' } },
  chart('By the end of 1720, the shares have collapsed', { title: 'The collapse', unit: 'livres per share (approximate)', xr: [1719, 1721.2], yr: [0, 11000], yticks: [500, 5000, 10000], xticks: [1719, 1720, 1721], series: [[1719, 500], [1719.4, 650], [1719.6, 1100], [1719.7, 3000], [1719.8, 6000], [1719.9, 9500], [1719.97, 10000], [1720.2, 9000], [1720.4, 7000], [1720.6, 5000], [1720.8, 3500], [1720.95, 2000], [1721.2, 700]], draw: 2.5, color: '#B3261E', stamp: 'FLED IN DISGUISE', stampAt: 'fled France', badge: 5, cues: { 'fled France': 'fled France' } }),
  pt('He dies poor, in Venice, in 1729', 'venice_law', { label: ['VENICE · 1729', 'John Law dies poor'] }),
  dc("And France doesn't trust paper money again", 'tafereel', { title: 'The Great Mirror of Folly', sub: 'Amsterdam, 1720', side: 'left' }),
  map('But that same year, 1720, something even stranger', { cam0: [2.35, 48.86, 4], cam1: [0.5, 50.5, 3.5], fly: 3, cities: [[2.35, 48.86, 'Paris', .2], [-0.12, 51.5, 'London', 'Channel']], arrows: [{ from: [2.2, 49.2], to: [-0.2, 51.3], at: 'Channel', label: 'same year, 1720' }], cues: { Channel: 'across the Channel' } }),

  // ================= III. SOUTH SEA
  chap('[III · NEWTON LOSES A FORTUNE', 3, 'Newton Loses a Fortune', 'LONDON · 1720', null, { img: gg('newton_kneller') }),
  pt('London. Britain has the same problem as France', 'london_1720', { label: ['LONDON · 1720', 'huge war debts'] }),
  dc('And it has a company with a solution', 'south_sea_house', { title: 'The South Sea Company', sub: 'on paper: trade with South America · in practice: barely any', side: 'left' }),
  { at: 'What it really does is a deal with the government', type: 'loop', title: 'The deal', nodes: [{ text: 'Government debt', at: 'a' }, { text: 'swapped for South Sea shares', at: 'b' }, { text: 'Government: cheaper debt', at: 'c' }, { text: 'Shareholders ride the price', at: 'd' }], cues: { a: 'own government debt', b: 'swap it', c: 'cheaper debt', d: 'ride the share price' } },
  chart('In January 1720, a South Sea share costs', { title: 'South Sea Company shares, 1720', unit: '£ per share (approximate)', xr: [1720, 1721], yr: [0, 1100], yticks: [130, 500, 1000], yfmt: v => '£' + v, xticks: [1720, 1720.5, 1721], xfmt: v => v === 1720 ? 'Jan' : v === 1721 ? 'Jan 1721' : 'Jul', series: [[1720, 128], [1720.15, 180], [1720.25, 330], [1720.38, 550], [1720.45, 750], [1720.5, 1000]], draw: 3, badge: 3 }),
  meterAt('Stage three. And when there\'s euphoria in one stock', 3, { desc: ['', '', 'Any stocks.', '', ''] }),
  big('So hundreds of new companies appear', 'HUNDREDS OF NEW COMPANIES', { label: 'LONDON · 1720', look: 'paper' }),
  { at: 'Look at a few of the ideas', type: 'list', title: 'Real 1720 ideas', items: [{ text: 'A wheel for perpetual motion', at: 'a' }, { text: 'Importing jackasses from Spain', at: 'b' }, { text: 'Trading in human hair', at: 'c' }], cues: { a: 'a wheel for', b: 'jackasses', c: 'human hair' } },
  { at: 'And the most famous of all', type: 'quote', text: 'A company for carrying out an undertaking of great advantage, but nobody to know what it is.', who: 'prospectus, as the story goes, 1720', img: b('bubble_cards') },
  { at: '[SKETCH: the mystery company', type: 'sketch', src: 'the 1720 “undertaking” story', B: 'R', left: { puppet: 'investor1720', name: 'Investor' }, right: { puppet: 'promoter', name: 'Promoter' }, backdrop: b('exchange_alley') },
  dc('According to the story, he collects thousands', 'exchange_alley', { title: 'Gone by the afternoon', sub: 'historians aren’t sure it happened exactly like that', side: 'left', stamp: 'BELIEVABLE', stampAt: 'completely believable', cues: { 'completely believable': 'completely believable' } }),
  { at: 'And now the most brilliant man in Britain', type: 'painting', img: gg('newton_kneller'), label: ['ISAAC NEWTON', 'Master of the Royal Mint · South Sea shareholder'], labelAt: 'Master of the Royal Mint' },
  num('In the spring, he sells', { img: gg('newton_kneller'), label: 'NEWTON SELLS · SPRING 1720', text: 'A healthy profit.', size: 110, color: '#4E7A5A' }),
  chart('And then he watches the price keep climbing', { title: "Newton's trade", unit: '£ per share (approximate)', xr: [1720, 1721], yr: [0, 1100], yticks: [130, 500, 1000], yfmt: v => '£' + v, xticks: [1720, 1720.5, 1721], xfmt: v => v === 1720 ? 'Jan' : v === 1721 ? 'Jan 1721' : 'Jul', series: [[1720, 128], [1720.15, 180], [1720.25, 330], [1720.38, 550], [1720.45, 750], [1720.5, 1000], [1720.6, 950], [1720.68, 800], [1720.73, 500], [1720.8, 300], [1720.95, 190]], draw: 6, notes: [{ x: 1720.28, y: 360, text: 'Newton sells: profit', dy: -110, dx: -150 }, { x: 1720.47, y: 850, text: 'buys back in. Near the top.', at: 'Near the top', dy: -60, dx: 230 }], cues: { 'Near the top': 'Near the top' } }),
  meterAt('Stage four. Insiders', 4),
  meterAt('Stage five. By September', 5, { tag: 'by December: back near where they started' }),
  num('Newton reportedly lost around twenty thousand pounds', { img: gg('newton_kneller'), label: 'NEWTON’S LOSS (REPORTED)', from: 0, to: 20000, prefix: '£', sub: 'millions in today’s money', dur: 1.5 }),
  { at: 'And you may have heard his famous line', type: 'quote', text: 'I can calculate the motions of the heavenly bodies, but not the madness of people.', who: 'attributed to Isaac Newton', img: gg('newton_kneller'), stamp: 'PROBABLY NOT HIS', stampAt: 'Probably not his', cues: { 'Probably not his': 'Probably not his' } },
  q("But the fact that the smartest man in the country", "It isn't stupidity that drives a bubble. It's the fear of watching everyone else get rich without you.", { size: 72, hl: ['stupidity', 'fear'] }),
  dc('The artist William Hogarth made a print about it', 'hogarth_south_sea', { h: 980, z1: 1.35, focus: [.5, .45], cap: 'William Hogarth, The South Sea Scheme, 1721', circles: [{ x: .5, y: .45, rx: .2, ry: .2, at: 'A wheel of fortune' }], cues: { 'A wheel of fortune': 'A wheel of fortune' } }),
  big('And Parliament passed a law, the Bubble Act', 'THE BUBBLE ACT', { label: 'PARLIAMENT · JUNE 1720', sub: 'much harder to start a new company' }),
  map('[MAP BEAT', { cam0: [3, 50.5, 2.6], cam1: [3, 50.5, 2.9], title: 'THREE BUBBLES IN UNDER 100 YEARS', cities: [[4.9, 52.37, 'Amsterdam · 1637', 'Amsterdam', 60, -10], [2.35, 48.86, 'Paris · 1720', 'Paris', 60, 10], [-0.12, 51.5, 'London · 1720', 'London', -60, -10, 'right']], circles: [{ at_: [4.9, 52.37], at: 'Amsterdam', rx: 50, ry: 40 }, { at_: [2.35, 48.86], at: 'Paris', rx: 50, ry: 40 }, { at_: [-0.12, 51.5], at: 'London', rx: 50, ry: 40, note: 'each: the richest city\nin the world at the time', nx: -260, ny: 330 }], cues: { Amsterdam: 'Amsterdam', Paris: 'Paris', London: 'London' } }),
  q("That's not a coincidence", 'Bubbles happen where people have money, and believe something new will make them richer.', { look: 'paper', size: 76, hl: ['money,', 'new'] }),
  q('So where was the next richest place on Earth?', 'So where was the next richest place on Earth?'),

  // ================= IV. RAILWAYS
  chap('[IV · THE RAILWAY KING', 4, 'The Railway King', 'BRITAIN · 1845', 'hudson'),
  pt('Britain, the 1840s', 'rain_steam', { label: ['BRITAIN · 1840s', 'the steam railway'], labelAt: 'steam railway' }),
  meterAt('Stage one. Something genuinely new', 1, { desc: ['The steam railway', '', '', '', ''] }),
  ob('The first lines are a huge success', 'rocket', { look: 'paper', title: 'faster than anything on land', sub: 'and railway shares pay good dividends', subAt: 'dividends' }),
  dc('So by 1845, everyone wants a railway', 'lmr', { title: 'Railway mania', sub: 'everyone wants railway shares', side: 'left', cap: 'railway handbill, 1830s', badge: 2 }),
  big('Hundreds of new railway companies are proposed', 'HUNDREDS OF NEW RAILWAYS', { label: 'lines from everywhere to everywhere', look: 'paper' }),
  pt('And the man at the centre of it all is George Hudson', 'hudson', { flat: true, label: ['GEORGE HUDSON · 1800–1871', '“the Railway King”'], notes: [{ x: .5, y: .9, text: '1,000+ miles of line', at: 'thousand miles' }], cues: { 'thousand miles': 'thousand miles' } }),
  { at: 'Stage three. And everyone is buying', type: 'montage', imgs: [b('darwin'), b('bronte')], cues: ['Darwin', 'Brontë'], labels: ['Charles Darwin · railway shareholder', 'the Brontë sisters · railway shareholders'], badge: 3 },
  { at: '[SKETCH: the shareholder meeting', type: 'sketch', src: 'the Hudson inquiries, 1849', B: 'R', left: { puppet: 'shareholder1849', name: 'Shareholder' }, right: { puppet: 'hudson', name: 'George Hudson' }, backdrop: b('viaduct') },
  big("That's real. When investigators went through", 'THE BOOKS, 1849', { label: 'HUDSON’S COMPANIES · THE INQUIRY', look: 'paper' }),
  { at: 'they found he had been paying dividends', type: 'loop', title: "That's real.", hl: 0, nodes: [{ text: 'Old shareholders get “dividends”', at: 'b' }, { text: 'paid from new shareholders’ money', at: 'c' }, { text: 'the price looks safe, more buy in', at: 5.9 }], center: 'not profit', centerAt: 6.3, cues: { b: 'paying dividends', c: 'paid in by new' } },
  pt('He was disgraced and fled abroad', 'hudson', { flat: true, cam: { z0: 1.2, z1: 1.35, f0: [.5, .35], f1: [.5, .3] }, stamp: 'DISGRACED' }),
  meterAt('Railway shares crash', 5, { tag: 'thousands lose their savings' }),
  q("But here's the twist this whole video needs", "When the bubble burst, the railways didn't disappear.", { hl: ["didn't"] }),
  pt('The tracks were real. The stations were real', 'viaduct', { label: ['BRITAIN · c. 1850', 'one of the densest railway networks on Earth'], labelAt: 'densest' }),
  { at: 'Hold on to that. Some bubbles leave nothing', type: 'split', q: 'Two kinds of bubble', left: { title: 'LEAVES PAPER', color: '#B3261E', items: ['tulip promises', 'mystery companies'], at: .3 }, right: { title: 'LEAVES A RAILWAY', color: '#4E7A5A', items: ['tracks', 'stations'], at: 'leave behind a railway' }, cues: { 'leave behind a railway': 'leave behind a railway' } },
  q('That difference, between a bubble that builds something', 'Which kind is AI?', { sub: 'the question for the last chapter', size: 110, hl: ['AI?'] }),

  // ================= V. 1929
  chap('[V · SHOESHINE BOYS', 5, 'Shoeshine Boys and Margin', 'USA · 1929', 'wall_street_1929'),
  ph('America. The 1920s', 'model_t', { label: ['USA · 1920s', 'the new richest country on Earth'] }),
  { at: "And there's a flood of new technology", type: 'montage', imgs: [b('model_t'), b('power_lines'), b('radio_family')], cues: ['Cars', 'Electricity', 'radio'], photo: [1, 1, 1], labels: ['cars', 'electricity', 'radio'] },
  meterAt('Stage one.', 1, { desc: ['Radio, cars, electricity', '', '', '', ''] }),
  big('And the first sign of what\'s coming', 'FLORIDA', { label: 'NOT WALL STREET', look: 'black', color: '#E0662B' }),
  ph('In the mid-1920s, Florida land becomes the hottest', 'florida_boom', { label: ['FLORIDA · 1925', 'swamp sold as building plots'], notes: [{ x: .5, y: .85, text: 'bought & resold before anyone visits', at: 'resold several times' }], cues: { 'resold several times': 'resold several times' } }),
  big('In Miami, so many people are trading land', 'Land deals blocking the traffic', { label: 'MIAMI · 1925', size: 96, sub: '(reportedly)', badge: 3 }),
  ph('Then in 1926, the buyers dry up', 'miami_hurricane', { label: ['MIAMI · SEPTEMBER 1926', 'the hurricane'], labelAt: 'hurricane' }),
  meterAt('Stage five. A warning', 5, { tag: 'almost nobody listens' }),
  dc('The hottest stock in America is RCA', 'rca_ad', { title: 'RCA', sub: 'the Radio Corporation of America', side: 'left', badge: 2 }),
  { at: "But the real fuel of the 1920s boom isn't radio", type: 'margin', cues: { put: 'Put down a hundred', borrow: 'Borrow the other', up: 'go up ten percent', down: 'go down ten percent' } },
  big('Hold that thought.', 'Hold that thought.', { look: 'black', size: 110 }),
  meterAt('Stage two. Stage three. By 1929', 3, { desc: ['', 'Prices climb', 'Ordinary Americans pile in', '', ''], stages: [{ stage: 2, at: 0 }, { stage: 3, at: 'Stage three' }], cues: { 'Stage three': 'Stage three' } }),
  { at: 'buying shares with borrowed money', type: 'list', title: 'Buying shares with borrowed money', items: [{ text: 'Taxi drivers', at: 'a' }, { text: 'Waiters', at: 'b' }, { text: 'Housewives', at: 'c' }], cues: { a: 'Taxi drivers', b: 'Waiters', c: 'Housewives' }, badge: 3 },
  ph("There's a famous story that the banker Joseph Kennedy", 'shoeshine', { label: ['THE SHOESHINE TIP', 'probably a legend'], labelAt: 'probably a legend' }),
  chart('The Dow Jones peaks on the third of September 1929', { title: 'The Dow Jones, 1921–1929', unit: 'index points', xr: [1921.5, 1929.8], yr: [0, 420], yticks: [100, 200, 300, 381], xticks: [1922, 1924, 1926, 1928], series: [[1921.6, 64], [1922.5, 95], [1923.5, 90], [1924.5, 100], [1925.5, 140], [1926.5, 160], [1927.5, 180], [1928.3, 210], [1928.9, 300], [1929.3, 320], [1929.67, 381]], notes: [{ x: 1929.67, y: 381, text: '381 · 3 Sep 1929', dy: -50, dx: -170 }], draw: 3, badge: 3 }),
  { at: "And in the middle of October, one of America's most famous economists", type: 'quote', text: 'a permanently high plateau', who: 'Irving Fisher, Yale economist, October 1929', img: b('fisher'), photo: true, size: 90 },
  DIFF('This time is different.', { look: 'paper' }),
  big('Nine days later, it begins', 'Nine days later.', { look: 'black' }),
  ph('Thursday, the twenty-fourth of October', 'wall_street_1929', { label: ['THURSDAY 24 OCTOBER 1929', 'Black Thursday'], notes: [] }),
  ob('Prices fall so fast that the ticker machines', 'ticker', { look: 'black', title: 'the ticker can’t keep up' }),
  ph('Crowds gather outside the New York Stock Exchange', 'nyse_1929'),
  big('And then Tuesday, the twenty-ninth', 'BLACK TUESDAY', { label: '29 OCTOBER 1929', look: 'black', color: '#E0662B' }),
  { at: '[SKETCH: the margin call', type: 'sketch', src: 'margin calls, October 1929', B: 'L', left: { puppet: 'broker', name: 'Broker' }, right: { puppet: 'investor29', name: 'Mr Thompson' }, backdrop: b('nyse_1929') },
  { at: 'Remember: ten percent down, ninety percent borrowed', type: 'loop', title: 'The margin spiral', hl: 3, nodes: [{ text: 'Prices fall', at: 'a' }, { text: 'Brokers demand money back', at: 'b' }, { text: "Investors can't pay", at: 'c' }, { text: 'Brokers sell their shares', at: 'd' }], center: 'more margin calls', centerAt: 'more margin calls', cues: { a: 'When prices fall', b: 'brokers demand', c: "Investors can't pay", d: 'brokers sell', 'more margin calls': 'more margin calls' } },
  meterAt('Stage five. And it\'s a machine for making panic', 5),
  { at: '[SUBSCRIBE LINE', type: 'subscribe', imgs: [b('tulip_semper'), b('banknote_1720'), b('rocket'), b('ticker'), b('gpu')], cues: { go: 'subscribe now' } },
  chart('The crash of October 1929 is just the start', { title: 'The Dow Jones, 1929–1932', unit: 'index points', xr: [1929.5, 1932.8], yr: [0, 420], yticks: [41, 100, 200, 381], xticks: [1930, 1931, 1932], series: [[1929.67, 381], [1929.83, 230], [1930.0, 248], [1930.3, 294], [1930.6, 220], [1930.95, 160], [1931.2, 190], [1931.5, 140], [1931.95, 75], [1932.25, 70], [1932.52, 41]], color: '#B3261E', draw: 5, notes: [{ x: 1932.52, y: 41, text: '41 · July 1932: −89%', at: 'eighty-nine percent', dy: -80, dx: -200 }], cues: { 'eighty-nine percent': 'lost about eighty' } }),
  num('Think about what that means', { label: '$1,000 IN SEPTEMBER 1929 → SUMMER 1932', from: 1000, to: 110, prefix: '$', dur: 2.5, cues: { go: 'a hundred and ten dollars' } }),
  chart("And it doesn't come back for twenty-five years", { title: '25 years to get back', unit: 'Dow Jones, index points (approximate)', xr: [1928, 1955.5], yr: [0, 420], yticks: [41, 200, 381], xticks: [1930, 1935, 1940, 1945, 1950, 1955], series: [[1928, 210], [1929.67, 381], [1930.3, 294], [1931.95, 75], [1932.52, 41], [1933.5, 100], [1937.1, 190], [1938.3, 99], [1939.5, 150], [1942.3, 93], [1946.4, 210], [1949.4, 165], [1951, 260], [1953, 280], [1954.9, 382]], draw: 3.5, notes: [{ x: 1954.9, y: 382, text: 'Nov 1954', dy: -50, dx: -110 }], hline: 381 }),
  { at: "The crash doesn't cause the Great Depression on its own", type: 'photo', img: b('breadline'), label: ['THE GREAT DEPRESSION', 'bank failures · less money · trade wars'] },
  ({ at: 'And afterwards, America changes the rules', type: 'photo', img: gg('fdr'),  label: ['1934', 'the Securities and Exchange Commission'], labelAt: 'Securities' }),
  big('Everyone swears it will never happen again', 'Never again.', { look: 'black', sub: '(everyone swears)' }),

  // ================= VI. POSEIDON
  chap('[VI · THE NICKEL RUSH', 6, 'The Nickel Rush', 'AUSTRALIA · 1969', 'outback'),
  map('Look at this map. Western Australia. 1969', { cam0: [134, -26, 1.4], cam1: [121, -28.5, 3.4], fly: 4, countries: [{ name: 'Australia', at: .3, color: '#E0662B', alpha: .18 }], labels: [[122, -24, 'WESTERN AUSTRALIA', 'big']], cities: [[121.47, -30.75, 'Kalgoorlie', 1.5], [121.5, -28.8, 'Windarra', 'Windarra'], [151.2, -33.87, 'Sydney', 1]], cues: { Windarra: 'Windarra' } }),
  { at: 'The world needs nickel', type: 'list', title: 'The world needs nickel', items: [{ text: 'Steel', at: 'a' }, { text: 'Jet engines', at: 'b' }, { text: 'The war in Vietnam', at: 'c' }, { text: 'Canadian miners on strike', at: 'd', color: '#E8C9B8' }], cues: { a: 'For steel', b: 'jet engines', c: 'Vietnam', d: 'strike' } },
  meterAt('Stage one.', 1, { desc: ['A metal everyone needs', '', '', '', ''] }),
  ph('In September 1969, a small mining company called Poseidon', 'outback', { label: ['WINDARRA, WESTERN AUSTRALIA · SEPT 1969', 'Poseidon announces a nickel find'] }),
  chart('Before the news, Poseidon shares', { title: 'Poseidon shares, 1969–70', unit: 'Australian dollars (approximate)', xr: [1969.6, 1970.4], yr: [0, 300], yticks: [1, 100, 200, 280], yfmt: v => '$' + v, xticks: [1969.75, 1970, 1970.25], xfmt: v => ({ 1969.75: 'Oct 69', 1970: 'Jan 70', 1970.25: 'Apr 70' })[v] || v, series: [[1969.6, .8], [1969.72, 6], [1969.8, 40], [1969.88, 110], [1969.95, 200], [1970.12, 280]], draw: 5, notes: [{ x: 1969.6, y: .8, text: 'under $1', dy: -60, dx: 80 }, { x: 1970.12, y: 280, text: 'Feb 1970: ≈ $280', dy: 110, dx: 40 }], badge: 3 }),
  { at: '[SKETCH: the Sydney pub', type: 'sketch', src: 'the 1969–70 nickel boom', B: 'R', left: { puppet: 'drinker', name: 'Drinker' }, right: { puppet: 'mate', name: 'Mate' }, backdrop: b('goldfields') },
  { at: "That's close to real", type: 'real', img: b('goldfields'), text: 'CLOSE TO REAL', src: 'dozens of tiny “nickel” companies, 1969–70 · Kalgoorlie, pictured c. 1900' },
  ob('And then people look at the numbers', 'nickel_ore', { look: 'paper', title: 'Windarra: real, but smaller', sub: 'and harder to mine than the price assumed', badge: 4 }),
  chart("Poseidon's shares collapse", { title: 'Poseidon falls', unit: 'Australian dollars (approximate)', xr: [1969.6, 1975], yr: [0, 300], yticks: [1, 100, 200, 280], yfmt: v => '$' + v, xticks: [1970, 1972, 1974], series: [[1969.6, .8], [1969.88, 110], [1970.12, 280], [1970.3, 140], [1970.6, 70], [1971, 35], [1972, 20], [1973, 12], [1974.5, 4]], color: '#B3261E', draw: 3, badge: 5 }),
  big('Australians still use the phrase', '“You’ve backed a Poseidon.”', { size: 100, sub: 'and an inquiry changes Australia’s market rules', subAt: 'holds an inquiry' }),
  meterAt('Same five stages. A different continent', 5, { showDesc: false, tag: 'a metal, not a flower' }),

  // ================= VII. TOKYO
  chap('[VII · THE PALACE WORTH CALIFORNIA', 7, 'The Palace Worth California', 'TOKYO · 1989', 'palace'),
  map('Look at this map. Tokyo. The 1980s', { cam0: [138, 36, 1.4], cam1: [139.7, 35.7, 4.2], fly: 4, countries: [{ name: 'Japan', at: .3, color: '#C4362B', alpha: .2 }], cities: [[139.75, 35.68, 'Tokyo', .8]] }),
  ph('After the war, Japan has rebuilt itself', 'ginza1987', { label: ['TOKYO · 1987', 'the economic miracle'] }),
  meterAt('Stage one: something new. A whole economy', 1, { desc: ['A whole economy that seems to have found a better way', '', '', '', ''] }),
  { at: 'And money is cheap', type: 'loop', title: 'Cheap money', nodes: [{ text: 'Banks lend against land', at: 'a' }, { text: 'Land prices rise', at: 'b' }, { text: 'So banks lend more', at: 'c' }], cues: { a: 'Banks lend', b: 'land prices rise', c: 'lend more' } },
  meterAt('Stage two. Stage three.', 3),
  { at: 'By the end of the 1980s, a popular calculation', type: 'palace', cues: { cal: 'all the land in the state of California' } },
  ph('Golf club memberships trade like shares', 'rockefeller', { label: ['NEW YORK · 1989', 'Japanese buyers take Rockefeller Center'], labelAt: 'Rockefeller' }),
  chart('On the twenty-ninth of December 1989', { title: 'The Nikkei, 1984–1989', unit: 'index points', xr: [1984, 1990.1], yr: [0, 42000], yticks: [10000, 20000, 30000, 38916], yfmt: v => v.toLocaleString('en-US'), xticks: [1984, 1986, 1988, 1990], series: [[1984, 10000], [1985, 12000], [1986, 13500], [1986.9, 18500], [1987.8, 21000], [1988.5, 27000], [1989, 30000], [1989.5, 34000], [1989.99, 38916]], draw: 3, notes: [{ x: 1989.99, y: 38916, text: '38,916 · 29 Dec 1989', dy: -30, dx: -260 }], badge: 3 }),
  DIFF('This time is different. That\'s what everyone says', { sub: 'Japan’s economy is different.' }),
  ph('Then the Bank of Japan raises interest rates', 'boj', { label: ['BANK OF JAPAN', 'raises interest rates'] }),
  chart("And here's the scary part", { title: 'No Black Tuesday. It just keeps falling.', unit: 'Nikkei, index points (approximate)', xr: [1989, 2004], yr: [0, 42000], yticks: [7600, 20000, 38916], yfmt: v => v.toLocaleString('en-US'), xticks: [1990, 1995, 2000], series: [[1989.99, 38916], [1990.8, 23000], [1991.3, 27000], [1992.6, 14300], [1994, 20000], [1996.4, 22000], [1998.8, 13000], [2000.2, 20000], [2001.7, 9500], [2003.3, 7600]], color: '#B3261E', draw: 6, notes: [{ x: 2003.3, y: 7600, text: '2003: −80%', dy: -150, dx: -60 }], badge: 5 }),
  q('How long did it take the Nikkei to get back', 'How long to get back to the 1989 peak?'),
  chart('Thirty-four years. February 2024', { title: '34 years.', unit: 'Nikkei, index points (approximate)', xr: [1989, 2024.4], yr: [0, 42000], yticks: [7600, 20000, 38916], yfmt: v => v.toLocaleString('en-US'), xticks: [1990, 2000, 2010, 2020], series: [[1989.99, 38916], [1992.6, 14300], [1996.4, 22000], [1998.8, 13000], [2000.2, 20000], [2003.3, 7600], [2007.5, 18000], [2009.2, 7100], [2012.9, 10000], [2015.5, 20800], [2018, 24000], [2020.2, 17000], [2021.1, 30000], [2022.5, 26500], [2023.5, 33000], [2024.14, 39100]], draw: 2, hline: 38916, notes: [{ x: 2024.14, y: 39100, text: 'Feb 2024', dy: -40, dx: -110 }] }),
  q('There are people who bought at the top', "Bought in 1989. Money back when they had grandchildren.", { look: 'paper', size: 84 }),

  // ================= VIII. DOT-COM
  chap('[VIII · THE SOCK PUPPET', 8, 'The Sock Puppet', 'THE INTERNET · 2000', 'crt_computer'),
  ob('The 1990s. And something genuinely world-changing', 'crt_computer', { look: 'paper', title: 'The internet.', sub: 'email · the web · online shopping' }),
  meterAt('Stage one. And this time, it really is a revolution', 1, { desc: ['The internet. A real revolution.', '', '', '', ''] }),
  { at: 'In August 1995, a small company called Netscape', type: 'ticker', date: '9 AUGUST 1995', lines: ['WEB-BROWSER MAKER NETSCAPE GOES PUBLIC', { text: 'First day: price more than doubles', at: 'more than doubles' }, { text: 'Profit: barely any. It doesn’t matter.', at: "It doesn't matter" }], hl: 1, cues: { 'more than doubles': 'more than doubles', "It doesn't matter": "It doesn't matter" } },
  meterAt('Stage two.', 2),
  { at: 'In December 1996, the chairman of the Federal Reserve', type: 'quote', text: 'irrational exuberance', who: 'Alan Greenspan, Federal Reserve chairman, 5 December 1996', size: 110, sub: '' },
  big('Markets wobble for a day', '3+ more years of climbing', { label: 'AFTER A ONE-DAY WOBBLE', badge: 2 }),
  { at: 'Stage three. And the new phrase is', type: 'list', title: '“The new economy”', items: [{ text: 'Profits? Old rules.', at: 'a', stamp: 'OUT' }, { text: '“Eyeballs”', at: 'b' }, { text: 'Users. Growth.', at: 'c' }], cues: { a: "don't apply", b: 'eyeballs', c: 'Users' }, badge: 3 },
  DIFF('This time is different.'),
  { at: '[SKETCH: the pitch', type: 'sketch', src: 'dot-com pitches, 1999–2000', B: 'R', left: { puppet: 'founder', name: 'Founder', }, right: { puppet: 'vc', name: 'Investor' }, backdrop: b('crt_computer') },
  { at: "That's real. Pets.com ran a Super Bowl advert", type: 'timeline', title: "That's real: one company, one year", from: 1999.9, to: 2001, points: [{ x: 2000.07, year: 'JAN 2000', label: 'Super Bowl ad', at: 'a' }, { x: 2000.15, year: 'FEB 2000', label: 'Goes public', at: 'b' }, { x: 2000.88, year: 'NOV 2000', label: 'Shutting down', at: 'c', color: '#5A1A14' }], cues: { a: 'Super Bowl advert', b: 'went public', c: 'shutting down' } },
  chart('The Nasdaq, the index packed with tech stocks', { title: 'The Nasdaq, 1995–2002', unit: 'index points (approximate)', xr: [1995, 2003], yr: [0, 5400], yticks: [1114, 2500, 5048], yfmt: v => v.toLocaleString('en-US'), xticks: [1996, 1998, 2000, 2002], series: [[1995, 750], [1996, 1050], [1997, 1300], [1998, 1700], [1998.8, 1500], [1999.3, 2500], [1999.8, 3300], [2000.19, 5048], [2000.4, 3500], [2000.6, 4200], [2000.95, 2500], [2001.3, 1700], [2001.7, 1400], [2002.3, 1800], [2002.77, 1114]], draw: 5, notes: [{ x: 2000.19, y: 5048, text: '10 Mar 2000', dy: -30, dx: 170 }, { x: 2002.77, y: 1114, text: 'Oct 2002: −78%', dy: -160, dx: -70 }], badge: 5 }),
  big('Thousands of dot-com companies disappear', 'Trillions of paper wealth: gone.', { look: 'black', size: 100 }),
  pt('But remember the railway king', 'hudson', { flat: true, cam: { z0: 1.05, z1: 1.2, f0: [.5, .4], f1: [.5, .35] } }),
  ph('The dot-com bubble left something behind too', 'fibre', { label: ['“DARK FIBRE”', 'buried cable, mostly unused after the crash'], labelAt: 'Dark' }),
  ph('And over the next twenty years', 'datacenter', { cap: 'streaming · social media · cloud computing · this website' }),
  chart('And some of the survivors became giants', { title: 'Amazon shares, 1998–2003', unit: 'US$, at the time (approximate)', xr: [1998, 2003.9], yr: [0, 115], yticks: [6, 50, 106], yfmt: v => '$' + v, xticks: [1998, 2000, 2002], series: [[1998, 20], [1998.9, 60], [1999.3, 80], [1999.6, 60], [1999.95, 106], [2000.4, 60], [2000.95, 20], [2001.3, 12], [2001.75, 6], [2002.5, 16], [2003.9, 53]], draw: 3, notes: [{ x: 2001.75, y: 6, text: '−90%+', dy: -80 }], foot: 'pre-split prices' }),
  { at: 'So was the dot-com boom a bubble', type: 'split', q: 'The dot-com boom', left: { title: 'A BUBBLE?', color: '#B3261E', items: ['Absolutely.'], at: 'a bubble' }, right: { title: 'THE INTERNET REAL?', color: '#4E7A5A', items: ['Absolutely.'], at: 'Was the internet real' }, cues: { 'a bubble': 'a bubble', 'Was the internet real': 'Was the internet real' } },
  q('Hold on to that. It\'s the key to the last chapter', 'Both things were true at the same time.', { hl: ['Both'] }),

  // ================= IX. 2008 & 2021
  chap('[IX · THE SAME FIVE STAGES', 9, 'The Same Five Stages', '2008 & 2021', null, { img: b('nyse_1929') }),
  { at: "We'll go fast through the next two", type: 'meter', title: '2008', stage: 0, desc: ['New products that bundle home loans', 'Banks lend to almost anyone', '“House prices have never fallen nationwide”', 'Some investors quietly bet against it', 'Lehman Brothers collapses'], stages: [{ stage: 0, at: 0 }, { stage: 1, at: 'Stage one' }, { stage: 2, at: 'Stage two' }, { stage: 3, at: 'Stage three' }, { stage: 4, at: 'Stage four' }, { stage: 5, at: 'Stage five' }], cues: { 'Stage one': 'Stage one', 'Stage two': 'Stage two', 'Stage three': 'Stage three', 'Stage four': 'Stage four', 'Stage five': 'Stage five' } },
  { at: '2021. Stage one: cheap money', type: 'meter', title: '2021', stage: 1, desc: ['Cheap money · trading apps', 'Meme stocks · $69m digital art · a dog coin', 'Meme stocks · $69m digital art · a dog coin', '', '2022 (full story: our Bitcoin video)'], stages: [{ stage: 1, at: 0 }, { stage: 3, at: 'Stage two' }, { stage: 5, at: 'Stage five' }], cues: { 'Stage two': 'Stage two', 'Stage five': 'Stage five' } },
  q('Notice anything?', 'Different decades. Different technology. Same five stages.', { hl: ['Same'], look: 'paper' }),
  big('Which brings us to now', 'NOW.', { look: 'black', size: 200 }),

  // ================= X. AI
  chap('[X · THE AI BOOM', 10, 'The AI Boom', '2023–2026', 'gpu'),
  { at: 'November 2022. A company called OpenAI', type: 'ticker', date: '30 NOVEMBER 2022', lines: ['A CHATBOT CALLED CHATGPT IS RELEASED', { text: '≈ 2 months: more users than almost any app in history', at: 'two months' }], hl: 0, cues: { 'two months': 'two months' } },
  meterAt('Stage one. Something genuinely new', 1, { desc: ['AI that talks back', '', '', '', ''] }),
  big('And then the money arrives', 'And then the money arrives.', { look: 'black', size: 96 }),
  ob('To build and run AI, you need enormous numbers', 'gpu', { look: 'black', title: 'specialised chips', sub: 'most of them made by one company: Nvidia' }),
  chart('In a few years, Nvidia goes from a company', { title: 'Nvidia: market value', unit: 'US$ trillions (approximate)', xr: [2022.8, 2025.95], yr: [0, 5.5], yticks: [1, 2, 3, 4, 5], yfmt: v => '$' + v + 'tn', xticks: [2023, 2024, 2025], series: [[2022.8, .4], [2023.4, 1.0], [2023.9, 1.2], [2024.2, 2.2], [2024.45, 3.0], [2024.9, 3.4], [2025.25, 2.6], [2025.55, 4.0], [2025.82, 5.0]], draw: 4, notes: [{ x: 2025.82, y: 5, text: 'Oct 2025: first $5tn company', dy: -45, dx: -330 }], badge: 2 }),
  ph('Stage two. The world\'s biggest tech companies spend', 'datacenter', { label: ['DATA CENTRES', 'hundreds of billions of dollars a year'], badge: 2 }),
  ph('drawing as much electricity as whole cities', 'power_lines', { cap: 'as much electricity as whole cities' }),
  { at: 'And a new kind of company appears to build them', type: 'loop', title: '“Neoclouds”', nodes: [{ text: 'Neoclouds borrow heavily', at: 'a' }, { text: 'buy chips, build buildings', at: 'b' }, { text: 'some borrowing backed by the chip makers', at: 'c' }], hl: 2, cues: { a: 'borrow heavily', b: 'buy the chips', c: 'backed' } },
  pt('Remember John Law? Hold on to that', 'john_law', { flat: true, cam: { z0: 1.1, z1: 1.25, f0: [.5, .35], f1: [.5, .3] } }),
  { at: 'In 2026, the Fed starts raising interest rates', type: 'ticker', date: '2026', lines: ['THE FED STARTS RAISING INTEREST RATES', 'Borrowing gets more expensive'], badge: 4 },
  { at: 'And on the ninth of December 2026', type: 'ticker', date: '9–10 DECEMBER 2026', lines: [{ text: 'NSCALE PAUSES A GIANT WEST VIRGINIA CAMPUS', at: 'pauses construction' }, { text: 'Reports: still waiting on an Nvidia guarantee', at: 'credit guarantee' }, { text: 'S&P 500: about −3% the next day', at: 'falls about three' }, { text: 'Nvidia: down almost half from its peak (reported)', at: 'almost half' }], hl: 2, cues: { 'pauses construction': 'pauses construction', 'credit guarantee': 'credit guarantee', 'falls about three': 'falls about three', 'almost half': 'almost half' }, src: 'figures rechecked on recording day' },
  q('So. Is AI a bubble?', 'Is AI a bubble?', { size: 140, hl: ['bubble?'] }),
  meterAt("Let's hold up the meter", 3, { showDesc: false, tag: 'and let’s be fair to both sides' }),
  { at: "Here's what looks like the old bubbles", type: 'verdict', L: [{ text: 'Prices rising faster than profits', at: 'a' }, { text: 'Huge amounts of borrowed money', at: 'b' }, { text: 'Lending to their own customers', at: 'c' }, { text: '“This time is different”', at: 'd' }], R: [{ text: 'The technology is real', at: 'e' }, { text: 'Hundreds of millions use it weekly', at: 'f' }, { text: 'Chips, buildings, power lines: physical', at: 'g' }, { text: 'Could carry the next 20 years', at: 'h' }], cues: { left: "Here's what looks like the old", a: 'faster than profits', b: 'borrowed money', c: 'own customers', d: 'saying this time', right: 'like the railways and', e: 'technology is real', f: 'Hundreds of millions', g: 'physical things', h: 'next twenty years' } },
  q('So which is it?', 'So which is it?', { size: 120 }),
  q('Honestly? Nobody knows yet', 'Honestly? Nobody knows yet.', { sub: 'not the analysts on TV · not us · anyone who says they know is guessing' }),
  { at: 'What history does tell us is this', type: 'split', q: 'Both can be true at the same time', left: { title: 'THE TECHNOLOGY', color: '#4E7A5A', items: ['can be real'], at: .4 }, right: { title: 'THE PRICES', color: '#B3261E', items: ['can still be a bubble'], at: 'prices can still' }, cues: { 'prices can still': 'prices can still' } },
  meterAt("You've got the meter now", 3, { showDesc: false, title: 'WHERE IS THE NEEDLE?', tag: 'you decide' }),

  // ================= CLOSE
  pt('Go back to Haarlem. February 1637', 'tavern', { cam: { z0: 1.0, z1: 1.2, f0: [.5, .5], f1: [.5, .45] }, label: ['HAARLEM · FEBRUARY 1637', 'the room above the tavern'] }),
  { at: "Every bubble we've seen", type: 'montage', imgs: [b('tulip_semper'), b('quincampoix'), b('hogarth_south_sea'), b('lmr'), b('florida_boom'), b('wall_street_1929'), b('outback'), b('palace'), b('crt_computer')], cues: ['tulips', 'Mississippi', 'South Sea', 'railways', 'Florida', '1929', 'Poseidon', 'Tokyo', 'the dot-coms'], photo: [0, 0, 0, 0, 1, 1, 1, 1, 0] },
  big('Not always with a bang', 'Silence.', { look: 'black', size: 160, sub: 'for the first time, nobody wants to buy', subAt: 'nobody wants to buy' }),
  { at: 'And every one of them started with something real', type: 'montage', imgs: [b('tulip_marrel'), b('banknote_1720'), b('rocket'), b('radio_family'), b('fibre')], cues: ['beautiful flower', 'new kind of money', 'A railway', 'A radio', 'The internet'], photo: [0, 0, 0, 1, 1] },
  q("It's not the new thing that makes a bubble", "It's not the new thing that makes a bubble. It's what we tell ourselves about it.", { hl: ['tell', 'ourselves'] }),
  DIFF('This time is different.'),
  big('Maybe. It\'s been said before', 'Maybe.', { look: 'black', size: 150, sub: "It's been said before.", subAt: 'said before' }),
  { at: '[END SCREEN', type: 'endscreen', kicker: 'WATCH NEXT', title: 'The ENTIRE History of GOLD', img: gg('mansa_musa_atlas'), line: 'When bubbles burst, people run to the same place. For five thousand years, it’s been the same soft yellow metal.', question: 'AI: bubble, or revolution? One word.', cues: { qAt: 'And in the comments' }, qAt: 'qAt' },
];
const LOOPS = [
  { from: 'Hold on to that. When the money buying the shares', to: 'Remember John Law? Hold on to that', text: 'no floor', img: b('john_law') },
  { from: 'Hold on to that. Some bubbles leave nothing', to: 'But remember the railway king', text: 'the railway', img: b('lmr') },
  { from: 'Hold that thought.', to: 'Remember: ten percent down', text: '10% down…', img: b('ticker') },
];
