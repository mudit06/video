// reel_gold.js: style reel for the Gold video. Each scene: {d: seconds, draw(t, f)}.
const PUP = {};
const REEL = [
  { // 1. LIVING PAINTING: Croesus' court, parallax push towards his face
    d: 6.5, name: 'living_painting', draw(t, f) {
      livingPainting(IMG.cr_bg, IMG.cr_fg, t, 6.5, { z0: 1.0, z1: 1.55, f0: [.5, .45], f1: [.40, .24] }, 1.6);
      grade(.22); lightSweep(t + 2, 8, .14); dust(t, 60, 7); vignette(.6); flicker(t);
      lowerThird(t - .8, 'SARDIS, LYDIA · c. 550 BC', 'Croesus: the richest man alive');
    }
  },
  { // 2. SKETCH: the oracle, Croesus as a cut-out puppet; every line also a speech bubble
    d: 9, name: 'sketch_puppet', draw(t, f) {
      background('riso', f);
      // stage: a painted backdrop strip, torn
      X.save(); X.globalAlpha = .9; card(60, 120, W - 120, 700, '#E4D3AE', 31, true, .004); X.restore();
      hatch(60, 120, W - 120, 700, 'rgba(90,58,34,1)', 11, -.7, .07);
      txt('DRAMATISED · Herodotus, Histories I.53', 96, 170, F.mono(24, 1), P.shadow, 'left', .8);
      // the oracle: tripod, bowl, smoke with two eyes; smoke swells while it speaks
      const oSpeak = [[2.1, 4.3], [6.1, 7.6]], oo = syllables(t, oSpeak);
      const ox = 1440, oy = 760;
      for (const dx of [-70, 0, 70]) inkSeg(ox, oy - 150, ox + dx * 1.3, oy + 40, 7, P.ink, 1, f, 40 + dx);
      X.fillStyle = '#8E6F12'; X.beginPath(); X.ellipse(ox, oy - 160, 120, 34, 0, 0, Math.PI); X.closePath(); X.fill(); X.strokeStyle = P.ink; X.lineWidth = 4; X.stroke();
      for (let i = 0; i < 16; i++) { const u = ((i / 16) + t * .09) % 1, sx = ox + Math.sin(u * 7 + i) * (30 + 70 * u) * (1 + oo * .5), sy = oy - 180 - u * (320 + 60 * oo), r = 50 + 110 * u;
        const g = X.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(120,110,125,${(.30 + .15 * oo) * (1 - u * .7)})`); g.addColorStop(1, 'rgba(120,110,125,0)'); X.fillStyle = g; X.fillRect(sx - r, sy - r, r * 2, r * 2); }
      for (const ex of [-34, 34]) { X.fillStyle = `rgba(255,214,110,${.6 + .4 * oo})`; X.beginPath(); X.ellipse(ox + ex, oy - 400, 16, 7 + 3 * oo, 0, 0, 7); X.fill(); }
      // Croesus puppet
      const cSpeak = [[.25, 2.0], [4.5, 5.9]], co = syllables(t, cSpeak);
      puppet(PUP.crHeadO, IMG.cr_jaw, PUP.cr, 470, 850, 1.25, co, t);
      card(30, 800, W - 60, 150, '#5A3A22', 77, true, -.003); hatch(30, 800, W - 60, 150, 'rgba(20,10,5,1)', 6, -.9, .18);
      txt('CROESUS', 470, 885, F.mono(30, 1), '#EDE2C8', 'center'); txt('THE ORACLE AT DELPHI', 1440, 885, F.mono(30, 1), '#EDE2C8', 'center');
      bubble('Great oracle. If I attack Persia, what will happen?', 840, 280, 610, 535, t - .15, { out: 2.0 });
      bubble('If you cross the river, a great empire will fall.', 1180, 300, 1400, 380, t - 2.05, { out: 2.35 });
      bubble('A great empire. Excellent.', 820, 300, 610, 535, t - 4.4, { out: 1.6 });
      bubble("I didn't say which one.", 1160, 290, 1400, 380, t - 6.0, { out: 9 });
    }
  },
  { // 3. "THAT'S REAL." the stamp lands on the painting
    d: 3.5, name: 'thats_real', draw(t, f) {
      livingPainting(IMG.cr_bg, IMG.cr_fg, t, 3.5, { z0: 1.15, z1: 1.25, f0: [.45, .32], f1: [.43, .3] }, 1.4);
      X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .75; X.fillStyle = '#888'; X.fillRect(0, 0, W, H); X.restore();
      grade(.15); vignette(.7);
      stamp("THAT'S REAL.", W / 2, H / 2 - 40, t - .35, { size: 120, color: '#C4362B', rot: -.07 });
      if (t > 1.1) { card(W / 2 - 400, H / 2 + 110, 800, 90, '#EDE2C8', 5, true, .01); typeOn('Source: Herodotus, Histories, Book I', W / 2, H / 2 + 168, F.mono(30, 1), P.shadow, prog(t, 1.2, 1), 'center'); }
    }
  },
  { // 4. MAP: "look at this map". Mansa Musa's road to Mecca; ink circle on Cairo
    d: 9, name: 'map_ink_circle', draw(t, f) {
      const u = eIO(prog(t, 0, 7));
      const cam = { lon: lerp(12, 15, u), lat: lerp(23, 22, u), z: lerp(.92, 1.1, u) };
      drawMap(cam, t, f); const pr = mapProj(cam);
      mapLabel(pr, -4, 21, 'S A H A R A', F.old(56), 'rgba(90,58,34,.55)');
      mapLabel(pr, 17, 36.3, 'Mediterranean Sea', F.hand(44, 400), 'rgba(40,70,90,.7)');
      mapLabel(pr, 38.5, 19.5, 'Red Sea', F.hand(36, 400), 'rgba(40,70,90,.7)', 'center');
      mapLabel(pr, -12.5, 14.5, 'MALI', F.old(48), P.shadow);
      const R = [[-8.4, 11.4], [-3.0, 16.8], [2.5, 24], [15, 27.5], [31.2, 30.0], [39.8, 21.4]];
      route(pr, R, prog(t, .6, 6.2), f);
      city(pr, -8.4, 11.4, 'Niani', eOut(prog(t, .5, .4)), 16, 34);
      city(pr, -3.0, 16.8, 'Timbuktu', eOut(prog(t, 1.4, .4)));
      city(pr, 31.2, 30.0, 'Cairo', eOut(prog(t, 4.4, .4)), -18, -16, 'right');
      city(pr, 39.8, 21.4, 'Mecca', eOut(prog(t, 6.3, .4)));
      const [cxp, cyp] = pr(31.2, 30.0);
      inkEllipse(cxp, cyp, 95, 70, 7, '#C4362B', eOut(prog(t, 5.0, .9)), f, 9);
      if (t > 5.8) { X.save(); X.globalAlpha = eOut(prog(t, 5.8, .4)); txt('1324: so much gold', cxp - 190, cyp + 150, F.hand(52), '#8E2A1E', 'center');
        txt("that gold's value fell", cxp - 190, cyp + 200, F.hand(52), '#8E2A1E', 'center'); X.restore(); }
      txt('approximate route', W - 90, H - 50, F.mono(20), P.shadow, 'right', .6);
      // taped inset: the Catalan Atlas portrait (1375)
      const ia = eOut(prog(t, 1.6, .6)); if (ia > 0) { X.save(); X.globalAlpha = ia; X.translate(330, 290); X.rotate(-.04);
        X.shadowColor = 'rgba(30,15,5,.4)'; X.shadowBlur = 20; X.shadowOffsetY = 10; X.drawImage(IMG.atlas, -170, -195, 340, 388); X.restore();
        tape(330, 98, -.1, 110); txt('Catalan Atlas, 1375', 330, 520, F.hand(34), P.shadow, 'center', ia); }
    }
  },
  { // 5. KINETIC NUMBERS + THE SCALE: 1933
    d: 7.5, name: 'scale_numbers', draw(t, f) {
      background('paper', f);
      // the order, taped to the wall, slight drift
      X.save(); X.translate(330 + Math.sin(t * .4) * 4, 540); X.rotate(-.03);
      X.shadowColor = 'rgba(30,15,5,.35)'; X.shadowBlur = 22; X.shadowOffsetY = 12; X.drawImage(IMG.eo, -260, -390, 520, 778); X.restore();
      tape(220, 160, -.4); tape(450, 165, .35);
      if (t > .3) { const [x, y] = [330, 250]; inkEllipse(x, y, 230, 70, 6, '#C4362B', eOut(prog(t, .4, .8)), f, 12); }
      txt('5 April 1933', 330, 990, F.mono(30, 1), P.shadow, 'center');
      // scale tips towards gold as the price is reset
      const tip = lerp(0, -.75, eBack(clamp(prog(t, 2.6, 1.0))));
      brassScale(1290, 380, .78, tip, ['GOLD', 'PAPER $'], f);
      txt('price of gold, per ounce', 1290, 900, F.mono(28), P.shadow, 'center', eOut(prog(t, .6, .4)));
      moneyCount(20.67, 20.67, 1110, 1000, 92, t - .6, .1, P.ink, 'right');
      if (t > 1.6) { inkSeg(1150, 972, 1260, 972, 6, P.ink, eOut(prog(t, 1.6, .3)), f, 3); X.save(); X.fillStyle = P.ink; X.beginPath(); X.moveTo(1268, 972); X.lineTo(1244, 958); X.lineTo(1244, 986); X.fill(); X.restore(); }
      if (t > 2.0) moneyCount(20.67, 35, 1300, 1000, 92, t - 2.0, 1.4, '#8E6F12', 'left');
      stamp('+69%', 1700, 760, t - 3.7, { size: 96, color: '#C4362B', rot: .09 });
      if (t > 4.6) { txt('Remember the scale.', 1290, 120, F.serif(56, 600), P.ink, 'center', eOut(prog(t, 4.6, .5))); }
    }
  },
  { // 6. CHAPTER CARD + PROGRESS RIBBON
    d: 5, name: 'chapter_card', draw(t, f) {
      background('black', f);
      const g = X.createRadialGradient(1340, 520, 50, 1340, 520, 700); g.addColorStop(0, 'rgba(212,166,42,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
      // oval portrait, slow push
      const z = lerp(1, 1.08, t / 5); X.save(); X.translate(1340, 500); X.beginPath(); X.ellipse(0, 0, 300, 380, 0, 0, 7); X.clip();
      X.drawImage(IMG.newton, -330 * z, -400 * z - 40, 660 * z, 801 * z); X.restore();
      X.save(); X.translate(1340, 500); X.strokeStyle = P.gold; X.lineWidth = 14; X.beginPath(); X.ellipse(0, 0, 306, 386, 0, 0, 7); X.stroke();
      X.strokeStyle = '#8E6F12'; X.lineWidth = 3; X.beginPath(); X.ellipse(0, 0, 322, 402, 0, 0, 7); X.stroke(); X.restore();
      const a = eOut(prog(t, .3, .6));
      txt('CHAPTER 5', 140, 360, F.mono(34, 1), P.gold, 'left', a);
      X.save(); X.globalAlpha = eOut(prog(t, .6, .7)); X.translate(0, (1 - eOut(prog(t, .6, .7))) * 20);
      txt("Newton's", 132, 500, F.serif(130, 800), '#EDE4CF'); txt('Accident', 132, 630, F.serif(130, 800), '#EDE4CF'); X.restore();
      txt('LONDON · 1696', 140, 720, F.mono(32, 1), 'rgba(237,228,207,.75)', 'left', eOut(prog(t, 1.2, .5)));
      ribbon(5, 11, 140, 900, 820, t);
      dust(t, 40, 3);
    }
  },
];
// thumbnail concept (static): one painted face, cut out and lit + one glowing object + 1-3 words
function thumb() {
  X.fillStyle = '#120C07'; X.fillRect(0, 0, W, H);
  let g = X.createRadialGradient(1300, 520, 60, 1300, 520, 900); g.addColorStop(0, 'rgba(212,140,40,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  // Croesus, big, cut out, rim light
  X.save(); X.translate(1310, 1110); X.scale(2.55, 2.55); X.shadowColor = 'rgba(255,190,80,.55)'; X.shadowBlur = 60;
  X.drawImage(PUP.crThumb, -PUP.cr.w / 2, -PUP.cr.h); X.restore();
  // glowing double eagle
  const cw = 480, coin = IMG.coin; X.save(); X.translate(600, 570); X.rotate(-.18);
  g = X.createRadialGradient(0, 0, 100, 0, 0, 420); g.addColorStop(0, 'rgba(255,215,110,.7)'); g.addColorStop(1, 'rgba(255,200,80,0)'); X.fillStyle = g; X.fillRect(-500, -500, 1000, 1000);
  X.drawImage(coin, 0, 0, coin.width / 2, coin.height, -cw / 2, -cw / 2, cw, cw); X.restore();
  // words
  X.save(); X.font = F.serif(210, 900); X.textAlign = 'center'; X.lineJoin = 'round';
  X.lineWidth = 22; X.strokeStyle = '#120C07'; X.strokeText('5,000', 600, 260); X.strokeText('YEARS', 600, 1010);
  const tg = X.createLinearGradient(0, 100, 0, 1010); tg.addColorStop(0, '#FFF1B8'); tg.addColorStop(.5, '#F2D27A'); tg.addColorStop(1, '#D4A62A');
  X.fillStyle = tg; X.fillText('5,000', 600, 260); X.fillText('YEARS', 600, 1010); X.restore();
  vignette(.5);
}
