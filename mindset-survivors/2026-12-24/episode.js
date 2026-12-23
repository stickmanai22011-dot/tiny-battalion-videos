// EPISODE: Can You Outrun the Snowball? It grows as long as you run from it.
import { ACT, figureAt, drawFigure, pt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { W, H, mixc, lin, rad } from '../src/util.js';
import { camOf } from '../src/lanes.js';
export const FORMAT = 'lanes', SONG = { file: 'sonf', drop: 15, songDrop: 29.85 }, DUR = 31.4;
export const TITLE = ['CAN YOU OUTRUN', 'THE SNOWBALL?'];
export const START = 200, END = 4700, LANE_H = 300, PITCH = 307, TOP = 352, LK = 300 / 372, h = 372;
const osc = (t, f, a = 1) => Math.sin(t * f * 2 * Math.PI) * a, TAU = Math.PI * 2;
const PO = (lean, th, kn, sh, el, o = {}) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o });
ACT.splat = (tl, d, t) => PO(0, [30 + osc(t, 2.1, 7), -30 + osc(t, 2.4, 7)], [12, -12], [122 + osc(t, 2.6, 13), -122 + osc(t, 2.2, 13)], [22, -22], { anchor: 'hip' });
ACT.poke = (tl) => { const k = ease((tl - .25) / .25); return PO(lerp(-6, 10, k), [16, -14], [8, 6], [lerp(30, 92, k), -14], [lerp(95, 0, k), 24], { nod: lerp(-6, 6, k) }); };
ACT.brake = (tl, d, t) => PO(-20, [40, -4], [10, 14], [-40, 70], [30, 50], { nod: 6 + osc(t, 7, 2) });
ACT.toss = (tl) => { const k = ease((tl - .12) / .2); return PO(lerp(-14, 24, k), [22, -20], [10, 8], [lerp(-150, 84, k), lerp(70, -30, k)], [lerp(-50, 6, k), 26], { nod: -4 }); };
ACT.free = (tl, d, t) => PO(-6, [16, -16], [6, 6], [150 + osc(t, 1.6, 10), -150 - osc(t, 1.6, 10)], [14, -14], { nod: -10 });

const BURST = [20.85, 15, 19.45, 21.15], EAT = [3.1, 99, 99, 9.4];             // when each ball bursts / swallows its runner
const HIT = [20.05, 99, 18.0, 20.3];
export const BALL = [
  { x: [[0, -90], [1.7, 80], [3.1, 218], [3.35, 310], [8.5, 2350], [14, 3560], [19.7, 4300]], r: [[0, 62], [3.1, 72], [3.35, 112], [8, 136], [16, 152]] },
  { x: [[0, 10], [2, 760], [4.2, 1700], [6, 2470], [8, 3140], [9.8, 3560], [13, 3890], [15, 4072]], r: [[0, 62], [3, 88], [8, 142], [11, 158]] },
  { x: [[0, 0], [5, 1130], [9, 2060], [13, 3010], [18, 4190], [18.7, 4336]], r: [[0, 62], [5, 88], [13, 144]] },
  { x: [[0, 0], [2, 480], [6, 1650], [9.4, 2840], [9.65, 2950], [14, 3700], [19.9, 4330]], r: [[0, 62], [5, 92], [9.4, 138], [16, 150]] },
];
const bx = (i, t) => keys(BALL[i].x, t), br = (i, t) => keys(BALL[i].r, t);
for (const [i, b] of BALL.entries()) { b.a = [0]; for (let k = 1; k <= 31 * 60; k++) { const t = k / 60; b.a.push(b.a[k - 1] + (bx(i, t) - bx(i, t - 1 / 60)) / br(i, t)); } }
const raw = (i, t) => { const q = clamp(t, 0, 30.9) * 60, k = Math.floor(q), A = BALL[i].a; return lerp(A[k], A[k + 1], q - k); };
const REL = (i, t) => raw(i, t) - (EAT[i] < 99 ? raw(i, EAT[i]) : 0);
const STOP = [18.2, 99, 99, 18.5], AIM = [0, 3].reduce((o, i) => (o[i] = Math.ceil((REL(i, 19.95) - .4) / TAU) * TAU, o), {});
const ang = (i, t) => t > STOP[i] ? lerp(REL(i, t), AIM[i], ease((t - STOP[i]) / 1.6)) : REL(i, t);
const ups = []; for (let t = 3.8; t < 17; t += .01) if (Math.floor(ang(0, t) / TAU) > Math.floor(ang(0, t - .01) / TAU)) ups.push(t);   // when Ego's head comes round

const after0 = BALL[0].x.slice(3), after3 = BALL[3].x.slice(4);
export const CAST = [
  { name: 'EGO', col: '#b58cff', dark: '#7a55c9', gear: 'crown', x: [[0, 300], [3.1, 300], ...after0, [20.85, 4300]],
    acts: [[0, 'crossed'], [1.8, 'flex'], [3.1, 'splat'], [20.85, 'free']],
    cam: [[0, .98, 0, -60], [1.7, .98, 0, -40], [1.75, 1.22, 0, -30], [3.0, 1.22, 0, -30], [3.3, .84, 0, 60], [9, .79, 0, 60], [19.3, .79, 0, 70], [20.0, .8, 0, 60], [21.1, .95, 0, 30]] },
  { name: 'OBSESSION', col: '#ff3d5e', dark: '#b01c3d', x: [[0, 250], [8, 3780], [9.7, 4690], [13.9, 4690], [15, 4246], [15.35, 4080], [99, 4080]],
    d: [[0, 250], [8, 3780], [9.7, 4690], [13.9, 4690], [15, 5134], [15.35, 5300]], y: [[4.05, 0], [4.3, -62], [4.55, 0], [14.6, 0], [14.98, -66], [15.35, 0]],
    acts: [[0, 'sprint'], [4.05, 'leap', { blend: .08 }], [4.55, 'sprint', { blend: .1 }], [9.7, 'pull'], [10.95, 'idle', { dir: -1 }], [12.6, 'ready', { dir: -1 }], [13.9, 'sprint', { dir: -1 }], [14.6, 'leap', { dir: -1, blend: .12 }], [15.35, 'ready', { dir: -1, blend: .2 }], [15.9, 'shrug', { dir: -1 }], [17.35, 'toss'], [18.3, 'idle'], [19.4, 'toss', { dir: -1 }], [20.2, 'cheer', { dir: -1 }]],
    cam: [[0, .98, 0, -60], [3, .9, 0, -80], [5, .8, 0, -170], [8, .76, 0, -170], [9.6, .85, 0, -20], [10.9, .9, 0, -60], [11.2, .78, 0, -290], [11.9, .78, 0, -290], [11.92, 1.3, 2, -10], [12.9, 1.4, 6, -10], [12.92, .78, 0, -330], [13.9, .78, 0, -330], [14.95, .78, 0, -90], [16, 1.05, 0, 40], [21, 1.05, 0, 40]] },
  { name: 'DISCIPLINE', col: '#37c8ff', dark: '#1779b8', gear: 'pack', x: [[0, 260], [18.05, 4530], [18.5, 4580], [99, 4580]],
    acts: [[0, 'run'], [18.05, 'brake', { blend: .1 }], [18.55, 'idle', { dir: -1 }], [18.95, 'poke', { dir: -1 }], [19.75, 'shrug', { dir: -1 }], [20.0, 'toss'], [20.7, 'cheer']],
    cam: [[0, .98, 0, -60], [5, .88, 0, -90], [9, .8, 0, -120], [12, .76, 0, -130], [18, .76, 0, -130], [18.6, .8, 0, -110], [19.6, .84, 0, -80], [20.4, 1, 0, 0]] },
  { name: 'MOTIVATION', col: '#ffb020', dark: '#c47508', gear: 'band', x: [[0, 260], [1.75, 860], [2.05, 1010], [4.6, 2760], [5.3, 2990], [9.4, 3000], [9.65, 2950], ...after3.slice(1), [21.5, 4330]],
    y: [[1.7, 0], [1.88, -58], [2.05, -15], [9.4, -15], [9.42, 0]],
    acts: [[0, 'sprint'], [1.7, 'leap', { blend: .08 }], [2.0, 'floor', { blend: .12 }], [9.4, 'splat'], [21.15, 'free']],
    cam: [[0, .98, 0, -60], [2, .98, 0, -10], [4.6, .98, 0, 40], [5.5, 1.1, 0, 20], [6.7, 1.1, 0, 20], [8.2, .86, 0, -190], [9.3, .86, 0, -120], [9.8, .8, 0, 60], [19.5, .79, 0, 60], [21.6, .95, 0, 30]] },
];
const swallowed = (i, t) => t >= EAT[i] && t < BURST[i];

export const SAY = [
  [3, .15, 1.45, 'NEW ME! GOOO!', 38], [0, .5, 1.65, 'Tiny.', 40], [1, 1.0, 2.1, 'Faster.', 34], [2, 1.7, 3.0, 'Same pace.', 34], [0, 1.95, 3.02, "I don't run.", 33], [3, 2.6, 4.2, 'WOOOO!', 46],
  ...ups.slice(0, 3).map((u, k) => [0, u - .42, u + .5, ["It's...", '...still...', '...tiny.'][k], 38]),
  [2, 5.7, 7.0, 'Every step counts.', 31], [3, 5.35, 6.5, 'I LOST IT!', 38], [1, 6.7, 7.9, 'FASTER!!', 46], [3, 6.9, 8.1, 'Break time.', 34], [2, 8.1, 9.3, 'Is it... bigger?', 32], [3, 8.75, 9.35, '...huh?', 38],
  [2, 13.0, 14.3, 'Same... pace...', 32], [1, 9.95, 10.9, 'LOCKED?!', 42, 'L'], [1, 11.95, 12.85, 'Fine.', 31, 'L'], [1, 16.0, 17.2, 'It was just snow.', 36], [1, 17.4, 18.7, 'TURN AROUND!', 46], [2, 19.6, 20.35, 'Oh.', 40],
  [0, 20.12, 20.85, "OK. It's big.", 38], [3, 20.36, 21.15, 'ONE MORE TIME!', 38],
];
export const RANK = [[0, 20.95, 'FREE'], [0, 3.5, 'OUT'], [1, 15.45, '1ST'], [2, 19.6, 'FREE'], [3, 21.25, 'FREE'], [3, 9.7, 'OUT']];
export const SHOTS = [['hook', 0, 'four snowballs roll'], ['race', 1.7, 'four ways to run'], ['eat', 3.1, 'ego swallowed'], ['rest', 5.3, 'motivation relaxes'], ['door', 9.7, 'dead end'], ['turn', 11, 'obsession turns'], ['burst', 15, 'just snow'], ['pass', 17.3, 'turn around'], ['man', 21.95, 'snowman, one more ball'], ['line', 26.1, 'end card']];
export const SIGNS = ['CLOSED'];
const steps = (a, b, e, gain) => { const r = []; for (let t = a; t < b; t += e) r.push({ t, type: 'step', gain }); return r; };
export const CUES = [
  { t: 0, type: 'rumble', dur: 15, gain: .7 }, ...steps(.1, 9.7, .28, .5), ...steps(9.9, 18, .5, .4), { t: 1.72, type: 'whoosh' }, { t: 2.05, type: 'thud', gain: .5 }, { t: 2.1, type: 'slide', dur: 3.1, gain: .7 },
  { t: 3.1, type: 'thud' }, { t: 3.12, type: 'splash', gain: .6 }, { t: 4.05, type: 'whoosh', gain: .7 }, { t: 5.35, type: 'ding' }, { t: 8.75, type: 'record', gain: .7 }, { t: 9.4, type: 'thud' }, { t: 9.42, type: 'splash', gain: .6 },
  ...[9.9, 10.25, 10.6].map((t) => ({ t, type: 'grab' })), { t: 11.95, type: 'heart' }, { t: 12.45, type: 'heart' }, { t: 13.1, type: 'heart' }, { t: 13.9, type: 'whoosh', gain: .8 }, { t: 14.6, type: 'whoosh' }, { t: 15, type: 'boom' }, { t: 15.02, type: 'splash' }, { t: 15.5, type: 'ding', gain: .7 },
  { t: 17.55, type: 'whoosh' }, { t: 18, type: 'pop' }, { t: 18.02, type: 'thud', gain: .5 }, { t: 19.3, type: 'pop' }, { t: 19.45, type: 'boom', gain: .6 }, { t: 19.47, type: 'splash', gain: .8 }, { t: 19.6, type: 'whoosh' }, { t: 20.05, type: 'pop' }, { t: 20.15, type: 'whoosh', gain: .6 }, { t: 20.35, type: 'pop' },
  { t: 20.85, type: 'boom', gain: .6 }, { t: 20.87, type: 'splash', gain: .8 }, { t: 21.15, type: 'boom', gain: .7 }, { t: 21.17, type: 'splash', gain: .8 }, { t: 21.8, type: 'whoosh' }, { t: 22.7, type: 'pop' }, { t: 23.5, type: 'slide', dur: .9, gain: .6 }, { t: 24.35, type: 'record', gain: .6 }, { t: 24.4, type: 'thud', gain: .5 }, { t: 25.15, type: 'whoosh', gain: .8 },
  { t: 26.2, type: 'boom', gain: .6 }, { t: 27.2, type: 'boom', gain: .8 }, { t: 28.2, type: 'ding', gain: .7 },
];
export const LINE = [['RUNNING FROM IT', 640, 124, '#cfe9ff', 26.2], ['MADE IT BIGGER.', 800, 140, '#fff', 26.5], ['FACING IT', 1010, 170, '#ff3d5e', 27.2], ['MADE IT SNOW.', 1180, 140, '#fff', 27.5]], ASK = ['What are you running from?', 28.2];
export const hazardX = (t) => t < 15 ? bx(1, t) : 4072 - 4000 * ease((t - 15) / .5);
export const flash = (t) => Math.max(0, ...BURST.map((s, i) => t >= s ? Math.exp(-(t - s) * 6) * (i === 1 ? .95 : .35) : 0));
export const near = (i, t) => t < BURST[i] ? .12 + .45 * clamp((br(i, t) - 62) / 90) * clamp(1 - (keys(CAST[i].x, t) - bx(i, t) - br(i, t)) / 500) : 0;

// ---------- the mountain ----------
const slope = (cx) => .16 * (1 - ease((cx - 3750) / 450));
const tilt = (i, t) => slope(camOf(i, t).cx);
const scr = (i, t, x, y) => { const c = camOf(i, t), a = slope(c.cx), dx = x - c.cx, X = c.cx + dx * Math.cos(a) - y * Math.sin(a), Y = dx * Math.sin(a) + y * Math.cos(a), k = c.z * LK; return [540 + (X - c.cx) * k, TOP + i * PITCH + h * LK / 2 + (Y - c.fy) * k, k]; };
const up1 = (n) => Math.abs(Math.sin(n * .8)) * .5 + Math.abs(Math.sin(n * .33 + 1)) * .5;
function peaks(g, ox, base, amp, w, hw, a, b, seed) {                          // sharp faceted summits, one lit side
  const st = w, i0 = Math.floor((ox - 300) / st) - 1; for (let i = i0; i < i0 + (W + 600) / st + 3; i++) {
    const x = i * st - ox + hash(i + seed) * st * .4, y = base - amp * (.55 + .45 * hash(i * 3 + seed)), l = hw * (.8 + .4 * hash(i + seed * 2));
    g.fillStyle = b; g.beginPath(); g.moveTo(x - l, base + 60); g.lineTo(x, y); g.lineTo(x + l, base + 60); g.fill();
    g.fillStyle = a; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * .32, y + (base - y) * .42); g.lineTo(x + l * .12, y + (base - y) * .5); g.lineTo(x + l * .4, base + 60); g.lineTo(x + l, base + 60); g.fill();
  }
}
export function sky(g, cam, t, hh = h, s = 1) {
  g.fillStyle = lin(g, 0, 0, 0, hh, [[0, '#155a78'], [.35, '#3fa3b0'], [.6, '#ffd7a0'], [.85, '#ffb38a']]); g.fillRect(-140, 0, W + 280, hh);
  g.fillStyle = rad(g, 860, hh * .52, 260 * s, [[0, 'rgba(255,248,210,.95)'], [.16, 'rgba(255,240,190,.8)'], [.2, 'rgba(255,220,160,.35)'], [1, 'rgba(255,220,160,0)']]); g.fillRect(-140, 0, W + 280, hh);
  peaks(g, cam.cx * .05, hh * .74, 170 * s, 230 * s, 190 * s, '#ffc9a6', '#7fa6bd', 2);
  peaks(g, cam.cx * .12 + 90, hh * .84, 130 * s, 170 * s, 150 * s, '#c5dbe2', '#487b98', 5);
}
export function pine(g, x, y, s, rot = 0, tone = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = '#4b2f2a'; g.fillRect(-6, -22, 12, 26);
  for (const [w, b, tp] of [[46, -14, -72], [37, -48, -108], [26, -84, -142]]) { g.fillStyle = mixc('#0f4a4a', '#3b8d86', tone); g.beginPath(); g.moveTo(-w, b); g.lineTo(0, tp); g.lineTo(w, b); g.quadraticCurveTo(0, b + 9, -w, b); g.fill();
    g.fillStyle = '#f2fbff'; g.beginPath(); g.moveTo(0, tp - 3); g.lineTo(w * .55, b - (b - tp) * .42); g.lineTo(w * .25, b - (b - tp) * .5); g.lineTo(0, b - (b - tp) * .36); g.lineTo(-w * .3, b - (b - tp) * .52); g.lineTo(-w * .55, b - (b - tp) * .42); g.fill(); }
  g.restore();
}
function logP(g) { g.fillStyle = '#3a221d'; rr(g, -44, -34, 88, 34, 14); g.fill(); g.fillStyle = '#8c5b3f'; rr(g, -40, -30, 80, 26, 11); g.fill(); g.fillStyle = '#e8c08c'; g.beginPath(); g.ellipse(34, -17, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#f2fbff'; rr(g, -38, -36, 66, 10, 5); g.fill(); }
function post(g) { g.fillStyle = '#3a221d'; g.fillRect(-6, -78, 12, 80); g.beginPath(); g.moveTo(-34, -80); g.lineTo(26, -80); g.lineTo(44, -64); g.lineTo(26, -48); g.lineTo(-34, -48); g.fill(); g.fillStyle = '#e0a060'; g.beginPath(); g.moveTo(-30, -76); g.lineTo(24, -76); g.lineTo(38, -64); g.lineTo(24, -52); g.lineTo(-30, -52); g.fill(); g.fillStyle = '#3a221d'; g.fillRect(-20, -66, 38, 5); }
function sled(g) { g.lineCap = 'round'; g.strokeStyle = '#3a1712'; g.lineWidth = 12; g.beginPath(); g.moveTo(-58, -2); g.lineTo(50, -2); g.quadraticCurveTo(76, -4, 70, -28); g.stroke(); g.strokeStyle = '#e8483b'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#3a1712'; rr(g, -56, -20, 112, 13, 5); g.fill(); g.fillStyle = '#ffcf7a'; rr(g, -53, -18, 106, 8, 3); g.fill(); }
const ITEM = { pine: (g) => pine(g, 0, 6, .55, 0, .4), log: logP, post, sled };
const OBST = [[[900, 'pine'], [1700, 'post'], [2700, 'log'], [3300, 'pine']], [[1250, 'pine'], [2140, 'log'], [2700, 'post'], [3300, 'pine']], [[800, 'post'], [1500, 'pine'], [2500, 'log'], [3500, 'pine']], [[1400, 'post'], [2200, 'pine'], [2985, 'sled'], [3500, 'log']]]
  .map((l, i) => l.map(([x, n]) => { let t = 0; while (t < 21 && bx(i, t) + br(i, t) * .75 < x) t += .02; return { x, n, t }; }));
function chunk(g, x, y, r) { g.fillStyle = '#a9cfe4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fbfeff'; g.beginPath(); g.arc(x - r * .12, y - r * .16, r * .8, 0, 7); g.fill(); }
function ballBody(g, r, a) {
  g.fillStyle = '#23506e'; g.beginPath(); g.arc(0, 0, r + 4, 0, 7); g.fill(); g.fillStyle = rad(g, r * .25, -r * .4, r * 1.35, [[0, '#ffffff'], [.5, '#e6f4fb'], [1, '#8dbcd8']]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.rotate(a); g.lineCap = 'round';
  for (let k = 0; k < 13; k++) { const q = k * 2.4, d = r * (.22 + .72 * hash(k + 3)), s = r * (.1 + .16 * hash(k)); g.strokeStyle = k % 3 ? 'rgba(93,146,180,.6)' : 'rgba(255,255,255,.95)'; g.lineWidth = r * .045; g.beginPath(); g.arc(Math.cos(q) * d, Math.sin(q) * d, s, q, q + 2.3); g.stroke(); }
  g.restore();
}
function ball(g, i, t) {
  const x = bx(i, t), r = br(i, t), a = ang(i, t), jig = t > (HIT[i] || 99) ? Math.sin(t * 60) * 3 : 0;
  g.fillStyle = 'rgba(40,90,125,.35)'; g.beginPath(); g.ellipse(x + 14, 2, r * .9, 9, 0, 0, 7); g.fill();
  g.save(); g.translate(x + jig, -r);
  for (const o of OBST[i]) if (t > o.t) { const k = outBack((t - o.t) / .2); g.save(); g.rotate(a - ang(i, o.t) + 2.0); g.translate(0, -r + 24); g.scale(k * .85, k * .85); ITEM[o.n](g); g.restore(); }
  ballBody(g, r, a);
  if (swallowed(i, t)) {
    const f = figureAt({ x: [[0, 0]], y: [[0, 98]], acts: [[0, 'splat']] }, t); g.save(); g.rotate(a); drawFigure(g, f, { ...CAST[i], t, eyes: '#fff' });
    for (const [cx, cy, cr] of [[-24, 34, 22], [20, 44, 25], [2, 22, 20], [-2, 50, 20]]) chunk(g, cx, cy, cr); g.restore();
  }
  g.restore();
  if (t < 18.4) for (let k = 0; k < 9; k++) { const q = (t * 2.2 + k / 9) % 1, s = hash(k + i * 9); g.globalAlpha = .9 * (1 - q); chunk(g, x - r * .5 + (s - .5) * r - 90 * q, -8 - (50 + 50 * s) * q * (1.3 - q), 8 + 13 * q); } g.globalAlpha = 1;
}
export function cabin(g, x, t, s = 1, lock = 0, sign = true) {
  g.save(); g.translate(x, 0); g.scale(s, s);
  for (let k = 0; k < 5; k++) { const q = (t * .22 + k / 5) % 1; g.globalAlpha = .55 * (1 - q); g.fillStyle = '#fff'; g.beginPath(); g.arc(258 + 34 * q + Math.sin(q * 9) * 8, -262 - 95 * q, 9 + 20 * q, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#3a221d'; g.fillRect(238, -258, 40, 80); g.fillStyle = '#a35a45'; g.fillRect(243, -254, 30, 72); g.fillStyle = '#f2fbff'; rr(g, 232, -266, 52, 14, 6); g.fill();
  g.fillStyle = '#3a221d'; g.fillRect(-4, -150, 344, 152); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#a3653f' : '#b57549'; g.fillRect(0, -148 + k * 25, 336, 22); }
  g.fillStyle = '#3a221d'; g.beginPath(); g.moveTo(-40, -140); g.lineTo(168, -248); g.lineTo(376, -140); g.fill(); g.fillStyle = '#f2fbff'; g.beginPath(); g.moveTo(-42, -146); g.quadraticCurveTo(-46, -164, -26, -168); g.lineTo(168, -266); g.lineTo(362, -168); g.quadraticCurveTo(384, -162, 378, -146); for (let k = 0; k < 10; k++) g.quadraticCurveTo(378 - k * 42 - 21, -124 - (k % 2) * 12, 378 - (k + 1) * 42, -146); g.fill();
  for (const wx of [128, 238]) { g.fillStyle = rad(g, wx + 35, -78, 120, [[0, 'rgba(255,214,110,.55)'], [1, 'rgba(255,214,110,0)']]); g.fillRect(wx - 90, -200, 250, 250); g.fillStyle = '#3a221d'; g.fillRect(wx - 5, -112, 80, 70); g.fillStyle = '#ffdf7e'; g.fillRect(wx, -107, 70, 60); g.fillStyle = '#3a221d'; g.fillRect(wx + 32, -107, 6, 60); g.fillRect(wx, -80, 70, 6); g.fillStyle = '#f2fbff'; rr(g, wx - 9, -48, 88, 11, 5); g.fill(); }
  const j = lock ? Math.sin(t * 55) * 2.5 : 0; g.fillStyle = '#3a221d'; g.fillRect(24, -126, 82, 128); g.fillStyle = '#d3413c'; g.fillRect(29 + j, -121, 72, 121); g.fillStyle = '#a42d2f'; g.fillRect(38 + j, -60, 54, 48); g.fillStyle = '#ffd86b'; g.beginPath(); g.arc(39 + j, -66, 6, 0, 7); g.fill();
  if (sign) { g.save(); g.translate(66 + j, -94); g.rotate(j * .05); g.fillStyle = '#fff6df'; rr(g, -31, -12, 62, 23, 4); g.fill(); g.fillStyle = '#3a221d'; g.font = '800 18px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLOSED', 0, 1); g.restore(); }
  for (let k = 0; k <= 12; k++) { const u = k / 12, bxx = lerp(-26, 362, u), by = -122 + 16 * Math.abs(Math.sin(u * Math.PI * 3)), c = ['#ff5a5a', '#ffd35a', '#59e08a', '#5ac8ff'][k % 4], on = .55 + .45 * Math.sin(t * 5 + k * 2); g.globalAlpha = .4 * on; g.fillStyle = c; g.beginPath(); g.arc(bxx, by, 15, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(bxx, by, 6, 0, 7); g.fill(); }
  g.restore();
}
function burst(g, i, t) {
  const q = t - BURST[i], x = bx(i, BURST[i]), r = br(i, BURST[i]); if (q < 0) return;
  const hk = ease(q / .8); g.fillStyle = '#b5d7e9'; g.beginPath(); g.ellipse(x, 4, r * 1.45 * hk, 40 * hk, 0, Math.PI, TAU); g.fill(); g.fillStyle = '#fbfeff'; g.beginPath(); g.ellipse(x + 10, 4, r * 1.35 * hk, 33 * hk, 0, Math.PI, TAU); g.fill();
  if (q > 2) return;
  if (q < .8) for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, d = r * (.4 + 1.5 * ease(q / .8)); g.globalAlpha = .75 * (1 - q / .8); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.cos(a) * d, -r + Math.sin(a) * d * .8, r * (.45 + .4 * q), 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let k = 0; k < 60; k++) { const a = hash(k + i * 70) * TAU, v = 180 + 620 * hash(k + 5), X = x + Math.cos(a) * v * q, Y = -r + Math.sin(a) * v * q - 160 * q + 720 * q * q; if (Y < 6) chunk(g, X, Y, (6 + 18 * hash(k + 9)) * (1 - q * .4)); }
  for (const [k, o] of OBST[i].entries()) { const X = x + (k - 1.4) * 260 * q, Y = -r - 420 * q + 820 * q * q; if (Y < 40) { g.save(); g.translate(X, Y); g.rotate(q * (4 - k * 2.3)); ITEM[o.n](g); g.restore(); } }
}
export function world(g, cam, t, i, f) {
  const a = slope(cam.cx), x0 = cam.cx - 860 / cam.z, x1 = cam.cx + 860 / cam.z; g.translate(cam.cx, 0); g.rotate(a); g.translate(-cam.cx, 0);
  // far bank and forest behind the track
  g.fillStyle = '#b9dbe9'; g.beginPath(); g.moveTo(x0 - 200, 40); for (let x = Math.floor(x0 / 90) * 90 - 90; x < x1 + 180; x += 90) g.lineTo(x, -26 - 22 * up1(x / 90)); g.lineTo(x1 + 200, 40); g.fill();
  for (let k = Math.floor(x0 / 118) - 1; k * 118 < x1 + 118; k++) { if (k * 118 > 4560 && k * 118 < 5240) continue; if (hash(k * 5) < .22) continue; pine(g, k * 118 + hash(k) * 50, -18, .72 + hash(k + 2) * .55, -a, .62 * hash(k + 8) + .2); }
  cabin(g, 4735, t, 1.12, i === 1 && t > 9.8 && t < 10.95);
  for (const o of OBST[i]) if (t < o.t && o.n !== 'sled') { g.save(); g.translate(o.x, 6); g.rotate(-a); if (o.n === 'pine') g.scale(1.5, 1.5); ITEM[o.n](g); g.restore(); }
  const cut = i === 1 && t < 2.5; if (t < BURST[i]) ball(g, i, t);
  // the track itself, drawn over the underside of the ball
  g.fillStyle = lin(g, 0, 0, 0, 170, [[0, '#ffffff'], [.12, '#e3f3fa'], [.5, '#a9cfe2'], [1, '#5f98b8']]); g.fillRect(x0 - 300, 0, x1 - x0 + 600, 900); g.fillStyle = '#5f98b8'; g.fillRect(x0 - 300, -2, x1 - x0 + 600, 2.5);
  for (let k = Math.floor(x0 / 74) - 1; k * 74 < x1 + 74; k++) { const s = hash(k + i * 31); g.strokeStyle = s > .5 ? 'rgba(95,152,184,.5)' : 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(k * 74 + s * 40, 20 + s * 46); g.lineTo(k * 74 + s * 40 + 26 + 36 * s, 20 + s * 46); g.stroke(); }
  if (t < BURST[i]) { const X = bx(i, t); g.fillStyle = 'rgba(95,152,184,.45)'; g.fillRect(x0 - 300, 3, X - x0 + 300, 8); }
  if (i === 3 && t < 9.4) { const s = t < 2.0 ? 985 : keys(CAST[3].x, t); g.save(); g.translate(s, 0); sled(g); g.restore(); if (t > 2.05 && t < 5.2) for (let k = 0; k < 8; k++) { const q = (t * 2.6 + k / 8) % 1; g.globalAlpha = 1 - q; chunk(g, s - 50 - 130 * q, -6 - 60 * q * (1.2 - q), 6 + 11 * q); } g.globalAlpha = 1; }
  if (i === 3 && t > 7.9 && t < 9.4) { g.fillStyle = `rgba(25,60,95,${.4 * ease((t - 7.9) / 1.2)})`; g.beginPath(); g.ellipse(3000, 14, 60 + 170 * ease((t - 7.9) / 1.4), 13, 0, 0, 7); g.fill(); }
  burst(g, i, t);
}
export function worldFront(g, cam, t, i, f) {
  for (const s of [EAT[i]]) { const q = t - s; if (q > 0 && q < .6) for (let k = 0; k < 22; k++) { const a = -Math.PI * hash(k), v = 200 + 380 * hash(k + 4); chunk(g, bx(i, s) + 90 + Math.cos(a) * v * q, -50 + Math.sin(a) * v * q + 700 * q * q, 14 * (1 - q)); } }
  const q = t - HIT[i]; if (q > 0 && q < .45 && i === 2) { const p = pt(f, f.head); for (let k = 0; k < 12; k++) { const a = hash(k) * TAU; chunk(g, p[0] + Math.cos(a) * 190 * q, p[1] + Math.sin(a) * 190 * q + 300 * q * q, 9 * (1 - q * 2) + 1); } }
  if (i === 1 && t > 17.36 && t < 17.62) { const p = pt(f, f.arms[0][2]); chunk(g, p[0], p[1], 13); } if (i === 1 && t > 19.4 && t < 19.66) { const p = pt(f, f.arms[0][2]); chunk(g, p[0], p[1], 13); } if (i === 2 && t > 20 && t < 20.05) { const p = pt(f, f.arms[0][2]); chunk(g, p[0], p[1], 13); }
}
export const hidden = (i, t) => swallowed(i, t);
export function weather(g, t, i) {                                             // light spindrift while running, big soft flakes once a ball is gone
  const calm = t > BURST[i], k0 = calm ? ease((t - BURST[i]) / .7) : 1; g.fillStyle = '#fff';
  for (let k = 0; k < (calm ? 46 : 26); k++) { const s = hash(k + i * 50), v = calm ? .16 + .14 * s : .5 + .4 * s, y = ((t * v + hash(k * 3)) % 1) * (h + 30) - 15, x = ((hash(k * 7 + i) * 1240 - (calm ? Math.sin(t + k) * 16 : t * 420 * (.6 + s))) % 1240 + 1240) % 1240 - 80; g.globalAlpha = (calm ? .95 : .7) * k0; g.beginPath(); g.arc(x, y, calm ? 3.5 + 5 * s : 2 + 2.6 * s, 0, 7); g.fill(); } g.globalAlpha = 1;
}
export const opts = (i, t) => { const o = {};
  if (i === 1) { const k = clamp((t - 11.3) / .4) * clamp((16 - t) / .4); o.glow = k * .9; if (t > 11.2 && t < 16) o.eyes = '#fff'; }
  if (i === 2) o.sweat = clamp((t - 8) / .5) * clamp((18.6 - t) / .3); return o; };
export const sayFix = (i, t, hx, hy, w) => {
  const s = SAY.find((q) => q[0] === i && t >= q[1] && t <= q[2]), top = TOP + i * PITCH, cy = (y) => clamp(y, top + 92, top + LANE_H - 40);
  if (swallowed(i, t)) { const p = scr(i, t, bx(i, t), -br(i, t)); return [clamp(p[0] + br(i, t) * p[2] + 46, 150, 930 - w), cy(p[1] - 40)]; }
  const f = figureAt(CAST[i], t), q = pt(f, f.head), p = scr(i, t, ...q), gap = 44 * p[2] + 12;
  return [clamp(s && s[5] === 'L' ? p[0] - gap - w : p[0] + gap, 150, 930 - w), cy(p[1] - 6)];
};

// ---------- over the lanes: the passed-on snowballs, then all four by the cabin ----------
const FIN = 22.1, GY = 1480;
const TOSS = [[1, 2, 17.62, 18.0], [1, 0, 19.66, 20.05], [2, 3, 20.05, 20.32]];
const headScr = (i, t) => { if (swallowed(i, t)) { const r = br(i, t), a = ang(i, t); return scr(i, t, bx(i, t) + Math.sin(a) * 77, -r - Math.cos(a) * 77); } const f = figureAt(CAST[i], t); return scr(i, t, ...pt(f, f.head)); };
const crown = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); [[-18, -18], [-21, -42], [-9, -30], [0, -47], [9, -30], [21, -42], [18, -18]].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#05060c'; g.stroke(); g.fillStyle = '#ffd86b'; g.fill(); g.restore(); };
const FOUR = [[0, 300, 'crossed'], [1, 432, 'idle'], [2, 765, 'idle'], [3, 880, 'free']];
function word(g, s, x, y, S, col, a, b, t) { if (t < a || t > b) return; const k = outBack((t - a) / .2) * clamp((b - t) / .1); g.save(); g.translate(x, y); g.scale(k, k); g.font = `italic 800 ${S}px BC`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#080914'; g.strokeText(s, 0, 0); g.fillStyle = mixc(col, '#ffffff', .45); g.fillText(s, 0, 0); g.restore(); }
function finale(g, t) {
  g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip(); g.save(); g.translate(0, TOP); sky(g, { cx: 900 + t * 6 }, t, 1240, 2.5); g.restore();
  g.fillStyle = '#b9dbe9'; g.beginPath(); g.moveTo(0, GY + 20); g.lineTo(0, GY - 210); g.bezierCurveTo(180, GY - 170, 300, GY - 60, 520, GY - 60); g.lineTo(W, GY - 90); g.lineTo(W, GY + 20); g.fill();
  for (const [x, y, s] of [[40, -190, 1.7], [140, -160, 1.4], [235, -105, 1.7], [1040, -70, 2.2]]) pine(g, x, GY + y, s, 0, .4);
  g.save(); g.translate(0, GY - 26); cabin(g, 350, t, 1.78, 0, false); g.restore();
  g.fillStyle = lin(g, 0, GY - 40, 0, H, [[0, '#ffffff'], [.2, '#dceff8'], [1, '#6ea6c4']]); g.beginPath(); g.moveTo(0, H); g.lineTo(0, GY - 62); g.bezierCurveTo(90, GY - 40, 160, GY, 270, GY); g.lineTo(W, GY); g.lineTo(W, H); g.fill();
  for (let k = 0; k < 40; k++) { const x = hash(k) * 1080, y = GY + 40 + hash(k + 3) * 430; g.strokeStyle = k % 2 ? 'rgba(95,152,184,.4)' : 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + 60 * hash(k + 7), y); g.stroke(); }
  // snowman made of what was left
  const sx = 590, on = t > 22.7; g.fillStyle = 'rgba(40,90,125,.3)'; g.beginPath(); g.ellipse(sx, GY + 6, 100, 12, 0, 0, 7); g.fill();
  g.strokeStyle = '#4b2f2a'; g.lineWidth = 9; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(sx + d * 50, GY - 176); g.lineTo(sx + d * 98, GY - 216 - 8 * Math.sin(t * 5)); g.stroke(); }
  for (const [y, r] of [[-74, 78], [-184, 60], [-276, 45]]) { g.save(); g.translate(sx, GY + y); ballBody(g, r, y); g.restore(); }
  g.strokeStyle = '#d3413c'; g.lineWidth = 17; g.beginPath(); g.moveTo(sx - 36, GY - 236); g.quadraticCurveTo(sx, GY - 222, sx + 36, GY - 236); g.moveTo(sx + 26, GY - 232); g.lineTo(sx + 34, GY - 180); g.stroke();
  const L = t > 24.35 ? -1 : 1; g.fillStyle = '#15202c'; for (const d of [-14, 14]) { g.beginPath(); g.arc(sx + d + L * 3, GY - 286, 5.5, 0, 7); g.fill(); } g.fillStyle = '#ff8a3c'; g.beginPath(); g.moveTo(sx, GY - 279); g.lineTo(sx + L * 40, GY - 270); g.lineTo(sx, GY - 267); g.fill();
  const cq = clamp((t - 22.45) / .3); 
  const turn = t > 24.35;
  for (const [n, x, act] of FOUR) {
    const c = CAST[n], st = t > 24.95 && t < 26 ? -26 * ease((t - 24.95) / .2) : 0, acts = [[0, act, { dir: n > 1 ? -1 : 1 }], [n === 0 ? 22.0 : 90, 'toss', { dir: 1, blend: .1 }], [n === 0 ? 22.75 : 90, 'crossed', { dir: 1 }], [24.3 + n * .03, 'idle', { dir: -1, blend: .12 }], [24.9, 'ready', { dir: -1 }]].filter((q) => q[0] < 80);
    const f = figureAt({ x: [[0, 0]], acts }, t); g.save(); g.translate(x + st, GY + 2); g.scale(1.42, 1.42); g.fillStyle = 'rgba(40,90,125,.35)'; g.beginPath(); g.ellipse(0, 3, 42, 6, 0, 0, 7); g.fill();
    drawFigure(g, f, { ...c, gear: n === 0 && t > 22.45 ? null : c.gear, t, eyes: t > 24.35 ? '#fff' : null }); g.restore();
  }
  if (cq > 0) crown(g, lerp(330, sx, cq), lerp(GY - 230, GY - 280, cq) - 130 * Math.sin(cq * Math.PI), 1.45);
  // one more tiny ball
  const X = keys([[23.4, 20], [24.35, 178], [25.1, 178], [25.75, -60]], t, ease), sh = t > 24.5 && t < 25.1 ? Math.sin(t * 70) * 3 : 0;
  if (t > 23.4) { const y = X < 270 ? GY - 62 * (1 - ease(X / 250)) : GY; g.save(); g.translate(X + sh, y - 34); ballBody(g, 34, X / 34); g.restore(); if (t > 24.4 && t < 24.98) word(g, '!', X, y - 112, 76, '#cfe9ff', 24.4, 24.98, t); }
  word(g, 'Handsome.', 330, GY - 335, 54, CAST[0].col, 22.85, 24.1, t);
  word(g, 'AGAIN?', 440, GY - 400, 92, CAST[1].col, 24.5, 25.6, t);
  g.fillStyle = '#fff'; for (let k = 0; k < 80; k++) { const s = hash(k + 5), y = TOP + ((t * (.07 + .07 * s) + hash(k * 3)) % 1) * 1600, x = hash(k * 7) * 1120 - 20 + Math.sin(t + k) * 20; g.globalAlpha = .9; g.beginPath(); g.arc(x, y, 4 + 6 * s, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
}
export function after(g, t) {
  for (const [a, b, t0, t1] of TOSS) if (t >= t0 && t < t1) { const f = figureAt(CAST[a], t0), A = scr(a, t0, ...pt(f, f.arms[0][2])), B = headScr(b, t1), k = (t - t0) / (t1 - t0); for (let q = 3; q >= 0; q--) { const u = clamp(k - q * .08), x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) - 70 * Math.sin(u * Math.PI); g.globalAlpha = q ? .25 : 1; chunk(g, x, y, 15 - q * 2); if (!q) { g.lineWidth = 3; g.strokeStyle = '#23506e'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.stroke(); } } g.globalAlpha = 1; }
  for (const i of [0, 3]) { const q = t - HIT[i]; if (q > 0 && q < .4) { const p = headScr(i, HIT[i]); for (let k = 0; k < 12; k++) { const a = hash(k) * TAU; chunk(g, p[0] + Math.cos(a) * 150 * q, p[1] + Math.sin(a) * 150 * q, 9 * (1 - q * 2.4) + .5); } } }
  if (t >= FIN) finale(g, t);
  const w = t - (FIN - .3); if (w > 0 && w < .75) { g.save(); g.beginPath(); g.rect(0, TOP, W, H); g.clip(); const lead = lerp(TOP - 200, H + 300, ease(w / .34)), tail = lerp(TOP - 250, H + 250, ease((w - .32) / .42)); g.fillStyle = '#fff'; g.fillRect(0, tail, W, Math.max(0, lead - tail)); for (let k = 0; k < 9; k++) { const r = 90 + 60 * hash(k); for (const y of [lead, tail]) { if (lead > tail) { g.beginPath(); g.arc(k * 135, y, r, 0, 7); g.fill(); } } } g.restore(); }
}
