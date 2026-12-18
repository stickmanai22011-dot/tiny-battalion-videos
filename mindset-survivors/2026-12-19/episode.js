// EPISODE: Who Wakes the Dragon? Four mindsets sneak past a sleeping dragon in a cave of gold.
import { ACT, figureAt, drawFigure, pt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { W, H, mixc, lin, rad } from '../src/util.js';
export const FORMAT = 'lanes', SONG = { file: 'funk', drop: 16.0, songDrop: 23.25 };
export const DUR = 27;
export const TITLE = ['WHO WAKES', 'THE DRAGON?'];
export const END = 2500, START = 190, LANE_H = 300, PITCH = 307, TOP = 355, LK = 300 / 372, hazardX = () => START;
const h = 372, DX = 1080, FLY = 16, PANO = 18.15, GRAB = 17.2;

// ---------- new poses ----------
const S1 = (p) => Math.sin(2 * Math.PI * p), K1 = (p) => Math.max(0, Math.cos(2 * Math.PI * p));
const P = (lean, th, kn, sh, el, o = {}) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o });
ACT.sneak = (tl, d) => { const p = d / 135; return P(20, [20 + 34 * S1(p), 20 + 34 * S1(p + .5)], [22 + 74 * K1(p), 22 + 74 * K1(p + .5)], [46 + 12 * S1(p), 30 - 12 * S1(p)], [92, 98], { nod: -10 }); };
ACT.freeze = (tl, d, t) => P(8 + Math.sin(t * 9) * 1.5, [66 + Math.sin(t * 11) * 2, -3], [84, 3], [86 + Math.sin(t * 10) * 6, -72 - Math.sin(t * 10) * 6], [30, -30], { nod: 4 });
ACT.lunge = () => P(38, [76, -42], [70, 14], [98, -60], [4, -20], { nod: -18 });
ACT.lower2 = (tl) => { const k = ease(tl / .5); return P(lerp(38, 44, k), [76, -42], [70, 14], [lerp(98, 60, k), -50], [4, -20], { nod: -8 }); };
ACT.sackrun = (tl, d) => { const a = ACT.run(tl, d); return { ...a, sh: [-28, a.sh[1]], el: [130, 88] }; };
ACT.sackstand = (tl, d, t) => P(4 + Math.sin(t * 7) * 2, [10, -10], [6, 6], [-24, 24], [128, 30], { nod: Math.sin(t * 5) * 3 });
ACT.haul = (tl, d, t) => { const p = d / 70; return P(44 + 4 * Math.sin(t * 8), [34 + 26 * S1(p), -8 + 26 * S1(p + .5)], [34 + 30 * K1(p), 16 + 30 * K1(p + .5)], [-62, -70], [-6, -4], { nod: -22 }); };
ACT.slump = (tl, d, t) => P(-20, [112, 88], [58, 2], [40, -30], [40, -10], { nod: 26 + Math.sin(t * 3) * 3, anchor: 'seat' });
ACT.ride = (tl, d, t) => P(10, [64, 58], [78, 70], [158 + 12 * Math.sin(t * 9), 140 + 12 * Math.sin(t * 9 + 1)], [10, 14], { nod: -14, anchor: 'bench' });
ACT.pump = (tl, d, t) => { const q = Math.abs(Math.sin(t * 8)); return P(-6, [12, -12], [10 + 14 * q, 10 + 14 * q], [150 + 20 * q, 130 + 20 * q], [40 * (1 - q), 40 * (1 - q)], { nod: -14, lift: 14 * q }); };

// Discipline moves only while the dragon snores
const SNORE = [[-.7, .45], [.85, 2.0], [2.5, 3.7], [5.25, 6.45], [6.9, 8.1], [8.5, 9.7], [10.1, 11.0], [12.9, 14.1], [14.6, 15.8], [16.2, 17.4]];
const snore = (t) => { for (const [a, b] of SNORE) if (t >= a && t <= b) return Math.sin(Math.PI * (t - a) / (b - a)); return 0; };

export const CAST = [
  { name: 'EGO', col: '#b58cff', dark: '#7a55c9', gear: 'crown',
    x: [[.1, 190], [3.6, 430]],
    acts: [[0, 'strut'], [3.6, 'crossed', { dir: -1 }], [4.9, 'flex', { dir: -1 }]],
    cam: [[0, 1, 0, 430], [.6, 1, 0, 430], [3.6, 1.1, 0, 110], [6.2, 1.1, 0, 110], [7.0, 1.0, 0, 170], [9, 1.0, 0, 170]] },
  { name: 'OBSESSION', col: '#ff3d5e', dark: '#b01c3d',
    x: [[.35, 190], [.7, 250], [4.6, 1900], [5.05, 1920], [6.4, 2450], [7.5, 2450], [8.7, 1990], [9.1, 1990], [10.2, 2450], [11.1, 2450], [12.2, 2010], [12.8, 2010], [15.4, 2190], [16, 2196], [17.25, 2196], [18.1, 2480]],
    acts: [[0, 'ready'], [.35, 'sprint'], [4.6, 'place', { blend: .1 }], [5.05, 'sackrun'], [6.4, 'sackstand'], [7.5, 'sackrun', { dir: -1 }], [8.7, 'place', { dir: -1, blend: .1 }], [9.1, 'sackrun'], [10.2, 'sackstand'], [11.1, 'sackrun', { dir: -1 }], [12.2, 'place', { dir: -1, blend: .1 }], [12.8, 'haul']],
    cam: [[0, 1, 0, 430], [.5, 1, 0, 430], [1.6, 1, 0, 120], [4.4, 1, 0, 80], [6.4, 1.05, 0, -60], [7.5, 1.05, 0, -60], [8.7, 1.05, 0, 60], [10.2, 1.05, 0, -60], [11.1, 1.05, 0, -60], [12.3, 1.0, 0, 0], [13, 1.0, 0, -60], [16, 1.0, 0, -60], [16.6, 1.0, 0, 0]] },
  { name: 'DISCIPLINE', col: '#37c8ff', dark: '#1779b8', gear: 'pack',
    x: [[.1, 190], [.45, 226], [.85, 226], [2.0, 350], [2.5, 350], [3.7, 480], [5.25, 480], [6.45, 740], [6.9, 740], [8.1, 1000], [8.5, 1000], [9.7, 1260], [10.1, 1260], [11.0, 1470], [11.4, 1470], [11.6, 1500], [12.9, 1500], [16.6, 2380], [17.15, 2380], [17.6, 2510]],
    acts: [[0, 'sneak'], [3.78, 'freeze', { blend: .08 }], [5.2, 'sneak'], [11.4, 'lunge', { blend: .14 }], [12.25, 'lower2'], [12.9, 'sneak'], [16.65, 'up'], [17.15, 'walk'], [17.65, 'up']],
    cam: [[0, 1, 0, 430], [2, 1, 0, 330], [3.7, 1.15, 0, 130], [3.85, 1.4, 0, 90], [5.0, 1.4, 0, 90], [5.6, 1, 0, 100], [11.0, 1, 0, 60], [11.2, 1.4, 0, 60], [12.7, 1.4, 0, 60], [13.2, 1, 0, 60], [16.2, 1, 0, -60], [99, 1, 0, -90]] },
  { name: 'MOTIVATION', col: '#ffb020', dark: '#c47508', gear: 'band',
    x: [[.3, 190], [1.55, 380], [15.1, 380], [15.65, 930], [16.05, 930], [17.4, 2500]],
    y: [[15.1, 0], [15.36, -175], [15.65, -152]],
    acts: [[0, 'cheer'], [.75, 'sprint'], [1.55, 'ready', { blend: .1 }], [2.3, 'kneel', { blend: .1 }], [3.7, 'slump', { blend: .25 }], [11.5, 'idle', { blend: .3 }], [11.9, 'pump'], [13.35, 'idle'], [14.3, 'pump'], [15.1, 'leap', { blend: .1 }], [15.65, 'ride', { blend: .12 }]],
    energy: [[0, 1], [2.7, 1], [3.1, .05], [9.8, .05], [11.6, 1]],
    cam: [[0, 1, 0, 430], [.6, 1, 0, 430], [1.6, 1.12, 0, 240], [4, 1.12, 0, 240], [4.8, 1.15, 0, 220], [11.1, 1.15, 0, 220], [11.9, .78, 0, 470], [15.1, .78, 0, 500], [15.75, .78, 0, 90]] },
];
CAST[3].camFix = [[16, 1020]]; CAST[1].camFix = [[17.2, 2196]]; CAST[1].trail = [[.8, 4.4, 4, .12]];

export const SAY = [
  [3, .18, 1.5, "LET'S GOOO!", 46], [0, 1.75, 3.3, 'He knows me.', 34], [2, 2.3, 3.7, 'Step when he snores.', 33],
  [3, 4.9, 6.4, '...I quit.', 34], [0, 4.95, 6.1, 'Big fan?', 34], [1, 6.5, 7.45, 'One more.', 34],
  [0, 9.3, 11.0, "I'm his favourite.", 34], [1, 10.25, 11.1, 'ONE more.', 38], [3, 9.8, 11.15, "You can't fly?", 34],
  [1, 13.7, 15.4, "I can't let go!", 34], [3, 14.35, 15.1, 'YES YOU CAN!', 42], [0, 14.2, 15.8, '...help.', 34],
];
export const RANK = [[0, 8.45, 'OUT'], [3, 16.9, '1ST'], [1, 17.3, 'SAVED'], [2, 17.6, '2ND']];
export const SIGNS = ['z', 'DAY 1'];
export const SHOTS = [['hook', 0, 'one shouts, four dragons snore'], ['roar', 1.7, 'motivation wakes his'], ['sneak', 3.8, 'eye opens on discipline'], ['greed', 5.5, 'ego gets picked up, obsession goes back'], ['metoo', 8.4, 'the dragon gave up too'],
  ['coin', 11, 'the falling coin'], ['try', 12.4, 'first flap fails'], ['fly', 16, 'the dragon breaks the lanes'], ['pano', PANO, 'open sky'], ['line', 22.2, 'lesson + question']];
const steps = (a, b, every, gain) => { const r = []; for (let t = a; t < b; t += every) r.push({ t, type: 'step', gain }); return r; };
export const CUES = [
  { t: .2, type: 'pop' }, ...steps(.5, 4.5, .27, .5), ...steps(5.1, 6.4, .28, .4), ...steps(7.5, 8.7, .28, .4), ...steps(9.1, 10.2, .28, .4), ...steps(11.1, 12.2, .28, .4), ...steps(13, 16.5, .36, .3),
  { t: 1.72, type: 'record', gain: .8 }, { t: 1.95, type: 'heart' }, { t: 2.5, type: 'thunder', gain: .7 }, { t: 2.55, type: 'slide', dur: 1.2, gain: 1.2 }, { t: 3.85, type: 'thud', gain: .4 },
  { t: 3.82, type: 'pop' }, { t: 4.1, type: 'heart' }, { t: 4.6, type: 'heart' }, { t: 4.75, type: 'ding', gain: .6 }, { t: 5.75, type: 'pop', gain: .8 }, { t: 6.5, type: 'rumble', dur: 1.5, gain: .8 },
  { t: 7.4, type: 'whoosh' }, { t: 7.58, type: 'thud' }, { t: 8.4, type: 'whoosh', gain: .6 }, { t: 8.5, type: 'pop' }, { t: 8.9, type: 'ding', gain: .6 },
  { t: 11.1, type: 'ding', gain: .8 }, { t: 11.4, type: 'whoosh', gain: .7 }, { t: 11.72, type: 'grab' }, { t: 12.35, type: 'ding', gain: .5 },
  { t: 12.45, type: 'whoosh' }, { t: 12.75, type: 'whoosh' }, { t: 13.2, type: 'boom', gain: .6 }, { t: 12.95, type: 'rumble', dur: 1.2, gain: .6 }, { t: 13.55, type: 'slide', dur: .4 }, { t: 13.75, type: 'splash', gain: .4 },
  { t: 15.1, type: 'whoosh' }, { t: 15.65, type: 'thud', gain: .5 }, { t: 16, type: 'boom' }, { t: 16.3, type: 'whoosh' }, { t: 16.75, type: 'whoosh' }, { t: GRAB, type: 'grab' }, { t: 17.3, type: 'slide', dur: .8, gain: 1.1 }, { t: 17.5, type: 'whoosh' }, { t: 17.6, type: 'ding' },
  { t: PANO, type: 'boom', gain: .7 }, { t: 18.9, type: 'whoosh', gain: .6 }, { t: 19.7, type: 'whoosh', gain: .6 }, { t: 20.4, type: 'pop' }, { t: 21.0, type: 'whoosh', gain: .6 }, { t: 22.3, type: 'boom', gain: .6 }, { t: 23.2, type: 'boom', gain: .9 }, { t: 24.45, type: 'pop' },
];
export const LINE = [['DISCIPLINE', 640, 182, '#37c8ff', 22.3], ['WALKED OUT.', 806, 112, '#fff', 22.55], ['MOTIVATION', 1020, 168, '#ffb020', 23.2], ['TOOK OFF.', 1186, 124, '#fff', 23.45]], ASK = ['What are you starting today?', 24.1];

// ---------- dragon (drawn facing right, origin on the ground under the belly) ----------
const INK = '#06120f', SKIN = '#2fa36b', DARK = '#1c6d4c', BELLY = '#cfe08a', HORN = '#f6e3b0';
const bez = (p, k) => { const q = 1 - k; return [0, 1].map((i) => q * q * q * p[0][i] + 3 * q * q * k * p[1][i] + 3 * q * k * k * p[2][i] + k * k * k * p[3][i]); };
const blob = (g, p, rf, grow, col, dx = 0, dy = 0) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 34; i++) { const k = i / 34, [x, y] = bez(p, k), r = rf(k) + grow; g.moveTo(x + dx + r, y + dy); g.arc(x + dx, y + dy, Math.max(.1, r), 0, 7); } g.fill(); };
function dhead(g, { eye = 0, jaw = 0, t = 0, look = 0, happy = 0, sad = 0 }) {
  const path = (f) => { g.beginPath(); f(); g.closePath(); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fill(); };
  for (const q of [[-14, .8], [0, 1]]) { g.fillStyle = q[1] < 1 ? '#c9b27c' : HORN; path(() => { g.moveTo(-34 + q[0], -30); g.quadraticCurveTo(-60 + q[0], -62, -96 + q[0], -62 * q[1] - 6); g.quadraticCurveTo(-66 + q[0], -36, -10 + q[0], -44); }); }
  g.save(); g.translate(0, 18); g.rotate(jaw * .62); g.fillStyle = DARK; path(() => { g.moveTo(-18, -6); g.lineTo(98, -2); g.quadraticCurveTo(118, 8, 98, 20); g.lineTo(0, 26); g.quadraticCurveTo(-30, 18, -18, -6); });
  if (jaw > .15) { g.fillStyle = '#ff7f92'; g.beginPath(); g.ellipse(44, 0, 40, 8, .05, 0, 7); g.fill(); g.fillStyle = '#fff'; for (const x of [70, 88]) { g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x, -13); g.lineTo(x + 6, 0); g.fill(); } } g.restore();
  g.fillStyle = SKIN; path(() => { g.moveTo(-48, 2); g.bezierCurveTo(-52, -44, -8, -60, 24, -46); g.bezierCurveTo(44, -36, 60, -26, 92, -30); g.bezierCurveTo(124, -32, 134, -4, 120, 14); g.lineTo(34, 20); g.bezierCurveTo(6, 40, -40, 34, -48, 2); });
  g.fillStyle = 'rgba(255,255,220,.22)'; g.beginPath(); g.ellipse(2, -38, 30, 7, -.06, 0, 7); g.fill();
  if (jaw > .15) { g.fillStyle = '#fff'; for (const x of [62, 82, 102]) { g.beginPath(); g.moveTo(x - 7, 15); g.lineTo(x, 31); g.lineTo(x + 7, 14); g.fill(); } } else { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(118, 15); g.quadraticCurveTo(70, 26 + happy * 4 - sad * 12, 26, 14 - happy * 10 + sad * 6); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.ellipse(106, -14, 6, 4, -.4, 0, 7); g.fill();
  if (eye > .06) { const R = 20; g.save(); g.beginPath(); g.ellipse(22, -18, R, R * Math.min(1, eye), 0, 0, 7); g.fillStyle = '#fff6c4'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.clip(); g.fillStyle = INK; g.beginPath(); g.ellipse(27 + look * 5, -17 + sad * 5, 7 + sad * 4 + happy * 4, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(24 + look * 5, -23 + sad * 5, 3.6, 0, 7); g.fill(); g.restore();
    if (sad) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -34); g.lineTo(38, -44); g.stroke(); } }
  else { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(22, -24, 17, .35, 2.8); g.stroke(); }
}
function wing(g, x, y, open, flap, col, line) {                         // flap 1 = up, -1 = down
  g.save(); g.translate(x, y); const s = lerp(.5, 1, open); g.rotate(lerp(-1.25, -.05, open)); g.scale(s, s * lerp(1, Math.abs(flap) < .18 ? .18 * (flap < 0 ? -1 : 1) : flap, open));
  const F = [[12, -230], [-96, -214], [-178, -150], [-214, -62]];
  g.beginPath(); g.moveTo(16, 0); g.lineTo(...F[0]); for (let i = 1; i < 4; i++) g.quadraticCurveTo((F[i][0] + F[i - 1][0]) * .42, (F[i][1] + F[i - 1][1]) * .42, ...F[i]); g.quadraticCurveTo(-110, -30, -56, 6); g.closePath();
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(); g.fill(); g.strokeStyle = line; g.lineWidth = 7; g.lineCap = 'round'; for (const f of F) { g.beginPath(); g.moveTo(0, -4); g.lineTo(f[0] * .96, f[1] * .96); g.stroke(); } g.restore();
}
function leg(g, x, y, fly, col, t, k) {
  g.save(); g.translate(x, y); g.rotate(fly ? .5 + Math.sin(t * 5 + k) * .12 : 0); const L = fly ? 62 : -y - 8;
  for (const [w, c] of [[54, INK], [42, col]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, Math.max(2, L - 14)); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.ellipse(10, L - 8, 38, 17, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(10, L - 9, 33, 12, 0, 0, 7); g.fill();
  g.fillStyle = HORN; for (const q of [26, 36]) { g.beginPath(); g.arc(q, L - 5, 5, 0, 7); g.fill(); } g.restore();
}
export function dragon(g, o) {
  const { by = -88, head = [400, -46, 0], open = 0, flap = 1, fly = 0, t = 0, breath = 0 } = o, B = by - breath * 7;
  const tw = fly ? Math.sin(t * 6) * 34 : Math.sin(t * 1.2) * 4;
  const body = [[-200, B + 24], [-90, B - 22], [90, B - 26], [200, B + 6]], bR = (k) => 60 + 34 * Math.sin(Math.PI * Math.min(1, k * 1.05)) + breath * 5;
  const tail = fly ? [[-200, B + 24], [-310, B + 50], [-390, B - 30 + tw], [-480, B + tw * 1.4]] : [[-200, B + 24], [-320, B + 70], [-430, -22], [-540, -18 + tw]], tR = (k) => lerp(58, 7, Math.pow(k, .8));
  const hx = head[0], hy = head[1], neck = [[180, B + 4], [lerp(260, 290, fly), B - 10 + (hy > -90 ? 30 : 0)], [hx - 90, hy + (hy > -90 ? 4 : 40)], [hx - 22, hy + 4]], nR = (k) => lerp(58, 36, k);
  wing(g, 62, B - 62, open, flap, '#14543c', '#0f4030'); leg(g, -110, B + 50, fly, DARK, t, 2); leg(g, 150, B + 50, fly, DARK, t, 1);
  g.fillStyle = HORN; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
  for (const [p, r, n] of [[tail, tR, 7], [body, bR, 6], [neck, nR, 4]]) for (let i = 0; i < n; i++) { const k = (i + .5) / n, a = bez(p, k), q = bez(p, Math.min(1, k + .03)), A = Math.atan2(q[1] - a[1], q[0] - a[0]), R = r(k), s = p === tail ? lerp(19, 8, k) : 19; g.save(); g.translate(...a); g.rotate(A); g.beginPath(); g.moveTo(-s, -R + 4); g.lineTo(-s * .5, -R - s * 1.35); g.lineTo(s, -R + 4); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  const T = [[tail, tR], [body, bR], [neck, nR]];
  T.forEach(([p, r]) => blob(g, p, r, 5, INK)); T.forEach(([p, r]) => blob(g, p, r, 0, SKIN));
  g.save(); g.beginPath(); for (const [p, r] of T.slice(1)) for (let i = 0; i <= 34; i++) { const [x, y] = bez(p, i / 34), R = r(i / 34); g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.clip(); blob(g, body, (k) => bR(k) * .62, 0, BELLY, 0, 52); blob(g, neck, (k) => nR(k) * .55, 0, BELLY, 10, 28); g.restore();
  g.fillStyle = 'rgba(14,80,54,.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-190 + i * 44, B - 34 + hash(i) * 30, 9 + hash(i + 3) * 7, 6, 0, 0, 7); g.fill(); }
  leg(g, -150, B + 56, fly, SKIN, t, 0); leg(g, 110, B + 56, fly, SKIN, t, 3);
  wing(g, 30, B - 52, open, flap, '#e08a4a', '#8d4a2a');
  g.save(); g.translate(hx, hy); g.rotate(head[2] || 0); g.scale(1.12, 1.12); dhead(g, o); g.restore();
}
function zed(g, t, x, y) { g.fillStyle = '#d7fff0'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; g.globalAlpha = .9 * Math.sin(Math.PI * k); g.font = `italic 800 ${20 + 26 * k}px BC`; g.fillText('z', x + 40 * k + Math.sin(t * 2 + i) * 8, y - 78 * k); } g.globalAlpha = 1; }
function puff(g, t, x, y) { const s = snore(t); if (s < .05) return; for (let i = 0; i < 6; i++) { const k = (t * 1.5 + i / 6) % 1; g.globalAlpha = s * (1 - k) * .85; g.fillStyle = ['#fff1b0', '#ffb347', '#ff7a3c'][i % 3]; g.beginPath(); g.arc(x - 12 - 46 * k, y - 8 - 66 * k * k, (4 + 13 * k) * s + 1, 0, 7); g.fill(); } g.globalAlpha = 1; }
function fire(g, x0, y0, x1, y1, k, t) {
  if (k <= 0) return; for (const [c, r] of [['#e2461f', 1], ['#ff8a2b', .74], ['#ffd25a', .48], ['#fff6cf', .22]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 22; i++) { const q = i / 22; if (q > k * 1.2) break; const R = (12 + 66 * Math.sqrt(q)) * r * (.8 + .3 * Math.sin(t * 34 + i * 2.1)) * Math.min(1, k * 2), x = lerp(x0, x1, q), y = lerp(y0, y1, q) + Math.sin(t * 27 + i) * 10 * q; g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.fill(); }
}

// ---------- cave ----------
const COIN = ['#ffd35a', '#f2b233', '#ffe9a0'];
function coin(g, x, y, r, sq = .5) { g.fillStyle = '#5c3a0c'; g.beginPath(); g.ellipse(x, y, r + 2.5, r * sq + 2.5, 0, 0, 7); g.fill(); g.fillStyle = '#ffcf4d'; g.beginPath(); g.ellipse(x, y, r, r * sq, 0, 0, 7); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(x - r * .25, y - r * sq * .25, r * .45, r * sq * .4, 0, 0, 7); g.fill(); }
function heap(g, x, w, ht, seed, t, y0 = 4) {
  g.fillStyle = '#4a2d0a'; g.beginPath(); g.moveTo(x - w - 5, y0); g.quadraticCurveTo(x - w * .4, y0 - ht * 1.05, x, y0 - ht - 5); g.quadraticCurveTo(x + w * .5, y0 - ht, x + w + 5, y0); g.fill();
  g.save(); g.beginPath(); g.moveTo(x - w, y0); g.quadraticCurveTo(x - w * .4, y0 - ht, x, y0 - ht); g.quadraticCurveTo(x + w * .5, y0 - ht, x + w, y0); g.closePath(); g.fillStyle = lin(g, 0, y0 - ht, 0, y0, [[0, '#f7bf42'], [1, '#a5641b']]); g.fill(); g.clip();
  const n = Math.round(w * ht / 420); for (let i = 0; i < n; i++) { const a = x + (hash(i + seed) - .5) * 2 * w, b = y0 - hash(i * 3 + seed) * ht, r = 8 + hash(i * 7 + seed) * 5; g.fillStyle = 'rgba(92,54,8,.55)'; g.beginPath(); g.ellipse(a, b + 2.5, r, r * .5, 0, 0, 7); g.fill(); g.fillStyle = COIN[i % 3]; g.beginPath(); g.ellipse(a, b, r, r * .48, 0, 0, 7); g.fill(); } g.restore();
  for (let i = 0; i < 4; i++) { const k = Math.max(0, Math.sin(t * 2.6 + i * 1.9 + seed)), a = x + (hash(i + seed * 2) - .5) * w, b = y0 - ht * (.25 + .5 * hash(i + seed * 3)); star(g, a, b, 13 * k); }
}
function star(g, x, y, r) { if (r < 1) return; g.fillStyle = '#fffbe2'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
function gem(g, x, y, s, c) { g.beginPath(); g.moveTo(x - s, y - s * .4); g.lineTo(x - s * .5, y - s); g.lineTo(x + s * .5, y - s); g.lineTo(x + s, y - s * .4); g.lineTo(x, y + s * .9); g.closePath(); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x - s * .5, y - s); g.lineTo(x, y - s * .4); g.lineTo(x - s, y - s * .4); g.fill(); }
export function sky(g, cam, t) {
  g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#0d2534'], [.55, '#1f4e57'], [.8, '#4c6a4e'], [1, '#2a2416']]); g.fillRect(-160, 0, W + 320, h);
  for (const [dp, col, amp, sd] of [[.12, '#173f4b', 110, 3], [.3, '#113140', 84, 8]]) { const st = 74, ox = cam.cx * dp; g.fillStyle = col;
    for (let x = -st * 4; x <= W + st * 4; x += st) { const i = Math.floor((x + ox) / st), X = i * st - ox, a = amp * (.3 + hash(i + sd)); g.beginPath(); g.moveTo(X - 52, -2); g.lineTo(X + 52, -2); g.lineTo(X + 4, a); g.fill(); g.beginPath(); g.moveTo(X - 60, h); g.quadraticCurveTo(X, h - 100 - a * .9, X + 70, h); g.fill(); } }
}
function torch(g, x, t) {
  g.fillStyle = rad(g, x, -205, 190, [[0, 'rgba(255,180,80,.5)'], [1, 'rgba(255,150,50,0)']]); g.fillRect(x - 200, -400, 400, 400);
  g.strokeStyle = '#2b170c'; g.lineWidth = 11; g.beginPath(); g.moveTo(x, -190); g.lineTo(x, -140); g.stroke();
  for (const [s, c] of [[1, '#ff7a2c'], [.6, '#ffd25a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 13 * s, -190); g.quadraticCurveTo(x - 16 * s, -214, x + Math.sin(t * 13 + x) * 5, -190 - 52 * s); g.quadraticCurveTo(x + 17 * s, -212, x + 13 * s, -190); g.fill(); }
}
function floor(g, a, b) {
  g.fillStyle = lin(g, 0, 0, 0, 120, [[0, '#7d5a30'], [.25, '#4c3520'], [1, '#1c130c']]); g.fillRect(a, 0, b - a, 400); g.fillStyle = '#d99f47'; g.fillRect(a, -2, b - a, 5);
  for (let i = Math.floor(a / 34); i < b / 34; i++) if (hash(i) > .3) coin(g, i * 34 + hash(i + 5) * 20, 12 + hash(i + 9) * 46, 7 + hash(i + 2) * 5, .42);
}
function exit(g, x, t) {                                                // the way out: a bright arch in the rock
  g.fillStyle = rad(g, x + 110, -110, 620, [[0, 'rgba(255,238,180,.75)'], [.4, 'rgba(255,225,150,.28)'], [1, 'rgba(255,225,150,0)']]); g.fillRect(x - 560, -560, 1300, 900);
  g.save(); g.beginPath(); g.moveTo(x - 40, 2); g.bezierCurveTo(x - 66, -190, x + 10, -282, x + 110, -282); g.bezierCurveTo(x + 220, -282, x + 290, -180, x + 262, 2); g.closePath(); g.lineWidth = 34; g.strokeStyle = '#0f2a30'; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#3c6a5c'; g.stroke(); g.clip();
  g.fillStyle = lin(g, 0, -290, 0, 0, [[0, '#7fd0ea'], [.6, '#ffe7b0'], [1, '#ffd07a']]); g.fillRect(x - 80, -300, 420, 310); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(x + 130, -150, 36, 0, 7); g.fill(); g.fillStyle = '#8ab58a'; g.beginPath(); g.moveTo(x - 60, 4); g.lineTo(x + 50, -70); g.lineTo(x + 130, -20); g.lineTo(x + 200, -90); g.lineTo(x + 300, 4); g.fill(); g.restore();
}
function mural(g, x) {                                                  // the dragon's chalk drawing: "learn to fly, day 1", given up
  g.save(); g.translate(x, -140); g.scale(.8, .8); g.strokeStyle = 'rgba(240,250,240,.9)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, 22); g.quadraticCurveTo(-20, 34, 14, 16); g.quadraticCurveTo(34, 0, 46, 2); g.moveTo(-14, 22); g.lineTo(-34, -24); g.lineTo(4, -8); g.lineTo(6, 18); g.stroke(); g.beginPath(); g.arc(52, 4, 8, 0, 7); g.stroke();
  g.font = '800 34px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(240,250,240,.95)'; g.fillText('DAY 1', 0, 62); g.strokeStyle = '#ff6a5a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-58, -26); g.lineTo(58, 40); g.moveTo(58, -26); g.lineTo(-58, 40); g.stroke(); g.restore();
}
const K = (a, t) => keys(a, t, ease), KH = (a, t) => [1, 2, 3].map((n) => keys(a.map((q) => [q[0], q[n]]), t, ease));
const AWAKE = [395, -156, .2];
export const breathing = (t) => .5 + snore(t) * .9;
function dragonIn(i, t) {                                               // each lane's dragon at time t
  const o = { x: DX, dir: -1, t, breath: breathing(t), asleep: true };
  if (i === 0) { o.head = KH([[6.1, 400, -46, 0], [7.0, 440, -172, .26], [7.36, 420, -190, .08], [7.56, 530, -112, .5], [7.72, 530, -112, .5], [8.3, 420, -190, -.1]], t); o.eye = K([[5.65, 0], [5.85, 1]], t); o.jaw = K([[7.1, 0], [7.36, 1], [7.5, 1], [7.58, .25]], t); o.asleep = t < 5.6; o.happy = 1; o.by = K([[6.1, -88], [7, -100]], t); }
  if (i === 1) { if (t > 10.6) { o.x = 1400; o.dir = 1; o.head = KH([[12.7, 400, -46, 0], [13.6, 420, -178, .18], [17.1, 420, -178, .18], [17.25, 440, -150, .1]], t); o.eye = K([[11.5, 0], [12.5, .55], [13, 1]], t); o.asleep = t < 11.4; o.jaw = K([[16.9, 0], [17.15, 1]], t); } else if (t > 1.9 && t < 4) o.eye = .45 * Math.sin(Math.PI * (t - 1.9) / 2.1); }
  if (i === 2) { o.eye = K([[3.76, 0], [3.9, .95], [4.6, .95], [4.9, .35], [5.15, 0]], t); o.look = -.4; o.asleep = t < 3.7 || t > 5.2; }
  if (i === 3) { const sadk = clamp((t - 5) / 1) * clamp((11.6 - t) / .6), sh = Math.sin(t * 16) * .12 * (t > 11.0 && t < 11.6 ? 1 : 0);
    o.asleep = t < 1.6; o.eye = K([[1.62, 0], [1.78, 1], [5.2, 1], [6, .62], [9.8, .62], [10.4, 1]], t); o.look = .5; o.sad = sadk; o.happy = clamp((t - 14.5) / .3);
    o.head = KH([[1.7, 400, -46, 0], [2.2, ...AWAKE], [2.45, 375, -172, -.15], [2.65, 420, -150, .26], [3.6, 420, -150, .26], [4.2, ...AWAKE], [6, ...AWAKE], [7.4, 420, -96, .12], [10.2, 420, -96, .12], [11.2, ...AWAKE], [13.2, ...AWAKE], [13.35, 410, -90, .2], [13.9, 410, -120, .2], [14.6, ...AWAKE]], t); o.head[2] += sh;
    o.jaw = K([[2.4, 0], [2.55, 1], [3.55, 1], [3.75, 0], [12.4, 0], [12.6, .5], [13.2, .5], [13.4, 0]], t); o.by = K([[1.7, -88], [2.3, -108], [6, -108], [7.4, -90], [10.4, -90], [11.4, -108], [13.2, -108], [13.3, -74], [14, -90], [14.7, -108]], t);
    o.open = K([[12.0, 0], [12.35, 1], [13.25, 1], [13.6, .3], [14.4, .3], [14.8, 1]], t); const fl = t > 12.35 && t < 13.2 ? t - 12.35 : t > 14.8 ? t - 14.8 : 0; o.flap = (t < 14 ? .5 : .9) - (fl ? .75 - .75 * Math.cos(fl * 11) : 0); o.up = K([[12.5, 0], [12.95, 62], [13.2, 0]], t); if (o.up > 2) o.by = -108; }
  return o;
}
function sack(g, f, t, x) {
  const s = t < 4.9 ? 0 : K([[4.9, 0], [5.05, .5], [8.8, .5], [9.05, .8], [12.4, .8], [12.7, 1.7]], t); if (s <= 0) return;
  const hand = pt(f, f.arms[0][2]), haul = t > 12.75, r = 46 * s, cx = haul ? f.x - 118 : hand[0] - 24 * f.dir, cy = haul ? -r * .86 : hand[1] + r * .75;
  g.save(); g.translate(cx, cy); if (haul) { g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(r * .6, -r * .7); g.lineTo(hand[0] - cx, hand[1] - cy); g.stroke(); g.strokeStyle = '#a9794a'; g.lineWidth = 9; g.stroke(); }
  for (let i = 0; i < 7; i++) coin(g, (i - 3) * r * .2, -r * .92 - hash(i) * 10 * s, 9, .6); if (s > .6) gem(g, -r * .1, -r * 1.15, 13, '#ff6fb0');
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, r * 1.12 + 5, r * .95 + 5, 0, 0, 7); g.fill(); g.fillStyle = '#a9794a'; g.beginPath(); g.ellipse(0, 0, r * 1.12, r * .95, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,180,.28)'; g.beginPath(); g.ellipse(-r * .3, -r * .3, r * .5, r * .3, -.4, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,32,10,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(r * .2, -r * .6); g.lineTo(r * .4, r * .5); g.stroke(); g.restore();
}
function theCoin(g, f, t) {                                             // Discipline: one coin slides off the heap
  let x = 1660, y = -150; const hnd = pt(f, f.arms[0][2]);
  if (t > 11.05 && t < 11.72) { const k = (t - 11.05) / .67; x = lerp(1660, hnd[0] + 12, k); y = lerp(-150, hnd[1] - 8, k * k) - 12 * Math.sin(Math.PI * k); } else if (t >= 11.72 && t < 12.75) { x = hnd[0] + 12; y = hnd[1] - 8; } else if (t >= 12.75) { x = 1624; y = -6; }
  coin(g, x, y, 15, t > 11.05 && t < 11.72 ? Math.abs(Math.cos(t * 16)) * .8 + .2 : .55); if (t > 11.72 && t < 12.1) star(g, x + 4, y - 14, 34 * (1 - (t - 11.72) / .38));
}
export function world(g, cam, t, i, f) {
  const a = cam.cx - 760 / cam.z, b = cam.cx + 760 / cam.z;
  for (let x = 90; x < 2400; x += 610) if (x > a - 200 && x < b + 200) torch(g, x, t);
  if (i === 3) { g.globalAlpha = clamp((15.4 - t) / .3); mural(g, 158); g.globalAlpha = 1; }; exit(g, END, t); floor(g, a, b);
  heap(g, 1230, 300, 120, 2, t); heap(g, 1700, 130, 150, 5, t); heap(g, 2020, 170, 190, 9, t); gem(g, 1960, -128, 17, '#ff6fb0'); gem(g, 2060, -150, 19, '#6fe0ff'); gem(g, 2010, -70, 15, '#9dff8a');
  if (!(i === 3 && t >= FLY)) { const o = dragonIn(i, t); g.save(); g.translate(o.x, -(o.up || 0)); g.scale(o.dir, 1); dragon(g, o); g.restore(); if (o.asleep) { const nx = o.x + o.dir * 530; if (o.dir < 0) { puff(g, t, nx, -60); } zed(g, t, o.x + o.dir * 380, -120); }
    if (i === 3) { const k = clamp((t - 2.55) / .25) * clamp((3.65 - t) / .2); fire(g, 515, -104, 60, -100, k, t); } }
  if (i === 1) sack(g, f, t);
}
export function worldFront(g, cam, t, i, f) {
  if (i === 2) theCoin(g, f, t);
  if (i === 1) { if (t > .6 && t < 5) for (let k = 0; k < 9; k++) { const q = (t * 2.2 + k / 9) % 1; g.globalAlpha = 1 - q; coin(g, f.x - 30 - 120 * q - hash(k) * 30, -90 * Math.sin(Math.PI * q) * (.4 + hash(k + 4)), 8, .7); } g.globalAlpha = 1;
    const k = clamp((t - 17.34) / .2); if (k > 0) fire(g, 1950, -120, 2560, -52, k, t); }
  if (i === 0 && t > 7.56) { const o = dragonIn(0, t), [hx, hy, a] = o.head; g.save(); g.translate(o.x, 0); g.scale(-1, 1); g.translate(hx, hy); g.rotate(a); g.translate(112, 16); for (const s of [0, 1]) { const q = Math.sin(t * 22 + s * 3) * .45; g.save(); g.rotate(q + (s ? .5 : -.1)); for (const [w, c] of [[22, INK], [15, s ? '#b58cff' : '#7a55c9']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, 6); g.lineTo(62, 42); g.stroke(); } g.restore(); } g.restore(); }
  if (i === 3 && t > 3 && t < 6.5) for (let k = 0; k < 4; k++) { const q = (t * .7 + k / 4) % 1; g.globalAlpha = .6 * (1 - q) * clamp((6.5 - t) / 1); g.fillStyle = '#c9c4c0'; const p = pt(f, f.head); g.beginPath(); g.arc(p[0] - 6 + Math.sin(t * 3 + k) * 12, p[1] - 24 - 70 * q, 6 + 14 * q, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (i === 3 && t > 13.2 && t < 13.9) for (let k = 0; k < 14; k++) { const q = (t - 13.2) / .7; g.globalAlpha = .7 * (1 - q); g.fillStyle = '#d8b98a'; g.beginPath(); g.arc(DX + (k - 6.5) * 60 * (.7 + q), -6 - 40 * q * hash(k), 14 + 22 * q, 0, 7); g.fill(); } g.globalAlpha = 1;
}
export const near = (i, t) => i === 3 && t > 2.5 && t < 3.6 ? 1.1 : i === 3 && t > 13.2 && t < 13.6 ? 1.6 : i === 1 && t > 13 && t < 18 ? .35 : i === 0 && t > 6.4 && t < 7.6 ? .4 : 0;
export const opts = (i, t) => { const o = {}; if (i === 2) o.sweat = t > 3.8 && t < 5.2 ? 1 : t > 11 && t < 12.6 ? .9 : 0; if (i === 1) { o.sweat = clamp((t - 13) / .4); if (t > 6.4) o.eyes = '#fff'; } if (i === 3 && t > 11.8) o.glow = .5 * clamp((t - 11.8) / .6); return o; };
export const pose = (i, t, f) => {};
export const hidden = (i, t) => (i === 0 && t > 7.54) || (i === 3 && t >= FLY) || (i === 1 && t >= GRAB);
export const override = (i, t) => i === 0 && t > 8.4;
export function special(g, t) {                                          // Ego, part of the treasure now
  sky(g, { cx: 900 }, t); g.save(); g.translate(540, 300); torch(g, -330, t); torch(g, 560, t); floor(g, -900, 900); heap(g, 500, 340, 170, 3, t);
  const lick = clamp((t - 13.35) / .2) * clamp((14.1 - t) / .2), o = { head: [400, -66 - lick * 6, .03], t, breath: breathing(t), eye: t < 12.9 ? 0 : t > 14.3 ? 0 : .6, jaw: lick * .45, happy: 1 };
  g.save(); g.translate(330, 0); g.scale(-1, 1); dragon(g, o); g.restore(); if (t < 12.8 || t > 14.4) zed(g, t, -40, -140);
  const f = figureAt({ x: [[0, -262]], y: [[0, 66]], acts: [[0, 'crossed'], [13.4, 'coyote', { blend: .1 }], [14.15, 'idle']] }, t); g.save(); g.beginPath(); g.rect(-900, -900, 1800, 900); g.clip(); drawFigure(g, f, { ...CAST[0], t }); g.restore();
  if (lick > 0) { const p = pt(f, f.head), y = lerp(18, -34, clamp((t - 13.45) / .5)); for (const [w, c] of [[38, INK], [28, '#ff7f92']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-166, -38); g.quadraticCurveTo(-190, p[1] + y + 14, p[0] + lerp(60, 6, lick), p[1] + y + 10); g.stroke(); } }
  heap(g, -262, 190, 74, 7, t, 16); if (t > 14.1) for (let k = 0; k < 3; k++) { const q = (t * .8 + k / 3) % 1; g.fillStyle = '#bfe9ff'; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(-284 + k * 20, -70 + 60 * q, 4, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
}
const bubble = (g, txt, x, y, s, t, a, b, col) => { if (t < a || t > b) return; const k = outBack((t - a) / .2) * clamp((b - t) / .1); g.save(); g.translate(x, y); g.scale(k, k); g.font = `italic 800 ${s}px BC`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#080914'; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
export function laneOver(g, t, i) {
  if (i === 0 && t > 8.2 && t < 8.7) { g.fillStyle = `rgba(255,214,110,${t < 8.4 ? clamp((t - 8.2) / .2) : clamp((8.7 - t) / .3)})`; g.fillRect(-160, 0, W + 320, h); }
  if (i === 3) { bubble(g, 'Me too.', 700, 96, 56, t, 7.6, 9.6, '#c9ffd9'); if (t > 3.6 && t < 11.6) { g.fillStyle = `rgba(14,18,34,${.2 * clamp((t - 3.6) / 1) * clamp((11.6 - t) / .6)})`; g.fillRect(-160, 0, W + 320, h); } }
}
export const sayFix = (i, t, hx, hy, w) => { const top = TOP + i * PITCH;
  if (i === 0) return t < 4 ? null : t < 8 ? [Math.max(150, hx - 66 - w), hy + 4] : [clamp(352 - w / 2, 150, 900), top + 88];
  if (i === 1) return t > 13 ? [930 - w, top + 70] : null; if (i === 3 && t > 14) return [600, top + 84]; if (i === 3 && t > 4) return [clamp(hx - w / 2, 205, 930 - w), top + 92]; if (i === 2) return [hx + 70, top + 78]; return null; };

// ---------- the break-out ----------
const PATH = [[FLY, 0, 0, .629], [16.18, 0, 16, .629], [16.75, 480, 1190, .7], [GRAB, 492, 778, .72], [17.55, 540, 615, .72], [18.15, 620, 610, .72]];
function flyer(g, t, x, y, s, dir, o2 = {}) {
  const fl = Math.cos((t - FLY) * 9.5 + 2.2), o = { t, fly: 1, open: 1, flap: fl > 0 ? lerp(.25, 1, fl) : lerp(-.2, -.7, -fl), head: [420, -205 + Math.sin(t * 5) * 8, .05], by: -110 + fl * 8, eye: 1, happy: 1, look: .5, jaw: .25, ...o2 };
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  if (t > GRAB) { const c = figureAt({ x: [[0, 176]], y: [[0, 14 + fl * 8]], acts: [[0, 'hang1']] }, t); drawFigure(g, c, { ...CAST[1], t, eyes: '#fff' }); const p = pt(c, c.arms[1][2]); coin(g, p[0], p[1], 12, .9); }
  const A = globalThis.AUDIT; if (o2.far) globalThis.AUDIT = undefined; dragon(g, o); const r = figureAt({ x: [[0, 150]], y: [[0, o.by - 44]], acts: [[0, 'ride']] }, t); drawFigure(g, r, { ...CAST[3], t, glow: .4 }); globalThis.AUDIT = A; g.restore();
}
function tag(g, x, y, name, rank, col, t, at) {
  if (t < at) return; const k = outBack((t - at) / .28); g.save(); g.translate(x, y); g.scale(k, k); g.font = '800 36px BC'; g.textBaseline = 'middle'; g.textAlign = 'left'; const a = g.measureText(name).width + 30, b = g.measureText(rank).width + 28, w = a + b + 6, out = rank === 'KEPT';
  g.fillStyle = '#080914'; rr(g, -w / 2, -24, a, 48, 9); g.fill(); g.fillStyle = col; g.fillText(name, -w / 2 + 15, 1.5); g.fillStyle = out ? '#3a3d52' : col; rr(g, -w / 2 + a + 6, -24, b, 48, 9); g.fill(); g.fillStyle = out ? '#c9cce0' : '#080914'; g.fillText(rank, -w / 2 + a + 20, 1.5); g.restore();
}
function pano(g, t) {
  const q = t - PANO, bob = Math.sin(t * 3) * 16; g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip();
  g.fillStyle = lin(g, 0, TOP, 0, 1500, [[0, '#2c86b8'], [.4, '#8fd0dc'], [.7, '#ffe0a3'], [1, '#ffb672']]); g.fillRect(0, TOP, W, H);
  g.fillStyle = rad(g, 820, 1080, 560, [[0, 'rgba(255,250,215,1)'], [.14, 'rgba(255,244,190,.95)'], [.2, 'rgba(255,230,150,.5)'], [1, 'rgba(255,210,130,0)']]); g.fillRect(0, TOP, W, H);
  for (let i = 0; i < 6; i++) { const x = ((i * 290 - q * (34 + i * 9)) % 1500 + 1500) % 1500 - 210, y = 430 + hash(i + 2) * 560; g.fillStyle = `rgba(255,255,255,${.5 + .3 * hash(i)})`; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 54, y - (k % 2) * 18, 56, 24, 0, 0, 7); g.fill(); } }
  for (const [b, amp, c, s] of [[1330, 210, '#7aa7b0', 1], [1420, 190, '#4d8088', 5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-40, H); for (let i = 0; i <= 9; i++) g.lineTo(-40 + i * 130, b - amp * (i % 2 ? .35 + hash(i + s) * .65 : .1)); g.lineTo(W + 60, H); g.fill(); }
  // the mountain with the cave mouth on the left, the path out on the right
  g.fillStyle = lin(g, 0, 1080, 0, 1900, [[0, '#2d5a52'], [1, '#0f2328']]); g.beginPath(); g.moveTo(0, 1090); g.quadraticCurveTo(230, 1060, 420, 1250); g.lineTo(500, 1520); g.lineTo(W, 1530); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = '#d7b06a'; g.fillRect(0, 1520, W, 12);
  for (let i = 0; i < 17; i++) { const x = hash(i + 4) * 1100 - 10, y = 1640 + i * 19, s = .8 + i * .05; g.fillStyle = mixc('#1f4a44', '#0a1a1e', i / 17); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - (118 - k * 30) * s); g.lineTo(x - (22 + k * 11) * s, y - (64 - k * 32) * s); g.lineTo(x + (22 + k * 11) * s, y - (64 - k * 32) * s); g.fill(); } }
  g.save(); g.beginPath(); g.moveTo(70, 1524); g.bezierCurveTo(60, 1270, 150, 1190, 270, 1190); g.bezierCurveTo(390, 1190, 450, 1290, 440, 1524); g.closePath(); g.strokeStyle = '#16353a'; g.lineWidth = 22; g.stroke(); g.fillStyle = lin(g, 0, 1190, 0, 1524, [[0, '#0b1a20'], [1, '#6b4a1a']]); g.fill(); g.clip();
  for (let i = 0; i < 40; i++) coin(g, 80 + hash(i) * 360, 1490 + hash(i + 5) * 30, 10, .5); g.save(); g.translate(150, 1322 + Math.sin(t * 2) * 4); g.rotate(.12); g.scale(1.25, 1.25); g.fillStyle = INK; g.beginPath(); g.ellipse(-70, 60, 80, 62, .5, 0, 7); g.fill(); g.fillStyle = SKIN; g.beginPath(); g.ellipse(-72, 60, 75, 56, .5, 0, 7); g.fill(); dhead(g, { eye: .55, happy: 1, t }); g.restore(); g.restore();
  const at = (x, y, s, c, act, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); const f = figureAt({ x: [[0, 0]], acts: [[0, act]] }, t); drawFigure(g, f, { ...c, t, ...o }); g.restore(); };
  at(350, 1522, .78, CAST[0], 'crossed');
  g.save(); const dx = lerp(560, 720, clamp(q / 1.6)); g.translate(dx, 1522); g.scale(1.08, 1.08); const D = { x: [[PANO, -150], [PANO + 1.6, 0]], acts: [[0, 'walk'], [PANO + 1.6, 'cheer']] }, f = figureAt(D, t); g.translate(-f.x, 0); drawFigure(g, f, { ...CAST[2], t }); g.restore();
  const fx = lerp(440, 530, ease(q / 3)), fy = lerp(1010, 905, ease(q / 1.6)) + bob; flyer(g, t, fx, fy, .82, 1);
  tag(g, 570, 560, 'MOTIVATION', '1ST', '#ffb020', t, PANO + .35); tag(g, 735, 1222, 'DISCIPLINE', '2ND', '#37c8ff', t, PANO + 1.0); tag(g, 250, 1140, 'EGO', 'KEPT', '#b58cff', t, PANO + 1.6);
  bubble(g, 'WE CAN FLY!', 570, 470, 72, t, PANO + .7, PANO + 2.0, '#ffe2a6'); bubble(g, 'Can we go back?', 330, 1010, 46, t, PANO + 2.2, PANO + 4.0, '#ffb3c0'); g.restore();
}
export function after(g, t, { camOf }) {
  if (t < FLY) return;
  if (t < PANO) { const c = camOf(3, FLY - .001), sx = 540 + (DX - c.cx) * c.z * LK, sy = TOP + 3 * PITCH + (h / 2 - c.fy * c.z) * LK, p = PATH.map((q, i) => i < 2 ? [q[0], sx, sy + q[2], q[3]] : q);
    const [x, y, s] = KH(p, t), dir = K([[16.62, -1], [16.86, 1]], t), k = clamp((t - FLY) / .5);
    g.save(); if (k < 1) { g.save(); g.beginPath(); g.rect(0, TOP, W, 4 * PITCH - 7); g.clip(); g.globalAlpha = 1 - k; g.strokeStyle = '#fff3c4'; g.lineWidth = 26 * (1 - k); g.beginPath(); g.ellipse(sx, sy - 30, 120 + 520 * k, 40 + 150 * k, 0, 0, 7); g.stroke(); g.restore(); }
    g.save(); g.beginPath(); g.rect(0, TOP, W, 4 * PITCH - 7); g.clip();
    for (let i = 0; i < 26; i++) { const q = t - FLY - hash(i) * 1.6; if (q < 0 || q > 1.1) continue; const b = KH(p, t - q); g.globalAlpha = 1 - q / 1.1; coin(g, b[0] + (hash(i + 3) - .5) * 420, b[1] - 60 + 520 * q * q + (hash(i + 8) - .5) * 120, 12, .3 + .7 * Math.abs(Math.sin(t * 12 + i))); } g.globalAlpha = 1; g.restore();
    flyer(g, t, x, y, s, Math.abs(dir) < .12 ? .12 * Math.sign(dir || 1) : dir); g.restore(); }
  else pano(g, t);
  const w = t < PANO ? clamp((t - PANO + .2) / .2) : clamp((PANO + .35 - t) / .35); if (w > 0) { g.fillStyle = `rgba(255,250,225,${w})`; g.fillRect(0, TOP, W, H); }
}
