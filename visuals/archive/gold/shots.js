// Gold: The ENTIRE History of GOLD. Shot list, every shot anchored to a phrase of 06_VOICEOVER_GOLD_v2.md.
// at: phrase where the shot starts ('[...' = a card/sting/mark line). cues: phrases inside the shot.
const g = s => '@gold/' + s;
const pt = (at, img, o = {}) => ({ at, type: 'painting', img: g(img), ...o });
const ph = (at, img, o = {}) => ({ at, type: 'photo', img: g(img), ...o });
const ob = (at, img, o = {}) => ({ at, type: 'object', img: g(img), ...o });
const dc = (at, img, o = {}) => ({ at, type: 'doc', img: g(img), h: 900, ...o });
const sc = (at, o = {}) => ({ at, type: 'scale', ...o });
const q = (at, text, o = {}) => ({ at, type: 'question', text, ...o });
const big = (at, text, o = {}) => ({ at, type: 'big', text, ...o });
const num = (at, o) => ({ at, type: 'number', ...o });
const chap = (at, n, title, place, img, o = {}) => ({ at, type: 'card', n: n || undefined, num: n || undefined, of: 11, title, place, img: img && g(img), ...o });
const map = (at, o) => ({ at, type: 'map', ...o });
const chart = (at, o) => ({ at, type: 'chart', ...o });
const OPTS = { footer: '' };
const CROESUS_FACE = { z0: 1.0, z1: 1.5, f0: [.5, .45], f1: [.38, .2] };

// ---- custom shots for this film
SHOT.pools = (t, d, p, ctx) => { // all the gold ever mined ≈ 4.5 Olympic pools
  look('paper', ctx.f); txt('ALL THE GOLD EVER MINED', W / 2, 150, F.mono(40, 1), P.shadow, 'center', ease(t, .1, .4));
  const go = at(ctx, p, 'go', 1.5), pw = 300, phh = 150;
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 330, y = 430, fill = clamp((t - go - i * .45) / .45) * (i === 4 ? .5 : 1);
    X.save(); X.fillStyle = '#9FC3CF'; X.fillRect(x, y, pw, phh); for (let l = 1; l < 8; l++) { X.strokeStyle = 'rgba(255,255,255,.6)'; X.lineWidth = 2; X.beginPath(); X.moveTo(x, y + l * phh / 8); X.lineTo(x + pw, y + l * phh / 8); X.stroke(); }
    const gg = X.createLinearGradient(x, y, x + pw, y + phh); gg.addColorStop(0, '#FFF1B8'); gg.addColorStop(.5, P.gold); gg.addColorStop(1, '#8E6F12'); X.fillStyle = gg; X.fillRect(x, y, pw * fill, phh); X.restore();
    inkRect(x, y, pw, phh, 5, P.ink, ease(t, .2 + i * .1, .5), ctx.f, 20 + i);
  }
  txt('≈ 4½ Olympic swimming pools', W / 2, 760, F.serif(84, 800), P.ink, 'center', ease(t, go + 2.2, .5));
  txt('almost all of it still exists', W / 2, 850, F.hand(58), '#8E2A1E', 'center', ease(t, go + 2.9, .5));
};
SHOT.room = (t, d, p, ctx) => { // Atahualpa's ransom room, drawn to scale
  look('paper', ctx.f); stamp("THAT'S REAL.", W - 360, 170, t - .3, { size: 70, color: '#C4362B', rot: .06 });
  const x0 = 360, y0 = 260, rw = 1100, rh = 560, hand = .55 + .45 * 0; // room wall, elevation view
  inkRect(x0, y0, rw, rh, 6, P.ink, ease(t, .2, .8), ctx.f, 31);
  const fill = eOut(clamp((t - at(ctx, p, 'go', 2)) / 3)), lvl = y0 + rh - rh * .62 * fill;
  const gg = X.createLinearGradient(0, lvl, 0, y0 + rh); gg.addColorStop(0, '#FFF1B8'); gg.addColorStop(.4, P.gold); gg.addColorStop(1, '#7A5A12');
  X.fillStyle = gg; X.beginPath(); X.moveTo(x0 + 6, y0 + rh - 6); for (let i = 0; i <= 40; i++) X.lineTo(x0 + 6 + (rw - 12) * i / 40, lvl + Math.sin(i * 1.7) * 10 * fill); X.lineTo(x0 + rw - 6, y0 + rh - 6); X.fill();
  const hy = y0 + rh - rh * .62; X.save(); X.setLineDash([16, 12]); X.strokeStyle = '#C4362B'; X.lineWidth = 4; X.beginPath(); X.moveTo(x0, hy); X.lineTo(x0 + rw, hy); X.stroke(); X.restore();
  txt('the height of a raised hand', x0 + rw - 20, hy - 18, F.hand(48), '#C4362B', 'right', ease(t, 1.2, .5));
  inkSeg(x0, y0 + rh + 50, x0 + rw, y0 + rh + 50, 3, P.shadow, ease(t, .6, .6), ctx.f, 3); txt('about 22 feet', x0 + rw / 2, y0 + rh + 100, F.mono(36, 1), P.shadow, 'center', ease(t, .8, .4));
  txt('17 feet wide', x0 - 30, y0 + rh / 2, F.mono(30, 1), P.shadow, 'right', ease(t, 1, .4));
  txt('CAJAMARCA · 1532–33', x0, 200, F.mono(30, 1), P.shadow, 'left', ease(t, .3, .4));
};
SHOT.peg = (t, d, p, ctx) => { // Bretton Woods: currencies -> dollar -> gold
  look('paper', ctx.f); txt('BRETTON WOODS, 1944', W / 2, 130, F.mono(36, 1), P.shadow, 'center', ease(t, .1, .4));
  const cur = [['£', 'POUND'], ['F', 'FRANC'], ['DM', 'MARK'], ['¥', 'YEN'], ['L', 'LIRA']], a1 = at(ctx, p, 'dollar', .5), a2 = at(ctx, p, 'gold', 2.5);
  cur.forEach(([s, n], i) => { const x = 260 + i * 350, y = 330, k = ease(t, a1 + i * .15, .4); X.save(); X.globalAlpha = k; card(x - 120, y - 70, 240, 140, '#EDE2C8', i + 2, true, 0); txt(s, x, y + 10, F.serif(70, 800), P.ink, 'center'); txt(n, x, y + 50, F.mono(22, 1), P.shadow, 'center'); X.restore();
    inkSeg(x, y + 80, lerp(x, W / 2, .85), 560, 4, P.shadow, ease(t, a1 + .4 + i * .15, .5), ctx.f, i); });
  const k = ease(t, a1 + 1, .5); X.save(); X.globalAlpha = k; card(W / 2 - 170, 580, 340, 140, '#B8C6A6', 9, true, 0); txt('$', W / 2, 670, F.serif(90, 900), '#2F4A3E', 'center'); X.restore();
  inkSeg(W / 2, 730, W / 2, 840, 6, P.ink, ease(t, a2, .5), ctx.f, 7);
  if (t > a2 + .3) { goldIngot(W / 2 - 40, 900, 1.6); goldIngot(W / 2 + 40, 900, 1.6); goldIngot(W / 2, 860, 1.6); txt('$35 = 1 oz of gold', W / 2 + 260, 905, F.hand(56), '#8E2A1E', 'left', ease(t, a2 + .5, .4)); }
};
DRAW.oracle = (x, y, t, open, f) => {
  for (const dx of [-70, 0, 70]) inkSeg(x, y - 240, x + dx * 1.3, y - 40, 7, P.ink, 1, f, 40 + dx);
  X.fillStyle = '#8E6F12'; X.beginPath(); X.ellipse(x, y - 250, 120, 34, 0, 0, Math.PI); X.closePath(); X.fill(); X.strokeStyle = P.ink; X.lineWidth = 4; X.stroke();
  for (let i = 0; i < 16; i++) { const u = ((i / 16) + t * .09) % 1, sx = x + Math.sin(u * 7 + i) * (30 + 70 * u) * (1 + open * .5), sy = y - 270 - u * (300 + 60 * open), r = 50 + 100 * u;
    const gr = X.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, `rgba(120,110,125,${(.3 + .15 * open) * (1 - u * .7)})`); gr.addColorStop(1, 'rgba(120,110,125,0)'); X.fillStyle = gr; X.fillRect(sx - r, sy - r, r * 2, r * 2); }
  for (const ex of [-34, 34]) { X.fillStyle = `rgba(255,214,110,${.6 + .4 * open})`; X.beginPath(); X.ellipse(x + ex, y - 470, 16, 7 + 3 * open, 0, 0, 7); X.fill(); }
};

const SHOTS = [
  // ================= COLD OPEN
  big('Keep your gold in 1933 America', '10 YEARS IN PRISON', { img: g('double_eagle_1907'), label: 'KEEP YOUR GOLD · AMERICA, 1933', look: 'black', color: '#E0662B', stamp: 'ILLEGAL', stampAt: 'ten years in prison' }),
  q('Why does every government want it?', 'Why does every government want it?', { hl: ['every', 'government'] }),
  pt("There's gold in the phone", 'circuit', { cam: { z0: 1.3, z1: 1.6, f0: [.5, .5], f1: [.55, .45] }, light: true, notes: [{ x: .55, y: .45, text: 'gold', at: 'A few flakes', size: 70 }] }),
  { at: 'Almost every ounce of gold humans', type: 'pools', cues: { go: 'Melt it all down' } },
  q('So who owns it?', 'So who owns it? And why do the powerful keep fighting over it?', { hl: ['owns', 'fighting'] }),
  { at: 'April 1933. If you live in America', type: 'doc', img: g('eo6102'), h: 980, focus: [.5, .2], z1: 1.15, cap: 'Executive Order 6102 · 5 April 1933' },
  ob('own more than a hundred', 'double_eagle_1907', { label: ['MORE THAN $100 IN GOLD COINS?', 'hand it over'] }),
  { at: 'you have a few weeks to hand them over', type: 'doc', img: g('eo6102'), h: 980, focus: [.5, .4], z1: 1.25, circles: [{ x: .5, y: .3, rx: .42, ry: .05, at: 'a few weeks' }, { x: .5, y: .87, rx: .45, ry: .06, at: 'ten thousand dollar fine' }], cap: 'Executive Order 6102 · 5 April 1933' },
  num('So Americans hand in their gold.', { img: g('double_eagle_1907'), label: 'THE GOVERNMENT PAYS, PER OUNCE', from: 0, to: 20.67, prefix: '$', dec: 2, cues: { go: 'twenty dollars' } }),
  num('Nine months later', { label: 'NEW PRICE OF GOLD · JANUARY 1934', from: 20.67, to: 35, prefix: '$', dec: 2, arrow: true, cues: { go: 'To thirty five' } }),
  num('Overnight, the gold it just collected', { label: 'THE GOVERNMENT’S GOLD, OVERNIGHT', from: 0, to: 69, prefix: '+', suffix: '%', sub: 'For the government. Not for the people who handed it in.', cues: { go: 'seventy percent' } }),
  { at: "Here's the strange part. Gold isn't much use", type: 'list', title: 'Gold is almost useless', items: [{ text: "You can't eat it", at: "can't eat it" }, { text: 'Too soft for tools', at: 'too soft' }, { text: 'Nearly half: jewellery', at: 'jewellery' }, { text: 'The rest: sits in vaults', at: 'sits in vaults' }], cues: { "can't eat it": "You can't eat it", 'too soft': 'too soft', jewellery: 'jewellery', 'sits in vaults': 'sits in vaults' } },
  { at: 'And for five thousand years', type: 'montage', imgs: [g('croesus_solon_honthorst'), g('augustus'), g('fort_knox')], cues: ['kings', 'empires', 'central banks'], photo: [0, 0, 1] },
  q('Why? Why does a soft yellow metal', 'Why does a soft yellow metal outlast every empire?', { hl: ['yellow', 'empire'] }),
  sc('It comes down to a scale.', { line: 'It comes down to a scale.', from: 0, tip: -.55, sub: 'trust goes down → gold goes up', cues: { go: 'When trust goes down' } }),
  sc('Remember the scale.', { from: -.55, tip: -.65 }),
  pt('And to watch it tip for the very first time', 'croesus_solon_honthorst', { cam: { z0: 1.0, z1: 1.12, f0: [.5, .5], f1: [.45, .4] } }),
  { at: '[THE ENTIRE HISTORY', type: 'title', text: 'GOLD' },

  // ================= PROLOGUE: EGYPT
  chap('[PROLOGUE', 0, 'The Flesh of the Gods', 'EGYPT · c. 1300 BC', 'tut_mask', { kicker: 'PROLOGUE' }),
  pt('Before gold was money', 'ra_painting', { label: ['ANCIENT EGYPT', 'Ra, the sun god'], labelAt: 'linked to the sun god' }),
  ob("Bury it for three thousand years", 'gold_nugget', { title: "Doesn't rust. Doesn't tarnish.", sub: 'to the Egyptians: something that could not die' }),
  ph('So when a pharaoh died', 'carter', { label: ['VALLEY OF THE KINGS · 1922', "Tutankhamun's tomb is opened"], labelAt: 'Tutankhamun' }),
  pt('his innermost coffin turned out', 'tut_coffin', { notes: [{ x: .5, y: .85, text: '100+ kg of solid gold', at: 'More than a hundred kilos' }] }),
  ob('And over his face was a mask', 'tut_mask', { look: 'black', sub: 'the mask alone: about 10 kg of gold' }),
  q('And Tutankhamun was a minor king', 'And Tutankhamun was a MINOR king.', { hl: ['MINOR'] }),
  big("But here's the thing about Egyptian gold", "YOU COULDN'T SPEND IT", { label: 'EGYPTIAN GOLD · NOT MONEY', look: 'paper' }),
  { at: 'It was treasure, and treasure only works', type: 'list', title: 'Treasure only works if you can…', items: [{ text: 'carry it', at: 'carry' }, { text: 'weigh it', at: 'weigh' }, { text: 'test it', at: 'test' }, { text: 'trust it', at: 'trust' }], cues: { carry: 'carry it', weigh: 'weigh it', test: 'test it', trust: 'and trust it' } },
  q('Someone had to make gold easy to trust', 'Someone had to make gold easy to trust.', { hl: ['easy', 'trust'] }),

  // ================= I. CROESUS
  chap('[I · RICH AS CROESUS', 1, 'Rich as Croesus', 'LYDIA · 560 BC', 'croesus_solon_honthorst', { focus: [.36, .18] }),
  map('Look at this map. This is Lydia', { cam0: [24, 37, 1.6], cam1: [28, 38.5, 4.2], fly: 4, title: 'LYDIA · c. 600 BC', labels: [[28.6, 39.3, 'L Y D I A', 'big'], [25.3, 38.3, 'Aegean Sea', 'sea']], cities: [[28.04, 38.49, 'Sardis', 'Sardis', 95, -12]], circles: [{ at_: [28.04, 38.49], at: 'Pactolus', rx: 80, ry: 60, note: 'the Pactolus:\ngold in the sand', ny: 130 }], cues: { Sardis: 'Sardis', Pactolus: 'river called the Pactolus' } }),
  q('For thousands of years, people had traded gold by weight', 'Is it pure? Is my scale honest? Is yours?', { look: 'paper', hl: ['pure', 'honest', 'yours'] }),
  ob('Then, sometime around six hundred BC', 'lydian_lion_coins', { title: 'The first coins · Lydia, c. 600 BC', sub: 'same weight · stamped with a lion', look: 'black' }),
  { at: "The stamp is the king's promise", type: 'quote', text: "You don't need to weigh this. You don't need to test it. Trust me.", who: 'the lion stamp', img: g('lydian_lion_coins') },
  ob("That's the first coin.", 'lydian_lion_coins', { look: 'paper', title: 'metal + trust', stamp: 'TRUST', stampAt: 'trust pressed into it' }),
  sc('Remember the scale. Because it was there', { from: -.2, tip: -.4, sub: 'there from day one' }),
  pt('The most famous king of Lydia is Croesus', 'croesus_solon_honthorst', { cam: CROESUS_FACE, label: ['SARDIS · c. 550 BC', 'Croesus, king of Lydia'] }),
  pt('And like a lot of very rich men', 'croesus_solon_platzer', { cam: { z0: 1.0, z1: 1.15, f0: [.5, .5], f1: [.4, .4] } }),
  map('East of Lydia, a new power is rising', { cam0: [34, 36, 1.4], cam1: [36, 36, 1.5], labels: [[29, 39.6, 'LYDIA', 'big'], [53, 32, 'P E R S I A', 'big']], arrows: [{ from: [50, 33], to: [30.5, 38.5], at: 'Persia', label: 'Persia rising', color: '#B3261E' }], cities: [[22.5, 38.48, 'Delphi', 'gods']], circles: [{ at_: [22.5, 38.48], at: 'gods', rx: 60, ry: 50, note: 'the oracle', ny: 100 }], cues: { Persia: 'Persia', gods: 'He asks the gods' } }),
  { at: '[SKETCH: the oracle', type: 'sketch', src: 'Herodotus, Histories I.53', B: 'L', left: { puppet: 'croesus', name: 'Croesus' }, right: { draw: 'oracle', name: 'The Oracle at Delphi' }, backdrop: g('sardis') },
  { at: "That's real. At least, that's how", type: 'real', img: g('croesus_solon_honthorst'), src: 'Herodotus, Histories, Book I' },
  pt('Croesus crosses the river.', 'croesus_pyre', { label: ['SARDIS · c. 546 BC', 'Croesus loses everything'], labelAt: 'His' }),
  ob('The Persians take Sardis.', 'daric', { look: 'black', title: 'The Persian daric', sub: 'they copied the whole idea' }),
  map('Persian gold coins spread across', { cam0: [45, 33, 1.0], cam1: [48, 32, 1.05], title: 'ACHAEMENID PERSIA · c. 500 BC', approx: true, countries: ['Iran', 'Iraq', 'Turkey', 'Egypt', 'Afghanistan', 'Syria', 'Jordan', 'Israel', 'Lebanon', 'Turkmenistan', 'Armenia', 'Azerbaijan', 'Pakistan', 'Kuwait', 'Uzbekistan'].map((n, i) => ({ name: n, at: .3 + i * .08, color: '#C9A227', alpha: .45 })) }),
  ob('So the king lost everything.', 'lydian_lion_coins', { imgs: [g('lydian_lion_coins'), g('daric')], names: ['LYDIA', 'PERSIA'], sub: 'the trust simply moved' }),
  q("Hold on to that. It's going to happen again", 'Empires die. Gold just changes hands.', { hl: ['Gold'] }),

  // ================= II. ROME
  chap("[II · THE EMPEROR'S THIN COINS", 2, "The Emperor's Thin Coins", 'ROME · 1st–3rd CENTURY AD', 'augustus', { focus: [.5, .22] }),
  map('Fast forward a few hundred years', { cam0: [15, 40, 1.0], cam1: [14, 40, 1.2], title: 'THE ROMAN EMPIRE · c. 117 AD', approx: true, cities: [[12.5, 41.9, 'Rome']], countries: ['Italy', 'France', 'Spain', 'Portugal', 'Greece', 'Turkey', 'Egypt', 'Tunisia', 'Libya', 'Algeria', 'Morocco', 'Syria', 'Israel', 'Lebanon', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Bulgaria', 'Albania', 'Switzerland', 'Austria', 'Slovenia', 'Hungary', 'Romania', 'Belgium', 'United Kingdom', 'Jordan', 'Cyprus', 'Macedonia', 'Montenegro'].map((n, i) => ({ name: n, at: .3 + i * .05, color: '#B3261E', alpha: .3 })) }),
  ob('Rome runs on two coins.', 'denarius_augustus', { imgs: [g('denarius_augustus'), g('aureus')], names: ['DENARIUS · silver', 'AUREUS · gold'], stagger: 1.5 }),
  pt('Under the first emperor, Augustus', 'augustus', { cam: { z0: 1.0, z1: 1.3, f0: [.5, .4], f1: [.5, .22] }, label: ['ROME · 27 BC – 14 AD', 'Augustus: almost pure silver'] }),
  big('But Rome has a problem', "EVERY GOVERNMENT'S PROBLEM", { label: 'ROME · 1st–3rd CENTURY AD', look: 'paper' }),
  { at: 'It spends more than it earns', type: 'list', title: 'Rome spends more than it earns', items: [{ text: 'Armies', at: 'a' }, { text: 'Wars', at: 'b' }, { text: 'Games', at: 'c' }, { text: 'Bread for the crowd', at: 'd' }], cues: { a: 'Armies', b: 'wars', c: 'games', d: 'bread for the crowd' } },
  q('And the emperors find a trick', "They don't have more silver. But they control the mint.", { hl: ['mint'] }),
  { at: '[SKETCH: the mint', type: 'sketch', src: 'the Roman coin record', B: 'L', left: { puppet: 'emperor', name: 'Emperor' }, right: { puppet: 'mintmaster', name: 'Mint master' }, backdrop: g('colossus') },
  chart("That's real. Emperor after emperor", { title: 'Silver in a Roman coin', unit: '% silver, approximate', xr: [0, 280], yr: [0, 100], yticks: [0, 25, 50, 75, 100], yfmt: v => v + '%', xticks: [0, 50, 100, 150, 200, 250], series: [[0, 97], [60, 94], [100, 89], [160, 82], [195, 55], [215, 48], [240, 42], [255, 20], [262, 8], [270, 3], [280, 2]], notes: [{ x: 262, y: 8, text: 'a few %', dy: 10, dx: -40, align: 'right' }], foot: 'simplified · AD years', stamp: 'THAT’S REAL.', stampAt: .6 }),
  ob("It's a copper coin wearing a silver coat", 'antoninianus_gallienus', { look: 'paper', title: 'Antoninianus of Gallienus · c. 260 AD', sub: 'a copper coin in a silver coat' }),
  q('So what do ordinary Romans do?', 'So what do ordinary Romans do?'),
  ph('They do the obvious thing.', 'roman_hoard', { photo: false, label: ['ROMAN COIN HOARD', 'good coins hidden, bad coins spent'] }),
  ob('The army wants its pay in gold', 'aureus', { look: 'black', title: 'Pay us in gold.' }),
  sc('Remember the scale. Trust in the emperor drops', { from: -.3, tip: -.75, labels: ['GOLD', 'THE EMPEROR'], sub: 'trust in the emperor ↓ · gold ↑', cues: { go: 'And gold rises' } }),
  ph('Then, in the early three hundreds', 'colossus', { label: ['ROME · c. 310 AD', 'Constantine'] }),
  ob('He creates a new gold coin, the solidus', 'solidus', { look: 'black', title: 'The solidus', sub: 'and he keeps it honest' }),
  map("Here's the surprising part.", { cam0: [40, 40, .55], cam1: [55, 38, .5], title: 'THE SOLIDUS', cities: [[28.98, 41.01, 'Constantinople', .5]], arrows: [{ from: [28.98, 41.01], to: [-1, 52], at: 'Britain', label: 'Britain' }, { from: [28.98, 41.01], to: [112, 34], at: 'China', label: 'China', bow: -60 }], cues: { Britain: 'from Britain', China: 'to China' } }),
  { at: 'Historians have called it the dollar', type: 'quote', text: 'the dollar of the Middle Ages', who: 'as historians have called the solidus', img: g('solidus') },
  num('Seven hundred years of trust', { img: g('solidus'), label: 'SAME WEIGHT OF GOLD FOR ABOUT', from: 0, to: 700, suffix: ' years', size: 170, sub: 'because one government decided not to cheat' }),
  pt('And then, in the 1000s', 'constantinople', { label: ['CONSTANTINOPLE · 1000s', 'the emperors thin the gold'] }),
  chart('Within a few decades, the famous solidus', { title: 'Gold in the solidus', unit: '% gold, approximate', xr: [1030, 1095], yr: [0, 100], yticks: [0, 25, 50, 75, 100], yfmt: v => v + '%', xticks: [1040, 1060, 1080], series: [[1030, 95], [1040, 93], [1055, 87], [1068, 72], [1075, 55], [1080, 35], [1090, 10]], draw: 2.5, foot: 'simplified' }),
  map('And merchants in Venice, in Genoa', { cam0: [11, 44, 2.4], cam1: [11, 44.3, 3.2], cities: [[12.33, 45.44, 'Venice', 'v'], [8.93, 44.41, 'Genoa', 'g'], [11.25, 43.77, 'Florence', 'fl']], cues: { v: 'Venice', g: 'Genoa', fl: 'Florence' } }),
  ob('The florin. The ducat.', 'florin', { imgs: [g('florin'), g('ducat')], names: ['FLORIN · Florence, 1252', 'DUCAT · Venice, 1284'], stagger: .8 }),
  sc("Remember the scale. The emperor's promise breaks", { from: -.4, tip: -.7, sub: 'the gold moves to whoever keeps their promise' }),

  // ================= III. MANSA MUSA
  chap('[III · THE MAN WHO CRASHED GOLD', 3, 'The Man Who Crashed Gold', 'MALI · 1324', 'mansa_musa_atlas', { focus: [.45, .35] }),
  map('For the next big moment, look at this map again', { cam0: [12, 34, 1.0], cam1: [2, 18, 1.25], fly: 5, labels: [[2, 22, 'S A H A R A', 'big'], [-7, 13.5, 'MALI', 'big']], circles: [{ at_: [-6, 13], at: 'Across the Sahara', rx: 160, ry: 110 }], cues: { 'Across the Sahara': 'Across the Sahara' } }),
  ph('In the thirteen hundreds, West Africa', 'timbuktu', { photo: false, label: ['TIMBUKTU, MALI', 'West Africa: gold country'] }),
  pt('And the richest ruler in that part of the world', 'mansa_musa_atlas', { flat: true, cam: { z0: 1.0, z1: 1.25, f0: [.5, .4], f1: [.5, .28] }, label: ['CATALAN ATLAS · 1375', 'Mansa Musa, king of Mali'] }),
  ph('In 1324, Mansa Musa sets out', 'caravan', { photo: false, cap: 'the road to Mecca · 1324' }),
  { at: 'Arab writers describe tens of thousands', type: 'list', title: 'What the Arab writers describe', items: [{ text: 'Tens of thousands of people', at: 'a' }, { text: 'Camels loaded with gold', at: 'b' }, { text: 'Servants carrying gold staffs', at: 'c' }], sub: 'exact numbers: hard to check', subAt: 'Historians say', cues: { a: 'tens of thousands', b: 'Camels', c: 'Servants' } },
  pt('On the way, he stops in Cairo', 'cairo', { label: ['CAIRO · 1324', 'he gives gold to everyone'], labelAt: 'Gold to the poor' }),
  q('And then something happens that nobody expects', 'And then something happens that nobody expects.'),
  map('A writer in Cairo named al-Umari', { cam0: [12, 23, .95], cam1: [15, 22, 1.1], labels: [[8, 20.5, 'S A H A R A', 'big'], [-12.5, 14.5, 'MALI', 'big'], [17, 36.3, 'Mediterranean Sea', 'sea'], [38.5, 19.5, 'Red Sea', 'sea']], routes: [{ pts: [[-8.4, 11.4], [-3.0, 16.8], [2.5, 24], [15, 27.5], [31.2, 30.0], [39.8, 21.4]], at: .2, dur: 3 }], cities: [[-8.4, 11.4, 'Niani', .2, 16, 34], [-3.0, 16.8, 'Timbuktu', .8], [31.2, 30.0, 'Cairo', 2.2, -18, -16, 'right'], [39.8, 21.4, 'Mecca', 3]], circles: [{ at_: [31.2, 30.0], at: 'value of gold in Cairo fell', rx: 95, ry: 70, note: 'the value of gold fell\n…and 12 years later: still down', nx: -190, ny: 150 }], inset: { img: g('mansa_musa_atlas'), at: 1.4, x: 330, y: 290, cap: 'Catalan Atlas, 1375' }, approx: true }),
  num('Think about that. One man gave away', { label: 'GOLD IN CAIRO, STILL DEPRESSED AFTER', from: 0, to: 12, suffix: ' years', sub: 'One man lowered the price of gold in a whole city.' }),
  ob('Hold on to that. Because it shows us the other side', 'gold_nugget', { look: 'paper', title: 'Gold is valuable because it is rare', sub: 'flood a market with it, and even gold loses its shine' }),
  { at: "Mali's gold makes it onto European maps", type: 'doc', img: g('catalan_full'), h: 900, w: 1700, z1: 1.3, cap: 'Catalan Atlas, 1375 · Bibliothèque nationale de France' },
  pt('And the kings of Europe look at that map', 'mansa_musa_atlas', { flat: true, cam: { z0: 1.2, z1: 1.8, f0: [.3, .3], f1: [.17, .24] }, circles: [{ x: .157, y: .237, rx: 90, ry: 90, at: .8, note: 'a golden nugget', ny: 150, ncolor: '#7A1E14' }] }),

  // ================= IV. RANSOM ROOM
  chap('[IV · THE RANSOM ROOM', 4, 'The Ransom Room', 'PERU · 1532', 'atahualpa_1671', { focus: [.5, .3] }),
  map('November 1532. A town called Cajamarca', { cam0: [-70, -12, 1.2], cam1: [-77, -9, 2.6], title: 'CAJAMARCA · NOVEMBER 1532', labels: [[-73, -13, 'I N C A   E M P I R E', 'big']], countries: [{ name: 'Peru', at: .8, color: '#C9A227', alpha: .4 }, { name: 'Ecuador', at: 1, color: '#C9A227', alpha: .3 }, { name: 'Bolivia', at: 1.2, color: '#C9A227', alpha: .3 }], cities: [[-78.5, -7.16, 'Cajamarca', 1.5]], circles: [{ at_: [-78.5, -7.16], at: 'Andes', rx: 70, ry: 55 }], cues: { Andes: 'high in the Andes' }, approx: true }),
  pt('A Spanish adventurer named Francisco Pizarro', 'pizarro', { flat: true, cam: { z0: 1.25, z1: 1.45, f0: [.3, .56], f1: [.28, .52] }, label: ['TOLEDO · 1529', 'Pizarro (standing) before Charles V'], notes: [{ x: .57, y: .50, text: 'fewer than 200 men', at: 'fewer than two hundred' }] }),
  pt('The Inca emperor, Atahualpa', 'atahualpa_1671', { flat: true, notes: [{ x: .5, y: .92, text: 'rules millions', at: 'rules millions', color: '#C4362B' }] }),
  pt('And yet, in one afternoon', 'capture', { label: ['CAJAMARCA · 16 NOVEMBER 1532', 'Atahualpa is captured'] }),
  pt('Atahualpa is a prisoner', 'atahualpa_1671', { flat: true, cam: { z0: 1.3, z1: 1.6, f0: [.5, .3], f1: [.5, .25] } }),
  q('So he makes an offer.', 'So he makes an offer.'),
  { at: '[SKETCH: the line on the wall', type: 'sketch', src: 'Spanish accounts of Cajamarca', B: 'L', left: { puppet: 'atahualpa', name: 'Atahualpa' }, right: { puppet: 'pizarro', name: 'Pizarro' }, backdrop: g('capture') },
  { at: "That's real. A room roughly twenty two feet", type: 'room', cues: { go: 'Filled with gold' } },
  ob('For months, gold arrives', 'inca_gold', { imgs: [g('inca_gold'), g('tumi')], names: ['Inca gold', 'tumi, ceremonial knife'] }),
  ph('Most of it is melted into bars', 'gold_bars', { photo: false, cap: 'melted into bars' }),
  { at: 'Atahualpa keeps his promise', type: 'real', img: g('atahualpa_1671'), text: 'EXECUTED · 1533', src: 'Cajamarca, July 1533' },
  { at: 'And then the real flood begins', type: 'doc', img: g('potosi'), h: 900, title: 'Potosí', sub: 'the greatest silver mountain in history', side: 'left', cap: 'Cerro Rico, Potosí · Cieza de León, 1553' },
  map('Gold and silver pour across the Atlantic', { cam0: [-45, 10, .55], cam1: [-38, 15, .6], title: 'THE TREASURE FLEETS', routes: [{ pts: [[-65.75, -19.58], [-77, -12], [-79.5, 9], [-82.4, 23.1], [-40, 33], [-6, 37.4]], at: .3, dur: 4, color: '#8E6F12', w: 7 }], cities: [[-65.75, -19.58, 'Potosí', .3], [-6, 37.4, 'Seville', 4]], circles: [{ at_: [-4, 40], at: 'Spain is now the richest', rx: 90, ry: 70, note: 'the richest kingdom on Earth', ny: 120 }], cues: { 'Spain is now the richest': 'Spain is now the richest' }, approx: true }),
  q("So here's the question. If you had more gold", 'If you had more gold and silver than anyone in history, what would go wrong?', { hl: ['wrong'] }),
  pt('Remember Mansa Musa in Cairo', 'mansa_musa_atlas', { flat: true, cam: { z0: 1.1, z1: 1.3, f0: [.4, .35], f1: [.35, .3] } }),
  chart('So much precious metal floods into Europe', { title: 'The Price Revolution', unit: 'prices in England, 1500 = 100 (approximate)', xr: [1500, 1650], yr: [0, 700], yticks: [100, 300, 500, 700], xticks: [1500, 1550, 1600, 1650], series: [[1500, 100], [1520, 110], [1540, 150], [1560, 260], [1580, 310], [1600, 430], [1620, 500], [1640, 560], [1650, 620]], fill: true, foot: 'Phelps Brown–Hopkins index, simplified', notes: [{ x: 1600, y: 430, text: 'about 100 years of rising prices', dy: -120 }] }),
  pt('And the Spanish crown, with all that treasure', 'philip2', { label: ['SPAIN · 1556–1598', 'Philip II'], notes: [{ x: .5, y: .85, text: 'bankrupt: 1557 · 1560 · 1575 · 1596', at: 'Again and again', color: '#F2D27A', size: 48 }] }),
  map('The richest kingdom on Earth could not stop', { cam0: [0, 45, 1.8], cam1: [2, 46, 2], arrows: [{ from: [-6, 37.4], to: [8.93, 44.41], at: 'Genoa', label: 'Genoa' }, { from: [-4, 40.4], to: [4.4, 51.2], at: 'Antwerp', label: 'Antwerp' }, { from: [-4, 40.4], to: [4.9, 52.37], at: 'Amsterdam', label: 'Amsterdam', bow: 140 }], cities: [[-4, 40.4, 'Madrid', .3]], cues: { Genoa: 'bankers of Genoa', Antwerp: 'of Antwerp', Amsterdam: 'of Amsterdam' } }),
  sc("Remember the scale. Gold doesn't make a country rich", { labels: ['GOLD', 'TRUST'], from: -.2, tip: .35, sub: 'trust makes a country rich, not gold' }),
  map('And the country that\'s about to learn that best', { cam0: [-2, 52, 2], cam1: [-2.5, 54, 3.5], labels: [[2.6, 56.6, 'BRITAIN', 'big']], circles: [{ at_: [-2, 53.5], at: .8, rx: 170, ry: 230 }] }),

  // ================= V. NEWTON
  chap("[V · NEWTON'S ACCIDENT", 5, "Newton's Accident", 'LONDON · 1696–1727', 'newton_kneller', { focus: [.5, .32] }),
  pt('You know Isaac Newton', 'newton_kneller', { cam: { z0: 1.05, z1: 1.15, f0: [.5, .3], f1: [.5, .27] }, label: ['ISAAC NEWTON · 1643–1727', 'gravity · calculus · the laws of motion'] }),
  { at: "Here's what most people don't know", type: 'doc', img: g('mint_tower'), h: 860, title: 'The Royal Mint', sub: 'Newton ran it for the last 30 years of his life', side: 'left', stamp: '30 YEARS', stampAt: 'thirty years' },
  ob('And he took the job very seriously', 'clipped', { look: 'paper', title: 'Clipped coins', sub: 'slivers shaved off the edges, coins spent anyway', stamp: 'FAKES', stampAt: 'Forgers made fakes' }),
  pt('And the greatest scientist in the world decided', 'newton_kneller', { cam: { z0: 1.3, z1: 1.8, f0: [.5, .3], f1: [.52, .26] } }),
  { at: '[SKETCH: Newton undercover', type: 'sketch', src: "Newton's Mint papers", B: 'L', left: { puppet: 'newton', name: 'Newton (in disguise)' }, right: { puppet: 'innkeeper', name: 'Tavern keeper' }, backdrop: g('hogarth_midnight') },
  { at: "That's real. Newton went into London's taverns", type: 'real', img: g('hogarth_midnight'), src: 'Royal Mint records, 1690s' },
  big('Chaloner was hanged in 1699', 'William Chaloner', { label: 'ENGLAND’S MOST FAMOUS COUNTERFEITER', stamp: 'HANGED · 1699', stampAt: .5, sub: 'caught by Isaac Newton' }),
  pt("But Newton's biggest effect on money", 'newton_ivory', { flat: true, look: 'black', cam: { z0: 1.0, z1: 1.12, f0: [.45, .3], f1: [.45, .26] }, label: ['ISAAC NEWTON', 'ivory portrait relief, 18th century'] }),
  ob('In 1717, he set the value of the gold guinea', 'guinea', { look: 'black', title: 'The guinea · 1717', sub: '= 21 shillings: a little too high', cues: {} }),
  map('So silver coins quietly left the country', { cam0: [5, 50, 1.6], cam1: [12, 48, 1.3], arrows: [{ from: [-1, 52], to: [4.9, 52.4], at: .5, label: 'silver leaves', ldy: 80 }, { from: [-1, 51.5], to: [70, 25], at: 1.2, bow: 120 }], labels: [[-3, 57.4, 'BRITAIN', 'big']] }),
  big('Without anyone exactly deciding to', '£3 17s 10½d', { label: "NEWTON'S PRICE FOR AN OUNCE OF GOLD", sub: 'for about 200 years', subAt: 'about two hundred years', look: 'black' }),
  sc('Two hundred years. Remember the scale', { from: 0, tip: 0, labels: ['GOLD', '£'], sub: 'British money: as good as gold' }),
  { at: 'And as Britain became the greatest trading empire', type: 'timeline', title: 'Who goes onto gold', from: 1810, to: 1910, points: [{ x: 1821, label: 'Britain', at: 'Britain became' }, { x: 1873, label: 'Germany', at: 'Germany' }, { x: 1876, label: 'France', at: 'France' }, { x: 1897, label: 'Japan', at: 'Japan' }, { x: 1900, label: 'USA', at: 'United States' }], cues: { 'Britain became': 'Britain became', Germany: 'Germany', France: 'France', Japan: 'Japan', 'United States': 'United States' } },
  map('Look at this map. By the early nineteen hundreds', { cam0: [10, 30, .42], cam1: [10, 30, .45], title: 'THE GOLD STANDARD · c. 1908', approx: true, countries: ['United Kingdom', 'Germany', 'France', 'Japan', 'United States of America', 'Russia', 'Netherlands', 'Belgium', 'Switzerland', 'Italy', 'Austria', 'Hungary', 'Sweden', 'Norway', 'Denmark', 'Canada', 'Australia', 'India', 'South Africa', 'Argentina', 'Mexico', 'Egypt', 'New Zealand', 'Czechia'].map((n, i) => ({ name: n, at: .3 + i * .1, color: '#C9A227', alpha: .55 })) }),
  big("It's called the gold standard", 'THE GOLD STANDARD', { sub: 'money = a fixed weight of gold', look: 'black' }),
  q('But a gold standard has a strange weakness', 'Find a lot of new gold, and you are printing money.', { hl: ['printing'] }),
  ph('And in the eighteen hundreds, people found a lot', 'miners_photo'),
  chap('[VI · GOLD FEVER', 6, 'Gold Fever', '1848–1896', 'miners_long_tom', { focus: [.5, .45] }),
  ph('January 1848. California', 'marshall_sutters_mill', { label: ['COLOMA, CALIFORNIA · JANUARY 1848', 'James Marshall'] }),
  ph('He looks down into the water channel', 'sutters_mill', { circles: [{ x: .5, y: .75, rx: 140, ry: 70, at: 'sees something shining', note: 'something shining', ny: 160 }] }),
  q('He tries to keep it quiet', "He tries to keep it quiet. It doesn't stay quiet."),
  pt('A store owner in San Francisco named Sam Brannan', 'brannan_engraving', { flat: true, label: ['SAN FRANCISCO · 1848', 'Sam Brannan, store owner'] }),
  { at: 'Then he walks through the streets', type: 'quote', text: 'Gold! Gold! Gold from the American River!', who: 'Sam Brannan, May 1848 (as the story goes)', img: g('brannan_engraving') },
  { at: '[SKETCH: the shovel', type: 'sketch', src: 'the Brannan story', B: 'L', left: { puppet: 'brannan', name: 'Brannan' }, right: { puppet: 'miner', name: 'Miner' }, backdrop: g('sf_harbor') },
  num("That's real, more or less", { label: 'PRICE OF A PAN, AS THE STORY GOES', from: .2, to: 15, prefix: '$', dec: 2, arrow: true, cues: { go: 'to around fifteen dollars' }, stamp: 'FIRST MILLIONAIRE', stampAt: 'first millionaire' }),
  map('Within a year, tens of thousands of people', { cam0: [-90, 20, .4], cam1: [-80, 20, .42], title: '1849', arrows: [{ from: [-75, 40], to: [-122.4, 37.8], at: 'America', label: 'America' }, { from: [-71, -33], to: [-122.4, 37.8], at: 'Chile', label: 'Chile' }, { from: [114, 22], to: [-122.4, 37.8], at: 'China', label: 'China', bow: 0 }, { from: [151, -34], to: [-122.4, 37.8], at: 'Australia', label: 'Australia', bow: -40 }, { from: [0, 50], to: [-122.4, 37.8], at: 'Europe', label: 'Europe' }], cities: [[-122.4, 37.8, 'San Francisco', .3]], cues: { America: 'from across America', Chile: 'Chile', China: 'China', Australia: 'Australia', Europe: 'Europe' } }),
  ph('San Francisco goes from a village', 'sf_harbor', { label: ['SAN FRANCISCO · c. 1850', 'ships abandoned in the bay'], labelAt: 'Ships are abandoned' }),
  ph('Most of the miners never get rich', 'miners_long_tom', { cap: 'most miners never got rich' }),
  ph('And a cloth merchant called Levi Strauss', 'levi', { label: ['LEVI STRAUSS · 1829–1902', 'cloth merchant'] }),
  map('And then, three years later, it happens again', { cam0: [135, -30, .9], cam1: [144, -37, 3.2], fly: 5, title: 'VICTORIA · 1851', cities: [[143.85, -37.56, 'Ballarat', 'Ballarat'], [144.28, -36.76, 'Bendigo', 'Bendigo'], [144.96, -37.81, 'Melbourne', 2.5, 16, 34]], circles: [{ at_: [144, -37.2], at: 'Ballarat', rx: 130, ry: 100 }], cues: { Ballarat: 'Ballarat', Bendigo: 'Bendigo' } }),
  num("And within a decade, Victoria's population", { label: "VICTORIA'S POPULATION IN A DECADE", from: 1, to: 7, suffix: '×', dur: 1.2 }),
  pt('Melbourne becomes, for a while', 'ballarat', { label: ['BALLARAT · 1853', 'Eugene von Guérard'] }),
  pt('The miners there even fight a battle', 'eureka', { label: ['BALLARAT · 3 DECEMBER 1854', 'The Eureka Stockade'], labelAt: 'Eureka Stockade' }),
  ph('Then New Zealand. Then the Klondike', 'chilkoot', { label: ['CHILKOOT PASS · 1898', 'the road to the Klondike'] }),
  ph('And then the biggest of them all', 'johannesburg', { label: ['JOHANNESBURG · 1890s', 'born almost overnight'], labelAt: 'Johannesburg' }),
  num('And that one ridge goes on to produce', { img: g('wits_mine'), label: 'ONE RIDGE · SHARE OF ALL GOLD EVER MINED', from: 0, to: 33, suffix: '%+', sub: 'the Witwatersrand, South Africa (approx.)' }),
  { at: 'So every few decades, a flood of new gold', type: 'timeline', title: 'Every few decades, a flood of new gold', from: 1840, to: 1900, points: [{ x: 1848, label: 'California' }, { x: 1851, label: 'Victoria' }, { x: 1861, label: 'New Zealand' }, { x: 1886, label: 'Witwatersrand' }, { x: 1896, label: 'Klondike' }], sub: 'prices rise · economies boom · the gold standard bends', subAt: 'Prices rise' },
  pt('Remember Mansa Musa. Flood the world with gold', 'mansa_musa_atlas', { flat: true, cam: { z0: 1.0, z1: 1.15, f0: [.47, .3], f1: [.45, .26] } }),
  ob('But nobody can flood it with gold the way', 'gold_cert', { look: 'paper', title: 'gold vs. paper', sub: 'nobody can print gold' }),
  { at: 'Until a war. And then a crash', type: 'montage', imgs: [g('breadline'), g('fdr')], cues: ['crash', 'wheelchair'], photo: [1, 1] },
  { at: '[SUBSCRIBE', type: 'subscribe', imgs: [g('lydian_lion_coins'), g('denarius_augustus'), g('solidus'), g('guinea'), g('double_eagle_1907')], cues: { go: 'subscribe now' } },

  // ================= VII. 1933
  chap('[VII · WHEN OWNING GOLD WAS ILLEGAL', 7, 'When Owning Gold Was Illegal', 'USA · 1933', 'fdr', { focus: [.5, .3] }),
  { at: 'The First World War breaks the gold standard', type: 'timeline', title: 'The gold standard breaks', from: 1910, to: 1935, points: [{ x: 1914, label: 'War', sub: 'countries print', at: 'First World War' }, { x: 1925, label: 'Rebuilt', at: 'rebuild' }, { x: 1929, label: 'The crash', at: 'the crash' }, { x: 1933, label: 'Depression', at: 'crash' }], cues: { 'First World War': 'First World War', rebuild: 'rebuild it', 'the crash': 'comes the crash', crash: 'comes the crash' } },
  ph('By early 1933, America is in the worst depression', 'breadline', { label: ['USA · 1932–33', '1 in 4 workers without a job'], labelAt: 'A quarter of workers' }),
  ph('Banks are failing by the thousand', 'bank_run', { cap: 'banks failing by the thousand' }),
  sc('Remember the scale.', { from: 0, tip: -.6, labels: ['GOLD', 'THE BANKS'], sub: 'trust in banks ↓ · gold ↑' }),
  ob('They go to the bank, take out their money', 'double_eagle_1907', { look: 'paper', sub: 'and ask for it in gold' }),
  ph('On the fourth of March 1933', 'fdr', { cam: { z0: 1.0, z1: 1.1, f0: [.5, .25], f1: [.5, .22] }, label: ['WASHINGTON · 4 MARCH 1933', 'Franklin D. Roosevelt'] }),
  { at: 'Within a month, he signs Executive Order 6102', type: 'doc', img: g('eo6102'), h: 980, focus: [.5, .35], z1: 1.2, circles: [{ x: .5, y: .3, rx: .42, ry: .05, at: 1 }], cap: 'Executive Order 6102' },
  { at: 'Every American must hand in their gold coins', type: 'list', title: 'Executive Order 6102', cols: 2, items: [{ text: 'Gold coins: hand in', at: 'a', color: '#E8C9B8' }, { text: 'Bullion: hand in', at: 'a', color: '#E8C9B8' }, { text: 'Up to $100: keep', at: 'b', color: '#C9D9B8' }, { text: 'Jewellery: keep', at: 'c', color: '#C9D9B8' }, { text: 'Dentists: keep', at: 'd', color: '#C9D9B8' }, { text: 'Rare coins: keep', at: 'e', color: '#C9D9B8' }], sub: 'Everyone else hands it in.', subAt: 'Everyone else', cues: { a: 'gold coins, gold bullion', b: 'hundred dollars', c: 'Jewellery', d: 'Dentists', e: 'Collectors' } },
  q('And most people comply. But not everyone', 'And most people comply. But not everyone.', { hl: ['not'] }),
  num('A New York lawyer named Frederick Barber Campbell', { label: 'FREDERICK B. CAMPBELL · GOLD AT CHASE NATIONAL BANK', from: 0, to: 5000, suffix: ' oz', size: 180, sub: 'He sued the bank. The government charged him.', stamp: 'CHARGED', stampAt: 'charged him with hoarding' }),
  q('Think about that. A man asked his bank', 'He asked his bank for his own property, and ended up facing prison.', { hl: ['own', 'prison'] }),
  { at: 'The case collapsed on a technicality', type: 'doc', img: g('eo6102'), h: 980, focus: [.5, .85], z1: 1.4, circles: [{ x: .5, y: .87, rx: .45, ry: .06, at: 'message was clear' }], cues: { 'message was clear': 'the message was clear' } },
  num('The price is twenty dollars and sixty seven', { label: 'THE PRICE OF GOLD, FOR NEARLY A CENTURY', from: 20.67, to: 20.67, prefix: '$', dec: 2, img: g('double_eagle_1907') }),
  chart('And then Roosevelt begins pushing the price', { title: "Roosevelt's gold price, 1933–34", unit: 'dollars per ounce (approximate)', xr: [1933.7, 1934.1], yr: [20, 36], yticks: [20.67, 25, 30, 35], yfmt: v => '$' + v, series: [[1933.7, 20.67], [1933.81, 29.8], [1933.86, 32.1], [1933.92, 33.6], [1933.98, 34.1], [1934.08, 35]], draw: 3, notes: [{ x: 1933.81, y: 29.8, text: 'October 1933', dy: 90, dx: 120 }, { x: 1934.08, y: 35, text: '$35', dy: -60 }], foot: 'simplified' }),
  { at: '[SKETCH: breakfast at the White House', type: 'sketch', src: 'diaries of Henry Morgenthau Jr.', B: 'L', left: { puppet: 'fdr', name: 'Roosevelt' }, right: { puppet: 'morgenthau', name: 'Advisor' } },
  { at: "That's real. It's in the diary", type: 'real', img: g('fdr'), src: 'Diary of Henry Morgenthau Jr., 1933' },
  ph('And in January 1934, the Gold Reserve Act', 'fdr_signing', { label: ['30 JANUARY 1934', 'The Gold Reserve Act'] }),
  num('Gold is now thirty five dollars an ounce', { label: 'OFFICIAL PRICE OF GOLD', from: 20.67, to: 35, prefix: '$', dec: 2, arrow: true, cues: { go: 'thirty five dollars' } }),
  num('Go back to the cold open', { label: 'THE GOVERNMENT’S GOLD, REPRICED', from: 0, to: 69, prefix: '+', suffix: '%', stamp: 'BY LAW', stampAt: 'by law' }),
  q("Here's the question everyone should ask", 'Was it a theft? Or a rescue?', { hl: ['theft', 'rescue'] }),
  { at: 'Economists still argue', type: 'split', q: 'Economists still argue', left: { title: 'RESCUE', color: '#4E7A5A', items: ['Leaving gold helped America climb out of the Depression'], at: 'Many say' }, right: { title: 'THEFT?', color: '#B3261E', items: ['A government that can change the rules this fast can never be fully trusted'], at: 'Others say' }, cues: { 'Many say': 'Many say', 'Others say': 'Others say' } },
  sc('Either way, the scale had tipped', { from: -.3, tip: -.8 }),
  num('And for the next forty years', { label: 'AMERICANS BANNED FROM OWNING GOLD BULLION', from: 0, to: 40, suffix: ' years', sub: '1933–1974' }),

  // ================= VIII. BRETTON WOODS / NIXON
  chap('[VIII · THE NIGHT THE DOLLAR LET GO', 8, 'The Night the Dollar Let Go', '1944–1971', 'nixon_portrait', { focus: [.5, .3] }),
  ph('July 1944. The war isn\'t over yet', 'mt_washington', { label: ['BRETTON WOODS, NEW HAMPSHIRE · JULY 1944', 'designing the money of the world'] }),
  ph('delegates from forty four countries', 'bretton_conf', { cap: '44 countries' }),
  { at: 'Every other currency is fixed to the dollar', type: 'peg', cues: { dollar: 'fixed to the dollar', gold: 'fixed to gold' } },
  map('Look at this map. At the end of the war', { cam0: [-95, 40, 1.4], cam1: [-88, 38, 2.2], title: 'THE UNITED STATES · 1945', countries: [{ name: 'United States of America', at: .5, color: '#C9A227', alpha: .35 }], cities: [[-85.96, 37.88, 'Fort Knox', 'Fort Knox'], [-74, 40.7, 'New York', 'New York']], circles: [{ at_: [-85.96, 37.88], at: 'Fort Knox', rx: 80, ry: 60, note: "most of the world's official gold", ny: 110 }], cues: { 'Fort Knox': 'Fort Knox', 'New York': 'New York Fed' } }),
  ph('Fort Knox itself was built in the 1930s', 'fort_knox', { label: ['FORT KNOX, KENTUCKY', 'United States Bullion Depository'], notes: [{ x: .5, y: .2, text: 'vault door: 20+ tonnes', at: 'vault door' }], cues: { 'vault door': 'A vault door' } }),
  sc('Remember the scale. The world trusts the dollar', { from: -.2, tip: 0, labels: ['GOLD', 'DOLLAR'], sub: 'the dollar is as good as gold' }),
  q("But there's a catch", "But there's a catch."),
  { at: 'America is spending', type: 'list', title: 'America is spending', items: [{ text: "Europe's rebuilding", at: 'a' }, { text: 'The space race', at: 'b' }, { text: 'Vietnam', at: 'c' }], sub: 'the gold in Fort Knox stays the same', subAt: 'stays the same', cues: { a: 'rebuilding', b: 'space race', c: 'Vietnam' } },
  q('So foreign governments start to do the maths', 'If everyone swapped their dollars for gold at once, there would not be enough.', { look: 'paper', hl: ['enough'] }),
  ph('France goes first', 'degaulle', { label: ['FRANCE · 1960s', 'Charles de Gaulle'] }),
  map('swaps dollars for gold and ships it home', { cam0: [-37, 45, .8], cam1: [-36, 45, .84], arrows: [{ from: [-74, 40.7], to: [2.35, 48.86], at: .5, label: 'gold shipped home' }], cities: [[-74, 40.7, 'New York', .3], [2.35, 48.86, 'Paris', .3]] }),
  map('For a while, America and its allies', { cam0: [2, 50, 2.4], cam1: [0, 51.3, 3.2], cities: [[-0.12, 51.5, 'London', .5]], circles: [{ at_: [-0.12, 51.5], at: 'London Gold Pool', rx: 90, ry: 70, note: 'the London Gold Pool:\n8 central banks', ny: 130 }], cues: { 'London Gold Pool': 'London Gold Pool' } }),
  { at: 'In March 1968, after a wave of buying', type: 'ticker', date: 'MARCH 1968', lines: ['THE LONDON GOLD POOL COLLAPSES', 'London gold market shut for two weeks', { text: 'The dam has cracked.', at: 'The dam has cracked' }], hl: 0, cues: { 'The dam has cracked': 'The dam has cracked' } },
  big('And then comes a weekend in August 1971', 'A SECRET WEEKEND', { label: 'CAMP DAVID · 13–15 AUGUST 1971', look: 'paper' }),
  q("They're told not to call their families", "Don't call your families. Don't tell anyone where you are.", { look: 'black' }),
  ph('And on Sunday night, the fifteenth of August', 'nixon', { label: ['15 AUGUST 1971', 'Nixon on television'] }),
  big('He announces that the United States will no longer swap', 'THE GOLD WINDOW IS CLOSED', { look: 'black', stamp: 'TEMPORARILY', stampAt: 'Temporarily', sy: 820, sx: W / 2 }),
  { at: "That's real. And it's still closed today", type: 'real', img: g('nixon'), src: 'Address to the Nation, 15 August 1971' },
  q('From that night, the dollar is backed by nothing', 'Not gold. Trust. Only trust.', { hl: ['Trust.', 'trust'] }),
  sc('Remember the scale. You can probably guess', { from: 0, tip: -.85, labels: ['GOLD', 'DOLLAR'] }),

  // ================= IX. $850
  chap('[IX · $850', 9, '$850', '1980', 'gold_bars', { focus: [.5, .5] }),
  chart('Free from its thirty five dollar cage', { title: 'Gold, 1971–1980', unit: 'dollars per ounce (approximate)', xr: [1971, 1980.3], yr: [0, 900], yticks: [35, 200, 400, 600, 850], yfmt: v => '$' + v, xticks: [1971, 1974, 1977, 1980], series: [[1971.6, 42], [1972.5, 65], [1973.5, 120], [1974.9, 185], [1976.6, 105], [1977.9, 165], [1978.9, 225], [1979.5, 290], [1979.8, 400], [1979.98, 520], [1980.05, 850]], draw: 6, notes: [{ x: 1971.6, y: 42, text: 'the $35 cage opens', dy: -100, dx: 120 }] }),
  ph('And the 1970s give it every reason to', 'gas_line', { label: ['USA · 1970s', 'oil shocks, gas lines'] }),
  big('In America, inflation reaches double digits', 'DOUBLE-DIGIT INFLATION', { label: 'USA · 1970s', sub: 'money melting in your pocket', subAt: 'melting' }),
  ob('And in 1974, Americans are allowed to own gold again', 'gold_bars', { look: 'paper', title: '31 December 1974', sub: 'owning gold is legal again', stamp: 'LEGAL', stampAt: .8 }),
  ph('That same year, rumours spread that Fort Knox is empty', 'fort_knox', { mono: true, notes: [{ x: .5, y: .3, text: 'empty?', size: 90, at: 'empty' }], cues: { empty: 'is empty' } }),
  { at: 'So in September 1974, the government does something', type: 'ticker', date: 'SEPTEMBER 1974', lines: ['FORT KNOX OPENS ITS VAULT', 'Members of Congress and reporters go inside', { text: 'To see the gold with their own eyes.', at: 'own eyes' }], cues: { 'own eyes': 'with their own eyes' } },
  dc('The gold is there.', 'knox_postcard', { title: 'The gold is there', sub: 'Fort Knox, Kentucky (vintage postcard) · closed to visitors almost ever since', side: 'left' }),
  map('By 1979, the Soviet Union invades Afghanistan', { cam0: [50, 33, 1.2], cam1: [55, 33, 1.5], cities: [[69.2, 34.5, 'Kabul', 'Afghanistan', 0, 140, 'center'], [51.4, 35.7, 'Tehran', 'Iran']], circles: [{ at_: [67, 34], at: 'Afghanistan', rx: 120, ry: 90 }, { at_: [53, 32.5], at: 'Iran', rx: 140, ry: 110, note: 'revolution · hostages', ny: 160 }], cues: { Afghanistan: 'Afghanistan', Iran: 'Revolution in Iran' } }),
  chart('And gold goes vertical', { title: 'Gold goes vertical', unit: 'dollars per ounce (approximate)', xr: [1978.5, 1980.2], yr: [0, 900], yticks: [200, 400, 600, 850], yfmt: v => '$' + v, series: [[1978.5, 185], [1979, 230], [1979.5, 280], [1979.75, 390], [1979.9, 450], [1980, 640], [1980.05, 850]], draw: 2 }),
  num('On the twenty first of January 1980', { label: '21 JANUARY 1980 · GOLD, PER OUNCE', from: 35, to: 850, prefix: '$', dur: 2.2, cues: { go: 'eight hundred and fifty' } }),
  num('From thirty five to eight hundred and fifty', { label: '$35 → $850 IN LESS THAN 9 YEARS', from: 1, to: 24, suffix: '×', dur: 1.4, cues: { go: 'Twenty four times' } }),
  sc('Remember the scale. Trust in money collapses', { from: -.4, tip: -.95, sub: 'trust in money ↓ · gold ↑' }),
  ph('And then a very tall man at the Federal Reserve', 'volcker', { label: ['FEDERAL RESERVE · 1979–1987', 'Paul Volcker'] }),
  chart('What matters here is what happens to gold', { title: 'Twenty years down', unit: 'dollars per ounce (approximate)', xr: [1980, 2001], yr: [0, 900], yticks: [250, 500, 850], yfmt: v => '$' + v, xticks: [1980, 1985, 1990, 1995, 2000], series: [[1980, 850], [1980.6, 620], [1982.5, 300], [1983.1, 500], [1985.1, 300], [1987.9, 480], [1990, 400], [1993, 330], [1996, 410], [1998, 290], [1999.6, 253], [2001, 270]], color: '#B3261E', notes: [{ x: 1999.6, y: 253, text: '1999: about $250', dy: 95, dx: -80 }] }),
  { at: 'People call it a "barbarous relic"', type: 'quote', text: 'a barbarous relic', who: "Keynes's old phrase for the gold standard, revived in the 1990s", size: 96 },
  map('And Britain decides it doesn\'t', { cam0: [-2, 53, 2.5], cam1: [-1, 52, 4], cities: [[-0.12, 51.5, 'London', .4]], labels: [[-2, 55, 'BRITAIN', 'big']] }),
  { at: '[SKETCH: the sale', type: 'sketch', src: 'UK Treasury announcement, May 1999', B: 'L', left: { puppet: 'official', name: 'Official' }, right: { puppet: 'banker', name: 'Banker' } },
  chart("That's real. Between 1999 and 2002, Britain sold", { title: "“Brown's Bottom”", unit: 'gold, dollars per ounce (approximate)', xr: [1998.5, 2002.6], yr: [200, 350], yticks: [250, 300, 350], yfmt: v => '$' + v, xticks: [1999, 2000, 2001, 2002], series: [[1998.5, 290], [1999.35, 280], [1999.6, 253], [1999.8, 300], [2000.5, 280], [2001.3, 260], [2002, 280], [2002.5, 320]], notes: [{ x: 1999.6, y: 253, text: 'Britain sells ~395 t', dy: 95, dx: 150 }], stamp: "THAT'S REAL.", stampAt: .4 }),
  q("And a few years later, the world's banks almost collapse", "And a few years later, the world's banks almost collapse.", { hl: ['collapse.'] }),

  // ================= X. THE VAULTS GO QUIET
  chap('[X · THE VAULTS GO QUIET', 10, 'The Vaults Go Quiet', '2008–2025', 'bundesbank', { focus: [.5, .5] }),
  { at: 'In 2008, the banks that everyone trusted', type: 'ticker', date: 'SEPTEMBER 2008', lines: [{ text: 'LEHMAN BROTHERS FALLS', at: 'Lehman' }, { text: 'Governments pour in trillions', at: 'trillions' }, { text: 'Central banks create money on a scale never seen before', at: 'Central banks create' }], hl: 0, cues: { Lehman: 'Lehman Brothers', trillions: 'pour in trillions', 'Central banks create': 'Central banks create' } },
  sc('Remember the scale.', { from: 0, tip: -.6, labels: ['GOLD', 'THE BANKS'] }),
  chart('Gold, the barbarous relic, climbs', { title: 'The barbarous relic climbs', unit: 'dollars per ounce (approximate)', xr: [2001, 2012], yr: [0, 2000], yticks: [500, 1000, 1500, 1900], yfmt: v => '$' + v, xticks: [2002, 2005, 2008, 2011], series: [[2001, 270], [2003, 350], [2005, 440], [2006.4, 700], [2007, 650], [2008.2, 1000], [2008.8, 730], [2009.9, 1200], [2010.9, 1400], [2011.65, 1900]], notes: [{ x: 2011.65, y: 1900, text: '2011: $1,900+', dy: -60, dx: -150 }] }),
  ph('But the biggest change comes from somewhere quieter', 'bundesbank', { photo: false, cap: 'central banks' }),
  map('February 2022. Russia invades Ukraine', { cam0: [30, 52, 1.2], cam1: [38, 54, 1.5], countries: [{ name: 'Russia', at: 'freeze', color: '#B3261E', alpha: .35 }, { name: 'Ukraine', at: .5, color: '#4E7A5A', alpha: .35 }], circles: [{ at_: [37.6, 55.75], at: 'freeze', rx: 90, ry: 70, note: '≈ $300 billion frozen', ny: 120 }], cues: { freeze: 'freeze about three hundred billion' } }),
  q('Every central bank in the world watches that', 'If our reserves are in someone else’s bank… are they really ours?', { hl: ['ours?'] }),
  map("Look at this map. There's one kind of reserve", { cam0: [20, 35, .5], cam1: [30, 35, .55], title: 'THE ONE RESERVE NOBODY CAN FREEZE', circles: [{ at_: [10, 50], at: 'Gold, sitting', rx: 260, ry: 160, note: 'gold, in your own vault', ny: 200 }], cues: { 'Gold, sitting': 'Gold, sitting in your own vault' } }),
  chart('So central banks start buying', { title: 'Central banks buy gold', unit: 'tonnes a year (approximate)', xr: [2010, 2024.5], yr: [0, 1200], yticks: [250, 500, 750, 1000], xticks: [2010, 2014, 2018, 2022], series: [[2010, 80], [2011, 480], [2012, 570], [2013, 630], [2014, 600], [2015, 580], [2016, 395], [2017, 380], [2018, 655], [2019, 605], [2020, 255], [2021, 450], [2022, 1080], [2023, 1040], [2024, 1045]], fill: true, notes: [{ x: 2022, y: 1080, text: '1,000+ t a year', dy: -60, dx: -120 }], foot: 'World Gold Council data, rounded' }),
  map('China. Poland. India. Turkey', { cam0: [60, 40, .6], cam1: [65, 38, .65], title: 'CENTRAL BANKS BUYING GOLD', labels: [[103, 34, 'CHINA', 'big'], [19.5, 52.3, 'POLAND'], [79, 21, 'INDIA', 'big'], [35, 39.2, 'TURKEY']], countries: [{ name: 'China', at: 'China', color: '#C9A227', alpha: .6 }, { name: 'Poland', at: 'Poland', color: '#C9A227', alpha: .6 }, { name: 'India', at: 'India', color: '#C9A227', alpha: .6 }, { name: 'Turkey', at: 'Turkey', color: '#C9A227', alpha: .6 }], cues: { China: 'China', Poland: 'Poland', India: 'India', Turkey: 'Turkey' } }),
  map('Germany had already started', { cam0: [-30, 47, .85], cam1: [-25, 48, .9], title: 'GERMANY BRINGS ITS GOLD HOME · 2013–2017', arrows: [{ from: [-74, 40.7], to: [8.68, 50.11], at: 'New York', label: '≈ 300 t from New York' }, { from: [2.35, 48.86], to: [8.68, 50.11], at: 'Paris', label: 'all of it from Paris', bow: 40 }], cities: [[8.68, 50.11, 'Frankfurt', .3, 16, -14], [-74, 40.7, 'New York', .3], [2.35, 48.86, 'Paris', .3, -16, 34, 'right']], cues: { 'New York': 'back from New York', Paris: 'back from Paris' } }),
  sc('Remember the scale. This time, it isn\'t ordinary people', { from: -.3, tip: -.75, labels: ['GOLD', 'TRUST'], sub: 'governments losing trust in each other' }),
  chart('And gold does what it always does', { title: 'And gold does what it always does', unit: 'dollars per ounce (approximate)', xr: [2015, 2026], yr: [0, 4500], yticks: [1000, 2000, 3000, 4000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2016, 2019, 2022, 2025], series: [[2015, 1100], [2016.5, 1330], [2018.6, 1180], [2019.7, 1500], [2020.6, 2060], [2021.2, 1700], [2022.2, 1950], [2022.8, 1630], [2023.9, 2050], [2024.5, 2400], [2025.1, 2800], [2025.3, 3300], [2025.8, 4100]], draw: 2.5 }),

  // ================= XI. CRASH OF 2026
  chap('[XI · THE CRASH OF 2026', 11, 'The Crash of 2026', 'JANUARY 2026', 'gold_bars', { focus: [.5, .5] }),
  chart('By January 2026, gold has been climbing', { title: 'Past two thousand. Past three. Past four. Past five.', unit: 'dollars per ounce (approximate)', xr: [2019, 2026.15], yr: [1000, 6000], yticks: [2000, 3000, 4000, 5000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [2020, 2022, 2024, 2026], series: [[2019, 1300], [2020.6, 2060], [2021.5, 1800], [2022.8, 1630], [2023.9, 2050], [2024.3, 2350], [2025.1, 2800], [2025.3, 3300], [2025.8, 4100], [2025.95, 4350], [2026.05, 5100], [2026.08, 5590]], draw: 5, notes: [{ x: 2023.9, y: 2050, text: '2,000', at: 'two thousand', dy: -70 }, { x: 2025.3, y: 3300, text: '3,000', at: 'three thousand', dy: -70, dx: -60 }, { x: 2025.8, y: 4100, text: '4,000', at: 'Past four', dy: -70, dx: -60 }, { x: 2026.05, y: 5100, text: '5,000', at: 'Past five', dy: 40, dx: -120 }], cues: { 'two thousand': 'Past two thousand', 'three thousand': 'Past three thousand', 'Past four': 'Past four', 'Past five': 'Past five' } }),
  num('On the twenty ninth of January 2026', { label: '29 JANUARY 2026 · RECORD HIGH', from: 5000, to: 5590, prefix: '$', dur: 1.8, sub: 'almost $5,600 an ounce' }),
  q('And then, the next day, one name', 'And then, the next day… one name.'),
  { at: 'On the thirtieth of January, President Trump names', type: 'ticker', date: '30 JANUARY 2026', lines: [{ text: 'FED CHAIR PICK: KEVIN WARSH', at: 'Kevin Warsh' }, { text: 'Known as a hawk', at: 'hawk' }, { text: 'Would rather raise rates than let prices run', at: 'raise interest rates' }], hl: 0, cues: { 'Kevin Warsh': 'Kevin Warsh', hawk: 'known as a hawk', 'raise interest rates': 'raise interest rates' } },
  big('And that day, gold has one of its worst days', 'ONE OF GOLD’S WORST DAYS IN DECADES', { label: '30 JANUARY 2026', stamp: 'SELL', stampAt: 1 }),
  q('Why would one name do that?', 'Why would one name do that?'),
  sc('Remember the scale. Gold rises when people stop trusting', { from: -.8, tip: -.25, sub: 'a little more trust → gold falls', cues: { go: 'trust them a little more' } }),
  { at: 'Higher interest rates mean holding cash pays you', type: 'split', q: 'Higher interest rates', left: { title: 'CASH', color: '#4E7A5A', items: ['pays you something'], at: .3 }, right: { title: 'GOLD', color: '#B3261E', items: ['pays you nothing'], at: 'Holding gold' }, cues: { 'Holding gold': 'Holding gold' } },
  num('Over the months that follow, gold keeps sliding', { label: 'GOLD IN 2026, TO MID-DECEMBER', from: 0, to: -14, suffix: '%', sub: 'and about a third below its January record', cues: { go: 'By December' } }),
  chart("So is this the end of gold's run", { title: 'Just a dip in a very long chart?', unit: 'dollars per ounce, log scale (approximate yearly averages)', log: true, xr: [1800, 2027], yr: [10, 10000], yticks: [20, 35, 100, 850, 2000, 5000], yfmt: v => '$' + v.toLocaleString('en-US'), xticks: [1800, 1850, 1900, 1950, 2000], series: [[1800, 19.4], [1834, 20.67], [1900, 20.67], [1933, 20.67], [1934, 35], [1968, 39], [1971, 41], [1974, 160], [1980, 615], [1985, 317], [1999, 279], [2005, 445], [2011, 1570], [2015, 1160], [2020, 1770], [2024, 2390], [2025, 3400], [2026, 4500]], draw: 4 }),
  q('Honestly? Nobody knows', 'Honestly? Nobody knows.', { sub: 'and anyone who says they know is guessing · education, not financial advice' }),
  { at: "But here's what history does tell us", type: 'montage', imgs: [g('lydian_lion_coins'), g('solidus'), g('guinea'), g('double_eagle_1907')], cues: ["lion's head", 'stamped', 'lump of metal', 'trading screen'] },
  sc("It's been about trust.", { line: "It's been about trust.", from: -.3, tip: 0 }),

  // ================= CLOSE
  ob('Go back to April 1933', 'double_eagle_1907', { look: 'paper', title: 'April 1933', sub: 'handed in at the bank counter · $20.67 an ounce' }),
  { at: 'Those coins were not special', type: 'montage', imgs: [g('pactolus'), g('croesus_solon_honthorst'), g('denarius_augustus'), g('mansa_musa_atlas'), g('capture'), g('guinea'), g('fort_knox')], cues: ['river sand of Lydia', "Croesus's treasury", "emperor's coins", 'caravan', 'ransom room', 'guineas', 'Fort Knox'], photo: [0, 0, 0, 0, 0, 0, 1], labels: ['Lydia', 'Croesus', 'Rome', 'Mansa Musa', 'Atahualpa', 'Newton', 'Fort Knox'], focus: [null, null, null, [.46, .3], [.5, .4], null, null] },
  ob('Every one of those empires is gone', 'gold_nugget', { look: 'black', title: 'The metal is still here.', sub: 'almost every ounce of it' }),
  sc('Because gold was never really the point', { line: 'Gold is the other side of the scale.', labels: ['GOLD', 'THE PROMISE'], from: 0, tip: 0, sub: 'a metal nobody can print · the promise of whoever prints your money' }),
  sc('When the promise holds, gold sleeps', { line: 'When the promise holds, gold sleeps.', labels: ['GOLD', 'THE PROMISE'], from: .2, tip: -.8, cues: { go: 'When it breaks' } }),
  sc('Remember the scale.', { look: 'black', from: -.8, tip: -.6 }),
  { at: '[END SCREEN', type: 'endscreen', kicker: 'WATCH NEXT', title: '400 Years of Bubbles', img: '@bubbles/tulip_semper', line: 'In 1637, one tulip bulb could cost as much as a house. Then, one morning, nobody bid.', question: 'Gold, dollars, or something else? Savings for 50 years: one word.', cues: { qAt: 'tell me in the comments' }, qAt: 'qAt' },
];
const LOOPS = [
  { from: 'Hold on to that. Because it shows us the other side', to: 'Remember Mansa Musa in Cairo', text: 'Mansa Musa', img: g('mansa_musa_atlas') },
];
