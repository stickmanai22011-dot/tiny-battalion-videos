// MindsetAfterHours: The Seat. TALENT vs DISCIPLINE, deadlift. Dad walks out when the bar doesn't move. Discipline keeps an empty chair under the lamp for 130 nights.
import { keys, clamp, lerp, ease, hash } from '../src/rig.js';
import { T, shoot, say, big, small_, impact, closing, add, rbox, tex, speckle, rod, key, beam, dust, mat, v3, grab, crowd } from '../src/stage.js';
import { ACT, P, osc } from '../src/moves.js';
import { bodyAt, L } from '../src/body.js';
export const FORMAT = 'film', FPS = 60, DUR = 37.4, SONG = { file: 'funk', drop: 23, songDrop: 23.25 };
const R = Math.PI / 180, S_ = (a) => Math.sin(a * R), C_ = (a) => Math.cos(a * R);
// ---- the lift: k 0 = hands on the bar, 1 = locked out ----
const dl = (k) => P(lerp(56, -5, ease(k)), [lerp(79, 4, ease(clamp(k * 1.15))), lerp(75, -3, ease(clamp(k * 1.15)))], [lerp(94, 5, ease(clamp(k * 1.25))), lerp(90, 5, ease(clamp(k * 1.25)))], [lerp(-14, 4, k), lerp(-14, 4, k)], [4, 4], { nod: lerp(-40, -6, k), tw: 0, hz: 1.3 });
ACT.dl = (tl, d) => dl(d);
ACT.lose = (tl, d, t) => P(14, [6, -6], [6, 7], [12, 4], [16, 14], { nod: 34 + osc(t, .3, 2), hz: 1 });
ACT.scroll = (tl, d, t) => P(10, [88, 82], [84, 80], [38, 26], [84, 92], { nod: 30 + osc(t, .4, 3), anchor: 'bench', hz: .4 });
const footU = (k) => { const p = dl(k); return (S_(p.th[0]) * L.thigh + S_(p.th[0] - p.kn[0]) * L.shin + S_(p.th[1]) * L.thigh + S_(p.th[1] - p.kn[1]) * L.shin) / 2; };
function lifter(face, foot, kk, t0, t1, more = []) { const x = [], z = [], d = []; for (let t = t0; t <= t1 + .001; t += 1 / 20) { const k = kk(t), u = footU(k); x.push([t, foot[0] - C_(face) * u]); z.push([t, foot[1] + S_(face) * u]); d.push([t, k]); } return { x, z, d, acts: [[t0, 'dl', { face, s: .03 }], ...more] }; }
const FACE = -52, FOOT = [0, 0], fwd = [C_(FACE), -S_(FACE)], lat = [S_(FACE), C_(FACE)];
// put the bar where the arms can hold it, then put the hands on the bar
function hold(b, bar, held = 1) { const s = b.arms[0][0].map((v, i) => (v + b.arms[1][0][i]) / 2), px = FOOT[0] + fwd[0] * 5, pz = FOOT[1] + fwd[1] * 5, dx = Math.hypot(s[0] - px, s[2] - pz), y = Math.max(22, s[1] - Math.sqrt(Math.max(60, 62.5 ** 2 - dx * dx - 200))); if (held) { bar.y = y; for (const i of [0, 1]) { const q = i ? -1 : 1; grab(b, i, [px + lat[0] * 19 * q, y, pz + lat[1] * 19 * q], [fwd[0] * -.3, -.2, fwd[1] * -.3]); } } return b; }

// ---- the school hall: a stage, a green curtain, one lamp ----
function hall() {
  const S = new T.Scene(); S.background = new T.Color('#050a0c'); S.fog = new T.Fog('#071012', 800, 2300);
  const wood = tex(1024, 1024, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(${26 + 5 * hash(i)},${38 + 8 * hash(i + 3)}%,${25 + 8 * hash(i + 7)}%)`; g.fillRect(i * 64, 0, 62, 1024); g.strokeStyle = 'rgba(0,0,0,.14)'; for (let k = 0; k < 7; k++) { g.beginPath(); const x = i * 64 + 6 + 50 * hash(i * 9 + k); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 340, x - 6, 680, x + 3, 1024); g.stroke(); } } speckle(g, 1024, 1024, 900, .12); }, { rep: [3, 3] });
  add(S, new T.PlaneGeometry(2600, 2200), mat('#ffffff', { map: wood, roughness: .5 }), [0, 0, 300], [-Math.PI / 2, 0, 0], { cast: false });
  const cg = new T.PlaneGeometry(1700, 900, 260, 1), a = cg.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 17 * Math.sin(a.getX(i) * .115) + 7 * Math.sin(a.getX(i) * .047 + 1)); cg.computeVertexNormals(); add(S, cg, mat('#0f5a4c', { roughness: .8 }), [0, 440, -260], [0, 0, 0], { cast: false });
  add(S, rbox(1700, 70, 30, 6), mat('#0b3f36', { roughness: .8 }), [0, 640, -225]);
  const rubber = mat('#1b1f25', { roughness: .85 }), iron = mat('#262a32', { roughness: .42, metalness: .65 }), steel = mat('#aab2c0', { roughness: .3, metalness: .85 });
  const plat = new T.Group(); plat.rotation.y = FACE * R; S.add(plat); add(plat, rbox(170, 7, 250, 2), rubber, [0, 1, 0]); add(plat, rbox(166, 2, 90, 1), mat('#b07b46', { roughness: .5 }), [0, 5, 0]);
  // the bar
  const bar = new T.Group(); bar.rotation.y = FACE * R; S.add(bar); add(bar, new T.CylinderGeometry(1.5, 1.5, 190, 12), steel, [0, 0, 0], [Math.PI / 2, 0, 0]); const pl = []; for (const s of [-1, 1]) { add(bar, new T.CylinderGeometry(3.4, 3.4, 5, 16), steel, [0, 0, s * 47], [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) { const g = new T.Group(); g.position.z = s * (53 + i * 7.4); const m = mat(i === 0 ? '#b8301f' : '#23262d', { roughness: .45 }); add(g, new T.CylinderGeometry(22, 22, 6, 40), m, [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, new T.TorusGeometry(15, 1.3, 8, 36), mat('#0d0f13', { roughness: .5 }), [0, 0, s * 3.2]); add(g, new T.CylinderGeometry(5, 5, 6.8, 20), steel, [0, 0, 0], [Math.PI / 2, 0, 0]); bar.add(g); pl.push([g, i]); } }
  // the chair
  const ch = new T.Group(); ch.position.set(118, 0, 118); ch.rotation.y = Math.PI * .72; S.add(ch); const seatM = mat('#c9b48a', { roughness: .6 }); add(ch, rbox(38, 4, 38, 2), seatM, [0, 43, 0]); add(ch, rbox(4, 22, 36, 2), seatM, [-20, 82, 0], [0, 0, .12]); for (const [x, z] of [[-17, -16], [-17, 16], [17, -16], [17, 16]]) rod(ch, [x, 42, z], [x * 1.12, 0, z * 1.05], 1.5, iron); for (const z of [-16, 16]) rod(ch, [-17, 42, z], [-23, 94, z], 1.5, iron);
  const tag = add(ch, new T.PlaneGeometry(29, 15.6), mat('#ffffff', { map: tex(200, 110, (g) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 200, 110); g.fillStyle = '#8c2a1c'; g.font = '800 76px BC'; g.textAlign = 'center'; g.fillText('DAD', 100, 82); }), emissive: '#ffffff', emissiveIntensity: .05 }), [-23.4, 82, 0], [0, -Math.PI / 2, 0]);
  // other seats at the back, a chalk bowl
  add(S, new T.CylinderGeometry(15, 11, 9, 24), iron, [-132, 34, -20]); add(S, new T.CylinderGeometry(3, 7, 30, 16), iron, [-132, 15, -20]); add(S, new T.SphereGeometry(12, 20, 8, 0, 7, 0, 1.2), mat('#f2efe6', { roughness: 1 }), [-132, 30, -20]);
  const people = crowd(S, Array.from({ length: 34 }, (_, i) => { const r = i % 2, k = (i / 2 | 0); return [-440 + k * 55 + r * 26, 12 + r * 30, -120 - r * 55, 0]; }), { col: '#23514a', head: '#3d776c', phones: .3 });
  const front = crowd(S, [[-190, -8, 410], [-118, -26, 455], [178, -22, 440], [246, -8, 400]].map((q) => [...q, Math.PI]), { col: '#0a1413', head: '#0d1a18', phones: 0 });
  const phone = add(S, rbox(9, 17, 1.4, .6), mat('#0b0d12', { roughness: .3 }), [0, 0, 0]); add(phone, new T.PlaneGeometry(7.6, 15), new T.MeshBasicMaterial({ color: '#cfe8ff', side: T.DoubleSide }), [0, 0, .9], [0, 0, 0], { cast: false });
  S.add(new T.HemisphereLight('#7fb0b0', '#3a2414', .5)); const fill = new T.DirectionalLight('#9ab8d8', .5); fill.position.set(80, 180, 900); S.add(fill);
  const stage = key(S, { pos: [-220, 560, 420], at: [10, 40, 10], color: '#ffe2b4', power: 21, angle: .6, soft: .8, size: 1536 }), rim = new T.SpotLight('#46e0c0', 9e5, 0, .7, .8, 2); rim.position.set(300, 380, -200); rim.target.position.set(0, 70, 0); S.add(rim, rim.target);
  const iron2 = mat('#c23a28', { roughness: .4, side: T.DoubleSide }); rod(S, [30, 900, 40], [30, 402, 40], 1.6, iron); add(S, new T.CylinderGeometry(9, 38, 30, 32, 1, true), iron2, [30, 388, 40], [0, 0, 0], { cast: false }); const bulb = add(S, new T.SphereGeometry(10, 18, 12), new T.MeshBasicMaterial({ color: '#fff0cc' }), [30, 376, 40], [0, 0, 0], { cast: false }), lamp = key(S, { pos: [30, 372, 40], at: [32, 0, 46], color: '#ffc27a', power: 9.5, angle: .74, soft: .75 }), cone = beam(S, { pos: [30, 376, 40], at: [30, 0, 40], r0: 20, r1: 230, color: '#ffb869', a: .3 }), motes = dust(S, [-160, 10, -90, 220, 360, 190], 120);
  const b1 = beam(S, { pos: [-150, 640, 60], at: [0, 0, 0], r0: 14, r1: 170, color: '#ffdca0', a: .2 });
  return { scene: S, exposure: 1, bar, update(t, { day = 1, on = 0, plates = 3, hype = 0, lift = 0, tag: tg = 0, y = 22, phone: ph = null } = {}) { const f = on * (.97 + .03 * Math.sin(t * 27) * Math.sin(t * 6)); stage.intensity = 21e5 * day; rim.intensity = lerp(3e5, 9e5, day); b1.material.uniforms.a.value = .2 * day; lamp.intensity = 9.5e5 * f; cone.material.uniforms.a.value = .3 * f; bulb.material.color.setScalar(.1 + f); people.show(day > .1); front.show(false); phone.visible = !!ph; if (ph) { phone.position.set(...ph); phone.rotation.set(-.5, 2.4, 0); } if (day > .1) { people.update(t, hype); front.update(t, hype); } pl.forEach(([g, i]) => { g.visible = i < plates; }); bar.position.set(FOOT[0] + fwd[0] * 5, y, FOOT[1] + fwd[1] * 5); tag.visible = tg > 0; motes(t); } };
}
const set = hall(), e = (ks, t) => keys(ks, t, ease), shake = (t, a) => a * (Math.sin(t * 61) + .6 * Math.sin(t * 97));
const CHAIR = [118, 118], CF = 180 - .72 * 180 + 180;                     // the way the chair faces, in degrees
const sitDad = (t0, extra = {}) => ({ x: [[t0, 118 + 4 * C_(130)]], z: [[t0, 118 - 4 * S_(130)]], acts: [[t0, 'bench', { face: 130 }]], ...extra });

// ---- shots ----
const fail = lifter(FACE, FOOT, (t) => t < 1.75 ? .015 + .02 * Math.abs(Math.sin(t * 19)) : 0, 0, 2.1);
const failB = { x: [[1.75, -22], [2.3, -46], [9, -46]], z: [[1.75, -30], [2.3, -54], [9, -54]], acts: [[1.75, 'dl', { face: FACE }], [1.95, 'prop', { face: FACE, s: .11 }]], d: [[0, 0]] };
const easy = lifter(FACE, FOOT, (t) => e([[3.3, 0], [3.75, 0], [4.45, 1], [5.6, 1]], t), 3.3, 6);
const dadGo = { x: [[6, 115], [6.5, 115], [6.9, 104], [9.7, -200]], z: [[6, 115], [6.5, 115], [6.9, 138], [9.7, 196]], acts: [[6, 'bench', { face: 130 }], [6.45, 'stand', { face: 160, s: .13 }], [6.9, 'stroll', { face: 191, s: .1 }]] };
const talkT = { x: [[6, 66]], z: [[6, -96]], acts: [[6, 'stand', { face: 215 }]] };
const sad = { x: [[6, -44], [9.7, -44]], z: [[6, -30], [9.7, -30]], acts: [[6, 'prop', { face: FACE }], [8, 'lose', { face: FACE, s: .2 }]] };
const seatC = { x: [[9.7, -4], [11.9, -4]], z: [[9.7, 22]], acts: [[9.7, 'lose', { face: -45 }]] };
const N = [[11.9, 14, 1, 1, .52], [14, 15.7, 45, 2, .8], [17.3, 19.2, 130, 4, 1]];                 // start, end, night, plates, how high
const lifts = N.map(([a, b, , , h], i) => lifter(FACE, FOOT, (t) => i === 0 ? e([[a, 0], [a + .5, 0], [a + 1.05, h], [a + 1.35, h - .06], [a + 1.6, 0], [b, 0]], t) + (t > a + .5 && t < a + 1.5 ? .012 * Math.sin(t * 60) : 0) : e([[a, .1], [a + .7, h], [a + 1.05, h], [a + 1.5, .02], [b, .02]], t), a, b));
const couch = { x: [[15.7, 118]], z: [[15.7, 118]], acts: [[15.7, 'scroll', { face: 130 }]] };
const tFail = lifter(FACE, FOOT, (t) => .02 + .025 * Math.abs(Math.sin(t * 23)), 19.2, 21);
const walkUp = { x: [[21, -190], [22.15, -76]], z: [[21, 66], [22.15, 30]], acts: [[21, 'stroll', { face: 18, s: .08 }]] };
const K = (t) => t < 23 ? .015 + .012 * Math.sin(t * 41) * ease((t - 22.3) / .4) : e([[23, .02], [23.35, .16], [24.1, .34], [24.6, .4], [25.3, .82], [25.7, 1], [33, 1]], t) + (t < 25.4 ? .008 * Math.sin(t * 70) : 0);
const win = lifter(FACE, FOOT, K, 22, 31.4);
const dadIn = { x: [[27.3, 115]], z: [[27.3, 115]], acts: [[27.3, 'bench', { face: 130 }]] };

export const SIGNS = ['DAD'];
export const SHOTS = [['fail', 0, 'the bar does not move'], ['easy', 3.3, 'Talent pulls it once'], ['dad', 6, 'Dad leaves'], ['seat', 9.7, 'the saved seat'], ['n1', 11.9, 'night 1'], ['n45', 14, 'night 45'], ['scroll', 15.7, 'Talent, night 45'], ['n130', 17.3, 'night 130'], ['stuck', 19.2, 'Talent is stuck'], ['up', 21, 'your turn'], ['lift', 22.1, 'the lift'], ['back', 27.3, 'the seat is not empty'], ['line', 31.4, 'line and question']];
export const SAY = [['TALENT', 4.5, 5.8, 'Easy.'], ['TALENT', 7.5, 9.2, 'Even he gave the f#k up.'], ['TALENT', 16, 17.2, 'I don\'t need to train.'], ['TALENT', 19.5, 20.9, 'What the sh!t?!'], ['DAD', 28.6, 30, 'One more?']];
export const CUES = [{ t: .3, type: 'grab' }, { t: 1.75, type: 'slide', dur: .3 }, { t: 2.12, type: 'thud' }, { t: 3.3, type: 'whoosh', gain: .5 }, { t: 3.9, type: 'grab' }, { t: 4.4, type: 'boom', gain: .5 }, { t: 5.5, type: 'thud', gain: 1.1 }, { t: 6.55, type: 'slide', dur: .25 }, ...[7.35, 7.95, 8.55, 9.15].map((t) => ({ t, type: 'step', gain: 2 })), { t: 9.75, type: 'click', gain: 1.3 }, { t: 9.78, type: 'boom', gain: .5 }, { t: 11.9, type: 'whoosh', gain: .5 }, { t: 12.4, type: 'grab' }, { t: 13.48, type: 'thud', gain: 1.1 }, { t: 14, type: 'whoosh', gain: .5 }, { t: 15.45, type: 'thud', gain: 1.1 }, { t: 15.7, type: 'pop' }, { t: 17.3, type: 'whoosh', gain: .5 }, { t: 18.78, type: 'thud', gain: 1.2 }, { t: 18.8, type: 'boom', gain: .5 }, { t: 19.2, type: 'boom', gain: .6 }, { t: 21, type: 'whoosh', gain: .4 }, ...[21.25, 21.8].map((t) => ({ t, type: 'step', gain: 2 })), { t: 22.2, type: 'heart' }, { t: 22.62, type: 'heart' }, { t: 23, type: 'boom' }, { t: 23, type: 'crack', gain: .7 }, { t: 25.65, type: 'boom' }, { t: 25.7, type: 'bell' }, { t: 27.3, type: 'whoosh', gain: .4 }, { t: 31.4, type: 'thud', gain: 1.2 }, { t: 31.4, type: 'boom', gain: .8 }, { t: 33, type: 'boom', gain: .7 }];
const RED = null, GR = ['#ffa65c', '#0c3a40'];

export function draw(g, t) {
  const one = (c, who, tt = t) => ({ who, tag: who, c, body: bodyAt(c, tt) }), bar = { y: 22 };
  if (t < 3.3) {
    const a = t < 1.95 ? one(fail, 'DISCIPLINE') : one(failB, 'DISCIPLINE'); if (t < 1.95) hold(a.body, bar); const h = t > 2.12 ? Math.exp(-(t - 2.12) * 5) : 0;
    shoot(g, t, set, { grade: GR, cam: { pos: [e([[0, -60], [3.3, 60]], t), e([[0, 105], [3.3, 130]], t), e([[0, 560], [1.75, 500], [2.5, 640], [3.3, 660]], t)], at: [e([[0, 14], [3.3, 2]], t), e([[0, 78], [1.9, 82], [3.3, 96]], t), 0], fov: 34, shake: 5 * h + (t < 1.75 ? 1.1 : 0) }, cast: [a], state: { day: 1, plates: 3, y: bar.y } });
    big(g, 'IT DIDN\'T MOVE.', t, 2.1, 3.25, { y: 380, s: 140 });
  } else if (t < 6) {
    const a = one(easy, 'TALENT'), up = t < 5.35; hold(a.body, bar); if (!up) bar.y = Math.max(22, bar.y - 700 * (t - 5.35) ** 2 * 4);
    const h = t > 5.5 ? Math.exp(-(t - 5.5) * 5) : 0; shoot(g, t, set, { grade: GR, cam: { pos: [e([[3.3, 150], [6, 60]], t), 95, e([[3.3, 760], [6, 800]], t)], at: [14, 112, 0], fov: 34, shake: 5 * h }, cast: [a, { who: 'D2', tag: 'DISCIPLINE', c: { x: [[3, 58]], z: [[3, -112]], acts: [[3, 'prop', { face: 215 }]] } }], state: { day: 1, plates: 3, y: bar.y, hype: t > 4.3 ? 1 : 0 } });
    big(g, 'HE DID IT ONCE.', t, 3.6, 5.9, { y: 330, s: 130 }); say(g, a.body, 'Easy.', t, 4.5, 5.8);
  } else if (t < 9.7) {
    const d = one(dadGo, 'DAD'); d.col = '#cbbf9f'; const T_ = one(talkT, 'TALENT'), S2 = one(sad, 'DISCIPLINE');
    shoot(g, t, set, { grade: GR, cam: { pos: [e([[6, 40], [9.7, -10]], t), 118, e([[6, 900], [9.7, 860]], t)], at: [e([[6, 26], [7, 24], [9.7, 6]], t), 124, 30], fov: 34 }, cast: [S2, T_, { ...d, tagK: 1 - ease((t - 7.2) / .25), extra: true }], state: { day: 1, plates: 3, y: 22 } });
    big(g, 'THEN YOUR DAD LEFT.', t, 6.7, 9.6, { y: 340, s: 130, col: '#ffb45c' }); say(g, T_.body, 'Even he gave the f#k up.', t, 7.5, 9.2, { s: 58 });
  } else if (t < 11.9) {
    const a = one(seatC, 'DISCIPLINE'), on = t > 9.78 ? 1 : 0; shoot(g, t, set, { cam: { pos: [e([[9.7, 60], [11.9, 0]], t), 120, e([[9.7, 860], [11.9, 790]], t)], at: [44, 134, 30], fov: 34 }, cast: [a], state: { day: 0, on, tag: 1, plates: 1, y: 22 } });
    big(g, 'SO YOU SAVED', t, 10.1, 11.85, { y: 350, s: 130 }); big(g, 'HIS SEAT.', t, 10.45, 11.85, { y: 505, s: 150, col: '#ffb45c' });
  } else if (t < 15.7 || (t >= 17.3 && t < 19.2)) {
    const i = t < 14 ? 0 : t < 15.7 ? 1 : 2, [a, b, n, p] = N[i], q = one(lifts[i], 'DISCIPLINE'), u = (t - a) / (b - a), dr = [13.48, 15.45, 18.78][i], h = t > dr ? Math.exp(-(t - dr) * 6) : 0; hold(q.body, bar);
    shoot(g, t, set, { cam: { pos: [[lerp(-50, 10, u), 110, 820], [lerp(150, 90, u), 74, 800], [lerp(-110, -20, u), 84, 820]][i], at: [[44, 124, 24], [42, 124, 24], [42, 126, 20]][i], fov: 34, shake: 3 * h + (i === 0 && t > 12.4 && t < 13.4 ? 1 : 0) }, cast: [q], state: { day: 0, on: 1, tag: 1, plates: p, y: bar.y } });
    small_(g, 'NIGHT', t, a + .04, b - .04); big(g, String(n), t, a + .08, b - .04, { y: 408, s: 190, col: i ? '#ffb45c' : '#f6f3ea' });
  } else if (t < 17.3) {
    const a = one(couch, 'TALENT'), w = a.body.arms[0][2]; shoot(g, t, set, { grade: GR, cam: { pos: [lerp(40, 90, (t - 15.7) / 1.6), 110, 560], at: [108, 108, 100], fov: 34 }, cast: [a], state: { day: .75, plates: 1, y: 22, phone: [w[0] - 3, w[1] + 8, w[2] - 4] } });
    small_(g, 'SAME NIGHT', t, 15.74, 17.25, { col: '#d9d4c8' }); say(g, a.body, 'I don\'t need to train.', t, 16, 17.2, { s: 58 });
  } else if (t < 21) {
    const a = one(tFail, 'TALENT'); hold(a.body, bar); shoot(g, t, set, { grade: GR, cam: { pos: [e([[19.2, 160], [21, 90]], t), 96, e([[19.2, 800], [21, 740]], t)], at: [10, 112, 10], fov: 34, shake: 1.2 }, cast: [a], state: { day: 1, plates: 5, y: 22 } });
    small_(g, 'MEET DAY', t, 19.25, 20.95); big(g, 'HEAVIER NOW.', t, 19.3, 20.95, { y: 390, s: 140 }); say(g, a.body, 'What the sh!t?!', t, 19.5, 20.9);
  } else if (t < 22.1) {
    const a = one(walkUp, 'DISCIPLINE'), T2 = { who: 'T2', tag: 'TALENT', c: { x: [[21, 96]], z: [[21, -30]], acts: [[21, 'stand', { dir: -1 }]] } }; shoot(g, t, set, { grade: GR, cam: { pos: [lerp(-190, -110, (t - 21) / 1.1), 105, 800], at: [lerp(-140, -46, (t - 21) / 1.1), 118, 20], fov: 34 }, cast: [a], state: { day: 1, plates: 5, y: 22 } });
    big(g, 'YOUR TURN.', t, 21.05, 22.05, { y: 370, s: 150, col: '#ffb45c' });
  } else if (t < 27.3) {
    const a = one(win, 'DISCIPLINE'); hold(a.body, bar); const slow = t < 23 ? ease((t - 22.1) / .5) : 0, h = t > 25.65 ? Math.exp(-(t - 25.65) * 3) : t > 23 ? .6 * Math.exp(-(t - 23) * 4) : 0;
    shoot(g, t, set, { grade: GR, cam: { pos: [e([[22.1, -20], [23, 10], [25.6, 130], [27.3, 170]], t), e([[22.1, 60], [23, 52], [25.6, 74], [27.3, 88]], t), e([[22.1, 740], [23, 660], [23.4, 690], [25.6, 780], [27.3, 800]], t)], at: [e([[22.1, 4], [27.3, 6]], t), e([[22.1, 88], [23, 82], [25.6, 112], [27.3, 116]], t), 8], fov: 34, roll: .04 * slow, shake: 7 * h + (t > 23 && t < 25.6 ? 1.6 : 0) }, cast: [{ ...a, tagK: t < 25.7 ? 0 : 1 }], state: { day: 1, plates: 5, y: bar.y, hype: t > 25.6 ? 1.2 : 0, exposure: 1 - .4 * slow } });
    big(g, '130 NIGHTS.', t, 23.3, 25.5, { y: 360, s: 150 }); big(g, 'LOCKED OUT.', t, 25.7, 27.25, { y: 360, s: 150, col: '#ffb45c' }); if (h > .02 && t > 25.65) { g.fillStyle = `rgba(255,240,215,${.7 * Math.exp(-(t - 25.65) * 9)})`; g.fillRect(0, 0, 1080, 1920); }
  } else if (t < 31.4) {
    const a = one(win, 'DISCIPLINE'); hold(a.body, bar); const d = one(dadIn, 'DAD'); d.col = '#cbbf9f'; shoot(g, t, set, { grade: GR, cam: { pos: [e([[27.3, 300], [31.4, 60]], t), e([[27.3, 120], [31.4, 122]], t), e([[27.3, 760], [31.4, 860]], t)], at: [e([[27.3, 84], [28.8, 60], [31.4, 38]], t), 118, 40], fov: 34 }, cast: [{ ...a, tagK: t > 28.4 ? 1 : 0 }, { ...d, extra: true }], state: { day: 1, plates: 5, y: bar.y, hype: .4 } });
    big(g, 'HE CAME BACK.', t, 27.7, 31.3, { y: 350, s: 150, col: '#ffb45c' }); say(g, d.body, 'One more?', t, 28.6, 30);
  } else {
    const a = one(lifter(FACE, FOOT, () => 1, 31.4, 31.6), 'DISCIPLINE', 31.5); hold(a.body, bar); shoot(g, t, set, { cam: { pos: [lerp(-40, 40, (t - 31.4) / 6), 190, 1250], at: [30, 290, 20], fov: 35 }, cast: [{ ...a, tagK: 0, tag: null }], state: { day: 0, on: 1, tag: 1, plates: 5, y: bar.y, exposure: .55 } });
    closing(g, t, [['TALENT', 330, 180, '#ffc44d', 31.6], ['LIFTED IT ONCE.', 490, 110, '#f6f3ea', 32], ['YOU', 690, 180, '#ffffff', 33], ['SAVED THE SEAT.', 850, 116, '#ffb45c', 33.4]], ['Who do you want in that chair?', 34.3], DUR);
  }
}
