// score.mjs: synthesize music bed + SFX from the same timeline as the picture.
// node score.mjs vo.f32 out.wav   (vo.f32 = mono float32 @48k of the voice, used for ducking)
import fs from 'fs';
const SR = 48000;
const tl = fs.readFileSync(new URL('./timeline.js', import.meta.url), 'utf8');
const TL = JSON.parse(tl.match(/window\.TL=(\[.*?\]);/s)[1]); const DUR = +tl.match(/window\.DUR=([\d.]+)/)[1];
const [voPath, outPath] = process.argv.slice(2);
const N = Math.ceil(DUR * SR); const M = [new Float32Array(N), new Float32Array(N)]; // music
const S = [new Float32Array(N), new Float32Array(N)]; // sfx
const VERB = new Float32Array(N); // reverb send (mono)
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const note = n => 440 * Math.pow(2, (n - 69) / 12);
const add = (B, i, v, pan = 0) => { if (i < 0 || i >= N) return; B[0][i] += v * (1 - Math.max(0, pan)); B[1][i] += v * (1 + Math.min(0, pan)); };

// ---------- instruments
function pad(t0, t1, notes, amp, opts = {}) { // detuned saw pad through a one-pole low-pass, slow swell
  const i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.floor(t1 * SR)), att = (opts.att || 3) * SR, rel = (opts.rel || 2.5) * SR;
  const osc = []; notes.forEach(n => [-6, 0, 7].forEach(c => osc.push({ f: note(n) * Math.pow(2, c / 1200), ph: rnd(), pan: (rnd() - .5) * .8 })));
  let lp = [0, 0]; const cut = opts.cut || 900;
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / SR, env = Math.min(1, (i - i0) / att, (i1 - i) / rel) * (1 + .18 * Math.sin(t * Math.PI * 2 / (opts.breath || 8)));
    let l = 0, r = 0;
    for (const o of osc) { o.ph += o.f / SR; if (o.ph > 1) o.ph -= 1; const v = (2 * o.ph - 1) * .5 + Math.sin(o.ph * 6.283) * .5; l += v * (1 - o.pan); r += v * (1 + o.pan); }
    const k = 1 - Math.exp(-6.283 * (cut * (1 + .3 * Math.sin(t * .4))) / SR);
    lp[0] += k * (l - lp[0]); lp[1] += k * (r - lp[1]);
    const g = amp * env / osc.length;
    M[0][i] += lp[0] * g; M[1][i] += lp[1] * g;
  }
}
function sub(t0, t1, n, amp) { const i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.floor(t1 * SR)); let ph = 0; for (let i = i0; i < i1; i++) { const env = Math.min(1, (i - i0) / (2 * SR), (i1 - i) / (2 * SR)); ph += note(n) / SR; const v = Math.sin(ph * 6.283) * amp * env; M[0][i] += v; M[1][i] += v; } }
function pluck(t, n, amp, pan = 0, B = M) { // Karplus-Strong
  const f = note(n), L = Math.round(SR / f), buf = new Float32Array(L); for (let k = 0; k < L; k++) buf[k] = rnd() * 2 - 1;
  const i0 = Math.floor(t * SR), len = 2.8 * SR; let p = 0;
  for (let i = 0; i < len; i++) { const a = buf[p], b = buf[(p + 1) % L]; buf[p] = (a + b) * .4985; add(B, i0 + i, a * amp * Math.exp(-i / SR * 1.4), pan); VERB[i0 + i] += a * amp * .25; p = (p + 1) % L; }
}
function bell(t, n, amp, B = M) { const i0 = Math.floor(t * SR), parts = [[1, 1], [2.76, .45], [5.4, .25], [8.9, .12]]; for (let i = 0; i < 4 * SR; i++) { let v = 0; for (const [m, a] of parts) v += Math.sin(6.283 * note(n) * m * i / SR) * a * Math.exp(-i / SR * (1.2 + m * .5)); add(B, i0 + i, v * amp * .5); if (i0 + i < N) VERB[i0 + i] += v * amp * .3; } }
function pulse(t0, t1, bpm, n, amp) { for (let t = t0; t < t1; t += 60 / bpm) { const i0 = Math.floor(t * SR); for (let i = 0; i < .5 * SR; i++) { const f = note(n) * (1 + 1.5 * Math.exp(-i / SR * 30)); const v = Math.sin(6.283 * f * i / SR) * Math.exp(-i / SR * 7) * amp; add(M, i0 + i, v); } } }
function noiseHit(t, dur, cutLo, cutHi, amp, B = S, pan = 0, verb = .2) { // state-variable band-pass noise with gliding cutoff
  const i0 = Math.floor(t * SR), n = Math.floor(dur * SR); let lo = 0, bp = 0;
  for (let i = 0; i < n; i++) { const u = i / n, fc = cutLo * Math.pow(cutHi / cutLo, u), F = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6) / SR), q = .6;
    const x = rnd() * 2 - 1; const hp = x - lo - q * bp; bp += F * hp; lo += F * bp; const env = Math.sin(Math.PI * u) ** 1.5; add(B, i0 + i, bp * env * amp, pan); if (i0 + i < N) VERB[i0 + i] += bp * env * amp * verb; }
}
function thump(t, f0, f1, dur, amp, B = S) { const i0 = Math.floor(t * SR); let ph = 0; for (let i = 0; i < dur * SR; i++) { const u = i / (dur * SR); ph += lerp(f0, f1, Math.sqrt(u)) / SR; const v = Math.sin(ph * 6.283) * Math.exp(-u * 5) * amp; add(B, i0 + i, v); if (i0 + i < N) VERB[i0 + i] += v * .15; } }
const lerp = (a, b, t) => a + (b - a) * t;
function click(t, amp = .12) { const i0 = Math.floor(t * SR); let prev = 0; for (let i = 0; i < .012 * SR; i++) { const x = rnd() * 2 - 1, hp = x - prev; prev = x; add(S, i0 + i, hp * amp * Math.exp(-i / SR * 400) + Math.sin(6.283 * 1800 * i / SR) * amp * .3 * Math.exp(-i / SR * 600), (rnd() - .5) * .3); } }
function typing(t0, dur, chars) { const n = Math.min(chars, 60); for (let k = 0; k < n; k++) click(t0 + dur * (k / n) + (rnd() - .5) * .02, .06 + rnd() * .05); thump(t0 + dur + .05, 900, 600, .05, .05); }
function stampSfx(t) { thump(t, 110, 45, .35, .42); noiseHit(t, .12, 400, 2500, .35); noiseHit(t + .05, .5, 2500, 600, .05); }
function whoosh(t, amp = .12, dur = .55) { noiseHit(t - dur * .6, dur, 250, 3500, amp, S, (rnd() - .5) * .6, .35); }
function paper(t, amp = .14) { noiseHit(t, .18, 1500, 5000, amp, S, (rnd() - .5) * .5, .1); }
function tick(t, amp = .07) { const i0 = Math.floor(t * SR); for (let i = 0; i < .02 * SR; i++) add(S, i0 + i, Math.sin(6.283 * 2400 * i / SR) * Math.exp(-i / SR * 250) * amp); }
function subdrop(t, amp = .3) { thump(t, 95, 28, 1.6, amp); }

// ---------- music: one bed per chapter, changing where the picture changes
const ch = [0, 7, 16, 26, 32, 40, 46].map(k => TL[k].s); ch.push(DUR);
const sc = k => TL[k], at = (k, cue) => TL[k].s + TL[k].c[cue];
// cold open: low drone + heartbeat; drops out on "Then one name"
const freezeA = at(2, 'name'), freezeB = at(2, 'drop') + .2;
pad(0, freezeA + .3, [38, 45, 50], .22, { cut: 600, att: 4, rel: .3 }); pulse(sc(2).s, freezeA, 52, 33, .16);
pad(freezeB, ch[1] + 1, [36, 43, 48, 51], .22, { cut: 700, att: 1.5 }); sub(freezeB, ch[1], 24, .12);
bell(sc(6).s + .3, 62, .25); bell(sc(6).s + .32, 69, .15);
// I intaglio: warm, low, patient (F minor colour)
pad(ch[1], ch[2] + 1, [41, 48, 53, 56], .2, { cut: 800, breath: 10 });
for (let t = ch[1] + 2; t < ch[2] - 2; t += 4.2) pluck(t, [65, 68, 72, 70][Math.floor(t) % 4], .12, (rnd() - .5) * .6);
// II riso: 70s tension, warmer pulse, pluck figure
pad(ch[2], ch[3] + 1, [40, 47, 52, 55], .2, { cut: 1100, breath: 6 });
pulse(ch[2] + 1, ch[3] - 1, 66, 28, .1);
for (let t = ch[2] + 1; t < ch[3] - 1; t += 60 / 66 * 2) pluck(t, [64, 67, 71, 67, 62][Math.floor(t * 3) % 5], .07, .4);
// III newsprint: ticking clock + thin pad
pad(ch[3], ch[4] + 1, [43, 50, 55, 58], .16, { cut: 900 });
for (let t = ch[3] + .5; t < ch[4] - .5; t += 1) tick(t, .022);
// IV vault: cold, wide, metallic
pad(ch[4], ch[5] + .4, [33, 40, 45, 52], .2, { cut: 500, breath: 12 }); sub(ch[4], ch[5], 21, .14);
for (let t = ch[4] + 3; t < ch[5] - 3; t += 7.5) bell(t, 76 + (Math.floor(t) % 3) * 2, .07);
// V terminal: silence before the name, then a tight pulse
const nameT = at(40, 'name');
pad(nameT + 1.5, ch[6] + .5, [35, 42, 47], .18, { cut: 450, att: 3 }); pulse(nameT + 2.5, ch[6] - .5, 92, 30, .11); sub(nameT + 1.5, ch[6], 23, .16);
// VI the slow part: sparse piano-ish plucks
pad(ch[6], DUR, [38, 45, 50, 53], .17, { cut: 700, rel: 3 });
for (let t = ch[6] + 1; t < DUR - 3; t += 3.1) pluck(t, [62, 65, 69, 67][Math.floor(t) % 4], .1, (rnd() - .5) * .5);

// ---------- SFX tied to picture events
const E = [];
// stamps
E.push(['stamp', at(0, 'stamp')], ['stamp', at(4, 'fed') + .5], ['stamp', at(11, 'decided')], ['stamp', at(15, 'set') - .2], ['stamp', at(23, 'broke') - .3], ['stamp', at(29, 'drop') + .5], ['stamp', at(30, 'trigger')], ['stamp', at(30, 'trigger') + .45], ['stamp', at(32, 'froze')]);
for (let i = 0; i < 3; i++) E.push(['stamp', at(5, 'ended') + i * .3]);
// typing
E.push(['type', sc(0).s + .4, 1.2, 15], ['type', at(0, 'signed'), 1.6, 40], ['type', sc(1).s + .2, .8, 11], ['type', at(1, 'd2') + .2, .8, 11], ['type', at(7, 'sub'), 1.2, 30], ['type', sc(14).s + .3, 1.2, 30], ['type', at(10, 'act'), 1.2, 30],
  ['type', at(28, 'words'), .6, 11], ['type', sc(28).s + .4, 1.6, 38], ['type', sc(40).s + .3, .6, 10], ['type', nameT, .5, 11], ['type', at(41, 'loyal') - .3, 1, 40], ['type', at(41, 'gov'), .8, 25], ['type', at(41, 'gov') + 2.2, 1, 44], ['type', at(41, 'left') - .6, .8, 24], ['type', at(44, 'month'), 1, 30]);
// counter rolls
for (let t = at(10, 'to35'); t < at(10, 'to35') + 1.4; t += .07) E.push(['tick', t]);
for (let t = sc(2).s + .2; t < at(2, 'peak') + .4; t += .11) E.push(['tick', t, .018]);
for (let t = sc(38).s; t < at(38, 'peak'); t += .12) E.push(['tick', t, .018]);
// drops
E.push(['subdrop', at(2, 'drop')], ['subdrop', at(42, 'spot')], ['subdrop', sc(3).s + 1.0, .2]);
// door / vault / lumber / headlines / paper cards
E.push(['door', sc(31).s + 3.0], ['door', at(32, 'froze') - .1], ['thunk', sc(22).s + .45], ['paper', at(18, 'h1') - .1], ['paper', at(18, 'h2') - .1], ['paper', at(28, 'minutes') - .1], ['paper', at(20, 'sat')]);
// marker circles / strikes
for (const [k, cue] of [[8, 'fine'], [8, 'prison'], [26, 'bottom'], [4, 'nope'], [41, 'diff'], [37, 'no']]) E.push(['marker', at(k, cue) - (k === 37 ? 1.2 : 0)]);
// a soft whoosh on chapter changes only (not every cut)
for (const k of [7, 16, 26, 32, 40, 46]) E.push(['whoosh', sc(k).s, .1]);
// scene cuts inside a chapter: a barely-there paper settle on paper looks
TL.forEach((s, k) => { if (k && ![7, 16, 26, 32, 40, 46].includes(k) && !['terminal', 'vault', 'black'].includes(s.look)) E.push(['paper', s.s + .02, .05]); });
for (const e of E) {
  const [k, t, a, b] = e;
  if (k === 'stamp') stampSfx(t); else if (k === 'type') typing(t, a, b); else if (k === 'tick') tick(t, a); else if (k === 'subdrop') subdrop(t, a);
  else if (k === 'door') { thump(t, 70, 30, .9, .35); noiseHit(t, .3, 300, 1200, .2); } else if (k === 'thunk') { thump(t, 180, 90, .25, .5); noiseHit(t, .1, 800, 3000, .2); }
  else if (k === 'paper') paper(t, a || .14); else if (k === 'marker') noiseHit(t, .5, 2500, 4500, .05, S, .2, 0); else if (k === 'whoosh') whoosh(t, a);
}
// room tone: constant soft noise floor so gaps never fall to digital silence
let b0 = 0; for (let i = 0; i < N; i++) { b0 = .997 * b0 + .03 * (rnd() * 2 - 1); add(S, i, b0 * .02); }

// ---------- reverb (Freeverb-ish) on the send
function freeverb(inp) { const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map(d => ({ b: new Float32Array(Math.round(d * SR / 44100)), p: 0, f: 0 })); const aps = [556, 441, 341, 225].map(d => ({ b: new Float32Array(Math.round(d * SR / 44100)), p: 0 }));
  const out = new Float32Array(inp.length); for (let i = 0; i < inp.length; i++) { let s = 0; for (const c of combs) { const y = c.b[c.p]; c.f = y * .7 + c.f * .3; c.b[c.p] = inp[i] * .015 + c.f * .86; c.p = (c.p + 1) % c.b.length; s += y; } for (const a of aps) { const y = a.b[a.p]; a.b[a.p] = s + y * .5; s = y - s; a.p = (a.p + 1) % a.b.length; } out[i] = s; } return out; }
const rv = freeverb(VERB);
// ---------- duck music under the voice (sidechain from VO envelope)
let duck = new Float32Array(N).fill(1);
if (voPath && fs.existsSync(voPath)) {
  const buf = fs.readFileSync(voPath), vo = new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 4)); let env = 0, g = 1;
  for (let i = 0; i < N; i++) { const x = i < vo.length ? Math.abs(vo[i]) : 0; env = Math.max(x, env * .9997); const target = env > .02 ? .26 : 1; g += (target - g) * (target < g ? .0009 : .00004); duck[i] = g; }
}
const out = Buffer.alloc(N * 4); let peak = 0;
const mix = new Float32Array(N * 2);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) { let v = M[c][i] * duck[i] * .9 + S[c][i] + rv[i] * .6; v = Math.tanh(v * 1.1); mix[i * 2 + c] = v; peak = Math.max(peak, Math.abs(v)); if (Number.isNaN(v)) throw new Error('NaN at ' + i); }
if (peak < 1e-4) throw new Error('silent');
// write 16-bit WAV
const wav = Buffer.alloc(44 + N * 4); wav.write('RIFF', 0); wav.writeUInt32LE(36 + N * 4, 4); wav.write('WAVE', 8); wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(N * 4, 40);
const k = .89 / peak; for (let i = 0; i < N * 2; i++) wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(mix[i] * k * 32767))), 44 + i * 2);
fs.writeFileSync(outPath, wav); console.log('score', DUR.toFixed(1) + 's', 'events', E.length, 'peak', peak.toFixed(3));
