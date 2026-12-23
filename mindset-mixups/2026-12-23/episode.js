// MindsetMixups #4: The Laundromat. Both lose one sock in the wash. Spiral hunts the thief, Shrug makes a puppet. The wall between them is where the socks go.
import { ACT, figureAt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { view, pop, fade } from '../src/film.js';
import { W, H, subscribe, lin, rad, mixc } from '../src/util.js';
import { actor, bubble, SPIRAL, SHRUG } from '../src/toon.js';
import { sock } from '../src/street.js';
const B1 = 1.35, YK = 14.4, SP = 15, GV = 23.55, EC = 29.85;                   // washer bursts, yanked in, wall bursts, sock goes on, end card
export const FORMAT = 'split', MOVES = [[SP, 15.4]], DUR = 36.4, SONG = { file: 'sonf', drop: 15, songDrop: 29.85 };   // song hits at 0, 15.0 and 29.85
export const SIGNS = ['WASH', '3', '4', '5', 'WHO?'];
export const SHOTS = [['shake', 0, 'both washers go wild'], ['burst', B1, 'laundry everywhere'], ['one', 2.9, 'one sock is missing'], ['hunt', 5, 'spiral digs, shrug makes a puppet'], ['board', 8.4, 'someone took it / the kid laughs'], ['pull', 11.7, 'a sock in the wall, and another, and another'], ['wall', SP, 'the wall bursts'], ['thief', 17, 'sock thief'], ['cold', 18.9, 'one cold foot'], ['give', 21, 'spiral gives up his sock'], ['happy', 24, 'dance, you were right'], ['brother', 26.4, 'the puppet finds its twin'], ['line', EC, 'lesson + question']];
export const CUES = [{ t: 0, type: 'rumble', dur: 1.6, gain: 2 }, ...[.1, .35, .6, .85, 1.1].map((t) => ({ t, type: 'thud', gain: .5 })), { t: .15, type: 'pop' }, { t: B1, type: 'boom' }, { t: B1, type: 'splash' }, { t: 1.8, type: 'thud', gain: .6 }, { t: 3.1, type: 'pop' }, { t: 3.7, type: 'pop' },
  ...[5.2, 5.7, 6.2, 6.7, 7.2, 7.7].map((t) => ({ t, type: 'whoosh', gain: .6 })), { t: 5.9, type: 'pop' }, { t: 6.5, type: 'slide', dur: .4 }, { t: 7.15, type: 'grab' }, { t: 6.7, type: 'pop' }, { t: 8.4, type: 'slide', dur: .35 }, { t: 8.75, type: 'thud', gain: .6 }, { t: 8.8, type: 'laugh', gain: .9 }, { t: 9, type: 'pop' }, { t: 10.2, type: 'grab', gain: .7 }, { t: 9.6, type: 'pop' }, { t: 10.4, type: 'pop' }, { t: 11, type: 'laugh', gain: .8 },
  { t: 11.75, type: 'grab' }, ...[12.1, 12.8, 13.5].map((t) => ({ t, type: 'slide', dur: .5 })), { t: 12.1, type: 'thud', gain: .4 }, { t: 12.8, type: 'crack', gain: .5 }, { t: 13.5, type: 'crack', gain: .8 }, { t: 14.1, type: 'record' }, { t: YK, type: 'fall', dur: .5 }, { t: YK, type: 'whoosh' },
  { t: SP, type: 'boom', gain: 1.2 }, { t: SP, type: 'crack', gain: 1.4 }, { t: 15.6, type: 'thud' }, { t: 16.2, type: 'pop' }, { t: 17.1, type: 'pop' }, { t: 19, type: 'pop' }, { t: 21.9, type: 'pop' }, { t: GV, type: 'ding', gain: 1.3 }, { t: GV, type: 'pop' }, ...[24.1, 24.45, 24.8, 25.15].map((t) => ({ t, type: 'step', gain: 2 })), { t: 24.2, type: 'laugh' }, { t: 24.95, type: 'pop' }, { t: 26.5, type: 'pop' }, { t: 28, type: 'laugh' }, { t: EC, type: 'boom', gain: .7 }, { t: 31.1, type: 'boom', gain: .8 }];

// ---------- poses ----------
const osc = (t, f, a) => Math.sin(t * f * 6.283) * a, P = (lean, th, kn, sh, el, o) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o }), seat = { anchor: 'seat' };
Object.assign(ACT, {
  floor: (tl, d, t) => P(-20, [100, 93], [20, 10], [-34, -28], [-12, -6], { nod: 14 + osc(t, .6, 4), ...seat }),
  brace: (tl, d, t) => P(24 + osc(t, 7, 4), [44, -26], [40, 8], [78 + osc(t, 7, 8), 64 + osc(t, 7, -8)], [10, 16], { nod: -12 + osc(t, 9, 6) }),
  lean: (tl, d, t) => P(-3, [10, -8], [4, 2], [36, 28], [98, 112], { nod: osc(t, .8, 3) }),
  blown: (tl, d, t) => P(-26, [62, 40], [20, 26], [110, 88], [10, 14], { nod: -10, anchor: 'hip' }),
  onesock: (tl, d, t) => P(2, [9, -9], [4, 4], [52, -6], [92, 10], { nod: 6 + osc(t, .7, 3) }),
  freak: (tl, d, t) => P(4 + osc(t, 3, 5), [13, -13], [6, 6], [58 + osc(t, 3, 8), -100], [92, -78], { nod: osc(t, 6, 6) }),
  fling: (tl, d, t) => { const q = osc(t, 1, 1); return P(20 - 26 * Math.abs(q), [24, -20], [22, 14], [80 + 95 * q, 80 - 95 * q], [16, 16], { nod: -6 + osc(t, 4, 5) }); },
  accuse: (tl, d, t) => P(8, [14, -14], [5, 5], [84 + osc(t, 3, 6), 30], [4, 84], { nod: osc(t, 5, 5) }),
  puppet: (tl, d, t) => P(-4, [8, -8], [3, 3], [80 + osc(t, 1.6, 5), -8], [58, 12], { nod: 4 + osc(t, .8, 3) }),
  taut: (tl, d, t) => P(-20, [46, -8], [22, 20], [84, 74], [4, 8], { nod: 14 }),
  dragged: (tl, d, t) => P(70, [-60 + osc(t, 5, 14), -40 - osc(t, 5, 14)], [20, 26], [100, 92], [6, 8], { nod: -30, anchor: 'hip' }),
  ponder: (tl, d, t) => P(6, [8, -8], [3, 3], [46, -4], [84, 8], { nod: 18 + (Math.sin(tl * 4.4) > 0 ? 0 : -14) }),
  give: (tl) => { const k = ease(tl / .35); return P(lerp(6, 10, k), [14, -12], [6, 4], [lerp(46, 68, k), -14], [lerp(84, 6, k), 10], { nod: 8 }); },
  chuckle: (tl, d, t) => P(-6 + osc(t, 3, 5), [10, -10], [6, 6], [30, 20], [92, 96], { nod: osc(t, 3, 6), lift: 5 * Math.abs(Math.sin(t * 9.4)) }),
  arms: (tl, d, t) => P(-3, [9, -9], [4, 4], [108 + osc(t, 2, 8), -106 - osc(t, 2, 8)], [32, -32], { nod: osc(t, 1.4, 5) }),
  sulk: (tl, d, t) => P(6, [88, 82], [84, 78], [38, 30], [98, 112], { nod: 12, anchor: 'bench' }),
  giggle: (tl, d, t) => P(-8 + osc(t, 3, 5), [88 + osc(t, 3, 8), 82 - osc(t, 3, 8)], [70, 64], [60, 50], [70, 80], { nod: osc(t, 3, 7), anchor: 'bench' }),
});

// ---------- drawing helpers ----------
const I = '#1b1630', bx = (g, x, y, w, h, r, c, o = 4) => { g.fillStyle = I; rr(g, x - o, y - o, w + 2 * o, h + 2 * o, r + o * .7); g.fill(); g.fillStyle = c; rr(g, x, y, w, h, r); g.fill(); };
const ln = (g, pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const txt = (g, s, x, y, f, c) => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const at = (g, x, y, rot, s, fn) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, Math.abs(s)); fn(); g.restore(); };
const PINK = ['#ff5f9a', '#fff6e5'], TEAL = ['#16b8a6', '#fff6e5'];
const SK = [['#ff8a3c', '#ffe27a'], ['#63c9e8', '#fff6e5'], ['#8f6bff', '#ffd23e'], ['#ff5a4f', '#fff6e5'], ['#4fb86a', '#d8f5b0'], ['#ffd23e', '#ff6b7d'], ['#3f6fe0', '#9fe0ff'], ['#ff9ec4', '#a33b6b'], ['#fff6e5', '#5566e8'], ['#b5e04a', '#2f7d55']];
const sk = (g, k, x, y, rot = 0, s = .8) => at(g, x, y, rot, s, () => sock(g, ...(Array.isArray(k) ? k : SK[((k % 10) + 10) % 10])));
const CC = ['#ff8a7a', '#ffd23e', '#63c9e8', '#fff6e5', '#9a86ff', '#7ccf9a'];
const poly = (g, c, fn) => { g.beginPath(); fn(); g.closePath(); g.lineWidth = 8; g.strokeStyle = I; g.stroke(); g.fillStyle = c; g.fill(); };
const shirt = (g, c) => { poly(g, c, () => [[-12, -20], [-32, -10], [-26, 4], [-17, 0], [-17, 24], [17, 24], [17, 0], [26, 4], [32, -10], [12, -20], [0, -13]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p))); };
const boxers = (g, c, d = '#ff5a4f') => { poly(g, c, () => [[-26, -16], [26, -16], [32, 16], [6, 18], [0, 2], [-6, 18], [-32, 16]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p))); g.fillStyle = d; g.fillRect(-26, -16, 52, 6); for (const [x, y] of [[-16, 0], [14, -1], [-20, 11], [21, 10]]) dot(g, x, y, 3.6, d); };
const towel = (g, c) => { bx(g, -26, -15, 52, 30, 4, c); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-18, -15, 5, 30); g.fillRect(13, -15, 5, 30); };
const cloth = (g, k) => { const q = ((k % 7) + 7) % 7; q === 0 ? boxers(g, '#fff6e5') : q < 3 ? shirt(g, CC[k % 6]) : q < 5 ? towel(g, CC[k % 6]) : sock(g, ...SK[k % 10]); };
const COOL = { wall: '#a9b7ec', wallD: '#8593d4', line: 'rgba(40,44,110,.16)', dado: '#7382c9', f1: '#c7d0f4', f2: '#8e9ad6', mach: '#e8ecfb', machD: '#a9b3de', sky: ['#46509c', '#8b86cf'], neon: '#7fe3ff', shelf: '#5a66ab' };
const WARM = { wall: '#ffd9a0', wallD: '#f3b377', line: 'rgba(130,70,20,.14)', dado: '#e2935a', f1: '#fff0d6', f2: '#e9a878', mach: '#fff8ea', machD: '#dcc3a0', sky: ['#ff9a5a', '#ffe19a'], neon: '#ff5f8f', shelf: '#a5643a' };

// ---------- the set ----------
function room(g, t, C) {
  g.fillStyle = lin(g, 0, -640, 0, 0, [[0, C.wallD], [.45, C.wall], [1, C.wall]]); g.fillRect(-420, -760, 840, 762); g.fillStyle = C.line; for (let y = -700; y < -80; y += 34) g.fillRect(-420, y, 840, 2.5); for (let r = 0; r < 19; r++) for (let x = -7; x < 8; x++) g.fillRect(x * 60 + (r % 2 ? 30 : 0), -700 + r * 34, 2.5, 34);
  g.fillStyle = C.dado; g.fillRect(-420, -84, 840, 84); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-420, -84, 840, 4);
  for (const x of [-182, 182]) { bx(g, x - 56, -548, 112, 84, 10, C.sky[0], 7); g.fillStyle = lin(g, 0, -548, 0, -464, [[0, C.sky[0]], [1, C.sky[1]]]); g.fillRect(x - 56, -548, 112, 84); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(x - 44, -464); g.lineTo(x - 14, -548); g.lineTo(x + 8, -548); g.lineTo(x - 22, -464); g.fill(); ln(g, [[x, -548], [x, -464]], I, 5); }
  bx(g, -96, -546, 192, 74, 14, '#2a2148', 5); g.save(); g.shadowColor = C.neon; g.shadowBlur = 26; txt(g, 'WASH', 0, -507, '50px Bowl', C.neon); g.restore();
  ln(g, [[-420, -650], [420, -650]], I, 24); ln(g, [[-420, -650], [420, -650]], C.shelf, 15);
  const q = (x) => -444 + 26 * (1 - (x / 330) ** 2); g.beginPath(); for (let x = -400; x <= 400; x += 25) g.lineTo(x, q(x)); g.strokeStyle = I; g.lineWidth = 4; g.stroke();                               // washing line
  [-212, -150, -92, -32, 32, 92, 150, 212].forEach((x, k) => at(g, x, q(x) + (k % 3 === 2 ? 4 : 22), Math.sin(t * 1.6 + k) * .06, .85, () => { k % 3 === 0 ? shirt(g, CC[k % 6]) : k % 3 === 1 ? towel(g, CC[(k + 1) % 6]) : sock(g, ...SK[k]); }));
  bx(g, -310, -196, 235, 11, 3, C.shelf); [[-292, '#ff8a7a'], [-262, '#7ccf9a'], [-190, '#ffd23e'], [-112, '#63c9e8']].forEach(([x, c], k) => { bx(g, x, -236 + (k % 2) * 8, 22, 36 - (k % 2) * 8, 5, c); bx(g, x + 5, -246 + (k % 2) * 8, 12, 9, 3, '#fff'); }); for (let k = 0; k < 3; k++) bx(g, -160, -205 - k * 12, 40, 9, 4, CC[k + 1], 3);
  for (let r = 0, y = 0, h = 15; y < 420; r++, y += h, h *= 1.3) for (let k = -9; k < 10; k++) { const a = 1 + y / 330, b = 1 + (y + h) / 330; g.fillStyle = (r + k) & 1 ? C.f1 : C.f2; g.beginPath(); g.moveTo(k * 54 * a, y); g.lineTo((k + 1) * 54 * a + .6, y); g.lineTo((k + 1) * 54 * b + .6, y + h + .6); g.lineTo(k * 54 * b, y + h + .6); g.fill(); }
  g.fillStyle = I; g.fillRect(-420, -3, 840, 5);
}
function washer(g, x, C, t, n, { wild = 0, open = 0, spin = 1 } = {}) {
  g.save(); g.translate(x + Math.sin(t * 61) * 6 * wild, -Math.abs(Math.sin(t * 25)) * 13 * wild); g.rotate(Math.sin(t * 25) * .06 * wild); g.scale(1 + .07 * wild * Math.abs(Math.sin(t * 31)), 1 - .04 * wild * Math.sin(t * 31));
  bx(g, -56, -138, 112, 134, 10, C.mach, 5); g.fillStyle = C.machD; g.fillRect(-56, -114, 112, 5); dot(g, -38, -126, 7, I); dot(g, -38, -126, 4, '#ffd23e'); dot(g, -20, -126, 4, wild || open ? '#ff3d5e' : '#4fb86a'); bx(g, 14, -133, 34, 15, 4, '#2a2148', 2); txt(g, n, 31, -125, '800 15px BC', '#8dffb0');
  const cy = -60; dot(g, 0, cy, 45, I); dot(g, 0, cy, 40, C.machD); dot(g, 0, cy, 34, I); g.save(); g.beginPath(); g.arc(0, cy, 31, 0, 7); g.clip(); g.fillStyle = open ? '#2a2148' : '#8fd6f5'; g.fillRect(-40, cy - 40, 80, 80);
  if (!open) { g.save(); g.translate(0, cy); g.rotate(t * (wild ? 17 : 3) * spin); for (let k = 0; k < 6; k++) { g.rotate(1.047); dot(g, 17, 0, 12, CC[k]); } g.restore(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 9; k++) dot(g, -30 + k * 8, cy + 22 + Math.sin(t * 9 + k) * 4, 7, 'rgba(255,255,255,.85)'); } g.restore();
  if (!open) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, cy, 25, 3.5, 4.5); g.stroke(); } else { g.save(); g.translate(-45, cy); g.scale(.32 + .12 * Math.sin(t * 8) * Math.exp(-(t - B1) * 2), 1); dot(g, -42, 0, 45, I); dot(g, -42, 0, 38, C.machD); dot(g, -42, 0, 29, '#bfe6ff'); g.restore(); }
  if (wild) for (let k = 0; k < 9; k++) { const q = (t * 1.6 + hash(k)) % 1; g.globalAlpha = 1 - q; dot(g, (hash(k + 4) - .5) * 90, cy - 20 + 70 * q, 5 + 8 * hash(k + 8), '#fff'); } g.restore();
}
const ST = [[-34, 4], [72, 6], [112, 1], [150, 5], [-70, 5], [12, 7], [-10, 3], [92, 8], [40, 5], [-92, 8], [128, 9], [24, 2]];
function burstWash(g, t, tidy = 0) {                                          // laundry flies out of the door, lands and stays
  const q = t - B1; if (q < 0) return; ST.forEach(([x, y], k) => { const T = .5 + .35 * hash(k), u = Math.min(1, q / T), X = lerp(-128, x, u), Y = lerp(-62, y - 9, u) - (110 + 120 * hash(k + 3)) * 4 * u * (1 - u) * .8, a = clamp(1 - tidy * 1.4 + k * .03); if (a <= 0) return; g.globalAlpha = a; at(g, X, Y, u < 1 ? k + u * 7 : (hash(k + 6) - .5) * .9, .82, () => cloth(g, k * 3 + 1)); g.globalAlpha = 1; });
  if (q < 1.1) for (let k = 0; k < 44; k++) { const a = -1.5 + 1.75 * hash(k), v = 170 + 380 * hash(k + 5), u = q; g.globalAlpha = (1 - q / 1.1) ** .6; dot(g, -122 + Math.cos(a) * v * u, Math.min(2, -62 + Math.sin(a) * v * u + 420 * u * u), (6 + 13 * hash(k + 9)) * (1 - q * .4), k % 3 ? '#fff' : '#d5f0ff'); } g.globalAlpha = 1;
  const s = clamp(q * 3) * clamp((9 - t) / 3); if (s > 0) for (let k = 0; k < 9; k++) dot(g, -170 + k * 13, 3 - 4 * hash(k), (8 + 7 * hash(k + 2)) * s, '#fff');
}
const onHead = (g, f, fn) => { const a = f.ha * Math.PI / 180; g.save(); g.translate(f.hip[0] + f.dir * (f.neck[0] + Math.sin(a) * 30), f.hip[1] + f.neck[1] - Math.cos(a) * 30); g.scale(f.dir, 1); g.rotate(a); fn(); g.restore(); };
const hand = (f, i = 0) => [f.hip[0] + f.arms[i][2][0] * f.dir, f.hip[1] + f.arms[i][2][1]];
const held = (c, s = .85) => (g) => at(g, 0, -4, .1, s, () => sock(g, ...c));
function puppet(g, t, { talk = 0, big = 0, away = 0, bite = 0 } = {}) {                 // a sock on a hand, with button eyes
  const m = talk ? Math.abs(Math.sin(t * 13)) : big; g.save(); g.translate(-4 * bite, 6 + 8 * bite); g.scale(lerp(1, -1, bite), 1); g.rotate(-.05 + Math.sin(t * 3) * .07 - away * .5); g.scale(1.12, 1.12);
  const body = () => { g.beginPath(); g.moveTo(-12, 10); g.bezierCurveTo(-13, -14, -17, -40, -4, -50); g.bezierCurveTo(12, -60, 34, -54, 37, -42 - m * 5); g.lineTo(12, -34); g.lineTo(34, -26 + m * 9); g.bezierCurveTo(28, -18 + m * 7, 14, -20, 12, 10); g.closePath(); };
  body(); g.lineWidth = 8; g.strokeStyle = I; g.stroke(); g.fillStyle = TEAL[0]; g.fill(); g.save(); body(); g.clip(); g.fillStyle = TEAL[1]; for (const y of [-2, -16]) g.fillRect(-20, y, 40, 7); g.fillStyle = '#ff5f8f'; g.beginPath(); g.moveTo(8, -34); g.lineTo(44, -44); g.lineTo(44, -20); g.fill(); g.restore();
  for (const [x, y] of [[3, -53], [17, -57]]) { dot(g, x, y, 9, I); dot(g, x, y, 6.5, '#fff'); dot(g, x + 2, y + (big ? -1 : 0), big ? 2.4 : 3.2, I); } g.restore();
}
// ---------- the thief: a lint caterpillar ----------
const LV = '#b9a2ec', LD = '#8f76cc', LL = '#d9caff';
const fluff = (g, x, y, r, c, seed = 0, o = 4.5) => { const n = 12; for (const [e, q] of [[o, I], [0, c]]) { g.fillStyle = q; g.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + seed; g.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); g.arc(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, r * .25 + e, 0, 7); } g.moveTo(x + r * .95, y); g.arc(x, y, r * .95, 0, 7); g.fill(); g.beginPath(); g.arc(x, y, r * .9, 0, 7); g.fill(); } };
function fuzzyArm(g, x0, y0, x1, y1, item) {
  const n = 9; for (const [o, c] of [[4, I], [0, LV]]) for (let k = 0; k <= n; k++) { const q = k / n; dot(g, lerp(x0, x1, q) + Math.sin(q * 3.14) * 14, lerp(y0, y1, q), 9.5 + (k % 2) * 2 + o, c); }
  if (item) item(); for (const a of [-.7, 0, .7]) { ln(g, [[x1, y1], [x1 + Math.sin(a) * 15, y1 + Math.sign(y1 - y0) * Math.cos(a) * 15]], I, 13); ln(g, [[x1, y1], [x1 + Math.sin(a) * 15, y1 + Math.sign(y1 - y0) * Math.cos(a) * 15]], LL, 7); }
}
const GS = [204, 158, 112, 66, 20, -26, -72, -116];
function crawler(g, t) {                                                      // drawn at its final place; front half reared up on the left
  const joy = t > GV + .2 ? clamp((t - GV - .2) / .3) : 0, sw = Math.sin(t * (joy ? 7 : 1.6)), nz = ease((t - 24.35) / .4) * (1 - ease((t - 25.5) / .5)), cold = t > 16 && t < GV ? Math.sin(t * 52) * 2 : 0;
  const by = (k) => 88 + Math.sin(t * (joy ? 11 : 2.4) + k * .9) * (joy ? 9 : 2.5), step = (k) => joy ? Math.max(0, Math.sin(t * 9 + k * 1.57)) * 24 * joy : 0;
  const leg = (x, y, k, far) => { const l = step(k + (far ? 2 : 0)), fy = 104 - l; ln(g, [[x, y], [x, fy + 6]], I, 21); ln(g, [[x, y], [x, fy + 6]], far ? LD : LV, 13); at(g, x, fy, 0, -.82, () => sock(g, ...SK[(k * 3 + (far ? 5 : 1)) % 10])); };
  GS.forEach((x, k) => leg(x + 23, by(k), k, true)); g.fillStyle = 'rgba(20,12,50,.22)'; g.beginPath(); g.ellipse(42, 148, 210, 10, 0, 0, 7); g.fill();
  GS.forEach((x, k) => fluff(g, x, by(k) - 4, k ? 35 : 28, k % 2 ? LV : LL, k)); GS.forEach((x, k) => leg(x, by(k) + 18, k, false));
  const hx = -160 + nz * 40 + sw * (joy ? 7 : 2) + cold * .4, hy = -108 + nz * 10 + Math.abs(sw) * (joy ? -8 : 0), nk = [[-152, 56], [lerp(-174, hx, .3), 14], [lerp(-176, hx, .62), -34]]; nk.forEach(([x, y], k) => fluff(g, x, y, 37, k % 2 ? LL : LV, k + 3));
  const arm = (x0, y0, x1, y1, c, rot) => { ln(g, [[x0, y0], [x1, y1]], I, 21); ln(g, [[x0, y0], [x1, y1]], LV, 13); at(g, x1, y1, rot, .85, () => c ? sock(g, ...c) : bare(g)); };
  // teal foot (the puppet's twin): waves at the end; other foot: bare until GV
  const wv = t > 27 ? 1 : 0; const u = ease((t - 26.9) / .35); arm(-168, -14, lerp(-198, -118, u), lerp(16, -52, u) + (wv ? Math.sin(t * 13) * 5 : 0), TEAL, lerp(.35, -1.9 + Math.sin(t * 13) * .28, u));
  const up = ease((t - 18.6) / .4) * (1 - ease((t - 24.1) / .3)), on = t >= GV; arm(-150, -12, lerp(-122, -122, up) + cold, lerp(8, -50, up), on ? PINK : null, lerp(.1, -.55, up));
  if (!on && up > .5) for (const [a, b] of [[-18, 20], [-20, 34], [46, 6], [49, 20]]) { const j = Math.sin(t * 30) * 2; ln(g, [[-122 + a + j, -50 + b], [-122 + a + 5 + j, -50 + b + 6], [-122 + a + j, -50 + b + 12]], '#5fb8ff', 3.5); }
  // head
  for (const s of [-1, 1]) at(g, hx + s * 17, hy - 40, s * .28 + sw * .05, 1, () => { for (const d of [-1, 1]) { bx(g, d * 4.5 - 4, -36, 8, 42, 3, '#e6b06c', 3); } bx(g, -8, -18, 16, 6, 2, '#c9cee8', 2); });
  fluff(g, hx, hy, 50, LV, .2, 5); const sad = t > 18.6 && t < GV, hap = joy > 0, bl = (t % 2.7) < .12;
  for (const s of [-1, 1]) { const ex = hx + 8 + s * 18, ey = hy - 8; if (hap) { g.strokeStyle = I; g.lineWidth = 6; g.beginPath(); g.arc(ex, ey + 4, 10, 3.45, 5.97); g.stroke(); } else if (bl) ln(g, [[ex - 10, ey], [ex + 10, ey]], I, 5); else { dot(g, ex, ey, 17, I); dot(g, ex, ey, 14, '#fff'); dot(g, ex + 4, ey + (sad ? 2 : 0), 8.5, I); dot(g, ex + 7, ey - 4, 3, '#fff'); if (sad) ln(g, [[ex - 11, ey - 20 - s * 4], [ex + 11, ey - 20 + s * 4]], I, 5); } dot(g, ex + s * 12, hy + 14, 7, 'rgba(255,110,150,.4)'); }
  g.fillStyle = I; g.strokeStyle = I; g.lineWidth = 5; g.beginPath(); if (hap) { g.arc(hx + 8, hy + 15, 13, 0, Math.PI); g.fill(); dot(g, hx + 8, hy + 23, 5, '#ff6b7d'); } else if (sad) { g.arc(hx + 8, hy + 30, 9, 3.6, 5.8); g.stroke(); } else { g.arc(hx + 8, hy + 14, 9, .4, 2.7); g.stroke(); }
  return { hip: [hx, hy], dir: 1, head: [8, -30] };
}
const bare = (g) => { ln(g, [[0, 0], [0, 28]], I, 21); ln(g, [[0, 0], [0, 28]], LV, 13); g.fillStyle = I; g.beginPath(); g.ellipse(8, 35, 23, 14, 0, 0, 7); g.fill(); g.fillStyle = LL; g.beginPath(); g.ellipse(8, 35, 19, 10, 0, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { dot(g, 18 + k * 6 - k * k, 29 + k * 6, 7.5, I); dot(g, 18 + k * 6 - k * k, 29 + k * 6, 5, '#ffb3cf'); } };

// ---------- Spiral's side ----------
const HX = 172, HY = -96, HR = 45;
const A = { x: [[0, -30], [B1, -30], [1.8, 58], [4.9, 58], [5.1, 40], [8.3, 40], [8.95, -48], [10.9, -48], [11.65, 88], [11.8, 88], [12.35, 58], [12.5, 58], [13.05, 18], [13.2, 18], [13.8, -30], [YK, -26], [14.85, HX]], y: [[B1, 0], [1.55, -36], [1.8, 0], [YK, 0], [14.55, -40], [14.85, HY + 82]],
  acts: [[0, 'brace', { dir: -1 }], [B1, 'blown', { dir: -1, blend: .06 }], [1.8, 'floor', { dir: -1, blend: .1 }], [2.75, 'onesock', { blend: .25 }], [3.1, 'freak'], [5, 'fling', { blend: .2 }], [8.3, 'walk', { dir: -1 }], [8.95, 'accuse'], [10.9, 'walk'], [11.65, 'taut'], [11.8, 'pull'], [13.8, 'taut'], [YK, 'dragged', { blend: .1 }]] };
function hatch(g, open) {
  dot(g, HX, HY, HR + 11, I); dot(g, HX, HY, HR + 6, '#c9cee8'); dot(g, HX, HY, HR, '#14102a'); for (let k = 0; k < 6; k++) { const a = k * 1.047 + .5; dot(g, HX + Math.cos(a) * (HR + 3), HY + Math.sin(a) * (HR + 3), 2.6, I); }
  const s = 1 - 1.75 * open; g.save(); g.translate(HX, HY - HR); g.scale(1, s); dot(g, 0, HR, HR, s > 0 ? '#9aa6dd' : '#7785c6'); g.strokeStyle = I; g.lineWidth = 4; g.beginPath(); g.arc(0, HR, HR, 0, 7); g.stroke(); for (const y of [-20, -4, 12, 28]) ln(g, [[-28, HR + y - 4], [28, HR + y - 4]], I, 5); g.restore();
}
function board(g, t) {                                                        // the investigation
  const k = clamp((t - 8.4) / .35), y = -346 - 150 * (1 - outBack(k)); if (t < 8.4) return; g.save(); g.translate(106, y); g.rotate(.02); bx(g, -112, 0, 212, 116, 6, '#d99c5e', 5); g.strokeStyle = '#8a5a3a'; g.lineWidth = 5; g.strokeRect(-109, 3, 206, 110);
  const ph = [[-72, 32], [-68, 84], [2, 26], [64, 36], [58, 86]]; ph.forEach(([x, q], i) => { if (i === 4 && t > 10.35) return; at(g, x, q, (hash(i) - .5) * .3, 1, () => { bx(g, -19, -20, 38, 40, 2, '#fff', 3); at(g, -6, -15, 0, .6, () => sock(g, ...(i === 0 ? PINK : SK[i + 1]))); }); });
  ln(g, [ph[0], [0, 72], ph[1]], '#e0304a', 3); ln(g, [ph[2], [0, 72], ph[3]], '#e0304a', 3); if (t < 10.35) ln(g, [[0, 72], ph[4]], '#e0304a', 3); ph.forEach(([x, q], i) => (i < 4 || t < 10.35) && dot(g, x, q - 16, 4, '#e0304a')); bx(g, -34, 56, 70, 34, 4, '#ffe27a', 3); txt(g, 'WHO?', 1, 74, '19px Bowl', '#e0304a'); g.restore();
}
function chain(g, t, f) {                                                     // knotted socks, pulled out of the wall
  const out = keys([[11.8, 0], [12.35, 60], [12.5, 60], [13.05, 130], [13.2, 130], [13.8, 230], [YK, 236], [14.8, 0]], t), h = hand(f), L = Math.hypot(HX - h[0], HY - h[1]), n = Math.ceil(L / 34) + 1, sag = t > 13.8 ? 2 : 14;
  g.save(); g.beginPath(); g.rect(-400, -400, 400 + HX + 8, 800); g.clip(); for (let k = n; k >= 0; k--) { const q = ((k + (out / 34) % 1 - 1) * 34) / L; if (q < 0 || q > 1.02) continue; const w = 1 - q, x = lerp(HX, h[0], q), y = lerp(HY, h[1], q) + Math.sin(q * 3.14) * sag; sk(g, k - Math.floor(out / 34) + 40, x, y, Math.atan2(h[1] - HY, h[0] - HX) - 1.57, .72); } g.restore();
  const m = Math.min(7, Math.floor(out / 32)); for (let k = 0; k < m; k++) sk(g, k + 3, h[0] - 14 - (k % 4) * 19 + k * 3, Math.min(-28, h[1] + 14 + k * 26), .5 + k, .72);
}
function top(g, t) {
  const zm = keys([[1.6, 1.65], [2.8, 1.65], [3.1, 1.72], [4.8, 1.72], [5.1, 1.65]], t, ease), k = (zm - 1.65) / .07, sh = t < B1 ? 5 : t < B1 + .5 ? 16 * (1 - (t - B1) * 2) : t > 11.8 && t < 14 ? 2 : t > YK && t < 14.7 ? 9 : 0;
  view(g, { x: 0, y: lerp(-150, -140, k), z: zm, sh }, t, () => {
    room(g, t, COOL); washer(g, -256, COOL, t, '3'); washer(g, -130, COOL, t, '4', { wild: t < B1 ? .6 + t * .4 : 0, open: t >= B1 }); board(g, t);
    const peek = Math.max(ease((t - 6.3) / .25) * (1 - ease((t - 8) / .25)), ease((t - 9.7) / .25)); hatch(g, peek);
    const a1 = ease((t - 6.5) / .5) * (1 - ease((t - 7.35) / .5)), a2 = ease((t - 9.85) / .35) * (1 - ease((t - 10.4) / .4)), got = t > 7.15; if (a2 > .01) fuzzyArm(g, HX, HY - 6, lerp(HX, 170, a2), lerp(HY - 6, -240, a2), t > 10.35 ? () => at(g, HX - 6, lerp(HY, -258, a2), .1, 1, () => { bx(g, -17, -18, 34, 36, 2, '#fff', 3); at(g, -6, -13, 0, .55, () => sock(g, ...SK[5])); }) : null);
    burstWash(g, t); if (a1 > .01) { const x = lerp(HX, 128, a1), y = lerp(HY + 6, -14, a1); fuzzyArm(g, HX, HY + 6, x, y, got ? () => sk(g, 0, x - 4, y, .3, .8) : null); } else if (t > 8 && t < 11.6) { }
    if (t > 11 && t < 11.85) sk(g, 9, HX - 6, HY + 14, .2, .8 * outBack((t - 11) / .2));
    const pull = t > 11.8, k = clamp((t - YK) / .45), s = lerp(1, .38, k * k); if (k >= 1) return; g.save(); if (k > 0) { g.beginPath(); g.rect(-400, -400, 400 + HX + 30 - 20 * k, 800); g.clip(); } g.translate(HX, HY); g.scale(s, s); g.translate(-HX, -HY);
    const mood = t < B1 ? 'panic' : t < 3 ? 'shock' : t < 4.9 ? 'panic' : t < 8.4 ? 'rage' : t < 11 ? 'panic' : t < 13.8 ? 'rage' : 'shock';
    const f = actor(g, A, SPIRAL, t, { mood, look: t > 9.6 && t < 10.9 ? .5 : 0, wet: t > B1 ? clamp((6 - t) / 3) : 0, noShadow: k > 0, near: t > 2.75 && t < 5 ? held(PINK) : null, far: t > 8.3 && t < 11.7 ? held(PINK, .8) : null });
    if (t > 1.6 && t < 5.05) onHead(g, f, () => at(g, -2, -34, -.08, 1.25, () => boxers(g, '#fff6e5'))); g.restore();
    if (t > 5 && t < 8.6) for (let k = 0; k < 11; k++) { const s = 5.05 + k * .3, u = (t - s) / .75; if (u < 0 || u > 1) continue; const d = k % 2 ? -1 : 1; at(g, 42 + d * 120 * u + d * 10, -110 - 300 * u * (1 - u) * 1.3 + 108 * u * u, k + u * 6 * d, .85, () => cloth(g, k + 1)); }
    if (pull) chain(g, t, f);
    bubble(g, f, 'STOP!', t, .12, 1.3, { s: 34, dx: 66, dy: -72, loud: true }); bubble(g, f, "WHERE'S THE|OTHER ONE?!", t, 3.15, 4.95, { s: 27, dx: -112, dy: -56, loud: true }); bubble(g, f, 'SOMEONE|TOOK IT.', t, 9, 10.85, { s: 27, dx: -92, dy: -78 });
  });
}
// ---------- Shrug's side ----------
const KID = { ...SHRUG, chip: '#ff5f8f', top: '#ff7a9c', topD: '#c94f72', pants: '#4a62b8', pantsD: '#364a92', skin: '#c98e66', hair: '#2a1d2b', socks: ['#ffd23e', '#4fb86a'] };
const B = { x: [[0, -28], [B1, -28], [1.8, 50], [4.9, 50], [5.4, 88]], y: [[B1, 0], [1.55, -36], [1.8, 0]], acts: [[0, 'lean', { dir: -1 }], [B1, 'blown', { dir: -1, blend: .06 }], [1.8, 'floor', { dir: -1, blend: .1 }], [2.75, 'onesock', { blend: .25 }], [4.85, 'walk'], [5.4, 'onesock'], [5.85, 'puppet'], [12.4, 'puppet', { dir: -1, blend: .1 }], [SP, 'blown', { dir: -1, blend: .06 }], [15.45, 'puppet', { dir: -1, blend: .3 }], [21, 'puppet', { dir: -1 }]] };
const crate = (g, x, y = 0) => { bx(g, x - 32, y - 29, 64, 27, 4, '#c98748'); for (const d of [-16, 0, 16]) ln(g, [[x + d, y - 27], [x + d, y - 4]], '#8a5a3a', 4); };
function kid(g, t, x, y) { const act = t < 7 ? 'sulk' : t < 12.4 ? 'giggle' : t < SP ? 'sulk' : 'arms', f = (g.save(), g.translate(x, y), g.scale(.62, .62), actor(g, { x: [[0, 0]], acts: [[0, act, { dir: -1 }]] }, KID, t + .7, { mood: t < 6.6 ? 'flat' : t < 7 ? 'shock' : t < 12.4 ? 'happy' : t < SP ? 'shock' : 'happy', noShadow: t < SP })); g.restore(); return f; }
const HO = [14, -142], hole = (s) => [[-88, 10], [-70, -52], [-34, -74], [10, -92], [56, -66], [84, -20], [92, 38], [58, 74], [20, 92], [-40, 84], [-78, 52]].map(([a, b]) => [HO[0] + a * s, HO[1] + b * s]);
function wallHole(g, t) {
  if (t < 12.05) return; const n = t < 12.8 ? 1 : t < 13.5 ? 2 : 3;
  if (t < SP) { const L = [[-30, -258], [-60, -224], [-60, -292], [0, -292]], sh = (a) => t > a && t < a + .3 ? Math.sin(t * 90) * 5 : 0, T0 = [12.8, 13.5, 13.5, 99];
    L.forEach(([x, y], k) => { if (k >= n + 1) return; const loose = t < T0[k]; g.fillStyle = I; rr(g, x - 2, y - 2, 63, 37, 4); g.fill(); g.fillStyle = loose ? '#f5b97a' : '#2a2148'; const j = loose ? Math.sin(t * 47 + k) * (n > 1 ? 2.2 : 1.4) + sh(12.1) : 0; rr(g, x + 3 + j, y + 3 + j * .5, 53, 27, 3); g.fill(); });
    if (t > 13) { const bl = (t % .9) < .08; for (const d of [-13, 13]) { if (bl) ln(g, [[d - 6, -241], [d + 6, -241]], LL, 3); else { dot(g, d, -241, 10, '#fff'); dot(g, d + 4, -241, 5, I); } } }
    const u = [12.1, 12.8, 13.5].map((a) => t - a).filter((v) => v > 0 && v < .7).pop(); if (u !== undefined) for (let k = 0; k < 7; k++) { g.globalAlpha = 1 - (u / .7) ** 3; bx(g, -10 + (hash(k) - .5) * 190 * u, -238 + 70 * (hash(k + 3) - .5) * u + 420 * u * u, k ? 11 : 40, k ? 8 : 24, 2, '#f5b97a', 3); } g.globalAlpha = 1; return; }
  const s = outBack((t - SP) / .18), H0 = hole(s), path = () => { g.beginPath(); H0.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); }; path(); g.lineWidth = 20; g.strokeStyle = I; g.stroke(); g.lineWidth = 11; g.strokeStyle = '#c9705a'; g.stroke(); g.save(); path(); g.clip(); g.fillStyle = lin(g, 0, -230, 0, -50, [[0, '#8593d4'], [1, '#a9b7ec']]); g.fillRect(-120, -260, 280, 260); g.fillStyle = COOL.dado; g.fillRect(-120, -92, 280, 60); at(g, 34, -56, 0, .55, () => washer(g, 0, COOL, t, '4', { open: 1 })); g.restore();
}
const bricks = (g, t) => { const q = t - SP; if (q < 0 || q > 1.6) return; for (let k = 0; k < 26; k++) { const a = hash(k) * 6.283, v = 120 + 330 * hash(k + 3), gy = 20 + 260 * hash(k + 7), x = HO[0] + Math.cos(a) * v * Math.min(q, .8), y = Math.min(gy, HO[1] + Math.sin(a) * v * q + 620 * q * q); g.globalAlpha = clamp((1.6 - q) / .4); at(g, x, y, k + (y < gy ? q * 8 : 0), 1.2, () => bx(g, -14, -7, 28, 14, 2, k % 3 ? '#c9705a' : '#e39a7e', 3)); } g.globalAlpha = 1; for (let k = 0; k < 16; k++) { const a = k * .39, u = q / .8; if (u > 1) break; g.globalAlpha = .8 * (1 - u); dot(g, HO[0] + Math.cos(a) * 190 * u ** .5, HO[1] + Math.sin(a) * 150 * u ** .5, 30 + 26 * u, '#fff3da'); } g.globalAlpha = 1; };
const SOX = Array.from({ length: 74 }, (_, k) => ({ k, x: (hash(k + 11) - .5) * 446, y: k < 26 ? 6 + 26 * hash(k + 40) : 165 + 160 * hash(k + 40), T: .55 + .75 * hash(k + 5), h: 130 + 260 * hash(k + 9), d: hash(k + 2) * .35 }));
const flood = (g, t, front) => SOX.forEach((s) => { if ((s.y > 100) !== front) return; const u = clamp((t - SP - s.d) / s.T); if (t < SP + s.d) return; const z = front ? 1.35 : .85, land = u >= 1 ? 1 : 0; sk(g, s.k, lerp(HO[0], s.x, u), lerp(HO[1], s.y, u) - s.h * 4 * u * (1 - u), (hash(s.k) - .5) * 5 + (1 - u) * 7 * (land ? 0 : 1), (s.k % 2 ? 1 : -1) * lerp(.8, z, u)); });
function lowerSet(g, t) { room(g, t, WARM); bx(g, 160, -262, 64, 64, 32, '#fff6e5'); const a = t * .8; ln(g, [[192, -230], [192 + Math.sin(a) * 20, -230 - Math.cos(a) * 20]], I, 4); ln(g, [[192, -230], [192 + 13, -224]], I, 5); washer(g, -256, WARM, t, '3'); washer(g, -130, WARM, t, '4', { wild: t < B1 ? .6 + t * .4 : 0, open: t >= B1 }); wallHole(g, t); }
const biting = (t) => ease((t - 9.3) / .22) * (1 - ease((t - 11.75) / .22)), chomp = (t) => Math.max(0, Math.sin((t - 9.6) * 8)) ;
const shrugMood = (t) => t < B1 ? 'calm' : t < 2.7 ? 'shock' : t < 5.8 ? 'calm' : t > 9.6 && t < 10.9 ? 'shock' : t < 12.4 ? 'happy' : t < 16 ? 'shock' : t < 18.8 ? 'calm' : t < 21 ? 'sad' : t < GV ? 'calm' : 'happy';
const shrugHand = (t) => t < 2.75 ? null : t < 5.85 ? held(TEAL) : (g) => puppet(g, t, { talk: (t > 6.7 && t < 8.4) || (t > 26.5 && t < 27.7), big: (t > 12.5 && t < 17) || (t > 26.1 && t < 26.5) ? .7 : t > 27.7 ? .9 : t > 8.6 && t < 12 ? .5 + .5 * Math.sin(t * 5) : 0, away: t > 14 && t < 15 ? .5 : 0, bite: biting(t), ...(t > 9.3 && t < 12 ? { big: chomp(t) } : {}) });
function bottom(g, t) {
  const zm = keys([[1.6, 1.65], [2.8, 1.65], [3.1, 1.72], [4.8, 1.72], [5.1, 1.65]], t, ease), k = (zm - 1.65) / .07, sh = t < B1 ? 5 : t < B1 + .5 ? 16 * (1 - (t - B1) * 2) : [12.1, 12.8, 13.5].some((a) => t > a && t < a + .3) ? 7 : t > YK ? 5 : 0;
  view(g, { x: 0, y: lerp(-150, -140, k), z: zm, sh }, t, () => {
    lowerSet(g, t); burstWash(g, t, clamp((t - 6) / 1.5)); crate(g, 194); kid(g, t, 194, 0);
    const f = actor(g, B, SHRUG, t, { mood: shrugMood(t), wet: t > B1 ? clamp((6 - t) / 3) : 0, near: shrugHand(t) });
    if (t > 1.6 && t < 5.05) onHead(g, f, () => at(g, 0, -38, .1, 1.2, () => towel(g, '#7ccf9a')));
    bubble(g, f, 'Huh. One.', t, 3.7, 4.85, { s: 30, dx: -96, dy: -56 }); const h = hand(f); bubble(g, { hip: h, dir: 1, head: [10, -60] }, "Hi. I'm single.", t, 6.7, 8.5, { s: 29, dx: -46, dy: -46 });
  });
}
// ---------- one picture ----------
const S = { x: [[SP, HO[0]], [15.6, -42]], y: [[SP, HO[1] + 60], [15.2, HO[1] - 40], [15.6, 0]], acts: [[0, 'fall', { dir: -1 }], [15.6, 'floor', { dir: -1, blend: .1 }], [16.6, 'idle', { dir: -1, blend: .3 }], [17, 'accuse', { dir: -1, blend: .1 }], [18.7, 'onesock', { dir: -1, blend: .25 }], [21, 'ponder', { dir: -1, blend: .3 }], [23.1, 'give', { dir: -1, blend: .1 }], [24, 'chuckle', { dir: -1, blend: .25 }], [25.1, 'idle', { dir: 1, blend: .25 }], [28, 'chuckle', { dir: -1, blend: .2 }]] };
function merged(g, t) {
  const k = ease((t - SP) / .55), z = keys([[SP, 1.65], [15.6, 1.88], [18.7, 1.88], [19.2, 1.95], [23.2, 1.95], [24, 1.88]], t, ease), q = (z - 1.88) / .07, c = t < 18.7 ? 0 : clamp(q);
  view(g, { x: lerp(8 * k, 0, c), y: lerp(lerp(-150, -46, k), -60, c), z, sh: t < SP + .7 ? 20 * (1 - (t - SP) / .7) : 0 }, t, () => {
    lowerSet(g, t); flood(g, t, false); const hid = t < 24.25;
    if (hid) { const j = Math.sin(t * 41) * (t < 19 ? 1.6 : .5), dy = -clamp((15.25 - t) / .25) * 70; for (const [d, c] of [[-13, KID.socks[0]], [13, KID.socks[1]]]) { ln(g, [[196 + d, -18], [196 + d, -4]], I, 19); ln(g, [[196 + d, -18], [196 + d, -6]], c, 11); bx(g, 186 + d, -7, 18, 7, 3, '#fff6e5', 3); } g.save(); g.translate(196 + j, -14 + dy); g.beginPath(); g.moveTo(-42, 0); g.lineTo(-33, -72); g.lineTo(33, -72); g.lineTo(42, 0); g.closePath(); g.lineWidth = 9; g.strokeStyle = I; g.stroke(); g.fillStyle = '#63c9e8'; g.fill(); g.fillStyle = '#2f7fa6'; for (let r = 0; r < 3; r++) for (let x = -2; x < 3; x++) { rr(g, x * 14 - 4, -60 + r * 17, 8, 10, 3); g.fill(); } if (t > 16.2) for (const d of [-7, 7]) { dot(g, d, -20, 6.5, '#fff'); dot(g, d - 2, -20, 3, I); } bx(g, -45, -7, 90, 9, 4, '#8bdcf5', 3); g.restore(); }
    else { const u = clamp((t - 24.25) / .3); at(g, lerp(196, 244, u), lerp(-20, -14, u) - 420 * u * (1 - u), u * 3.1416, .62, () => { poly(g, '#63c9e8', () => [[-42, 30], [-33, -40], [33, -40], [42, 30]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p))); g.fillStyle = '#2f7fa6'; for (let r = 0; r < 3; r++) for (let x = -2; x < 3; x++) { rr(g, x * 13 - 4, -30 + r * 17, 8, 10, 3); g.fill(); } bx(g, -46, 24, 92, 9, 4, '#8bdcf5', 3); }); kid(g, t, 192, -Math.abs(Math.sin(t * 8)) * 10 * clamp((26.4 - t) * 2)); }
    const C = { ...B, x: [[SP, 88], [15.35, 104]] }; const f = actor(g, C, SHRUG, t, { mood: shrugMood(t), look: .3, near: shrugHand(t) });
    const out = clamp((t - SP) / .5), sc = lerp(.35, 1, outBack(out)); let e;
    const sp = () => { const mood = t < 16.6 ? 'shock' : t < 18.7 ? 'rage' : t < 20.6 ? 'shock' : t < 21.8 ? 'sad' : t < 23.1 ? 'flat' : t < 24 ? 'calm' : 'happy'; return actor(g, S, SPIRAL, t, { mood, look: .3, noShadow: t < 15.6, near: t > 18.6 && t < GV ? held(PINK, .9) : null, far: t > 16.6 && t <= 18.6 ? held(PINK, .85) : null }); };
    const s = sp(); g.save(); g.translate(lerp(HO[0], 0, ease(out)), lerp(HO[1], 0, ease(out))); g.scale(sc, sc); e = crawler(g, t); g.restore();
    if (t > GV && t < GV + .6) { const u = (t - GV) / .6; for (let k = 0; k < 9; k++) { const a = k * .698; ln(g, [[-112 + Math.cos(a) * (26 + 40 * u), -32 + Math.sin(a) * (26 + 40 * u)], [-112 + Math.cos(a) * (38 + 58 * u), -32 + Math.sin(a) * (38 + 58 * u)]], '#ffd23e', 7 * (1 - u) + 1); } }
    if (t > 24.4 && t < 26.4) for (let k = 0; k < 4; k++) { const u = ((t - 24.4) * .7 + k / 4) % 1; g.globalAlpha = Math.min(1, 3 * (1 - u)) * clamp((26.4 - t) * 3); at(g, -100 + Math.sin(k * 2 + t * 2) * 22 + k * 10, -205 - 70 * u, 0, .55 + .3 * hash(k), () => poly(g, '#ff5f8f', () => { g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -14, -26, 0, -10); g.bezierCurveTo(14, -26, 30, -6, 0, 14); })); g.globalAlpha = 1; }
    flood(g, t, true); bricks(g, t);
    bubble(g, e, '...Hi.', t, 16.1, 17.05, { s: 32, dx: 20, dy: -74 }); bubble(g, s, 'SOCK THIEF!', t, 17.1, 18.6, { s: 36, dx: 20, dy: -92, loud: true }); bubble(g, e, "This one's|cold.", t, 19, 20.9, { s: 28, dx: 12, dy: -122 }); bubble(g, s, '...Fine.', t, 21.9, 23.1, { s: 31, dx: 16, dy: -92 }); bubble(g, f, 'You were right.', t, 24.95, 26.3, { s: 29, dx: -4, dy: -90 });
    const h = hand(f); bubble(g, { hip: h, dir: 1, head: [-10, -60] }, 'BROTHER?!', t, 26.5, 28.1, { s: 35, dx: 14, dy: -72, loud: true });
  }, 540, lerp(1285, 1010, k));
}
const panel = (g, y, h, fn, t) => { g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); if (globalThis.AUDIT) AUDIT.clip = [0, y, W, h]; g.translate(0, y + h * .5 - 960 + 14); fn(g, t); g.restore(); if (globalThis.AUDIT) AUDIT.clip = null; };
const chip = (g, y, Q) => { g.save(); g.font = '38px Bowl'; g.textBaseline = 'middle'; g.textAlign = 'left'; const w = g.measureText(Q.name).width + 44; g.fillStyle = I; rr(g, 130, y + 16, w, 58, 14); g.fill(); g.fillStyle = Q.chip; g.fillText(Q.name, 152, y + 47); g.restore(); };
export function draw(g, t) {
  g.fillStyle = I; g.fillRect(0, 0, W, H); const Y = 296, HH = 642, m = ease((t - SP) / .3);
  if (t < SP + .3) { panel(g, Y, HH, top, Math.min(t, SP - .01)); if (t < SP) panel(g, Y + HH + 12, HH, bottom, t); chip(g, Y, SPIRAL); if (t < SP) chip(g, Y + HH + 12, SHRUG); g.save(); g.font = '74px Bowl'; g.textBaseline = 'middle'; const a = 'SAME WASH.', b = ' ONE SOCK GONE.', s = Math.min(1, 772 / g.measureText(a + b).width); g.translate(540, 252); g.scale(s, s); const wa = g.measureText(a).width, wb = g.measureText(b).width; g.textAlign = 'left'; g.fillStyle = '#fff6e5'; g.fillText(a, -(wa + wb) / 2, 0); g.fillStyle = '#ffc22e'; g.fillText(b, -(wa + wb) / 2 + wa, 0); g.restore(); }
  if (t >= SP) { g.save(); const y0 = lerp(950, 0, m), y1 = lerp(1592, 1920, m); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); merged(g, t); g.restore(); }
  if (t > EC) { fade(g, .78 * ease((t - EC) / .35), '20,16,44'); const L = [['YOU LOST', 480, 110, '#fff6e5', EC + .05], ['A SOCK.', 640, 160, '#8f9cff', EC + .35], ['SOMEBODY', 870, 110, '#fff6e5', 31.1], ['GOT WARM.', 1025, 150, '#ffb03c', 31.4]]; for (const [x, y, s, col, a] of L) pop(g, x, t, a, 99, { y, s, col, font: 'Bowl', ink: I });
    if (t > 32.7) { g.globalAlpha = clamp((t - 32.7) / .2); g.font = '800 62px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8e2ff'; g.fillText('How many socks have you lost?', 540, 1270); g.globalAlpha = 1; subscribe(g, t, 33.1, 1410); } }
}
