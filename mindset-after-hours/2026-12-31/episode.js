// EGO vs TALENT, arm wrestling in a tyre garage. Talent pins him in a second and folds his UNBEATEN poster under the wobbly table leg; Ego shuts up for 60 nights.
import { keys, clamp, lerp, ease, hash } from '../src/rig.js';
import { ACT, P, osc } from '../src/moves.js';
import { bodyAt } from '../src/body.js';
import { T, add, rbox, tex, speckle, bricks, rod, key, beam, dust, mat, v3, shoot, say, big, small_, impact, closing, project } from '../src/stage.js';
export const FORMAT = 'film', FPS = 60, DUR = 37.6, SONG = { file: 'funk', drop: 25, songDrop: 40.75 };
await Promise.all(['92px Anton'].map((f) => document.fonts.load(f, 'ABC')));
const PUR = '#7a4be0', GOLD = '#e0a020', AMB = '#ffb45c', R = Math.PI / 180;

// ---- poses ----
Object.assign(ACT, {
  lock: (tl, d, t) => P(25 + osc(t, .9, .8), [21, -25], [24 + osc(t, .9, 1), 14], [50, 40], [60, 60], { nod: -10 + osc(t, .7, 1.5) }),
  strain: (tl, d, t) => P(20 + osc(t, 7, .8), [24, -28], [32, 20], [50, 40], [60, 60], { nod: 2 + osc(t, 8, 1.6) }),
  fixit: (tl, d, t) => P(62, [104, -4], [104, 84], [30, 20], [10, 30], { nod: -32 + osc(t, .6, 2) }),
  slump: (tl, d, t) => P(9 + osc(t, .3, .8), [5, -5], [4, 4], [6, 0], [10, 12], { nod: 34 + osc(t, .3, 2), hz: 1 }),
  crowdA: (tl, d, t) => P(3 + osc(t, .4, 1.2), [6, -6], [4, 4], [30, 26], [92, 100], { nod: 4 + osc(t, .5, 3), hz: .7 }),
  crowdP: (tl, d, t) => P(1 + osc(t, .33, 1), [6, -6], [4, 4], [98 + osc(t, .4, 3), 4], [44, 14], { nod: -4 + osc(t, .4, 2) }),
  roar: (tl, d, t) => { const k = .5 + .5 * Math.sin(tl * 11); return P(-3 + 5 * k, [12, -10], [6 + 16 * k, 6 + 16 * k], [150 + 18 * k, 138 + 18 * k], [20, 30], { nod: -14 + 8 * k, hz: 1.3 }); },
  write: (tl, d, t) => P(8, [12, -12], [6, 5], [86, 4], [30, 16], { nod: -8 + osc(t, .5, 1.5) }),
  loom: (tl, d, t) => P(-2 + osc(t, .5, 1), [13, -13], [5, 5], [-4 + osc(t, .5, 2), -20], [16, 14], { nod: 20 + osc(t, .5, 1.5), hz: 1.4 }),
});

// ---- 3D arms: put a hand exactly where it should be ----
const V = (a) => new T.Vector3(...a);
function reach(b, i, target, hint, k = 1) {
  if (k <= 0) return b; const S = V(b.arms[i][0]), H = V(b.arms[i][2]).lerp(V(target), k), d = H.clone().sub(S), D = clamp(d.length(), 6, 62.5); d.normalize(); H.copy(S).addScaledVector(d, D);
  const h = V(hint).addScaledVector(d, -V(hint).dot(d)).normalize(), m = (32 * 32 - 31 * 31 + D * D) / (2 * D), q = Math.sqrt(Math.max(0, 32 * 32 - m * m)), e = S.clone().addScaledVector(d, m).addScaledVector(h, q); e.lerp(V(b.arms[i][1]), 1 - k);
  b.arms[i] = [b.arms[i][0], e.toArray(), H.toArray()]; return b;
}
const sway = (b, x, y, z) => { const s = (p, k) => [p[0] + x * k, p[1] + y * k, p[2] + z * k]; b.mid = s(b.mid, .5); b.neck = s(b.neck, 1); b.head = s(b.head, 1.35); b.arms.forEach((a) => { a[0] = s(a[0], 1); a[1] = s(a[1], 1); a[2] = s(a[2], 1); }); return b; };
const ELB = 117, clasp = (q) => { const a = q * 80 * R; return [0, ELB + 27 * Math.cos(a), 27 * Math.sin(a)]; };
// elbow on the pad, hand locked with the other one; q = -1..1 is how far the hands are pinned (+ towards the camera)
function grip(b, side, q, k = 1, drop = 0) {
  const c = clasp(q), z = Math.sin(q * 80 * R); sway(b, 0, -7 * Math.abs(z) * k, 17 * z * k); const w = [c[0] + side * 8, c[1] - drop, c[2]], e = [side * 18, ELB - drop, 0];
  b.arms[0] = [b.arms[0][0], V(b.arms[0][1]).lerp(V(e), k).toArray(), V(b.arms[0][2]).lerp(V(w), k).toArray()]; return b;
}
const curl = (phi) => [-18 + 31 * Math.sin(phi * R), ELB + 31 * Math.cos(phi * R), 0];
const peg = (b, side, k = 1) => reach(b, 1, [side * 27, 124, side * 23], [side, -1, 0], k);
const cupAt = (b, k = 1) => reach(b, 1, [b.neck[0] - 13, b.neck[1] - 24, b.neck[2] + 27], [.5, -1, .2], k);

// ---- the garage: midnight, one work lamp, the street glowing orange through the shutter ----
const G = (() => {
  const S = new T.Scene(); S.background = new T.Color('#050a10'); S.fog = new T.Fog('#08131a', 800, 2400);
  const iron = mat('#20262b', { roughness: .5, metalness: .5 }), steel = mat('#8d99a3', { roughness: .4, metalness: .7 }), rub = mat('#1b1e22', { roughness: .85 }), rub2 = mat('#262a30', { roughness: .8 }), wood = mat('#ffffff', { roughness: .75, map: tex(256, 128, (g) => { g.fillStyle = '#7a5433'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(40,20,8,${.12 + .25 * hash(i)})`; g.lineWidth = 1 + 2 * hash(i + 3); g.beginPath(); g.moveTo(0, i * 5 + 2); g.bezierCurveTo(80, i * 5 + 8 * hash(i), 170, i * 5 - 6 * hash(i + 1), 256, i * 5 + 2); g.stroke(); } }) });
  const floorT = tex(1024, 1024, (g) => { g.fillStyle = '#58656a'; g.fillRect(0, 0, 1024, 1024); speckle(g, 1024, 1024, 2600, .12); speckle(g, 1024, 1024, 900, .07, 0); for (let i = 0; i < 9; i++) { const x = 1024 * hash(i + 40), y = 1024 * hash(i + 60), r = 40 + 70 * hash(i + 9), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(8,10,14,.6)'); q.addColorStop(1, 'rgba(8,10,14,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.strokeStyle = 'rgba(10,14,16,.55)'; g.lineWidth = 5; g.strokeRect(0, 0, 1024, 1024); });
  add(S, new T.PlaneGeometry(1500, 1500), mat('#ffffff', { map: floorT, roughness: .55 }), [0, 0, 500], [-Math.PI / 2, 0, 0], { cast: false });
  const wall = (w, h, p, r = 0) => add(S, new T.PlaneGeometry(w, h), mat('#ffffff', { ...bricks(0, 0, '#4c7276', '#223a40', [w / 210, h / 210]), roughness: .9 }), p, [0, r, 0], { cast: false });
  const D0 = 92, D1 = 340, DH = 222, Z = -240; wall(900, 900, [D0 - 450, 450, Z]); wall(500, 900, [D1 + 250, 450, Z]); wall(D1 - D0, 900 - DH, [(D0 + D1) / 2, DH + (900 - DH) / 2, Z]); wall(1500, 900, [-440, 450, 400], Math.PI / 2); wall(1500, 900, [520, 450, 400], -Math.PI / 2);
  const band = (w, x) => add(S, new T.PlaneGeometry(w, 118), mat('#17343c', { roughness: .7, transparent: true, opacity: .72 }), [x, 59, Z + 1], [0, 0, 0], { cast: false }); band(900, D0 - 450); band(500, D1 + 250);
  // shutter, half rolled up, and the street behind it
  for (let i = 0; i < 7; i++) add(S, rbox(D1 - D0, 11, 7, 2), mat(i % 2 ? '#6d7b80' : '#808f94', { roughness: .55, metalness: .3 }), [(D0 + D1) / 2, DH + 5 + i * 11.5, Z + 4]); add(S, new T.CylinderGeometry(24, 24, D1 - D0 + 30, 20), iron, [(D0 + D1) / 2, DH + 104, Z + 14], [0, 0, Math.PI / 2]); for (const x of [D0 - 5, D1 + 5]) add(S, rbox(12, DH + 90, 16, 2), iron, [x, (DH + 90) / 2, Z + 4]);
  const street = tex(900, 600, (g) => { const q = g.createLinearGradient(0, 0, 0, 600); q.addColorStop(0, '#101c34'); q.addColorStop(.7, '#5a3a34'); q.addColorStop(1, '#8a5530'); g.fillStyle = q; g.fillRect(0, 0, 900, 600); for (let i = 0; i < 9; i++) { const h = 260 + 190 * hash(i + 2); g.fillStyle = i % 2 ? '#141c2c' : '#1a2434'; g.fillRect(i * 100, 520 - h, 102, h); for (let k = 0; k < 24; k++) if (hash(i * 31 + k) > .74) { g.fillStyle = hash(k + i) > .5 ? '#ffc46e' : '#9fc4d6'; g.fillRect(i * 100 + 12 + (k % 4) * 22, 540 - h + ((k / 4) | 0) * 40, 12, 20); } } g.fillStyle = '#241c1c'; g.fillRect(0, 520, 900, 80); const l = g.createRadialGradient(560, 250, 0, 560, 250, 300); l.addColorStop(0, 'rgba(255,190,100,.95)'); l.addColorStop(.12, 'rgba(255,160,70,.5)'); l.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = l; g.fillRect(0, 0, 900, 600); });
  add(S, new T.PlaneGeometry(1100, 720), new T.MeshBasicMaterial({ map: street, fog: false }), [330, 268, -760], [0, 0, 0], { cast: false, recv: false }); add(S, new T.PlaneGeometry(900, 520), mat('#3a3230', { roughness: .4 }), [250, -.5, -500], [-Math.PI / 2, 0, 0], { cast: false });
  // tyres: a rack on the wall and stacks on the floor
  const tyre = (p, r = [0, 0, 0], s = 1, m = rub) => { const g = new T.Group(); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); S.add(g); add(g, new T.TorusGeometry(24, 11, 12, 30), m); for (const z of [-5, 0, 5]) add(g, new T.TorusGeometry(34.4 - Math.abs(z) * .16, .9, 5, 30), rub2, [0, 0, z], [0, 0, 0], { cast: false }); return g; };
  for (let i = 0; i < 4; i++) tyre([-330 + i * 66, 262, -204], [0, .3, 0], .92); for (const y of [226, 300]) rod(S, [-375, y, -192], [-95, y, -192], 3, iron); rod(S, [-235, 226, -238], [-235, 226, -192], 3, iron);
  const stack = (x, z, n) => { for (let i = 0; i < n; i++) tyre([x + 5 * (hash(i + x) - .5), 11 + i * 21, z + 5 * (hash(i + z) - .5)], [Math.PI / 2, 0, 0], 1.05, i % 2 ? rub2 : rub); }; stack(-262, -170, 5); stack(-232, -120, 2); stack(395, -170, 6); stack(-330, 20, 4);
  // tool cabinet
  add(S, rbox(74, 92, 40, 3), mat('#6e2d23', { roughness: .55 }), [-158, 52, -204]); for (let i = 0; i < 4; i++) { add(S, rbox(64, 17, 3, 1), mat('#84382b', { roughness: .5 }), [-158, 25 + i * 20, -183]); rod(S, [-174, 28 + i * 20, -180], [-142, 28 + i * 20, -180], 1.4, steel); }
  // poster: a real sheet of paper, redrawn when he takes the marker to it
  const pc = document.createElement('canvas'); pc.width = 600; pc.height = 840; const pt = new T.CanvasTexture(pc); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8; let pk = '';
  const paint = (strike, once, crease) => { const id = `${strike.toFixed(2)}|${once.toFixed(2)}|${crease}`; if (id === pk) return; pk = id; const g = pc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ece2cb'; g.fillRect(0, 0, 600, 840); g.fillStyle = '#5a30b8'; g.fillRect(24, 24, 552, 470); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '210px Anton'; g.fillStyle = '#ece2cb'; g.fillText('EGO', 300, 150); g.strokeStyle = g.fillStyle = '#ece2cb'; g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(300, 300, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(300, 330); g.lineTo(300, 486); g.moveTo(300, 366); g.lineTo(222, 366); g.lineTo(222, 296); g.moveTo(300, 366); g.lineTo(378, 366); g.lineTo(378, 296); g.stroke(); g.font = '138px Anton'; g.fillStyle = '#15131c'; const s = Math.min(1, 540 / g.measureText('UNBEATEN').width); g.save(); g.translate(300, 590); g.scale(s, 1); g.fillText('UNBEATEN', 0, 0); g.restore();
    if (crease) { g.lineWidth = 5; for (const [a, b, c, d] of [[0, 420, 600, 412], [300, 0, 306, 840], [0, 640, 600, 648]]) { g.strokeStyle = 'rgba(40,25,10,.4)'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(a, b + 5); g.lineTo(c + 5, d + 5); g.stroke(); } speckle(g, 600, 840, 160, .2); }
    g.strokeStyle = '#d2452a'; g.lineWidth = 24; if (strike > 0) { g.beginPath(); g.moveTo(22, 612); g.lineTo(22 + 142 * Math.min(1, strike * 2), 612 - 44 * Math.min(1, strike * 2)); if (strike > .5) { const u = strike * 2 - 1; g.moveTo(24, 566); g.lineTo(24 + 142 * u, 566 + 50 * u); } g.stroke(); }
    if (once > 0) { g.save(); g.beginPath(); g.rect(0, 660, 600 * once, 180); g.clip(); g.font = '150px Anton'; g.fillStyle = '#d2452a'; g.translate(300, 752); g.rotate(-.04); g.letterSpacing = '14px'; g.fillText('ONCE', 0, 0); g.letterSpacing = '0px'; g.restore(); } pt.needsUpdate = true; };
  paint(0, 0, 0); const PX = 0, PY = 222, poster = add(S, new T.PlaneGeometry(90, 126, 1, 1), mat('#ffffff', { map: pt, roughness: .9 }), [PX, PY, Z + 2.5], [0, 0, -.015], { cast: false });
  const ghost = new T.Group(); S.add(ghost); add(ghost, new T.PlaneGeometry(90, 126), mat('#6f9194', { roughness: 1, transparent: true, opacity: .4 }), [PX, PY, Z + 2], [0, 0, -.015], { cast: false }); const tp = []; for (const [x, y, r] of [[-45, 62, .8], [45, 62, -.7], [-45, -62, -.8], [45, -62, .7]]) tp.push(add(S, new T.PlaneGeometry(22, 8), mat('#d8cfae', { roughness: .8 }), [PX + x, PY + y, Z + 3.4], [0, 0, r], { cast: false }));
  // folded under the short leg: the same poster, small and crumpled
  const cardT = tex(320, 220, (g) => { g.fillStyle = '#5a30b8'; g.fillRect(0, 0, 320, 220); g.fillStyle = '#ece2cb'; g.fillRect(0, 150, 320, 70); g.font = '150px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EGO', 160, 80); g.fillStyle = '#15131c'; g.font = '62px Anton'; g.fillText('UNBEATEN', 160, 188); speckle(g, 320, 220, 60, .2); g.strokeStyle = 'rgba(30,10,60,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(105, 0); g.lineTo(110, 220); g.moveTo(215, 0); g.lineTo(210, 220); g.stroke(); });
  const card = new T.Group(); S.add(card); add(card, rbox(44, 4.6, 30, 1), mat('#d8cdb4', { roughness: .9 }), [0, 2.6, 0]); add(card, rbox(44, 1.6, 30, .5), mat('#c4b797', { roughness: .9 }), [1, 5.4, 1], [0, .06, 0]); const face = add(card, new T.PlaneGeometry(46, 31.6), mat('#ffffff', { map: cardT, roughness: .85, side: T.DoubleSide }), [0, 14, 21], [-.42, 0, .03]);
  // the table: two halves on four legs, one leg too short
  const tab = new T.Group(); S.add(tab); const half = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 20, 106, 0); tab.add(g); add(g, rbox(40, 8, 62, 2), wood, [0, 0, 0]); add(g, new T.CylinderGeometry(12, 12.6, 4, 26), mat('#14161a', { roughness: .8 }), [-s * 3, 5.6, 0]); rod(g, [s * 8, 4, s * 23], [s * 8, 24, s * 23], 2.6, steel); add(g, new T.SphereGeometry(4, 14, 10), mat(s < 0 ? PUR : GOLD, { roughness: .5 }), [s * 8, 25, s * 23]); return g; });
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { const g = new T.Group(), y0 = x > 0 && z > 0 ? 6.5 : 0; g.position.set(x * 33, 0, z * 24); tab.add(g); add(g, rbox(6.5, 102 - y0, 6.5, 1.4), iron, [0, 51 + y0 / 2, 0]); return { g, x, z }; }); const rail = [-1, 1].map((x) => { const g = new T.Group(); tab.add(g); rod(g, [x * 33, 34, -24], [x * 33, 34, 24], 2.4, iron); return g; });
  const chips = Array.from({ length: 34 }, (_, i) => { const m = add(S, rbox(3 + 9 * hash(i), 2, 2 + 3 * hash(i + 2), .5), wood, [0, -50, 0]); return { m, v: [(hash(i + 5) - .5) * 420, 120 + 330 * hash(i + 6), (hash(i + 7) - .35) * 300], r: [hash(i + 8) * 14, hash(i + 9) * 14, hash(i + 10) * 14], x: (hash(i + 11) - .5) * 60 }; });
  // the tyre stack that replaces it
  const stackT = new T.Group(); S.add(stackT); for (let i = 0; i < 5; i++) { const q = tyre([1.5 * (hash(i) - .5), 10.5 + i * 20.5, 0], [Math.PI / 2, 0, 0], 1, i % 2 ? rub2 : rub); stackT.add(q); } add(stackT, rbox(76, 7, 60, 2), wood, [0, 107, 0]); for (const s of [-1, 1]) { add(stackT, new T.CylinderGeometry(12, 12.6, 4, 26), mat('#14161a', { roughness: .8 }), [s * 17, 112, 0]); rod(stackT, [s * 28, 110, s * 23], [s * 28, 130, s * 23], 2.6, steel); }
  // pulley rig: strap, wheel, plates
  const rig = new T.Group(); S.add(rig); const WX = 94, WY = 152; add(rig, rbox(11, 176, 11, 2), iron, [134, 88, -14]); add(rig, rbox(54, 6, 46, 2), iron, [128, 3, -8]); rod(rig, [134, 168, -14], [96, 160, -4], 4, iron); add(rig, new T.TorusGeometry(9, 3, 10, 26), steel, [WX, WY, 0]); add(rig, new T.CylinderGeometry(3, 3, 14, 12), steel, [WX, WY, -4], [Math.PI / 2, 0, 0]);
  const ropeM = mat('#cfa86a', { roughness: .9 }), seg = () => { const m = add(S, new T.CylinderGeometry(1.7, 1.7, 1, 10), ropeM); return (a, b) => { const p = v3(a), d = v3(b).sub(p), L = d.length(); m.position.copy(p).addScaledVector(d, .5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.visible = true; return m; }; }, r1 = seg(), r2 = seg(), rm = [S.children[S.children.length - 2], S.children[S.children.length - 1]];
  const PLX = WX + 10, plates = new T.Group(); rig.add(plates); rod(plates, [0, 0, 0], [0, 86, 0], 2, steel); const pl = Array.from({ length: 8 }, (_, i) => { const g = new T.Group(); g.position.y = 5 + i * 9.4; plates.add(g); add(g, new T.CylinderGeometry(21, 21, 8.2, 36), mat(i % 2 ? '#4b565e' : '#717f88', { roughness: .5, metalness: .25 })); add(g, new T.CylinderGeometry(21.3, 21.3, 1.6, 36), mat('#c98a35', { roughness: .6 }), [0, 0, 0], [0, 0, 0], { cast: false }); return g; });
  // paper cup
  const cup = new T.Group(); S.add(cup); add(cup, new T.CylinderGeometry(6.6, 5, 17, 22), mat('#efe9da', { roughness: .8, emissive: new T.Color('#efe9da'), emissiveIntensity: .12 })); add(cup, new T.CylinderGeometry(6.35, 5.6, 6, 22), mat(GOLD, { roughness: .7 }), [0, 0, 0]); add(cup, new T.CylinderGeometry(7.1, 7.1, 2, 22), mat('#f6f3ea'), [0, 9, 0]); rod(cup, [1, 9, 0], [4, 23, 0], 1, mat('#d2452a'));
  const pen = add(S, new T.CylinderGeometry(2.2, 2.2, 17, 12), mat('#d2452a', { roughness: .5 }), [0, 0, 0]);
  const phones = Array.from({ length: 6 }, () => add(S, rbox(9, 17, 1.6, .7), new T.MeshBasicMaterial({ color: '#cfe8ff' }), [0, -50, 0], [0, 0, 0], { cast: false }));
  // light: one warm lamp, cool fill, orange rim from the street; a strip light joins in when the crowd is there
  S.add(new T.HemisphereLight('#4f8f9e', '#1a120c', .8)); const moon = new T.DirectionalLight('#7fb4c4', .7); moon.position.set(-420, 420, 520); S.add(moon);
  rod(S, [0, 900, 0], [0, 412, 0], 1.6, iron); add(S, new T.CylinderGeometry(10, 42, 26, 36, 1, true), mat('#2f6a58', { roughness: .4, side: T.DoubleSide }), [0, 402, 0], [0, 0, 0], { cast: false }); add(S, new T.CylinderGeometry(10, 10, 16, 18), iron, [0, 420, 0]); const bulb = add(S, new T.SphereGeometry(10, 18, 12), new T.MeshBasicMaterial({ color: '#fff0cc' }), [0, 390, 0], [0, 0, 0], { cast: false });
  const lamp = key(S, { pos: [0, 386, 0], at: [0, 0, 6], color: '#ffc682', power: 9.6, angle: .78, soft: .75, size: 1536 }), cone = beam(S, { pos: [0, 390, 0], at: [0, 0, 0], r0: 24, r1: 240, color: '#ffbd73', a: .26 }), glow = new T.PointLight('#ffb870', 9e4, 900, 2); glow.position.set(0, 230, 60); S.add(glow);
  const front = key(S, { pos: [-170, 430, 430], at: [0, 70, 0], color: '#ffe0b0', power: 11, angle: .62, soft: .8, size: 1024 }), rim = new T.SpotLight('#ff8a3a', 1.6e6, 0, .7, .8, 2); rim.position.set(260, 210, -420); rim.target.position.set(0, 80, 0); S.add(rim, rim.target); const rim2 = new T.SpotLight('#4fc0c8', 7e5, 0, .7, .8, 2); rim2.position.set(-330, 300, -200); rim2.target.position.set(0, 100, 0); S.add(rim2, rim2.target);
  const motes = dust(S, [-200, 10, -130, 200, 330, 160], 130);
  return { scene: S, exposure: 1.02, Z, PX, PY, update(t, st, bodies) {
    const { party = 0, wob = 0, wallPoster = 0, cardX = null, cardY = 0, cardZ = 0, table = 1, brk = -1, tyres = 0, rigOn = 0, n = 8, hand = null, snap = -1, cupP = null, cupR = [0, 0, 0], strike = 0, once = 0, crease = 0, penP = null, ph = [] } = st;
    const f = .97 + .03 * Math.sin(t * 27) * Math.sin(t * 6); lamp.intensity = 9.6e5 * f; glow.intensity = 9e4 * f; front.intensity = 1e5 * (party ? 11 : 1.6); bulb.material.color.setRGB(1.05 * f, .95 * f, .8 * f); cone.material.uniforms.a.value = .26 * f * (party ? .6 : 1);
    poster.visible = !!wallPoster; tp.forEach((q, i) => { q.visible = true; }); paint(strike, once, crease); card.visible = cardX !== null; if (cardX !== null) card.position.set(cardX, cardY, 24 + cardZ); tab.visible = !!table; stackT.visible = !!tyres;
    tab.rotation.z = -wob; const u = brk, fall = (h, d = 0) => Math.max(0, h - 420 * Math.max(0, u - d) - 620 * Math.max(0, u - d) ** 2);
    half.forEach((g, i) => { const s = i ? 1 : -1; if (u < 0) { g.position.set(s * 20, 106, 0); g.rotation.set(0, 0, 0); return; } const y = fall(100, i * .03), k = 1 - y / 100, b = Math.max(0, u - .24 - i * .03), bo = y === 0 ? 5 * Math.exp(-b * 7) * Math.abs(Math.sin(b * 16)) : 0; g.position.set(s * (20 + 16 * k), 9 + y + bo + 7 * k, -6 * k * (i ? 1 : -1)); g.rotation.set(.1 * k * s, .28 * k * s, s * (.95 * Math.sin(Math.min(1, k * 1.0) * Math.PI) * .8 + .16 * k)); });
    legs.forEach(({ g, x, z }, i) => { if (u < 0) { g.rotation.set(0, 0, 0); g.position.y = 0; return; } const k = clamp((u - .02 * i) / .42) ** 2; g.rotation.set(z * k * .62, 0, -x * k * 1.5); g.position.y = 3.2 * k; }); rail.forEach((g) => { g.visible = u < 0; });
    chips.forEach(({ m, v, r, x }) => { if (u < 0) { m.position.y = -50; m.visible = false; return; } m.visible = true; const y = 108 + v[1] * u - 545 * u * u, T0 = (v[1] + Math.sqrt(v[1] ** 2 + 4 * 545 * 106)) / 1090, w = Math.min(u, T0); m.position.set(x + v[0] * w, Math.max(2, y), v[2] * w); m.rotation.set(r[0] * w, r[1] * w, y > 2 ? r[2] * w : 0); });
    rig.visible = !!rigOn; rm.forEach((q) => { q.visible = false; });
    if (rigOn && hand) { pl.forEach((q, i) => { q.visible = i < n; }); const d0 = Math.hypot(curl(48)[0] - WX, curl(48)[1] - WY), lift = snap < 0 ? Math.max(0, Math.hypot(hand[0] - WX, hand[1] - WY) - d0) : 0; plates.position.set(PLX, 3 + (n > 7 && snap < 0 && st.stuck ? .8 * Math.max(0, Math.sin(t * 40)) * st.stuck : lift) , 0); const top = [PLX, 86 + plates.position.y, 0]; if (snap < 0) r1(hand, [WX - 2, WY + 10, 0]); else { const a = 1.5 * Math.exp(-snap * 2.6) * Math.cos(snap * 9); r1([WX - 8, WY + 6, 0], [WX - 8 - 60 * Math.sin(a), WY + 6 - 60 * Math.cos(a), 0]); } r2([PLX, WY + 2, 0], top); }
    cup.visible = !!cupP; if (cupP) { cup.position.set(...cupP); cup.rotation.set(...cupR); } pen.visible = !!penP; if (penP) { const a = v3(penP[0]), d = v3(penP[1]).sub(a); pen.position.copy(a).addScaledVector(d, .5); pen.scale.set(1, d.length() / 17, 1); pen.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
    phones.forEach((q, i) => { const b = ph[i] !== undefined && bodies[ph[i]]; q.visible = !!b; if (b) { const h = b.arms[0][2]; q.position.set(h[0], h[1] + 8, h[2] + 3); q.rotation.set(0, .3 * (i % 3 - 1), 0); } }); motes(t);
  } };
})();

// ---- the crowd: dim figures standing round the table ----
const SPOT = [[-196, -96, 0], [-142, -142, -40], [-104, -104, -62], [-66, -164, -76], [62, -160, -104], [106, -108, -118], [150, -150, -140], [186, -100, 180]];
const CG = ['#3f5f6b', '#4a5670', '#52606a', '#3a5a66', '#5a5f72', '#456470', '#4f5a6c', '#3f5866'];
const crowd = (id, a, b, roars, more = []) => [...SPOT, ...more].map(([x, z, face], i) => { const phone = i % 3 === 1, acts = [[a, phone ? 'crowdP' : 'crowdA', { face }]]; if (!phone) roars.forEach(([r0, r1]) => { acts.push([r0 + .06 + .16 * hash(i + r0), 'roar', { face, s: .05 }], [r1 + .2 * hash(i), 'crowdA', { face, s: .1 }]); }); return { who: 'c' + i, extra: 1, col: CG[i % 8], c: { x: [[a, x], [b, x]], z: [[a, z], [b, z]], acts } }; });
const PH = (n0) => [1, 4, 7].map((i) => i + n0);
const C1 = crowd(1, 0, 3.6, [[1.62, 3.6]]), C2 = crowd(2, 3.6, 7.4, [[5.75, 7.4]]).filter((q, i) => i !== 6), C7 = crowd(7, 19.8, 27.6, [[21.6, 22.4], [25.0, 27.6]]);

// ---- performances ----
const still = (a, x, act = 'lock', dir = 1, o = {}) => ({ x: [[a, x]], acts: [[a, act, { dir, ...o }]] });
const E1 = { x: [[0, -65], [1.6, -65], [1.75, -58], [3.6, -60]], acts: [[0, 'lock']] }, T1 = { x: [[0, 65]], acts: [[0, 'lock', { dir: -1 }]] };
const T2 = { x: [[3.6, 106], [5.4, 98]], z: [[3.6, 26]], acts: [[3.6, 'fixit', { dir: -1 }]] }, E2 = { x: [[3.6, -57]], z: [[3.6, -58]], acts: [[3.6, 'slump']] };
const SN = 10.15, E3 = { x: [[7.4, -65], [SN, -65], [SN + .25, -74], [SN + .7, -84]], acts: [[7.4, 'lock'], [8.95, 'strain'], [SN + .01, 'hit'], [SN + .22, 'down', { face: 32, s: .12 }]] };
const E4 = still(11.8, -65), E5 = still(14.4, -65), E6 = still(17.9, -65);
const T5 = { x: [[14.4, 252], [15.9, 160], [17.9, 160]], z: [[14.4, -318], [15.9, -308], [17.9, -308]], acts: [[14.4, 'stroll', { face: 180 }], [15.9, 'stand', { face: 196, s: .1 }]] };
const BR = 25, E7 = { x: [[19.8, -65], [24.9, -65], [25.2, -56], [26, -62]], acts: [[19.8, 'lock'], [21.45, 'strain'], [25.1, 'loom', { s: .1 }]] };
const T7 = { x: [[19.8, 65], [25.05, 65], [25.3, 74], [25.9, 84]], acts: [[19.8, 'lock', { dir: -1 }], [22.7, 'strain', { dir: -1 }], [25.05, 'hit', { dir: -1 }], [25.28, 'down', { face: 212, s: .12 }], [26.7, 'prop', { face: 212, s: .16 }]] };
const E8 = { x: [[27.7, -64], [28.8, -62], [29.9, -42], [30.5, -50]], z: [[27.7, -196]], acts: [[27.7, 'write', { face: 28 }]] };
const E9 = still(31, -65), T9 = still(31, 65, 'lock', -1);

// curls: elbow angle over time, + = towards the pulley
const rep = (ts, up, hold, dn) => (t) => ts.reduce((p, a) => { const u = t - a; return u < 0 || u > up + hold + dn ? p : lerp(48, -26, u < up ? ease(u / up) : u < up + hold ? 1 : 1 - ease((u - up - hold) / dn)); }, 48);
const c4 = rep([12.05, 13.15], .5, .12, .42), c5 = rep([14.55, 15.6, 16.65], .42, .12, .42), c6 = rep([17.98, 18.56, 19.14], .22, .1, .24);
function train(c, t, phi) { const b = bodyAt(c, t), k = (48 - phi) / 74, h = curl(phi); sway(b, -9 * k, 2 * k, 0); b.arms[0] = [b.arms[0][0], [-18, ELB, 0], h]; peg(b, -1); return b; }

export const SHOTS = [['pin', 0, 'pinned in a second'], ['fix', 3.6, 'the poster fixes the table'], ['n1', 7.4, 'night 1'], ['n9', 11.8, 'night 9'], ['n23', 14.4, 'night 23, he walks by'], ['n60', 17.9, 'night 60'], ['re', 19.8, 'rematch'], ['drop', 25, 'table breaks'], ['mark', 27.7, 'the marker'], ['end', 31, 'night 61 + end card']];
export const SAY = [['EGO', .12, 1.5, 'Nobody beats me.'], ['TALENT', 2.35, 3.5, "That's it?"], ['TALENT', 5.95, 7.3, 'There. Useful.'], ['EGO', 7.95, 8.9, 'Easy.'], ['EGO', 10.75, 11.75, 'Sh!t.'], ['EGO', 12.5, 14.3, 'Shut the f#ck up. Pull.'], ['TALENT', 16.25, 17.7, 'Still a loser?'], ['TALENT', 19.95, 21.3, "Where's the big mouth, a$shole?"], ['TALENT', 23.0, 24.4, 'What the f#ck?'], ['EGO', 26.35, 27.7, 'Loud enough?'], ['TALENT', 31.2, 32.2, 'Again.']];
export const CUES = [{ t: .3, type: 'grab', gain: .7 }, { t: 1.52, type: 'whoosh' }, { t: 1.64, type: 'crack' }, { t: 1.64, type: 'boom', gain: .8 }, { t: 1.9, type: 'laugh', gain: .8 },
  { t: 3.8, type: 'click' }, { t: 4.15, type: 'click', gain: .8 }, { t: 4.5, type: 'click' }, { t: 4.85, type: 'click', gain: .8 }, { t: 5.0, type: 'slide', dur: .5 }, { t: 5.5, type: 'thud', gain: .9 }, { t: 6.1, type: 'laugh', gain: .9 },
  { t: 7.4, type: 'boom', gain: .5 }, { t: 9, type: 'grab' }, { t: 9.5, type: 'grab' }, { t: SN, type: 'crack' }, { t: SN + .05, type: 'whoosh' }, { t: SN + .55, type: 'thud' }, { t: 11.8, type: 'whoosh', gain: .6 },
  { t: 12.1, type: 'grab', gain: .6 }, { t: 13.05, type: 'thud', gain: .5 }, { t: 14.15, type: 'thud', gain: .5 }, { t: 15.5, type: 'thud', gain: .55 }, { t: 16.55, type: 'thud', gain: .55 }, { t: 17.6, type: 'thud', gain: .55 }, { t: 17.9, type: 'whoosh', gain: .7 }, { t: 18.54, type: 'thud', gain: .8 }, { t: 19.12, type: 'thud', gain: .8 }, { t: 19.7, type: 'thud', gain: .8 },
  { t: 19.8, type: 'boom', gain: .6 }, { t: 21.4, type: 'whoosh' }, { t: 21.52, type: 'thud' }, { t: 22.0, type: 'heart' }, { t: 22.6, type: 'heart' }, { t: 23.1, type: 'heart' }, { t: 23.55, type: 'splash', gain: .6 }, { t: 23.6, type: 'heart' }, { t: 24.05, type: 'heart' }, { t: 24.45, type: 'heart' },
  { t: 24.86, type: 'whoosh' }, { t: BR, type: 'crack' }, { t: BR, type: 'boom' }, { t: BR + .27, type: 'thud' }, { t: BR + .7, type: 'thud', gain: .8 }, { t: 28.1, type: 'slide', dur: .3 }, { t: 28.5, type: 'slide', dur: .3 }, { t: 29.15, type: 'slide', dur: .6 }, { t: 31, type: 'grab', gain: .8 }, { t: 32.5, type: 'boom', gain: .5 }, { t: 33.4, type: 'boom', gain: .6 }];

const flash = (g, k) => { if (k > .02) { g.fillStyle = `rgba(255,240,215,${k})`; g.fillRect(0, 0, 1080, 1920); } };
export function draw(g, t) {
  const e = (ks) => keys(ks, t, ease), EG = (c, body, o) => ({ who: 'E', tag: 'EGO', glove: PUR, c, body, ...o }), TA = (c, body, o) => ({ who: 'T', tag: 'TALENT', glove: GOLD, c, body, ...o });
  if (t < 3.6) {                                                        // pinned
    const q = t < 1.5 ? -.12 * ease((t - .2) / .8) + .025 * Math.sin(t * 19) : lerp(-.12, 1, clamp((t - 1.52) / .12) ** 1.6), h = t > 1.64 ? Math.exp(-(t - 1.64) * 6) : 0, hang = ease((t - 1.64) / .4) * (t > 1.64 ? 1 : 0);
    const E = peg(grip(bodyAt(E1, t), -1, q), -1); sway(E, 0, -5 * hang, 5 * hang); E.arms[0][2] = [-8, clasp(q)[1], clasp(q)[2]]; const A = cupAt(grip(bodyAt(T1, t), 1, q)), cp = A.arms[1][2];
    const cam = { pos: [e([[0, 230], [1.5, 170], [3.6, -170]]), e([[0, 200], [1.5, 190], [3.6, 212]]), e([[0, 780], [1.5, 740], [1.9, 790], [3.6, 820]])], at: [0, e([[0, 178], [1.5, 170], [3.6, 178]]), 0], fov: 32, shake: 6 * h };
    const b = shoot(g, t, G, { cam, cast: [EG(E1, E), TA(T1, A), ...C1], state: { party: 1, wallPoster: 1, wob: .035 * h * Math.sin(t * 40), cupP: [cp[0] - 3, cp[1] + 6, cp[2] + 3], ph: PH(2) }, grade: ['#ffab5e', '#123a4a'] });
    impact(g, clasp(1), (t - 1.64) / .45); flash(g, t > 1.64 ? .6 * Math.exp(-(t - 1.64) * 14) : 0); say(g, b[0], 'Nobody beats me.', t, .12, 1.5, { s: 62 }); say(g, b[1], "That's it?", t, 2.35, 3.5, { s: 66 });
    small_(g, 'YOU LOST IN', t, 1.8, 3.52); big(g, 'ONE SECOND.', t, 1.84, 3.52, { y: 385, s: 170 });
  } else if (t < 7.4) {                                                 // the poster
    const x = e([[3.6, 58], [4.7, 36], [5.0, 34]]), cy = e([[3.6, 62], [4.3, 50], [4.9, 0]]), cz = e([[4.95, 24], [5.25, 26], [5.5, 0]]), wob = t < 5.5 ? .05 * Math.sin((t - 3.6) * 9) : 0, h = t > 5.5 ? Math.exp(-(t - 5.5) * 8) : 0, A = bodyAt(T2, t), kh = 1 - ease((t - 5.75) / .5);
    reach(A, 1, [x + 6, 13 + cy, 44 + cz], [.5, 1, .3], kh); reach(A, 0, [66, 66, 14], [1, .6, -.3], .0);
    const cam = { pos: [e([[3.6, 150], [7.4, 40]]), e([[3.6, 58], [7.4, 74]]), e([[3.6, 720], [5.5, 690], [7.4, 730]])], at: [e([[3.6, 44], [7.4, 44]]), e([[3.6, 112], [7.4, 118]]), 0], fov: 36, shake: 2.5 * h };
    const b = shoot(g, t, G, { cam, cast: [EG(E2), TA(T2, A), ...C2], state: { party: 1, cardX: x, cardY: cy, cardZ: cz, wob, ph: [3, 6] }, grade: ['#ffab5e', '#123a4a'] });
    say(g, b[1], 'There. Useful.', t, 5.95, 7.3, { s: 62 }); small_(g, 'HE FIXED THE TABLE', t, 3.75, 7.3); big(g, 'WITH YOUR POSTER.', t, 3.85, 7.3, { y: 380, s: 150 });
  } else if (t < 11.8) {                                                // night 1
    const pull = Math.max(ease((t - 9) / .12) * (1 - ease((t - 9.25) / .2)), ease((t - 9.5) / .15)) * (t < SN ? 1 : 0), phi = 48 - 7 * pull + (pull > .5 ? 1.2 * Math.sin(t * 45) : 0), sn = t - SN, b0 = sn < 0 ? train(E3, t, phi) : bodyAt(E3, t);
    if (sn < 0) sway(b0, -7 * pull, -2 * pull, 0); else { const k = 1 - ease(sn / .16); if (k > 0) { const w = curl(phi); b0.arms[0] = [b0.arms[0][0], V(b0.arms[0][1]).lerp(V([-18, ELB, 0]), k).toArray(), V(b0.arms[0][2]).lerp(V(w), k).toArray()]; peg(b0, -1, k); } }
    const cam = { pos: [e([[7.4, 210], [10.1, 90], [11.8, -40]]), e([[7.4, 150], [10.1, 120], [10.8, 96], [11.8, 92]]), e([[7.4, 900], [10.1, 830], [10.7, 860], [11.8, 840]])], at: [e([[7.4, 18], [10.1, 6], [10.42, -64], [10.75, -76], [11.8, -78]]), e([[7.4, 152], [10.1, 146], [11.8, 128]]), 0], fov: 33, shake: 1.2 * pull + (sn > 0 ? 4 * Math.exp(-sn * 7) + 5 * (sn > .5 ? Math.exp(-(sn - .5) * 8) : 0) : 0) };
    const [b] = shoot(g, t, G, { cam, cast: [EG(E3, b0)], state: { cardX: 34, rigOn: 1, n: 8, hand: b0.arms[0][2], snap: sn, stuck: pull } });
    say(g, b, 'Easy.', t, 7.95, 8.9, { s: 66 }); say(g, b, 'Sh!t.', t, 10.75, 11.72, { s: 84 }); small_(g, 'NIGHT', t, 7.5, 10); big(g, '1', t, 7.54, 10, { y: 408, s: 190 });
  } else if (t < 14.4) {                                                // night 9
    const phi = c4(t), b0 = train(E4, t, phi), cam = { pos: [e([[11.8, -250], [14.4, -170]]), e([[11.8, 190], [14.4, 170]]), e([[11.8, 780], [14.4, 730]])], at: [e([[11.8, 14], [14.4, 10]]), 146, 0], fov: 34 };
    const [b] = shoot(g, t, G, { cam, cast: [EG(E4, b0)], state: { cardX: 34, rigOn: 1, n: 2, hand: b0.arms[0][2] } });
    say(g, b, 'Shut the f#ck up. Pull.', t, 12.5, 14.3, { s: 62 }); small_(g, 'NIGHT', t, 11.86, 14.3); big(g, '9', t, 11.9, 14.3, { y: 408, s: 190 });
  } else if (t < 17.9) {                                                // night 23: he walks by
    const phi = c5(t), b0 = train(E5, t, phi), A = cupAt(bodyAt(T5, t)), cp = A.arms[1][2];
    const cam = { pos: [e([[14.4, -150], [17.9, -230]]), e([[14.4, 150], [17.9, 140]]), e([[14.4, 820], [17.9, 800]])], at: [e([[14.4, 26], [17.9, 14]]), e([[14.4, 150], [17.9, 144]]), 0], fov: 36 };
    const b = shoot(g, t, G, { cam, cast: [EG(E5, b0), TA(T5, A, { tagK: ease((t - 14.5) / .3) })], state: { cardX: 34, rigOn: 1, n: 5, hand: b0.arms[0][2], cupP: [cp[0] - 3, cp[1] + 6, cp[2] + 3] } });
    say(g, b[1], 'Still a loser?', t, 16.25, 17.75, { s: 60 }); small_(g, 'NIGHT', t, 14.46, 15.95); big(g, '23', t, 14.5, 15.95, { y: 408, s: 190 }); big(g, "YOU DIDN'T ANSWER.", t, 16.75, 17.82, { y: 390, s: 150 });
  } else if (t < 19.8) {                                                // night 60
    const phi = c6(t), b0 = train(E6, t, phi), h = [18.54, 19.12, 19.7].reduce((s, q) => t > q ? Math.exp(-(t - q) * 9) : s, 0), cam = { pos: [e([[17.9, 250], [19.8, 60]]), e([[17.9, 60], [19.8, 78]]), e([[17.9, 760], [19.8, 730]])], at: [16, 156, 0], fov: 37, shake: 2 * h };
    shoot(g, t, G, { cam, cast: [EG(E6, b0)], state: { cardX: 34, rigOn: 1, n: 8, hand: b0.arms[0][2] } });
    small_(g, 'NIGHT', t, 17.94, 19.76); big(g, '60', t, 17.96, 19.76, { y: 408, s: 190, col: AMB });
  } else if (t < 27.7) {                                                // the rematch
    const u = t - BR, q = t < 21.4 ? .02 * Math.sin(t * 6) : t < 24.84 ? e([[21.4, 0], [21.52, .8], [22.7, .8], [23.5, .52], [24.1, .2], [24.6, -.22], [24.84, -.12]]) + (t > 21.52 ? .014 * Math.sin(t * 50) : 0) : lerp(-.12, -1, clamp((t - 24.84) / .16) ** 1.7);
    const kE = 1 - ease((u - .16) / .4), kT = 1 - ease((u - .03) / .14), dr = u > 0 ? 52 * ease(u / .2) : 0, h1 = t > 21.52 ? Math.exp(-(t - 21.52) * 6) : 0, h = u > 0 ? Math.exp(-u * 4) : 0, slow = ease((t - 21.6) / .5) * (u < 0 ? 1 : 0);
    const E = bodyAt(E7, t), A = bodyAt(T7, t); if (kE > 0) { grip(E, -1, q, kE, dr); peg(E, -1, u > 0 ? kE * 0 : 1); } if (kT > 0) grip(A, 1, q, kT, dr); const kc = 1 - ease((t - 23.15) / .16); if (kc > 0) cupAt(A, kc); if (kc < 1 && u < 0) peg(A, 1, ease((t - 23.3) / .25)); const cd = t - 23.18, rest = cupAt(bodyAt(T7, 23.17)).arms[1][2], cp = cd < 0 ? A.arms[1][2] : null;
    const fy = cd > 0 ? Math.max(6, rest[1] + 6 - 545 * cd * cd) : 0, cupP = cd < 0 ? [cp[0] - 3, cp[1] + 6, cp[2] + 3] : [rest[0] - 3 + 60 * Math.min(cd, .45), fy, rest[2] + 3 + 50 * Math.min(cd, .45)], cupR = cd < 0 ? [0, 0, 0] : [Math.PI / 2 * clamp(cd / .42), 0, -.7 * clamp(cd / .42)];
    const cam = { pos: [e([[19.8, 180], [21.4, 90], [22.6, -130], [24.8, 40], [25, 60], [27.7, -60]]), e([[19.8, 176], [21.4, 190], [22.6, 206], [24.8, 196], [25.1, 190], [27.7, 140]]), e([[19.8, 800], [21.4, 760], [22.6, 780], [24.7, 750], [25, 770], [25.35, 975], [27.7, 950]])], at: [e([[19.8, 0], [25.0, 0], [25.3, 38], [26.6, 37], [27.7, 28]]), e([[19.8, 158], [22.6, 146], [24.8, 146], [25.5, 136], [27.7, 134]]), 0], fov: 33, shake: 4 * h1 + 11 * h + (slow ? .8 : 0), roll: .04 * slow * Math.sin((t - 21.6) * .9) };
    const b = shoot(g, t, G, { cam, cast: [EG(E7, E), TA(T7, A), ...C7], state: { party: 1, cardX: 34, brk: u, cupP, cupR, exposure: 1 - .28 * slow, wob: .02 * h1 * Math.sin(t * 40), ph: PH(2) }, grade: ['#ffab5e', '#123a4a'] });
    impact(g, clasp(.8), (t - 21.52) / .35); impact(g, [0, 112, -20], u / .6); impact(g, [10, 40, 10], (u - .12) / .6); flash(g, u > 0 ? .9 * Math.exp(-u * 11) : 0);
    say(g, b[1], "Where's the big mouth, a$shole?", t, 19.95, 21.35, { s: 56 }); say(g, b[1], 'What the f#ck?', t, 23.0, 24.4, { s: 64 }); say(g, b[0], 'Loud enough?', t, 26.35, 27.68, { s: 76 });
    big(g, 'NOT THIS TIME.', t, 21.7, 24.6, { y: 370, s: 150 }); if (u > .12) { small_(g, 'HE FIXED IT.', t, 25.2, 26.35); big(g, 'YOU BROKE IT.', t, 25.24, 26.35, { y: 385, s: 170, col: AMB }); }
  } else if (t < 31) {                                                  // UNBEATEN → BEATEN ONCE
    const st = clamp((t - 28.1) / .28) * .5 + clamp((t - 28.5) / .28) * .5, on = clamp((t - 29.15) / .75), W = (px, py) => [G.PX + (px / 600 - .5) * 90, G.PY + (.5 - py / 840) * 126, G.Z + 6], path = (s) => t < 28.1 ? W(22, 612) : st < .5 ? W(22 + 284 * st, 612 - 88 * st) : t < 28.5 ? W(164, 568) : st < 1 ? W(24 + 284 * (st - .5), 566 + 100 * (st - .5)) : on < 1 ? W(lerp(166, 120, ease((t - 28.78) / .3)) + 370 * on, 740 + (on > 0 ? 34 * Math.sin(on * 26) : 0)) : W(500, 780);
    const B = bodyAt(E8, t), p = path(), k = ease((t - 27.6) / .3) * (1 - ease((t - 30.0) / .5)); reach(B, 0, [p[0] - 9, p[1] - 12, p[2] + 12], [-.2, -1, .5], k); const w = B.arms[0][2];
    const cam = { pos: [e([[27.7, 60], [31, 10]]), e([[27.7, 196], [31, 202]]), e([[27.7, 300], [29.9, 225], [31, 215]])], at: [e([[27.7, -20], [31, -20]]), e([[27.7, 196], [31, 206]]), G.Z], fov: 34 };
    shoot(g, t, G, { cam, cast: [EG(E8, B, { tagK: 1 - ease((t - 28.2) / .4) })], state: { table: 0, wallPoster: 1, crease: 1, strike: st, once: on, penP: [w, [p[0], p[1], p[2] - 5]] } });
  } else {                                                              // night 61
    const dim = ease((t - 32.1) / .6), q = .1 * Math.sin(t * 1.1) + .012 * Math.sin(t * 30), E = peg(grip(bodyAt(E9, t), -1, q), -1), A = peg(grip(bodyAt(T9, t), 1, q), 1);
    const cam = { pos: [e([[31, -380], [32.4, -350], [37.6, -290]]), e([[31, 130], [37.6, 150]]), e([[31, 760], [37.6, 900]])], at: [0, e([[31, 142], [32.2, 146], [33, 226], [37.6, 230]]), 0], fov: 33 };
    const b = shoot(g, t, G, { cam, cast: [EG(E9, E, { tagK: 1 - dim }), TA(T9, A, { tagK: 1 - dim })], state: { table: 0, tyres: 1, wallPoster: 1, crease: 1, strike: 1, once: 1, exposure: 1 - .55 * dim } });
    say(g, b[1], 'Again.', t, 31.2, 32.2, { s: 70 }); small_(g, 'NIGHT', t, 31.05, 32.25); big(g, '61', t, 31.08, 32.25, { y: 408, s: 190, col: AMB });
    closing(g, t, [['TALENT NEVER TRAINED.', 380, 130, '#f6f3ea', 32.5], ['YOU SHUT UP AND DID.', 540, 140, AMB, 33.4]], ['Which loss still stings?', 34.5], DUR);
  }
}
