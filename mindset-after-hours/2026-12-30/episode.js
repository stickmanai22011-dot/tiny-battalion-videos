// MindsetAfterHours: Same Punch. Ego drops his best friend in sparring and films it. 100 nights later he throws the same punch.
import { keys, clamp, lerp, ease, hash, pt, rr, ACT } from '../src/rig.js';
import { view, person, pop, fade, vignette, endcard } from '../src/film.js';
import { lin, rad } from '../src/util.js';
import { outBack } from '../src/rig.js';
// speech sits centred above the name tag and never leaves the phone-safe box
const speak = (g, f, txt, t, a, b, { s = 28, dy = -78 } = {}) => { if (t < a || t > b) return; const p = pt(f, f.head), k = outBack((t - a) / .2) * clamp((b - t) / .1), m = g.getTransform(); g.save(); g.font = `italic 800 ${s}px BC`; const hw = g.measureText(txt).width / 2 * m.a + 14, X = clamp(m.a * p[0] + m.e, 140 + hw, 940 - hw); g.translate((X - m.e) / m.a, p[1] + dy); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .26; g.strokeStyle = '#08080d'; g.strokeText(txt, 0, 0); g.fillStyle = '#fff'; g.fillText(txt, 0, 0); g.restore(); };
export const FORMAT = 'film', DUR = 41.8, SONG = { file: 'sonf', drop: 28, songDrop: 29.85 };
const PUR = '#9a6bff', RED = '#ff4a3d';

// ---- poses -------------------------------------------------------------------------------------------------------------
const P = (lean, th, kn, sh, el, o = {}) => ({ lean, th, kn, sh, el, nod: 0, lift: 0, anchor: 'feet', ...o });
const osc = (t, f, a) => Math.sin(t * f * 2 * Math.PI) * a, L2 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const punch = (tl) => tl < .09 ? ease(tl / .09) : 1 - ease((tl - .14) / .2);
const G = (t) => ({ lean: 9 + osc(t, 1.7, 2), th: [27, -25], kn: [20 + osc(t, 1.7, 5), 27 + osc(t, 1.7, 5)], sh: [40, 58], el: [106 + osc(t, 1.7, 4), 88] });
const crossPose = (g, k, up = 0) => P(lerp(g.lean, 25, k), L2(g.th, [40, -36], k), L2(g.kn, [34, 16], k), L2(g.sh, [112 + up, 50], k), L2(g.el, [3, 104], k), { nod: -8 * k });
Object.assign(ACT, {
  guard: (tl, d, t) => { const g = G(t); return P(g.lean, g.th, g.kn, g.sh, g.el, { nod: 2 }); },
  jab: (tl, d, t) => { const g = G(t), k = punch(tl); return P(lerp(g.lean, 15, k), L2(g.th, [36, -28], k), g.kn, L2(g.sh, [42, 110], k), L2(g.el, [108, 4], k), { nod: -4 * k }); },
  cross: (tl, d, t) => crossPose(G(t), punch(tl)),
  slow: (tl, d, t) => { const w = ease(tl / .4), k = ease((tl - .55) / .6), g = G(t); g.sh = L2(g.sh, [-62, 60], w * (1 - k) + 0); g.el = L2(g.el, [112, 88], w); g.lean = lerp(g.lean, -6, w); return crossPose(g, k, 17); },
  duck: () => P(40, [78, -14], [104, 62], [36, 54], [112, 96], { nod: -22 }),
  slip: () => P(-16, [24, -24], [30, 26], [40, 58], [106, 92], { nod: -4 }),
  big: (tl, d, t) => crossPose(G(t), 1 - ease((tl - .75) / .4), 10),
  hit: () => P(-20, [22, -14], [20, 26], [66, 24], [26, 46], { nod: -34 }),
  gut: (tl, d, t) => P(26, [30, -20], [34, 30], [18, 30], [96, 84], { nod: 20 }),
  down: (tl, d, t) => P(-83, [82, 74], [8, 30], [-96, 84], [-6, 10], { nod: osc(t, .7, 2), anchor: 'seat' }),
  prop: (tl, d, t) => P(-32, [128, 88], [98, 5], [-38, 24], [-8, 60], { nod: 22 + osc(t, .6, 3), anchor: 'seat' }),
  selfie: (tl, d, t) => P(-7, [11, -11], [4, 4], [112, -30], [6, -70], { nod: -6 + osc(t, 1.2, 3) }),
  look2: (tl, d, t) => P(5, [9, -9], [4, 4], [54, -6], [52, 14], { nod: 24 }),
  rip: (tl) => { const k = ease(tl / .14); return P(-3, [10, -10], [4, 4], [lerp(58, 40, k), lerp(64, 92, k)], [lerp(44, 34, k), lerp(34, 20, k)], { nod: 8 }); },
  wrap: (tl, d, t) => P(12, [10, -9], [5, 4], [44 + osc(t, 2.2, 6), 36], [70 + osc(t, 2.2, 14), 62], { nod: 24 }),
  reach: (tl) => P(30, [36, -22], [34, 12], [62, -14], [6, 14], { nod: 10 }),
  give: (tl, d, t) => P(-20, [128, 88], [98, 5], [88, -38], [18, -8], { nod: -14, anchor: 'seat' }),
  sofa: (tl, d, t) => P(-24, [86, 72], [78, 46], [116, -64], [4, 58], { nod: 14 + osc(t, .8, 4), anchor: 'bench' }),
});
const combo = (list, end = 'guard') => list.flatMap(([a, n]) => [[a, n, { blend: .03 }], [a + .34, end, { blend: .05 }]]);
const gloves = (g, f, c) => { for (const i of [1, 0]) { const p = pt(f, f.arms[i][2]); g.fillStyle = '#05060c'; g.beginPath(); g.arc(p[0], p[1], 17, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], 13.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(p[0] - 4, p[1] - 5, 4, 0, 7); g.fill(); } return f; };
const boxer = (g, c, t, who, o = {}) => gloves(g, person(g, c, t, { tag: who, ...o }), who === 'EGO' ? PUR : RED);
const burst = (g, x, y, k, col = '#fff') => { if (k < 0 || k > 1) return; g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = 6 * (1 - k); g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + .3, r = 20 + 62 * ease(k) * (.7 + .5 * hash(i)); g.beginPath(); g.moveTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } g.restore(); };
const stars = (g, f, t) => { const p = pt(f, f.head); for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57, x = p[0] + Math.cos(a) * 34, y = p[1] - 26 + Math.sin(a) * 9; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffd24a'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3.4 : 8; g.lineTo(Math.cos(k * .628) * r, Math.sin(k * .628) * r); } g.fill(); g.restore(); } };

// ---- sets --------------------------------------------------------------------------------------------------------------
function fan(g, x, y, s, t, i, col, phone, arms) {                        // one person in the crowd, chest up
  const b = Math.abs(Math.sin(t * 5 + i * 1.7)) * (arms ? 9 : 2.5); g.save(); g.translate(x, y - b); g.scale(s, s); g.fillStyle = g.strokeStyle = col; g.beginPath(); g.arc(0, -46, 19, 0, 7); g.fill(); rr(g, -26, -24, 52, 90, 18); g.fill(); g.lineWidth = 11; g.lineCap = 'round';
  if (arms && i % 2) { g.beginPath(); g.moveTo(-20, -10); g.lineTo(-36, -50); g.lineTo(-26, -88); g.moveTo(20, -10); g.lineTo(36, -50); g.lineTo(28, -88); g.stroke(); }
  if (phone && !(arms && i % 2)) { g.beginPath(); g.moveTo(18, -8); g.lineTo(34, -44); g.stroke(); g.fillStyle = '#0a0a12'; rr(g, 25, -78, 20, 36, 4); g.fill(); g.fillStyle = '#d9f0ff'; rr(g, 28, -75, 14, 29, 2); g.fill(); }
  g.restore();
}
function ring(g, t, { final = 0, hype = 0, phones = 0 } = {}) {
  const wall = final ? [[0, '#0e0b1c'], [1, '#2a1838']] : [[0, '#2f6f6a'], [1, '#6fb0a0']];
  g.fillStyle = lin(g, 0, -760, 0, 0, wall); g.fillRect(-700, -900, 1400, 900);
  if (!final) { g.fillStyle = '#28605c'; g.fillRect(-700, -250, 1400, 10); for (const [x, w] of [[-250, 150], [-60, 150], [130, 150]]) { g.fillStyle = '#1d4744'; rr(g, x - 6, -560, w + 12, 132, 5); g.fill(); g.fillStyle = lin(g, 0, -554, 0, -434, [[0, '#fff3cf'], [1, '#ffd694']]); g.fillRect(x, -554, w, 120); g.fillStyle = '#1d4744'; g.fillRect(x + w / 2 - 3, -554, 6, 120); g.fillRect(x, -497, w, 5); }
    g.fillStyle = 'rgba(255,240,200,.13)'; for (const x of [-250, -60, 130]) { g.beginPath(); g.moveTo(x, -554); g.lineTo(x + 150, -554); g.lineTo(x + 330, 60); g.lineTo(x + 120, 60); g.fill(); }
    for (const [x, c] of [[-330, '#c4432f'], [330, '#33475f']]) { g.fillStyle = '#1b3d3b'; g.fillRect(x - 2, -760, 4, 420); g.fillStyle = c; rr(g, x - 26, -350, 52, 150, 18); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 26, -310, 52, 7); }
  } else { g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, a] of [[-190, .5], [-65, .16], [65, -.16], [190, -.5]]) { const w = Math.sin(t * 1.3 + x) * 14; g.fillStyle = lin(g, 0, -600, 0, 20, [[0, 'rgba(255,226,170,.5)'], [1, 'rgba(255,200,140,.05)']]); g.beginPath(); g.moveTo(x - 12, -600); g.lineTo(x + 12, -600); g.lineTo(x + a * 260 + 120 + w, 30); g.lineTo(x + a * 260 - 120 + w, 30); g.fill(); } g.restore();
    g.fillStyle = '#0a0812'; g.fillRect(-300, -622, 600, 16); for (const x of [-190, -65, 65, 190]) { g.fillStyle = '#0a0812'; rr(g, x - 24, -622, 48, 28, 6); g.fill(); g.fillStyle = '#fff2cc'; rr(g, x - 17, -600, 34, 9, 4); g.fill(); } }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) fan(g, -330 + i * 82 + r * 40, -64 + r * 36 - (final ? 0 : 4), .92 + r * .1, t, i + r * 3, final ? ['#3b2750', '#2a1b3d'][r] : ['#3f8279', '#2f6a64'][r], phones && (i + r) % 2 === 0, hype);
  g.fillStyle = final ? '#1a1226' : '#1f4a47'; g.fillRect(-700, -14, 1400, 20);
  for (const [y, c] of [[-46, '#e8e3d6'], [-92, '#d8402f'], [-138, '#e8e3d6']]) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 9; g.beginPath(); g.moveTo(-292, y + 3); g.quadraticCurveTo(0, y + 11, 292, y + 3); g.stroke(); g.strokeStyle = c; g.lineWidth = 5.5; g.beginPath(); g.moveTo(-292, y); g.quadraticCurveTo(0, y + 8, 292, y); g.stroke(); }
  for (const x of [-298, 298]) { g.fillStyle = '#14121c'; g.fillRect(x - 9, -172, 18, 180); g.fillStyle = x < 0 ? RED : PUR; rr(g, x - 15, -158, 30, 124, 9); g.fill(); }
  g.fillStyle = final ? '#cfc3da' : '#e6e0cd'; g.beginPath(); g.moveTo(-296, -12); g.lineTo(296, -12); g.lineTo(420, 74); g.lineTo(-420, 74); g.fill(); g.fillStyle = 'rgba(40,30,60,.13)'; g.beginPath(); g.ellipse(0, 26, 150, 28, 0, 0, 7); g.fill();
  g.fillStyle = '#c7372a'; g.fillRect(-440, 74, 880, 16); g.fillStyle = lin(g, 0, 90, 0, 420, [[0, final ? '#2b1c47' : '#1d3f5c'], [1, '#0b0a14']]); g.fillRect(-700, 90, 1400, 420); g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = -420; x < 440; x += 60) g.fillRect(x, 90, 4, 330);
}
const TEAR = [[2, -46], [-7, -30], [6, -14], [-5, 3], [8, 18], [-4, 32], [3, 46]];
function photo(g, x, y, s, rot, half = 'both') {                          // two kids in huge gloves, 124 x 92
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (half !== 'both') { const e = half === 'l' ? -70 : 70; g.beginPath(); g.moveTo(e, -46); TEAR.forEach((p) => g.lineTo(...p)); g.lineTo(e, 46); g.closePath(); g.clip(); }
  g.fillStyle = '#f4ecd8'; g.fillRect(-62, -46, 124, 92); g.fillStyle = lin(g, 0, -40, 0, 26, [[0, '#ffb45e'], [1, '#ffe2a6']]); g.fillRect(-56, -40, 112, 68); g.fillStyle = '#b5743a'; g.fillRect(-56, 18, 112, 10);
  g.lineCap = g.lineJoin = 'round'; for (const [q, c] of [[-1, PUR], [1, RED]]) { const X = q * 27; for (const [w, k] of [[11, '#2a1a12'], [6.5, '#fffaf0']]) { g.strokeStyle = g.fillStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(X - 6, 22); g.lineTo(X, 4); g.lineTo(X + 6, 22); g.moveTo(X, 4); g.lineTo(X, -10); g.lineTo(X - q * 17, -7); g.moveTo(X, -9); g.lineTo(X + q * 9, 3); g.stroke(); g.beginPath(); g.arc(X, -21, w === 11 ? 12.5 : 10, 0, 7); g.fill(); } for (const [a, b] of [[X - q * 19, -7], [X + q * 11, 4]]) { g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(a, b, 9.5, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(a, b, 7.5, 0, 7); g.fill(); } g.strokeStyle = '#2a1a12'; g.lineWidth = 2; g.beginPath(); g.arc(X - q * 2, -20, 4.5, .3, 2.8); g.stroke(); }
  g.fillStyle = '#5a4634'; g.font = 'italic 800 11px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; const A = globalThis.AUDIT; g.fillText('us. age 9', 0, 37); globalThis.AUDIT = A; g.restore();
}
export const SIGNS = ['us. age 9', 'lol', 'one punch 💀', 'GLASS JAW', 'who even is he'];
function lockers(g, t) {
  g.fillStyle = lin(g, 0, -700, 0, 0, [[0, '#3a2f3f'], [1, '#6a5560']]); g.fillRect(-700, -900, 1400, 900);
  for (let i = -6; i < 7; i++) { const x = i * 84, c = ['#b9563f', '#a94c38', '#c1614a'][(i + 9) % 3]; g.fillStyle = '#2b1f26'; g.fillRect(x - 42, -352, 84, 352); g.fillStyle = lin(g, 0, -348, 0, 0, [[0, c], [1, '#7a3a30']]); g.fillRect(x - 38, -348, 76, 340); g.fillStyle = 'rgba(0,0,0,.32)'; for (let k = 0; k < 4; k++) g.fillRect(x - 20, -326 + k * 12, 40, 5); g.fillStyle = '#e8d9c0'; rr(g, x + 20, -182, 8, 28, 3); g.fill(); }
  g.fillStyle = '#4c3b46'; g.fillRect(-700, -372, 1400, 20); g.fillStyle = '#fff4d6'; rr(g, -120, -520, 240, 12, 6); g.fill(); g.fillStyle = rad(g, 0, -510, 330, [[0, 'rgba(255,236,190,.4)'], [1, 'rgba(255,236,190,0)']]); g.fillRect(-340, -840, 680, 660);
  g.fillStyle = lin(g, 0, 0, 0, 400, [[0, '#8b7a78'], [1, '#3b3036']]); g.fillRect(-700, 0, 1400, 500); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = -700; x < 700; x += 70) g.fillRect(x, 0, 3, 500); for (let y = 45; y < 400; y += 60) g.fillRect(-700, y, 1400, 3);
}
const BX = 62, PV = -440;
const swing = (t, hits) => hits.reduce((s, [h, a]) => t < h ? s : s + a * Math.exp(-(t - h) * 1.9) * Math.sin((t - h) * 5.2), 0);
function bagroom(g, t, { lamp = 1, dark = 0, marks = 0, a = 0, tape = 0, leak = 0, half = 1 } = {}) {
  g.fillStyle = lin(g, 0, -760, 0, 0, [[0, '#141a2c'], [1, '#26314a']]); g.fillRect(-700, -900, 1400, 900);
  for (let y = -800; y < -20; y += 34) for (let x = -520 + ((y / 34) & 1) * 40; x < 540; x += 80) if (hash(x * 3 + y) < .42) { g.fillStyle = `rgba(130,160,215,${.05 + .08 * hash(x + y)})`; rr(g, x, y, 74, 28, 3); g.fill(); }
  g.fillStyle = '#0a0e1a'; g.fillRect(-196, -640, 172, 146); g.fillStyle = '#1f3568'; g.fillRect(-188, -632, 156, 130); g.save(); g.beginPath(); g.rect(-188, -632, 156, 130); g.clip(); g.fillStyle = '#f2ead0'; g.beginPath(); g.arc(-70, -600, 15, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { const h = 34 + 60 * hash(i + 3); g.fillStyle = '#0d1530'; g.fillRect(-190 + i * 24, -502 - h, 22, h); for (let k = 0; k < 6; k++) if (hash(i * 9 + k) > .5) { g.fillStyle = '#ffcf7a'; g.fillRect(-185 + i * 24 + (k % 2) * 8, -498 - h + ((k / 2) | 0) * 13 + 6, 4, 6); } } g.restore(); g.fillStyle = '#0a0e1a'; g.fillRect(-113, -632, 6, 130);
  for (let i = 0; i < marks; i++) { const q = (i / 5) | 0, k = i % 5, row = (q / 5) | 0, x = -176 + (q % 5) * 50, y = -372 + row * 44; g.strokeStyle = 'rgba(240,236,220,.92)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); if (k < 4) { g.moveTo(x + k * 9, y); g.lineTo(x + k * 9 + hash(i) * 3, y + 28); } else { g.moveTo(x - 6, y + 24); g.lineTo(x + 35, y + 4); } g.stroke(); }
  g.fillStyle = lin(g, 0, 0, 0, 400, [[0, '#2c3146'], [1, '#0d0f1a']]); g.fillRect(-700, 0, 1400, 500); g.fillStyle = '#4a5570'; g.fillRect(-700, 0, 1400, 4);
  if (lamp) { const k = .95 + .05 * Math.sin(t * 29) * Math.sin(t * 6); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, -440, 0, 20, [[0, `rgba(255,200,115,${.62 * k})`], [1, `rgba(255,176,90,${.16 * k})`]]); g.beginPath(); g.moveTo(-22, -440); g.lineTo(22, -440); g.lineTo(270, 14); g.lineTo(-270, 14); g.fill(); g.fillStyle = rad(g, 0, -430, 230, [[0, 'rgba(255,215,150,.55)'], [1, 'rgba(255,180,90,0)']]); g.fillRect(-230, -660, 460, 460); g.save(); g.translate(0, 8); g.scale(1, .15); g.fillStyle = rad(g, 0, 0, 290, [[0, 'rgba(255,200,120,.7)'], [1, 'rgba(255,180,90,0)']]); g.beginPath(); g.arc(0, 0, 290, 0, 7); g.fill(); g.restore(); g.restore(); }
  g.strokeStyle = '#080a12'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -900); g.lineTo(0, -466); g.stroke(); g.fillStyle = '#b8402e'; g.beginPath(); g.moveTo(-14, -470); g.lineTo(14, -470); g.lineTo(38, -438); g.lineTo(-38, -438); g.fill(); if (lamp) { g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse(0, -437, 24, 7, 0, 0, 7); g.fill(); }
  g.save(); g.translate(BX, PV - 60); g.rotate(-a); g.strokeStyle = '#8f99b3'; g.lineWidth = 4; g.setLineDash([9, 5]); g.beginPath(); g.moveTo(0, -200); g.lineTo(0, 250); g.stroke(); g.setLineDash([]); g.fillStyle = '#080a12'; rr(g, -37, 246, 74, 186, 22); g.fill(); g.fillStyle = lin(g, -33, 0, 33, 0, [[0, '#d2553f'], [.55, '#a63a2b'], [1, '#6d2119']]); rr(g, -33, 250, 66, 178, 19); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-33, 284, 66, 6); g.fillRect(-33, 396, 66, 6);
  for (let i = 0; i < tape; i++) { g.save(); g.translate(0, 318 + i * 21); g.rotate([-.12, .1, -.05, .14][i]); g.fillStyle = '#c9ccd2'; g.fillRect(-34, -8, 68, 15); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-34, 4, 68, 3); g.restore(); }
  g.restore();
  if (half) { photo(g, -128, -424 + 6, .62, -.06, 'r'); g.fillStyle = 'rgba(230,230,210,.85)'; g.fillRect(-120, -452, 26, 9); }
  if (leak > 0) { const X = BX + Math.sin(a) * 390; g.fillStyle = '#e8c98a'; for (let k = 0; k < 34; k++) { const q = (leak * 1.6 + hash(k)) % 1; if (leak * 1.6 < hash(k)) continue; g.beginPath(); g.arc(X - 28 + (hash(k + 4) - .5) * 12 - 14 * q, -108 + 108 * q * q, 2.8, 0, 7); g.fill(); } g.beginPath(); g.ellipse(BX - 34, 1, 10 + 34 * clamp(leak), 3 + 9 * clamp(leak), 0, 3.14, 6.28); g.fill(); }
  if (dark) { g.fillStyle = `rgba(4,5,12,${dark})`; g.fillRect(-700, -900, 1400, 1500); }
}
function party(g, t) {
  g.fillStyle = lin(g, 0, -760, 0, 0, [[0, '#3a0f4f'], [1, '#a02c86']]); g.fillRect(-700, -900, 1400, 900);
  for (let i = 0; i < 16; i++) { const x = -260 + i * 36, y = -560 + Math.sin(i * .8) * 16; g.fillStyle = ['#ffd24a', '#5ff0e0', '#ff7ab8'][(i + ((t * 5) | 0)) % 3]; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  for (let i = 0; i < 7; i++) fan(g, -270 + i * 90, -20, 1, t * 1.3, i, '#5d1a68', 0, 1);
  g.fillStyle = lin(g, 0, 0, 0, 400, [[0, '#521a5e'], [1, '#1c0a26']]); g.fillRect(-700, 0, 1400, 500);
  g.fillStyle = '#1a0a24'; rr(g, -150, -136, 262, 142, 24); g.fill(); g.fillStyle = '#e8a92f'; rr(g, -143, -130, 248, 90, 20); g.fill(); g.fillStyle = '#ffc44d'; rr(g, -150, -56, 262, 46, 14); g.fill(); g.fillStyle = '#b97f1b'; rr(g, -156, -92, 34, 88, 14); g.fill(); rr(g, 86, -92, 34, 88, 14); g.fill();
}
const heldPhone = (g, f, t, flash) => { const p = pt(f, f.arms[0][2]); g.save(); g.translate(p[0], p[1] - 14); g.rotate(.1 * f.dir); g.fillStyle = '#05060c'; rr(g, -13, -23, 26, 46, 5); g.fill(); g.fillStyle = '#bfe6ff'; rr(g, -9.5, -19, 19, 38, 3); g.fill(); g.restore(); if (flash > 0) { g.fillStyle = rad(g, p[0], p[1] - 14, 210, [[0, `rgba(255,255,255,${flash})`], [1, 'rgba(255,255,255,0)']]); g.fillRect(p[0] - 210, p[1] - 224, 420, 420); } };

// ---- the opening spar, reused inside the phone ---------------------------------------------------------------------------
const E1 = { x: [[0, -72], [1.3, -64], [1.44, -46], [2.6, -46], [3.1, -10]], acts: [[0, 'guard'], ...combo([[.18, 'jab'], [.7, 'jab'], [1.36, 'cross']]), [2.3, 'flex', { blend: .2 }]] };
const D1 = { x: [[0, 68], [1.45, 74], [1.95, 96]], acts: [[0, 'guard', { dir: -1 }], [.27, 'gut', { dir: -1, blend: .05 }], [.5, 'guard', { dir: -1 }], [.79, 'hit', { dir: -1, blend: .05 }], [1.05, 'guard', { dir: -1 }], [1.45, 'hit', { dir: -1, blend: .04 }], [1.6, 'down', { dir: -1, blend: .4 }]] };
const spar = (g, t, o = {}) => { ring(g, t, { hype: t > 1.5, phones: 1 }); const d = boxer(g, D1, t, o.noTag ? null : 'DISCIPLINE'); if (o.noTag) gloves(g, d, RED); boxer(g, E1, t, 'EGO', o.noTag ? { tag: null } : {}); burst(g, 26, -160, (t - .27) / .2); burst(g, 28, -168, (t - .79) / .2); burst(g, 36, -168, (t - 1.45) / .32, '#ffd24a'); if (t > 2) stars(g, d, t); };

// ---- shots -------------------------------------------------------------------------------------------------------------
export const SHOTS = [['spar', 0, 'Ego drops Discipline'], ['selfie', 3.3, 'he films it'], ['phone', 5.5, 'the clip goes round'], ['photo', 7.7, 'best friends, age 9'], ['rip', 9.3, 'Ego tears the photo'], ['lamp', 12.1, 'everyone leaves, one lamp'], ['n1', 14.1, 'night 1, the bag wins'], ['n12', 16.2, 'night 12'], ['ego40', 17.8, 'night 40, Ego'], ['n40', 19.4, 'night 40, Discipline'], ['n88', 20.9, 'night 88, the bag splits'], ['rematch', 22.5, 'night 100'], ['drop', 28, 'the counter'], ['after', 30.7, 'get up'], ['halves', 34.4, 'he kept his half'], ['line', 36.2, 'line and question']];
export const SAY = [['EGO', 3.7, 5.2, 'Smile, bro!'], ['EGO', 9.5, 11, "You're f#k%in done."], ['D', 15.2, 16.1, 'Ow. Sh!t.'], ['EGO', 18.1, 19.3, 'Too easy.'], ['EGO', 22.9, 24.1, 'You again, dumba$$?'], ['D', 24.2, 25, 'Hit me.'], ['EGO', 31.1, 32.4, '...you kept that sh!t?'], ['D', 32.7, 34.3, 'Get up. 6 AM.']];
const N1 = [14.55, 14.95], N12 = [16.45, 16.8, 17.15], N40 = [19.55, 19.85, 20.15, 20.45], N88 = [21.05, 21.3, 21.55, 21.9];
export const CUES = [{ t: .27, type: 'thud', gain: .7 }, { t: .79, type: 'thud', gain: .8 }, { t: 1.45, type: 'crack' }, { t: 1.45, type: 'thud' }, { t: 1.95, type: 'boom', gain: .8 }, { t: 3.3, type: 'whoosh', gain: .5 }, { t: 4.0, type: 'click' }, { t: 4.7, type: 'click' }, { t: 4.2, type: 'laugh' }, { t: 5.5, type: 'pop' }, { t: 6.05, type: 'pop' }, { t: 6.45, type: 'pop' }, { t: 6.85, type: 'pop' }, { t: 7.7, type: 'whoosh', gain: .5 }, { t: 10.3, type: 'slide', dur: .3, gain: 1.5 }, { t: 10.32, type: 'crack', gain: .4 }, { t: 12.25, type: 'click' }, { t: 12.55, type: 'click' }, { t: 13, type: 'click', gain: 1.4 }, { t: 13, type: 'boom', gain: .6 },
  ...[...N1, ...N12, ...N40, ...N88].map((t) => ({ t: t + .09, type: 'thud', gain: .8 })), { t: 15.42 - .3, type: 'thud' }, { t: 14.1, type: 'whoosh', gain: .5 }, { t: 16.2, type: 'whoosh', gain: .5 }, { t: 17.8, type: 'whoosh', gain: .6 }, { t: 18.5, type: 'click' }, { t: 19.4, type: 'whoosh', gain: .6 }, { t: 21.99, type: 'crack' }, { t: 22.5, type: 'boom', gain: .7 }, { t: 24.95, type: 'bell' }, { t: 25.24, type: 'whoosh', gain: .8 }, { t: 25.69, type: 'whoosh', gain: .8 }, { t: 26.09, type: 'thud', gain: .8 }, { t: 26.75, type: 'heart' }, { t: 27.2, type: 'heart' }, { t: 27.5, type: 'whoosh' }, { t: 28, type: 'crack' }, { t: 28, type: 'boom' }, { t: 28.95, type: 'thud' }, { t: 28.95, type: 'boom', gain: .6 }, { t: 30.7, type: 'whoosh', gain: .4 }, { t: 35.1, type: 'ding' }, { t: 36.3, type: 'boom', gain: .6 }, { t: 37.7, type: 'boom', gain: .8 }];

const night = (g, t, a, b, num, hits, o) => {                              // one night on the bag
  const sw = swing(t, hits.map((h, i) => [h + .09, o.amp * (1 + i * .16)])), hit = hits.reduce((s, h) => t > h + .09 ? Math.exp(-(t - h - .09) * 9) : s, 0), c = o.c || { x: [[a, -66]], acts: [[0, 'guard'], ...combo(hits.map((h, i) => [h, i % 2 ? 'cross' : 'jab']))] };
  view(g, { x: o.cx ?? -6, y: -205, z: o.z + .14 * ((t - a) / (b - a)), sh: 9 * hit }, t, () => { bagroom(g, t, { marks: o.marks, a: sw, tape: o.tape, leak: o.leakAt ? t - o.leakAt : 0 }); if (num > 40) for (let k = 3; k > 0; k--) person(g, c, t - k * .035, { ghost: true, alpha: .1, col: '#ffb65c' }); const f = boxer(g, c, t, 'DISCIPLINE', { sweat: num > 1 ? 1 : 0, glow: .2 + num / 130 }); hits.forEach((h, i) => burst(g, 28, -158, (t - h - .09) / .2, num > 30 ? '#ffb65c' : '#fff')); o.fn?.(f); }, 540, 1040);
  pop(g, 'NIGHT ' + num, t, a + .04, b - .06, { y: 318, s: 140, col: num > 30 ? '#ffb65c' : '#f6f3ea' }); fade(g, clamp(1 - (t - a) / .14) * .9);
};

export function draw(g, t) {
  g.fillStyle = '#08080d'; g.fillRect(0, 0, 1080, 1920);
  if (t < 3.3) {
    const h = Math.max(t > 1.45 ? Math.exp(-(t - 1.45) * 4) : 0, t > .79 ? .4 * Math.exp(-(t - .79) * 9) : 0, t > .27 ? .4 * Math.exp(-(t - .27) * 9) : 0);
    view(g, { x: keys([[0, 0], [1.4, 4], [1.8, 64], [3.3, 70]], t, ease), y: -120, z: keys([[0, 2.35], [1.4, 2.6], [1.5, 2.8], [2.2, 2.3], [3.3, 2.35]], t, ease), sh: 17 * h }, t, () => spar(g, t), 540, 1050);
    fade(g, t > 1.45 ? .8 * Math.exp(-(t - 1.45) * 14) : 0, '255,255,255');
    pop(g, 'HE DROPPED YOU', t, 1.85, 3.25, { y: 380, s: 124 }); pop(g, 'IN 9 SECONDS.', t, 2.35, 3.25, { y: 516, s: 96, col: '#ffd24a' });
  } else if (t < 5.5) {
    const E = { x: [[3.3, 18]], acts: [[0, 'selfie', { dir: -1 }]] }, D = { x: [[3.3, 62]], acts: [[0, 'down', { dir: -1 }], [4.6, 'prop', { dir: -1, blend: .3 }]] }, fl = Math.max(t > 4 ? Math.exp(-(t - 4) * 6) : 0, t > 4.7 ? Math.exp(-(t - 4.7) * 6) : 0);
    view(g, { x: 36, y: -120, z: 2.35 + .16 * ease((t - 3.3) / 2.2) }, t, () => { ring(g, t, { hype: 1, phones: 1 }); const f = gloves(g, person(g, E, t, { tag: 'EGO' }), PUR); const d = boxer(g, D, t, 'DISCIPLINE', { tagY: 0 }); stars(g, d, t); heldPhone(g, f, t, fl); speak(g, f, 'Smile, bro!', t, 3.7, 5.2, { s: 29 }); }, 540, 1050);
    fade(g, .35 * fl, '255,255,255'); pop(g, 'HA HA HA', t, 4.2, 5.4, { y: 420, s: 100, col: '#ffd24a', font: 'BC', rot: -.06 });
  } else if (t < 7.7) {                                                     // the clip, over and over
    g.fillStyle = rad(g, 540, 900, 1000, [[0, '#27406b'], [1, '#070a14']]); g.fillRect(0, 0, 1080, 1920);
    const k = ease((t - 5.5) / .25), s = lerp(.9, 1, k) + .02 * (t - 5.5); g.save(); g.translate(540, 900); g.rotate(-.03); g.scale(s, s); g.fillStyle = '#05060c'; rr(g, -316, -600, 632, 1200, 62); g.fill(); g.strokeStyle = '#56617c'; g.lineWidth = 5; g.stroke();
    g.save(); rr(g, -288, -572, 576, 1144, 40); g.clip(); g.translate(0, 60); g.scale(1.72, 1.72); g.translate(-46, 90); spar(g, .95 + ((t - 5.5) % .74) * 1.35, { noTag: 1 }); g.restore();
    g.fillStyle = 'rgba(0,0,0,.6)'; rr(g, -262, -540, 524, 104, 24); g.fill(); g.fillStyle = '#fff'; g.font = '800 62px BC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.round(lerp(312, 41208, ease((t - 5.6) / 1.6))).toLocaleString('en-US') + ' views', 0, -486);
    [['lol', 6.05, -262], ['GLASS JAW', 6.45, -190], ['who even is he', 6.85, -262]].forEach(([m, a, x], i) => { if (t < a) return; const q = ease((t - a) / .15); g.globalAlpha = q; g.font = '800 46px BC'; g.textAlign = 'left'; const w = g.measureText(m).width + 48, y = 262 + i * 86 + 20 * (1 - q); g.fillStyle = 'rgba(8,10,20,.86)'; rr(g, x, y, w, 70, 35); g.fill(); g.fillStyle = '#fff'; g.fillText(m, x + 24, y + 37); g.globalAlpha = 1; });
    g.restore();
  } else if (t < 9.3) {
    const z = 1 + .06 * (t - 7.7); g.fillStyle = lin(g, 0, 0, 0, 1920, [[0, '#c1614a'], [1, '#7a3a30']]); g.fillRect(0, 0, 1080, 1920); g.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 4; k++) rr(g, 270, 60 + k * 46, 540, 20, 8), g.fill(); g.fillRect(24, 0, 10, 1920); g.fillRect(1046, 0, 10, 1920); g.fillStyle = 'rgba(0,0,0,.35)'; g.save(); g.translate(556, 986); g.rotate(-.05); g.fillRect(-372 * z, -276 * z, 744 * z, 552 * z); g.restore();
    photo(g, 540, 960, 5.9 * z, -.05); g.fillStyle = 'rgba(235,232,215,.8)'; g.save(); g.translate(540, 960 - 270 * z); g.rotate(.04); g.fillRect(-80, -28, 160, 56); g.restore();
    pop(g, 'HE WAS YOUR', t, 7.95, 9.25, { y: 400, s: 112 }); pop(g, 'BEST FRIEND.', t, 8.35, 9.25, { y: 530, s: 134, col: '#ffd24a' }); fade(g, clamp(1 - (t - 7.7) / .14) * .8, '255,255,255');
  } else if (t < 12.1) {
    const E = { x: [[9.3, 52], [11.1, 52], [12.1, 128]], acts: [[0, 'look2', { dir: -1 }], [10.3, 'rip', { dir: -1, blend: .06 }], [11.1, 'walk', { dir: 1, blend: .12 }]] }, D = { x: [[9.3, -70]], acts: [[0, 'idle'], [11.2, 'look2', { blend: .3 }]] };
    view(g, { x: -4, y: -150, z: 2.36 + .12 * ease((t - 9.3) / 2.8), sh: t > 10.3 ? 6 * Math.exp(-(t - 10.3) * 7) : 0 }, t, () => {
      lockers(g, t); const d = person(g, D, t, { tag: 'DISCIPLINE' }), f = person(g, E, t, { tag: 'EGO' }), a = pt(f, f.arms[0][2]), b = pt(f, f.arms[1][2]);
      if (t < 10.3) photo(g, (a[0] + b[0]) / 2 - 8, (a[1] + b[1]) / 2 - 8, .5, .03 * Math.sin(t * 9)); else { const q = t - 10.3; if (t < 11.2) photo(g, a[0] + 6, a[1] - 6, .5, .3, 'l'); const y = Math.min(-6, b[1] + 62 * q); photo(g, b[0] - 14 + (y < -6 ? 13 * Math.sin(q * 5) : 13 * Math.sin((-6 - b[1]) / 62 * 5)), y, .5, y < -6 ? .5 * Math.sin(q * 4) : .1, 'r'); }
      speak(g, f, "You're f#k%in done.", t, 9.5, 11, { s: 27 });
    }, 540, 1010); fade(g, clamp(1 - (t - 9.3) / .12) * .6);
  } else if (t < 14.1) {
    const on = t > 13, off = (t > 12.25) + (t > 12.55), D = { x: [[12.1, -66]], acts: [[0, 'wrap']] };
    view(g, { x: -6, y: -205, z: 2.1 + .1 * ease((t - 12.1) / 2) }, t, () => { bagroom(g, t, { lamp: on ? 1 : 0, dark: on ? 0 : [.15, .5, .82][off] }); if (on) gloves(g, person(g, D, t, { tag: 'DISCIPLINE' }), '#f6f3ea'); else person(g, D, t, { col: ['#a9a8b0', '#5a5c6c', '#2c2e40'][off], dark: ['#85848e', '#434555', '#222434'][off] }); }, 540, 1040);
    fade(g, on ? .6 * Math.exp(-(t - 13) * 6) : 0, '255,220,150'); pop(g, 'SO YOU STAYED.', t, 13.1, 14.05, { y: 330, s: 118 });
  } else if (t < 16.2) {
    const c = { x: [[14.1, -66], [15.1, -66], [15.4, -98]], acts: [[0, 'guard'], ...combo([[N1[0], 'jab'], [N1[1], 'cross']]).slice(0, 3), [15.12, 'hit', { blend: .04 }], [15.22, 'prop', { blend: .3 }]] };
    const a = t < 15.04 ? swing(t, [[14.64, .12]]) : keys([[15.04, .06], [15.12, -.17], [15.5, .13], [15.9, -.08], [16.3, .03]], t, ease);
    view(g, { x: -36, y: -205, z: 2.12, sh: t > 15.12 ? 13 * Math.exp(-(t - 15.12) * 6) : 0 }, t, () => { bagroom(g, t, { marks: 1, a }); const f = boxer(g, c, t, 'DISCIPLINE'); burst(g, 28, -158, (t - 14.64) / .2); burst(g, -38, -165, (t - 15.12) / .25, '#ffd24a'); speak(g, f, 'Ow. Sh!t.', t, 15.35, 16.1, { s: 30 }); }, 540, 1040);
    pop(g, 'NIGHT 1', t, 14.14, 16.1, { y: 318, s: 140 }); fade(g, clamp(1 - (t - 14.1) / .14) * .9);
  } else if (t < 17.8) night(g, t, 16.2, 17.8, 12, N12, { amp: .13, marks: 12, tape: 0, z: 2.12 });
  else if (t < 19.4) {
    const E = { x: [[17.8, -20]], acts: [[0, 'sofa']] }, fl = t > 18.5 ? Math.exp(-(t - 18.5) * 6) : 0;
    view(g, { x: 0, y: -170, z: 2.3 + .12 * (t - 17.8) }, t, () => { party(g, t); const f = person(g, E, t, { tag: 'EGO', noShadow: 1 }); heldPhone(g, f, t, fl); speak(g, f, 'Too easy.', t, 18.1, 19.3, { s: 30 }); }, 540, 1010);
    pop(g, 'NIGHT 40', t, 17.84, 19.34, { y: 318, s: 140, col: '#ff7ab8' }); fade(g, .3 * fl, '255,255,255');
  } else if (t < 20.9) night(g, t, 19.4, 20.9, 40, N40, { amp: .15, marks: 40, tape: 2, z: 2.2 });
  else if (t < 22.5) night(g, t, 20.9, 22.5, 88, N88, { amp: .19, marks: 88, tape: 4, z: 2.28, leakAt: 21.99 });
  else if (t < 30.7) {
    const s = t < 28 ? t : t < 28.3 ? 28 + (t - 28) * .15 : t - .255;
    const D = { x: [[22.5, -84], [24.9, -78], [25.2, -70], [27.35, -70], [27.85, -68], [28, -38], [30, -38]], acts: [[0, 'idle'], [24.75, 'guard', { blend: .2 }], [25.18, 'slip', { blend: .08 }], [25.45, 'guard', { blend: .1 }], [25.63, 'duck', { blend: .09 }], [25.92, 'guard', { blend: .08 }], [26, 'jab', { blend: .03 }], [26.34, 'guard', { blend: .05 }], [27.12, 'duck', { blend: .3 }], [27.91, 'big', { blend: .09 }]] };
    const E = { x: [[22.5, 76], [24.9, 70], [25.2, 60], [26.09, 60], [26.3, 84], [27.2, 80], [27.9, 80], [28, 82], [28.2, 84], [28.75, 90]], acts: [[0, 'crossed', { dir: -1 }], [24.75, 'guard', { dir: -1, blend: .2 }], [25.15, 'jab', { dir: -1, blend: .03 }], [25.49, 'guard', { dir: -1 }], [25.6, 'cross', { dir: -1, blend: .03 }], [25.94, 'guard', { dir: -1 }], [26.09, 'gut', { dir: -1, blend: .05 }], [26.55, 'slow', { dir: -1, blend: .12 }], [28, 'hit', { dir: -1, blend: .03 }], [28.15, 'down', { dir: -1, blend: .55 }]] };
    const h = t > 28 ? Math.exp(-(t - 28) * 3) : t > 26.09 ? .4 * Math.exp(-(t - 26.09) * 8) : 0, slow = t > 26.6 && t < 28;
    view(g, { x: keys([[22.5, 0], [28, 6], [28.4, 14], [29.1, 46]], t, ease), y: -130, z: keys([[22.5, 2.15], [24.7, 2.3], [26.5, 2.3], [27.6, 2.75], [28, 2.85], [28.3, 2.85], [29, 2.25], [30.7, 2.35]], t, ease), sh: 20 * h + (slow ? 2 : 0) }, t, () => {
      ring(g, t, { final: 1, hype: t > 28 || t < 23.4, phones: 1 }); const e = boxer(g, E, s, 'EGO', { sweat: t > 25.6 ? 1 : 0 }), d = boxer(g, D, s, t > 27.2 && t < 28 ? null : 'DISCIPLINE', { glow: t > 26.5 ? .8 : .3 });
      burst(g, 22, -160, (t - 26.09) / .2); burst(g, 40, -172, (t - 28) / .5, '#ffd24a'); if (t > 29) stars(g, e, t);
      speak(g, e, 'You again, dumba$$?', t, 22.9, 24.1, { s: 28 }); speak(g, d, 'Hit me.', t, 24.15, 25, { s: 32 });
    }, 540, 1050);
    if (slow) { const v = g.createRadialGradient(540, 860, 260, 540, 860, 1050); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); g.globalAlpha = ease((t - 26.6) / .4); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1; }
    if (t >= 28 && t < 28.07) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = 'source-over'; } else fade(g, t > 28 ? .75 * Math.exp(-(t - 28.07) * 7) : 0, '255,240,210');
    pop(g, 'NIGHT 100', t, 22.54, 24.9, { y: 318, s: 150, col: '#ff9d3c' }); pop(g, 'SAME PUNCH.', t, 26.75, 27.95, { y: 330, s: 130 }); pop(g, 'NOT THE SAME YOU.', t, 28.95, 30.6, { y: 340, s: 140, col: '#ffd24a' }); fade(g, clamp(1 - (t - 22.5) / .16));
  } else if (t < 34.4) {
    const D = { x: [[30.7, -104], [31.1, -88], [32.4, -88], [32.7, -72]], acts: [[0, 'walk'], [31.1, 'look2', { blend: .15 }], [32.5, 'reach', { blend: .25 }]] }, E = { x: [[30.7, 74]], acts: [[0, 'prop', { dir: -1 }], [33.4, 'give', { dir: -1, blend: .3 }]] };
    view(g, { x: 2, y: -120, z: 2.4 + .14 * ease((t - 30.7) / 3.7) }, t, () => { ring(g, t, { final: 1, phones: 1 }); const e = boxer(g, E, t, 'EGO', { sweat: 1 }), d = person(g, D, t, { tag: 'DISCIPLINE', glow: .3 }); gloves(g, d, '#f6f3ea'); if (t < 32.5) { const p = pt(d, d.arms[0][2]); photo(g, p[0] + 16, p[1] + 12, .56, .05, 'r'); } speak(g, e, '...you kept that sh!t?', t, 31.1, 32.4, { s: 24 }); speak(g, d, 'Get up. 6 AM.', t, 32.7, 34.3, { s: 33 }); }, 540, 1050);
    fade(g, clamp(1 - (t - 30.7) / .14) * .6);
  } else if (t < 36.2) {                                                    // his half was in his glove the whole time
    g.fillStyle = rad(g, 540, 960, 1150, [[0, '#6a4a86'], [1, '#160d24']]); g.fillRect(0, 0, 1080, 1920); const k = ease((t - 34.45) / .62), dn = t > 35.1; g.save(); g.translate(540, 980); if (dn) { g.fillStyle = rad(g, 0, 0, 620, [[0, `rgba(255,210,120,${.7 * Math.exp(-(t - 35.1) * 1.4)})`], [1, 'rgba(255,200,110,0)']]); g.fillRect(-620, -620, 1240, 1240); }
    photo(g, lerp(110, 5, k), lerp(-70, 0, k), 5.9, lerp(.14, 0, k), 'r'); photo(g, lerp(-110, -5, k), lerp(90, 0, k), 5.9, lerp(-.2, 0, k), 'l');
    g.strokeStyle = 'rgba(80,50,20,.35)'; g.lineWidth = 4; for (const [a, b, c, d] of [[-300, -180, -170, 120], [-120, -210, -200, 40], [-250, 90, -90, 180]]) { g.globalAlpha = k; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.globalAlpha = 1; g.restore(); pop(g, 'HE KEPT HIS TOO.', t, 35.15, 36.15, { y: 440, s: 118 });
  } else {
    const h = [36.5, 37.4, 38.3, 39.2, 40.1, 41], a = swing(t, h.map((x) => [x + .09, .1]));
    view(g, { x: 10, y: -205, z: 2 }, t, () => { bagroom(g, t, { marks: 100, a, tape: 4 }); boxer(g, { x: [[0, -66]], acts: [[0, 'guard'], ...combo(h.map((x, i) => [x, i % 2 ? 'cross' : 'jab']))] }, t, null, { extra: true }); }, 540, 1040); fade(g, .72);
    endcard(g, t, [['EGO', 520, 200, '#b58cff', 36.3], ['FILMED ONE PUNCH.', 700, 112, '#f6f3ea', 36.7], ['YOU', 950, 200, '#ffffff', 37.7], ['THREW 10,000.', 1130, 124, '#ff9d3c', 38.1]], ['Who counted you out?', 38.9], DUR);
  }
  vignette(g, .4);
}
