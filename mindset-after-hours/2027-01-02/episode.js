// DISCIPLINE vs TALENT vs EGO, cricket. The gifted bowler is made to carry the water; he bowls at the bottles for 88 nights and gets the last ball of the match.
import { keys, clamp, lerp, ease, hash } from '../src/rig.js';
import { ACT, P, osc } from '../src/moves.js';
import { bodyAt } from '../src/body.js';
import { T, add, rbox, tex, speckle, rod, key, beam, dust, mat, v3, shoot, say, big, small_, impact, closing } from '../src/stage.js';
export const FORMAT = 'film', FPS = 60, DUR = 39.6, SONG = { file: 'funk', drop: 28.3, songDrop: 40.75 };
await document.fonts.load('92px Anton', 'ABC');
const PUR = '#7a4be0', AMB = '#ffb45c', V = (a) => new T.Vector3(...a), mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), sm = (ks, t) => keys(ks, t, ease);

// ---- poses ----
Object.assign(ACT, {
  slump: (tl, d, t) => P(9 + osc(t, .3, .8), [5, -5], [4, 4], [6, 0], [10, 12], { nod: 32 + osc(t, .3, 2), hz: 1 }),
  batst: (tl, d, t) => P(24 + osc(t, .8, 1.2), [24, -16], [34, 28], [40, 40], [30, 30], { nod: -14 + osc(t, .5, 1.5) }),
  batlook: (tl, d, t) => P(3 + osc(t, .4, 1), [10, -10], [5, 5], [40, 30], [20, 20], { nod: 2 + osc(t, .5, 2) }),
  batlaugh: (tl, d, t) => P(-5 + osc(t, 2.4, 2.5), [10, -10], [6, 6], [40, 30], [20, 20], { nod: -16 + osc(t, 2.4, 5) }),
  stunned: (tl, d, t) => P(6 + osc(t, .3, 1), [13, -11], [10, 8], [30, 20], [20, 16], { nod: 26 + osc(t, .4, 2) }),
  tosser: (tl, d, t) => P(-2, [10, -8], [4, 4], [30, -6], [70, 14], { nod: 2 + osc(t, .5, 2) }),
  hurt: (tl, d, t) => P(26 + osc(t, .9, 2), [92, -6], [92, 82], [18, 40], [30, 90], { nod: -8 + osc(t, .6, 2) }),
  pant2: (tl, d, t) => { const b = osc(t, 1.2, 3); return P(50 + b, [26, 4], [34, 26], [2 - b, -4 - b], [12, 10], { nod: 6 - b }); },
  lookup: (tl, d, t) => P(-6, [9, -9], [5, 5], [10, -4], [14, 14], { nod: -26 + osc(t, .4, 2) }),
  run: (tl, d, t) => CH[Math.round(d)](t),
});

// ---- bowling: a run-up and delivery with every footfall fixed on the ground. Clock u: 0 = the ball leaves the hand ----
const VX = [[-9, 400], [-.62, 400], [-.35, 330], [0, 270], [.25, 200], [.7, 90], [1.15, 0]], XS = (() => { const o = [], h = .005; let x = 0; for (let u = -4; u <= 3; u += h) { o.push(x); x += keys(VX, u + h / 2) * h; } const z = o[Math.round(4 / h)]; return (u) => { const k = clamp((u + 4) / h, 0, o.length - 1.01), i = Math.floor(k); return lerp(o[i], o[i + 1], k - i) - z; }; })();
// contacts [foot, lands, leaves, how far ahead of the hips it lands on average]
const STEPS = (() => { const s = []; for (let k = 11; k >= 0; k--) { const a = -.64 - k * .3; s.push([k % 2 ? 0 : 1, a, a + .17, 3]); } s.push([0, -.25, -.03, -14], [1, -.1, .24, 6], [0, .27, .5, 8], [1, .53, .86, 8], [0, .86, 99, 0], [1, 1.12, 99, 0]); return s.map(([f, a, b, o]) => [f, a, b, b > 9 ? XS(3) + (f ? -13 : 11) : XS((a + b) / 2) + o]); })();
const LEG = [0, 1].map((f) => STEPS.filter((s) => s[0] === f));
const foot = (f, u) => { const L = LEG[f]; let i = 0; while (i + 1 < L.length && u >= L[i + 1][1]) i++; const s = L[i], n = L[i + 1]; if (u <= s[2] || !n) return [s[3], 4]; const k = clamp((u - s[2]) / (n[1] - s[2])), e = k * k * (3 - 2 * k), run = u < -.3 ? 40 : 17; return [lerp(s[3], n[3], e), 4 + run * Math.sin(Math.PI * k ** .8)]; };
const HIP = (u) => { const r = u < -.64 ? 86 + 5 * Math.cos((u + .64 - .235) / .3 * Math.PI * 2) : 0; return u < -.64 ? r : sm([[-.64, 82.5], [-.37, 100], [-.17, 82], [0, 81], [.2, 77], [.5, 80], [1.2, 92]], u); };
const cyc = (u) => Math.sin((u + .64 + .02) / .6 * Math.PI * 2);
function delivery(u) {
  const hip = HIP(u), x = XS(u), th = [], kn = []; let lo = 99;
  for (const f of [0, 1]) { const [fx, fy] = foot(f, u), dx = fx - x, dy = hip - fy, D = clamp(Math.hypot(dx, dy), 12, 93.4), a = Math.atan2(dx, dy), b = Math.acos(D / 94); th.push((a + b) * 57.2958); kn.push(2 * b * 57.2958); lo = Math.min(lo, hip - Math.cos(a) * D); }
  const k = ease((u + .72) / .2), c = cyc(u);
  const A0 = sm([[-.72, 30], [-.45, 58], [-.27, 40], [-.17, -50], [-.08, -122], [0, -192], [.09, -290], [.2, -352], [.4, -392], [1.2, -354]], u), E0 = sm([[-.72, 80], [-.45, 116], [-.27, 30], [-.18, 2], [.25, 4], [.6, 24], [1.2, 14]], u);
  const A1 = sm([[-.72, 30], [-.45, 80], [-.25, 158], [-.1, 140], [.03, 30], [.16, -48], [.6, 26], [1.2, 0]], u), E1 = sm([[-.72, 80], [-.4, 60], [-.22, 8], [0, 40], [.2, 40], [1.2, 14]], u);
  const lean = sm([[-.72, 13], [-.4, 0], [-.22, -13], [-.05, 6], [.06, 26], [.2, 47], [.5, 34], [1.2, 6]], u);
  return P(lean, th, kn, [lerp(-6 + 44 * c, A0, k), lerp(-6 - 44 * c, A1, k)], [lerp(82, E0, k), lerp(82, E1, k)], { nod: -lean * .55, tw: lerp(-8 * c, sm([[-.7, 0], [-.25, -30], [.05, 34], [1.2, 0]], u), k), hz: .8, lift: hip - Math.max(...th.map((a, i) => 47 * Math.cos(a / 57.2958) + 47 * Math.cos((a - kn[i]) / 57.2958))) - 4 });
}
const CH = [];
// a bowler whose ball leaves the hand at time r, standing at x = X then. warp(t) turns film time into bowling time (for slow motion)
function bowler(a, z, r, X, warp = (t) => t - r) { const id = CH.push((t) => delivery(warp(t))) - 1, x = []; for (let t = a - .3; t < z + .3; t += 1 / 60) x.push([t, X + XS(warp(t))]); return { x, d: [[0, id]], acts: [[a - .3, 'run', { s: .012 }]], r }; }

// ---- 3D arms ----
function reach(b, i, target, hint, k = 1) {
  if (k <= 0) return b; const S = V(b.arms[i][0]), H = V(b.arms[i][2]).lerp(V(target), k), d = H.clone().sub(S), D = clamp(d.length(), 6, 62.5); d.normalize(); H.copy(S).addScaledVector(d, D);
  const h = V(hint).addScaledVector(d, -V(hint).dot(d)).normalize(), m = (32 * 32 - 31 * 31 + D * D) / (2 * D), q = Math.sqrt(Math.max(0, 32 * 32 - m * m)), e = S.clone().addScaledVector(d, m).addScaledVector(h, q); e.lerp(V(b.arms[i][1]), 1 - k);
  b.arms[i] = [b.arms[i][0], e.toArray(), H.toArray()]; return b;
}
const fwd = (b) => [Math.cos(b.face / 57.2958), 0, -Math.sin(b.face / 57.2958)];
const off = (b, f, u, s = 0) => { const F = fwd(b); return [b.neck[0] + F[0] * f - F[2] * s, b.neck[1] + u, b.neck[2] + F[2] * f + F[0] * s]; };
// both hands on the bat: h = [forward, up] of the hands from the neck, a = bat angle (0 hangs down, + points forward, - is lifted behind)
function bat(b, h, a, two = 1) { const F = fwd(b), H = off(b, h[0], h[1]), s = Math.sin(a / 57.2958), c = Math.cos(a / 57.2958), d = [F[0] * s, -c, F[2] * s], hint = [-F[0], -.6, -F[2]]; reach(b, 0, H, hint); if (two) reach(b, 1, H.map((v, i) => v + d[i] * 10), hint, two); return { p: b.arms[0][2], d }; }
const hug = (b, k = 1) => { const c = off(b, 32, -50); for (const i of [0, 1]) reach(b, i, off(b, 28, -60, i ? -24 : 24), [0, -1, 0], k); return c; };

// ---- things ----
const plastic = (c, o) => mat(c, { roughness: .5, ...o }), WAT = plastic('#7fc4dc', { emissive: new T.Color('#3f96b4'), emissiveIntensity: .2 }), CAP = plastic('#e0a020'), PALE = plastic('#f2efe4');
function bottle(par) { const g = new T.Group(); par.add(g); add(g, new T.CylinderGeometry(7.4, 7.4, 25, 20), WAT, [0, 12.5, 0]); add(g, new T.CylinderGeometry(3.2, 7.4, 6, 20), WAT, [0, 28, 0]); add(g, new T.CylinderGeometry(7.7, 7.7, 9, 20), PALE, [0, 14, 0]); add(g, new T.CylinderGeometry(3.6, 3.6, 5, 14), CAP, [0, 33, 0]); return g; }
function crate(S) {
  const g = new T.Group(); S.add(g); const m = plastic('#8e3a2a', { roughness: .6 }), w = 62, d = 40, h = 30;
  add(g, rbox(w, 3, d, 1), m, [0, 1.5, 0]); for (const z of [-1, 1]) for (const y of [7, 26]) add(g, rbox(w, y < 9 ? 11 : 8, 3, 1), m, [0, y, z * d / 2]); for (const x of [-1, 1]) for (const y of [7, 26]) add(g, rbox(3, y < 9 ? 11 : 8, d, 1), m, [x * w / 2, y, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, rbox(5, h, 5, 1), m, [x * w / 2, h / 2, z * d / 2]);
  const lab = tex(512, 160, (q) => { q.fillStyle = '#efe6cf'; q.fillRect(0, 0, 512, 160); speckle(q, 512, 160, 60, .12); q.fillStyle = '#1b1712'; q.font = '128px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('WATER BOY', 256, 88); });
  add(g, new T.PlaneGeometry(56, 17.5), mat('#ffffff', { map: lab, roughness: .9 }), [0, 16, d / 2 + 2.4], [0, 0, -.03], { cast: false });
  const bs = Array.from({ length: 6 }, (_, i) => { const b = bottle(g); b.position.set(-19 + (i % 3) * 19, 3, i < 3 ? -9 : 9); return b; });
  return { g, set(p, r = [0, 0, 0], n = 6, j = 0) { g.visible = !!p; if (!p) return; g.position.set(...p); g.rotation.set(...r); bs.forEach((b, i) => { b.visible = i < n; b.position.y = 3 + j * 9 * hash(i); b.rotation.z = j * .3 * (hash(i + 3) - .5); }); } };
}
const wood = mat('#e2bd82', { roughness: .55, emissive: new T.Color('#e2bd82'), emissiveIntensity: .12 });
function stumps(S, X, dir) {                                            // dir = the way the ball is going when it hits
  const st = [-9.5, 0, 9.5].map((z) => { const g = new T.Group(); S.add(g); add(g, new T.CylinderGeometry(2.3, 2.3, 76, 14), wood, [0, 38, 0]); add(g, new T.ConeGeometry(2.3, 9, 14), wood, [0, -4, 0], [Math.PI, 0, 0]); add(g, new T.CylinderGeometry(2.45, 2.45, 5, 14), CAP, [0, 66, 0], [0, 0, 0], { cast: false }); return { g, z }; }), bl = [-4.8, 4.8].map((z) => ({ m: add(S, new T.CylinderGeometry(1.5, 1.5, 9, 10), wood, [X, 77.5, z], [Math.PI / 2, 0, 0]), z }));
  return (u) => { st.forEach(({ g, z }, i) => { g.position.set(X, 0, z); g.rotation.set(0, 0, 0); if (u > 0) { if (i === 1) { const y = 6 + 330 * u - 400 * u * u, T0 = .84, w = Math.min(u, T0), k = clamp((u - T0) / .25); g.position.set(X + dir * (96 * w + 26 * k), Math.max(3, y), z + 62 * w); g.rotation.set(0, .5 * Math.min(1, w * 2), -dir * (u < T0 ? 12.6 * w * .97 : lerp(12.6 * T0 * .97, 3.5 * Math.PI, ease(k)))); } else { const a = .34 * (1 - Math.exp(-u * 9) * Math.cos(u * 20)); g.rotation.set((i - 1) * a * .6, 0, -dir * a); } } });
    bl.forEach(({ m, z }, i) => { if (u <= 0) { m.position.set(X, 77.5, z); m.rotation.set(Math.PI / 2, 0, 0); return; } const y = 77 + (260 + 60 * i) * u - 420 * u * u; m.position.set(X + dir * 120 * Math.min(u, .9), Math.max(1.6, y), z + (i ? 150 : -110) * Math.min(u, .9)); m.rotation.set(Math.PI / 2 + (y > 2 ? u * 15 : 0), y > 2 ? u * 9 : .7, 0); }); };
}
function kit(S, n = 90) {                                               // ball, bat, loose bottle, water spray
  const ball = add(S, new T.SphereGeometry(6, 22, 16), plastic('#c22a20', { roughness: .4, emissive: new T.Color('#c22a20'), emissiveIntensity: .35 }), [0, -90, 0]), seam = add(ball, new T.TorusGeometry(6, .7, 6, 26), PALE, [0, 0, 0], [0, 0, 0], { cast: false });
  const trail = Array.from({ length: 9 }, (_, i) => add(S, new T.SphereGeometry(5.4 - i * .45, 12, 8), new T.MeshBasicMaterial({ color: '#ff9a5c', transparent: true, opacity: .3 - i * .03, depthWrite: false }), [0, -90, 0], [0, 0, 0], { cast: false, recv: false }));
  const bt = new T.Group(); S.add(bt); add(bt, new T.CylinderGeometry(2.1, 2.4, 32, 14), plastic(PUR), [0, -10, 0]); add(bt, rbox(5.5, 58, 13, 2), mat('#e6c48c', { roughness: .6, emissive: new T.Color('#e6c48c'), emissiveIntensity: .12 }), [0, -54, 0]); add(bt, rbox(6, 12, 13.4, 1), plastic(PUR), [0, -40, 0], [0, 0, 0], { cast: false });
  const loose = bottle(S), drops = Array.from({ length: n }, (_, i) => { const m = add(S, new T.SphereGeometry(1.1 + 1.9 * hash(i) ** 2, 8, 6), new T.MeshStandardMaterial({ color: '#d8f2fb', emissive: '#8fd0e6', emissiveIntensity: .6, roughness: .2 }), [0, -90, 0], [0, 0, 0], { cast: false }); const a = hash(i + 7) * 6.28, s = 40 + 190 * hash(i + 9); return { m, v: [Math.cos(a) * s * .8 + 60, 130 + 330 * hash(i + 11), Math.sin(a) * s] }; });
  return ({ ballAt = null, trailOf = null, t = 0, batOf = null, looseAt = null, looseR = [0, 0, 0], spray = null, sprayU = -1 }) => {
    ball.visible = !!ballAt; if (ballAt) { ball.position.set(...ballAt); ball.rotation.set(0, 0, -t * 14); } trail.forEach((q, i) => { const p = trailOf && trailOf(t - (i + 1) * .012); q.visible = !!p; if (p) q.position.set(...p); });
    bt.visible = !!batOf; if (batOf) { bt.position.set(...batOf.p); bt.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), V(batOf.d).normalize()); }
    loose.visible = !!looseAt; if (looseAt) { loose.position.set(...looseAt); loose.rotation.set(...looseR); }
    drops.forEach(({ m, v }) => { m.visible = !!spray && sprayU > 0; if (m.visible) { const y = spray[1] + v[1] * sprayU - 460 * sprayU * sprayU; m.visible = y > .5; m.position.set(spray[0] + v[0] * sprayU, y, spray[2] + v[2] * sprayU); m.scale.setScalar(Math.max(.1, 1 - sprayU * .7)); } });
  };
}
const pitchTex = (wx) => tex(2048, 256, (g, w, h) => { g.fillStyle = '#b99a6b'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1500, .1); speckle(g, w, h, 900, .08, 0); g.strokeStyle = 'rgba(70,48,26,.4)'; g.lineWidth = 2; for (let i = 0; i < 46; i++) { let x = hash(i) * w, y = hash(i + 5) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (hash(i * 7 + k) - .5) * 70; y += (hash(i * 11 + k) - .5) * 50; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(84,56,30,.35)'; for (const x of [.13, .87]) for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(w * (x + .05 * (hash(i) - .5)), h * (.3 + .4 * hash(i + 3)), 34, 13, hash(i), 0, 7); g.fill(); } g.fillStyle = '#f4f0e4'; const px = (x) => (x / wx + .5) * w; return px; });
const lines = (S, xs) => { const m = mat('#f4f0e4', { roughness: .9 }); xs.forEach(([x, z0, z1]) => add(S, new T.PlaneGeometry(5, z1 - z0), m, [x, 1.2, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], { cast: false })); };
const grass = (a, b, rep) => tex(1024, 1024, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 128, 0, 128, 1024); } speckle(g, 1024, 1024, 3000, .14); speckle(g, 1024, 1024, 1600, .06, 0); }, { rep });
const skyTex = (stops, fn) => tex(4096, 2048, (g) => { g.scale(4, 4); const q = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, 1024, 512); fn?.(g); });
const stars = (g) => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,250,235,${.2 + .6 * hash(i)})`; g.beginPath(); g.arc(hash(i + 1) * 1024, hash(i + 2) * 215, .35 + .55 * hash(i + 3), 0, 7); g.fill(); } };

// ---- set 1: a small-town ground. Empty at sunset for the trial, full and floodlit for the final ----
const BX = 520, M = (() => {
  const S = new T.Scene(), fog = S.fog = new T.Fog('#0b1c20', 1500, 3300); S.background = new T.Color('#0b1c20');
  const dusk = skyTex([[0, '#273457'], [.3, '#7a4a60'], [.44, '#e08a4c'], [.5, '#ffc070'], [.52, '#5a3a30'], [1, '#2a2020']], (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(255,190,130,${.08 + .12 * hash(i)})`; g.beginPath(); g.ellipse(hash(i + 3) * 1024, 130 + 90 * hash(i + 8), 60 + 90 * hash(i), 3 + 6 * hash(i + 1), 0, 0, 7); g.fill(); } }), night = skyTex([[0, '#050b1a'], [.4, '#0d2434'], [.5, '#1d4246'], [.52, '#0b1c20'], [1, '#0b1c20']], stars);
  const sky = add(S, new T.SphereGeometry(3000, 40, 24), new T.MeshBasicMaterial({ map: night, side: T.BackSide, fog: false }), [0, 0, 0], [0, 0, 0], { cast: false, recv: false });
  add(S, new T.CircleGeometry(2600, 60), mat('#ffffff', { map: grass('#3e6b34', '#345c2d', [7, 7]), roughness: .95 }), [0, 0, 0], [-Math.PI / 2, 0, 0], { cast: false }); add(S, new T.PlaneGeometry(1330, 150), mat('#ffffff', { map: pitchTex(1330), roughness: .9 }), [0, .6, 0], [-Math.PI / 2, 0, 0], { cast: false }); lines(S, [[BX, -62, 62], [-BX, -62, 62], [BX - 72, -72, 72], [-BX + 72, -72, 72]]);
  const s1 = stumps(S, BX, 1), s0 = stumps(S, -BX, -1), use = kit(S, 1), box = crate(S);
  const rope = new T.TorusGeometry(1010, 6, 8, 120); add(S, rope, PALE, [0, 6, 0], [Math.PI / 2, 0, 0], { cast: false });
  const boards = tex(2048, 64, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? '#16343a' : '#2a4a4a'; g.fillRect(i * 128, 0, 126, 64); g.fillStyle = 'rgba(255,180,92,.55)'; g.fillRect(i * 128 + 18, 28, 40 + 40 * hash(i), 8); } }, { rep: [2, 1] }); add(S, new T.CylinderGeometry(1080, 1080, 62, 90, 1, true), mat('#ffffff', { map: boards, side: T.DoubleSide, roughness: .7 }), [0, 31, 0], [0, 0, 0], { cast: false }); add(S, new T.CylinderGeometry(1560, 1090, 300, 90, 1, true), mat('#1a2c33', { side: T.DoubleSide, roughness: .95 }), [0, 190, 0], [0, 0, 0], { cast: false });
  // people in the stands
  const N = 620, body = new T.InstancedMesh(new T.CapsuleGeometry(17, 40, 3, 8), mat('#ffffff', { roughness: .85 }), N), head = new T.InstancedMesh(new T.SphereGeometry(13, 10, 8), mat('#ffffff', { roughness: .85 }), N), ph = new T.InstancedMesh(new T.PlaneGeometry(11, 18), new T.MeshBasicMaterial({ color: '#dff0ff', toneMapped: false, fog: false }), N), m4 = new T.Matrix4(), cl = new T.Color(); [body, head, ph].forEach((q) => { q.frustumCulled = false; S.add(q); });
  const CC = ['#3f6a70', '#4b5a78', '#5c6a6a', '#7a5a3c', '#39585e', '#5a4c70'], seat = Array.from({ length: N }, (_, i) => { const r = i % 5, k = ((i / 5) | 0) / (N / 5), a = k * Math.PI * 2 + (r % 2) * .025, d = 1130 + r * 84; body.setColorAt(i, cl.set(CC[(hash(i) * 6) | 0])); head.setColorAt(i, cl.set(CC[(hash(i) * 6) | 0]).multiplyScalar(1.35)); return [Math.sin(a) * d, 62 + r * 54, Math.cos(a) * d, r]; });
  // floodlight towers
  const iron = mat('#26343a', { roughness: .5, metalness: .4 }), lampM = new T.MeshBasicMaterial({ color: '#fff6dc', fog: false }), tw = [], towers = []; for (const a of [.62, 2.32, 3.95, 5.65]) { const x = Math.sin(a) * 1700, z = Math.cos(a) * 1700; rod(S, [x, 0, z], [x, 820, z], 13, iron); const p = new T.Group(); towers.push(p); p.position.set(x, 860, z); p.lookAt(0, 300, 0); S.add(p); add(p, rbox(250, 150, 16, 4), iron, [0, 0, -12]); for (let i = 0; i < 15; i++) tw.push(add(p, new T.CircleGeometry(19, 18), lampM, [-98 + (i % 5) * 49, -46 + ((i / 5) | 0) * 46, 4], [0, 0, 0], { cast: false, recv: false })); }
  // scoreboard
  const sc = tex(768, 400, (g) => { g.fillStyle = '#0c1012'; g.fillRect(0, 0, 768, 400); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffb45c'; g.font = '150px Anton'; g.fillText('1 BALL', 384, 112); g.fillText('2 TO WIN', 384, 292); }), sb = new T.Group(); sb.position.set(-380, 474, -1180); S.add(sb); add(sb, rbox(430, 236, 26, 5), iron, [0, 0, -16]); add(sb, new T.PlaneGeometry(400, 208), new T.MeshBasicMaterial({ map: sc, fog: false }), [0, 0, 2], [0, 0, 0], { cast: false }); for (const x of [-150, 150]) rod(sb, [x, -474, -20], [x, -100, -20], 12, iron);
  const hemi = new T.HemisphereLight('#ffffff', '#203018', 1); S.add(hemi); const k1 = key(S, { pos: [BX - 260, 760, 480], at: [BX - 60, 40, 0], power: 40, angle: .55, soft: .8, size: 1536 }), k0 = key(S, { pos: [-BX - 220, 760, 480], at: [-BX + 90, 40, 0], power: 40, angle: .6, soft: .8, size: 1536 }), fill = new T.DirectionalLight('#8fc4d8', .6); fill.position.set(200, 200, 900); S.add(fill); const rim = new T.DirectionalLight('#9ad8ff', 1.5); S.add(rim);
  const motes = dust(S, [-700, 20, -200, 700, 420, 260], 150, '#ffe9c8', 2.4);
  return { scene: S, exposure: 1, update(t, st) {
    const { day = 0, hype = 0, brk = -1, box: bx = null, boxR, boxJ = 0 } = st; sky.material.map = day ? dusk : night; fog.color.set(day ? '#7a5244' : '#0b1c20'); hemi.color.set(day ? '#c8907a' : '#7fb6c4'); hemi.groundColor.set(day ? '#4a3a24' : '#24341c'); hemi.intensity = day ? 1.15 : 1; rim.color.set(day ? '#ff8a4a' : '#9ad8ff'); rim.position.set(day ? 500 : 300, day ? 160 : 400, -700); rim.intensity = day ? 2.6 : 1.7; for (const k of [k1, k0]) { k.color.set(day ? '#ffb87a' : '#fff0d2'); k.intensity = day ? 2.4e6 : 3.5e6; } { const f = st.follow ?? -BX; k0.position.x = f - 160; k0.target.position.x = f + 40; } lampM.color.set(day ? '#5a5048' : '#fff6dc'); towers.forEach((q) => { q.visible = !day && !st.noTower; }); sb.visible = !!st.board;
    [body, head, ph].forEach((q) => { q.visible = !day; }); if (!day) { seat.forEach(([x, y, z, r], i) => { const j = Math.max(0, Math.sin(t * 7 + hash(i) * 6.3)) * 26 * hype + Math.sin(t * 1.5 + i) * 1.6, ry = Math.atan2(-x, -z); m4.makeRotationY(ry).setPosition(x, y + j + 30, z); body.setMatrixAt(i, m4); m4.makeRotationY(ry).setPosition(x, y + j + 80, z); head.setMatrixAt(i, m4); if (hash(i * 3) > .8) m4.makeRotationY(ry).setPosition(x * .975, y + j + 88, z * .975); else m4.makeScale(0, 0, 0); ph.setMatrixAt(i, m4); }); [body, head, ph].forEach((q) => { q.instanceMatrix.needsUpdate = true; }); }
    s1(brk); s0(-1); use({ ...st, t }); box.set(bx, boxR, 6, boxJ); motes(t);
  } };
})();

// ---- set 2: the practice net at 1 am: one bulb on a wire, moon, an old pavilion ----
const NX = 330, N = (() => {
  const S = new T.Scene(); S.background = new T.Color('#0a1626'); S.fog = new T.Fog('#0e2030', 900, 2600);
  const night = skyTex([[0, '#071026'], [.36, '#12304a'], [.5, '#2f5a68'], [.53, '#0c1a20'], [1, '#0c1a20']], (g) => { stars(g); const q = g.createRadialGradient(560, 150, 6, 560, 150, 60); q.addColorStop(0, 'rgba(255,246,220,.5)'); q.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = q; g.fillRect(480, 70, 160, 160); g.fillStyle = '#fbf3da'; g.beginPath(); g.arc(560, 150, 13, 0, 7); g.fill(); });
  add(S, new T.SphereGeometry(2500, 40, 24), new T.MeshBasicMaterial({ map: night, side: T.BackSide, fog: false }), [0, 0, 0], [0, 0, 0], { cast: false, recv: false }); add(S, new T.CircleGeometry(2400, 50), mat('#ffffff', { map: grass('#3a5a38', '#375534', [6, 6]), roughness: .95 }), [0, 0, 0], [-Math.PI / 2, 0, 0], { cast: false }); add(S, new T.PlaneGeometry(1500, 170), mat('#ffffff', { map: pitchTex(1500), roughness: .92 }), [-40, .6, 0], [-Math.PI / 2, 0, 0], { cast: false }); lines(S, [[NX, -62, 62], [NX - 72, -72, 72], [-NX + 40, -72, 72]]);
  // the cage
  const iron = mat('#5d6d70', { roughness: .5, metalness: .4 }), W = 150, H = 330, X0 = -120, X1 = 720, netT = (rx, ry) => tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = 'rgba(190,226,214,.85)'; g.lineWidth = 5; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 128); g.moveTo(0, i * 64); g.lineTo(128, i * 64); g.stroke(); } }, { rep: [rx, ry] }), netM = (rx, ry, o) => new T.MeshStandardMaterial({ map: netT(rx, ry), transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, roughness: 1 });
  const front = new T.Group(); S.add(front); for (const z of [-W, W]) add(z > 0 ? front : S, new T.PlaneGeometry(X1 - X0, H), netM(21, 8, z < 0 ? .42 : .26), [(X0 + X1) / 2, H / 2, z], [0, 0, 0], { cast: false, recv: false }); const back = add(S, new T.PlaneGeometry(2 * W, H, 14, 14), netM(7.5, 8, .42), [X1, H / 2, 0], [0, Math.PI / 2, 0], { cast: false, recv: false }), bp = back.geometry.attributes.position, b0 = bp.array.slice();
  for (const z of [-W, W]) { for (const x of [X0, 160, 440, X1]) rod(z > 0 ? front : S, [x, 0, z], [x, H, z], 4, iron); rod(z > 0 ? front : S, [X0, H, z], [X1, H, z], 2.4, iron); } for (const x of [X0, X1]) rod(S, [x, H, -W], [x, H, W], 2.4, iron);
  // pavilion and trees
  const wall = mat('#ffffff', { map: tex(512, 256, (g) => { g.fillStyle = '#6d7f7c'; g.fillRect(0, 0, 512, 256); speckle(g, 512, 256, 700, .14); g.fillStyle = '#3f5250'; g.fillRect(0, 190, 512, 66); }, { rep: [3, 1] }), roughness: .95 }); add(S, rbox(900, 190, 200, 4), wall, [60, 95, -640]); add(S, rbox(980, 16, 300, 4), mat('#5a3328', { roughness: .8 }), [60, 210, -610], [.16, 0, 0]); for (let i = 0; i < 6; i++) { rod(S, [-370 + i * 172, 0, -478], [-370 + i * 172, 190, -478], 6, iron); add(S, rbox(74, 84, 6, 2), i === 4 ? new T.MeshBasicMaterial({ color: '#ffb75e' }) : mat('#13242a', { roughness: .4 }), [-300 + i * 140, 104, -539], [0, 0, 0], { cast: false }); }
  const leaf = ['#28594a', '#1f4a40', '#336a52'].map((c) => mat(c, { roughness: 1 })), tree = (x, z, s) => { rod(S, [x, 0, z], [x + 10 * s, 210 * s, z], 13 * s, mat('#2a221c')); for (let i = 0; i < 26; i++) add(S, new T.IcosahedronGeometry((30 + 28 * hash(i + x)) * s, 2), leaf[i % 3], [x + (hash(i + 2 + x) - .5) * 250 * s, (215 + 150 * hash(i + 4 + x) * (1 - Math.abs(hash(i + 2 + x) - .5))) * s, z + (hash(i + 6) - .5) * 170 * s], [0, 0, 0], { cast: false }); }; tree(-900, -330, 1.3); tree(-1050, 120, 1.5); tree(-860, 420, 1.15); tree(-1250, -90, 1.7); tree(-560, -760, 1.4); tree(640, -780, 1.5); tree(1150, -260, 1.4); tree(1180, 240, 1.6); tree(-1180, -520, 1.8); tree(1000, 560, 1.2);
  // one bulb on a wire
  const LX = 120, LY = 400; for (const z of [-W, W]) rod(z > 0 ? front : S, [LX, 0, z * 1.25], [LX, 452, z * 1.25], 5, iron); rod(S, [LX, 446, -W * 1.25], [LX, 446, W * 1.25], 1.4, iron); const hang = new T.Group(); hang.position.set(LX, 446, 0); S.add(hang); rod(hang, [0, 0, 0], [0, -34, 0], 1.2, iron); add(hang, new T.CylinderGeometry(9, 40, 24, 34, 1, true), mat('#c9a13a', { roughness: .45, side: T.DoubleSide }), [0, -44, 0], [0, 0, 0], { cast: false }); const bulb = add(hang, new T.SphereGeometry(10, 18, 12), new T.MeshBasicMaterial({ color: '#fff0cc' }), [0, -54, 0], [0, 0, 0], { cast: false });
  const lamp = key(S, { pos: [LX, LY - 10, 0], at: [LX, 0, 4], color: '#ffc67e', power: 13, angle: 1.06, soft: .7, size: 2048 }), cone = beam(S, { pos: [LX, LY - 8, 0], at: [LX, 0, 0], r0: 26, r1: 360, color: '#ffbd73', a: .2 }), glow = new T.PointLight('#ffb870', 1.6e5, 1300, 2); glow.position.set(LX, 270, 40); S.add(glow);
  S.add(new T.HemisphereLight('#6a9ab8', '#1c2414', 1)); const moon = new T.DirectionalLight('#8fc0e0', 1.1); moon.position.set(500, 460, 620); S.add(moon); const rim = new T.DirectionalLight('#5fd0c8', 1.3); rim.position.set(-500, 330, -600); S.add(rim), S.add(rim.target);
  const use = kit(S), box = crate(S), aim = bottle(S);
  // every bottle he has beaten, kicked to the side of the net
  const heap = Array.from({ length: 34 }, (_, i) => { const b = bottle(S), a = hash(i) * 6.28, r = 62 * Math.sqrt(hash(i + 2)); b.position.set(200 + Math.cos(a) * r * 1.3, 7 + (i > 17 ? 13 : 0), -106 + Math.sin(a) * r * .5); b.rotation.set(Math.PI / 2, 0, hash(i + 5) * 6.28); b.scale.set(1, .9, .72 + .3 * hash(i + 4)); return b; });
  const motes = dust(S, [-220, 10, -150, 460, 360, 150], 150);
  return { scene: S, exposure: 1.05, update(t, st) {
    const { swing = 0, net = null, netU = -1, aimAt = null, aimR = [0, 0, 0], beaten = 0, box: bx = null, boxR, boxN = 6 } = st, f = .97 + .03 * Math.sin(t * 27) * Math.sin(t * 6); hang.rotation.x = swing; lamp.intensity = 1.3e6 * f; lamp.position.z = -56 * swing; glow.intensity = 1.6e5 * f; cone.material.uniforms.a.value = .2 * f;
    for (let i = 0; i < bp.count; i++) { let d = 4 * Math.sin(t * 1.3 + b0[i * 3] * .02 + b0[i * 3 + 1] * .015); if (net && netU > 0) { const r = Math.hypot(b0[i * 3] + net[2], b0[i * 3 + 1] + H / 2 - net[1]); d += 46 * Math.exp(-r / 60) * Math.exp(-netU * 3.4) * Math.cos(netU * 15 - r * .03); } bp.array[i * 3 + 2] = d; } bp.needsUpdate = true;
    aim.visible = !!aimAt; front.visible = !st.open; hang.visible = cone.visible = !st.noLamp; if (aimAt) { aim.position.set(...aimAt); aim.rotation.set(...aimR); } heap.forEach((b, i) => { b.visible = i < beaten; }); use({ ...st, t }); box.set(bx, boxR, boxN); motes(t);
  } };
})();

// ---- performances ----
const inHand = (b) => { const w = V(b.arms[0][2]), e = V(b.arms[0][1]); return w.addScaledVector(w.clone().sub(e).normalize(), 6).toArray(); };
const fly = (a, b, k, h) => { const p = mix3(a, b, clamp(k)); p[1] += h * 4 * clamp(k) * (1 - clamp(k)); return p; };
// a delivery: hand until r, then each leg [time, point, arc]
const pathOf = (c, legs) => { const rel = inHand(bodyAt(c, c.r)); return (t) => { if (t < c.r) return inHand(bodyAt(c, t)); let p = rel, a = c.r; for (const [z, q, h] of legs) { if (t < z) return fly(p, q, (t - a) / (z - a), h); p = q; a = z; } return t < a + .02 ? p : null; }; };
const still = (a, x, act, o = {}, z = 0) => ({ x: [[a, x]], z: [[a, z]], acts: [[a, act, o]] });
const HIT0 = .78, T1 = bowler(0, 3.2, .3, -BX + 95), B1 = pathOf(T1, [[.66, [BX - 130, 3, 6], 8], [HIT0, [BX - 62, 44, 10], 2], [1.6, [-1500, 760, -60], 160]]), E1 = { x: [[0, BX - 36], [.6, BX - 36], [.8, BX - 50], [1.5, BX - 46]], acts: [[0, 'batst', { dir: -1 }], [1.35, 'batlook', { dir: -1, s: .14 }]] };
const T2 = still(3.2, 2, 'slump', { face: -28 }), E2 = { x: [[3.2, -104], [4.1, -104], [4.4, -100]], acts: [[3.2, 'stand']] }, D2 = still(3.2, 104, 'tosser', { face: 200 });
const R3 = 8.95, T3 = bowler(6.9, 11, R3, -NX + 20), B3 = pathOf(T3, [[R3 + .2, [40, 4, 0], 10], [R3 + .44, [716, 214, -44], 10]]);
const R4 = 12.05, T4 = bowler(11, 14.2, R4, -NX + 20), AIM = [NX - 16, 0, 0], B4 = pathOf(T4, [[R4 + .3, [NX - 74, 4, 10], 12], [R4 + .37, [NX - 16, 22, 13], 1], [R4 + .62, [712, 70, 60], 6]]);
const T5 = { x: [[14.2, 47], [16.2, 47], [16.7, 66]], acts: [[14.2, 'pant2', { dir: 1 }], [15.75, 'stand', { s: .14 }], [16.3, 'stand', { face: 180, s: .13 }]] }, D5 = { x: [[14.2, -112], [15.5, -52], [17.8, -52]], acts: [[14.2, 'stroll'], [15.5, 'stand', { s: .1 }]] };
const R6 = 18.75, T6 = bowler(17.8, 20.2, R6, -NX + 20), B6 = pathOf(T6, [[R6 + .3, [NX - 22, 9, 0], 14]]), HB = R6 + .3;
const T7 = { x: [[20.2, -BX + 4], [21.75, -BX + 62], [23.9, -BX + 62]], acts: [[20.2, 'stroll'], [21.75, 'stand', { s: .1 }]] }, D7 = still(20.2, -BX + 196, 'hurt', { dir: -1 });
const E8 = { x: [[23.9, BX - 40]], acts: [[23.9, 'batlaugh', { face: 196 }], [25.0, 'batst', { face: 196, s: .14 }]] };
// the last ball: the run at full speed, the release and the flight slowed right down
const FC = 27.46, DR = 28.3, R9 = 27.35, W9 = (t) => t < 26.75 ? (t - 26.75) - .42 : t < 27.35 ? lerp(-.42, 0, (t - 26.75) / .6) : t < DR ? (t - 27.35) * .5 : .475 + (t - DR), T9 = bowler(25.5, 30.4, R9, -BX + 95, W9), B9 = pathOf(T9, [[DR, [BX - 3, 9, 0], 26], [DR + .5, [BX + 330, 5, -60], 26]]);
const E9 = { x: [[25.5, BX - 40], [28.1, BX - 40], [28.35, BX - 52], [30.2, BX - 48]], acts: [[25.5, 'batst', { dir: -1 }], [29.15, 'stunned', { face: 330, s: .15 }]] };
const E10 = { x: [[30.2, BX - 48]], acts: [[30.2, 'stunned', { dir: -1 }], [31.35, 'batlook', { dir: -1, s: .12 }]] }, T10 = { x: [[30.2, BX - 226], [31.5, BX - 138], [34, BX - 138]], acts: [[30.2, 'stroll'], [31.5, 'stand', { s: .1 }]] };
const T11 = still(33.6, 218, 'stand', { face: -20 }, 6), D11 = { x: [[33.6, 318]], y: [[33.6, 6]], z: [[33.6, 8]], acts: [[33.6, 'bench', { face: 200 }]] };

export const SHOTS = [['hook', 0, 'the gifted one gets hit out of the ground'], ['water', 3.2, 'the crate'], ['n1', 6.9, 'night 1'], ['n23', 11, 'night 23'], ['n40', 14.2, 'night 40, Discipline'], ['n88', 17.8, 'night 88'], ['final', 20.2, 'arm gone, take it'], ['ego', 23.9, 'water boy?'], ['run', 25.5, 'last ball'], ['drop', 28.3, 'bowled'], ['drink', 30.2, 'thirsty?'], ['end', 33.6, 'night 89 + end card']];
export const SAY = [['EGO', 1.75, 3.1, 'Fetch.'], ['EGO', 3.35, 4.7, "You're on water."], ['DISCIPLINE', 4.95, 6.3, 'My spot now.'], ['TALENT', 9.8, 10.9, 'Bullsh!t.'], ['TALENT', 12.75, 14.1, 'Fall, you little sh!t.'], ['DISCIPLINE', 15.3, 16.4, "You're late."], ['TALENT', 16.5, 17.7, 'Ten years late.'], ['DISCIPLINE', 21.5, 22.8, "Arm's gone. You."], ['EGO', 24.0, 25.4, 'The f#cking water boy?'], ['TALENT', 31.5, 32.5, 'Thirsty?'], ['EGO', 32.6, 33.5, 'F#ck off.'], ['DISCIPLINE', 33.75, 35, 'My turn on water.']];
export const CUES = [{ t: .3, type: 'whoosh' }, { t: HIT0, type: 'crack' }, { t: HIT0, type: 'thud' }, { t: 1.0, type: 'fall', dur: .9 }, { t: 2.1, type: 'laugh', gain: .8 }, { t: 4.12, type: 'thud' }, { t: 4.13, type: 'click' }, { t: 4.2, type: 'click' },
  { t: 6.9, type: 'boom', gain: .5 }, { t: R3, type: 'whoosh' }, { t: R3 + .2, type: 'thud', gain: .7 }, { t: R3 + .44, type: 'slide', dur: .6 }, { t: 11, type: 'whoosh', gain: .5 }, { t: R4, type: 'whoosh' }, { t: R4 + .3, type: 'thud', gain: .6 }, { t: R4 + .37, type: 'grab' }, { t: R4 + .37, type: 'click' }, { t: 12.75, type: 'click', gain: .7 }, { t: 13.05, type: 'click', gain: .5 },
  { t: 16.75, type: 'whoosh', gain: .5 }, { t: 17.2, type: 'grab', gain: .8 }, { t: 17.8, type: 'whoosh', gain: .6 }, { t: R6, type: 'whoosh' }, { t: HB, type: 'splash' }, { t: HB, type: 'crack', gain: .8 }, { t: 20.2, type: 'boom', gain: .6 }, { t: 22.98, type: 'thud' }, { t: 23.0, type: 'click' }, { t: 23.35, type: 'grab', gain: .8 }, { t: 24.1, type: 'laugh', gain: .9 },
  ...[25.71, 26.01, 26.31, 26.53].map((t) => ({ t, type: 'step', gain: 1.3 })), { t: 26.9, type: 'heart' }, { t: 27.35, type: 'whoosh' }, { t: 27.75, type: 'heart' }, { t: DR, type: 'crack' }, { t: DR, type: 'boom' }, { t: DR + .84, type: 'thud', gain: .6 }, { t: 32.5, type: 'grab', gain: .5 }, { t: 35.4, type: 'boom', gain: .5 }, { t: 36.2, type: 'boom', gain: .6 }];
// footfalls of the other run-ups
[[T3, 6.9, 11], [T4, 11, 14.2], [T6, 17.8, 20.2]].forEach(([c, a, z]) => STEPS.forEach(([, u]) => { const t = c.r + u; if (t > a + .05 && t < z - .1) CUES.push({ t, type: 'step', gain: .9 }); }));

const flash = (g, k) => { if (k > .02) { g.fillStyle = `rgba(255,240,215,${k})`; g.fillRect(0, 0, 1080, 1920); } };
const DAY = ['#ff9a55', '#3a2a5a'], NITE = ['#ffb264', '#0f3a4c'], FIN = ['#ffc27a', '#10444a'];
export function draw(g, t) {
  const e = (ks) => sm(ks, t), TA = (c, body, o) => ({ who: 'T', tag: 'TALENT', c, body, ...o }), EG = (c, body, o) => ({ who: 'E', tag: 'EGO', glove: PUR, c, body, ...o }), DI = (c, body, o) => ({ who: 'D', tag: 'DISCIPLINE', c, body, ...o });
  if (t < 3.2) {                                                        // hit out of the ground
    const E = bodyAt(E1, t), b = bat(E, [e([[0, 24], [.45, 6], [.6, 4], [HIT0, 40], [1.0, 26], [1.3, 24], [1.7, 34]]), e([[0, -42], [.45, -26], [.6, -26], [HIT0, -40], [1.0, 6], [1.3, 4], [1.7, -44]])], e([[0, 6], [.4, -110], [.6, -128], [HIT0, 24], [1.0, 170], [1.3, 176], [1.75, 6]]), 1 - ease((t - 1.35) / .3)), A = bodyAt(T1, t), h = t > HIT0 ? Math.exp(-(t - HIT0) * 7) : 0;
    const cam = { pos: [e([[0, -1100], [1.2, -1040], [3.2, -880]]), e([[0, 190], [3.2, 180]]), e([[0, 168], [1.2, 200], [3.2, 214]])], at: [0, e([[0, 146], [1.2, 156], [3.2, 140]]), e([[0, -46], [1.1, -6], [3.2, -10]])], fov: 32, shake: 4 * h };
    const q = shoot(g, t, M, { cam, cast: [TA(T1, A, {}), EG(E1, E)], state: { day: 1, ballAt: B1(t), trailOf: t > .3 ? B1 : null, batOf: b }, grade: DAY });
    impact(g, [BX - 62, 44, 10], (t - HIT0) / .4); say(g, q[1], 'Fetch.', t, 1.75, 3.1, { s: 78 }); small_(g, 'YOU WERE', t, -.4, 1.75); big(g, 'THE GIFTED ONE.', t, -.4, 1.75, { y: 385, s: 160 });
  } else if (t < 6.9) {                                                 // the crate
    const u = t - 3.98, E = bodyAt(E2, t), c0 = hug(E, 1 - ease(u / .22)), y0 = 86, y = u < 0 ? c0[1] : Math.max(0, y0 - 545 * u * u * 2), land = u - .28, A = bodyAt(T2, t), D = bodyAt(D2, t); if (u > 0) c0[0] = E.neck[0] + 32;
    const sp = .5 + .5 * Math.sin((t - 3.2) * 5.4), H = inHand(D), ballP = [H[0], H[1] + 4 + 30 * Math.max(0, Math.sin((t - 3.2) * 5.4)), H[2]]; void sp; const h = land > 0 ? Math.exp(-land * 8) : 0;
    const cam = { pos: [e([[3.2, 90], [6.9, -40]]), e([[3.2, 130], [5.0, 112], [6.9, 62]]), e([[3.2, 960], [5.2, 910], [6.9, 890]])], at: [e([[3.2, 0], [6.9, 0]]), e([[3.2, 138], [5.0, 136], [6.9, 134]]), 0], fov: 36, shake: 3 * h };
    const q = shoot(g, t, M, { cam, cast: [EG(E2, E), TA(T2, A), DI(D2, D)], state: { day: 1, box: [u < 0 ? c0[0] : lerp(c0[0], -54, clamp(u / .28)), u < 0 ? c0[1] - 10 : y, 26 * ease((u + .1) / .38)], boxR: [0, 0, 0], boxJ: h, ballAt: ballP }, grade: DAY });
    say(g, q[0], "You're on water.", t, 3.35, 4.75, { s: 58 }); say(g, q[2], 'My spot now.', t, 4.95, 6.3, { s: 58 }); small_(g, 'TEN YEARS OF "GIFTED"', t, 4.35, 6.85); big(g, 'NOW YOU CARRY WATER.', t, 4.45, 6.85, { y: 380, s: 140 });
  } else if (t < 11) {                                                  // night 1
    const A = bodyAt(T3, t), u = t - R3 - .44, cam = { pos: [e([[6.9, 600], [11, 560]]), e([[6.9, 74], [11, 66]]), e([[6.9, 76], [11, 62]])], at: [0, e([[6.9, 100], [11, 92]]), e([[6.9, -24], [11, -24]])], fov: 36, shake: u > 0 ? 3 * Math.exp(-u * 7) : 0 };
    const [b] = shoot(g, t, N, { cam, cast: [TA(T3, A)], state: { aimAt: AIM, ballAt: B3(t), trailOf: t > R3 ? B3 : null, net: [716, 214, -44], netU: u, swing: .04 * Math.sin(t * 1.4) }, grade: NITE });
    say(g, b, 'Bullsh!t.', t, 9.8, 10.95, { s: 84 }); small_(g, 'NIGHT', t, 6.98, 9.4); big(g, '1', t, 7.02, 9.4, { y: 408, s: 190 });
  } else if (t < 14.2) {                                                // night 23: it only wobbles
    const A = bodyAt(T4, t), u = t - R4 - .37, wob = u > 0 ? .42 * Math.exp(-u * 1.7) * Math.sin(u * 13) : 0, cam = { pos: [e([[11, 520], [14.2, 484]]), e([[11, 34], [14.2, 30]]), e([[11, -52], [14.2, -44]])], at: [0, e([[11, 96], [14.2, 92]]), e([[11, 26], [14.2, 30]])], fov: 38, shake: u > 0 ? 1.6 * Math.exp(-u * 8) : 0 };
    const [b] = shoot(g, t, N, { cam, cast: [TA(T4, A)], state: { aimAt: [AIM[0], Math.abs(Math.sin(wob)) * 7, 0], aimR: [wob * .5, 0, wob], ballAt: B4(t), trailOf: t > R4 ? B4 : null, net: [716, 70, 60], netU: u - .25, beaten: 5, swing: .03 * Math.sin(t * 1.3) }, grade: NITE });
    say(g, b, 'Fall, you little sh!t.', t, 12.75, 14.12, { s: 62 }); small_(g, 'NIGHT', t, 11.06, 12.65); big(g, '23', t, 11.1, 12.65, { y: 408, s: 190 });
  } else if (t < 17.8) {                                                // night 40: Discipline is there too
    const A = bodyAt(T5, t), D = bodyAt(D5, t), th = clamp((t - 16.75) / .45), kt = ease((t - 16.5) / .2) * (1 - ease((t - 17) / .4)); reach(D, 0, off(D, 44, lerp(-40, -4, ease((t - 16.7) / .14))), [0, -1, 0], kt); const kc = ease((t - 16.95) / .22); reach(A, 0, off(A, 46, -16, 4), [0, -1, .3], kc); const from = inHand(D), bp = t < 16.75 ? from : t < 17.2 ? fly(from, off(A, 52, -14, 4), th, 40) : inHand(A);
    const cam = { pos: [e([[14.2, 90], [17.8, -30]]), e([[14.2, 120], [17.8, 130]]), e([[14.2, 900], [17.8, 860]])], at: [e([[14.2, 0], [17.8, 10]]), e([[14.2, 170], [17.8, 172]]), 0], fov: 36 };
    const q = shoot(g, t, N, { cam, cast: [TA(T5, A), DI(D5, D, { tagK: ease((t - 14.4) / .3) })], state: { open: 1, beaten: 12, ballAt: bp, swing: .03 * Math.sin(t * 1.3) }, grade: NITE });
    say(g, q[1], "You're late.", t, 15.3, 16.42, { s: 64 }); say(g, q[0], 'Ten years late.', t, 16.5, 17.75, { s: 64 }); small_(g, 'NIGHT', t, 14.26, 15.9); big(g, '40', t, 14.3, 15.9, { y: 408, s: 190 });
  } else if (t < 20.2) {                                                // night 88
    const A = bodyAt(T6, t), u = t - HB, cam = { pos: [e([[17.8, 600], [20.2, 640]]), e([[17.8, 44], [20.2, 60]]), e([[17.8, 6], [20.2, 22]])], at: [0, e([[17.8, 110], [20.2, 104]]), e([[17.8, -6], [20.2, -30]])], fov: 40, shake: u > 0 ? 6 * Math.exp(-u * 6) : 0 };
    shoot(g, t, N, { cam, cast: [TA(T6, A)], state: { aimAt: u < 0 ? AIM : [AIM[0] - 70 * Math.min(u, .69), Math.max(7, 210 * u - 300 * u * u), -112 * Math.min(u, .69)], aimR: u < 0 ? [0, 0, 0] : [Math.min(u, .69) * 6.83, 0, Math.min(u, .69) * 1.2], ballAt: B6(t), trailOf: t > R6 && u < .1 ? B6 : null, spray: [AIM[0], 14, 0], sprayU: u * .85, beaten: 34, swing: .03 * Math.sin(t * 1.3) }, grade: NITE });
    impact(g, [AIM[0], 16, 0], u / .5, '#cfeefa'); flash(g, u > 0 ? .5 * Math.exp(-u * 13) : 0); small_(g, 'NIGHT', t, 17.86, 20.15); big(g, '88', t, 17.9, 20.15, { y: 408, s: 190, col: AMB });
  } else if (t < 23.9) {                                                // the final: arm gone
    const A = bodyAt(T7, t), D = bodyAt(D7, t), dr = t - 22.72, hc = hug(A, 1 - ease(dr / .16)), land = dr - .26, k = ease((t - 21.5) / .4) * (1 - ease((t - 23.4) / .3)); reach(D, 0, off(D, 50, -4), [0, -1, 0], k); reach(D, 1, [D.arms[0][0][0], D.arms[0][0][1] - 8, D.arms[0][0][2] + 5], [0, -1, .6]); const give = D.arms[0][2], tk = ease((t - 23.05) / .28) * (1 - .75 * ease((t - 23.45) / .35)); reach(A, 0, give, [0, -1, 0], tk);
    const h = land > 0 ? Math.exp(-land * 8) : 0, cam = { pos: [e([[20.2, -BX + 122], [23.9, -BX + 100]]), e([[20.2, 84], [23.9, 100]]), e([[20.2, 960], [23.9, 890]])], at: [e([[20.2, -BX + 110], [21.6, -BX + 124]]), e([[20.2, 156], [23.9, 152]]), 0], fov: 34, shake: 3 * h };
    const q = shoot(g, t, M, { cam, cast: [TA(T7, A), DI(D7, D)], state: { hype: .12, board: 1, box: [dr < 0 ? hc[0] : hc[0], dr < 0 ? hc[1] - 10 : Math.max(0, 84 - 1240 * dr * dr), dr < 0 ? hc[2] : 18 * clamp(dr / .2)], boxR: [0, 0, 0], boxJ: h, ballAt: t < 23.33 ? inHand(D) : inHand(A) }, grade: FIN });
    say(g, q[1], "Arm's gone. You.", t, 21.5, 22.85, { s: 62 }); small_(g, 'THE FINAL', t, 20.28, 21.95, { y: 245 }); big(g, 'LAST BALL.', t, 20.32, 21.95, { y: 350, s: 130 });
  } else if (t < 25.5) {                                                // Ego laughs
    const E = bodyAt(E8, t), k = ease((t - 24.95) / .35), b = bat(E, [lerp(34, 24, k), lerp(-44, -42, k)], lerp(5, 4 + 9 * Math.max(0, Math.sin((t - 25) * 12)), k), k), cam = { pos: [e([[23.9, BX - 440], [25.5, BX - 390]]), e([[23.9, 60], [25.5, 70]]), e([[23.9, 210], [25.5, 170]])], at: [BX - 36, 128, 2], fov: 36 };
    const [q] = shoot(g, t, M, { cam, cast: [EG(E8, E)], state: { hype: .2, batOf: b }, grade: FIN }); say(g, q, 'The f#cking water boy?', t, 24.0, 25.42, { s: 62 });
  } else if (t < 30.2) {
    const A = bodyAt(T9, t), E = bodyAt(E9, t), u = t - DR, sw = [[25.5, [24, -42], 6], [27.3, [24, -42], 6], [27.95, [6, -26], -118], [28.22, [6, -26], -122], [28.42, [30, -40], 34], [28.62, [30, 0], 150], [29.1, [28, -6], 140], [29.6, [30, -46], 12]], b = bat(E, [e(sw.map((k) => [k[0], k[1][0]])), e(sw.map((k) => [k[0], k[1][1]]))], e(sw.map((k) => [k[0], k[2]]))), slow = ease((t - 26.7) / .3) * (u < 0 ? 1 : 0);
    const fl = t >= FC; let cam; if (!fl) cam = { pos: [A.x + e([[25.5, 330], [26.8, 150], [FC, 70]]), e([[25.5, 74], [26.8, 54], [FC, 50]]), e([[25.5, 660], [26.8, 640], [FC, 610]])], at: [A.x + e([[25.5, 20], [26.8, 20], [FC, 34]]), e([[25.5, 124], [FC, 128]]), 0], fov: 38, shake: 1 - slow };
    else if (u < 0) cam = { pos: [e([[FC, -BX - 60], [DR, 40]]), e([[FC, 196], [DR, 104]]), e([[FC, 64], [DR, 84]])], at: [e([[FC, 200], [DR, BX]]), e([[FC, 112], [DR, 90]]), 0], fov: 33, roll: .03 * slow };
    else cam = { pos: [e([[DR, BX - 170], [30.2, BX - 250]]), e([[DR, 40], [30.2, 64]]), e([[DR, 790], [29, 830], [30.2, 820]])], at: [e([[DR, BX - 40], [28.7, BX - 34], [30.2, BX + 4]]), e([[DR, 122], [28.9, 138], [30.2, 138]]), 0], fov: 37, shake: 10 * Math.exp(-u * 4) };
    const q = shoot(g, t, M, { cam, cast: fl ? [EG(E9, E)] : [TA(T9, A)], state: { noTower: u > 0, follow: fl ? -BX : A.x, hype: u > 0 ? 1 : .15, brk: u, batOf: fl ? b : null, ballAt: B9(t), trailOf: t > R9 && u < .3 ? B9 : null, exposure: 1 - .22 * slow }, grade: FIN }); void q;
    impact(g, [BX, 14, 0], u / .6); flash(g, u > 0 ? .9 * Math.exp(-u * 11) : 0); big(g, '88 NIGHTS.', t, 25.62, 26.7, { y: 370, s: 160 }); big(g, 'ONE BALL.', t, 26.85, 27.95, { y: 370, s: 160 }); if (u > .1) big(g, 'BOWLED.', t, 28.42, 30.12, { y: 380, s: 220, col: AMB });
  } else if (t < 33.6) {                                                // a drink
    const E = bodyAt(E10, t), A = bodyAt(T10, t), b = bat(E, [30, -46], 8, 0), k = ease((t - 31.45) / .35) * (1 - ease((t - 32.95) / .3)), HP = [BX - 92, 112, 8]; reach(A, 0, HP, [0, -1, 0], k); const tk = ease((t - 32.35) / .3), dp = mix3(HP, off(E, 26, -28, 4), ease((t - 32.85) / .4)); reach(E, 1, [dp[0] + 6, dp[1], dp[2]], [0, -1, 0], tk); const h = A.arms[0][2], lp = t < 32.7 ? [h[0], h[1] - 16, h[2] + 3] : [E.arms[1][2][0] - 5, E.arms[1][2][1] - 16, E.arms[1][2][2] + 3];
    const cam = { pos: [e([[30.2, BX - 220], [33.6, BX - 110]]), e([[30.2, 96], [33.6, 128]]), e([[30.2, 980], [31.6, 900], [33.6, 800]])], at: [e([[30.2, BX - 112], [31.6, BX - 92], [33.6, BX - 74]]), e([[30.2, 138], [33.6, 146]]), 0], fov: 34 };
    const q = shoot(g, t, M, { cam, cast: [TA(T10, A), EG(E10, E)], state: { hype: .7, brk: 5, batOf: b, looseAt: lp }, grade: FIN });
    say(g, q[0], 'Thirsty?', t, 31.5, 32.55, { s: 74 }); say(g, q[1], 'F#ck off.', t, 32.6, 33.55, { s: 70 });
  } else {                                                              // night 89
    const dim = ease((t - 34.95) / .6), A = bodyAt(T11, t), D = reach(bodyAt(D11, t), 0, [262, 104, 16], [0, -1, .2]), cam = { pos: [e([[33.6, 130], [39.6, 230]]), e([[33.6, 116], [39.6, 130]]), e([[33.6, 740], [39.6, 860]])], at: [268, e([[33.6, 132], [35, 136], [36, 206], [39.6, 212]]), 0], fov: 33 }, h = D.arms[0][2];
    const q = shoot(g, t, N, { cam, cast: [TA(T11, A, { tagK: 1 - dim }), DI(D11, D, { tagK: 1 - dim })], state: { open: 1, noLamp: 1, beaten: 34, box: [322, 0, 8], boxR: [0, -.18, 0], boxN: 0, ballAt: inHand(A), looseAt: [h[0], h[1] - 14, h[2]], exposure: 1 - .55 * dim, swing: .03 * Math.sin(t * 1.3) }, grade: NITE });
    say(g, q[1], 'My turn on water.', t, 33.75, 35.05, { s: 58 }); small_(g, 'NIGHT', t, 33.66, 35.1); big(g, '89', t, 33.7, 35.1, { y: 408, s: 190, col: AMB });
    closing(g, t, [['THEY GAVE YOU THE WATER.', 380, 130, '#f6f3ea', 35.4], ['YOU TOOK THE WICKET.', 540, 140, AMB, 36.2]], ['What were you gifted at?', 37.1], DUR);
  }
}
