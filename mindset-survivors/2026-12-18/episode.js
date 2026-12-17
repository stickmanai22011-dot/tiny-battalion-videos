// EPISODE: Who Crosses the Bridge? Everything story-specific lives here (cast, timing, words, sounds).
import { figureAt, drawFigure, pt, keys, clamp, lerp, ease, outBack, hash, rr } from '../src/rig.js';
import { W, H, mixc } from '../src/util.js';
export const FORMAT = 'lanes', SONG = { file: 'sonf', drop: 16.45, songDrop: 29.85 };
export const DUR = 23.2;
export const TITLE = ['WHO CROSSES', 'THE BRIDGE?'];
export const GAP = [2180, 2452], END = 3620, LANE_H = 300, PITCH = 307, TOP = 352, LK = 300 / 372;
export const FRONT = [[.55, 0], [5.8, 770], [9.8, 2060], [11.6, 2760], [13.7, 3440], [14.3, 3660]];   // where the collapse is
const UP = -PITCH / 1.15 / LK;                                        // one lane up, in world units at the rescue zoom

export const CAST = [
  { name: 'EGO', col: '#b58cff', dark: '#7a55c9', gear: 'crown',
    x: [[.9, 190], [5.2, 800]], y: [[6.6, 0], [6.8, 22], [7.0, 90], [7.25, 260], [7.6, 640]],
    acts: [[0, 'crossed'], [.95, 'strut'], [5.2, 'flex'], [6.0, 'coyote', { blend: .1 }], [6.6, 'fall']],
    cam: [[0, 1.12, 0, 40], [5.15, 1.12, 0, 0], [5.16, 1.5, -44, 0], [5.95, 1.5, -44, 0], [5.96, 1.95, -103, 0], [6.6, 1.95, -103, 0], [6.62, 1.1, 0, 0], [6.8, 1.1, 20, 0], [7.0, 1.1, 75, 0], [7.25, 1.1, 235, 0], [7.6, 1.1, 620, 0]] },
  { name: 'OBSESSION', col: '#ff3d5e', dark: '#b01c3d',
    x: [[.7, 190], [1, 220], [5.6, 2152], [6.15, 2479], [8.2, 2479], [8.75, 2530], [8.9, 2550], [11.75, 3790]],
    y: [[5.6, 0], [5.78, -50], [5.94, 10], [6.1, 196], [6.1001, 4], [8.2, 4], [8.2001, 222], [8.75, 0]],
    acts: [[0, 'ready'], [.7, 'sprint'], [5.6, 'leap', { blend: .08 }], [6.1, 'hang', { blend: .1 }], [6.9, 'hang1'], [8.2, 'climb'], [8.8, 'sprint'], [11.75, 'ready'], [14.3, 'cheer']],
    cam: [[0, 1, 0, 60], [5.84, 1, 0, 60], [6.25, 1.25, 120, 60], [7.0, 1.25, 125, 60], [7.01, 1.95, 110, 24], [8.1, 2.1, 106, 24], [8.11, 1.2, 60, 40], [9, 1, 0, 80], [11.6, 1, 0, 40], [12.4, 1.25, 0, 20]] },
  { name: 'DISCIPLINE', col: '#37c8ff', dark: '#1779b8', gear: 'pack',
    x: [[.8, 190], [7.2, 2100], [7.75, 2100], [8.25, 2140], [8.95, 2146], [10.35, 2530], [14.0, 3720], [18.2, 3720], [18.6, 3794]],
    acts: [[0, 'ready'], [.8, 'run'], [7.2, 'look'], [7.75, 'carry'], [8.28, 'place'], [8.95, 'balance'], [10.35, 'run'], [14.0, 'pant'], [15.0, 'idle', { dir: -1 }], [15.75, 'kneel', { dir: -1 }],
      [16.2, 'lower', { dir: -1 }], [16.95, 'pull', { dir: -1 }], [18.25, 'idle', { dir: -1 }], [18.6, 'bump', { dir: -1 }]],
    cam: [[0, 1, 0, 30], [7.15, 1, 0, 40], [7.16, 1.45, -14, 20], [8.2, 1.45, -14, 20], [8.3, 1.1, 10, 130], [10.2, 1.1, 10, 90], [10.8, 1, 0, 40], [14, 1.1, 0, 0], [15.0, 1.1, 0, 0], [15.01, 1.6, -52, -40], [15.6, 1.6, -52, -40], [15.7, 1.15, 45, -60], [99, 1.15, 45, -60]] },
  { name: 'MOTIVATION', col: '#ffb020', dark: '#c47508', gear: 'band',
    x: [[.6, 190], [.9, 240], [4.7, 2166], [5.35, 2512], [6.1, 2785], [6.5, 2830], [11.3, 2830], [14.0, 3566], [14.42, 3616], [18.2, 3606], [18.45, 3652]],
    y: [[4.7, 0], [5.0, -76], [5.35, 0], [14.0, 0], [14.12, -30], [14.25, 34], [14.4, 140], [14.4001, 4], [16.95, 4], [17.3, UP * .3 + 4], [17.65, UP * .6 + 4], [18.2, UP - 46], [18.45, UP]],
    acts: [[0, 'ready'], [.55, 'sprint'], [4.7, 'leap', { blend: .08 }], [5.35, 'sprint', { blend: .1 }], [6.1, 'stagger'], [6.5, 'pant'], [11.3, 'stagger'], [14.0, 'leap', { blend: .1 }], [14.4, 'hang', { blend: .1 }],
      [15.5, 'hang1'], [16.75, 'hang', { blend: .12 }], [18.2, 'idle', { blend: .28 }], [18.6, 'bump']],
    energy: [[0, 1], [5.6, 1], [8, .12], [16.6, .12], [18, 1]],
    cam: [[0, 1, 0, 90], [4.6, 1, 0, 90], [5.6, 1, 0, 40], [6.6, 1.15, 0, 0], [8.6, 1.15, 0, 0], [8.61, 1.8, -30, 10], [10.6, 1.95, -36, 10], [10.61, 1, 0, -60], [14.14, 1.1, 0, -20], [14.48, 1.3, 130, 10], [15.3, 1.3, 130, 10], [15.6, 1.15, 45, 54], [99, 1.15, 45, 54]] },
];
CAST[2].camFix = CAST[3].camFix = [[15.7, 3660]]; CAST[1].camFix = [[12.6, 3800]];                // from here both lanes look at the same spot, so the rope lines up

export const SAY = [
  [3, .62, 2.1, "LET'S GOOO!", 40], [0, 1.2, 2.9, 'Relax.', 34], [2, 2.5, 4.4, 'Same pace. Every step.', 31], [3, 4.75, 5.6, 'EASY!', 40],
  [0, 5.22, 5.95, 'Too easy.', 24], [0, 6.05, 6.6, '...oh.', 22], [2, 7.2, 7.85, 'Think first.', 26],
  [1, 7.15, 8.12, "I don't stop.", 24], [3, 6.75, 8.4, "I'm... tired.", 34], [3, 8.75, 10.5, 'Why did I even start?', 20],
  [0, 10.2, 12.4, 'I meant to do that.', 34], [1, 12.1, 14.0, "What's next?", 32], [3, 14.75, 16.0, "I can't...", 34], [2, 15.05, 15.65, 'Not without him.', 23], [0, 16.3, 18.6, '...hello? Anyone?', 34], [3, 18.6, 19.3, 'Thanks.', 34],
];
export const RANK = [[0, 6.9, 'OUT'], [1, 11.55, '1ST'], [2, 13.85, '2ND'], [3, 18.45, 'SAVED']];

export const SHOTS = [['hook', 0, 'lightning hits, bridge starts to go'], ['race', .6, 'four styles of running'], ['gap', 4.7, 'four ways to meet the gap'], ['low', 6.5, 'motivation burns out, ego falls, obsession hangs'],
  ['close', 11.3, 'the collapse catches up'], ['rope', 15, 'discipline breaks the lane line'], ['line', 19.2, 'the lesson + question']];

const steps = (a, b, every, gain) => { const r = []; for (let t = a; t < b; t += every) r.push({ t, type: 'step', gain }); return r; };
export const CUES = [
  { t: .45, type: 'thunder' }, { t: .62, type: 'crack' }, { t: 1.5, type: 'rumble', dur: 13, gain: .55 },
  ...steps(.8, 4.7, .26, .5), ...steps(5.4, 7.2, .34, .5), ...steps(8.9, 11.7, .28, .5), ...steps(11.8, 14, .3, .45),
  { t: 4.7, type: 'whoosh' }, { t: 5.36, type: 'thud', gain: .6 }, { t: 5.6, type: 'crack' }, { t: 6.15, type: 'thud' }, { t: 5.96, type: 'record', gain: .7 }, { t: 6.62, type: 'fall', dur: 1.1 }, { t: 7.72, type: 'splash' },
  { t: 7.05, type: 'heart' }, { t: 7.55, type: 'heart' }, { t: 8.2, type: 'whoosh' }, { t: 8.72, type: 'thud' }, { t: 8.85, type: 'boom' }, { t: 9.52, type: 'ding', gain: .6 },
  { t: 10.4, type: 'crack', gain: .7 }, { t: 11.2, type: 'crack', gain: .6 }, { t: 12.2, type: 'crack', gain: .5 }, { t: 13.2, type: 'crack', gain: .6 }, { t: 13.95, type: 'thunder', gain: .7 }, { t: 14.02, type: 'whoosh' }, { t: 14.45, type: 'thud' }, { t: 14.5, type: 'whoosh', gain: .5 },
  { t: 14.9, type: 'heart' }, { t: 15.5, type: 'heart' }, { t: 16.2, type: 'whoosh' }, { t: 16.45, type: 'boom', gain: .8 }, { t: 16.78, type: 'grab' }, { t: 17.2, type: 'grab', gain: .6 }, { t: 17.6, type: 'grab', gain: .6 }, { t: 18.45, type: 'thud', gain: .7 }, { t: 18.72, type: 'ding' },
  { t: 19.3, type: 'boom', gain: .7 }, { t: 20.2, type: 'boom' },
];

// ---------- world ----------
export const START = 190, hazardX = (t) => t > .55 ? keys(FRONT, t) : START;
export const LINE = [['MOTIVATION', 640, 168, '#ffb020', 19.3], ['STARTS IT.', 800, 112, '#fff', 19.55], ['DISCIPLINE', 1020, 182, '#37c8ff', 20.2], ['FINISHES IT.', 1186, 112, '#fff', 20.45]], ASK = ['Which one are you?', 21.0];
const inv = FRONT.map(([t, x]) => [x, t]), fallT = (x) => keys(inv, x) + hash(x) * .16, h = 372, E = { END, GAP, PITCH, TOP, CAST };
export const flash = (t) => Math.max(0, ...[.45, 13.95].map((s) => t >= s ? Math.exp(-(t - s) * 7) * (.75 + .25 * Math.sin((t - s) * 70)) : 0));
export const near = (i, t) => t > .5 && t < 14.6 ? .25 + .8 * clamp(1 - Math.abs(keys(FRONT, t) - keys(CAST[i].x, t)) / 420) : 0;
function ridge(g, cam, depth, base, amp, col, seed) {
  g.beginPath(); g.moveTo(-200, h); const ox = cam.cx * depth, st = 46;
  for (let x = -st * 5; x <= W + st * 5; x += st) { const i = Math.floor((x + ox) / st), n = (j) => Math.abs(Math.sin(j * .37 + seed)) * .55 + Math.abs(Math.sin(j * .91 + seed * 2)) * .3 + hash(j + seed * 50) * .15; g.lineTo(i * st - ox, base - amp * n(i)); }
  g.lineTo(W + 260, h); g.fillStyle = col; g.fill();
}
export function sky(g, cam, t) {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#0b1030'); s.addColorStop(.3, '#33306e'); s.addColorStop(.5, '#9a4f7c'); s.addColorStop(.66, '#f0916a'); s.addColorStop(1, '#3b2a55');
  g.fillStyle = s; g.fillRect(-120, 0, W + 240, h);
  const up = (cam.fy + 111 / cam.z) * -.25;
  g.save(); g.translate(0, up);
  for (let i = 0; i < 5; i++) { const x = ((i * 330 - cam.cx * .04 - t * 9) % 1600 + 1600) % 1600 - 260, y = 24 + hash(i) * 62; g.fillStyle = 'rgba(13,14,42,.55)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 62, y + hash(i * 7 + k) * 16, 78, 20 + hash(i + k) * 12, 0, 0, 7); g.fill(); } }
  ridge(g, cam, .07, 262, 130, '#5b3a72', 1.3); ridge(g, cam, .15, 292, 130, '#37295c', 4.1); ridge(g, cam, .28, 332, 120, '#1e1b43', 7.7);
  g.restore();
  const m = g.createLinearGradient(0, h * .6, 0, h); m.addColorStop(0, 'rgba(150,120,190,0)'); m.addColorStop(1, 'rgba(120,120,200,.42)'); g.fillStyle = m; g.fillRect(-120, h * .6, W + 240, h * .4);
}
function cliff(g, x, dir, t) {                                        // dir 1 = land to the right of x
  g.save(); g.translate(x, 0); g.scale(dir, 1);
  const pts = [[0, 0], [14, 60], [4, 130], [34, 210], [22, 320], [60, 460], [50, 900], [1500, 900], [1500, 0]];
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
  const gr = g.createLinearGradient(0, 0, 0, 420); gr.addColorStop(0, '#6a4a63'); gr.addColorStop(.3, '#3a2c52'); gr.addColorStop(1, '#14122f'); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 26; i++) { const a = 24 + hash(i) * 900, b = 26 + hash(i + 40) * 330, s = 30 + hash(i + 9) * 60; g.beginPath(); g.moveTo(a, b); g.lineTo(a + s, b - 10); g.lineTo(a + s * .7, b + s * .5); g.lineTo(a + 8, b + s * .42); g.closePath(); g.fillStyle = i % 2 ? 'rgba(255,190,150,.07)' : 'rgba(5,5,25,.22)'; g.fill(); }
  g.fillStyle = '#c98a63'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(1500, 0); g.lineTo(1500, 9); for (let a = 1480; a > 0; a -= 24) g.lineTo(a, 9 + hash(a) * 9); g.lineTo(-3, 13); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,220,170,.75)'; g.fillRect(-5, -1, 1505, 3.5); g.restore();
}
function beacon(g, x, t) {
  const f = 1 + .08 * Math.sin(t * 17) + .05 * Math.sin(t * 29);
  const gl = g.createRadialGradient(x, -92, 5, x, -92, 330 * f); gl.addColorStop(0, 'rgba(255,190,90,.6)'); gl.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gl; g.fillRect(x - 400, -500, 800, 800);
  g.strokeStyle = '#15122c'; g.lineWidth = 9; g.lineCap = 'round'; for (const a of [-26, 26]) { g.beginPath(); g.moveTo(x + a, 0); g.lineTo(x - a * .3, -62); g.stroke(); }
  g.fillStyle = '#15122c'; g.beginPath(); g.moveTo(x - 34, -78); g.lineTo(x + 34, -78); g.lineTo(x + 20, -54); g.lineTo(x - 20, -54); g.closePath(); g.fill();
  for (const [s, c] of [[1, '#ff7a2c'], [.66, '#ffc24a'], [.34, '#fff2c0']]) { g.beginPath(); g.moveTo(x - 24 * s, -76); g.bezierCurveTo(x - 34 * s, -110 * f, x - 4 + Math.sin(t * 12) * 8, -112, x + Math.sin(t * 9) * 8, -78 - 78 * s * f); g.bezierCurveTo(x + 8, -112, x + 34 * s, -104, x + 24 * s, -76); g.closePath(); g.fillStyle = c; g.fill(); }
}
function bridge(g, cam, t, lane) {
  const x0 = cam.cx - 690 / cam.z, x1 = cam.cx + 690 / cam.z, snap = lane === 1 ? { 2116: 5.62, 2070: 5.7 } : {};
  const ft = (x) => snap[x] ?? fallT(x), inGap = (x) => x + 44 > E.GAP[0] + 4 && x < E.GAP[1], broke = (x) => inGap(x) ? 99 : t - ft(x);
  for (let k = Math.max(0, Math.floor(x0 / 230) - 1); k * 230 <= Math.min(E.END, x1 + 230); k++) {            // far posts + hand rope
    const x = k * 230 + 8, p = x - 8 - ((x - 8) % 46), d = inGap(p) ? 99 : broke(p), nx = x + 230, nd = nx > E.END ? 0 : (inGap(nx - 8 - ((nx - 8) % 46)) ? 99 : broke(nx - 8 - ((nx - 8) % 46)));
    const yy = d > 0 ? 750 * d * d : 0, sw = Math.sin(t * 3 + k) * 5;
    if (yy < 800) { g.save(); g.translate(x, yy); g.rotate(d > 0 ? d * 1.4 * (hash(k) - .5) : 0); g.fillStyle = '#251733'; g.fillRect(-6, -84, 12, 92); g.fillStyle = '#8a5a4a'; g.fillRect(-3.5, -81, 4, 86); g.restore(); }
    g.strokeStyle = '#1f1530'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    if (d <= 0 && nd <= 0) { for (const y of [-74, -40]) { g.moveTo(x, y); g.quadraticCurveTo(x + 115 + sw, y + 34, Math.min(nx, E.END + 20), y); } g.stroke(); }
    else if (d <= 0) { g.moveTo(x, -74); g.quadraticCurveTo(x + 22 + sw, -30, x + 16 + sw * 2, 70); g.stroke(); }
    else if (nd <= 0 && nx < E.END) { g.moveTo(nx, -74); g.quadraticCurveTo(nx - 22 + sw, -30, nx - 16 + sw * 2, 80); g.stroke(); }
  }
  for (let x = Math.max(0, Math.floor(x0 / 46) * 46); x < Math.min(E.END, x1); x += 46) {
    if (inGap(x)) continue; const d = broke(x); if (d > 1.2) continue;
    const pre = d < 0 && d > -.4 ? (d + .4) / .4 : 0;
    g.save(); g.translate(x + 22, d > 0 ? 8 + 750 * d * d : 8 + Math.sin(t * 60 + x) * 2.6 * pre); g.rotate(d > 0 ? d * 5 * (hash(x + 3) - .5) : Math.sin(x) * .012 + pre * .03 * Math.sin(t * 50 + x));
    g.fillStyle = '#1a1026'; g.fillRect(-23, -8, 46, 19); const tone = hash(x + 1); g.fillStyle = mixc('#8d5a45', '#b87a55', tone); g.fillRect(-21, -6, 42, 13);
    g.fillStyle = 'rgba(255,214,170,.6)'; g.fillRect(-21, -6, 42, 3); g.fillStyle = 'rgba(40,18,30,.35)'; g.fillRect(-14 + tone * 10, 0, 18, 2); g.restore();
    if (d <= 0) { g.fillStyle = '#1a1026'; g.fillRect(x, 17, 46, 6); }
    if (d > 0 && d < .7) for (let k = 0; k < 4; k++) { const s = hash(x + k * 13), a = d / .7; g.globalAlpha = .4 * (1 - a); g.fillStyle = '#d9b59a'; g.beginPath(); g.arc(x + 46 * s + (s - .5) * 70 * a, 4 - 42 * a * hash(x + k) + 60 * a * a, 6 + 16 * a, 0, 7); g.fill(); g.globalAlpha = 1; }
  }
  for (const [a, b] of E.GAP.map((v, i) => [v, i])) if (t < fallT(a + (b ? 8 : -20))) { g.fillStyle = '#b87a55'; for (let k = 0; k < 3; k++) { g.beginPath(); const s = b ? -1 : 1, X = b ? 2484 : 2160; g.moveTo(X, 2 + k * 5); g.lineTo(X + s * (12 + 9 * hash(k + b * 5)), 6 + k * 5); g.lineTo(X, 9 + k * 5); g.fill(); } }
}
function beam(g, f, t) {                                              // Discipline's loose board: on the deck → carried → laid over the gap
  const fell = t - 10.42; if (fell > 1) return; let x = 1782, y = -5, a = 0; const L = 374;
  if (t > 7.75 && t < 8.28) { const p = pt(f, f.arms[0][2]); x = p[0] - 176; y = p[1] + 4; a = -.12 * ease((t - 7.75) / .3); const k = ease((t - 7.75) / .18); x = lerp(1782, x, k); y = lerp(-5, y, k); }
  else if (t >= 8.28) { const k = ease((t - 8.28) / .4), p = pt(f, f.arms[0][2]); x = lerp(p[0] - 176, 2146, k); y = lerp(p[1] + 4, -5, k * k); a = -.12 * (1 - k); }
  if (fell > 0) { y += 750 * fell * fell; a = fell * .9; }
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#1a1026'; g.fillRect(0, -8, L, 16); g.fillStyle = '#e0a468'; g.fillRect(3, -5, L - 6, 10); g.fillStyle = '#ffe0ac'; g.fillRect(3, -5, L - 6, 3); g.restore();
}
function rain(g, t, i) { g.strokeStyle = 'rgba(190,205,255,.26)'; g.lineWidth = 2.2; g.beginPath(); for (let k = 0; k < 46; k++) { const s = hash(k + i * 90), v = 1.9 + hash(k * 3) * 1.1, y = ((t * v + s) % 1) * (h + 80) - 40, x = ((hash(k * 7 + i) * 1300 - y * .3) + 1300) % 1300 - 60; g.moveTo(x, y); g.lineTo(x - 10, y + 32); } g.stroke(); }
function bolt(g, t) {
  const k = t - .45; if (k < 0 || k > .28) return; g.save(); g.globalAlpha = 1 - k / .28; g.lineJoin = 'round';
  for (const [w, c] of [[20, 'rgba(160,180,255,.4)'], [7, '#fff']]) { g.beginPath(); g.moveTo(90, -420); for (let i = 1; i <= 9; i++) g.lineTo(90 - i * 9 + (hash(i * 3) - .5) * 60 * (i < 9), -420 + i * 46); g.strokeStyle = w === 20 ? c : c; g.lineWidth = w; g.stroke(); } g.restore();
}
function river(g, t, c) {                                             // where Ego ends up
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#20265c'); s.addColorStop(.6, '#5d6aa8'); s.addColorStop(1, '#39508f'); g.fillStyle = s; g.fillRect(-120, 0, W + 240, h);
  ridge(g, { cx: 400 }, 1, 300, 250, '#2d2f66', 2.2); ridge(g, { cx: 900 }, 1, 320, 150, '#1d1f4b', 5.2);
  g.fillStyle = '#2f6aa8'; g.fillRect(-120, 262, W + 240, h); g.strokeStyle = 'rgba(200,235,255,.55)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = ((hash(i) * 1200 + t * 60) % 1250) - 80, y = 276 + hash(i + 5) * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 36 + hash(i) * 46, y); g.stroke(); }
  g.fillStyle = '#12132f'; g.beginPath(); g.ellipse(540, 300, 190, 52, 0, 0, 7); g.fill(); g.fillStyle = '#4a4b80'; g.beginPath(); g.ellipse(536, 290, 176, 42, 0, 0, 7); g.fill();
  const drop = t - 9.1, land = 9.5, f = figureAt({ x: [[0, 540]], acts: [[0, t > 11.2 ? 'sit' : 'sit']] }, t); f.hip[1] = 246;
  g.save(); g.translate(540, 246); g.scale(1.25, 1.25); g.translate(-540, -246); drawFigure(g, f, { ...c, gear: t >= land ? 'crown' : null, t });
  if (drop > 0 && t < land) { const hx = f.hip[0] + f.head[0], hy = f.hip[1] + f.head[1], k = drop / .4; g.save(); g.translate(hx, hy - 260 * (1 - k * k)); g.rotate((1 - k) * 3); g.beginPath(); [[-18, -18], [-21, -42], [-9, -30], [0, -47], [9, -30], [21, -42], [18, -18]].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = '#ffd86b'; g.strokeStyle = '#05060c'; g.lineWidth = 5; g.stroke(); g.fill(); g.restore(); }
  for (let i = 0; i < 5; i++) { const k = (t * .9 + i / 5) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#cfeaff'; g.beginPath(); g.ellipse(500 + i * 17, 190 + 90 * k * k, 3.4, 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
  const sp = t - 7.72; if (sp > 0 && sp < .9) for (let i = 0; i < 26; i++) { const a = -Math.PI * hash(i), v = 260 + 420 * hash(i + 8), x = 540 + Math.cos(a) * v * sp, y = 280 + Math.sin(a) * v * sp + 620 * sp * sp; g.globalAlpha = 1 - sp / .9; g.fillStyle = '#e3f5ff'; g.beginPath(); g.arc(x, y, 13 - 9 * sp, 0, 7); g.fill(); } g.globalAlpha = 1;
}


export const opts = (i, t) => { const o = {};
  if (i === 1) { const k = clamp((t - 7.5) / .3); o.glow = k * (t < 12.5 ? 1 : .5) * (.85 + .15 * Math.sin(t * 20)); if (k > 0) o.eyes = '#fff'; }
  if (i === 3) { o.sweat = clamp((t - 5.7) / .4) * clamp((16.5 - t) / .4); if (t > 17.2) o.glow = clamp((t - 17.2) / .8) * .7; }
  if (i === 2 && t > 15.8) o.glow = clamp((t - 15.8) / .5) * .6; return o; };
export const pose = (i, t, f) => { f.noRope = i === 2 && t > 15.9; };
CAST[1].trail = [[8.8, 11.8, 5, .13]]; CAST[3].trail = [[.9, 4.7, 3, .1]];
export function world(g, cam, t, i, f) { beacon(g, 3900, t); cliff(g, 0, -1, t); cliff(g, END, 1, t); bridge(g, cam, t, i); if (i === 2) beam(g, f, t); }
export function worldFront(g, cam, t, i) {
  if (i === 1 && t > 6.1 && t < 8.3) for (let k = 0; k < 6; k++) { const a = (t * 1.1 + k / 6) % 1; g.globalAlpha = .7 * (1 - a); g.fillStyle = '#c79a7c'; g.fillRect(2482 + k * 6, 10 + 190 * a * a, 6, 6); } g.globalAlpha = 1; bolt(g, t);
}
export const weather = rain, hidden = (i, t) => i === 3 && t > 16.1, override = (i, t) => i === 0 && t > 7.66, sayRight = (i, t) => i === 2 && t > 15;
export const special = (g, t) => river(g, t, CAST[0]);
export const sayFix = (i, t, hx, hy, w) => i === 3 && t > 18.4 ? [hx - w - 88, hy + 66] : null;
export function laneOver(g, t, i) {
  if (i === 1 && t > 7.0 && t < 8.15) { const v = g.createRadialGradient(540, h / 2, 90, 540, h / 2, 620); v.addColorStop(0, 'rgba(30,0,10,0)'); v.addColorStop(1, 'rgba(60,0,18,.88)'); g.fillStyle = v; g.fillRect(-120, 0, W + 240, h); }
  if (i === 0 && t > 7.3 && t < 8) { g.fillStyle = t < 7.66 ? `rgba(205,215,255,${clamp((t - 7.3) / .36)})` : `rgba(225,238,255,${1 - (t - 7.66) / .34})`; g.fillRect(-120, 0, W + 240, h); }
  const gl = i === 3 && t > 6 && t < 17 ? .22 * clamp((t - 6) / 2) * clamp((17 - t) / .6) : 0; if (gl) { g.fillStyle = `rgba(20,20,36,${gl})`; g.fillRect(-120, 0, W + 240, h); }
}
export function after(g, t, { camOf, opts, enter }) {                                                  // the rope and Motivation break out of their lanes
  if (t < 16.1) return; const cam = camOf(3, t), top = E.TOP + 3 * E.PITCH, c3 = camOf(2, t), d = figureAt(E.CAST[2], t), m = figureAt(E.CAST[3], t);
  const up = E.PITCH / cam.z / LK, A = pt(d, d.arms[0][2]); g.save();
  g.beginPath(); g.rect(0, top - E.PITCH, W, LANE_H + E.PITCH); g.clip(); enter(g, { ...cam, cx: (cam.cx + c3.cx) / 2 }, top);
  if (t < 18.25) { const M = pt(m, m.arms[0][2]), a = [A[0], A[1] - up], k = clamp((t - 16.1) / .6), sw = Math.sin(t * 9) * 10 * clamp((16.9 - t) / .5), tail = t > 17 ? ease((t - 17) / 1.2) : 0;
    const B = [lerp(3612, M[0], k), lerp(a[1], M[1] + 26, ease(k))];
    for (const [w, col] of [[13, '#1a1026'], [7, '#f0d296']]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(3616, -up - 3); g.quadraticCurveTo(B[0] + sw, (B[1] - up) / 2, ...B); g.stroke(); if (tail) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] + 60, -up + 10, a[0] + 60 + tail * 90, -up - 4); g.stroke(); } } }
  drawFigure(g, m, opts(3, t)); g.restore();
  const b = t - 16.4; if (b > 0 && b < .55) { const y = top - 6, k = b / .55; g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#fff'; g.fillRect(540 - 560 * ease(k * 2), y - 5 * (1 - k), 1120 * ease(k * 2), 10 * (1 - k)); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(486 + (hash(i) - .5) * 520 * k, y + (hash(i + 4) - .5) * 190 * k, 6 * (1 - k) + 1, 0, 7); g.fill(); } g.restore(); }
}
