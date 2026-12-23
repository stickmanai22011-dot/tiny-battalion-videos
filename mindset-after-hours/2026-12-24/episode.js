// MindsetAfterHours: The High Board. Fear climbs back down in front of everyone, then jumps from one step higher each night. On Dive Day, Ego has a secret.
import { clamp, lerp, ease, outBack, hash, pt, rr, ACT, figureAt, drawFigure } from '../src/rig.js';
import { view, pop, fade, vignette, endcard, WHITE } from '../src/film.js';
import { lin, rad, mixc } from '../src/util.js';
export const FORMAT = 'film', DUR = 41.6, SONG = { file: 'aura', drop: 30, songDrop: 48.15 };
const LV = [0, 60, 320, 580, 840, 1100], G = 1343, UP = 200, WY = 22, INK = '#071426', JX = 232;
const airT = (h, land = WY) => (UP + Math.sqrt(UP * UP + 2 * G * (h + land))) / G;
// nights: start, end, number, level, jump time, pose, score, landing x, landing depth
const N = [
  { a: 8.7, b: 11.3, n: 1, lv: 1, j: 9.55, pose: 'hop', score: '1', lx: 125 },
  { a: 11.3, b: 13.5, n: 6, lv: 2, j: 11.75, pose: 'cannon', score: '3', lx: 130 },
  { a: 13.5, b: 15.9, n: 15, lv: 3, j: 13.85, pose: 'flop', score: '-2', lx: 66, land: 90 },
  { a: 17.6, b: 20.4, n: 28, lv: 4, j: 17.85, pose: 'diveh', score: '9', lx: 130 }].map((q) => ({ ...q, T: airT(LV[q.lv], q.land) }));
const FALL = airT(1100), HIT = 30 + FALL;
export const SHOTS = [['edge', 0, 'Fear shakes on the top board'], ['pov1', 1.05, 'the view down'], ['back', 2.25, 'he crawls back, Ego brags'], ['down', 3.9, 'down the ladder into the bucket'], ['lamp', 6.2, 'lights out, one lamp, one duck'], ['n1', 8.7, 'step one'], ['n6', 11.3, 'step two, cannonball'], ['n15', 13.5, 'belly flop'], ['n27', 15.9, 'can not do it tonight'], ['n28', 17.6, 'clean dive'], ['day', 20.4, 'Dive Day, Ego on top'], ['ego', 22, 'Ego looks down'], ['pov2', 23.1, 'the view down again'], ['cling', 23.9, 'Ego clings to the board'], ['climb', 25, 'Fear climbs past his ducks'], ['truth', 26.6, 'I have never jumped'], ['leap', 30, 'together, and the ducks follow'], ['under', HIT, 'under water'], ['up', 33.4, 'Again?'], ['line', 36.3, 'lesson + question']];
export const SAY = [['EGO', .15, 1, 'Jump!'], ['EGO', 2.6, 3.8, 'Done it loads.'], ['FEAR', 7.75, 8.65, 'Just step one.'], ['FEAR', 16.4, 17.52, 'Not tonight.'], ['EGO', 27.05, 28.15, "I've never|jumped."], ['FEAR', 28.35, 29.3, 'Together?'], ['EGO', 34.95, 36.2, 'Again?']];
export const SIGNS = ['1', '2', '3', '4', '5', '-2', '9', '10'];
export const CUES = [{ t: .02, type: 'whoosh' }, { t: .5, type: 'heart' }, { t: 1.05, type: 'boom', gain: .6 }, { t: 1.6, type: 'heart' }, { t: 2.3, type: 'thud', gain: .6 }, { t: 3.95, type: 'slide', dur: .9 }, { t: 4.85, type: 'thud', gain: .5 }, { t: 5.2, type: 'splash' }, { t: 5.2, type: 'thud' }, { t: 5.3, type: 'laugh', gain: 1.2 },
  { t: 6.2, type: 'click' }, { t: 6.5, type: 'click' }, { t: 6.8, type: 'click' }, { t: 7.3, type: 'click', gain: 1.5 }, { t: 7.31, type: 'boom', gain: .4 }, { t: 7.7, type: 'pop', gain: .7 },
  ...N.flatMap((q) => [{ t: q.a, type: 'whoosh', gain: .6 }, { t: q.j, type: 'whoosh' }, { t: q.j + q.T, type: 'splash', gain: [0, .5, 1.1, 1.3, .9][q.lv] }, { t: q.j + q.T, type: q.n === 15 ? 'crack' : 'thud', gain: q.lv * .35 }, { t: q.j + q.T + (q.n === 1 ? .6 : .35), type: q.n === 15 ? 'record' : 'ding', gain: 1.1 }]), { t: 10.95, type: 'pop', gain: 1.4 },
  { t: 15.9, type: 'whoosh', gain: .5 }, { t: 16.2, type: 'heart' }, { t: 16.8, type: 'heart', gain: .8 },
  { t: 20.4, type: 'boom', gain: .7 }, { t: 20.7, type: 'whoosh' }, { t: 21.3, type: 'whoosh' }, { t: 22, type: 'whoosh', gain: .5 }, { t: 23.1, type: 'boom', gain: .7 }, { t: 23.9, type: 'record', gain: 1.5 }, { t: 24.05, type: 'thud' }, ...[0, .3, .6, .9, 1.2].map((k) => ({ t: 25.1 + k, type: 'step', gain: 3 })),
  { t: 28.3, type: 'pop', gain: 1.6 }, { t: 28.5, type: 'pop', gain: 1.6 }, { t: 29.25, type: 'heart' }, { t: 29.65, type: 'heart' }, { t: 30, type: 'boom' }, { t: 30.05, type: 'whoosh' }, { t: 30.5, type: 'fall', dur: .9 }, { t: HIT, type: 'splash', gain: 1.4 }, { t: HIT, type: 'boom', gain: .9 }, ...[0, .2, .4, .6].map((k) => ({ t: HIT + .3 + k, type: 'pop', gain: .9 })), { t: 33.45, type: 'splash', gain: .8 }, { t: 33.6, type: 'rain', dur: 2.6, gain: 1.5 }, { t: 34.15, type: 'bell', gain: .8 }, { t: 34.15, type: 'ding' }, { t: 36.4, type: 'boom', gain: .6 }, { t: 37.8, type: 'boom', gain: .8 }];

const osc = (t, f, a = 1) => Math.sin(t * f * 2 * Math.PI) * a;
const Q = (lean, th, kn, sh, el, nod = 0, anchor = 'feet') => ({ lean, th, kn, sh, el, nod, lift: 0, anchor });
Object.assign(ACT, {
  shake: (tl, d, t) => Q(10 + osc(t, 5, 2), [16 + osc(t, 6, 5), -4 - osc(t, 6, 5)], [22 + osc(t, 6, 8), 16 - osc(t, 6, 8)], [62 + osc(t, 3, 24), -58 + osc(t, 3.3, 24)], [24, -24], 24),
  allfours: (tl, d, t) => Q(70 + osc(t, 7, 1.5), [40 + osc(t, 7, 2), 26], [128, 116], [42, 32], [-82, -66], -8 + osc(t, 7, 4)),
  hop: () => Q(-2, [34, 12], [52, 40], [128, -118], [18, -18], 4, 'hip'),
  cannon: () => Q(20, [122, 114], [122, 118], [62, 56], [62, 60], 26, 'hip'),
  flop: (tl) => { const k = ease(tl / .5); return Q(lerp(10, 86, k), [lerp(20, -80, k), lerp(-6, -98, k)], [lerp(20, 8, k), 14], [lerp(110, 150, k), lerp(-70, 45, k)], [10, 6], -14, 'hip'); },
  flopf: (tl, d, t) => Q(88, [-86 + osc(t, .5, 2), -94], [4, 6], [118, 62], [4, 4], 4, 'hip'),
  diveh: (tl) => { const l = lerp(4, 166, ease(tl / 1.05)); return Q(l, [-l, -l - 4], [2, 4], [180 - l, 176 - l], [2, 2], 0, 'hip'); },
  crouchj: (tl) => { const k = ease(tl / .22); return Q(28 * k, [50 * k, 42 * k], [66 * k, 60 * k], [-55 * k, -45 * k], [10, 10], -10 * k); },
  treads: (tl, d, t) => Q(3 + osc(t, .8, 3), [24 + osc(t, 1.5, 20), -8 - osc(t, 1.5, 20)], [30, 30], [80 + osc(t, 1.4, 14), -80 - osc(t, 1.4, 14)], [-14, 14], 0, 'hip'),
  wow: (tl, d, t) => Q(-4, [24 + osc(t, 1.5, 20), -8 - osc(t, 1.5, 20)], [30, 30], [150 + osc(t, 2.4, 10), -150 + osc(t, 2.4, 10)], [10, -10], -6, 'hip'),
  sitedge: (tl, d, t) => Q(6 + osc(t, .5, 2), [80 + osc(t, .7, 5), 70 - osc(t, .7, 5)], [70, 66], [24, -14], [20, -6], 22, 'bench'),
  hugd: (tl, d, t) => Q(14 + osc(t, .5, 2), [86, 78], [82 + osc(t, .8, 6), 74 - osc(t, .8, 6)], [52, 44], [66, 74], 26, 'bench'),
  offerh: (tl, d, t) => Q(18, [16, -14], [10, 4], [72, -10], [4, 10], 10),
  holdF: (tl, d, t) => Q(2 + osc(t, 5, 1), [9, -9], [6, 4], [58, -14], [4, 10], 0),
  holdE: (tl, d, t) => Q(4 + osc(t, 7, 2), [12 + osc(t, 7, 3), -6], [16, 10], [16, -58], [20, -4], 12),
  crF: (tl) => { const k = ease(tl / .3); return Q(22 * k, [48 * k, 36 * k], [64 * k, 54 * k], [58, -30 * k - 14], [4, 10], -8 * k); },
  crE: (tl) => { const k = ease(tl / .3); return Q(22 * k, [48 * k, 36 * k], [64 * k, 54 * k], [30 * k, -58], [20, -4], -6 * k); },
  airF: (tl, d, t) => Q(-4, [40 + osc(t, 2.2, 14), -8 - osc(t, 2.2, 14)], [50, 44], [82 + osc(t, 1.6, 5), -140 + osc(t, 3, 14)], [2, -12], -8, 'hip'),
  airE: (tl, d, t) => Q(4, [30 - osc(t, 2.4, 18), 4 + osc(t, 2.4, 18)], [52, 40], [140 + osc(t, 3.4, 18), -82 + osc(t, 1.6, 5)], [14, -2], 6, 'hip'),
  sinkF: (tl, d, t) => Q(4 + osc(t, .4, 4), [26 + osc(t, .8, 14), -16 - osc(t, .8, 14)], [34, 30], [76 + osc(t, .5, 5), -122 + osc(t, .6, 12)], [2, -14], 4, 'hip'),
  sinkE: (tl, d, t) => Q(-4 + osc(t, .4, 4), [18 - osc(t, .8, 14), -22 + osc(t, .8, 14)], [32, 34], [126 + osc(t, .6, 12), -76 + osc(t, .5, 5)], [14, -2], -4, 'hip'),
});

// ---------- words in screen space, always inside the box ----------
const LOOK = { FEAR: ['#2aa7ff', '#7fe3ff'], EGO: ['#8a4dff', '#cba8ff'] };
const scr = (g, x, y) => { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
function box(g, X, Y, txt, col, s = 34) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${s}px BC`; const w = g.measureText(txt).width + 36; g.translate(clamp(X, 134 + w / 2, 946 - w / 2), Y); g.fillStyle = '#0a0a0f'; rr(g, -w / 2, -s * .7, w, s * 1.4, 8); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, 0, 2); g.restore(); }
function say(g, f, i, t) { const [, a, b, txt] = SAY[i]; if (t < a || t > b) return; const [X, Y] = f.tag, k = outBack((t - a) / .2) * clamp((b - t) / .1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = 'italic 800 70px BC'; const ls = txt.split('|'), w = Math.max(...ls.map((l) => g.measureText(l).width)) / 2 + 12; g.translate(clamp(X - (i === 6 ? 40 : 0), 140 + w, 940 - w), Y - 72); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = INK; ls.forEach((l, n) => { const y = (n + 1 - ls.length) * 70; g.strokeText(l, 0, y); }); g.fillStyle = i === 6 ? '#ffd23e' : '#fff'; ls.forEach((l, n) => g.fillText(l, 0, (n + 1 - ls.length) * 70)); g.restore(); }

// ---------- a swimmer: figure + trunks + cap/goggles + armbands + tag ----------
function band(g, f, i) { const [a, b] = f.arms[i], p = pt(f, [lerp(a[0], b[0], .62), lerp(a[1], b[1], .62)]), an = Math.atan2((b[1] - a[1]), (b[0] - a[0]) * f.dir); g.save(); g.translate(...p); g.rotate(an); g.fillStyle = INK; rr(g, -14, -18, 28, 36, 11); g.fill(); g.fillStyle = i ? '#e8701e' : '#ff9128'; rr(g, -10.5, -14.5, 21, 29, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; rr(g, -7, -11, 6, 11, 3); g.fill(); g.restore(); }
function swimmer(g, X, Y, acts, t, o = {}) {
  const f = figureAt({ x: [[0, X]], y: [[0, Y]], acts, d: [[0, o.d ?? X]] }, t), [c1, c2] = LOOK[o.who];
  if (o.trail) for (let k = 4; k > 0; k--) drawFigure(g, { ...f, hip: [f.hip[0] - o.trail[0] * k * .03, f.hip[1] - o.trail[1] * k * .03] }, { col: '#bff4ff', w: 15, ghost: true, alpha: .1 });
  if (!o.noShadow) { g.fillStyle = 'rgba(5,20,40,.3)'; g.beginPath(); g.ellipse(f.x, Y + 3, 40, 5, 0, 0, 7); g.fill(); }
  if (o.arms) band(g, f, 1);
  drawFigure(g, f, { ...WHITE, w: 17, t, outline: INK, sweat: o.sweat || 0 }); g.lineCap = 'round';
  for (const [w, col] of [[27, INK], [20, c1]]) { g.strokeStyle = col; g.lineWidth = w; for (const i of [1, 0]) { const k = f.legs[i][1], q = .5; g.beginPath(); g.moveTo(...pt(f, [f.neck[0] * .1, f.neck[1] * .1])); g.lineTo(...pt(f, [0, 0])); g.lineTo(...pt(f, [k[0] * q, k[1] * q])); g.stroke(); } }
  const h = pt(f, f.head), a = f.ha * Math.PI / 180 * f.dir; g.save(); g.translate(...h); g.rotate(a); g.scale(f.dir, 1);
  if (o.who === 'EGO') { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 27, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, -14, -27, -2); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(0, 0, 23.5, Math.PI * 1.06, Math.PI * 1.94); g.quadraticCurveTo(0, -17, -23, -5); g.fill(); g.fillStyle = '#ffd23e'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 6.5, q = k * Math.PI / 5 - Math.PI / 2; g.lineTo(6 + r * Math.cos(q), -16 + r * Math.sin(q)); } g.fill(); }
  else { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-23, -5); g.lineTo(10, -4); g.stroke(); for (const x of [7, 20]) { g.fillStyle = INK; rr(g, x - 9, -12, 17, 16, 7); g.fill(); g.fillStyle = '#39c6ff'; rr(g, x - 6, -9, 11, 10, 4); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 4, -8, 4, 3); } }
  if (o.duck) duck(g, 0, -20, .8, { tilt: osc(t, 1.2, .1) }); g.restore();
  if (o.arms) band(g, f, 0);
  const pts = [f.head, ...f.legs[0], ...f.legs[1]].map((q) => pt(f, q)), top = Math.min(h[1] - 25, ...pts.map((p) => p[1] - 12)), [sx, sy] = scr(g, f.act === 'flopf' ? f.hip[0] : Math.abs(h[1] - 25 - top) < 1 ? h[0] : f.hip[0], top);
  f.tag = [sx, sy - 38 - (o.duck ? 72 : 0)]; if (!o.noTag) box(g, f.tag[0], f.tag[1], o.who, c2); return f;
}

// ---------- ducks ----------
function duck(g, x, y, s, { dir = 1, tilt = 0, judge = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s * dir, s); g.translate(0, -16); g.rotate(tilt); g.translate(0, 16);
  const body = new Path2D('M-30 -30 C-28 -20 -20 -22 -12 -24 C0 -27 18 -28 25 -18 C30 -8 22 0 8 0 L-10 0 C-24 0 -34 -12 -30 -30 Z'); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7; g.stroke(body); g.beginPath(); g.arc(12, -36, 15, 0, 7); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(30, -32, 11, 7, 0, 0, 7); g.fill();
  g.fillStyle = '#ffd23e'; g.fill(body); g.beginPath(); g.arc(12, -36, 15, 0, 7); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.ellipse(29, -32, 8, 4, 0, 0, 7); g.fill();
  g.fillStyle = '#f2b21e'; g.beginPath(); g.ellipse(-6, -13, 12, 7, -.2, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(17, -39, 3.6, 0, 7); g.fill(); g.fillStyle = '#ffd23e'; g.fillRect(12, -45, 10, 4.4); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(12, -40.6); g.lineTo(22, -40.6); g.stroke();
  if (judge) { g.fillStyle = INK; rr(g, -4, -60, 32, 13, 5); g.fill(); g.fillStyle = '#ff4a4a'; rr(g, -1, -57, 26, 8, 3); g.fill(); g.fillStyle = INK; g.fillRect(16, -52, 20, 4); g.strokeStyle = '#ff4a4a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(4, -23); g.quadraticCurveTo(12, -8, 20, -22); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(13, -12, 5, 0, 7); g.fill(); }
  g.restore();
}
function judgeChair(g, t, score, at, night) {
  const k = score != null && t > at ? outBack((t - at) / .25) : 0; g.lineCap = 'round';
  for (const [w, c] of [[14, INK], [7, mixc('#fff6e6', '#8fa8c8', night)]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(JX - 44, 8); g.lineTo(JX - 26, -150); g.moveTo(JX + 44, 8); g.lineTo(JX + 26, -150); g.moveTo(JX - 38, -50); g.lineTo(JX + 38, -50); g.moveTo(JX - 32, -100); g.lineTo(JX + 32, -100); g.stroke(); }
  g.fillStyle = INK; rr(g, JX - 48, -164, 96, 20, 6); g.fill(); g.fillStyle = mixc('#ff5a4d', '#c04a5c', night); rr(g, JX - 44, -160, 88, 12, 4); g.fill();
  duck(g, JX, -162, 1.05, { dir: -1, judge: 1 });
  if (k > 0) { g.save(); g.translate(JX + 6, -178); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(18, 6); g.lineTo(18, -70); g.stroke(); g.fillStyle = INK; rr(g, -30, -138, 72, 78, 10); g.fill(); g.fillStyle = '#fff'; rr(g, -25, -133, 62, 68, 7); g.fill(); g.font = '52px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = score === '-2' ? '#e5333f' : score === '10' ? '#12a05c' : INK; g.fillText(score, 6, -97); g.restore(); }
}

// ---------- the pool hall. deck y = 0, water at 22, tower on the left ----------
const SUIT = ['#ff6b57', '#ffd23e', '#8a5cff', '#2aa7ff', '#ff8fc0', '#3bbf7a'];
function crowd(g, t, up, night) {
  for (const [y, off, d] of [[-92, 30, .14], [-48, 0, 0]]) { g.fillStyle = mixc('#2b8f93', '#16304e', night); g.fillRect(-1100, y + 8, 2200, 50); g.fillStyle = mixc('#53bcb8', '#24507a', night); g.fillRect(-1100, y + 8, 2200, 6);
    if (night > .3) continue; for (let i = -17; i < 18; i++) { const x = i * 60 + off, h = hash(i * 3 + y), by = -Math.abs(osc(t + h, 1.5, up ? 12 : 3)), W2 = mixc('#f4f1ea', '#5a8f99', d); g.lineCap = 'round'; for (const [w, c] of [[14, INK], [8, W2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x + s * 12, y + by); g.lineTo(x + s * (up ? 25 : 18), y + by + (up ? -42 - 8 * h : 18)); } g.stroke(); } g.fillStyle = INK; rr(g, x - 18, y - 10 + by, 36, 40 - by, 10); g.fill(); g.fillStyle = mixc(SUIT[Math.floor(h * 6)], '#3f8d96', d + .1); rr(g, x - 14.5, y - 7 + by, 29, 36 - by, 8); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y - 26 + by, 19, 0, 7); g.fill(); g.fillStyle = W2; g.beginPath(); g.arc(x, y - 26 + by, 15.5, 0, 7); g.fill(); } }
}
function hall(g, t, { night = 1, lamp = 0, lampLv = 1, moon = .3, fest = 0, up = 0, score = null, at = 0, bend = 0 } = {}) {
  const c = (d, n) => mixc(d, n, night), X0 = -1100, XW = 2200, T = -1900;
  g.fillStyle = lin(g, 0, T, 0, 0, [[0, c('#3aa9ad', '#0f2346')], [1, c('#7fd6cf', '#1f4a70')]]); g.fillRect(X0, T, XW, -T);
  g.strokeStyle = c('rgba(255,255,255,.2)'.length ? '#8fdcd5' : '', '#234c74'); g.globalAlpha = .45; g.lineWidth = 2; g.beginPath(); for (let y = T; y < 0; y += 58) { g.moveTo(X0, y); g.lineTo(-X0, y); } for (let x = X0; x < -X0; x += 58) { g.moveTo(x, T); g.lineTo(x, 0); } g.stroke(); g.globalAlpha = 1;
  // tall arched windows
  for (const wx of [-790, 120, 480]) { const w = 300, y0 = -1420, y1 = -300, arch = (p) => { g.beginPath(); g.moveTo(wx - p, y1 + p); g.lineTo(wx - p, y0 + 150); g.arc(wx + w / 2, y0 + 150, w / 2 + p, Math.PI, 0); g.lineTo(wx + w + p, y1 + p); g.closePath(); };
    g.fillStyle = INK; arch(18); g.fill(); g.fillStyle = c('#fff6e6', '#5b7fa8'); arch(13); g.fill(); g.save(); arch(0); g.clip(); g.fillStyle = lin(g, 0, y0, 0, y1, [[0, c('#4fb4f2', '#0b1642')], [1, c('#d5f2ff', '#33589e')]]); g.fillRect(wx, y0, w, y1 - y0);
    if (night < .6) { g.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 4; k++) { const cx = wx + ((hash(k + wx) * 500 + t * 9) % 500) - 100, cy = y0 + 180 + k * 250; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.arc(cx + 38, cy - 14, 42, 0, 7); g.arc(cx + 80, cy, 32, 0, 7); g.fill(); } }
    else { for (let k = 0; k < 34; k++) { g.fillStyle = `rgba(255,255,255,${.35 + .5 * Math.abs(osc(t + k, .3))})`; g.beginPath(); g.arc(wx + hash(k * 3 + wx) * w, y0 + hash(k * 7 + wx) * (y1 - y0), 1.6 + 2 * hash(k), 0, 7); g.fill(); } if (wx > 0 && wx < 400) { const mx = wx + 40 + moon * 220, my = -1010 - Math.sin(moon * 3.1) * 130; g.fillStyle = rad(g, mx, my, 170, [[0, 'rgba(255,244,205,.5)'], [1, 'rgba(255,244,205,0)']]); g.fillRect(mx - 170, my - 170, 340, 340); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(mx, my, 46, 0, 7); g.fill(); g.fillStyle = '#eadcae'; g.beginPath(); g.arc(mx - 14, my - 8, 9, 0, 7); g.arc(mx + 16, my + 14, 7, 0, 7); g.fill(); } }
    g.restore(); g.fillStyle = c('#fff6e6', '#5b7fa8'); g.fillRect(wx + w / 2 - 5, y0, 10, y1 - y0); for (const y of [-1200, -980, -760, -540]) g.fillRect(wx, y, w, 9);
  }
  if (night > .5) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 5; for (let k = 0; k < 11; k++) { g.strokeStyle = `rgba(80,220,255,${.13 * (1 - k / 13)})`; g.beginPath(); for (let x = X0; x < -X0; x += 26) { const y = -150 - k * 62 + 16 * Math.sin(x * .021 + t * 1.3 + k * 2) + 9 * Math.sin(x * .047 - t * 1.9 + k); x === X0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.fillStyle = lin(g, 0, -520, 0, 0, [[0, 'rgba(60,210,255,0)'], [1, 'rgba(60,210,255,.25)']]); g.fillRect(X0, -520, XW, 520); g.restore(); }
  if (fest) for (const [y, s] of [[-1560, 0], [-250, 3]]) { for (let k = 0; k < 40; k++) { const u = k / 40, x = X0 + u * XW, yy = y + 46 * Math.abs(Math.sin(u * 12)) + osc(t + k * .1, .8, 3); g.fillStyle = INK; g.beginPath(); g.moveTo(x - 4, yy - 4); g.lineTo(x + 48, yy - 4); g.lineTo(x + 22, yy + 48); g.fill(); g.fillStyle = SUIT[(k + s) % 6]; g.beginPath(); g.moveTo(x + 2, yy); g.lineTo(x + 42, yy); g.lineTo(x + 22, yy + 39); g.fill(); } }
  crowd(g, t, up, night); judgeChair(g, t, score, at, night);
  // deck block and pool behind the swimmers
  g.fillStyle = lin(g, 0, 0, 0, 640, [[0, c('#36c9e0', '#1687b4')], [1, c('#0f7fae', '#0a3b73')]]); g.fillRect(-60, WY, XW, 1100);
  g.strokeStyle = c('#7be4ef', '#2f9fca'); g.globalAlpha = .4; g.lineWidth = 2; g.beginPath(); for (let y = 70; y < 640; y += 58) { g.moveTo(-40, y); g.lineTo(-X0, y); } for (let x = 0; x < -X0; x += 58) { g.moveTo(x, WY); g.lineTo(x, 640); } g.stroke(); g.globalAlpha = 1; g.fillStyle = c('#0b6d9c', '#0a2c5a'); g.fillRect(-60, 640, XW, 500);
  { const L = night > .5 ? .9 : .35; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, -30, 250, 640, [[0, `rgba(150,245,255,${.6 * L})`], [1, 'rgba(60,190,255,0)']]); g.fillRect(-40, WY, 900, 640); g.restore(); }
  g.fillStyle = c('#d9efe6', '#30577c'); g.fillRect(X0, 0, -40 - X0, 1100); g.strokeStyle = c('#a9d6cd', '#234468'); g.lineWidth = 3; g.beginPath(); for (let y = 58; y < 1100; y += 58) { g.moveTo(X0, y); g.lineTo(-40, y); } for (let x = -98; x > X0; x -= 58) { g.moveTo(x, 0); g.lineTo(x, 1100); } g.stroke(); g.fillStyle = INK; g.fillRect(X0, -4, -34 - X0, 6); g.fillStyle = c('#ffffff', '#7ea6c9'); g.fillRect(X0, 2, -38 - X0, 13); g.fillStyle = INK; g.fillRect(-42, 0, 5, 1100);
  g.fillStyle = INK; g.beginPath(); g.arc(-38, 250, 27, 0, 7); g.fill(); g.fillStyle = '#eaffff'; g.beginPath(); g.arc(-38, 250, 20, 0, 7); g.fill();
  // tower
  for (const x of [-344, -316]) { g.fillStyle = INK; g.fillRect(x - 6, -1190, 12, 1192); g.fillStyle = c('#fff6e6', '#9db8d6'); g.fillRect(x - 3, -1187, 6, 1186); } for (let y = -26; y > -1180; y -= 34) { g.fillStyle = INK; g.fillRect(-342, y - 5, 26, 10); g.fillStyle = c('#ffd23e', '#c9a64a'); g.fillRect(-342, y - 2.5, 26, 5); }
  g.fillStyle = INK; g.fillRect(-304, -1330, 78, 1332); g.fillStyle = lin(g, -300, 0, -230, 0, [[0, c('#ff8a70', '#a4556a')], [1, c('#e9573f', '#77395a')]]); g.fillRect(-299, -1325, 68, 1325);
  for (let i = 1; i < 6; i++) { const y = -LV[i], b = i === 5 ? bend : 0, sl = (dy) => { g.beginPath(); g.moveTo(-304, y + dy); g.quadraticCurveTo(-60, y + dy, 58, y + dy + b); g.lineTo(58, y + 24 - dy + b); g.quadraticCurveTo(-60, y + 24 - dy, -304, y + 24 - dy); g.closePath(); }; g.fillStyle = INK; sl(-4); g.fill(); g.fillStyle = c('#fff6e6', '#b9cde2'); sl(1); g.fill(); g.fillStyle = c('#ff6b57', '#d0526a'); g.fillRect(24, y + 1 + b, 30, 21); if (i > 1) { g.fillStyle = INK; g.beginPath(); g.moveTo(-230, y + 26); g.lineTo(-150, y + 26); g.lineTo(-230, y + 84); g.fill(); g.fillStyle = c('#e9573f', '#77395a'); g.beginPath(); g.moveTo(-230, y + 28); g.lineTo(-162, y + 28); g.lineTo(-230, y + 77); g.fill(); }
    g.fillStyle = INK; g.beginPath(); g.arc(-265, y - (i > 1 ? 120 : 26), 25, 0, 7); g.fill(); g.fillStyle = c('#ffffff', '#dfeaf6'); g.beginPath(); g.arc(-265, y - (i > 1 ? 120 : 26), 21, 0, 7); g.fill(); g.font = '30px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(String(i), -265, y - (i > 1 ? 120 : 26) + 1); }
  // the one lamp, clipped to the tower at tonight's step
  if (night > .3) { const y = -LV[lampLv] - 225, L = lamp * (.96 + .04 * Math.sin(t * 31)); if (L > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, y, 0, y + 260, [[0, `rgba(255,214,130,${.62 * L})`], [1, `rgba(255,190,100,${.1 * L})`]]); g.beginPath(); g.moveTo(-190, y + 14); g.lineTo(-140, y); g.lineTo(140, y + 236); g.lineTo(-215, y + 236); g.fill(); g.fillStyle = rad(g, -165, y, 210, [[0, `rgba(255,220,150,${.8 * L})`], [1, 'rgba(255,190,90,0)']]); g.fillRect(-380, y - 215, 430, 430); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-232, y + 20); g.lineTo(-200, y - 24); g.lineTo(-172, y - 14); g.stroke(); g.strokeStyle = '#ffb03a'; g.lineWidth = 6; g.stroke(); g.save(); g.translate(-166, y); g.rotate(-.35); g.fillStyle = INK; g.beginPath(); g.moveTo(-16, -22); g.lineTo(16, -22); g.lineTo(37, 18); g.lineTo(-37, 18); g.fill(); g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(-13, -18); g.lineTo(13, -18); g.lineTo(31, 14); g.lineTo(-31, 14); g.fill(); g.fillStyle = L > 0 ? '#fff6cf' : '#54627c'; g.beginPath(); g.ellipse(0, 15, 25, 7, 0, 0, 7); g.fill(); g.restore(); }
}
const ducks = (g, t, n) => { for (let i = 1; i <= n; i++) duck(g, -182, -LV[i], 1, { tilt: osc(t + i * .3, .5, .04) }); };
const wave = (x, t, a) => WY + a * Math.sin(x * .035 + t * 3) + a * .5 * Math.sin(x * .071 - t * 4.1);
function water(g, t, night, amp = 4) {                                          // see-through water in front of the swimmers
  g.beginPath(); g.moveTo(-37, 1100); for (let x = -37; x < 1100; x += 12) g.lineTo(x, wave(x, t, amp)); g.lineTo(1100, 1100); g.closePath(); g.fillStyle = lin(g, 0, WY, 0, 640, [[0, night > .5 ? 'rgba(40,190,230,.42)' : 'rgba(60,215,235,.42)'], [1, 'rgba(12,90,160,.6)']]); g.fill();
  g.lineWidth = 7; g.strokeStyle = '#e8ffff'; g.beginPath(); for (let x = -37; x < 1100; x += 12) x < -30 ? g.moveTo(x, wave(x, t, amp)) : g.lineTo(x, wave(x, t, amp)); g.stroke();
}
function splash(g, t, at, x, S) {
  const u = t - at; if (u < 0 || u > 1.25) return; const f = clamp(1 - u / 1.25);
  if (u < .5) { const k = Math.sin(clamp(u / .5) * Math.PI); g.fillStyle = 'rgba(225,252,255,.9)'; for (let i = -3; i < 4; i++) { const h = (150 - Math.abs(i) * 26) * S * k, w = 15 * S; g.beginPath(); g.moveTo(x + i * 22 * S - w, WY + 4); g.quadraticCurveTo(x + i * 30 * S, WY - h * .7, x + i * 40 * S, WY - h); g.quadraticCurveTo(x + i * 30 * S + w, WY - h * .5, x + i * 22 * S + w, WY + 4); g.fill(); } }
  for (let k = 0; k < 34; k++) { const vx = (hash(k) - .5) * 560 * S, vy = -(260 + 560 * hash(k + 40)) * Math.sqrt(S), X = x + vx * u, Y = WY + vy * u + 800 * u * u; if (Y > WY + 6) continue; g.fillStyle = `rgba(235,254,255,${.5 + .5 * f})`; g.strokeStyle = 'rgba(20,90,140,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, (3 + 6 * hash(k + 9)) * Math.sqrt(S), 0, 7); g.fill(); g.stroke(); }
}
const bubbles = (g, t, at, x, y, n) => { for (let k = 0; k < n; k++) { const u = t - at - hash(k) * .7; if (u < 0) continue; const Y = y + (hash(k + 2) - .4) * 260 - u * (110 + 130 * hash(k + 4)); if (Y < WY + 12) continue; g.strokeStyle = 'rgba(235,254,255,.9)'; g.fillStyle = 'rgba(210,248,255,.35)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + (hash(k + 6) - .5) * 330 + osc(t + k, .9, 7), Y, 4 + 11 * hash(k + 8), 0, 7); g.fill(); g.stroke(); } };

// ---------- looking straight down from the top board ----------
function pov(g, t, k, day, feet) {
  g.save(); const s = lerp(1.25, .78, ease(k)), wob = osc(t, 1.4, 10); g.fillStyle = '#e9d9b8'; g.fillRect(0, 0, 1080, 1920); g.translate(540 + wob, 800); g.rotate(osc(t, .7, .035)); g.scale(s, s);
  g.fillStyle = '#d7f0e6'; g.fillRect(-1400, -1800, 2800, 3600); g.strokeStyle = '#a5d5ca'; g.lineWidth = 3; g.beginPath(); for (let i = -24; i < 25; i++) { g.moveTo(i * 58, -1800); g.lineTo(i * 58, 1800); g.moveTo(-1400, i * 74); g.lineTo(1400, i * 74); } g.stroke();
  for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = -16; i < 17; i++) { const h = hash(i * 5 + r + sd * 9), x = sd * (285 + r * 58), y = i * 56 + r * 20 + osc(t + h, 2, day ? 5 : 2); g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 20, 14, 0, 0, 7); g.fill(); g.fillStyle = SUIT[Math.floor(h * 6)]; g.beginPath(); g.ellipse(x, y, 16.5, 10.5, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill(); }
  g.fillStyle = INK; rr(g, -212, -422, 424, 844, 26); g.fill(); g.fillStyle = '#fff'; rr(g, -206, -416, 412, 832, 22); g.fill(); g.fillStyle = lin(g, 0, -400, 0, 400, [[0, '#2fc4e4'], [1, '#1590c4']]); rr(g, -186, -396, 372, 792, 12); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; for (let i = 0; i < 15; i++) { const y = -390 + i * 58; g.beginPath(); for (let x = -190; x < 200; x += 14) { const Y = y + 9 * Math.sin(x * .05 + t * 3 + i * 1.7); x === -190 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.stroke(); } g.fillStyle = 'rgba(10,60,120,.45)'; for (const x of [-95, 0, 95]) g.fillRect(x - 6, -340, 12, 680); g.restore();
  duck(g, 40 + osc(t, .3, 12), -150, .8, { tilt: osc(t, 1, .1) });
  g.restore();
  g.save(); g.globalAlpha = .28; g.strokeStyle = '#fff'; g.lineWidth = 6; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + hash(i), r = 640 + ((t * 700 + hash(i + 3) * 500) % 500); g.beginPath(); g.moveTo(540 + Math.cos(a) * r, 800 + Math.sin(a) * r); g.lineTo(540 + Math.cos(a) * (r + 130), 800 + Math.sin(a) * (r + 130)); g.stroke(); } g.restore();
  const by = 1330 + osc(t, 3, 5); g.fillStyle = 'rgba(5,30,60,.35)'; g.beginPath(); g.moveTo(330, by - 40); g.lineTo(750, by - 40); g.lineTo(900, 1920); g.lineTo(180, 1920); g.fill(); g.fillStyle = INK; g.beginPath(); g.moveTo(322, by - 8); g.lineTo(758, by - 8); g.lineTo(866, 1930); g.lineTo(214, 1930); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); g.moveTo(332, by); g.lineTo(748, by); g.lineTo(854, 1930); g.lineTo(226, 1930); g.fill(); g.fillStyle = '#ff6b57'; g.beginPath(); g.moveTo(332, by); g.lineTo(748, by); g.lineTo(765, by + 90); g.lineTo(315, by + 90); g.fill();
  for (const s of [-1, 1]) { g.save(); g.translate(540 + s * 78, by + 52 + osc(t + s, 6, 3)); g.rotate(s * .1); g.lineCap = 'round'; for (const [w, c] of [[84, INK], [66, feet]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 150); g.stroke(); g.lineWidth = w * .88; g.beginPath(); g.moveTo(0, 150); g.lineTo(-s * 6, 620); g.stroke(); } for (let i = 0; i < 5; i++) { const x = (i - 2) * 15 * s, y = -36 + Math.abs(i - 1) * 5 + osc(t * 1 + i * .13, 4, 3); g.fillStyle = INK; g.beginPath(); g.arc(x, y, i === 0 ? 14 : 11, 0, 7); g.fill(); g.fillStyle = feet; g.beginPath(); g.arc(x, y + 1, i === 0 ? 10 : 7.5, 0, 7); g.fill(); } g.fillStyle = feet; g.fillRect(-28, -28, 56, 40); g.restore(); }
}
const bucket = (g, x, k = 1) => { g.save(); g.translate(x, 0); g.fillStyle = INK; g.beginPath(); g.moveTo(-42, -58); g.lineTo(42, -58); g.lineTo(32, 3); g.lineTo(-32, 3); g.fill(); g.fillStyle = '#ffb03a'; g.beginPath(); g.moveTo(-37, -53); g.lineTo(37, -53); g.lineTo(28, -1); g.lineTo(-28, -1); g.fill(); g.fillStyle = '#fff3'; g.fillRect(-26, -50, 9, 44); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -56, 40, 8, 0, 0, 7); if (k) { g.fillStyle = '#7fe3ff'; g.fill(); } g.stroke(); g.restore(); };
const confetti = (g, t, at, n = 70) => { for (let k = 0; k < n; k++) { const u = t - at - hash(k) * .5; if (u < 0) continue; g.save(); g.translate(hash(k + 3) * 1080 + osc(t + k, .6, 26), -60 + u * (300 + 330 * hash(k + 5))); g.rotate(t * 4 * (hash(k) - .5) + k); g.fillStyle = SUIT[k % 6]; g.fillRect(-10, -6, 20, 12); g.restore(); } };

export function draw(g, t) {
  g.fillStyle = '#0f2346'; g.fillRect(0, 0, 1080, 1920);
  if (t < 1.05 || (t >= 2.25 && t < 3.9)) {                                    // top board, day
    const one = t < 1.05, bend = one ? 6 + osc(t, 5, 5) : 3 + osc(t, 3, 2);
    view(g, { x: -92, y: -1178, z: 2.15 + .1 * (one ? t : t - 2.25), sh: one ? 2 : 0 }, t, () => { hall(g, t, { night: 0, bend });
      const e = swimmer(g, -160, -1100, [[0, one ? 'pointp2' : 'strut0'], [3, 'crossed']].map((a) => [a[0], one ? 'offerh' : a[1] === 'strut0' ? 'shrug' : a[1]]), t, { who: 'EGO' });
      if (one) swimmer(g, 14, -1100 + bend, [[0, 'shake']], t, { who: 'FEAR', arms: 1, sweat: 1 }); else swimmer(g, lerp(-30, -56, ease((t - 2.3) / 1.2)), -1099, [[0, 'shake'], [2.27, 'allfours', { blend: .12 }]], t, { who: 'FEAR', arms: 1, sweat: 1 });
      say(g, e, one ? 0 : 1, t); }, 540, 1000);
  } else if (t < 2.25) pov(g, t, (t - 1.05) / 1.2, 0, '#f6f3ea');
  else if (t < 6.2) {                                                          // down the ladder, into the bucket
    const L = 4.85, S = 5.2, down = t < L, y = down ? lerp(-560, -4, ease((t - 3.9) / (L - 3.9)) * .3 + .7 * clamp((t - 3.9) / (L - 3.9))) : 0, bx = -432;
    view(g, { x: -300, y: Math.min(y - 60, -170), z: 2.05, sh: t > S ? 10 * Math.exp(-(t - S) * 6) : 0 }, t, () => { hall(g, t, { night: 0, up: t > S }); if (t < S) bucket(g, bx);
      if (down) swimmer(g, -372, y, [[0, 'rope']], t, { who: 'FEAR', arms: 1, d: y, noShadow: 1 });
      else if (t < S) swimmer(g, lerp(-372, bx + 6, ease((t - L) / (S - L))), 0, [[0, 'rope'], [L, 'walk', { blend: .1 }]], t, { who: 'FEAR', arms: 1 });
      else { swimmer(g, bx, -46, [[0, 'walk'], [S, 'floor', { blend: .1 }]], t, { who: 'FEAR', arms: 1, noShadow: 1 }); bucket(g, bx, 0); }
      const u = t - S; if (u > 0 && u < .9) for (let k = 0; k < 20; k++) { const X = bx + (hash(k) - .5) * 330 * u, Y = -56 - (200 + 380 * hash(k + 9)) * u + 750 * u * u; if (Y < 0) { g.fillStyle = '#c9f6ff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 4 + 6 * hash(k + 2), 0, 7); g.fill(); g.stroke(); } } });
    pop(g, 'HA HA HA', t, 5.3, 6.15, { y: 556, s: 104, col: '#ffd23e', font: 'BC', rot: -.06 });
  } else if (t < 8.7) {                                                        // lights out, one lamp, one duck
    const off = (t > 6.2) + (t > 6.5) + (t > 6.8), on = t > 7.3 ? 1 : 0, dx = lerp(300, 92, ease((t - 6.6) / 1.2));
    view(g, { x: 24, y: -130, z: lerp(1.75, 1.85, ease((t - 7) / 1.6)) }, t, () => { hall(g, t, { night: [0, .45, .75, 1][off], lamp: on, lampLv: 1 }); const f = swimmer(g, 18, -24, [[0, 'sitedge']], t, { who: 'FEAR', arms: 1, noShadow: 1 }); duck(g, dx, WY + 10 + osc(t, .8, 3), 1, { dir: -1, tilt: osc(t, .8, .1) }); water(g, t, 1, 4); say(g, f, 2, t); }, 540, 1000);
    fade(g, off === 3 && !on ? .3 : 0);
  } else if (t < 15.9 || (t >= 17.6 && t < 20.4)) {                              // the nights
    const q = N.find((k) => t < k.b), h = LV[q.lv], u = t - q.j, L = q.j + q.T, w = t - L, vx = (q.lx - 22) / q.T, flop = q.n === 15, arms = q.lv < 4;
    let X = 22, Y = -h, acts = [[0, q.n === 1 ? 'shake' : 'ready0'], [q.j - .22, 'crouchj']].map((a) => a[1] === 'ready0' ? [0, 'idle'] : a);
    if (u > 0) { X = 22 + vx * Math.min(u, q.T); Y = -h - UP * u + .5 * G * u * u; acts = [[0, 'crouchj'], [q.j, q.pose, { blend: .1 }]]; }
    if (w > 0) { X = q.lx; if (flop) { Y = 86 + osc(w, .8, 4) + 10 * Math.exp(-w * 4) * Math.sin(w * 12); acts = [[0, 'flop'], [L, 'flopf', { blend: .1 }]]; } else { Y = lerp(WY + 230 * (1 - Math.exp(-w * 5)), 146 + osc(t, .7, 4), ease((w - .3) / .4)); acts = [[0, q.pose], [L, 'treads', { blend: .35 }], [L + .75, 'treads']]; } }
    const wide = q.n === 28 ? ease((t - L - .5) / .4) : 0, cy = Math.min(-95, clamp(Y, -1200, 0) - 95), z = lerp(1.85, .98, wide);
    view(g, { x: lerp(50, 60, wide), y: lerp(lerp(cy, -95, w > 0 ? 1 : 0), -590, wide), z, sh: w > 0 ? 5 * q.lv * Math.exp(-w * 6) : 0 }, t, () => {
      hall(g, t, { night: 1, lamp: 1, lampLv: q.lv, moon: .15 + q.n * .02, score: w > .3 ? q.score : null, at: L + (q.n === 1 ? .6 : .35) }); ducks(g, t, q.lv - 1);
      const f = swimmer(g, X, Y, acts, t, { who: 'FEAR', arms, noShadow: u > 0, sweat: q.n === 1 && u < 0 ? 1 : 0, trail: u > .15 && w < 0 ? [vx, -UP + G * u] : null });
      const td = q.lv === 1 || q.lv === 4 ? L + .55 : L + .7, dk = clamp((t - td) / .5); if (w < 0 || dk <= 0) { if (h < 200 || w > -.4) duck(g, flop ? 232 : 190, WY + 10 + osc(t, .8, 3), 1, { dir: -1, tilt: osc(t, .8, .1) }); }
      water(g, t, 1, 4 + (w > 0 ? 9 * Math.exp(-w * 2.2) : 0)); if (w > 0) { bubbles(g, t, L, q.lx, 200, 16); splash(g, t, L, q.lx, [0, .55, 1.25, 1.35, .9][q.lv]); }
      if (w > 0 && dk > 0) { const x = lerp(flop ? 232 : 190, -182, dk), y = lerp(0, -h, dk) - Math.sin(dk * Math.PI) * 120; duck(g, x, y, 1, { tilt: dk < 1 ? -dk * 6.283 : 0 }); }
    }, 540, lerp(1090, 960, wide));
    pop(g, 'NIGHT ' + q.n, t, q.a + .04, q.n === 28 ? L + .45 : q.b - .06, { y: 330, s: 142, col: q.n === 28 ? '#ffc65c' : '#f6f3ea' }); fade(g, clamp(1 - (t - q.a) / .16) * .6);
  } else if (t < 17.6) {                                                         // night 27: not tonight
    const k = (t - 15.9) / 1.7; view(g, { x: 10, y: -935, z: 1.9 + .16 * k }, t, () => { hall(g, t, { night: 1, lamp: 1, lampLv: 4, moon: lerp(.1, .95, ease(k)) }); ducks(g, t, 3); const f = swimmer(g, 20, -803, [[0, 'hugd']], t, { who: 'FEAR', noShadow: 1 }); duck(g, f.hip[0] + 42, -862, .85, {}); say(g, f, 3, t); }, 540, 1080);
    pop(g, 'NIGHT 27', t, 15.94, 17.54, { y: 330, s: 142 }); fade(g, clamp(1 - (t - 15.9) / .16) * .6);
  } else if (t < 22) {                                                         // Dive Day
    view(g, { x: 95, y: -620, z: lerp(.93, .97, (t - 20.4) / 1.6) }, t, () => { hall(g, t, { night: 0, fest: 1, up: 1 }); ducks(g, t, 4); water(g, t, 0); swimmer(g, -40, -1100, [[0, 'flex']], t, { who: 'EGO' }); });
    pop(g, 'DIVE DAY', t, 20.45, 21.95, { x: 725, y: 560, s: 112, col: '#ffd23e' }); pop(g, 'JUMP!', t, 20.85, 21.95, { x: 640, y: 1290, s: 92, font: 'BC', rot: -.08 }); pop(g, 'JUMP!', t, 21.25, 21.95, { x: 820, y: 1190, s: 92, font: 'BC', rot: .07 }); fade(g, clamp(1 - (t - 20.4) / .25), '255,250,230');
  } else if (t < 23.1 || (t >= 23.9 && t < 25)) {                              // Ego looks down
    const a = t < 23.1; view(g, { x: -70, y: -1178, z: a ? 2.15 : lerp(2.5, 2.35, ease((t - 23.9) / .3)), sh: a ? 0 : 3 }, t, () => { hall(g, t, { night: 0, fest: 1, bend: a ? 0 : osc(t, 6, 2) }); if (a) swimmer(g, lerp(-130, 14, ease((t - 22) / .8)), -1100, [[0, 'strut'], [22.75, 'look', { blend: .15 }]], t, { who: 'EGO' }); else swimmer(g, -46, -1099, [[0, 'shake'], [23.95, 'allfours', { blend: .12 }]], t, { who: 'EGO', sweat: 1 }); }, 540, 1000);
  } else if (t < 23.9) pov(g, t, (t - 23.1) / .8, 1, '#f6f3ea');
  else if (t < 26.6) {                                                         // Fear climbs past his ducks
    const y = lerp(-420, -1075, (t - 25) / 1.6); view(g, { x: -205, y: y - 95, z: 1.85 }, t, () => { hall(g, t, { night: 0, fest: 1 }); ducks(g, t, 4); swimmer(g, -372, y, [[0, 'rope']], t, { who: 'FEAR', arms: 1, d: y, noShadow: 1 }); }, 540, 1000);
  } else if (t < 30) {                                                         // the truth
    const gv = 28.3, st = 29.1, cr = 29.72, fx = t < 27 ? lerp(-262, -196, ease((t - 26.6) / .5)) : lerp(-196, -90, ease((t - st + .1) / .35)), ex = lerp(-46, 28, ease((t - st) / .35));
    view(g, { x: lerp(-92, -28, ease((t - st) / .5)), y: -1172, z: lerp(2.15, 2.55, ease((t - st) / .9)), sh: t > cr ? 3 : 0 }, t, () => { hall(g, t, { night: 0, fest: 1, bend: t > cr ? 8 * ease((t - cr) / .25) : 0 }); const by = t > cr ? 8 * ease((t - cr) / .25) : 0;
      const e = swimmer(g, ex, -1099 + by, [[0, 'allfours'], [st - .15, 'holdE', { blend: .35 }], [cr, 'crE']], t, { who: 'EGO', arms: t > gv, sweat: t < 28.3 ? 1 : 0 }), f = swimmer(g, fx, -1100 + by * .5, [[0, 'walk'], [27.05, 'look', { blend: .2 }], [28.15, 'offerh', { blend: .15 }], [st, 'holdF', { blend: .3 }], [cr, 'crF']], t, { who: 'FEAR', arms: t < gv - .1 });
      if (t > gv && t < gv + .45) for (const i of [0, 1]) { const p = pt(e, e.arms[i][1]), k = (t - gv) / .45; g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 6; for (let q = 0; q < 8; q++) { const a = q * .785; g.beginPath(); g.moveTo(p[0] + Math.cos(a) * (18 + 26 * k), p[1] + Math.sin(a) * (18 + 26 * k)); g.lineTo(p[0] + Math.cos(a) * (28 + 34 * k), p[1] + Math.sin(a) * (28 + 34 * k)); g.stroke(); } }
      say(g, e, 4, t); say(g, f, 5, t); }, 540, 1000);
    if (t > cr) { fade(g, .18 * ease((t - cr) / .25)); }
  } else if (t < HIT) {                                                        // together
    const u = t - 30, Y = -1100 - UP * u + .5 * G * u * u, vx = 118, fx = -90 + vx * u, ex = 28 + vx * u;
    view(g, { x: lerp(-28, 108, ease(u / 1.1)), y: Math.min(Y - 90, -95), z: lerp(2.3, 1.7, ease(u / .8)), sh: 3 }, t, () => { hall(g, t, { night: 0, fest: 1, up: 1, bend: 12 * Math.exp(-u * 3) * Math.cos(u * 30) });
      for (let i = 1; i < 5; i++) { const j = 30 + airT(1100) * .18 * (6 - i) - .1, d = t - j, x = -182 + Math.max(0, d) * 300, y = -LV[i] - (d > 0 ? 260 * d - 670 * d * d : 0); if (y < 40) duck(g, x, y, 1, { tilt: d > 0 ? osc(d, 1.6, .5) : 0 }); }
      const e = swimmer(g, ex, Y, [[0, 'crE'], [30, 'airE', { blend: .12 }]], t, { who: 'EGO', arms: 1, noShadow: 1, trail: [vx, -UP + G * u] }), f = swimmer(g, fx, Y, [[0, 'crF'], [30, 'airF', { blend: .12 }]], t, { who: 'FEAR', noShadow: 1, trail: [vx, -UP + G * u] }); water(g, t, 0); }, 540, 1000);
    g.save(); g.globalAlpha = .5 * ease(u / .4); g.strokeStyle = '#fff'; g.lineWidth = 7; for (let k = 0; k < 18; k++) { const x = hash(k) * 1080, y = 2100 - ((t * 2600 + hash(k + 4) * 2400) % 2400); if (Math.abs(x - 540) < 260) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 230); g.stroke(); } g.restore();
    fade(g, .85 * Math.exp(-u * 9), '255,245,215');
  } else if (t < 33.4) {                                                       // under water, slow
    const u = t - HIT, d = WY + 330 * (1 - Math.exp(-u * 2.6)), Y = d + 60 - 34 * u;
    view(g, { x: 112, y: lerp(20, 225, ease(u / .45)), z: 2.05, sh: 14 * Math.exp(-u * 5) }, t, () => { hall(g, t, { night: 0, fest: 1, up: 1 });
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const x = -60 + k * 90 + osc(t + k, .15, 20); g.fillStyle = lin(g, 0, WY, 0, 560, [[0, 'rgba(220,255,255,.3)'], [1, 'rgba(220,255,255,0)']]); g.beginPath(); g.moveTo(x, WY); g.lineTo(x + 34, WY); g.lineTo(x - 50, 560); g.lineTo(x - 130, 560); g.fill(); } g.restore();
      water(g, t, 0, 5 + 10 * Math.exp(-u * 2)); swimmer(g, 170, Y, [[0, 'airE'], [HIT, 'sinkE', { blend: .4 }]], t, { who: 'EGO', arms: 1, noShadow: 1 }); swimmer(g, 54, Y + 8, [[0, 'airF'], [HIT, 'sinkF', { blend: .4 }]], t, { who: 'FEAR', noShadow: 1 });
      bubbles(g, t, HIT, 112, 330, 46); for (let i = 0; i < 4; i++) { const v = u - .3 - i * .2; if (v < 0) continue; const x = [-8, 70, 150, 232][i], y = WY + 12 + 110 * Math.sin(clamp(v / .9) * Math.PI) * (1 - .2 * i) + osc(t + i, .9, 3); duck(g, x, y, .95, { tilt: osc(v, 1.1, .35) * clamp(1.4 - v) }); }
    }, 540, 900); fade(g, .9 * Math.exp(-u * 7), '225,252,255');
  } else if (t < 36.3) {                                                       // up again
    const u = t - 33.4, Y = lerp(260, 146, ease(u / .35)) + osc(t, .7, 4);
    view(g, { x: 106, y: -95, z: 2 + .05 * u, sh: 6 * Math.exp(-u * 5) }, t, () => { hall(g, t, { night: 0, fest: 1, up: 1, score: '10', at: 34.15 }); for (const [x, k] of [[-14, 0], [232, 2], [330, 3]]) duck(g, x, WY + 8 + osc(t + k * .3, .8, 4), .95, { tilt: osc(t + k, .8, .12), dir: k > 1 ? -1 : 1 });
      const f = swimmer(g, 48, Y, [[0, 'sinkF'], [33.4, 'wow', { blend: .2 }], [35, 'treads', { blend: .3 }]], t, { who: 'FEAR', noShadow: 1 }), e = swimmer(g, 165, Y + 4, [[0, 'sinkE'], [33.4, 'treads', { blend: .2 }], [34.9, 'wow', { blend: .25 }]], t, { who: 'EGO', arms: 1, duck: 1, noShadow: 1 }); water(g, t, 0, 5 + 8 * Math.exp(-u * 2)); splash(g, t, 33.45, 108, 1.1); say(g, e, 6, t); }, 540, 1050);
    confetti(g, t, 33.7);
  } else {
    view(g, { x: 60, y: -500, z: 1.05 }, t, () => { hall(g, t, { night: 1, lamp: 1, lampLv: 5, moon: .6 }); ducks(g, t, 5); water(g, t, 1); }); fade(g, .6);
    endcard(g, t, [['EGO', 520, 190, '#cba8ff', 36.45], ['TALKED BIG.', 700, 118, '#f6f3ea', 36.85], ['FEAR', 960, 190, '#7fe3ff', 37.85], ['STARTED SMALL.', 1140, 118, '#ffd23e', 38.25]], ['Would you jump?', 39.1], DUR);
  }
  vignette(g, .4);
}
