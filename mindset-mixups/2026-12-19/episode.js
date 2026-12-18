// MindsetMixups #3: The Lift. A double-decker lift stops between floors: Spiral in the top car, Shrug in the one below. The split screen IS the floor between them.
import { ACT, figureAt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { view, pop, fade } from '../src/film.js';
import { W, H, subscribe, lin, rad, mixc } from '../src/util.js';
import { actor, bubble, SPIRAL, SHRUG } from '../src/toon.js';
import { cell } from '../src/street.js';
const BK = 14.4, SP = 15, GO = 20.9, DG = 23.2, OP = 23.45, EC = 29.85;       // floor breaks, splat, lift moves, ding, doors, end card
export const FORMAT = 'split', MOVES = [], DUR = 36.4, SONG = { file: 'sonf', drop: 15, songDrop: 29.85 };   // song hits at 0, 15.0 and 29.85
export const SIGNS = ['NO', 'JUMPING', '3', '3½', '4', '5', '6', 'SPIRAL', 'F3', 'F4', 'F5', 'F6'];
export const SHOTS = [['stop', 0, 'the lift jolts and stops between floors'], ['settle', 2.9, 'I live here now / a box goes down, a balloon goes up'], ['buttons', 5.4, 'every button'], ['alone', 8.5, 'no messages on his birthday'], ['cake', 11.2, 'the cake below says SPIRAL'], ['jump', 12.6, 'no jumping'], ['splat', SP, 'through the floor, into his own cake'], ['was', 18, 'my cake? it was.'], ['up', GO, 'it moves again'], ['doors', OP, 'surprise'], ['line', EC, 'lesson + question']];
export const CUES = [{ t: .02, type: 'boom' }, { t: .1, type: 'record', gain: .7 }, { t: 1.5, type: 'pop' }, { t: 2.9, type: 'pop' }, { t: 3.85, type: 'thud', gain: .5 }, ...[5.5, 5.75, 6, 6.2, 6.4, 6.6, 6.8, 7, 7.2, 7.4].map((t) => ({ t, type: 'click' })), { t: 7.6, type: 'crack', gain: .5 }, { t: 8.05, type: 'ding', gain: .4 },
  ...[5.9, 6.5, 7.1, 7.7].map((t) => ({ t, type: 'slide', dur: .35, gain: .8 })), { t: 8.8, type: 'pop' }, { t: 10.9, type: 'click' }, { t: 11.05, type: 'click' }, { t: 11.5, type: 'ding', gain: .7 }, { t: 11.7, type: 'pop' }, { t: 12.95, type: 'pop' }, { t: 13.1, type: 'thud' }, { t: 13.1, type: 'crack', gain: .6 }, { t: 13.75, type: 'thud' }, { t: 13.75, type: 'crack', gain: .8 }, { t: BK, type: 'crack', gain: 1.2 }, { t: 14.7, type: 'fall', dur: .3 },
  { t: SP, type: 'boom' }, { t: SP, type: 'splash' }, { t: 16.5, type: 'pop' }, { t: 18.1, type: 'pop' }, { t: 19.4, type: 'pop' }, { t: 20.15, type: 'whoosh', gain: .6 }, { t: 20.42, type: 'pop' }, { t: GO, type: 'thud' }, { t: GO, type: 'rumble', dur: 2.5 }, { t: DG, type: 'ding', gain: 1.4 }, { t: OP, type: 'slide', dur: .6 }, { t: 24, type: 'boom', gain: .6 }, { t: 24, type: 'pop' }, { t: 24.1, type: 'laugh' }, { t: 26, type: 'pop' }, { t: 27.6, type: 'pop' }, { t: 28.1, type: 'laugh' }, { t: EC, type: 'boom', gain: .7 }, { t: 31.1, type: 'boom', gain: .8 }];

// ---------- poses ----------
const osc = (t, f, a) => Math.sin(t * f * 6.283) * a, P = (lean, th, kn, sh, el, o) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o }), seat = { anchor: 'seat' };
Object.assign(ACT, {
  floor: (tl, d, t) => P(-20, [100, 93], [20, 10], [-34, -28], [-12, -6], { nod: 14 + osc(t, .6, 4), ...seat }),
  party: (tl, d, t) => P(-2, [9, -9], [4, 4], [106 + osc(t, 2, 8), -106 - osc(t, 2, 8)], [32, -32], { nod: osc(t, 1.4, 5) }),
  wobble: (tl, d, t) => { const k = Math.max(.12, 1 - tl / 1.5); return P(osc(t, 1.7, 24 * k), [14, -16], [10, 8], [95 + osc(t, 3, 40 * k), -80 + osc(t, 2.6, 40 * k)], [20, -20], { nod: osc(t, 2.3, 12 * k) }); },
  boxwob: (tl, d, t) => { const k = Math.max(0, 1 - tl / 1.5); return P(-5 + osc(t, 1.7, 16 * k), [12, -12], [8, 6], [60 + osc(t, 2.1, 22 * k), 54 + osc(t, 2.1, 22 * k)], [42, 46], { nod: 4 }); },
  mash: (tl, d, t) => { const q = osc(t, 2.4, 1); return P(14, [20, -18], [14, 8], [72 + 18 * q, 72 - 18 * q], [30 + 26 * q, 30 - 26 * q], { nod: -8 + osc(t, 4.8, 5) }); },
  sulk: (tl, d, t) => P(12, [9, -9], [4, 4], [48, 4], [100, 8], { nod: 20 + osc(t, .5, 2) }),
  crouch: () => P(32, [66, 44], [92, 78], [-42, -30], [10, 10], { nod: -16 }),
  air: () => P(-4, [30, -16], [44, 40], [164, 150], [8, 12], { nod: -10 }),
  blow: (tl, d, t) => P(-12, [100, 93], [20, 10], [44, -28], [112, -6], { nod: 4 + osc(t, 1.65, 6), ...seat }),
  call: (tl, d, t) => P(-14, [100, 93], [20, 10], [34, -30], [134, -6], { nod: 8 + osc(t, .7, 4), ...seat }),
  reach: () => P(14, [100, 93], [20, 10], [74, -20], [4, 6], { nod: 4, ...seat }),
  gaze: (tl, d, t) => P(-18, [100, 93], [20, 10], [-34, -28], [-12, -6], { nod: -22 + osc(t, 1, 2), ...seat }),
  splat: (tl, d, t) => P(-10, [100, 93], [20, 10], [62, -58], [8, -10], { nod: osc(t, .8, 2), ...seat }),
  point: (tl, d, t) => P(-4, [100, 93], [20, 10], [60, -30], [112, -8], { nod: 6 + osc(t, .8, 3), ...seat }),
  hooray: (tl, d, t) => P(-8, [100, 93], [20, 10], [106 + osc(t, 2, 10), -106 - osc(t, 2, 10)], [32, -32], { nod: -8, ...seat }),
  offerhat: () => P(16, [100, 93], [20, 10], [112, -24], [8, -6], { nod: -6, ...seat }),
});

// ---------- the set: a brick shaft with a double-decker lift ----------
const I = '#1b1630', RW = 230, CH = 320, PIT = 654 / 1.65, HX = 72, HW = 50, DH = 228, DW = 128;
const bx = (g, x, y, w, h, r, c, o = 4) => { g.fillStyle = I; rr(g, x - o, y - o, w + 2 * o, h + 2 * o, r + o * .7); g.fill(); g.fillStyle = c; rr(g, x, y, w, h, r); g.fill(); };
const ln = (g, pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const txt = (g, s, x, y, f, c) => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const rise = (t) => t < .35 ? (t - .35) * 420 : t < GO ? 7 * Math.sin(t * 34) * Math.exp(-(t - .35) * 5) * (t < 2 ? 1 : 0) : 560 * ease((t - GO) / (DG - GO));
const floorNo = (t) => t < .35 ? '3' : t < 21.5 ? '3½' : t < 22.2 ? '4' : t < DG - .25 ? '5' : '6';
const hit = (t) => [[0, 13], [13.1, 7], [13.75, 9], [BK, 12], [SP, 16], [GO, 7], [DG, 4]].reduce((s, [a, k]) => t >= a && t < a + .5 ? s + k * (1 - (t - a) / .5) : s, 0);
const flick = (t) => t < 1.2 ? (hash(Math.floor(t * 14)) > .55 ? .55 : .08) * Math.min(.75, 1.2 - t) : t > GO && t < GO + .3 ? .3 : 0;
function shaft(g, t) {
  g.fillStyle = '#2b2547'; g.fillRect(-420, -1200, 840, 1900); const o = rise(t);
  for (let r = -60; r < 34; r++) { const w = Math.floor((r * 22 - o) / 22), y = r * 22 + (((o % 22) + 22) % 22); for (let k = -7; k < 8; k++) { const id = (r - Math.floor(o / 22)); const x = k * 62 + (id & 1 ? 31 : 0); g.fillStyle = hash(id * 13 + k) > .72 ? '#3d3560' : '#352e56'; rr(g, x, y, 58, 18, 3); g.fill(); } }
  for (const s of [-1, 1]) { g.fillStyle = I; g.fillRect(s * 262 - 9, -1200, 18, 1900); g.fillStyle = '#6a6392'; g.fillRect(s * 262 - 5, -1200, 10, 1900); for (let k = -6; k < 5; k++) { const y = k * 190 + (((o % 190) + 190) % 190); bx(g, s * 262 - 12, y, 24, 13, 3, '#8d86b8', 3); } }
}
function car(g, t, C, { hole = 0, crack = 0, hatch = 0, open = 0, lit = 0, gone = false, sign = false, party = null }) {
  // body
  bx(g, -RW - 12, -CH - 18, 2 * RW + 24, CH + 36, 12, C.rim, 5); g.fillStyle = lin(g, 0, -CH, 0, 0, [[0, C.hi], [1, C.lo]]); g.fillRect(-RW, -CH, 2 * RW, CH);
  g.fillStyle = C.line; for (let x = -RW + 46; x < RW; x += 46) g.fillRect(x, -CH, 2.5, CH); g.fillStyle = C.dado; g.fillRect(-RW, -74, 2 * RW, 74); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-RW, -74, 2 * RW, 3);
  // ceiling lights + hatch
  bx(g, -100, -CH, 110, 11, 4, '#fffbe2', 3); g.fillStyle = rad(g, -45, -CH + 6, 250, [[0, 'rgba(255,250,214,.5)'], [1, 'rgba(255,250,214,0)']]); g.fillRect(-RW, -CH, 2 * RW, CH);
  if (!hatch) bx(g, HX - HW, -CH - 1, 2 * HW, 10, 2, C.rim, 3); else { g.fillStyle = '#14102a'; g.beginPath(); g.moveTo(HX - HW, -CH - 19); [[-HW - 5, -CH + 3], [-HW + 14, -CH - 2], [-HW + 20, -CH + 7], [HW - 22, -CH + 5], [HW - 12, -CH - 3], [HW + 4, -CH + 6], [HW, -CH - 19]].forEach(([a, b]) => g.lineTo(HX + a, b)); g.fill(); }
  // indicator
  bx(g, -42, -CH + 34, 84, 42, 8, '#221b3c'); txt(g, floorNo(t), t > 21.5 && t < DG - .25 ? -10 : 0, -CH + 57, '29px Bowl', t > .35 && t < GO ? (t % .8 < .5 ? '#ff6a57' : '#8d3340') : '#ffcf4a'); if (t > 21.5 && t < DG - .25) { g.fillStyle = '#ffcf4a'; const a = -CH + 55 - (t * 22) % 8; g.beginPath(); g.moveTo(25, a - 9); g.lineTo(34, a + 5); g.lineTo(16, a + 5); g.fill(); }
  // doorway
  bx(g, -DW - 8, -DH - 8, 2 * DW + 16, DH + 8, 5, C.rim, 4); g.save(); g.beginPath(); g.rect(-DW, -DH, 2 * DW, DH); g.clip(); if (open > 0 && party) party(g); else { g.fillStyle = '#1a1530'; g.fillRect(-DW, -DH, 2 * DW, DH); }
  for (const s of [-1, 1]) { const q = s * DW * open; g.save(); g.translate(q, 0); const x = s < 0 ? -DW : 0; g.fillStyle = lin(g, x, 0, x + DW, 0, [[0, C.doorA], [.5, C.doorB], [1, C.doorA]]); g.fillRect(x, -DH, DW, DH); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 22, -DH, 8, DH); g.fillRect(x + 36, -DH, 3, DH); g.fillStyle = I; g.fillRect(s < 0 ? -3 : 0, -DH, 3, DH); g.restore(); } g.restore();
  // rail, buttons, sign
  for (const [a, b] of [[-RW + 6, -DW - 18], [DW + 18, RW - 6]]) { ln(g, [[a, -84], [b, -84]], I, 13); ln(g, [[a, -84], [b, -84]], '#e9ecff', 6); }
  bx(g, 152, -206, 62, 106, 8, '#dfe3f6'); for (let k = 0; k < 8; k++) { const x = 169 + (k % 2) * 28, y = -190 + (k >> 1) * 25, on = k < lit; if (gone && k === 5) { dot(g, x, y, 9.5, I); ln(g, [[x, y], [x + 3, y + 10 + Math.sin(t * 9) * 2]], '#ff5a4f', 2.5); continue; } dot(g, x, y, 10, I); dot(g, x, y, 7.2, on ? (Math.floor(t * 6 + k) % 3 ? '#ffd23e' : '#ff8a3c') : '#fff'); }
  if (sign) { bx(g, -225, -220, 76, 76, 6, '#fff6e5'); g.fillStyle = '#e0304a'; g.fillRect(-225, -220, 76, 12); txt(g, 'NO', -187, -192, '24px Bowl', '#e0304a'); txt(g, 'JUMPING', -187, -164, '800 20px BC', I); }
  else { bx(g, -214, -216, 64, 76, 4, '#fff6e5'); g.fillStyle = '#7fc7e8'; g.fillRect(-209, -211, 54, 66); g.fillStyle = '#6fb36b'; g.beginPath(); g.moveTo(-209, -145); g.lineTo(-192, -182); g.lineTo(-178, -160); g.lineTo(-168, -175); g.lineTo(-155, -145); g.fill(); dot(g, -168, -197, 7, '#ffd75a'); }
  // floor
  g.fillStyle = C.floor; g.fillRect(-RW, -5, 2 * RW, 14); g.fillStyle = I; g.fillRect(-RW, -7, 2 * RW, 3);
  if (crack && !hole) { for (let k = 0; k < crack * 4; k++) { const a = (hash(k + 3) - .5) * 2; ln(g, [[HX + a * 10, -5], [HX + a * 26, 2], [HX + a * 22, 8], [HX + a * 48, 16]], I, 3.5); } }
  if (hole) { g.fillStyle = '#14102a'; g.beginPath(); [[-HW, -9], [-HW + 8, 2], [-HW - 3, 8], [-HW + 4, 22], [HW - 5, 22], [HW + 4, 9], [HW - 8, 1], [HW, -9]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](HX + a, b)); g.fill(); }
}
const COOL = { rim: '#5d69a8', hi: '#b9c6f5', lo: '#7f8ed2', line: 'rgba(40,40,100,.16)', dado: '#6674bd', doorA: '#98a4d8', doorB: '#c6cff2', floor: '#4b549e' }, WARM = { rim: '#a9683a', hi: '#ffe0a8', lo: '#eeb070', line: 'rgba(120,60,20,.16)', dado: '#c97f48', doorA: '#d7b48c', doorB: '#f5dfbd', floor: '#8f4f35' };
const dark = (g, t) => { const k = flick(t); if (k > 0) { g.fillStyle = `rgba(16,10,44,${k})`; g.fillRect(-RW, -CH, 2 * RW, CH + 8); } };

// ---------- props ----------
function cake(g, x, y = -5) {
  g.save(); g.translate(x, y); bx(g, -56, -8, 112, 8, 4, '#fff', 3.5); bx(g, -46, -54, 92, 46, 9, '#f58fb0'); g.fillStyle = '#fff8ee'; g.beginPath(); g.moveTo(-46, -54); g.lineTo(46, -54); g.lineTo(46, -38); for (let k = 0; k < 6; k++) g.quadraticCurveTo(46 - k * 15.4 - 7.7, k % 2 ? -32 : -25, 46 - (k + 1) * 15.4, -39); g.fill();
  txt(g, 'SPIRAL', 0, -20, '17px Bowl', '#fff'); for (const d of [-26, 0, 26]) candle(g, d, -55); g.restore();
}
const candle = (g, x, y, t = 0) => { bx(g, x - 3, y - 18, 6, 18, 2, '#63c9e8', 2.5); g.fillStyle = '#ff9a2e'; g.beginPath(); g.ellipse(x, y - 26, 4.5, 8 + Math.sin(t * 17) * 1.2, 0, 0, 7); g.fill(); g.fillStyle = '#ffe98a'; g.beginPath(); g.ellipse(x, y - 24, 2.2, 4, 0, 0, 7); g.fill(); };
function carton(g, x, y, rot = 0, lid = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); if (lid < 1) { const a = 1 - lid; g.save(); g.globalAlpha *= clamp(a * 3); g.translate(0, -lid * 70); bx(g, -50, -78, 100, 76, 5, '#fff6e5'); g.fillStyle = '#ff6b7d'; g.fillRect(-8, -78, 16, 76); g.fillRect(-50, -48, 100, 12); for (const s of [-1, 1]) { g.fillStyle = I; g.beginPath(); g.ellipse(s * 13, -88, 15, 9, s * .4, 0, 7); g.fill(); g.fillStyle = '#ff6b7d'; g.beginPath(); g.ellipse(s * 13, -88, 10.5, 5.5, s * .4, 0, 7); g.fill(); } g.restore(); } g.restore();
}
const balloon = (g, x, y, r, c, str = 0, t = 0) => { if (str) ln(g, [[x, y + r], [x + Math.sin(t * 2) * 4, y + r + str * .5], [x - Math.sin(t * 2) * 4, y + r + str]], I, 2); g.fillStyle = I; g.beginPath(); g.ellipse(x, y, r * .9 + 4, r + 4, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * .9, r, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - r * .35, y - r * .4, r * .16, r * .27, .5, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.lineTo(x - 5, y + r + 7); g.lineTo(x + 5, y + r + 7); g.fill(); };
const onHead = (g, f, fn) => { const a = f.ha * Math.PI / 180; g.save(); g.translate(f.hip[0] + f.dir * (f.neck[0] + Math.sin(a) * 30), f.hip[1] + f.neck[1] - Math.cos(a) * 30); g.scale(f.dir, 1); g.rotate(a); fn(); g.restore(); };
const hat = (g, c = '#16b8a6', d = '#ffe27a', x = 0, y = -40) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-20, 4); g.lineTo(2, -44); g.lineTo(22, 4); g.closePath(); g.lineWidth = 8; g.strokeStyle = I; g.lineJoin = 'round'; g.stroke(); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = d; for (const k of [-32, -16, 0]) { g.save(); g.translate(0, k); g.rotate(-.35); g.fillRect(-30, -3, 60, 6); g.restore(); } g.restore(); dot(g, 2, -45, 8.5, I); dot(g, 2, -45, 5.5, '#fff'); g.restore(); };
const cream = (g, pts) => { pts.forEach(([x, y, r]) => dot(g, x, y, r + 3.5, I)); pts.forEach(([x, y, r]) => dot(g, x, y, r, '#fff8ee')); };
function shards(g, t, y0) { if (t < BK || t > BK + 1.5) return; for (let k = 0; k < 12; k++) { const q = t - BK, v = (hash(k) - .5) * 240, dl = hash(k + 5) * .12, u = Math.max(0, q - dl), y = Math.min(y0 + PIT - 6, y0 + 900 * u * u + 30 * u); g.save(); g.translate(HX + v * .3 + v * Math.min(u, .7), y); g.rotate(y < y0 + PIT - 7 ? k + t * 9 : k); g.globalAlpha = clamp((BK + 1.5 - t) / .4); bx(g, -9, -4, 18 + hash(k + 2) * 12, 8, 2, k % 2 ? COOL.floor : COOL.rim, 2.5); g.restore(); } }
const dust = (g, t, a) => { const q = t - a; if (q < 0 || q > .9) return; for (let k = 0; k < 14; k++) { g.globalAlpha = (1 - q / .9) * .9; dot(g, HX + (hash(k + a) - .5) * 130, -CH + 10 + (60 + 190 * hash(k + 8)) * q + 160 * q * q, 4 + 6 * hash(k), '#fff3da'); } g.globalAlpha = 1; };
function bursts(g, t) { const q = t - SP; if (q < 0) return; for (let k = 0; k < 46; k++) { const a = -Math.PI * (.04 + .92 * hash(k)), v = 190 + 420 * hash(k + 9), life = .95; if (q > life) break; const x = clamp(HX + Math.cos(a) * v * q, -RW + 10, RW - 10), y = Math.min(-8, -50 + Math.sin(a) * v * q + 620 * q * q); g.globalAlpha = 1 - (q / life) ** 4; dot(g, x, y, (6 + 11 * hash(k + 30)) * (1 - q * .5), k % 4 ? '#fff8ee' : '#f58fb0'); } g.globalAlpha = 1;
  const drip = clamp(q / 5); [[-196, -104, 15], [-128, -250, 12], [126, -262, 17], [208, -222, 13], [30, -246, 10], [196, -60, 14], [-60, -262, 9]].forEach(([x, y, r], k) => { const s = clamp((q - .12 - k * .02) / .1); if (!s) return; g.fillStyle = k % 3 === 1 ? '#f58fb0' : '#fff8ee'; g.beginPath(); g.arc(x, y, r * s, 0, 7); g.arc(x + r * .8, y - r * .4, r * .6 * s, 0, 7); g.fill(); rr(g, x - 4, y, 8, r + (14 + 22 * hash(k)) * drip * s, 4); g.fill(); }); }
const heap = (g, t) => { const s = clamp((t - SP) / .08); if (!s) return; const p = [[-58, -10, 14], [-36, -16, 18], [-8, -14, 20], [22, -18, 20], [48, -12, 16], [64, -8, 10]]; g.save(); g.translate(HX, -4); g.scale(1, s); p.forEach(([x, y, r]) => dot(g, x, y, r + 4, I)); p.forEach(([x, y, r], i) => dot(g, x, y, r, i % 2 ? '#f58fb0' : '#fff8ee')); g.fillStyle = C0; g.restore(); }, C0 = '#fff';

// ---------- people ----------
const arc = (a, b, h) => Array.from({ length: 9 }, (_, i) => [a + (b - a) * i / 8, -h * 4 * (i / 8) * (1 - i / 8)]);
const A = { x: [[0, 10], [.35, 34], [.8, -18], [1.4, 0], [4.7, 0], [5.4, 108], [7.75, 108], [8, 94], [8.7, 8], [12.1, 8], [12.6, HX]], y: [[12.7, 0], ...arc(12.75, 13.1, 58), [13.39, 0], ...arc(13.4, 13.75, 72), [14.04, 0], ...arc(14.05, BK, 84), [14.72, 0], [14.8, 50], [14.9, 180], [SP, PIT + 40]],
  acts: [[0, 'wobble'], [1.6, 'headhold'], [2.9, 'rant'], [4.7, 'walk'], [5.35, 'mash'], [7.65, 'headhold', { blend: .08 }], [8, 'walk', { dir: -1 }], [8.7, 'sulk', { dir: -1 }], [11.6, 'headhold', { dir: -1 }], [12.05, 'walk'], [12.55, 'crouch', { blend: .12 }], [12.75, 'air', { blend: .08 }], [13.1, 'crouch', { blend: .06 }], [13.4, 'air', { blend: .08 }], [13.75, 'crouch', { blend: .06 }], [14.05, 'air', { blend: .08 }], [BK, 'coyote', { blend: .1 }]] };
const B = { x: [[0, -30], [.35, -10], [.8, -42], [1.4, -30], [3.9, -30], [4.6, -92], [SP, -92], [SP + .22, -114]], acts: [[0, 'boxwob'], [3.35, 'place'], [3.95, 'walk', { dir: -1 }], [4.65, 'floor', { blend: .3 }], [5.4, 'blow', { blend: .25 }], [8, 'floor', { blend: .25 }], [8.9, 'gaze', { blend: .3 }], [10.6, 'call', { blend: .25 }], [11.2, 'reach', { blend: .2 }], [11.6, 'call', { blend: .2 }], [13.1, 'gaze', { blend: .1 }], [SP, 'splat', { blend: .07 }], [16.3, 'floor', { blend: .3 }], [19.9, 'offerhat', { blend: .2 }], [20.35, 'floor', { blend: .25 }], [GO, 'splat', { blend: .1 }], [21.5, 'gaze', { blend: .3 }], [24, 'hooray', { blend: .2 }], [25.8, 'floor', { blend: .3 }], [28, 'hooray', { blend: .2 }]] };
const S = { x: [[SP, HX], [SP + .22, 106]], acts: [[0, 'splat', { dir: -1 }], [18, 'point', { dir: -1, blend: .2 }], [19.5, 'splat', { dir: -1, blend: .2 }], [21.5, 'gaze', { dir: -1, blend: .3 }], [24.4, 'splat', { dir: -1, blend: .15 }], [25.3, 'hooray', { dir: -1, blend: .25 }], [26.1, 'splat', { dir: -1, blend: .25 }], [27.5, 'point', { dir: -1, blend: .2 }], [28.4, 'hooray', { dir: -1, blend: .2 }]] };
const G = [[{ ...SHRUG, chip: '#ff5f8f', top: '#e8557f', topD: '#b83a60', pants: '#39406e', pantsD: '#2a3056', skin: '#c98e66', hair: '#2a1d2b', socks: ['#ffd23e', '#63c9e8'] }, -66, '#ffd23e', '#ff5f8f'], [{ ...SPIRAL, chip: '#35b58a', top: '#35b58a', topD: '#238565', pants: '#6a4a3a', pantsD: '#503628', skin: '#f3c79f', hair: '#c9552e', socks: ['#fff3df', '#ff8a3c'] }, 66, '#8f8cff', '#fff3df'], [{ ...SHRUG, chip: '#9a6bff', top: '#9a6bff', topD: '#7448d1', pants: '#2f5d6b', pantsD: '#234651', skin: '#ffd9b8', hair: '#e8e4ee', socks: ['#35b58a', '#ff5a4f'] }, 0, '#ff6b7d', '#ffe27a']];
function party(g, t) {
  g.fillStyle = lin(g, 0, -DH, 0, 0, [[0, '#ffcf6b'], [1, '#ff9d6b']]); g.fillRect(-DW, -DH, 2 * DW, DH); g.fillStyle = '#b8604a'; g.fillRect(-DW, -18, 2 * DW, 18); g.save(); g.translate(0, -120); for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.fillStyle = 'rgba(255,246,200,.35)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-24, -240); g.lineTo(24, -240); g.fill(); } g.restore();
  [[-92, -186, '#ff5f8f'], [94, -190, '#5566e8'], [-30, -204, '#35b58a'], [36, -200, '#ffd23e']].forEach(([x, y, c], k) => balloon(g, x, y + Math.sin(t * 2 + k) * 4, 17, c, 60, t + k));
  for (const [Q, x, c, d] of G) { const hop = t < 25.8 ? Math.abs(Math.sin((t - 24) * 7 + x)) * 12 : 0, ask = t > 25.9 && t < 27.5; g.save(); g.translate(x, -8 - hop); g.scale(.8, .8); const f = actor(g, { x: [[0, 0]], acts: [[0, ask ? 'shrug' : 'party', { dir: x > 0 ? -1 : 1 }]] }, Q, t + x, { mood: ask ? 'calm' : 'happy', noShadow: true }); onHead(g, f, () => hat(g, c, d)); g.restore(); }
}
const confetti = (g, t) => { const q = t - 24; if (q < 0) return; const c = ['#ff5f8f', '#ffd23e', '#63c9e8', '#35b58a', '#9a6bff']; for (let k = 0; k < 70; k++) { const u = (q - hash(k) * .25 - (k > 45 ? hash(k) * 3 : 0)); if (u < 0) continue; const x = (hash(k + 1) - .5) * 430 + Math.sin(t * 3 + k) * 8, y = -CH + 20 + (70 + 60 * hash(k + 3)) * u - (k < 46 ? 60 * Math.exp(-u * 3) * hash(k) : 0); if (y > -10 || y < -CH + 4) continue; g.save(); g.translate(x, y); g.rotate(t * 4 + k); g.scale(1, Math.cos(t * 7 + k)); g.fillStyle = c[k % 5]; g.fillRect(-6, -4, 12, 8); g.restore(); } };

// ---------- the two cars ----------
function upper(g, t) {
  const broke = t >= BK, crack = t < 13.1 ? 0 : t < 13.75 ? 1 : 2; car(g, t, COOL, { hole: broke, crack, lit: t < 5.5 ? 0 : Math.min(8, Math.floor((t - 5.4) * 5)), gone: t > 7.6, sign: true });
  if (t > 7.6) { const q = t - 7.6, y = Math.min(-11, -140 - 160 * q + 800 * q * q), x = 197 + Math.min(q, .55) * 14; dot(g, x, y, 10, I); dot(g, x, y, 7, '#ffd23e'); }
}
function spiral(g, t) {                                                  // shared by the top panel and the fall
  const mood = t < 2.8 ? 'shock' : t < 4.7 ? 'panic' : t < 7.6 ? 'rage' : t < 8.5 ? 'shock' : t < 11.6 ? 'sad' : t < BK ? 'rage' : 'shock';
  return actor(g, A, SPIRAL, t, { mood, noShadow: t > 12.7, near: t > 8.6 && t < 11.7 ? cell : null });
}
function lower(g, t) {
  const open = ease((t - OP) / .6); car(g, t, WARM, { hatch: t >= BK, open, party: (q) => party(q, t) });
  bursts(g, t); if (t > 4) { const lid = ease((t - 11.3) / .5); if (t > 11.2 && t < SP) cake(g, HX); if (t < SP) carton(g, HX, -5, 0, lid); }
  if (t > 8 && t < 13.1) { const q = ease((t - 8) / 1); balloon(g, lerp(-56, -84, q) + Math.sin(t) * 3, lerp(-92, -CH + 74, q), 30, '#ff5f8f', 50 * q, t); } if (t >= 13.1 && t < 13.35) { const q = (t - 13.1) / .25; for (let k = 0; k < 8; k++) { const a = k * .785; ln(g, [[-84 + Math.cos(a) * (14 + 30 * q), -CH + 74 + Math.sin(a) * (14 + 30 * q)], [-84 + Math.cos(a) * (24 + 44 * q), -CH + 74 + Math.sin(a) * (24 + 44 * q)]], '#ff5f8f', 7 * (1 - q) + 1); } }
  if (t >= SP) heap(g, t); let s; if (t >= SP) { s = figureAt(S, t); }
  const mood = t < 1.2 ? 'shock' : t < 13.1 ? (t > 8 && t < 8.9 ? 'happy' : 'calm') : t < 16.3 ? 'shock' : t < GO ? 'happy' : t < 21.6 ? 'shock' : 'happy';
  const f = actor(g, B, SHRUG, t, { mood, look: t > 11.2 ? .4 : 0, near: t < 4 ? null : (t > 10.6 && t < 11.15) || (t > 11.6 && t < 13.1) ? cell : t > 19.9 && t < 20.15 ? (q) => { q.save(); hat(q, '#16b8a6', '#ffe27a', 0, 0); q.restore(); } : null });
  if (t < 4) { const h = f.arms[0][2], k = ease((t - 3.4) / .42), x = f.hip[0] + h[0] + 24, y = f.hip[1] + h[1] + 22; carton(g, lerp(x, HX, k), lerp(y, -5, k), (t < 1.5 ? Math.sin(t * 10.7 + .4) * .26 * (1 - t / 1.5) : 0)); }
  if (t > 5.4 && t < 8) { const n = keys([[5.6, 5], [6, 14], [6.3, 12], [6.7, 20], [7, 18], [7.4, 26], [7.6, 25], [7.95, 30]], t, ease); onHead(g, f, () => balloon(g, 34 + n * .9, 16 - n * .35, n, '#ff5f8f')); }
  if (t >= SP) { onHead(g, f, () => cream(g, [[-14, -34, 9], [-24, -26, 7], [26, 16, 6]]));
    s = actor(g, S, SPIRAL, t, { noShadow: true, mood: t < 17.9 ? 'flat' : t < 19.4 ? 'shock' : t < GO ? 'flat' : t < 21.6 ? 'shock' : t < 24 ? 'flat' : t < 25.2 ? 'shock' : 'happy', look: .4 });
    const hatOn = t > 20.42; onHead(g, s, () => { cream(g, [[-30, 20, 8], [-18, 31, 10], [0, 36, 11], [18, 32, 10], [31, 21, 8]]); cream(g, [[-26, -32, 11], [-8, -42, 14], [13, -42, 13], [28, -30, 10]]); if (!hatOn) candle(g, 2, -52, t); else { g.save(); const k = outBack((t - 20.22) / .25); g.translate(2, -44); g.scale(k, k); hat(g, '#16b8a6', '#ffe27a', 0, 0); g.restore(); } }); }
  if (t >= 20.15 && t < 20.42) { const q = (t - 20.15) / .27; g.save(); g.translate(lerp(-30, 112, q), lerp(-95, -150, q) - 190 * q * (1 - q)); g.rotate(q * 6.283); hat(g, '#16b8a6', '#ffe27a', 0, 10); g.restore(); }
  dust(g, t, 13.1); dust(g, t, 13.75); dust(g, t, BK); confetti(g, t); dark(g, t); return [f, s];
}
const talkB = (g, t, f) => { bubble(g, f, "Cake's okay.", t, 1.5, 2.85, { s: 29, dx: 60, dy: -66 }); bubble(g, f, 'Yes. I have|his cake.', t, 11.7, 12.95, { s: 25, dx: 118, dy: -58 }); };
function top(g, t) {
  const zm = keys([[8.4, 1.65], [8.9, 2], [11.5, 2], [11.9, 1.65]], t, ease), k = (zm - 1.65) / .35;
  view(g, { x: 0, y: lerp(-150, -122, k), z: zm, sh: hit(t) }, t, () => { shaft(g, t); upper(g, t); const f = spiral(g, t); dark(g, t);
    bubble(g, f, 'I LIVE|HERE NOW!', t, 2.9, 4.65, { s: 30, dx: 88, dy: -72, loud: true }); bubble(g, f, 'No messages.|On my BIRTHDAY.', t, 8.9, 11.5, { s: 24, dx: 112, dy: -34, tail: -1 }); bubble(g, f, 'LET ME|OUT!', t, 12.95, BK, { s: 29, dx: -105, dy: -40, loud: true }); });
}
function bottom(g, t) {
  const k = keys([[11.15, 0], [11.55, 1], [12.75, 1], [13.05, 0]], t, ease);
  view(g, { x: 0, y: lerp(-150, -128, k), z: lerp(1.65, 1.98, k), sh: hit(t) }, t, () => { shaft(g, t); const [f] = lower(g, t); talkB(g, t, f); });
}
function merged(g, t) {
  const k = ease((t - SP - .15) / .7), z = keys([[15.15, 1.65], [15.85, 1.95], [24.2, 1.95]], t, ease);
  view(g, { x: 0, y: -150, z, sh: hit(t) }, t, () => { shaft(g, t); g.save(); g.translate(0, -PIT); for (const x of [-60, -20, 20, 60]) ln(g, [[x, -1000], [x, -CH - 16]], '#8d86b8', 5); upper(g, t); g.restore();
    g.fillStyle = '#6a6392'; for (const x of [-170, 150]) { bx(g, x, -CH - 60, 20, 44, 3, '#8d86b8', 4); }
    for (const d of [0, 26]) { g.beginPath(); g.moveTo(-60 + d, 20); g.bezierCurveTo(-60 + d, 260 + d, 60 - d, 260 + d, 60 - d, 20); g.strokeStyle = I; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#8d86b8'; g.lineWidth = 5; g.stroke(); }
    const [f, s] = lower(g, t); g.save(); g.translate(0, -PIT); shards(g, t, 0); if (t < SP) spiral(g, t); g.restore();
    bubble(g, f, '...Surprise.', t, 16.5, 17.95, { s: 29, dx: 30, dy: -82 }); bubble(g, s, 'MY cake?', t, 18.1, 19.35, { s: 29, dx: 0, dy: -116 }); bubble(g, f, 'It was.', t, 19.4, GO, { s: 29, dx: 20, dy: -82 });
    if (t > 25.9) { const q = { hip: [0, 0], dir: 1, head: [-4, -172] }; bubble(g, q, "Where's|the cake?", t, 26, 27.5, { s: 27, dx: 4, dy: -84 }); } bubble(g, s, "I'm wearing it.", t, 27.6, EC, { s: 28, dx: -46, dy: -124, tail: 7 });
  }, 540, lerp(1285, 1170, k));
  pop(g, 'SURPRISE!', t, 24, 25.8, { y: 480, s: 128, col: '#ffd23e', font: 'Bowl', ink: I, rot: -.04 });
}
const panel = (g, y, h, Q, fn, t) => { g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); if (globalThis.AUDIT) AUDIT.clip = [0, y, W, h]; g.translate(0, y + h * .5 - 960 + 14); fn(g, t); g.restore(); if (globalThis.AUDIT) AUDIT.clip = null; };
const chip = (g, y, Q, al) => { if (al <= 0) return; g.save(); g.globalAlpha = al; g.font = '38px Bowl'; g.textBaseline = 'middle'; g.textAlign = 'left'; const w = g.measureText(Q.name).width + 44; g.fillStyle = I; rr(g, 130, y + 16, w, 58, 14); g.fill(); g.fillStyle = Q.chip; g.fillText(Q.name, 152, y + 47); g.restore(); };
export function draw(g, t) {
  g.fillStyle = I; g.fillRect(0, 0, W, H); const Y = 296, HH = 642, al = 1 - clamp((t - BK) / .25);
  if (t < BK) { panel(g, Y, HH, SPIRAL, top, t); panel(g, Y + HH + 12, HH, SHRUG, bottom, t); } else merged(g, t);
  if (al > 0) { g.globalAlpha = al; g.fillStyle = I; g.fillRect(0, 0, W, 296); g.fillRect(0, 1592, W, 400); if (t >= BK) g.fillRect(0, 938, HX * 1.65 + 540 - 82, 12), g.fillRect(HX * 1.65 + 622, 938, 500, 12); g.globalAlpha = 1; }
  chip(g, Y, SPIRAL, al); chip(g, Y + HH + 12, SHRUG, al);
  if (al > 0) { g.save(); g.globalAlpha = al; g.font = '74px Bowl'; g.textBaseline = 'middle'; const a = 'SAME LIFT.', b = ' BOTH STUCK.', s = Math.min(1, 772 / g.measureText(a + b).width); g.translate(540, 252); g.scale(s, s); const wa = g.measureText(a).width, wb = g.measureText(b).width; g.textAlign = 'left'; g.fillStyle = '#fff6e5'; g.fillText(a, -(wa + wb) / 2, 0); g.fillStyle = '#ffc22e'; g.fillText(b, -(wa + wb) / 2 + wa, 0); g.restore(); }
  if (t > EC) { fade(g, .76 * ease((t - EC) / .35), '20,16,44'); const L = [["YOU WEREN'T", 480, 100, '#fff6e5', EC + .05], ['STUCK.', 650, 180, '#8f9cff', EC + .35], ['YOU WERE', 880, 100, '#fff6e5', 31.1], ['ON YOUR WAY.', 1030, 130, '#ffb03c', 31.4]]; for (const [x, y, s, col, at] of L) pop(g, x, t, at, 99, { y, s, col, font: 'Bowl', ink: I });
    if (t > 32.7) { g.globalAlpha = clamp((t - 32.7) / .2); g.font = '800 62px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8e2ff'; g.fillText('What month is your birthday?', 540, 1270); g.globalAlpha = 1; subscribe(g, t, 33.1, 1410); } }
}
