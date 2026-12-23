// EPISODE: Who Gets Off the Island? The tide is rising, a ship is passing, and only one of them has to learn to wave.
import { ACT, figureAt, drawFigure, pt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { W, H, mixc, lin, rad } from '../src/util.js';
export const FORMAT = 'lanes', SONG = { file: 'aura', drop: 17.0, songDrop: 48.15 };
export const DUR = 30.4;
export const TITLE = ['WHO GETS OFF', 'THE ISLAND?'];
export const START = -150, END = 2300, LANE_H = 300, PITCH = 307, TOP = 355, LK = 300 / 372, hazardX = () => START;
const h = 372, INK = '#0a1420', DROP = 17, COL = 13.45, PANO = 19.3, PALM = 170, ZOUT = 11.75;
const tab = (fn, a = 0, b = DUR, s = .05) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => [a + i * s, fn(a + i * s)]);

// ---------- the tide (same in all four lanes) ----------
export const tide = (t) => keys([[0, 26], [3, 8], [6, -22], [9, -62], [12, -100], [15, -142], [17, -150], [19, -150]], t) + Math.sin(t * 2.1) * 3;

// ---------- new poses ----------
const S1 = (p) => Math.sin(2 * Math.PI * p);
const P = (lean, th, kn, sh, el, o = {}) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o });
ACT.swim = (tl, d) => { const p = Math.abs(d) / 210, a = (q) => 180 - ((((p + q) % 1) + 1) % 1) * 360; return P(72, [-66 + 16 * S1(p * 2), -66 - 16 * S1(p * 2)], [10, 10], [a(0) + 60, a(.5) + 60], [14, 14], { nod: -44, anchor: 'hip' }); };
ACT.tread = (tl, d, t) => P(4, [24 + 22 * S1(t * 1.6), -20 - 22 * S1(t * 1.6)], [40, 40], [84 + 14 * S1(t * 2), -84 + 14 * S1(t * 2)], [10, -10], { nod: 0, anchor: 'hip' });
ACT.throne = (tl, d, t) => P(-8, [84, 78], [80, 74], [38, 30], [98, 112], { nod: -8 + 2 * S1(t * .6), anchor: 'bench' });
ACT.row = (tl, d, t) => { const q = S1(tl * .8); return P(16 + 9 * q, [26, -20], [26, 12], [44 + 26 * q, 84 + 20 * q], [16, 26], { nod: -8 - 6 * q }); };
ACT.tie = (tl, d, t) => { const q = Math.abs(S1(t * 1.3)); return P(34, [92, -8], [92, 84], [62 + 16 * q, 40 - 12 * q], [20 + 20 * q, 40], { nod: 10 }); };
ACT.hammer = (tl, d, t) => { const q = Math.pow(.5 + .5 * Math.cos(t * 2 * Math.PI * 2.6), 1.6); return P(30 - 6 * q, [40, -20], [46, 24], [lerp(58, 150, q), 34], [lerp(8, 50, q), 26], { nod: 10 - 10 * q }); };
ACT.wobble = (tl, d, t) => P(6 * S1(t * 1.7), [16, -16], [14, 14], [84 + 20 * S1(t * 2.2), -84 + 20 * S1(t * 2.2)], [12, -12], { nod: 10 });
ACT.slump = (tl, d, t) => P(-16, [104, 86], [60, 4], [40, -30], [40, -10], { nod: 24 + Math.sin(t * 3) * 3, anchor: 'seat' });
ACT.offcrown = (tl, d, t) => P(0, [7, -7], [3, 3], [152, 12], [44, 12], { nod: 4 });
ACT.lowcrown = (tl, d, t) => P(4, [7, -7], [3, 3], [118, 14], [40, 14], { nod: 14 });
ACT.raise = (tl, d, t) => P(-3, [10, -10], [3, 3], [172 + 4 * S1(t * 1.4), 20], [4, 12], { nod: -22, lift: 10 });
ACT.shiver = (tl, d, t) => P(10 + 1.6 * Math.sin(t * 34), [6, -6], [6, 6], [30, 26], [104, 108], { nod: 8 });
ACT.pump = (tl, d, t) => { const q = Math.abs(Math.sin(t * 8)); return P(-6, [12, -12], [10 + 14 * q, 10 + 14 * q], [150 + 20 * q, 130 + 20 * q], [40 * (1 - q), 40 * (1 - q)], { nod: -14, lift: 16 * q }); };
ACT.grip = (tl, d, t) => { const q = S1(t * .8); return P(-12 + 4 * q, [30, -18], [22, 8], [66, 54], [10 + 8 * q, 14], { nod: 8 }); };

// camera: [t, zoom, where the waterline sits in the lane (0-372), x offset] → follows the tide
const cam = (ks) => tab((t) => t, 0, 21).map(([t]) => { const q = (n) => keys(ks.map((k) => [k[0], k[n]]), t, ease), z = q(1); return [t, z, tide(t) - (q(2) - h / 2) / z + .3 * h / z, q(3)]; });
const FLOORS = [[2.9, 85], [5.3, 76], [8.5, 68]];                       // Obsession keeps adding storeys
const base = (t) => Math.min(0, tide(t) + 14), storeys = (t) => 28 + FLOORS.reduce((s, [a, H]) => s + H * ease((t - a) / .28), 0);
const obsY = (t) => { let y = base(t) - storeys(t); for (const [a] of FLOORS) y -= 46 * Math.max(0, Math.sin(Math.PI * clamp((t - a + .06) / .4))); if (t > COL) { const k = clamp((t - COL) / .55); y = lerp(y, base(t) - 14, k * k); } return y; };
const mx = [[.15, -150], [.95, 300], [1.4, 480], [4.4, 1500], [5.25, 1500], [7.05, 206]];
const motY = (t) => { const s = tide(t) + 84; if (t < .95) return 0; if (t < 1.4) { const k = (t - .95) / .45; return lerp(0, s, k) - 80 * Math.sin(Math.PI * k); } if (t < 7.05) return s; const up = Math.min(-100, tide(t) + 30); return lerp(s, up, ease((t - 7.05) / .8)); };
const rx = [[3.5, 440], [5.2, 690], [30, 690]], raftX = (t) => keys(rx, t);

export const CAST = [
  { name: 'EGO', col: '#b58cff', dark: '#7a55c9', gear: 'crown', x: [[0, -40]],
    acts: [[0, 'throne'], [6.6, 'crossed', { blend: .35 }], [14.5, 'idle', { blend: .4 }], [15.75, 'offcrown', { blend: .3 }], [16.2, 'lowcrown', { blend: .3 }], [16.8, 'raise', { blend: .2 }]],
    cam: cam([[0, .95, 300, 130], [1.2, 1, 300, 110], [7, 1.05, 292, 60], [12.8, 1.1, 280, 60], [14.4, 1.35, 268, 40], [16.6, 1.5, 285, 40], [17.05, 1.02, 285, 90]]) },
  { name: 'OBSESSION', col: '#ff3d5e', dark: '#b01c3d', x: [[0, 0]], y: tab(obsY, 0, 21),
    acts: [[0, 'hammer'], [2.84, 'leap', { blend: .06 }], [3.2, 'hammer'], [5.24, 'leap', { blend: .06 }], [5.6, 'hammer'], [8.44, 'leap', { blend: .06 }], [8.8, 'hammer'], [11.5, 'crossed'], [12.95, 'wobble'], [COL, 'fall', { blend: .1 }], [14.0, 'slump', { blend: .12 }]],
    cam: cam([[0, .95, 300, 90], [2.8, .95, 300, 90], [3.3, .86, 318, 60], [5.2, .86, 318, 50], [5.7, .74, 334, 40], [8.4, .74, 334, 30], [8.9, .64, 340, 20], [13.95, .64, 340, 20], [14.6, 1.05, 285, 40], [17, .95, 285, 90]]) },
  { name: 'DISCIPLINE', col: '#37c8ff', dark: '#1779b8', gear: 'pack', x: rx, y: tab((t) => tide(t) - 22, 0, 21),
    acts: [[0, 'tie'], [3.5, 'row', { blend: .25 }], [12.15, 'look', { dir: -1, blend: .2 }], [13.9, 'shrug', { dir: -1 }], [15.2, 'idle', { dir: -1 }], [17.2, 'up', { dir: -1 }]],
    cam: cam([[0, .95, 300, -190], [3.2, 1, 300, -170], [5.4, 1.3, 296, 70], [ZOUT, 1.3, 296, 90], [ZOUT + .4, .92, 292, -250], [30, .92, 292, -250]]) },
  { name: 'MOTIVATION', col: '#ffb020', dark: '#c47508', gear: 'band', x: mx, y: tab(motY, 0, 21), d: [...mx.slice(0, 5), [7.05, 2900], [7.85, 3000], [8.4, 3000]],
    acts: [[0, 'sprint'], [.95, 'leap', { blend: .08 }], [1.4, 'swim', { blend: .1 }], [4.4, 'tread', { blend: .2 }], [5.25, 'swim', { dir: -1, blend: .1 }], [7.05, 'rope', { dir: -1, blend: .15 }]],
    energy: [[0, 1], [6.9, 1], [8.2, .15], [15.8, .15], [17.3, 1]],
    cam: cam([[0, .78, 300, 250], [1.2, .78, 300, 100], [3.2, 1, 285, 60], [4.6, 1.05, 280, 90], [5.3, 1.02, 285, -20], [6.2, .82, 312, 10], [7.9, .84, 312, 20], [11.9, .86, 312, 40], [12.4, 1.0, 318, 60], [15, .95, 318, 60]]) },
];
for (const c of CAST) { const e = c.x[c.x.length - 1][1]; if (c.x[c.x.length - 1][0] > 25) c.x.pop(); c.x.push([PANO + .5, e], [PANO + 1.5, END - 20 - 130 * CAST.indexOf(c)]); }   // the dots reach the flag
CAST[3].trail = [[.15, 1.0, 3, .1]];

export const SAY = [
  [3, .12, 1.35, "A SHIP! LET'S GO!", 42], [0, 1.6, 3.2, "They'll come to me.", 34], [2, 1.9, 3.4, 'One log at a time.', 34], [1, 3.4, 4.8, 'Not ready yet.', 34],
  [3, 4.45, 5.2, '...shark?', 36], [0, 6.9, 8.4, "I don't wave.", 34], [1, 8.9, 10.2, 'One more floor.', 36], [3, 8.9, 10.5, 'I live here now.', 34],
  [2, 10.4, 11.7, 'Almost there.', 30], [1, 11.55, 12.7, 'PERFECT.', 42], [2, 12.55, 13.7, '...oh.', 38], [0, 14.85, 16.5, '...I need help.', 34],
];
export const RANK = [[3, 8.0, 'STUCK'], [2, 12.3, 'TIED'], [1, 13.95, 'SUNK'], [0, 17.35, '1ST']];
export const SIGNS = [];
export const SHOTS = [['hook', 0, 'four sinking islands, one ship'], ['tries', 1.4, 'swim, build, wait'], ['shark', 4.4, 'a fin'], ['floors', 5.3, 'obsession adds floors, ego will not wave'], ['tied', ZOUT, 'discipline never untied the rope'], ['fish', 12.4, 'the shark is a fish'], ['collapse', COL, 'the tower goes'], ['help', 14.5, 'ego takes off the crown'],
  ['flash', DROP, 'the crown catches the sun'], ['ship', 18.6, 'the ship crosses every lane'], ['deck', PANO, 'he said it'], ['tow', 23, 'the island comes too'], ['line', 25.2, 'lesson + question']];
const every = (type, a, b, s, gain) => { const r = []; for (let t = a; t < b; t += s) r.push({ t, type, gain }); return r; };
export const CUES = [
  { t: .02, type: 'splash', gain: .5 }, { t: .3, type: 'bus', dur: 1.1, gain: .9 }, ...every('click', .19, 2.8, .385, .7), { t: .95, type: 'whoosh' }, { t: 1.42, type: 'splash' }, ...every('splash', 1.95, 4.3, .5, .22),
  { t: 2.9, type: 'pop' }, { t: 3.12, type: 'thud', gain: .5 }, ...every('click', 3.27, 5.2, .385, .6), { t: 3.7, type: 'heart', gain: .7 }, { t: 4.1, type: 'heart', gain: .85 }, { t: 4.5, type: 'heart' }, { t: 5.2, type: 'record', gain: .7 }, ...every('splash', 5.3, 7, .3, .28),
  { t: 5.3, type: 'pop' }, { t: 5.52, type: 'thud', gain: .5 }, ...every('click', 5.58, 8.4, .385, .5), ...every('slide', 4.2, 11.6, 1.25, .5).map((c) => ({ ...c, dur: .5 })), { t: 7.1, type: 'grab' }, { t: 7.5, type: 'grab', gain: .6 }, { t: 8.0, type: 'pop', gain: .7 },
  { t: 8.5, type: 'pop' }, { t: 8.72, type: 'thud', gain: .5 }, ...every('click', 9.04, 11.4, .385, .5), { t: 11.55, type: 'ding' }, { t: ZOUT, type: 'record' }, { t: 12.1, type: 'grab' }, { t: 12.3, type: 'pop', gain: .7 },
  { t: 12.5, type: 'splash', gain: .5 }, { t: 12.95, type: 'pop', gain: .6 }, { t: 13.0, type: 'slide', dur: .4 }, { t: COL, type: 'crack' }, { t: 13.7, type: 'crack', gain: .7 }, { t: 14.0, type: 'splash' }, { t: 14.02, type: 'boom', gain: .5 },
  { t: 14.7, type: 'heart' }, { t: 15.4, type: 'heart' }, { t: 16.1, type: 'heart' }, { t: 16.8, type: 'whoosh' }, { t: DROP, type: 'boom' }, { t: 17.05, type: 'ding' }, { t: 17.35, type: 'pop' }, { t: 17.75, type: 'bus', dur: 1.3, gain: 1.6 },
  { t: 18.65, type: 'whoosh' }, { t: 18.7, type: 'rumble', dur: 1.6 }, { t: 18.9, type: 'splash' }, { t: 20.1, type: 'pop', gain: .6 }, { t: 21.75, type: 'pop' }, { t: 22.1, type: 'whoosh', gain: .5 }, { t: 22.5, type: 'ding' }, { t: 23.3, type: 'slide', dur: .6 }, { t: 23.9, type: 'pop' },
  { t: 25.3, type: 'boom', gain: .6 }, { t: 26.1, type: 'boom', gain: .9 }, { t: 27.4, type: 'pop' },
];
export const LINE = [['THREE TRIED', 640, 150, '#fff', 25.3], ['ALONE.', 800, 124, '#fff', 25.55], ['EGO ASKED', 1010, 182, '#b58cff', 26.1], ['FOR HELP.', 1186, 124, '#fff', 26.35]], ASK = ['Who do you call first?', 27.0];

// ---------- small props ----------
const path = (g, pts, close = 1) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); if (close) g.closePath(); };
const inked = (g, fill, lw = 6) => { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); g.fillStyle = fill; g.fill(); };
const line2 = (g, w, col, f, o = 7) => { g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of [[w + o, INK], [w, col]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); f(); g.stroke(); } };
function crown(g, x, y, r = 0, s = 1) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); path(g, [[-18, 15], [-21, -9], [-9, 3], [0, -14], [9, 3], [21, -9], [18, 15]]); g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#ffd86b'; g.fill(); g.fillStyle = '#fff3c0'; g.fillRect(-15, 8, 30, 4); g.restore(); }
function star(g, x, y, r, a = 0) { if (r < 1) return; g.beginPath(); for (let i = 0; i < 8; i++) { const b = a + i * Math.PI / 4, q = i % 2 ? r * .2 : r; g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.fill(); }
function splash(g, x, y, t, a, n = 18, v = 1) { const q = t - a; if (q < 0 || q > .85) return; g.fillStyle = '#e9fbff'; for (let i = 0; i < n; i++) { const b = -Math.PI * (.12 + .76 * hash(i + a)), s = (170 + 300 * hash(i + 8)) * v; g.globalAlpha = 1 - q / .85; g.beginPath(); g.arc(x + Math.cos(b) * s * q, y + Math.sin(b) * s * q + 560 * q * q, 11 - 8 * q, 0, 7); g.fill(); } g.globalAlpha = 1; }
function fin(g, x, y, dir, s = 1, card = 0) { g.save(); g.translate(x, y); g.scale(dir * s, s); g.beginPath(); g.moveTo(-34, 8); g.quadraticCurveTo(-26, -44, 16, -62); g.quadraticCurveTo(6, -22, 30, 8); g.closePath(); inked(g, '#5b6a7d', 7); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, -6); g.quadraticCurveTo(-16, -36, 4, -50); g.stroke(); g.restore(); }
function fish(g, x, y, s, t, dir = -1) {                               // the "shark"
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.rotate(Math.sin(t * 7) * .06); fin(g, 0, -20, 1, .82);
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(-70, -26 + Math.sin(t * 16) * 7); g.quadraticCurveTo(-58, 0, -70, 26 - Math.sin(t * 16) * 7); g.closePath(); inked(g, '#ff8a3c');
  g.beginPath(); g.ellipse(0, 0, 48, 31, 0, 0, 7); inked(g, '#ff9d45', 7); g.fillStyle = '#ffe0b0'; g.beginPath(); g.ellipse(6, 15, 32, 12, 0, 0, 7); g.fill();
  g.strokeStyle = '#4a3524'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(-20, 0, -10, 30); g.moveTo(8, -30); g.quadraticCurveTo(-2, 0, 8, 30); g.stroke();   // straps
  g.fillStyle = '#fff'; g.beginPath(); g.arc(25, -7, 12, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(28, -7, 6, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.arc(32, 6, 9, .3, 2.2); g.stroke(); g.restore();
}
function logs(g, x, y, n, w = 26) { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * w; g.beginPath(); g.arc(X, y, w / 2, 0, 7); inked(g, '#a86b3c', 6); g.fillStyle = '#e0ad72'; g.beginPath(); g.arc(X, y, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = '#a86b3c'; g.lineWidth = 2; g.beginPath(); g.arc(X, y, w / 2 - 8, 0, 7); g.stroke(); } }
function raft(g, x, y, n) { logs(g, x, y, n); if (n > 3) { g.fillStyle = INK; g.fillRect(x - n * 13 - 3, y - 23, n * 26 + 6, 15); g.fillStyle = '#d59a5a'; g.fillRect(x - n * 13, y - 20, n * 26, 9); g.fillStyle = '#ffd9a0'; g.fillRect(x - n * 13, y - 20, n * 26, 3); } g.strokeStyle = '#f0d9a6'; g.lineWidth = 5; for (const k of [-.36, .36]) if (n > 5) { g.beginPath(); g.moveTo(x + k * n * 26, y - 22); g.lineTo(x + k * n * 26, y + 11); g.stroke(); } }
function palm(g, x, y0, t, H = 335) {
  line2(g, 25, '#9a6a41', () => { g.moveTo(x - 14, y0); g.quadraticCurveTo(x + 6, y0 - H * .5, x, y0 - H); }); g.strokeStyle = 'rgba(70,40,20,.5)'; g.lineWidth = 4; for (let i = 1; i < 12; i++) { const k = i / 12, X = lerp(x - 14, x, k) + 10 * k * (1 - k) * 2; g.beginPath(); g.moveTo(X - 11, y0 - H * k); g.quadraticCurveTo(X, y0 - H * k + 7, X + 11, y0 - H * k); g.stroke(); }
  g.save(); g.translate(x, y0 - H); for (const [a, L, c] of [[-2.75, 120, '#1f7a4a'], [-.4, 124, '#1f7a4a'], [-2.2, 112, '#2f9d58'], [-.95, 112, '#2f9d58'], [3.05, 118, '#43b768'], [.1, 122, '#43b768']]) { const b = a + Math.sin(t * 1.7 + a * 3) * .05, ex = Math.cos(b) * L, ey = Math.sin(b) * L * .55 + 34, mx = Math.cos(b) * L * .55, my = Math.sin(b) * L * .75 - 26; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my - 14, ex, ey); g.quadraticCurveTo(mx, my + 34, 0, 8); g.closePath(); inked(g, c, 6); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(mx, my + 4, ex, ey); g.stroke(); }
  for (const [a, b] of [[-11, 10], [12, 12]]) { g.beginPath(); g.arc(a, b, 11, 0, 7); inked(g, '#6b4224', 5); } g.restore();
}
function sand(g, x, w, y, deep = 170) { g.beginPath(); g.moveTo(x - w * 1.55, y + deep); g.bezierCurveTo(x - w * 1.2, y + 60, x - w * 1.05, y + 2, x - w * .62, y); g.lineTo(x + w * .62, y); g.bezierCurveTo(x + w * 1.05, y + 2, x + w * 1.2, y + 60, x + w * 1.55, y + deep); g.closePath(); inked(g, lin(g, 0, y, 0, y + 130, [[0, '#ffe2a0'], [.4, '#eebb6e'], [1, '#b9824a']]), 7); g.fillStyle = 'rgba(150,96,40,.35)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(x + (hash(i) - .5) * w * 1.5, y + 12 + hash(i + 4) * 30, 6, 2.5, 0, 0, 7); g.fill(); } }
// the ship: waterline at 0, facing right, about 440 wide
function ship(g, t, lit = 1) {
  line2(g, 6, '#7a4a30', () => { g.moveTo(-182, -98); g.lineTo(-182, -196); }, 4); g.save(); g.beginPath(); g.rect(20, -190, 40, 92); inked(g, '#e8503f', 5); g.fillStyle = '#fff'; g.fillRect(20, -172, 40, 14); g.restore();
  for (let i = 0; i < 4; i++) { const k = (t * .35 + i / 4) % 1; g.globalAlpha *= .7 * (1 - k); g.fillStyle = '#fff'; g.beginPath(); g.arc(40 - 90 * k, -200 - 46 * k, 9 + 22 * k, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.beginPath(); g.rect(64, -178, 98, 80); inked(g, '#fff4dc', 5); g.beginPath(); g.rect(56, -184, 114, 10); inked(g, '#e8503f', 5); for (const x of [78, 104, 130]) { g.beginPath(); rr(g, x, -160, 19, 24, 4); inked(g, lit ? '#ffd35a' : '#8fb8c9', 4); }
  g.beginPath(); g.moveTo(-212, -100); g.lineTo(212, -100); g.quadraticCurveTo(236, -108, 246, -118); g.quadraticCurveTo(222, -40, 176, 26); g.lineTo(-186, 26); g.quadraticCurveTo(-216, -30, -212, -100); g.closePath(); inked(g, '#234a78', 7);
  g.save(); g.clip(); g.fillStyle = '#c93b34'; g.fillRect(-240, -16, 520, 60); g.fillStyle = '#fff'; g.fillRect(-240, -22, 520, 7); g.fillStyle = '#e9b765'; g.fillRect(-240, -124, 520, 32); g.restore();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-160 + i * 58, -56, 11, 0, 7); inked(g, lit ? '#ffdf7a' : '#9cc6d6', 5); }
}

// ---------- sea and sky ----------
let LN = 0; const HY = 122, gold = (t) => clamp((t - 5) / 10);
const shipPx = (t) => { const k = clamp(t / 16.8); return t < DROP + .6 ? [lerp(600, 850, k), lerp(.36, .2, k), 1] : [lerp(850, 760, ease((t - 17.6) / 1.1)), lerp(.2, .62, Math.pow(clamp((t - 17.6) / 1.1), 1.6)), Math.cos(Math.PI * ease((t - 17.6) / .5))]; };
export function sky(g, cam, t) {
  const k = gold(t), m = (a, b) => mixc(a, b, k); g.fillStyle = lin(g, 0, 0, 0, HY, [[0, m('#4fb3d6', '#7a4a8c')], [.55, m('#a9e0e6', '#f08a5d')], [1, m('#fff0c8', '#ffd98a')]]); g.fillRect(-160, 0, W + 320, HY + 2);
  const sx = 690, sy = lerp(34, 92, k); g.fillStyle = rad(g, sx, sy, 230, [[0, 'rgba(255,250,215,.95)'], [.12, 'rgba(255,240,180,.8)'], [1, 'rgba(255,220,140,0)']]); g.fillRect(sx - 240, 0, 480, HY + 2); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(sx, sy, 24, 0, 7); g.fill();
  for (let i = 0; i < 5; i++) { const x = ((i * 330 - cam.cx * .05 - t * 8) % 1500 + 1500) % 1500 - 200, y = 40 + hash(i) * 40; g.fillStyle = `rgba(255,255,255,${lerp(.75, .35, k)})`; for (let q = 0; q < 4; q++) { g.beginPath(); g.ellipse(x + q * 38, y - (q % 2) * 10, 38, 15, 0, 0, 7); g.fill(); } }
  g.fillStyle = lin(g, 0, HY, 0, h, [[0, m('#2fa5b5', '#d98a5e')], [.22, m('#1f8ba3', '#8a5f86')], [1, m('#12597d', '#2b3f73')]]); g.fillRect(-160, HY, W + 320, h);
  g.fillStyle = `rgba(255,240,190,${lerp(.3, .6, k)})`; for (let i = 0; i < 12; i++) { const y = HY + 4 + i * 13, w = 26 + i * 9 + Math.sin(t * 3 + i * 2) * 14; g.fillRect(sx - w / 2 + Math.sin(i * 5 + t) * 12, y, w, 3 + i * .3); }
  g.fillStyle = 'rgba(255,255,255,.2)'; const fl = LN === 2 ? flow(t) * .5 : 0; for (let i = 0; i < 26; i++) { const y = HY + 8 + hash(i) * 200, w = 20 + (y - HY) * .3, x = ((hash(i + 7) * 1500 + t * 12 - cam.cx * (y - HY) / 260 - fl * (y - HY) / 160) % 1500 + 1500) % 1500 - 200; g.fillRect(x, y, w, 3); }
  const [x, s, d] = shipPx(t); g.save(); g.translate(x, HY + 4 + Math.sin(t * 1.4) * 1.5); g.scale(s * (Math.abs(d) < .15 ? .15 : d), s); ship(g, t, t > 17.6 || k > .5); g.restore();
  if (t > 17.7 && t < 19) { g.fillStyle = 'rgba(255,250,210,.95)'; star(g, x - 26 * s, HY - 60 * s, 34 + 12 * Math.sin(t * 20), t); }
}
const flow = (t) => { const a = clamp(t, 3.6, ZOUT); return (a - 3.6) * 330; };
function sea(g, cam, t, i) {                                             // the near water: see-through, so half-sunk things still read
  const a = cam.cx - 760 / cam.z, b = cam.cx + 760 / cam.z, w = tide(t), k = gold(t), Y = (x) => w + Math.sin(x * .021 + t * 2.2) * 4 + Math.sin(x * .009 - t * 1.4) * 4;
  g.beginPath(); g.moveTo(a, 600); for (let x = a; x <= b; x += 18) g.lineTo(x, Y(x)); g.lineTo(b, 600); g.closePath(); g.save(); g.globalAlpha = .74; g.fillStyle = lin(g, 0, w, 0, w + 190, [[0, mixc('#2bb3c4', '#5a6fa8', k)], [.5, mixc('#157a9c', '#33508c', k)], [1, mixc('#0b4468', '#1b2a5c', k)]]); g.fill(); g.restore();
  g.strokeStyle = 'rgba(240,255,255,.9)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let x = a; x <= b; x += 18) x === a ? g.moveTo(x, Y(x)) : g.lineTo(x, Y(x)); g.stroke();
  const fl = i === 2 ? flow(t) : 0; g.strokeStyle = 'rgba(230,250,255,.4)'; g.lineWidth = 4; for (let n = Math.floor((a + fl) / 120) - 1; n * 120 < b + fl; n++) { const x = n * 120 - fl + hash(n) * 60, y = w + 20 + hash(n + 3) * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + hash(n) * 40, y); g.stroke(); }
}
// ---------- per-lane props ----------
const FINX = [[3.4, 2150], [4.4, 1760], [5.3, 1700], [7.2, 470], [7.8, 380]];
const finM = (t) => t < 7.8 ? [keys(FINX, t), -1] : t < 11.9 ? [170 + 250 * Math.cos((t - 7.8) * 1.5 + .57), Math.sin((t - 7.8) * 1.5 + .57) > 0 ? -1 : 1] : [lerp(finM(11.89)[0], 380, ease((t - 11.9) / .5)), 1];
const PARTS = [                                                          // Obsession's tower: [born, x, y above deck, draw, spin]
  [2.9, 0, 0, (g) => { g.beginPath(); g.rect(-98, -85, 196, 85); inked(g, '#c98548'); g.strokeStyle = 'rgba(80,40,15,.45)'; g.lineWidth = 3; for (const x of [-58, -20, 20, 58]) { g.beginPath(); g.moveTo(x, -83); g.lineTo(x, -2); g.stroke(); } g.beginPath(); rr(g, -76, -62, 40, 62, 6); inked(g, '#6a3d20', 5); g.beginPath(); g.arc(52, -46, 18, 0, 7); inked(g, '#bff0f5', 6); }, -1.1],
  [5.3, 0, 85, (g) => { g.beginPath(); g.rect(-78, -76, 156, 76); inked(g, '#e5a45c'); for (const x of [-52, -8, 36]) { g.beginPath(); g.rect(x, -56, 26, 30); inked(g, '#ffe27a', 5); } g.beginPath(); g.rect(-90, -80, 180, 10); inked(g, '#b01c3d', 5); }, 1.6],
  [6.4, 98, 60, (g) => { line2(g, 14, '#ff6f91', () => { g.moveTo(-18, -34); g.quadraticCurveTo(44, -10, 62, 56); g.quadraticCurveTo(68, 78, 100, 80); }); }, 2.2],
  [7.4, -128, 28, (g) => { g.beginPath(); g.moveTo(-36, -34); g.lineTo(32, -34); g.quadraticCurveTo(28, 2, 6, 2); g.lineTo(-14, 2); g.quadraticCurveTo(-34, 0, -36, -34); g.closePath(); inked(g, '#f4fbff', 6); g.fillStyle = '#c9f2ff'; for (const [a, b] of [[-20, 9], [-4, 12], [14, 9]]) { g.beginPath(); g.arc(a, -38, b, 0, 7); g.fill(); } }, -2.4],
  [8.5, 0, 161, (g) => { g.beginPath(); g.rect(-54, -68, 108, 68); inked(g, '#fff1d6'); g.fillStyle = '#e8503f'; g.fillRect(-51, -48, 102, 15); g.fillRect(-51, -18, 102, 15); g.beginPath(); g.rect(-66, -72, 132, 10); inked(g, '#b01c3d', 5); }, -1.9],
  [9.6, -72, 229, (g, t) => { line2(g, 6, '#7a4a30', () => { g.moveTo(0, 0); g.lineTo(0, -92); }, 5); g.beginPath(); g.moveTo(-2, -92); g.quadraticCurveTo(-34, -96 + Math.sin(t * 8) * 6, -66, -84 + Math.sin(t * 8 + 1) * 7); g.lineTo(-62, -52); g.quadraticCurveTo(-34, -62 + Math.sin(t * 8) * 6, -2, -52); g.closePath(); inked(g, '#ff3d5e', 5); }, 2.8],
  [10.5, 92, 150, (g, t) => { line2(g, 8, '#7a4a30', () => { g.moveTo(-22, 8); g.lineTo(18, 0); g.lineTo(18, -26); }, 5); g.save(); g.translate(18, -30); g.rotate(t * 5); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -22, 8, 22, 0, 0, 7); inked(g, i % 2 ? '#ffcf4d' : '#6fe0ff', 5); } g.restore(); }, -3],
];
function tower(g, t) {
  const b = base(t), fallen = t > COL ? t - COL : 0, sway = t > 12.95 ? .035 * Math.sin((t - 12.95) * 13) * clamp((t - 12.95) / .5) * (fallen ? 0 : 1) : 0;
  for (const [at, x, y, fn, spin] of PARTS) { if (t < at) continue; const k = outBack((t - at) / .28), q = Math.max(0, fallen - y * .0006); if (q > 1.3) continue; const Y = b - 28 - y; g.save(); g.translate(x + spin * 90 * q + sway * y * 1.3, Y + (q ? -60 * q + 620 * q * q : 0)); g.rotate(spin * q * 1.1 + sway); g.scale(k, k); fn(g, t); g.restore(); }
  if (fallen > .5) { const n = tide(t); g.save(); g.translate(0, n + 4); g.rotate(Math.sin(t * 1.8) * .04); g.beginPath(); g.rect(-130, -8, 260, 16); inked(g, '#d59a5a', 6); g.restore(); for (let i = 0; i < 5; i++) { g.save(); g.translate(-420 + i * 190 + (i > 1 ? 100 : 0) + Math.sin(t + i) * 8, n + 6 + Math.sin(t * 2 + i) * 4); g.rotate(.3 - i * .13); g.beginPath(); g.rect(-34, -7, 68, 14); inked(g, ['#e5a45c', '#b01c3d', '#fff1d6', '#c98548', '#e5a45c'][i], 5); g.restore(); } }
  else raft(g, 0, b - 10, 9);
}
function gull(g, x, y, t, fly) { g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, -14, 20, 12, -.15, 0, 7); inked(g, '#fff', 5); g.beginPath(); g.arc(-17, -26, 9, 0, 7); inked(g, '#fff', 5); g.beginPath(); g.ellipse(-17, -26, 7, 7, 0, 0, 7); g.fill(); g.fillStyle = '#ffb020'; path(g, [[-25, -28], [-39, -23], [-25, -21]]); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(-19, -28, 2.4, 0, 7); g.fill(); const f = fly ? Math.sin(t * 22) * 26 : 4; g.beginPath(); g.moveTo(-6, -18); g.quadraticCurveTo(8, -20 - f, 32, -16 - f); g.quadraticCurveTo(14, -6, -6, -12); g.closePath(); inked(g, '#b9c8d6', 4); g.restore(); }
const boing = (t) => t > ZOUT + .3 ? Math.exp(-(t - ZOUT - .3) * 2.6) * Math.sin((t - ZOUT) * 34) * 22 : 0;
export function world(g, cam, t, i, f) {
  if (i === 3) { const [x, d] = finM(t); if (t > 7.8 && t < 11.9 && d < 0) fin(g, x, tide(t) + 4, d, .85); }
  sand(g, 20, 330, 0);
  if (i === 1) { line2(g, 25, '#9a6a41', () => { g.moveTo(PALM + 50, 6); g.lineTo(PALM + 52, -34); }); g.fillStyle = '#e8bd85'; g.beginPath(); g.ellipse(PALM + 52, -46, 13, 5, 0, 0, 7); g.fill(); tower(g, t); }
  else if (i) palm(g, PALM, 6, t, i === 3 ? 322 : 238);
  if (i === 0) { const m = 1 - ease((t - 6) / 3.5); if (m > .02) { g.save(); g.translate(-52, 0); g.scale(1, m); path(g, [[-74, 4], [-66, -150], [-50, -166], [-34, -148], [-30, -44], [44, -44], [54, 4]]); inked(g, lin(g, 0, -160, 0, 0, [[0, '#ffe2a0'], [1, '#dda45a']]), 7); g.fillStyle = 'rgba(150,96,40,.4)'; for (const y of [-34, -16]) g.fillRect(-60, y, 100, 4); for (const x of [-66, -50, -34]) { g.beginPath(); g.arc(x, x === -50 ? -170 : -152, 8, 0, 7); inked(g, '#ffe2a0', 5); } g.restore(); } }
  if (i === 2) { const x = raftX(t), w = tide(t); rope2(g, t, x, w); raft(g, x, w - 2, t < 2.9 ? 4 + Math.min(5, Math.floor(t / .5)) : 9); }
}
function rope2(g, t, x, w) { const a = [PALM + 6, -178], b = [x - 112, w - 14], sag = lerp(70, 0, ease((t - 4) / 1.2)) + boing(t); line2(g, 7, '#f0d296', () => { g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, ...b); }, 6); for (const y of [-6, 1, 8]) line2(g, 5, '#f0d296', () => { g.moveTo(PALM - 16, a[1] + y); g.lineTo(PALM + 16, a[1] + y - 2); }, 4); }
export function worldFront(g, cam, t, i, f) {
  const w = tide(t);
  if (i === 1) { if (['hammer'].includes(f.act)) { const p = pt(f, f.arms[0][2]), e = pt(f, f.arms[0][1]), a = Math.atan2(p[1] - e[1], p[0] - e[0]); g.save(); g.translate(...p); g.rotate(a); line2(g, 7, '#c98548', () => { g.moveTo(0, 8); g.lineTo(0, -30); }, 5); g.beginPath(); g.rect(-13, -44, 32, 18); inked(g, '#8d9bb0', 5); g.restore(); const q = (t * 2.6 + .5) % 1; if (q < .3) { g.fillStyle = '#fff3b0'; star(g, f.x + 74, f.y - 12, 26 * (1 - q / .3), t); } }
    if (t > 12.2 && t < 14.4) { const k = ease((t - 12.2) / .7), up = clamp((t - COL) / .8), y = base(t) - storeys(t); gull(g, lerp(440, 46, k) + 300 * up, lerp(y - 190, y, k) - 160 * up, t, k < .98 || up > 0); } }
  if (i === 2 && f.act === 'row') { const A = pt(f, f.arms[1][2]), B = pt(f, f.arms[0][2]), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; const U = Math.atan2(Math.max(.75, u[1]), u[0] * .5 + .1), c = [Math.cos(U), Math.sin(U)]; line2(g, 7, '#c98548', () => { g.moveTo(B[0] - c[0] * 52, B[1] - c[1] * 52); g.lineTo(B[0] + c[0] * 92, B[1] + c[1] * 92); }, 5); g.save(); g.translate(B[0] + c[0] * 106, B[1] + c[1] * 106); g.rotate(U); g.beginPath(); g.ellipse(0, 0, 28, 12, 0, 0, 7); inked(g, '#e5a45c', 5); g.restore(); }
  if (i === 3 && !(t > 12.45)) { const [x, d] = finM(t); if (!(t > 7.8 && t < 11.9 && d < 0)) fin(g, x, w + 4, d); }
  sea(g, cam, t, i);
  if (i === 0) { const c = crownAt(t, f); if (c) crown(g, ...c); }
  if (i !== 3 && t < 4.5) fin(g, 560 + (i === 2 ? 200 : 0) + 90 * Math.sin(t * 1.3 + i), w + 5, Math.cos(t * 1.3 + i) > 0 ? 1 : -1, .85);
  if (i === 3) { splash(g, 480, w, t, 1.4, 24, 1.1); if (t > 1.5 && t < 7.05 && f.act === 'swim') { g.fillStyle = '#e9fbff'; for (let k = 0; k < 7; k++) { const q = (t * 3 + k / 7) % 1; g.globalAlpha = .8 * (1 - q); g.beginPath(); g.arc(f.x - f.dir * (74 + 46 * q), w - 26 * Math.sin(Math.PI * q) * (.4 + hash(k)), 9 - 5 * q, 0, 7); g.fill(); } g.globalAlpha = 1; }
    splash(g, 380, w, t, 12.45, 16, .8); if (t > 12.45) fish(g, 380, w - 34 * outBack((t - 12.45) / .35) + 4 + Math.sin(t * 3) * 4, 1.05, t); }
  if (i === 1) { splash(g, -60, w, t, 13.95, 26, 1.3); splash(g, 120, w, t, 14.05, 20, 1.1); }
  if (i === 0 && t > 12) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (const k of [0, .5]) { const q = (t * .7 + k) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(f.x, w + 2, 36 + 50 * q, 6 + 6 * q, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
}
function crownAt(t, f) { if (t < 16.0) return null; const p = pt(f, f.arms[0][2]); return [p[0] + 2, p[1] - 14, .1, 1.05]; }
export const flash = (t) => t >= DROP ? Math.exp(-(t - DROP) * 5) : 0;
export const near = (i, t) => i === 1 && t > COL && t < 14.3 ? 1.6 : i === 3 && t > 4.4 && t < 7 ? .35 : t > 18.2 ? .5 : 0;
export const opts = (i, t) => { const o = {}; if (i === 0) { if (t > 16.0) o.gear = null; if (t > 16.9) o.glow = .7; } if (i === 1 && t > 2.9 && t < COL) { o.eyes = '#fff'; o.glow = .35; } if (i === 3) o.sweat = t > 4.4 && t < 9 ? 1 : 0; if (i === 2) o.sweat = t > 8 && t < 14 ? 1 : 0; return o; };
export const pose = (i, t, f) => { f.noRope = i === 2; };
export const override = (i) => { LN = i; return false; };
const bubble = (g, txt, x, y, s, t, a, b, col) => { if (t < a || t > b) return; const k = outBack((t - a) / .2) * clamp((b - t) / .1); g.save(); g.translate(x, y); g.scale(k, k); g.font = `italic 800 ${s}px BC`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#080914'; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
export function laneOver(g, t, i) { if (i === 3) bubble(g, 'Hi.', 800, 180, 56, t, 12.95, 14.6, '#ffd9a8'); if (i === 0 && t > 14.5 && t < DROP) { const k = clamp((t - 14.5) / .8); const v = g.createRadialGradient(540, 200, 170, 540, 200, 640); v.addColorStop(0, 'rgba(10,8,34,0)'); v.addColorStop(1, `rgba(10,8,34,${.75 * k})`); g.fillStyle = v; g.fillRect(-160, 0, W + 320, h); } }
export const sayFix = (i, t, hx, hy, w) => { const top = TOP + i * PITCH; if (i === 0 && t > 14) return [clamp(hx - w / 2, 150, 930 - w), top + 88]; if (i === 3 && t > 8) return [clamp(hx + 70, 150, 930 - w), top + 130]; return null; };

// ---------- the break-out ----------
function bigHull(g, t) {                                                // the ship's side slides over all four lanes
  const x = lerp(1180, -260, clamp((t - 18.65) / .6)) + (t > 19.25 ? -(t - 19.25) * 2400 : 0), L = 1560; if (x + L < 0) return;
  g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip(); g.translate(x, 0);
  g.beginPath(); g.moveTo(-60, TOP - 20); g.quadraticCurveTo(20, 900, 210, 1620); g.lineTo(150, H + 40); g.lineTo(L - 60, H + 40); g.lineTo(L, TOP - 20); g.closePath(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.fillStyle = lin(g, 0, TOP, 0, 1600, [[0, '#2f629c'], [1, '#1b3a63']]); g.fill();
  g.save(); g.clip(); g.fillStyle = '#c93b34'; g.fillRect(-100, 1380, L + 200, 700); g.fillStyle = '#fff'; g.fillRect(-100, 1356, L + 200, 24); g.fillStyle = '#e9b765'; g.fillRect(-100, TOP - 30, L + 200, 90); g.fillStyle = INK; g.fillRect(-100, TOP + 60, L + 200, 9);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(250 + i * 230, 660 + r * 380, 62, 0, 7); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffdf7a'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#e9b765'; g.stroke(); } g.restore();
  g.restore(); g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip(); g.fillStyle = '#157a9c'; const k = ease((t - 18.65) / .4) * (t > 19.25 ? clamp((19.7 - t) / .4) : 1); g.beginPath(); g.moveTo(-20, H); for (let q = -20; q <= W + 20; q += 30) g.lineTo(q, H - 410 * k - 30 * Math.sin(q * .02 + t * 9)); g.lineTo(W + 20, H); g.fill(); g.strokeStyle = '#f0ffff'; g.lineWidth = 16; g.stroke(); g.restore();
}
function deck(g, t) {
  const q = t - PANO, k = ease((t - 22.95) / .8), z = lerp(1.1, .78, k), cx = lerp(715, 515, k), cy = lerp(985, 1000, k), bob = Math.sin(t * 1.8) * 6;
  g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip();
  g.fillStyle = lin(g, 0, TOP, 0, 1330, [[0, '#2b2a63'], [.45, '#8a4a8f'], [.75, '#f2816b'], [1, '#ffd58a']]); g.fillRect(0, TOP, W, H);
  g.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 2 + i)); g.beginPath(); g.arc(hash(i) * W, TOP + 20 + hash(i + 9) * 330, 1.6 + 2 * hash(i + 3), 0, 7); g.fill(); } g.globalAlpha = 1;
  g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy);
  const WL = 1290; g.fillStyle = rad(g, 180, WL - 40, 420, [[0, 'rgba(255,250,215,1)'], [.16, 'rgba(255,240,180,.95)'], [.2, 'rgba(255,220,140,.5)'], [1, 'rgba(255,200,120,0)']]); g.fillRect(-300, 700, 1000, WL - 700);
  for (let i = 0; i < 5; i++) { const x = ((i * 380 - q * 26) % 1900 + 1900) % 1900 - 420, y = 720 + hash(i + 2) * 260; g.fillStyle = 'rgba(255,205,190,.38)'; for (let n = 0; n < 4; n++) { g.beginPath(); g.ellipse(x + n * 56, y - (n % 2) * 16, 60, 20, 0, 0, 7); g.fill(); } }
  g.fillStyle = lin(g, 0, WL - 40, 0, WL + 460, [[0, '#d97f6e'], [.18, '#6c5792'], [1, '#1b2356']]); g.fillRect(-600, WL - 40, 2300, 1400);
  g.fillStyle = 'rgba(255,225,170,.5)'; for (let i = 0; i < 9; i++) { const w = 90 + i * 22 + Math.sin(t * 3 + i) * 26; g.fillRect(180 - w / 2, WL - 34 + i * 12, w, 5); }
  // the island on its rope
  const S = 1.85, SX = 690, deckY = WL - 100 * S + bob;
  g.save(); g.translate(-12, WL + 4 + Math.sin(t * 1.8 + 1) * 7); g.scale(.62, .62); g.rotate(.05 * Math.sin(t * 2)); sand(g, 0, 150, -46, 110); palm(g, 10, -44, t, 250); g.restore();
  const hx = 372; line2(g, 7, '#f0d296', () => { g.moveTo(-4, WL - 118 + Math.sin(t * 1.8 + 1) * 7); g.quadraticCurveTo(170, WL - 92 + 8 * Math.sin(t * 5), hx - 40, deckY - 26); }, 6);
  g.save(); g.translate(SX, WL + bob); g.scale(S, S); ship(g, t, 1); g.restore();
  const mast = [SX - 182 * S, WL - 196 * S + bob], fun = [SX + 22 * S, WL - 188 * S + bob]; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(...mast); g.quadraticCurveTo((mast[0] + fun[0]) / 2, mast[1] + 74, ...fun); g.stroke(); for (let i = 1; i < 9; i++) { const u = i / 9, x = lerp(mast[0], fun[0], u), y = (1 - u) * (1 - u) * mast[1] + 2 * u * (1 - u) * (mast[1] + 74) + u * u * fun[1] + 9; g.fillStyle = 'rgba(255,225,130,.35)'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = ['#ffe27a', '#ff9d8a', '#9df0d0'][i % 3]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  const man = (x, y, c, acts, o = {}) => { g.save(); g.translate(x, y); const f = figureAt({ x: [[0, 0]], acts }, t); f.noRope = true; g.fillStyle = 'rgba(8,6,24,.35)'; g.beginPath(); g.ellipse(0, 2, 40, 5, 0, 0, 7); g.fill(); drawFigure(g, f, { ...c, t, ...o }); if (o.then) o.then(f); g.restore(); };
  // Obsession, on the cabin roof, adding a floor to the ship
  const roof = WL - 184 * S + bob, RX = SX + 104 * S; g.save(); g.translate(RX + 14, roof); g.beginPath(); g.rect(-70, -34, 150, 34); inked(g, '#e5a45c', 7); if (t > 21.2) { const e = outBack((t - 21.2) / .3); g.translate(0, -34); g.scale(e, e); g.beginPath(); g.rect(24, -44, 60, 44); inked(g, '#ffcf4d', 6); } g.restore();
  man(RX - 36, roof - 34, CAST[1], [[0, 'hammer']], { eyes: '#fff', then: (f) => { const p = pt(f, f.arms[0][2]), e = pt(f, f.arms[0][1]); g.save(); g.translate(...p); g.rotate(Math.atan2(p[1] - e[1], p[0] - e[0])); line2(g, 7, '#c98548', () => { g.moveTo(0, 8); g.lineTo(0, -30); }, 5); g.beginPath(); g.rect(-13, -44, 32, 18); inked(g, '#8d9bb0', 5); g.restore(); } });
  man(hx + 28, deckY, CAST[2], [[0, 'idle', { dir: 1 }], [23.0, 'look', { dir: -1 }], [23.9, 'shrug', { dir: -1 }]], { then: null, rope: 1 });
  const on = t > 22.5, ck = clamp((t - 22.05) / .45);
  man(548, deckY, CAST[0], [[0, 'shiver'], [21.6, 'idle'], [22.6, 'crossed']], { gear: on ? 'crown' : null, then: (f) => { if (t < 22.6) { const n = f.neck, p = [f.hip[0] + n[0], f.hip[1] + n[1]], u = f.hip; g.beginPath(); g.moveTo(p[0] - 24, p[1] + 2); g.quadraticCurveTo(p[0], p[1] - 12, p[0] + 24, p[1] + 2); g.quadraticCurveTo(u[0] + 40, u[1] - 10, u[0] + 30, u[1] + 24); g.lineTo(u[0] - 32, u[1] + 24); g.quadraticCurveTo(u[0] - 42, u[1] - 10, p[0] - 24, p[1] + 2); g.closePath(); inked(g, '#fff4dc', 6); g.save(); g.clip(); g.fillStyle = '#ff9d8a'; g.fillRect(u[0] - 60, u[1] - 26, 120, 9); g.fillRect(u[0] - 60, u[1] + 2, 120, 9); g.restore(); } } });
  man(684, deckY, CAST[3], [[0, 'idle', { dir: -1 }], [20.4, 'lowcrown', { dir: -1, blend: .3 }], [22.5, 'pump', { dir: -1 }]], { glow: .3, then: (f) => { if (!on) { const p = pt(f, f.arms[0][2]), hd = [548 - 684 + 2, -206]; crown(g, lerp(p[0], hd[0], ck), lerp(p[1] - 12, hd[1] - 12, ck) - 60 * Math.sin(Math.PI * ck), -6.283 * ck, 1.05); } } });
  if (on && t < 23.1) { g.fillStyle = '#fff8d0'; star(g, 578, deckY - 226, 30 * clamp((23.1 - t) / .5), t); }
  // the not-shark keeps up
  const jx = 820 - ((t - PANO) * .0), a = ((t - 19.9) % 1.7) / 1.7; if (t > 19.9) { const y = WL + 95 - 150 * Math.sin(Math.PI * clamp(a / .6)); if (a < .6) { g.save(); g.translate(lerp(690, 880, a / .6), y); g.rotate(lerp(-.6, .7, a / .6)); fish(g, 0, 0, .8, t, 1); g.restore(); } }
  g.beginPath(); g.moveTo(-600, WL + 1400); const Y = (x) => WL + 42 + Math.sin(x * .016 + t * 2.4) * 9; for (let x = -600; x <= 1700; x += 24) g.lineTo(x, Y(x)); g.lineTo(1700, WL + 1400); g.closePath(); g.save(); g.globalAlpha = .9; g.fillStyle = lin(g, 0, WL, 0, WL + 460, [[0, '#6b5a9c'], [.3, '#3c4488'], [1, '#141a48']]); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,235,220,.9)'; g.lineWidth = 7; g.beginPath(); for (let x = -600; x <= 1700; x += 24) g.lineTo(x, Y(x)); g.stroke();
  g.strokeStyle = 'rgba(255,220,210,.3)'; g.lineWidth = 6; for (let i = 0; i < 40; i++) { const x = ((hash(i) * 2300 - q * 230) % 2300 + 2300) % 2300 - 600, y = WL + 80 + hash(i + 5) * 560; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + 60 * hash(i + 2), y); g.stroke(); }
  g.restore();
  const X = (x) => 540 + (x - cx) * z, Yy = (y) => 960 + (y - cy) * z;
  bubble(g, 'Thank you.', X(540), Yy(deckY - 262), 58, t, 20.4, 22.0, '#dcc6ff'); bubble(g, 'HE SAID IT!', X(650), Yy(deckY - 300), 76, t, 22.5, 23.7, '#ffe2a6'); bubble(g, 'I forgot to untie it.', 380, Yy(deckY - 290), 56, t, 23.85, 25.25, '#b6ecff');
}
export function after(g, t, { camOf }) {
  if (t < DROP) return;
  if (t < PANO) {
    const f = figureAt(CAST[0], t), c = camOf(0, t), p = crownAt(t, f), x = 540 + (p[0] - c.cx) * c.z * LK, y = TOP + (h / 2 + (p[1] - c.fy) * c.z) * LK, q = t - DROP, a = clamp(q / .06) * clamp((19 - t) / .7);
    g.save(); g.beginPath(); g.rect(0, TOP, W, 4 * PITCH - 7); g.clip(); g.globalCompositeOperation = 'lighter'; const R = 1500 * ease(q / .35);
    for (let i = 0; i < 13; i++) { const b = i * Math.PI * 2 / 13 + q * .32, w = .055 + .05 * hash(i); g.globalAlpha = a * (.34 + .16 * Math.sin(t * 9 + i)); g.fillStyle = rad(g, x, y, Math.max(1, R), [[0, '#fff3b8'], [.5, '#e0a040'], [1, 'rgba(120,70,10,0)']]); g.beginPath(); g.moveTo(x, y); g.arc(x, y, Math.max(1, R), b - w, b + w); g.fill(); }
    g.globalAlpha = a * lerp(.8, .3, clamp(q / .6)); g.fillStyle = rad(g, x, y, 190, [[0, '#fff6cf'], [1, 'rgba(160,100,20,0)']]); g.fillRect(x - 200, y - 200, 400, 400); g.restore();
    g.save(); g.fillStyle = '#fffdf0'; g.globalAlpha = a; star(g, x, y, lerp(120, 58, ease(q / .7)) + 12 * Math.sin(t * 16), q * .7); g.restore(); crown(g, x, y, .1, 1.05 * c.z * LK);
  } else deck(g, t);
  if (t > 18.65) bigHull(g, t);
}
