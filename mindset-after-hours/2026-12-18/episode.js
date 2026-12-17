// MindsetAfterHours #2: The Bowls. Ego makes one perfect vase. Patience makes 47 crooked bowls, and then the snow comes.
import { keys, clamp, lerp, ease, outBack, hash, pt, rr, ACT } from '../src/rig.js';
import { view, person, pop, speak, fade, vignette, endcard } from '../src/film.js';
import { lin, rad, mixc } from '../src/util.js';
export const FORMAT = 'film', DUR = 43.4, SONG = { file: 'aura', drop: 23.6, songDrop: 48.15 };
export const SIGNS = ['SOUP', 'CLAY'];
export const SHOTS = [['class', 0, 'two wheels, one wobbles out of control'], ['vase', 3.4, 'Ego shows off his vase'], ['lamp', 6.4, 'everyone leaves, one lamp'], ['n1', 8.6, 'night 1'], ['n8', 10.9, 'night 8, the cat has the wheel'], ['n20', 12.9, 'night 20, it finally stays still'], ['n33', 14.9, 'night 33, the kiln'], ['n47', 17, 'night 47, Ego laughs, the sheet'], ['snow', 20, 'a cold queue and no bowls'], ['reveal', 23, 'the sheet comes down'], ['tower', 26.4, 'a tower of bowls'], ['share', 28.8, 'everybody eats'], ['ego', 31.4, 'a vase is no good for soup'], ['line', 37.4, 'lesson + question']];
export const SAY = [['EGO', 3.7, 4.8, 'First try.'], ['EGO', 5, 6.2, 'Stick to plates.'], ['PATIENCE', 11.5, 12.6, 'Cat. No.'], ['EGO', 17.7, 18.9, '47 ugly bowls?'], ['COOK', 21, 22.5, 'No bowls left!'], ['PATIENCE', 27.3, 28.6, 'I have 47.'], ['EGO', 34.1, 35.2, "It's crooked."], ['PATIENCE', 35.4, 36.6, "It's warm."]];
const spk = (g, f, i, t, { up = 84, s = 29, dx = 0 } = {}) => {                  // centred over the name tag, nudged so it never leaves the safe box
  const [, a, b, txt] = SAY[i]; if (t < a || t > b) return; const p = pt(f, f.head), k = outBack((t - a) / .2) * clamp((b - t) / .1), m = g.getTransform(), X = m.a * (p[0] + dx) + m.e, Y = m.d * (p[1] - up) + m.f;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `italic 800 ${s * 2.15}px BC`; const w = g.measureText(txt).width / 2 + 10; g.translate(clamp(X, 140 + w, 940 - w), Y); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 17; g.strokeStyle = '#08080d'; g.strokeText(txt, 0, 0); g.fillStyle = '#fff'; g.fillText(txt, 0, 0); g.restore();
};
export const CUES = [{ t: .1, type: 'whoosh' }, { t: 2.2, type: 'splash' }, { t: 2.35, type: 'thud' }, { t: 3.45, type: 'ding' }, { t: 5.2, type: 'laugh' }, { t: 6.4, type: 'click' }, { t: 6.7, type: 'click' }, { t: 7, type: 'click' }, { t: 7.6, type: 'click', gain: 1.5 }, { t: 7.62, type: 'boom', gain: .5 },
  { t: 8.6, type: 'whoosh', gain: .6 }, { t: 9.9, type: 'whoosh', gain: .5 }, { t: 10.35, type: 'grab' }, { t: 10.9, type: 'whoosh', gain: .6 }, ...[1, 2, 3, 4, 5, 6, 7].map((k) => ({ t: 11 + k * .14, type: 'pop', gain: .7 })), { t: 12.9, type: 'whoosh', gain: .6 }, { t: 13.4, type: 'heart' }, { t: 13.95, type: 'heart' }, { t: 14.3, type: 'ding' }, { t: 14.9, type: 'whoosh', gain: .6 }, { t: 15.6, type: 'boom', gain: .8 }, { t: 16.45, type: 'ding' },
  { t: 17, type: 'whoosh', gain: .6 }, { t: 17.8, type: 'laugh', gain: .7 }, { t: 19.2, type: 'slide', dur: .5 }, { t: 20, type: 'whoosh' }, { t: 20, type: 'rain', dur: 3, gain: .5 }, { t: 21, type: 'thud', gain: .6 }, { t: 23.1, type: 'heart' }, { t: 23.55, type: 'slide', dur: .4 }, { t: 23.6, type: 'boom' }, { t: 23.65, type: 'bell', gain: .6 },
  ...[0, 1, 2, 3, 4, 5].map((k) => ({ t: 26.5 + k * .35, type: 'click', gain: .6 })), { t: 28.8, type: 'whoosh', gain: .5 }, { t: 29.3, type: 'ding' }, { t: 30.1, type: 'ding', gain: .7 }, { t: 32.3, type: 'splash' }, { t: 33.1, type: 'record' }, { t: 35.45, type: 'heart' }, { t: 36.7, type: 'ding' }, { t: 37.5, type: 'boom', gain: .6 }, { t: 39, type: 'boom', gain: .8 }];

// ---------- poses ----------
const osc = (t, f, a = 1) => Math.sin(t * f * 2 * Math.PI) * a;
const Q = (lean, th, kn, sh, el, nod = 0, anchor = 'feet') => ({ lean, th, kn, sh, el, nod, lift: 0, anchor });
Object.assign(ACT, {
  potter: (tl, d, t) => Q(27 + osc(t, .9, 2), [88, 80], [86, 78], [57 + osc(t, 1.7, 3), 49 + osc(t, 1.7, -3)], [26, 34], 10, 'bench'),
  recoil: () => Q(-14, [88, 80], [86, 70], [120, 96], [34, 40], -14, 'bench'),
  slump: (tl, d, t) => Q(30, [88, 80], [86, 78], [26, 18], [22, 26], 30 + osc(t, .4, 2), 'bench'),
  chin: (tl, d, t) => Q(16, [88, 80], [86, 78], [40, 30], [92, 40], 4 + osc(t, .5, 3), 'bench'),
  cold: (tl, d, t) => Q(12 + osc(t, 9, 1.2), [8, -4], [12, 8], [34 + osc(t, 11, 3), 26], [104, 112], 18),
  cup: (tl, d, t) => Q(2, [8, -8], [3, 3], [30, 24], [66 + osc(t, .6, 3), 72], 12),
  sip: (tl, d, t) => Q(-4, [8, -8], [3, 3], [58, 52], [84, 90], -10 + osc(t, .5, 3)),
  give: () => Q(9, [16, -12], [8, 4], [74, 66], [8, 14], 4),
  tug: (tl) => { const k = ease(tl / .28); return Q(lerp(4, -20, k), [lerp(10, 26, k), -14], [6, lerp(4, 22, k)], [lerp(150, 40, k), lerp(140, 28, k)], [lerp(12, 40, k), lerp(14, 48, k)], lerp(-16, 2, k)); },
  grip: () => Q(4, [10, -10], [5, 4], [150, 140], [12, 14], -16),
  droop: () => Q(10, [8, -8], [4, 4], [6, -2], [8, 8], 34),
  raise: (tl, d, t) => Q(-6, [11, -11], [5, 5], [128 + osc(t, 1.2, 3), -32], [22, -70], -10),
  ladle: (tl, d, t) => Q(10, [12, -10], [6, 4], [70 + osc(t, .8, 10), 20], [20 + osc(t, .8, 10), 40], 10),
  pour: (tl, d, t) => Q(8, [12, -10], [6, 4], [112, 20], [-12, 40], -4),
  trudge: (tl, d) => ({ ...ACT.walk(tl, d), lean: -7, sh: [60, 54], el: [42, 48], nod: 4 }),
});

// ---------- clay ----------
const CLAY = '#c8744a', GLAZE = ['#e0a33a', '#5f9ea0', '#d9cdb4', '#b5533c', '#7c93c9', '#8fae6b', '#c98ba0'];
// k: 0 lump → 1 finished shape. kind bowl|vase
function pot(g, x, y, { kind = 'bowl', R = 22, H = 24, k = 1, lean = 0, wob = 0, tilt = 0, col = CLAY, t = 0, spin = 0, ink = 4.5, soup = 0, steam = 0 } = {}) {
  const sh = (u) => kind === 'bowl' ? .46 + .54 * Math.sin(Math.min(1, u * 1.08) * Math.PI / 2) : keys([[0, .55], [.36, 1], [.6, .74], [.8, .3], [.9, .28], [1, .46]], u, ease), lump = (u) => 1.12 * Math.sqrt(Math.max(.02, 1 - u * u * .96));
  const r = (u) => R * lerp(lump(u), sh(u), k), cx = (u) => lean * u + wob * u * Math.sin(t * 17 + u * 2.6), N = 34;
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= N; i++) { const u = i / N; g.lineTo(cx(u) - r(u), -H * u + tilt * -r(u) * u); } for (let i = N; i >= 0; i--) { const u = i / N; g.lineTo(cx(u) + r(u), -H * u + tilt * r(u) * u); } g.closePath();
  g.strokeStyle = '#0d0a10'; g.lineWidth = ink * 2; g.stroke(); g.fillStyle = lin(g, -R, 0, R, 0, [[0, mixc(col, '#1a1020', .42)], [.55, col], [.8, mixc(col, '#ffffff', .3)], [1, mixc(col, '#1a1020', .1)]]); g.fill();
  if (spin) { g.strokeStyle = 'rgba(70,25,10,.4)'; g.lineWidth = 1.6; for (let i = 1; i < 5; i++) { const u = ((i / 5 + t * .35) % 1) * .92, a = r(u) * .9; g.beginPath(); g.ellipse(cx(u), -H * u, a, a * .16, 0, .2, 2.9); g.stroke(); } }
  if (k > .35) { const a = r(1) * .93; g.save(); g.translate(cx(1), -H); g.rotate(Math.atan(tilt)); g.fillStyle = mixc(col, '#140a12', .62); g.beginPath(); g.ellipse(0, 0, a, a * .24 * clamp(k * 1.4), 0, 0, 7); g.fill(); if (soup) { g.fillStyle = '#ffab3d'; g.beginPath(); g.ellipse(0, 1, a * .82, a * .16, 0, 0, 7); g.fill(); } g.strokeStyle = mixc(col, '#ffffff', .35); g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 0, a, a * .24, 0, 0, 7); g.stroke(); g.restore(); }
  g.restore(); if (steam) puff(g, x, y - H - 4, t, steam);
}
function puff(g, x, y, t, a = 1, s = 1) { for (let i = 0; i < 3; i++) { const q = (t * .55 + i / 3 + x * .013) % 1; g.strokeStyle = `rgba(255,250,240,${.6 * a * Math.sin(q * Math.PI)})`; g.lineWidth = 3.2 * s; g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(x + (i - 1) * 8 * s + Math.sin(t * 2.4 + j * .9 + i) * 4 * s, y - (q * 26 + j * 4) * s); g.stroke(); } }
// every bowl on the wall is its own shape; they get straighter, never perfect
const bowl = (i) => i === 0 ? { R: 21, H: 25, lean: 8, tilt: .3, col: GLAZE[0] } : { R: 17 + hash(i) * 5, H: 17 + hash(i + 50) * 13, lean: (hash(i + 9) - .5) * 15 * (1 - i / 62), tilt: (hash(i + 21) - .5) * .5 * (1 - i / 62), col: GLAZE[1 + Math.floor(hash(i + 33) * 6)] };
const slot = (i) => [-203 + (i % 8) * 58, -222 - Math.floor(i / 8) * 62];
function mud(g, f) { const p = pt(f, f.head); g.save(); g.translate(p[0], p[1]); g.beginPath(); g.moveTo(-25, 1); g.bezierCurveTo(-31, -22, -15, -34, 0, -32); g.bezierCurveTo(17, -35, 30, -20, 25, 0); g.bezierCurveTo(22, 13, 16, 11, 15, 0); g.bezierCurveTo(11, -8, 6, -6, 4, 4); g.bezierCurveTo(1, 15, -6, 13, -7, 2); g.bezierCurveTo(-10, -7, -14, -4, -16, 5); g.bezierCurveTo(-19, 14, -25, 10, -25, 1); g.lineWidth = 5; g.strokeStyle = '#0d0a10'; g.stroke(); g.fillStyle = CLAY; g.fill(); g.restore(); }

// ---------- the cat ----------
function cat(g, x, y, t, { pose = 'sit', dir = 1, s = 1, sq = 1, d = 0 } = {}) {
  const c = '#f09a3e', k = '#a85a1c', ink = '#120c10'; g.save(); g.translate(x, y); g.scale(dir * s * sq, s); g.lineCap = g.lineJoin = 'round';
  const two = (path, w, col) => { g.beginPath(); path(); g.strokeStyle = ink; g.lineWidth = w + 6; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }, blob = (path, col) => { g.beginPath(); path(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke(); g.fillStyle = col; g.fill(); };
  const w = Math.sin(t * 2.4) * 7; let hx = 9, hy = -46;
  if (pose === 'walk') { two(() => { g.moveTo(-24, -26); g.quadraticCurveTo(-44, -30, -42 + w * .6, -54); }, 6, k); for (const [lx, p] of [[-18, 0], [-10, .5], [12, .5], [19, 0]]) two(() => { g.moveTo(lx, -18); g.lineTo(lx + Math.sin((d / 34 + p) * 2 * Math.PI) * 8, -2); }, 6, c); blob(() => g.ellipse(0, -24, 27, 12, 0, 0, 7), c); hx = 27; hy = -38; }
  else if (pose === 'loaf') { two(() => { g.moveTo(-20, -8); g.quadraticCurveTo(-34, -4, -24 + w * .4, 2); }, 6, k); blob(() => g.ellipse(0, -11, 25, 14, 0, 0, 7), c); hx = 12; hy = -25; }
  else { two(() => { g.moveTo(-14, -5); g.bezierCurveTo(-34, -2, -38, -20, -30 + w, -30); }, 6, k); blob(() => { g.moveTo(-18, 0); g.bezierCurveTo(-24, -26, -6, -42, 6, -40); g.bezierCurveTo(18, -34, 17, -12, 16, 0); g.closePath(); }, c); }
  blob(() => { g.moveTo(hx - 13, hy - 4); g.lineTo(hx - 12, hy - 21); g.lineTo(hx - 3, hy - 13); g.lineTo(hx + 4, hy - 13); g.lineTo(hx + 12, hy - 21); g.lineTo(hx + 14, hy - 3); g.quadraticCurveTo(hx + 14, hy + 11, hx, hy + 11); g.quadraticCurveTo(hx - 14, hy + 11, hx - 13, hy - 4); }, c);
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 2; if (pose === 'loaf') { for (const q of [-5, 7]) { g.beginPath(); g.arc(hx + q, hy - 2, 3, .2, 2.9); g.stroke(); } } else for (const q of [-5, 7]) { g.beginPath(); g.ellipse(hx + q, hy - 2, 2.3, (t % 2.7) < .12 ? .5 : 3.4, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ffd9d0'; g.beginPath(); g.arc(hx + 1, hy + 3.5, 1.8, 0, 7); g.fill(); g.restore();
}

// ---------- the pottery studio ----------
function studio(g, t, { night = 1, lamp = 1, n = 0, popAt = null, lampX = -10, sheet = 0, fallen = 0, jump = 0, skip = -1, catIn = -1, mid = 0 } = {}) {
  const c = (a, b) => mixc(a, b, night);
  g.fillStyle = lin(g, 0, -900, 0, 0, [[0, c('#e8c79a', '#232a4a')], [1, c('#f3dfb8', '#343858')]]); g.fillRect(-900, -1200, 1800, 1200);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${night > .5 ? '150,165,220' : '150,90,40'},${.04 + .05 * hash(i)})`; g.beginPath(); g.ellipse(-850 + hash(i + 3) * 1700, -60 - hash(i + 7) * 900, 30 + 50 * hash(i + 1), 8, hash(i) - .5, 0, 7); g.fill(); }
  for (const wx of [-265, -85, 95]) {                                                                                      // high windows over the shelves
    g.fillStyle = c('#8a5a38', '#141830'); rr(g, wx - 8, -738, 186, 126, 10); g.fill(); g.fillStyle = lin(g, 0, -730, 0, -620, [[0, c('#bfe6f2', '#2c4386')], [1, c('#fff3cf', '#5a74bb')]]); g.fillRect(wx, -730, 170, 110);
    if (night > .5) { g.save(); g.beginPath(); g.rect(wx, -730, 170, 110); g.clip(); if (wx > 0) { g.fillStyle = '#f7efd2'; g.beginPath(); g.arc(wx + 118, -690, 21, 0, 7); g.fill(); } g.fillStyle = '#e6eeff'; for (let k = 0; k < 16; k++) { g.beginPath(); g.arc(wx + ((hash(k) * 170 + t * 14) % 170), -730 + ((hash(k + 4) * 110 + t * 34) % 110), 2.1, 0, 7); g.fill(); } g.restore(); }
    g.fillStyle = c('#8a5a38', '#141830'); g.fillRect(wx + 81, -730, 8, 110);
  }
  if (night < .5) for (const wx of [-265, -85, 95]) { g.fillStyle = 'rgba(255,246,214,.2)'; g.beginPath(); g.moveTo(wx, -620); g.lineTo(wx + 170, -620); g.lineTo(wx + 360, 0); g.lineTo(wx + 150, 0); g.fill(); }
  // shelves: 6 boards, 8 bowls each
  g.fillStyle = c('#c99a62', '#272a48'); g.fillRect(-244, -592, 488, 372); for (const x of [-250, 238]) { g.fillStyle = c('#7c4c2a', '#191b33'); g.fillRect(x, -600, 13, 600); }
  for (let r = 0; r < 6; r++) { const y = -222 - r * 62; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-240, y + 9, 480, 8); g.fillStyle = c('#8f5a31', '#5d4a50'); g.fillRect(-252, y, 504, 9); g.fillStyle = c('#b87b48', '#86676022'.slice(0, 7)); g.fillRect(-252, y, 504, 3); }
  for (let i = 0; i < n; i++) { if (i === skip || (mid && (i % 8 === 0 || i % 8 === 7))) continue; const [x, y] = slot(i), b = bowl(i), s = popAt ? outBack(popAt(i)) : 1; if (s <= 0) continue; const j = jump ? Math.max(0, Math.sin((t - jump) * 9 - i % 8 * .35 - Math.floor(i / 8) * .3)) * 9 * Math.exp(-(t - jump) * 1.1) : 0; g.save(); g.translate(x, y - j); g.scale(s, s); pot(g, 0, 0, { ...b, col: mixc(b.col, '#20264a', night * (lamp > 1 ? 0 : .2)), ink: 2.6 }); g.restore(); }
  if (catIn >= 0) { const [x, y] = slot(catIn); cat(g, x, y - 1, t, { pose: 'loaf', s: .95 }); }
  // floor
  g.fillStyle = lin(g, 0, 0, 0, 320, [[0, c('#b9794a', '#3a3348')], [1, c('#8e5733', '#1f1c30')]]); g.fillRect(-900, 0, 1800, 700); g.strokeStyle = c('#9a6038', '#2a263c'); g.lineWidth = 3; for (let k = -14; k < 15; k++) { g.beginPath(); g.moveTo(k * 60, 0); g.lineTo(k * 150, 420); g.stroke(); } for (const y of [34, 88, 168, 280]) { g.beginPath(); g.moveTo(-900, y); g.lineTo(900, y); g.stroke(); } g.fillStyle = c('#e2b27c', '#6a5a66'); g.fillRect(-900, -2, 1800, 5);
  for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(200,116,74,${.35 - night * .12})`; g.beginPath(); g.ellipse(-260 + hash(i) * 520, 14 + hash(i + 8) * 170, 5 + 9 * hash(i + 2), 2.5 + 3 * hash(i + 2), 0, 0, 7); g.fill(); }
  if (sheet > 0) { const b = lerp(-600, -196, sheet), N = 12; g.beginPath(); g.moveTo(-262, -606); g.lineTo(262, -606); for (let i = 0; i <= N; i++) { const x = 262 - i * 524 / N; g.lineTo(x, b + Math.sin(i * 1.7 + t * 1.6) * 7); } g.closePath(); g.lineWidth = 6; g.strokeStyle = '#0f1020'; g.stroke(); g.fillStyle = lin(g, 0, -606, 0, -196, [[0, '#8e93b4'], [1, '#b4b6cc']]); g.fill(); g.save(); g.clip(); for (let i = 0; i < 12; i++) { const x = -250 + i * 46; g.strokeStyle = 'rgba(48,50,90,.3)'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, -606); g.quadraticCurveTo(x + 10 * Math.sin(i * 2 + t), -400, x + 8, -190); g.stroke(); } g.restore(); g.fillStyle = '#5d4a50'; g.fillRect(-268, -614, 536, 11); }
  if (fallen > 0) { const k = clamp(fallen), top = lerp(-606, -24, k * k), bot = lerp(-196, 12, Math.min(1, k * 1.6)), M = 12, P = []; for (let i = 0; i <= M; i++) P.push([-250 + i * 500 / M, top + Math.sin(i * 1.9 + t * (k < 1 ? 14 : 0)) * lerp(14, 7, k) + k * 18 * Math.abs(i - 6) ** 2 / 36]); g.beginPath(); g.moveTo(-262, bot); g.lineTo(...P[0]); for (let i = 1; i < M; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[M]); g.lineTo(262, bot); g.closePath(); g.lineWidth = 6; g.strokeStyle = '#0f1020'; g.stroke(); g.fillStyle = '#8589ad'; g.fill(); g.strokeStyle = 'rgba(40,42,80,.45)'; g.lineWidth = 4; for (let i = 1; i < M; i++) { g.beginPath(); g.moveTo(P[i][0], P[i][1] + 9); g.quadraticCurveTo(P[i][0] + 12, (P[i][1] + bot) / 2, P[i][0] + 4, bot - 4); g.stroke(); } }
  if (lamp) {                                                                                                               // bent floor lamp
    const X = lampX, Y = -192; g.save(); g.lineCap = 'round'; for (const [w, col] of [[13, '#0d0c16'], [7, '#7b6a72']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X + 190, -2); g.lineTo(X + 190, -168); g.quadraticCurveTo(X + 188, -214, X + 130, -212); g.lineTo(X + 26, Y - 10); g.stroke(); } g.fillStyle = '#0d0c16'; rr(g, X + 160, -9, 60, 11, 5); g.fill(); g.restore(); glowCone(g, t, X, Y, Math.min(1, lamp));
    g.fillStyle = '#0d0c16'; g.beginPath(); g.moveTo(X - 16, Y - 24); g.lineTo(X + 16, Y - 24); g.lineTo(X + 36, Y + 5); g.lineTo(X - 36, Y + 5); g.fill(); g.fillStyle = '#d9573f'; g.beginPath(); g.moveTo(X - 13, Y - 20); g.lineTo(X + 13, Y - 20); g.lineTo(X + 29, Y + 1); g.lineTo(X - 29, Y + 1); g.fill(); g.fillStyle = '#fff2c4'; g.beginPath(); g.ellipse(X, Y + 3, 22, 5, 0, 0, 7); g.fill();
  }
}
function glowCone(g, t, X, Y, L) { L *= .96 + .04 * Math.sin(t * 23); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, Y, 0, 14, [[0, `rgba(255,200,110,${.42 * L})`], [1, `rgba(255,180,90,${.12 * L})`]]); g.beginPath(); g.moveTo(X - 28, Y + 4); g.lineTo(X + 28, Y + 4); g.lineTo(X + 175, 12); g.lineTo(X - 175, 12); g.fill(); g.save(); g.translate(X, 10); g.scale(1, .2); g.fillStyle = rad(g, 0, 0, 250, [[0, `rgba(255,200,120,${.5 * L})`], [1, 'rgba(255,180,90,0)']]); g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.restore(); g.fillStyle = rad(g, X, Y - 90, 430, [[0, `rgba(255,190,110,${.3 * L})`], [1, 'rgba(255,170,80,0)']]); g.fillRect(X - 430, Y - 520, 860, 860); g.restore(); }
function wheel(g, x, t, on = 1) { g.save(); g.translate(x, 0); g.fillStyle = '#0d0a10'; rr(g, -31, -44, 62, 47, 6); g.fill(); g.fillStyle = '#4d6b86'; rr(g, -27, -40, 54, 39, 4); g.fill(); g.fillStyle = '#6d8fac'; g.fillRect(-27, -40, 54, 7); g.fillStyle = on ? '#8dff9a' : '#c9523f'; g.beginPath(); g.arc(16, -20, 3.6, 0, 7); g.fill(); g.fillStyle = '#0d0a10'; g.fillRect(-8, -53, 16, 12); rr(g, -40, -61, 80, 12, 6); g.fill(); g.fillStyle = '#c3c7d4'; rr(g, -37, -58, 74, 6.5, 3); g.fill(); g.fillStyle = '#7f8598'; const a = ((t * 2.2 * on) % 1) * 60 - 30; g.fillRect(a - 5, -58, 10, 6.5); g.restore(); }
function stool(g, x) { g.lineCap = 'round'; for (const [w, c] of [[11, '#0d0a10'], [5.5, '#a56b3c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - 12, -32); g.lineTo(x - 18, -1); g.moveTo(x + 10, -32); g.lineTo(x + 14, -1); g.stroke(); } g.fillStyle = '#0d0a10'; rr(g, x - 25, -39, 48, 12, 5); g.fill(); g.fillStyle = '#c98a52'; rr(g, x - 22, -36, 42, 6.5, 3); g.fill(); }
const WY = -60;                                                        // top of the wheel
const sitter = (x, acts, dir = 1) => ({ x: [[0, x]], acts: acts.map((a) => [a[0], a[1], { dir, ...(a[2] || {}) }]) });
const kids = (g, t, xs, act, s = .84) => { g.save(); g.scale(s, s); xs.forEach((x, i) => person(g, { x: [[0, x / s]], acts: [[0, act[i % act.length], { dir: x > 0 ? -1 : 1 }]] }, t + i * .7, { col: ['#b9793f', '#a9694a', '#c08a4a'][i % 3], dark: '#8f5a35', outline: '#5c3620', extra: true })); g.restore(); };
const ribbon = (g, x, y) => { g.fillStyle = '#0d0a10'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = '#e8483f'; g.beginPath(); g.moveTo(x - 6, y + 5); g.lineTo(x - 9, y + 22); g.lineTo(x, y + 15); g.lineTo(x + 9, y + 22); g.lineTo(x + 6, y + 5); g.fill(); g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); };
const VASE = { kind: 'vase', R: 20, H: 70, col: '#8a6cf0' };
const hand = (f, i = 0) => pt(f, f.arms[i][2]);

// ---------- the snowy street ----------
function street(g, t, { warm = 0, door = 0, sign = 1 } = {}) {
  g.fillStyle = lin(g, 0, -800, 0, 0, [[0, '#1b2450'], [1, '#4a5c9c']]); g.fillRect(-700, -900, 1400, 900);
  for (const [x, w, h, c] of [[-120, 130, 330, '#33407a'], [20, 110, 430, '#2d3970'], [140, 150, 300, '#35437f'], [300, 160, 400, '#2d3970']]) { g.fillStyle = c; g.fillRect(x, -h, w, h); g.beginPath(); g.moveTo(x - 10, -h); g.lineTo(x + w / 2, -h - 70); g.lineTo(x + w + 10, -h); g.fill(); g.strokeStyle = '#d5e0fb'; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 10, -h); g.lineTo(x + w / 2, -h - 70); g.lineTo(x + w + 10, -h); g.stroke(); for (let k = 0; k < 4; k++) { g.fillStyle = hash(x + k) > .45 ? '#ffd487' : '#1f2956'; g.fillRect(x + 22 + (k & 1) * (w - 74), -h + 34 + (k >> 1) * 78, 30, 40); } }
  // studio front, left
  g.fillStyle = '#0f1329'; g.fillRect(-700, -420, 552, 420); g.fillStyle = '#8a4b3c'; g.fillRect(-700, -414, 546, 414); g.fillStyle = 'rgba(40,15,30,.3)'; for (let y = -404; y < 0; y += 22) for (let x = -700; x < -170; x += 48) g.fillRect(x + ((y / 22) & 1) * 24, y, 45, 3); g.strokeStyle = '#e4ecff'; g.lineWidth = 20; g.beginPath(); g.moveTo(-700, -424); g.lineTo(-142, -424); g.stroke();
  g.fillStyle = '#3a2230'; g.fillRect(-282, -236, 106, 236); g.fillStyle = lin(g, 0, -226, 0, 0, [[0, '#ffdc96'], [1, '#f2a24c']]); g.fillRect(-273, -227, 88, 227); if (!door) { g.fillStyle = '#5a7d86'; g.fillRect(-273, -227, 88, 227); g.fillStyle = '#ffdc96'; rr(g, -262, -212, 66, 78, 6); g.fill(); g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(-197, -104, 5, 0, 7); g.fill(); }
  if (sign) { g.fillStyle = '#0f1329'; rr(g, -270, -306, 82, 46, 6); g.fill(); g.fillStyle = '#f3dfb8'; rr(g, -265, -301, 72, 36, 4); g.fill(); g.fillStyle = '#8a3f2c'; g.font = '800 30px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLAY', -229, -282); }
  g.fillStyle = lin(g, 0, 0, 0, 280, [[0, '#a9bce8'], [1, '#6d80b8']]); g.fillRect(-700, -4, 1400, 700); g.fillStyle = '#d5e0fb'; g.beginPath(); g.moveTo(-700, 3); for (let x = -700; x <= 700; x += 40) g.lineTo(x, -8 + 5 * Math.sin(x * .03)); g.lineTo(700, 10); g.lineTo(-700, 10); g.fill(); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(70,90,150,.28)'; g.beginPath(); g.ellipse(-330 + hash(i) * 660, 30 + hash(i + 6) * 220, 16 + 20 * hash(i + 2), 4, 0, 0, 7); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter'; const a = .28 + .3 * warm; g.fillStyle = rad(g, -60, -40, 360, [[0, `rgba(255,170,80,${a})`], [1, 'rgba(255,150,60,0)']]); g.fillRect(-420, -400, 720, 720); g.restore();
}
function cauldron(g, x, t) {
  for (let i = 0; i < 5; i++) { const h = 20 + 10 * Math.sin(t * 13 + i * 2); g.fillStyle = i & 1 ? '#ffd35a' : '#ff8a32'; g.beginPath(); g.moveTo(x - 34 + i * 14, 0); g.quadraticCurveTo(x - 36 + i * 14, -h * .6, x - 28 + i * 14, -h - 8); g.quadraticCurveTo(x - 18 + i * 14, -h * .5, x - 18 + i * 14, 0); g.fill(); }
  g.strokeStyle = '#0d0a10'; g.lineWidth = 8; for (const q of [-38, 38]) { g.beginPath(); g.moveTo(x + q * .8, -30); g.lineTo(x + q * 1.1, 0); g.stroke(); }
  g.fillStyle = '#0d0a10'; g.beginPath(); g.moveTo(x - 52, -92); g.bezierCurveTo(x - 62, -10, x + 62, -10, x + 52, -92); g.fill(); g.fillStyle = '#3d4463'; g.beginPath(); g.moveTo(x - 47, -90); g.bezierCurveTo(x - 56, -16, x + 56, -16, x + 47, -90); g.fill(); g.fillStyle = '#0d0a10'; g.beginPath(); g.ellipse(x, -92, 56, 12, 0, 0, 7); g.fill(); g.fillStyle = '#ffab3d'; g.beginPath(); g.ellipse(x, -92, 48, 8, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const q = (t * 1.3 + hash(i)) % 1; g.fillStyle = '#ffd08a'; g.beginPath(); g.arc(x - 30 + i * 20, -93, 5 * q, 0, 7); g.fill(); }
  g.fillStyle = '#ffe9c2'; g.font = '800 30px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOUP', x, -62); puff(g, x, -98, t, 1.2, 1.9);
}
function snow(g, t, a = 1) { g.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const s = .5 + hash(i + 2), x = (hash(i) * 1200 + t * (70 + 90 * s) + 30 * Math.sin(t + i)) % 1180 - 50, y = (hash(i + 5) * 2000 + t * (190 + 240 * s)) % 2000 - 40; g.globalAlpha = a * (.35 + .4 * hash(i + 4)); g.beginPath(); g.arc(x, y, 3 + 4 * s, 0, 7); g.fill(); } g.globalAlpha = 1; }
const FOLK = [['#f3c9a8', '#c99a78', '#d9483f', '#ffd35a'], ['#d8b08c', '#a8805f', '#3f8f7a', '#f3f0e6'], ['#f1d6bd', '#c2a288', '#4f6fd0', '#ff9d3c'], ['#c99a78', '#987052', '#b455a8', '#9be0c0']];
function wrap(g, f, hat, scarf, chef) {                                // hat + scarf on a drawn figure
  const p = pt(f, f.head), n = pt(f, f.neck), a = f.ha * f.dir * Math.PI / 180; g.save(); g.lineCap = g.lineJoin = 'round'; if (scarf) { for (const [w, c] of [[17, '#120c10'], [11, scarf]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(n[0] - 11, n[1] - 1); g.lineTo(n[0] + 11, n[1] + 1); g.moveTo(n[0] - 8 * f.dir, n[1] + 2); g.lineTo(n[0] - 15 * f.dir, n[1] + 27); g.stroke(); } }
  g.translate(p[0], p[1]); g.rotate(a); g.lineWidth = 6; g.strokeStyle = '#120c10'; g.beginPath();
  if (chef) { g.moveTo(-18, -14); g.lineTo(-19, -32); g.bezierCurveTo(-40, -38, -28, -60, -12, -52); g.bezierCurveTo(-6, -66, 12, -64, 13, -52); g.bezierCurveTo(32, -58, 38, -36, 19, -32); g.lineTo(18, -14); g.closePath(); g.stroke(); g.fillStyle = '#fff'; g.fill(); }
  else { g.moveTo(-24, -6); g.bezierCurveTo(-26, -40, 26, -40, 24, -6); g.closePath(); g.stroke(); g.fillStyle = hat; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -34, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-23, -13, 46, 7); } g.restore();
}
const folk = (g, i, x, acts, t, dir = -1, s = 1) => { const c = FOLK[i]; g.save(); g.translate(Array.isArray(x) ? 0 : x, 0); g.scale(s, s); const f = person(g, { x: Array.isArray(x) ? x : [[0, 0]], acts: acts.map((a) => [a[0], a[1], { dir }]) }, t + i * .37, { col: c[0], dark: c[1], extra: true }); wrap(g, f, c[2], c[3]); const r = { f, p: (q) => q }; if (/cup|sip/.test(f.act)) { const a = hand(f), b = hand(f, 1); pot(g, (a[0] + b[0]) / 2 + 4 * dir, (a[1] + b[1]) / 2 + 8, { ...bowl(i * 5 + 3), t, steam: 1, soup: 1, ink: 3.2 }); } g.restore(); return r; };
function cook(g, x, t, act = 'ladle') { const f = person(g, { x: [[0, x]], acts: Array.isArray(act) ? act : [[0, act]] }, t, { col: '#ecc6a2', dark: '#c09873', extra: true }); wrap(g, f, null, '#d9483f', true); if (f.act === 'pour') { const h = hand(f); g.lineCap = 'round'; for (const [w, c] of [[9, '#120c10'], [4.5, '#d5d9e6']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(h[0] - 8, h[1] - 2); g.lineTo(h[0] + 24, h[1] + 2); g.stroke(); } g.save(); g.translate(h[0] + 30, h[1] + 4); g.rotate(.7); g.fillStyle = '#120c10'; g.beginPath(); g.arc(0, 0, 13, 0, Math.PI); g.fill(); g.fillStyle = '#d5d9e6'; g.beginPath(); g.arc(0, 1, 9, 0, Math.PI); g.fill(); g.restore(); }
  if (f.act === 'ladle') { const h = hand(f); g.lineCap = 'round'; for (const [w, c] of [[9, '#120c10'], [4.5, '#d5d9e6']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(h[0] - 6, h[1] - 10); g.lineTo(h[0] + 16, h[1] + 34); g.stroke(); } } return f; }

const N = [[8.6, 10.9, 1], [10.9, 12.9, 8], [12.9, 14.9, 20], [14.9, 17, 33], [17, 20, 47]];
export function draw(g, t) {
  g.fillStyle = '#08080d'; g.fillRect(0, 0, 1080, 1920);
  if (t < 3.4) {                                                      // class: his bowl against the other one's vase
    const flop = 2.2, k = ease(t / 2.4), P = sitter(-142, [[0, 'potter'], [flop + .06, 'recoil', { blend: .1 }]]), E = sitter(142, [[0, 'potter']], -1), hit = t > flop + .1;
    view(g, { x: -10 - 14 * ease((t - flop) / .15), y: -205, z: 2.1 + .04 * k, sh: hit ? 12 * Math.exp(-(t - flop) * 5) : 0 }, t, () => {
      studio(g, t, { night: 0, lamp: 0 }); kids(g, t, [-28, 30], ['look', 'idle']);
      stool(g, -142); stool(g, 142); wheel(g, -44, t); wheel(g, 44, t);
      const w = t < flop ? 7 + 12 * (t / flop) ** 1.5 : 0, dn = outBack((t - flop) / .25);
      const f = person(g, P, t, { tag: 'PATIENCE', tagY: hit ? -14 : 0 }); person(g, E, t, { tag: 'EGO' });
      t < flop ? pot(g, -44, WY, { R: 24, H: 36 + 14 * ease(t / 1.6), k: .6 + .4 * ease(t / 1.6), wob: w, t, spin: 1 }) : pot(g, -44, WY, { R: 30, H: lerp(44, 14, dn), k: .2, lean: 5, t });
      pot(g, 44, WY, { ...VASE, H: 24 + 46 * ease((t + .3) / 2.4), k: ease((t + .2) / 2.2), t, spin: 1, col: CLAY });
      if (t > flop) { const p = pt(f, f.head), q = (t - flop) / .14; if (q < 1) { g.fillStyle = CLAY; g.beginPath(); g.arc(lerp(-44, p[0], q), lerp(-90, p[1], q), 15, 0, 7); g.fill(); } else mud(g, f); for (let i = 0; i < 16; i++) { const q = (t - flop) * 1.5, a = hash(i) * 6.3; if (q < 1) { g.fillStyle = CLAY; g.beginPath(); g.arc(-52 + Math.cos(a) * 95 * q, -108 + Math.sin(a) * 80 * q + 160 * q * q, 6 * (1 - q) + 1, 0, 7); g.fill(); } } }
    });
    pop(g, 'DAY 1', t, -1, 2.1, { y: 420, s: 170 }); pop(g, 'SPLAT!', t, 2.3, 3.35, { y: 420, s: 170, col: '#ff9a5c', rot: -.06 });
  } else if (t < 6.4) {                                               // the vase gets the applause
    const P = sitter(-142, [[0, 'slump']]), E = { x: [[3.4, 70]], acts: [[0, 'raise', { dir: -1 }], [4.95, 'strut', { dir: -1 }]] };
    view(g, { x: -8, y: -205, z: 2.2 + .12 * ease((t - 3.4) / 3) }, t, () => {
      studio(g, t, { night: 0, lamp: 0 }); kids(g, t, [8, 128, 172], ['cheer', 'cheer', 'cheer']); stool(g, -142); wheel(g, -44, t, 0); const f = person(g, P, t, { tag: 'PATIENCE', tagY: -14 }); mud(g, f); pot(g, -44, WY, { R: 30, H: 14, k: .2, lean: 5, t });
      const e = person(g, E, t, { tag: 'EGO' }), h = hand(e); pot(g, h[0] - 2, h[1] + (t < 4.95 ? 4 : 20), { ...VASE, t, ink: 4 });
      if (t < 4.95) for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.57, r = 44 + 6 * Math.sin(t * 8 + i); g.strokeStyle = '#fff6d0'; g.lineWidth = 4; const x = h[0] + Math.cos(a) * r, y = h[1] - 32 + Math.sin(a) * r; if (x > h[0] + 18) continue; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.moveTo(x, y - 7); g.lineTo(x, y + 7); g.stroke(); }
      spk(g, e, 0, t, { dx: 62 }); spk(g, e, 1, t);
    });
  } else if (t < 8.6) {                                               // lights out, one lamp, one cat
    const off = (t > 6.4) + (t > 6.7) + (t > 7), on = t > 7.6 ? 1 : 0, P = sitter(-110, [[0, 'slump'], [7.75, 'chin']]);
    view(g, { x: 0, y: -235, z: 2.1 + .1 * ease((t - 6.4) / 2.2) }, t, () => { studio(g, t, { night: [0, .5, .8, 1][off], lamp: on }); stool(g, -110); wheel(g, -10, t, 0); const f = person(g, P, t, { tag: 'PATIENCE', tagY: -14 }); mud(g, f); pot(g, -10, WY, { R: 30, H: 14, k: .2, lean: 5, t }); const cx = keys([[7, 165], [8.1, 72]], t); cat(g, cx, 0, t, { pose: t < 8.1 ? 'walk' : 'sit', dir: -1, d: cx, s: 1.1 }); });
    fade(g, off === 3 && !on ? .42 : 0);
  } else if (t < 20) {                                                // the nights
    const [a, b, num] = N.find((q) => t < q[1]), u = t - a;
    if (num === 1) {                                                  // one very crooked bowl
      const P = sitter(-110, [[0, 'potter'], [a + 1.3, 'recoil'], [a + 1.75, 'chin']]), fl = clamp((u - 1.3) / .45), [sx, sy] = slot(0), B = bowl(0);
      view(g, { x: 0, y: -250, z: 2.05 + .1 * u / 2.3 }, t, () => { studio(g, t, { n: 0 }); stool(g, -110); wheel(g, -10, t, u < 1.3 ? 1 : 0); person(g, P, t, { tag: 'PATIENCE' }); cat(g, 72, 0, t, { dir: -1, s: 1.1 });
        const k = ease(u / 1.1); if (fl <= 0) pot(g, -10, WY, { R: 25, H: 18 + 16 * k, k, lean: 12 * k, tilt: .3 * k, wob: 5 * (1 - k) + 2, t, spin: 1 }); else pot(g, lerp(-10, sx, fl), lerp(WY, sy, fl) - 90 * Math.sin(Math.PI * fl) * (1 - fl * .5), { ...B, col: mixc(CLAY, B.col, fl), t, ink: 3 });
        if (fl >= 1) { const q = (u - 1.75) / .5; if (q < 1) { g.strokeStyle = `rgba(255,220,140,${1 - q})`; g.lineWidth = 5; g.beginPath(); g.arc(sx, sy - 14, 20 + 40 * q, 0, 7); g.stroke(); } } });
    } else if (num === 8) {                                           // the cat has the wheel
      const P = sitter(-110, [[0, 'chin']]), sp = Math.cos(t * 5.5);
      view(g, { x: 0, y: -250, z: 2.1 + .1 * u / 2 }, t, () => { studio(g, t, { n: 8, popAt: (i) => i === 0 ? 1 : (t - 11 - i * .14) / .2 }); stool(g, -110); wheel(g, -10, t, 1); cat(g, -10, WY, t, { pose: 'sit', sq: Math.abs(sp) < .22 ? .22 * Math.sign(sp || 1) : sp, s: 1.15 }); const f = person(g, P, t, { tag: 'PATIENCE' }); pot(g, 100, 0, { R: 24, H: 18, k: .4, t }); spk(g, f, 2, t); });
    } else if (num === 20) {                                          // close on the hands: the wobble stops
      const P = sitter(-110, [[0, 'potter']]), k = ease(u / .9), w = 9 * (1 - ease((u - .5) / .8));
      view(g, { x: 0, y: -116 - 9 * u, z: 3.1 }, t, () => { studio(g, t, { n: 20, mid: 1 }); stool(g, -110); wheel(g, -10, t, 1); pot(g, -10, WY, { R: 27, H: 18 + 20 * k, k: .3 + .7 * k, wob: w, t, spin: 1 }); person(g, P, t, { tag: 'PATIENCE', glow: .5 * ease((u - 1.2) / .4) });
        if (u > 1.35) { g.save(); g.globalCompositeOperation = 'lighter'; const q = (u - 1.35) / .6; g.strokeStyle = `rgba(255,214,130,${clamp(1 - q)})`; g.lineWidth = 6; g.beginPath(); g.ellipse(-8, -82, 34 + 60 * q, 30 + 40 * q, 0, 0, 7); g.stroke(); g.restore(); } }, 540, 1060);
    } else if (num === 33) {                                          // the kiln sneezes
      const bang = 15.6, P = { x: [[14.9, -578], [15.4, -550], [bang, -550], [bang + .2, -576]], acts: [[0, 'walk'], [15.4, 'look'], [bang, 'recoilS', { blend: .07 }], [16.25, 'give']] }, soot = t > bang;
      view(g, { x: -480, y: -205, z: 2.2 + .12 * u / 2, sh: soot ? 14 * Math.exp(-(t - bang) * 5) : 0 }, t, () => { kilnRoom(g, t, t < 15.4 ? ease((t - 15.2) / .2) : 1); const f = person(g, P, t, { tag: 'PATIENCE', ...(soot ? { col: '#77788c', dark: '#5b5c70' } : {}) }); if (soot) { const p = pt(f, f.head); for (const q of [-1, 13]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(p[0] + q, p[1] - 3, 5.5, (t % .9) < .1 ? 1 : 7, 0, 0, 7); g.fill(); g.fillStyle = '#0d0a10'; g.beginPath(); g.arc(p[0] + q + 1.5, p[1] - 2, (t % .9) < .1 ? 0 : 2.6, 0, 7); g.fill(); } }
        if (t > 16.25) { const h = hand(f), s = outBack((t - 16.3) / .2); g.save(); g.translate(h[0] + 8, h[1] + 4); g.scale(s, s); pot(g, 0, 0, { R: 23, H: 25, lean: 2, tilt: .08, col: '#5fc2b8', t, ink: 4 }); g.restore(); }
        if (soot) for (let i = 0; i < 22; i++) { const q = clamp((t - bang) / (.7 + .5 * hash(i))); if (q < 1) { g.fillStyle = `rgba(${i & 1 ? '70,72,96' : '104,106,130'},${.9 * (1 - q)})`; g.beginPath(); g.arc(-440 - 150 * ease(q) * hash(i + 3), -95 - 120 * q * (hash(i + 5) - .25), 14 + 34 * q, 0, 7); g.fill(); } } });
      pop(g, 'POOF!', t, bang + .03, bang + .75, { y: 560, s: 130, col: '#ffb65c', rot: .05 });
    } else {                                                          // a full wall, and a laugh at the door
      const sh = ease((t - 19.2) / .5), P = { x: [[17, -60]], acts: [[0, 'up'], [17.7, 'idle', { dir: 1 }], [18.5, 'droop'], [19.1, 'grip', { dir: -1 }], [19.22, 'tug', { dir: -1 }]] }, E = { x: [[17, 170], [17.7, 118], [18.95, 118], [20, 185]], acts: [[0, 'strut', { dir: -1 }], [17.7, 'crossed', { dir: -1 }], [18.95, 'strut', { dir: 1 }]] };
      view(g, { x: 0, y: -285, z: 1.95 + .06 * u / 3 }, t, () => { studio(g, t, { n: 47, sheet: sh, lampX: -160, catIn: 47 }); person(g, P, t, { tag: 'PATIENCE' }); const e = person(g, E, t, { tag: 'EGO' }); if (e.act !== 'crossed') { const h = hand(e); pot(g, h[0], h[1] + 16, { ...VASE, t, ink: 4, H: 62 }); } else { pot(g, 168, 0, { ...VASE, t, ink: 4 }); ribbon(g, 168, -30); } spk(g, e, 3, t); });
    }
    pop(g, 'NIGHT ' + num, t, a + .05, num === 47 ? 18.9 : b - .08, { y: 320, s: 150, col: num > 30 ? '#ffb65c' : '#f6f3ea' }); fade(g, clamp(1 - u / .16) * .9);
  } else if (t < 23) {                                                // the snow, the queue, no bowls
    const u = t - 20;
    view(g, { x: -22, y: -215, z: 1.82 + .1 * u / 3, sh: 2 }, t, () => { street(g, t, { door: t > 21.9 }); if (t > 21.9) person(g, { x: [[21.9, -210]], acts: [[0, 'idle']] }, t, { tag: 'PATIENCE' }); const f = cook(g, -116, t, u < .8 ? 'ladle' : 'shrug'); cauldron(g, -42, t); folk(g, 0, 55, [[0, 'cold']], t); folk(g, 1, 118, [[0, 'cold']], t, -1, .78); folk(g, 2, 182, [[0, 'cold']], t); spk(g, f, 4, t, { dx: 92, up: 92 }); });
    snow(g, t); fade(g, clamp(1 - u / .2) * .8);
  } else if (t < 26.4) {                                              // DROP: the sheet comes down
    const d = 23.6, u = t - d, hit = u > 0, P = { x: [[23, -150]], acts: [[0, 'grip'], [d - .12, 'tug'], [25, 'up']] }, k = ease(u / .8);
    view(g, { x: lerp(-90, 0, k), y: lerp(-230, -305, k), z: lerp(2.5, 1.86, k) - .05 * clamp(u / 3), sh: hit ? 16 * Math.exp(-u * 4) : 1 }, t, () => {
      studio(g, t, { n: 47, lamp: hit ? 2 : 1, lampX: 20, night: hit ? .8 : 1, sheet: hit ? 0 : 1, fallen: hit ? Math.max(.01, u / .45) : 0, jump: hit ? d + .1 : 0, catIn: 47 });
      if (hit) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 0, -400, 420, [[0, `rgba(255,190,100,${.28 + .35 * Math.exp(-u * 2)})`], [1, 'rgba(255,170,80,0)']]); g.fillRect(-420, -820, 840, 840); for (let i = 0; i < 40; i++) { const q = (t * .25 + hash(i)) % 1; g.fillStyle = `rgba(255,224,160,${.8 * Math.sin(q * Math.PI)})`; g.beginPath(); g.arc(-240 + 480 * hash(i + 2), -190 - 430 * hash(i + 6) + 60 * q, 2.6, 0, 7); g.fill(); } g.restore(); }
      person(g, P, t, { tag: 'PATIENCE', glow: hit ? .8 : .2 });
    });
    if (hit) { pop(g, '47 BOWLS', t, 23.75, 26.3, { y: 340, s: 165, col: '#ffb65c' }); fade(g, .85 * Math.exp(-u * 6), '255,236,200'); }
  } else if (t < 28.8) {                                              // a tower through the snow
    const u = t - 26.4, P = { x: [[26.4, -194], [28, -62]], acts: [[0, 'trudge'], [28, 'cupT']] };
    view(g, { x: -20, y: -235, z: 1.95 }, t, () => { street(g, t, { door: 1 }); folk(g, 0, 50, [[0, 'cold'], [27.4, 'up']], t); folk(g, 1, 115, [[0, 'cold'], [27.5, 'cheer']], t, -1, .78); folk(g, 2, 180, [[0, 'cold'], [27.6, 'up']], t); const f = person(g, P, t, { tag: 'PATIENCE', tagY: -2 }), a = hand(f), b = hand(f, 1), cx = keys([[26.4, -246], [28.2, -140]], t);
      for (let i = 0; i < 13; i++) { const q = i / 12; pot(g, (a[0] + b[0]) / 2 + 12 + Math.sin(t * 3.4 + q * 1.4) * 20 * q * q, (a[1] + b[1]) / 2 + 10 - i * 15.5, { ...bowl(i * 3 + 1), col: GLAZE[[1, 5, 2, 3, 4, 6, 0][i % 7]], R: 22 - q * 4, H: 19, lean: 0, tilt: (hash(i) - .5) * .25, ink: 2.8 }); } cat(g, cx, 0, t, { pose: 'walk', d: cx }); spk(g, f, 5, t); });
    snow(g, t, .8); fade(g, clamp(1 - u / .16) * .7);
  } else if (t < 31.4) {                                              // everybody eats
    const u = t - 28.8; view(g, { x: lerp(-20, -10, ease(u / 2.6)), y: -190, z: lerp(1.8, 1.94, ease(u / 2.6)) }, t, () => { street(g, t, { warm: 1, door: 1 }); cook(g, -138, t); cauldron(g, -66, t); folk(g, 0, 30, [[0, 'cup'], [29.3, 'sip']], t, -1); folk(g, 1, 104, [[0, 'cup'], [30.3, 'sip']], t, -1, .78); folk(g, 2, 178, [[0, 'cup'], [30, 'sip']], t, -1); pot(g, -2, 34, { ...bowl(12), R: 24, t, soup: 1, steam: 1 }); cat(g, -42, 36, t, { pose: 'walk', d: 0 }); });
    snow(g, t, .55); pop(g, 'NOBODY GOES HUNGRY', t, 29.1, 31.3, { y: 330, s: 100, col: '#ffd08a' }); fade(g, clamp(1 - u / .16) * .7);
  } else if (t < 33.1) {                                              // a vase is no good for soup
    const u = t - 31.4, sp = 32.35, E = { x: [[0, 36]], acts: [[0, 'give', { dir: -1 }], [sp, 'recoilS', { dir: -1, blend: .08 }]] };
    view(g, { x: -40, y: -165, z: 2.45 + .1 * u, sh: t > sp ? 8 * Math.exp(-(t - sp) * 6) : 0 }, t, () => { street(g, t, { warm: 1, sign: 0 }); cook(g, -134, t, [[0, 'ladle'], [31.5, 'pour'], [32.5, 'ladle']]); cauldron(g, -54, t); const e = person(g, E, t, { tag: 'EGO' }), h = hand(e);
      pot(g, h[0] - 2, h[1] + 34, { ...VASE, t, ink: 4 }); if (t > 31.75 && t < sp) { g.strokeStyle = '#ffab3d'; g.lineWidth = 9; g.beginPath(); g.moveTo(h[0] - 3, h[1] - 54); g.lineTo(h[0] - 2, h[1] - 38); g.stroke(); }
      for (let i = 0; i < 26; i++) { const t0 = 31.82 + hash(i) * .75, q = (t - t0) / .6, a = -2.9 + 2.6 * hash(i + 4); if (q < 0 || q > 1) continue; g.fillStyle = '#ffab3d'; g.beginPath(); g.arc(h[0] + Math.cos(a) * 62 * q, h[1] - 38 + Math.sin(a) * 55 * q + 95 * q * q, 6 * (1 - q * .6), 0, 7); g.fill(); } });
    snow(g, t, .5); fade(g, clamp(1 - u / .16) * .7);
  } else if (t < 37.4) {                                              // night 1's bowl finds its owner
    const E = { x: [[0, 190]], acts: [[0, 'droop', { dir: -1 }], [33.95, 'idle', { dir: 1, blend: .1 }], [35.75, 'cup', { dir: 1, blend: .3 }], [36.65, 'sip', { dir: 1, blend: .25 }]] }, P = { x: [[33.1, 330], [33.9, 296]], acts: [[0, 'trudge', { dir: -1 }], [33.9, 'give', { dir: -1 }], [36.1, 'idle', { dir: -1, blend: .25 }]] };
    view(g, { x: 240, y: -140, z: 2.75 + .15 * ease((t - 33.1) / 3) }, t, () => { street(g, t, { warm: 1, sign: 0 }); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 240, -90, 260, [[0, `rgba(255,170,80,${.12 + .22 * ease((t - 35.4) / 1)})`], [1, 'rgba(255,150,60,0)']]); g.fillRect(-20, -350, 520, 520); g.restore();
      const e = person(g, E, t, { tag: 'EGO' }); pot(g, 148, 16, { ...VASE, t, ink: 4 }); const f = person(g, P, t, { tag: 'PATIENCE' }), m = (q, d) => { const a = hand(q), b = hand(q, 1); return [(a[0] + b[0]) / 2 + 4 * d, (a[1] + b[1]) / 2 + 8]; }, q = ease((t - 35.75) / .35), A = m(f, -1), B = m(e, 1);
      pot(g, lerp(A[0], B[0], q), lerp(A[1], B[1], q), { ...bowl(0), R: 23, t, soup: 1, steam: 1, ink: 4 }); spk(g, f, 7, t, { s: 38, up: 76 }); spk(g, e, 6, t, { s: 38, up: 76 }); });
    snow(g, t, .5); fade(g, clamp(1 - (t - 33.1) / .12) * .5);
  } else {
    view(g, { x: -12, y: -190, z: 1.9 }, t, () => { street(g, t, { warm: 1, door: 1 }); cook(g, -138, t); cauldron(g, -66, t); for (const [i, x, s] of [[0, 30, 1], [1, 104, .78], [2, 178, 1]]) folk(g, i, x, [[0, 'sip']], t, -1, s); }); snow(g, t, .4); fade(g, .7);
    endcard(g, t, [['EGO', 520, 190, '#b58cff', 37.6], ['MADE ONE TO ADMIRE.', 695, 112, '#f6f3ea', 38], ['PATIENCE', 960, 190, '#7fd1a0', 39], ['MADE 47 TO SHARE.', 1135, 112, '#ffb65c', 39.5]], ['What are you still bad at?', 40.5], DUR);
  }
  vignette(g, .42);
}
Object.assign(ACT, { recoilS: () => Q(-18, [24, -16], [10, 20], [118, 96], [30, 44], -12), cupT: ACT.trudge });
function kilnRoom(g, t, open) {
  g.fillStyle = lin(g, 0, -900, 0, 0, [[0, '#2a2a48'], [1, '#4a3c50']]); g.fillRect(-900, -900, 900, 900); g.fillStyle = 'rgba(150,120,140,.12)'; for (let y = -880; y < 0; y += 34) for (let x = -900; x < -60; x += 76) { rr(g, x + ((y / 34) & 1) * 38, y, 70, 28, 4); g.fill(); }
  const K = -395; g.fillStyle = '#0d0a10'; g.fillRect(K - 34, -760, 78, 500); g.fillStyle = '#8a4b3c'; g.fillRect(K - 28, -760, 66, 500);                                 // flue
  g.fillStyle = '#0d0a10'; g.beginPath(); g.moveTo(K - 122, 2); g.lineTo(K - 122, -170); g.bezierCurveTo(K - 110, -330, K + 120, -330, K + 130, -170); g.lineTo(K + 130, 2); g.fill(); g.fillStyle = '#b0604a'; g.beginPath(); g.moveTo(K - 115, 0); g.lineTo(K - 115, -168); g.bezierCurveTo(K - 104, -320, K + 112, -320, K + 123, -168); g.lineTo(K + 123, 0); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(60,20,30,.35)'; for (let y = -320; y < 0; y += 26) { g.fillRect(K - 130, y, 270, 4); for (let x = 0; x < 6; x++) g.fillRect(K - 130 + x * 52 + ((y / 26) & 1) * 26, y, 4, 26); } g.restore();
  g.fillStyle = '#0d0a10'; g.beginPath(); g.moveTo(K - 62, -40); g.lineTo(K - 62, -120); g.arc(K, -120, 62, Math.PI, 0); g.lineTo(K + 62, -40); g.fill(); g.fillStyle = lin(g, 0, -180, 0, -40, [[0, mixc('#3a2030', '#ff7a2c', open)], [1, mixc('#3a2030', '#ffd35a', open)]]); g.beginPath(); g.moveTo(K - 54, -46); g.lineTo(K - 54, -120); g.arc(K, -120, 54, Math.PI, 0); g.lineTo(K + 54, -46); g.fill(); for (const [x, i] of [[-32, 4], [0, 9], [32, 15]]) pot(g, K + x, -47, { ...bowl(i), R: 14, H: 18, ink: 2.5 });
  g.fillStyle = lin(g, 0, 0, 0, 300, [[0, '#4a3a4c'], [1, '#1f1c30']]); g.fillRect(-900, 0, 900, 500); g.strokeStyle = '#332a3e'; g.lineWidth = 3; for (const y of [34, 88, 168]) { g.beginPath(); g.moveTo(-900, y); g.lineTo(0, y); g.stroke(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, K, -90, 330, [[0, `rgba(255,140,50,${.5 * open + .04 * Math.sin(t * 20)})`], [1, 'rgba(255,120,40,0)']]); g.fillRect(-900, -440, 900, 740); g.restore();
}
