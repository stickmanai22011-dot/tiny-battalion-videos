// MindsetMixups #2: The Camp. Same campsite, same noise in the bush. One wears his tent, one hands out marshmallows. This time Spiral is right.
import { ACT, keys, clamp, lerp, ease, outBack, hash, rr, pt } from '../src/rig.js';
import { view, pop, fade } from '../src/film.js';
import { W, H, subscribe, lin, rad, mixc } from '../src/util.js';
import { actor, bubble, SPIRAL, SHRUG } from '../src/toon.js';
const BR = 20;                                                        // the split breaks on the roar
export const FORMAT = 'split', MOVES = [[BR, BR + .5]], DUR = 41.9, SONG = { file: 'sonf', drop: 20, songDrop: 29.85 };   // the song's drops land at 5.0, 20.0 and 34.85
export const SHOTS = [['noise', 0, 'something in the bush'], ['tent', 5, 'Spiral wears the tent / Shrug feeds a squirrel'], ['bonk', 8.7, 'tree / more guests'], ['shadow', 11.3, 'his own shadow'], ['behind', 14.6, 'a bear rises behind Shrug'], ['roar', 20, 'the split breaks'], ['monster', 23, 'the tent monster scares the bear'], ['right', 26, 'Spiral was right'], ['again', 33.2, 'another rustle'], ['line', 34.85, 'lesson + question']];
export const CUES = [{ t: 0, type: 'slide', dur: 1.4 }, { t: 1.7, type: 'slide', dur: .8, gain: 1.3 }, { t: 2.3, type: 'crack', gain: .8 }, { t: 2.65, type: 'pop' }, { t: 3.75, type: 'whoosh' }, { t: 5, type: 'thud' }, { t: 5, type: 'boom', gain: .6 }, { t: 6.2, type: 'pop', gain: .7 }, { t: 6.9, type: 'grab' }, { t: 7.1, type: 'whoosh' }, { t: 8.7, type: 'thud', gain: 1.2 }, { t: 8.75, type: 'crack', gain: .6 }, { t: 9.3, type: 'click', gain: 1.4 }, { t: 9.5, type: 'click', gain: 1.4 }, { t: 9.75, type: 'click', gain: 1.4 }, { t: 10, type: 'pop', gain: .7 }, { t: 11.4, type: 'click', gain: 2 }, { t: 12.1, type: 'boom', gain: .5 }, { t: 14.2, type: 'whoosh' }, { t: 14.6, type: 'rumble', dur: 5.4, gain: 1.6 }, { t: 16.4, type: 'pop' }, { t: 16.65, type: 'pop' }, { t: 16.9, type: 'pop' }, { t: 17.6, type: 'ding', gain: .8 }, { t: 18.6, type: 'whoosh' }, { t: 20, type: 'thunder', gain: 1.1 }, { t: 20, type: 'boom' }, { t: 20, type: 'bus', dur: 1.7, gain: 2.2 }, { t: 22.5, type: 'slide', dur: .7, gain: 1.4 }, { t: 23.1, type: 'whoosh', gain: 1.4 }, { t: 23.15, type: 'fall', dur: 1.1, gain: 1.3 }, { t: 24.2, type: 'record' }, { t: 24.6, type: 'slide', dur: 1.2 }, { t: 25.35, type: 'thud' }, { t: 26.1, type: 'pop' }, { t: 29.6, type: 'pop' }, { t: 31.3, type: 'ding' }, { t: 33.2, type: 'slide', dur: .8, gain: 1.4 }, { t: 34.05, type: 'slide', dur: .6, gain: 1.6 }, { t: 34.6, type: 'whoosh' }, { t: 34.85, type: 'thud' }, { t: 34.85, type: 'boom', gain: .7 }, { t: 35.4, type: 'pop' }, { t: 36.3, type: 'boom', gain: .6 }, { t: 37.4, type: 'boom', gain: .8 }];
// ---------- poses
const P_ = (lean, th, kn, sh, el, o = {}) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o }), w_ = (t, f, a) => Math.sin(t * f * 6.283) * a;
Object.assign(ACT, {
  toast: (tl, d, t) => P_(4, [88, 80], [84, 76], [58 + w_(t, .5, 2), 40], [36, 46], { nod: 4, anchor: 'bench' }),
  reach: (tl, d, t) => P_(16, [88, 80], [84, 76], [82 + w_(t, .6, 2), 30], [6, 50], { nod: -8, anchor: 'bench' }),
  freeze: (tl, d, t) => P_(-12, [88, 80], [84, 76], [40, 70], [80, 80], { nod: w_(t, 9, 2), anchor: 'bench' }),
  dive: (tl, d, t) => P_(60, [-80 + w_(t, 5, 9), -88 - w_(t, 5, 9)], [10 + w_(t, 5, 8), 14], [100, 80], [20, 20], { nod: 0, anchor: 'seat' }),
  ghost: (tl, d, t) => ({ ...ACT.run(tl, d), lean: 5, sh: [140 + w_(t, 5, 10), -140 + w_(t, 5, 10)], el: [14, -14], nod: 0 }),
  ghostidle: (tl, d, t) => P_(0, [10, -10], [8, 8], [140 + w_(t, 5, 10), -140 + w_(t, 5, 10)], [14, -14]),
  ground: (tl, d, t) => P_(-4, [92, 78], [30, 40], [40, 24], [50, 60], { nod: 2 + w_(t, .6, 2), anchor: 'seat' }),
  give: (tl, d, t) => P_(16, [88, 80], [84, 76], [66, 20], [14, 50], { nod: 2, anchor: 'bench' }),
  take: (tl, d, t) => P_(2, [92, 78], [30, 40], [76, 24], [24, 60], { nod: -2, anchor: 'seat' }),
});
// ---------- drawing helpers
const I = '#1b1630', TAU = 7;
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (g, x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const ink = (g, p, c, o = 10) => { g.lineJoin = 'round'; g.strokeStyle = I; g.lineWidth = o; g.stroke(p); g.fillStyle = c; g.fill(p); };
const line = (g, pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const PAL = { cool: { sky: ['#0f1440', '#3d46a0', '#8a8fe0'], mt: '#353d8c', far: '#27306f', mid: '#1f2859', grass: ['#3f5fa6', '#2b3f7d'], pine: ['#2c4b8c', '#3a61a8'], bush: ['#3f6fb0', '#5288c9'] },
  warm: { sky: ['#2b1c5e', '#a44f8e', '#ffb37a'], mt: '#7a4286', far: '#593474', mid: '#43295f', grass: ['#6f9a55', '#4a7048'], pine: ['#3d6e54', '#528a62'], bush: ['#5c9a54', '#78b765'] },
  night: { sky: ['#121338', '#463a8a', '#d9739a'], mt: '#553a86', far: '#3a2c6e', mid: '#2c2358', grass: ['#547f5c', '#33563f'], pine: ['#2f5d55', '#437a66'], bush: ['#4c8a58', '#66a767'] } };
function pine(g, x, y, s, [a, b], o = 5) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = I; g.fillRect(-14 - o / s, -90, 28 + 2 * o / s, 92); g.fillStyle = '#7a4a34'; g.fillRect(-14, -90, 28, 90); g.fillStyle = 'rgba(27,22,48,.25)'; g.fillRect(2, -90, 12, 90);
  for (let k = 0; k < 4; k++) { const w = 96 - k * 18, y0 = -62 - k * 62, p = new Path2D(`M${-w} ${y0} Q${-w * .5} ${y0 + 16} ${-w * .33} ${y0 + 2} Q0 ${y0 + 20} ${w * .33} ${y0 + 2} Q${w * .5} ${y0 + 16} ${w} ${y0} L0 ${y0 - 108} Z`); ink(g, p, a, 2 * o / s); g.save(); g.clip(p); g.fillStyle = b; g.beginPath(); g.moveTo(-w, y0 + 10); g.lineTo(-8, y0 - 120); g.lineTo(-w * .1, y0 + 20); g.fill(); g.restore(); }
  g.restore();
}
function forest(g, t, mood, cx) {
  const C = PAL[mood]; g.fillStyle = lin(g, 0, -900, 0, -60, [[0, C.sky[0]], [.6, C.sky[1]], [1, C.sky[2]]]); g.fillRect(-900, -1500, 2400, 1500);
  for (let k = 0; k < 90; k++) dot(g, -500 + hash(k + 9) * 1500, -250 - hash(k + 70) * 760, 1.4 + hash(k) * 1.8, `rgba(255,255,255,${(.35 + .5 * hash(k)) * (.7 + .3 * Math.sin(t * 2 + k))})`);
  const mx = cx + 150, my = mood === 'night' ? -640 : -318; g.fillStyle = rad(g, mx, my, 150, [[0, 'rgba(255,243,207,.5)'], [1, 'rgba(255,243,207,0)']]); g.fillRect(mx - 150, my - 150, 300, 300); const R = mood === 'night' ? 58 : 34; dot(g, mx, my, R, '#fff3cf'); dot(g, mx - R * .3, my - R * .2, R * .2, '#eadcae'); dot(g, mx + R * .32, my + R * .25, R * .26, '#eadcae'); dot(g, mx + R * .1, my - R * .5, R * .12, '#eadcae');
  g.fillStyle = C.mt; g.beginPath(); g.moveTo(-900, -60); [[-620, -330], [-430, -190], [-210, -390], [40, -200], [250, -350], [470, -180], [700, -400], [980, -170], [1300, -330], [1500, -60]].forEach((p) => g.lineTo(p[0] + cx * .5 - 100, p[1])); g.lineTo(1600, 0); g.lineTo(-900, 0); g.fill();
  const tri = (x, w, h, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 4; k++) { const a = w * (1 - k * .2), y = -20 - h * k * .23; g.moveTo(x - a, y); g.lineTo(x, y - h * .36); g.lineTo(x + a, y); } g.fill(); };
  for (let k = 0; k < 34; k++) tri(-700 + k * 58 + cx * .3, 40 + hash(k) * 18, 150 + hash(k + 5) * 120, C.far);
  for (let k = 0; k < 20; k++) { if (mood !== 'night' || true) tri(-640 + k * 92 + hash(k) * 30, 60 + hash(k + 2) * 20, 230 + hash(k + 50) * (mood === 'night' ? 230 : 130), C.mid); }
  g.fillStyle = lin(g, 0, -34, 0, 420, [[0, C.grass[0]], [1, C.grass[1]]]); g.beginPath(); g.moveTo(-900, 700); g.lineTo(-900, -26); for (let x = -900; x <= 1500; x += 30) g.lineTo(x, -26 - 7 * Math.sin(x * .02)); g.lineTo(1500, 700); g.fill();
  for (let k = 0; k < 120; k++) { const x = -700 + hash(k + 3) * 1900, y = -12 + hash(k + 31) ** 1.4 * 420, s = .7 + y / 260; line(g, [[x - 6 * s, y - 9 * s], [x, y], [x + 1, y - 13 * s]], 'rgba(255,255,255,.13)', 2.5 * s); line(g, [[x, y], [x + 7 * s, y - 8 * s]], 'rgba(27,22,48,.2)', 2.5 * s); }
  for (const [x, y, s] of [[-40, 168, 1], [392, 205, 1.15], [290, 268, 1.35], [55, 285, 1.2], [470, 136, .8]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = I; rr(g, -9, -24, 18, 28, 7); g.fill(); g.fillStyle = '#fff0d8'; rr(g, -5, -20, 10, 20, 4); g.fill(); ink(g, new Path2D('M-22 -18 Q-20 -44 0 -44 Q20 -44 22 -18 Z'), '#f0584a', 8); dot(g, -8, -30, 4, '#fff'); dot(g, 7, -26, 3.4, '#fff'); dot(g, 3, -37, 2.6, '#fff'); g.restore(); }
  for (const [x, y, s] of [[150, 190, 1], [195, 206, .7], [-80, 262, 1.2], [375, 292, 1.1]]) { g.save(); g.translate(x, y); g.scale(s, s); ink(g, new Path2D('M-34 8 Q-36 -22 -6 -26 Q28 -26 34 8 Z'), '#8d8fb4', 9); ell(g, -8, -13, 12, 5, 'rgba(255,255,255,.35)', -.2); g.restore(); }
  pine(g, -205, -6, 1.15, C.pine); pine(g, 625, -8, mood === 'night' ? 1.9 : 1.25, C.pine); if (mood === 'night') pine(g, -170, 4, 2.1, C.pine);
  for (let k = 0; k < 14; k++) { const x = cx - 330 + hash(k) * 680 + Math.sin(t * .7 + k) * 16, y = -60 - hash(k + 4) * 250 + Math.cos(t * .9 + k * 2) * 12; g.globalAlpha = .35 + .35 * Math.sin(t * 2.4 + k * 3); dot(g, x, y, 3, '#ffe98a'); g.globalAlpha = 1; }
}
const FX = 322, BX = 462, TX = 35, SEAT = 175;                        // fire, bush, tent, log
const log = (g, x) => { g.fillStyle = I; rr(g, x - 58, -38, 116, 40, 19); g.fill(); g.fillStyle = '#8f5a3c'; rr(g, x - 53, -33, 106, 30, 14); g.fill(); g.fillStyle = 'rgba(27,22,48,.3)'; g.fillRect(x - 30, -20, 44, 3); g.fillRect(x - 6, -12, 32, 3); dot(g, x + 39, -18, 15, '#e9b988'); g.strokeStyle = '#b57a50'; g.lineWidth = 3; g.beginPath(); g.arc(x + 39, -18, 8, 0, TAU); g.stroke(); };
function fire(g, t, big = 1) {
  g.save(); g.translate(FX, 4); g.globalCompositeOperation = 'lighter'; const r = 210 * big * (1 + .05 * Math.sin(t * 13)); g.fillStyle = rad(g, 0, -30, r, [[0, 'rgba(255,160,70,.5)'], [1, 'rgba(255,120,40,0)']]); g.fillRect(-r, -30 - r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over';
  for (const [a, b] of [[-34, 26], [34, -26]]) { line(g, [[a, 2], [b, -16]], I, 22); line(g, [[a, 2], [b, -16]], '#8a5538', 13); }
  for (const [s, c, k] of [[1, '#ff5a2e', 0], [.7, '#ffa02e', 1], [.4, '#ffe884', 2]]) { const f = (q) => Math.sin(t * (11 + k * 2) + q) * 5, p = new Path2D(`M${-26 * s} -8 Q${-32 * s + f(1)} ${-34 * s} ${-10 * s + f(2)} ${-52 * s * big} Q${-6 * s} ${-40 * s} ${f(3)} ${-84 * s * big} Q${12 * s} ${-46 * s} ${15 * s + f(4)} ${-58 * s * big} Q${34 * s + f(5)} ${-30 * s} ${26 * s} -8 Q0 4 ${-26 * s} -8 Z`); if (!k) { g.strokeStyle = I; g.lineWidth = 9; g.stroke(p); } g.fillStyle = c; g.fill(p); }
  for (let k = 0; k < 6; k++) { const q = (t * .7 + k / 6) % 1; g.globalAlpha = 1 - q; dot(g, Math.sin(k * 5 + t * 2) * 16, -50 - q * 120 * big, 2.8, '#ffc04a'); } g.globalAlpha = 1;
  for (let k = 0; k < 6; k++) { const x = -46 + k * 18.4; ell(g, x, 10, 13, 9, I); ell(g, x, 9, 9, 5.6, '#a5a7c6'); } g.restore();
}
function bush(g, t, C, { shake = 0, eyes = 0, wide = 0 } = {}) {
  g.save(); g.translate(BX + Math.sin(t * 48) * 6 * shake, 4); g.rotate(Math.sin(t * 37) * .045 * shake); const B = [[-52, -30, 33], [-26, -62, 36], [14, -74, 38], [48, -46, 34], [0, -30, 44], [60, -22, 24]]; B.forEach(([x, y, r]) => dot(g, x, y, r + 5, I)); g.fillStyle = I; g.fillRect(-82, -12, 166, 16); B.forEach(([x, y, r]) => dot(g, x, y, r, C.bush[0])); g.fillStyle = C.bush[0]; g.fillRect(-76, -14, 154, 14); for (const [x, y, r] of [[-32, -72, 18], [8, -86, 20], [44, -56, 14], [-58, -40, 12]]) dot(g, x, y, r, C.bush[1]); for (const [x, y] of [[-40, -26], [30, -22], [58, -34], [-8, -98], [20, -56]]) dot(g, x, y, 4.5, '#ff6b7d');
  if (eyes > 0) { ell(g, 0, -44, 36, 22 * eyes, '#0d0a20'); g.save(); g.scale(1, eyes); for (const s of [-1, 1]) { dot(g, s * 14, -44 / eyes, 9 + 2.5 * wide, '#ffe95a'); ell(g, s * 14 - 3, -44 / eyes, 3, 6 + wide * 2, I); } g.restore(); }
  if (shake > .2) for (let k = 0; k < 7; k++) { const q = (t * 1.6 + k / 7) % 1; g.globalAlpha = (1 - q) * shake; ell(g, -70 + k * 23 + Math.sin(k * 9) * 20 * q, -80 - 60 * q + 90 * q * q, 7, 3.5, C.bush[1], t * 6 + k); } g.restore(); g.globalAlpha = 1;
}
const T1 = { a: '#ff6d57', b: '#d94a42', c: '#ffc94f' }, T2 = { a: '#2fbfa4', b: '#1f937f', c: '#ffe6a3' };
const vents = (g, x, y, s, lit) => { for (const d of [-1, 1]) { dot(g, x + d * 23 * s, y, 13.5 * s, I); dot(g, x + d * 23 * s, y, 9.5 * s, lit ? '#fffbd0' : '#fff0d8'); line(g, [[x + d * 23 * s - 9 * s, y], [x + d * 23 * s + 9 * s, y]], I, 2.5); line(g, [[x + d * 23 * s, y - 9 * s], [x + d * 23 * s, y + 9 * s]], I, 2.5); } };
function tent(g, x, T, k = 0) {                                       // k: 0 standing, 1 flat
  g.save(); g.translate(x, 2); g.scale(1 + .22 * k, 1 - .66 * k); if (k < .2) for (const s of [-1, 1]) { line(g, [[s * 70, -96], [s * 138, 0]], '#e9d9b0', 3); line(g, [[s * 138, 6], [s * 132, -14]], I, 7); }
  line(g, [[-8, -204], [8, -180]], I, 8); line(g, [[8, -204], [-8, -180]], I, 8); const p = new Path2D('M-116 0 Q-48 -70 0 -190 Q48 -70 116 0 Z'); ink(g, p, T.a); g.save(); g.clip(p); g.fillStyle = T.b; g.beginPath(); g.moveTo(40, 5); g.lineTo(0, -190); g.lineTo(130, 5); g.fill(); g.fillStyle = T.c; g.fillRect(-130, -14, 260, 9); g.restore();
  ink(g, new Path2D('M-36 0 Q-24 -60 0 -84 Q24 -60 36 0 Z'), '#2b2048', 8); ink(g, new Path2D('M-36 0 Q-24 -60 0 -84 Q-14 -40 -20 0 Z'), T.c, 5); vents(g, 0, -108, .72); g.restore();
}
function sockLeg(g, x, y, rot, P, i, len = 46, flip = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.lineCap = 'round'; line(g, [[0, 0], [len, 0]], I, 28); line(g, [[0, 0], [len, 0]], P.socks[i], 19); for (const v of [.35, .62]) line(g, [[len * v, -8], [len * v, 8]], 'rgba(27,22,48,.4)', 3); g.translate(len + 3, 0); g.rotate(-Math.PI / 2 * flip); g.scale(flip, 1); g.fillStyle = I; rr(g, -14, -10, 42, 23, 9); g.fill(); g.fillStyle = '#fff6e5'; rr(g, -10, -6, 34, 15, 6); g.fill(); g.fillStyle = P.chip; g.fillRect(-10, 4, 34, 4); g.restore(); }
function lump(g, x, y, t, T, { w = 118, h = 84, wr = 1, legs = [], glow = 0, face = 1, shadow = 0 } = {}) {    // a heap of tent with someone in it
  g.save(); g.translate(x, y); ell(g, 0, 4, w + 14, 9, 'rgba(20,12,50,.25)'); const n = (k) => Math.sin(t * 17 + k * 2.1) * 8 * wr;
  if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 0, -h * .5, w * 1.9, [[0, `rgba(255,220,120,${.5 * glow})`], [1, 'rgba(255,200,90,0)']]); g.fillRect(-w * 2, -h * .5 - w * 2, w * 4, w * 4); g.restore(); }
  legs.forEach((l) => sockLeg(g, ...l));
  const p = new Path2D(`M${-w} 0 Q${-w * .95} ${-h * .5 + n(0)} ${-w * .55} ${-h * .72 + n(1)} Q${-w * .25} ${-h * 1.1 + n(2)} ${w * .02} ${-h + n(3)} Q${w * .38} ${-h * 1.08 + n(4)} ${w * .6} ${-h * .62 + n(5)} Q${w} ${-h * .42 + n(6)} ${w} 0 Q${w * .7} -9 ${w * .5} 1 Q${w * .2} -9 0 2 Q${-w * .3} -9 ${-w * .5} 1 Q${-w * .8} -8 ${-w} 0 Z`);
  ink(g, p, glow ? mixc(T.a, '#ffd977', .62 * glow) : T.a); g.save(); g.clip(p); g.fillStyle = glow ? 'rgba(217,74,66,.28)' : T.b; g.beginPath(); g.moveTo(w * .3, 5); g.quadraticCurveTo(w * .35, -h * .6, w * .55, -h * 1.2); g.lineTo(w * 1.2, -h); g.lineTo(w * 1.2, 5); g.fill(); g.fillStyle = T.c; g.fillRect(-w, -12, 2 * w, 8);
  if (shadow > 0) { g.save(); g.translate(Math.sin(t * 9) * 4, 4); g.scale(shadow, shadow); g.globalAlpha = .82; g.fillStyle = '#4a1c3e'; g.beginPath(); g.moveTo(-44, 0); g.lineTo(-40, -44); [[-62, -66], [-36, -74], [-46, -106], [-18, -94], [-12, -128], [6, -97], [28, -120], [28, -86], [60, -92], [38, -60], [62, -48], [40, -36]].forEach((q) => g.lineTo(...q)); g.lineTo(46, 0); g.fill(); g.globalAlpha = 1; for (const s of [-1, 1]) ell(g, s * 15, -58, 8, 10, '#ffe38c'); g.restore(); }
  else if (face) { for (const a of [-.5, -.18, .16]) { g.strokeStyle = 'rgba(27,22,48,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * a, -h * .8); g.quadraticCurveTo(w * a - 8 + n(a * 9), -h * .5, w * a + 10, -h * .28); g.stroke(); } vents(g, -w * .2, -h * .55 + n(3) * .5, .8); } g.restore(); g.restore();
}
function ghost(g, c, t, { glow = 0, sy = 1 } = {}) {                  // Spiral running with the tent on: only the odd socks show
  g.save(); const x = keys(c.x, t), y = c.y ? keys(c.y, t) : 0; g.translate(0, y); g.scale(1, sy);
  if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, -130, 260, [[0, 'rgba(255,220,120,.55)'], [1, 'rgba(255,200,90,0)']]); g.fillRect(x - 260, -390, 520, 520); g.restore(); }
  const A = globalThis.AUDIT; globalThis.AUDIT = undefined; const f = actor(g, { ...c, y: undefined }, SPIRAL, t, { mood: 'panic' }); globalThis.AUDIT = A; const n = (k) => Math.sin(t * 15 + k * 1.9) * 7, d = f.dir, by = f.hip[1] + 82;
  g.translate(x, by); g.scale(d, 1); const p = new Path2D(`M-88 ${-52 + n(0)} Q-70 -120 ${-74 + n(1) * .5} ${-196 + n(1)} Q-66 -222 -44 -206 Q-30 -226 0 -246 Q32 -226 48 -206 Q70 -222 ${76 + n(2) * .5} ${-192 + n(2)} Q76 -120 88 ${-50 + n(3)} Q64 ${-62 + n(4)} 46 ${-46 + n(5)} Q24 ${-60 + n(6)} 0 ${-45 + n(7)} Q-24 ${-60 + n(8)} -46 ${-46 + n(9)} Q-66 ${-62 + n(10)} -88 ${-52 + n(0)} Z`);
  line(g, [[-8, -262], [8, -240]], I, 8); line(g, [[8, -262], [-8, -240]], I, 8); ink(g, p, glow ? mixc(T1.a, '#ffd977', .5) : T1.a); g.save(); g.clip(p); g.fillStyle = glow ? 'rgba(217,74,66,.4)' : T1.b; g.beginPath(); g.moveTo(-40, -40); g.quadraticCurveTo(-60, -130, -30, -230); g.lineTo(-100, -230); g.lineTo(-100, -40); g.fill(); g.strokeStyle = T1.c; g.lineWidth = 8; g.beginPath(); g.moveTo(-90, -68); g.quadraticCurveTo(0, -80, 90, -66); g.stroke(); g.restore();
  vents(g, 12, -168, 1.05, glow); const m = 1 + .12 * Math.sin(t * 22); ink(g, new Path2D(`M-16 -142 Q12 -150 40 -142 Q${42 * m} ${-100} 12 ${-94 - 6 * m} Q-20 -100 -16 -142 Z`), '#2b2048', 8); ink(g, new Path2D('M-16 -142 Q-2 -138 -4 -108 Q-18 -112 -16 -142 Z'), T1.c, 5); g.restore(); return f;
}
const mallow = (g, x, y, s = 1, burnt = .3) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = I; rr(g, -14, -12, 28, 24, 8); g.fill(); g.fillStyle = '#fff8ea'; rr(g, -10, -8, 20, 16, 5); g.fill(); g.fillStyle = `rgba(214,130,60,${burnt + .3})`; rr(g, -10, 1, 20, 7, 4); g.fill(); g.restore(); };
const stick = (on = 1, len = 92, up = -24) => (g) => { line(g, [[-14, 5], [len, up]], I, 9); line(g, [[-14, 5], [len, up]], '#b98250', 4.5); if (on) mallow(g, len, up); };
function squirrel(g, x, y, t, { dir = 1, hop = 0, hold = 0, shock = 0, s = 1 } = {}) {
  g.save(); g.translate(x, y - Math.abs(Math.sin(t * 11)) * 14 * hop); g.scale(dir * s, s); const B = '#d9783a'; const w = Math.sin(t * 5) * 4; ink(g, new Path2D(`M-12 -6 Q-52 -6 ${-48 + w} -52 Q${-44 + w} -84 ${-18 + w} -74 Q-34 -54 -22 -34 Q-16 -20 -8 -14 Z`), '#e8935a', 9); ell(g, 0, -22, 22, 25, I); ell(g, 0, -22, 17.5, 20.5, B); ell(g, 5, -19, 10, 14, '#ffe3bd'); for (const d of [-6, 12]) { ell(g, d, -1, 11, 6.5, I); ell(g, d, -1.5, 7, 3.2, B); }
  for (const d of [-9, 9]) ink(g, new Path2D(`M${d - 6 + 5} -62 L${d + 4} -84 L${d + 12} -62 Z`), B, 8); dot(g, 6, -54, 21, I); dot(g, 6, -54, 17, B); ell(g, 13, -47, 10, 7.5, '#ffe3bd'); dot(g, 19, -50, 3, I); if (shock) { dot(g, 9, -58, 7, '#fff'); dot(g, 10, -59, 3, I); } else dot(g, 10, -58, 3.4, I); if (hold) mallow(g, 20, -28, .95); for (const d of [0, 5]) { line(g, [[4, -28 + d], [17, -24 + d]], I, 10); line(g, [[4, -28 + d], [17, -24 + d]], B, 5); } g.restore();
}
function hedgehog(g, x, y, t, { dir = -1, walk = 0, shock = 0, hold = 0 } = {}) {
  g.save(); g.translate(x, y - Math.abs(Math.sin(t * 14)) * 4 * walk); g.scale(dir, 1); g.fillStyle = I; let p = 'M30 -4'; for (let k = 0; k <= 9; k++) { const a = -.25 - k * .3, r = k % 2 ? 37 : 48; p += ` L${(-4 + Math.cos(a) * r).toFixed(1)} ${(-12 + Math.sin(a) * r * .95).toFixed(1)}`; } ink(g, new Path2D(p + ' L-38 -2 Z'), '#6b4a5a', 8); ell(g, 25, -15, 21, 15, I); ell(g, 25, -15, 16.5, 10.5, '#ffd9b0'); dot(g, 43, -15, 5, I); if (shock) { dot(g, 25, -21, 6.5, '#fff'); dot(g, 26, -21, 2.8, I); } else dot(g, 27, -19, 3.2, I); for (const d of [-18, 12]) { ell(g, d + Math.sin(t * 14) * 4 * walk, 0, 9, 5.5, I); ell(g, d + Math.sin(t * 14) * 4 * walk, -.5, 5.5, 2.6, '#ffd9b0'); } if (hold) mallow(g, 50, -4, .8); g.restore();
}
function rabbit(g, x, y, t, { dir = -1, hop = 0, shock = 0, hold = 0 } = {}) {
  g.save(); g.translate(x, y - Math.abs(Math.sin(t * 9)) * 18 * hop); g.scale(dir, 1); const B = '#e9e4f5', e = shock ? 0 : Math.sin(t * 3) * .08; dot(g, -25, -14, 13, I); dot(g, -25, -14, 9, '#fff'); for (const r of [-.22 + e, .16 + e]) { g.save(); g.translate(5, -66); g.rotate(r); ell(g, 0, -25, 11.5, 30, I); ell(g, 0, -25, 7.5, 26, B); ell(g, 0, -23, 3.5, 18, '#ffb3c0'); g.restore(); } ell(g, 0, -23, 25, 26, I); ell(g, 0, -23, 20.5, 21.5, B); ell(g, 12, -2, 17, 8, I); ell(g, 12, -2.5, 13, 4.5, B); dot(g, 6, -56, 23, I); dot(g, 6, -56, 18.5, B); dot(g, 20, -52, 3.6, '#ff8fa0'); if (shock) { dot(g, 10, -60, 7, '#fff'); g.strokeStyle = I; g.lineWidth = 2.5; g.stroke(); dot(g, 11, -60, 3, I); } else dot(g, 11, -59, 3.6, I); if (hold) { mallow(g, 22, -30, .9); line(g, [[8, -32], [18, -27]], I, 10); line(g, [[8, -32], [18, -27]], B, 5); } g.restore();
}
function bear(g, x, y, t, { mood = 'calm', run = 0, arms = 0, turn = 0 } = {}) {
  const B = '#8a5638', D = '#6d4129', L = '#d9a878'; g.save(); g.translate(x, y - Math.abs(Math.sin(t * 11)) * 16 * run); g.rotate(run ? -.12 + Math.sin(t * 11) * .05 : Math.sin(t * 1.4) * .012); const limb = (p, c, w) => { line(g, p, I, w + 10); line(g, p, c, w); };
  for (const s of [-1, 1]) limb([[s * 40, -50], [s * 42 + Math.sin(t * 11 + s * 1.6) * 26 * run, -16]], D, 46);
  const A = (s) => { const u = arms, e = [s * lerp(104, 112, u), lerp(-120, -218, u)], h = [s * lerp(88, 104, u) + w_(t, run ? 4 : 1.2, 5), lerp(-70, -288, u)]; limb([[s * 66, -186], e, h], s > 0 ? B : D, 36); dot(g, ...h, 27, I); dot(g, ...h, 22, s > 0 ? B : D); for (const q of [-1, 0, 1]) dot(g, h[0] + q * 11, h[1] + (u > .5 ? -13 : 13), 5, L); };
  A(-1); ell(g, 0, -130, 93, 113, I); ell(g, 0, -130, 88, 108, B); ell(g, 2, -112, 58, 76, L); A(1);
  g.translate(0, -262); g.rotate(turn); for (const s of [-1, 1]) { dot(g, s * 45, -40, 25, I); dot(g, s * 45, -40, 20, B); dot(g, s * 45, -39, 11, L); } ell(g, 0, 0, 67, 60, I); ell(g, 0, 0, 62, 55, B);
  const eye = (w, p) => { for (const s of [-1, 1]) { dot(g, s * 25, -12, w + 3, I); dot(g, s * 25, -12, w, '#fff'); dot(g, s * 25 + 2, -11, p, I); } };
  if (mood === 'roar') { eye(10, 4); for (const s of [-1, 1]) line(g, [[s * 40, -34], [s * 12, -23]], I, 8); ell(g, 0, 25, 36, 30, I); ell(g, 0, 27, 30, 23, '#8e2038'); ell(g, 0, 39, 18, 10, '#ff7d8d'); for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(s * 20 - 6, 7); g.lineTo(s * 20 + 6, 7); g.lineTo(s * 20, 20); g.fill(); } ell(g, 0, 0, 15, 10, I); }
  else { ell(g, 0, 17, 33, 25, L); ell(g, 0, 5, 14, 9, I); if (mood === 'scared') { eye(16, 3.6); for (const s of [-1, 1]) line(g, [[s * 38, -38], [s * 16, -44]], I, 6); g.strokeStyle = I; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 7; k++) g[k ? 'lineTo' : 'moveTo'](-18 + k * 6, 28 + (k % 2 ? -4 : 4)); g.stroke(); } else { for (const s of [-1, 1]) dot(g, s * 25, -12, 6, I); for (const s of [-1, 1]) dot(g, s * 25 + 2, -14, 2, '#fff'); line(g, [[0, 14], [0, 24]], I, 4); line(g, [[-11, 27], [0, 24], [11, 27]], I, 4.5); } }
  g.restore();
}
const puff = (g, x, y, t) => { if (t < 0 || t > .8) return; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, q = t / .8, r = 60 + 130 * (1 - (1 - q) ** 2); g.globalAlpha = (1 - q) * .8; dot(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .34, 22 * (1 - q * .4), '#e8e2ff'); } g.globalAlpha = 1; };
const stars = (g, x, y, t) => { for (let k = 0; k < 5; k++) { const a = t * 5 + k * 1.257; g.save(); g.translate(x + Math.cos(a) * 58, y + Math.sin(a) * 15); g.rotate(a); const p = new Path2D('M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z'); ink(g, p, '#ffd84d', 6); g.restore(); } };
const at = (x, y) => ({ hip: [x, y], head: [0, 0], dir: 1 });
const rustle = (t) => Math.max(t < 1.3 ? .8 : 0, t > 1.7 && t < 2.9 ? 1.2 : 0);
const eyesK = (t, b) => clamp(t < 2.3 ? 1 : 1) * clamp((b - t) / .2);
// ---------- top panel: Spiral
const A = { x: [[0, SEAT], [2.6, SEAT], [3.6, SEAT + 12], [4.4, 128], [4.95, 112]], acts: [[0, 'toast'], [.5, 'freeze', { blend: .12 }], [2.55, 'headhold', { blend: .14 }], [3.6, 'run', { dir: -1, blend: .1 }], [4.35, 'dive', { dir: -1, blend: .15 }]] };
const G1 = { x: [[6.7, TX + 20], [7.1, TX + 20], [8.7, 520]], y: [[0, 24]], acts: [[0, 'ghostidle'], [7.1, 'ghost']] };
const G2 = { x: [[14.3, 470], [15.6, 140], [16.9, 470], [17.7, 280], [18.5, 280], [20.4, 700]], y: [[0, 24]], acts: [[0, 'ghost', { dir: -1 }], [15.6, 'ghost'], [16.9, 'ghost', { dir: -1 }], [17.7, 'ghostidle'], [18.5, 'ghost']] };
function top(g, t) {
  const cx = keys([[0, 225], [6.8, 225], [8.3, 400], [14.2, 400], [15.5, 260], [16.9, 360], [18.4, 300], [20, 420]], t, ease), z = t > 11.2 && t < 14.2 ? lerp(1.46, 1.75, ease((t - 11.2) / .4)) : 1.46, hit = (a) => t > a && t < a + .5 ? 16 * (a + .5 - t) : 0;
  view(g, { x: cx, y: z > 1.5 ? lerp(-140, -124, (z - 1.46) / .29) : -140, z, sh: hit(5) + hit(8.7) }, t, () => {
    forest(g, t, 'cool', 230); bush(g, t, PAL.cool, { shake: rustle(t), eyes: eyesK(t, 6.2), wide: t > 2.3 ? 1 : 0 }); fire(g, t);
    if (t < 4.35) tent(g, TX, T1); log(g, SEAT);
    if (t < 5) { const f = actor(g, A, SPIRAL, t, { mood: t < .5 ? 'calm' : t < 2.5 ? 'shock' : 'panic', look: t < 3.6 ? .8 : .3, ground: 3, near: t < 2.55 ? stick() : null }); if (t >= 2.55 && t < 3.3) { const q = t - 2.55; g.save(); g.translate(250 + 60 * q, -90 - 130 * q + 420 * q * q); g.rotate(q * 8); stick()(g); g.restore(); }
      if (t >= 4.35) tent(g, TX, T1, 0); bubble(g, f, 'BEAR!!', t, 2.65, 4.3, { s: 42, dx: 24, dy: -106, loud: true }); }
    else if (t < 6.7) { const k = ease((t - 5) / .16); if (t < 5.16) tent(g, TX, T1, k); else lump(g, TX + 20, 8, t, T1, { legs: [[84, -18, .12 + Math.sin(t * 22) * .22, SPIRAL, 0, 60, 1], [66, -30, -.16 + Math.sin(t * 22 + 2) * .22, SPIRAL, 1, 64, 1]] }); }
    else if (t < 8.72) ghost(g, G1, t, { sy: lerp(.45, 1, outBack((t - 6.7) / .25)) });
    else if (t < 14.25) { const s = t > 11.4, w = t > 12 ? .8 : .25; lump(g, 462, 24, t, T1, { w: 112, h: lerp(120, 178, s ? outBack((t - 11.4) / .3) : 0), wr: w, glow: s ? 1 : 0, shadow: s ? .75 + .62 * ease((t - 11.6) / .6) : 0, legs: [[-70, -14, Math.PI - .1, SPIRAL, 0, 66, -1], [-58, -28, Math.PI + .22, SPIRAL, 1, 62, -1]] }); if (t < 10.6) stars(g, 462, -130, t); for (const [a, x, d] of [[9.1, 420, -30], [9.3, 470, 12], [9.55, 505, 34]]) { const q = t - a, y = q < .2 ? lerp(-330, -112, (q / .2) ** 2) : Math.min(20, -112 - 260 * (q - .2) + 900 * (q - .2) ** 2); if (q > 0) { g.save(); g.translate(x + d * Math.max(0, q - .2) * 2.2 * (y >= 20 ? 0 : 1) + (y >= 20 ? d * 1.6 : 0), y); g.rotate(d * .03 * Math.min(q, .9) * 4); ell(g, 0, 0, 12, 17, I); ell(g, 0, 0, 8, 13, '#a96a3f'); line(g, [[-6, -4], [6, 0]], I, 2.5); line(g, [[-6, 4], [6, 8]], I, 2.5); g.restore(); } } }
    else { const f = ghost(g, G2, t, { glow: 1, sy: t < 14.6 ? lerp(.6, 1, outBack((t - 14.25) / .25)) : 1 }); if (t > 17.6) squirrel(g, keys(G2.x, t) + 4, 24 + (f.hip[1] + 82) - 246 - (t < 18 ? 220 * (1 - ease((t - 17.6) / .4)) : 0), t, { s: .85, shock: t > 18.5 }); }
    puff(g, TX, 8, t - 5); puff(g, 500, 24, t - 8.72);
    bubble(g, at(90, -70), 'IT GOT ME!', t, 5.35, 6.75, { s: 32, dx: 10, dy: -62, loud: true }); bubble(g, at(440, -100), "THERE'S|TWO!", t, 9.5, 11.2, { s: 32, dx: -50, dy: -96, loud: true }); bubble(g, at(400, -60), 'IT HAS|SPIKES!', t, 12.2, 14.1, { s: 30, dx: -120, dy: -110, tail: -1, loud: true });
  });
}
// ---------- bottom panel: Shrug
const B = { x: [[0, SEAT]], acts: [[0, 'toast'], [.5, 'freeze', { blend: .2 }], [1.5, 'toast', { blend: .3 }], [5.2, 'reach', { blend: .4 }], [7.4, 'toast', { blend: .3 }], [9.4, 'reach', { blend: .3 }], [10.4, 'toast', { blend: .3 }], [12.2, 'reach', { blend: .3 }], [13.2, 'toast', { blend: .3 }], [19.1, 'toast', { dir: -1, blend: .12 }]] };
const hopIn = (t, a, b, x0, x1, out) => t < out ? keys([[a, x0], [b, x1]], t) : keys([[out, x1], [out + .4, x0]], t);
function bottom(g, t) {
  const k = ease((t - 14.4) / 1), z = lerp(1.46, 1.2, k), up = ease((t - 14.8) / 1.6);
  view(g, { x: lerp(225, 210, k), y: lerp(-140, -165, k), z, sh: t > 16 ? 1.5 : 0 }, t, () => {
    const C = PAL.warm; forest(g, t, 'warm', 230);
    if (t > 14.6) { g.save(); g.beginPath(); g.rect(-400, -700, 1200, 696); g.clip(); bear(g, TX, lerp(170, 0, up), t, { turn: t > 17 ? .18 : 0 }); g.restore(); }
    tent(g, TX, T2); const S = hopIn(t, 6, 6.6, BX - 10, 404, 16.4), Rb = hopIn(t, 9.5, 10.2, BX + 10, 488, 16.6), He = hopIn(t, 11.2, 12.6, BX - 20, 382, 16.8), sh = t > 15.9;
    if (t > 6 && t < 6.3) squirrel(g, S, 4, t, { dir: -1, hop: 1 }); if (t > 9.5 && t < 9.8) rabbit(g, Rb, 4, t, { hop: 1 });
    bush(g, t, C, { shake: Math.max(rustle(t), t > 5.7 && t < 6.2 ? .6 : 0, t > 9.2 && t < 9.7 ? .6 : 0, t > 16.6 && t < 17.3 ? 1 : 0), eyes: eyesK(t, 6), wide: t > 2.3 ? 1 : 0 });
    fire(g, t); log(g, SEAT); const on = !((t > 6.9 && t < 8) || (t > 10 && t < 10.9) || (t > 12.8 && t < 13.6));
    const mood = t < .5 ? 'calm' : t < 1.4 ? 'shock' : t < 6.4 ? 'calm' : t < 16.9 ? 'happy' : t < 19.1 ? 'flat' : t < 19.5 ? 'flat' : 'shock', reach = (t > 5.2 && t < 7.4) || (t > 9.4 && t < 10.4) || (t > 12.2 && t < 13.2), f = actor(g, B, SHRUG, t, { mood, look: t > 19.1 ? .5 : .5, near: t < 19.1 ? stick(on, reach ? 130 : 92, reach ? -8 : -24) : null });
    if (t >= 6.3 && t < 16.75) squirrel(g, S, 24, t, { dir: t > 16.4 ? 1 : -1, hop: t < 6.6 || t > 16.4 ? 1 : 0, hold: t > 6.9 && t < 16.2, shock: sh }); if (t >= 9.8 && t < 16.95) rabbit(g, Rb, 24, t, { dir: t > 16.6 ? 1 : -1, hop: t < 10.2 || t > 16.6 ? 1 : 0, hold: t > 10.3 && t < 16.2, shock: sh }); if (t > 11.2 && t < 17.15) hedgehog(g, He, 60, t, { dir: t > 16.8 ? 1 : -1, walk: t < 12.6 || t > 16.8 ? 1 : 0, shock: sh, hold: t > 12.9 && t < 16.2 });
    if (t > 18) { const q = (t * 1.2) % 1; g.globalAlpha = .5 * (1 - q); for (const d of [0, 1, 2]) dot(g, TX + 46 + q * 60, -232 + d * 10 + q * 40, 8 + q * 12, '#fff'); g.globalAlpha = 1; }
    bubble(g, f, 'Or a squirrel.', t, 3.2, 5, { s: 30, dx: 40, dy: -88 }); bubble(g, f, 'Hey, buddy.', t, 6.9, 8.7, { s: 30, dx: 30, dy: -88 }); bubble(g, f, 'Was it something|I said?', t, 17.2, 18.9, { s: 30, dx: 110, dy: -104 }); bubble(g, f, '...big squirrel.', t, 19.15, 19.95, { s: 32, dx: 110, dy: -92 });
  });
}
// ---------- one picture
const C2 = { x: [[0, SEAT], [25.8, SEAT], [26.1, 200]], acts: [[0, 'freeze', { dir: -1 }], [24.4, 'toast', { dir: -1, blend: .3 }], [31.2, 'give', { dir: -1, blend: .3 }], [32.5, 'toast', { dir: -1 }], [33.3, 'freeze', { dir: -1, blend: .12 }]] };
const G3 = { x: [[23, 470], [24.1, 290], [25.3, 62]], y: [[23, -60], [23.18, -90], [23.42, 34]], acts: [[0, 'ghost', { dir: -1 }]] };
const S3 = { x: [[0, 12]], y: [[0, 30]], acts: [[0, 'ground'], [31.5, 'take', { blend: .3 }], [32.5, 'ground']] };
function merged(g, t) {
  const cam = { x: keys([[20, 190], [22.4, 205], [23.2, 225], [25, 190], [26.4, 125], [32.9, 135], [33.6, 215]], t, ease), y: -150, z: keys([[20, 1.5], [20.25, 1.62], [22, 1.5], [26, 1.5], [27, 1.75], [32.8, 1.75], [33.6, 1.45]], t, ease), sh: t < 21.6 ? 13 * clamp((21.6 - t) / 1.2) : t > 25.35 && t < 25.7 ? 10 : 0 };
  view(g, cam, t, () => {
    const C = PAL.night; forest(g, t, 'night', 190); if (t < 27) bear(g, keys([[24.5, TX], [26.3, -560]], t, (k) => k * k), 0, t, { mood: t < 21.7 ? 'roar' : t < 23.35 ? 'calm' : 'scared', arms: t < 21.7 ? 1 : t < 23.35 ? 1 - ease((t - 21.7) / .3) : t < 24.5 ? .85 * ease((t - 23.35) / .2) : 1, run: t > 24.5 ? 1 : 0, turn: t > 21.9 && t < 23.2 ? .2 : 0 });
    tent(g, TX - 10, T2); const gh = t > 23 && t < 25.36; if (gh && t < 23.2) ghost(g, G3, t, { glow: 1 });
    bush(g, t, C, { shake: t > 22.4 && t < 23.4 ? 1 : t > 33.1 && t < 35.2 ? 1 : 0, eyes: t > 33.1 ? clamp((t - 33.1) / .15) * clamp((35.2 - t) / .1) : 0, wide: 1 }); fire(g, t, t < 21.6 ? 1.25 : 1); log(g, t > 26 ? 200 : t > 25.8 ? lerp(SEAT, 200, (t - 25.8) / .2) : SEAT);
    const hid = t > 34.8;
    if (!hid) { const f = actor(g, C2, SHRUG, t, { mood: t < 23.3 ? 'shock' : t < 25 ? 'shock' : t < 33.2 ? (t > 29.6 && t < 31.2 ? 'calm' : 'happy') : 'shock', look: .5, near: t > 31.2 && t < 32 ? (q) => mallow(q, 12, -4, 1.1) : null });
      if (t > 25.36 && t < 26.1) lump(g, 52, 30, t, T1, { legs: [[86, -18, .1 + Math.sin(t * 20) * .2, SPIRAL, 0, 60, 1], [70, -30, -.16 + Math.sin(t * 20 + 2) * .2, SPIRAL, 1, 60, 1]] });
      if (t >= 26.1) { lump(g, -8, 26, t, T1, { w: 92, h: 70, wr: 0, face: 0 }); const s = actor(g, S3, SPIRAL, t, { ground: 33, mood: t < 27.9 ? 'panic' : t < 29.5 ? 'flat' : t < 31.4 ? 'shock' : t < 33.2 ? 'happy' : 'shock', look: .6, near: t >= 32 ? (q) => mallow(q, 8, -4, 1.1) : null }); const p = new Path2D('M-66 34 Q-78 -32 -36 -62 Q-16 -74 4 -62 Q-18 -30 -10 34 Z'); g.save(); g.translate(8, 0); ink(g, p, T1.a); line(g, [[-64, 22], [-12, 24]], T1.c, 7); g.restore();
        bubble(g, s, 'Is it gone?', t, 26.3, 27.8, { s: 30, dx: 40, dy: -114 }); bubble(g, s, '...it WAS|a bear?!', t, 29.6, 31.2, { s: 32, dx: 40, dy: -122, loud: true }); }
      bubble(g, f, '...okay. Bear.', t, 21.9, 23.1, { s: 32, dx: 90, dy: -90 }); bubble(g, f, 'You scared|a BEAR.', t, 27.9, 29.5, { s: 32, dx: -30, dy: -104 }); bubble(g, f, 'You were right.', t, 31.3, 33, { s: 32, dx: -50, dy: -92 }); }
    if (gh && t >= 23.2) ghost(g, G3, t, { glow: 1 }); if (t > 23.3 && t < 24.9) bubble(g, at(keys(G3.x, t), -190), 'AAAAAAH!', t, 23.38, 24.9, { s: 38, dx: t < 23.6 ? -24 : 0, dy: -96, loud: true }); bubble(g, at(TX, -300), 'eep.', t, 23.55, 24.55, { s: 34, dx: 0, dy: -70 });
    if (t > 34.6) { const K = outBack((t - 34.62) / .25); lump(g, 112, 38 , t, T1, { w: 150, h: Math.max(10, 112 * K), wr: .55, legs: [[-70, -8, Math.PI / 2 - 1.9 + 1.5, SPIRAL, 0, 44, 1], [-30, -4, 1.25, SPIRAL, 1, 40, 1], [36, -4, 1.25, SHRUG, 0, 40, 1], [84, -8, 1.1, SHRUG, 1, 40, 1]].map((l) => [l[0], l[1], 1.2, l[3], l[4], 46, 1]) }); }
    if (t > 35.1) squirrel(g, keys([[35.1, BX - 20], [35.7, 345]], t), 46, t, { dir: -1, hop: t < 35.7 ? 1 : 0, hold: 1 }); puff(g, 52, 34, t - 25.36); puff(g, 112, 38, t - 34.7);
  }, 540, 1080);
  if (t < 21.7) { pop(g, 'ROAAAR!', t, BR + .02, 21.65, { y: 400, s: 170, col: '#ffc22e', font: 'Bowl', ink: I, rot: -.05 + Math.sin(t * 40) * .012 }); }
}
const panel = (g, y, h, P, fn, t) => { g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); if (globalThis.AUDIT) AUDIT.clip = t < BR ? [0, y, W, h] : null; g.translate(0, y + h * .5 - 960 + 14); fn(g, t); g.restore(); if (globalThis.AUDIT) AUDIT.clip = null; g.font = '38px Bowl'; g.textBaseline = 'middle'; g.textAlign = 'left'; const w = g.measureText(P.name).width + 44; g.fillStyle = I; rr(g, 130, y + 16, w, 58, 14); g.fill(); g.fillStyle = P.chip; g.fillText(P.name, 152, y + 47); };
export function draw(g, t) {
  g.fillStyle = I; g.fillRect(0, 0, W, H); const m = ease((t - BR) / .5), Y = 296, HH = 642;
  if (t < BR + .5) { panel(g, Y - 400 * m, HH, SPIRAL, top, t); panel(g, Y + HH + 12 + 900 * m, HH, SHRUG, bottom, t); }
  if (t >= BR) { g.save(); g.beginPath(); g.rect(0, 1072 * (1 - m), W, 1920 * m); g.clip(); merged(g, t); g.restore(); }
  if (t < BR + .5) { g.fillStyle = I; g.fillRect(0, 0, W, 292 * (1 - m)); g.save(); g.globalAlpha = 1 - m; g.font = '74px Bowl'; g.textBaseline = 'middle'; const a = 'SAME CAMP.', b = ' SAME NOISE.', s = Math.min(1, 772 / g.measureText(a + b).width); g.translate(540, 252); g.scale(s, s); const wa = g.measureText(a).width, wb = g.measureText(b).width; g.textAlign = 'left'; g.fillStyle = '#fff6e5'; g.fillText(a, -(wa + wb) / 2, 0); g.fillStyle = '#ffc22e'; g.fillText(b, -(wa + wb) / 2 + wa, 0); g.restore(); }
  if (t > 36) { fade(g, .82 * ease((t - 36) / .4), '20,16,44'); for (const [x, y, s, col, a] of [['CALM MAKES', 520, 112, '#fff6e5', 36.15], ['FRIENDS.', 670, 150, '#ffb03c', 36.5], ['WORRY', 900, 150, '#8f9cff', 37.3], ['SAVES THEM.', 1060, 118, '#fff6e5', 37.65]]) pop(g, x, t, a, 99, { y, s, col, font: 'Bowl', ink: I }); if (t > 38.6) { g.globalAlpha = clamp((t - 38.6) / .2); g.font = '800 60px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8e2ff'; g.fillText('Who would you take camping?', 540, 1280); g.globalAlpha = 1; subscribe(g, t, 39, 1410); } }
}
