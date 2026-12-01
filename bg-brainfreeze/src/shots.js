// BODY GLITCH · Why brain freeze actually hurts. Deep Dive 3D.
// Readable 2D stays inside the safe area: x 130-950, y 220-1580 (captions at y 1440).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';
import { ellipsoid, smin, mesh } from './core/sdf.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.001, bloom: 0.4, bloomThreshold: 0.6, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };

  // ── kitchen + hero with an ice cream cone in his right hand ──
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const cone = new THREE.Group();
  const waffle = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.13, 24), new THREE.MeshStandardMaterial({ color: '#D9A35B', roughness: 0.7 }));
  waffle.rotation.x = Math.PI; waffle.position.y = -0.065; cone.add(waffle);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.042, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#F6D7E2', roughness: 0.5, sheen: 0.5 }));
  scoop.position.y = -0.14; cone.add(scoop);
  cone.position.set(0, -0.33, 0.02); hero.arm.R.el.add(cone);
  const EAT = { shR: [48, -26, 8], elR: 122 };                     // hand up at the mouth
  const HOLD = { shR: [28, -10, 8], elR: 95 };                     // hand at chest height

  // ── x-ray head: glass body + head, brain, two arteries, palate, tongue ──
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat); X.scene.add(xh.group);
  const brain = new THREE.Mesh(mesh((p) => smin(ellipsoid(p, [-0.035, 0, 0], [0.05, 0.06, 0.09]), ellipsoid(p, [0.035, 0, 0], [0.05, 0.06, 0.09]), 0.03), [[-0.1, -0.08, -0.11], [0.1, 0.08, 0.11]], 0.006),
    new THREE.MeshPhysicalMaterial({ color: '#F2A3B8', roughness: 0.45, clearcoat: 0.6, transparent: true, opacity: 0.75, emissive: '#F2A3B8', emissiveIntensity: 0.25 }));
  brain.position.set(0, 0.185, -0.015); xh.head.add(brain);
  const artMat = new THREE.MeshStandardMaterial({ color: '#FF4B5C', emissive: '#FF2B3B', emissiveIntensity: 0.9, roughness: 0.35 });
  const curve = (s) => new THREE.CatmullRomCurve3([V3(s * 0.02, -0.08, -0.01), V3(s * 0.02, 0.0, 0.0), V3(s * 0.018, 0.05, 0.03), V3(s * 0.014, 0.11, 0.05), V3(s * 0.01, 0.17, 0.06), V3(s * 0.008, 0.22, 0.02)]);
  const beads = [];
  for (const s of [-1, 1]) { const c = curve(s); for (let i = 0; i <= 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.0058, 14, 10), artMat); b.position.copy(c.getPoint(i / 40)); b.userData.u = i / 40; xh.head.add(b); beads.push(b); } }
  const palMat = new THREE.MeshStandardMaterial({ color: '#BFF3FF', emissive: '#7FE7FF', emissiveIntensity: 0.2, roughness: 0.3, transparent: true, opacity: 0.85 });
  const palate = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), palMat); palate.scale.set(1.1, 0.35, 1.3); palate.position.set(0, 0.055, 0.065); xh.head.add(palate);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#E8768A', roughness: 0.5, emissive: '#E8768A', emissiveIntensity: 0.25 }));
  tongue.scale.set(1.0, 0.45, 1.4); xh.head.add(tongue);
  const frost = []; for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.004 + (i % 3) * 0.0015), new THREE.MeshBasicMaterial({ color: '#E8FBFF' })); f.userData.k = [Math.random() * 6.28, Math.random(), Math.random()]; xh.head.add(f); frost.push(f); }
  const nerves = []; for (const s of [-1, 1]) for (const [ex, ey, ez] of [[0.07, 0.15, 0.09], [0.05, 0.2, 0.08], [0.085, 0.09, 0.07]]) {
    const c = new THREE.CatmullRomCurve3([V3(s * 0.01, 0.06, 0.04), V3(s * ex * 0.6, (0.06 + ey) / 2, ez * 0.8), V3(s * ex, ey, ez)]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.0026, 6), new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0 })); xh.head.add(m); nerves.push(m); }
  const CYAN = new THREE.Color('#4FD1E8'), ICE = new THREE.Color('#BFF3FF'), RED = new THREE.Color('#FF4B5C'), WARM = new THREE.Color('#FFB04B');
  const HEAD = V3(0, 1.69, 0.02);
  /** cold 0..1 (frost, icy palate), dil: artery radius scale, pulse 0..1 travelling light, nerve 0..1, tg 0..1 tongue up, warm 0..1 */
  const headState = (t, { cold = 0, dil = 1, pulse = 0, nerve = 0, tg = 0, warm = 0 } = {}) => {
    xh.pose({ head: [0, 0, 0] }); xmat.uniforms.uCol.value.copy(CYAN);
    beads.forEach((b) => { const w = pulse ? 1 + 0.35 * pulse * Math.max(0, Math.sin((b.userData.u * 6 - t * 5) * Math.PI)) : 1; b.scale.setScalar(dil * w); });
    artMat.emissiveIntensity = 0.7 + 0.6 * pulse;
    palMat.color.copy(ICE).lerp(WARM, warm); palMat.emissive.copy(ICE).lerp(WARM, warm); palMat.emissiveIntensity = 0.25 + 0.9 * Math.max(cold, warm);
    frost.forEach((f) => { const [a, r, h] = f.userData.k; f.visible = cold > 0.02; f.position.set(Math.cos(a + t * 0.6) * (0.012 + r * 0.03), 0.045 + h * 0.03 + Math.sin(t * 2 + a) * 0.004, 0.07 + Math.sin(a + t * 0.6) * 0.02); f.scale.setScalar(cold); f.rotation.set(t * 2 + a, t + a, 0); });
    tongue.position.set(0, lerp(0.02, 0.043, tg), lerp(0.06, 0.066, tg));
    nerves.forEach((n, i) => (n.material.opacity = nerve * (0.6 + 0.4 * Math.sin(t * 14 + i))));
    brain.material.emissiveIntensity = 0.25 + nerve * 0.5;
  };
  const xRender = (look = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(HEAD), ...look });
  const sideCam = (lt, d, a0 = 1.15, a1 = 0.85, r0 = 0.72, r1 = 0.56, y = 1.69) => { const k = eio(clamp(lt / d)), a = lerp(a0, a1, k), r = lerp(r0, r1, k); cam.position.set(Math.sin(a) * r, y, 0.02 + Math.cos(a) * r); cam.lookAt(HEAD); };

  const VS = SETS.vessel(E), wall = VS.scene.children.find((c) => c.isMesh), wallCol = wall.material.color.clone();
  const setVessel = (sc, cold) => { wall.scale.set(sc, 1, sc); wall.material.color.copy(wallCol).lerp(new THREE.Color('#7FA9C9'), cold); VS.light.color.set('#FFB0A0').lerp(new THREE.Color('#BFE9FF'), cold); };

  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);
  const armBlend = (a, b, k) => ({ shR: a.shR.map((v, i) => lerp(v, b.shR[i], k)), elR: lerp(a.elR, b.elR, k) });

  // 1 · HOOK: big bite of ice cream, then the wince
  { const st = cut(0), hurt = Wd('hurts', 0) - st;
    add({ id: 'S01', at: st, note: 'face close-up: bites the cone fast, winces on "hurts"', draw(lt, d, t, blit) {
      const bite = Math.max(0, Math.sin(lt * 7)) * (lt < hurt - 0.2 ? 1 : 0), w = clamp((lt - hurt + 0.1) * 5);
      hero.pose({ ...armBlend(HOLD, EAT, lt < hurt - 0.2 ? 0.75 + 0.25 * bite : lerp(1, 0.2, w)), head: [-4 + 8 * w, 4, 4 * w], lid: lerp(0, -0.35, w), look: [0, 0], shL: [5, 0, 6] });
      cam.position.copy(lerpV(V3(0.45, 1.7, 0.5), V3(0.3, 1.69, 0.12), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE)); blit();
      pill('BRAIN FREEZE', 540, 330, lt > hurt ? eob(seg(lt, hurt, hurt + 0.25)) : 0, '#7FE7FF');
    } });
    cue(st + 0.4, 'pop', { gain: 0.4 }); cue(st + 0.85, 'pop', { gain: 0.4 }); cue(st + hurt, 'slam', { gain: 0.6 }); }

  // 2 · x-ray head: the brain is fine
  { const st = cut(1), fr = Wd('freezing', 1) - st;
    add({ id: 'S02', at: st, note: 'glass head, pink brain; NOT FROZEN pill on "freezing"', draw(lt, d, t, blit) {
      headState(t, {}); sideCam(lt, d, 0.5, 0.2, 1.36, 1.05); xRender(); blit();
      const [bx, by] = screen(V3(0, 1.55 + 0.185 + 0.04, 0), cam); label('BRAIN', 300, 330, bx, by, eob(seg(lt, 0.15, 0.4)));
      pill('NOT FROZEN', 540, 1200, lt > fr ? eob(seg(lt, fr, fr + 0.25)) : 0, '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + fr, 'pop'); }

  // 3 · the cold hits the roof of the mouth
  { const st = cut(2), co = Wd('cold', 2) - st, mo = Wd('mouth', 2) - st;
    add({ id: 'S03', at: st, note: 'side x-ray: frost crystals swirl on the palate, ROOF OF MOUTH label', draw(lt, d, t, blit) {
      headState(t, { cold: eo(seg(lt, co - 0.1, co + 0.5)) }); sideCam(lt, d, 1.3, 1.05, 1.05, 0.78, 1.64); xRender({ bloom: 0.5 }); blit();
      const [px, py] = screen(V3(0, 1.55 + 0.06, 0.08), cam); label('ROOF OF MOUTH', 540, 360, px, py, lt > mo ? eob(seg(lt, mo, mo + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + co, 'sparkle', { dur: 1.6, gain: 0.6 }); cue(st + mo, 'pop', { gain: 0.5 }); }

  // 4 · right where big arteries carry blood up to the brain
  { const st = cut(3), ar = Wd('arteries', 3) - st;
    add({ id: 'S04', at: st, note: 'side x-ray: two red arteries light up, pulses travel up to the brain', draw(lt, d, t, blit) {
      headState(t, { cold: 0.7, pulse: clamp((lt - ar + 0.2) * 3) }); sideCam(lt, d, 1.05, 0.7, 1.12, 1.02, 1.68); xRender(); blit();
      const [ax, ay] = screen(V3(0, 1.55 + 0.11, 0.05), cam); label('ARTERIES', 300, 360, ax, ay, lt > ar ? eob(seg(lt, ar, ar + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'heartbeat'); cue(st + ar + 0.8, 'heartbeat'); cue(st + ar + 1.6, 'heartbeat'); }

  // 5 · vessels clamp down (inside the artery, icy, narrowing)
  { const st = cut(4), cl = Wd('clamp', 4) - st;
    add({ id: 'S05', at: st, note: 'inside the vessel: walls turn icy and squeeze in on "clamp"', draw(lt, d, t, blit) {
      const k = eio(seg(lt, cl - 0.1, cl + 0.6)); setVessel(lerp(1, 0.62, k), 0.4 + 0.5 * k); VS.update(t, -lt * 1.0, 0, 0.2 * k);
      cam.position.set(0, 0, -lt * 1.0); cam.lookAt(0.1, -0.05, -lt * 1.0 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('SQUEEZE', 540, 330, lt > cl ? eob(seg(lt, cl, cl + 0.25)) : 0, '#7FE7FF');
    } });
    cue(st, 'whoosh'); cue(st + cl, 'slide', { dur: 0.6, gain: 0.6 }); }

  // 6 · … then swell wide open to warm everything back up
  { const st = cut(5), sw = Wd('swell', 5) - st, wa = Wd('warm', 5) - st;
    add({ id: 'S06', at: st, note: 'vessel bursts wide open, cells rush, walls warm up', draw(lt, d, t, blit) {
      const k = eob(seg(lt, sw - 0.05, sw + 0.45)); setVessel(lerp(0.62, 1.4, k), lerp(0.9, 0, seg(lt, wa - 0.3, wa + 0.6))); VS.update(t * (1 + k), -lt * (1 + 1.6 * k), 0, 0);
      cam.position.set(0, 0, -lt * (1 + 1.6 * k)); cam.lookAt(0.1, -0.05, -lt * (1 + 1.6 * k) - 5); E.render(VS.scene, cam, { ...VLOOK, bloom: 0.75 }); blit();
      pill('WIDE OPEN', 540, 330, lt > sw ? eob(seg(lt, sw, sw + 0.25)) : 0, '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + sw, 'whoosh', { gain: 0.9 }); cue(st + sw, 'heartbeat'); }

  // 7 · that rush of blood stretches the artery
  { const st = cut(6), str = Wd('stretches', 6) - st;
    add({ id: 'S07', at: st, note: 'side x-ray: arteries swollen and throbbing', draw(lt, d, t, blit) {
      const dil = lerp(1.2, 1.9, eob(seg(lt, str - 0.1, str + 0.4))) * (1 + 0.08 * Math.sin(lt * 9));
      headState(t, { dil, pulse: 1 }); sideCam(lt, d, 0.9, 0.7, 0.94, 0.75, 1.7); xRender({ bloom: 0.55 }); blit();
      const [ax, ay] = screen(V3(0, 1.55 + 0.12, 0.05), cam); label('STRETCHED', 300, 360, ax, ay, lt > str ? eob(seg(lt, str, str + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); for (let k = 0.2; k < 2.4; k += 0.7) cue(st + k, 'heartbeat'); }

  // 8 · nerves fire off pain → the brain reads a headache
  { const st = cut(7), ne = Wd('nerves', 7) - st, pa = Wd('pain', 7) - st, hd = Wd('headache', 7) - st;
    add({ id: 'S08', at: st, note: '3/4 x-ray: yellow nerve lines flicker from palate to face; PAIN pill', draw(lt, d, t, blit) {
      headState(t, { dil: 1.7, pulse: 1, nerve: lt > ne ? clamp((lt - ne) * 3) : 0 });
      xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, lt > pa ? 0.5 * (0.5 + 0.5 * Math.sin(lt * 8)) : 0);
      sideCam(lt, d, 0.55, 0.3, 1.12, 1.02, 1.7); xRender({ bloom: 0.55 }); blit();
      pill('PAIN', 540, 330, lt > pa ? eob(seg(lt, pa, pa + 0.25)) : 0, '#FF5A5A');
      if (lt > hd) warning(540, 1130, eob(seg(lt, hd, hd + 0.3)) * 0.7);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'sizzle', { dur: 1.8, gain: 0.5 }); cue(st + pa, 'alarm', { dur: 1.6, gain: 0.6 }); cue(st + hd, 'slam', { gain: 0.6 }); }

  // 9 · the fix: tongue to the roof of the mouth
  { const st = cut(8), tg = Wd('tongue', 8) - st;
    add({ id: 'S09', at: st, note: 'side x-ray close: the tongue rises and presses the palate', draw(lt, d, t, blit) {
      headState(t, { dil: 1.5, cold: 0.5, tg: eio(seg(lt, tg - 0.1, tg + 0.5)) }); sideCam(lt, d, 1.35, 1.2, 0.85, 0.68, 1.62); xRender(); blit();
      pill('THE FIX', 540, 330, eob(seg(lt, 0.1, 0.35)), '#FFD43B');
      const [px, py] = screen(V3(0, 1.55 + 0.04, 0.07), cam); label('TONGUE', 540, 1180, px, py, lt > tg ? eob(seg(lt, tg, tg + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + tg, 'slide', { dur: 0.5, gain: 0.5 }); }

  // 10 · it warms up, the pain fades
  { const st = cut(9), wa = Wd('warms', 9) - st, fa = Wd('fades', 9) - st;
    add({ id: 'S10', at: st, note: 'palate glows warm, frost melts, arteries shrink back', draw(lt, d, t, blit) {
      const w = eio(seg(lt, wa - 0.1, wa + 0.8)), f = eio(seg(lt, fa - 0.2, fa + 1.0));
      headState(t, { dil: lerp(1.5, 1, f), cold: 0.5 * (1 - w), tg: 1, warm: w, pulse: 1 - f }); sideCam(lt, d, 1.0, 0.6, 1.05, 1.19, 1.68); xRender(); blit();
      pill('PAIN ↓', 540, 330, lt > fa ? eob(seg(lt, fa, fa + 0.25)) : 0, '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + wa, 'sizzle', { dur: 1.0, gain: 0.4 }); cue(st + fa, 'sparkle', { dur: 1.0, gain: 0.5 }); }

  // 11 · the one ask: back in the kitchen, he looks at us
  { const st = cut(10), tell = Wd('tell', 10) - st;
    add({ id: 'S11', at: st, note: 'hero, cone at chest, looks at camera; comment pill on "tell"', draw(lt, d, t, blit) {
      hero.pose({ ...HOLD, head: [-2, 0, 0], lid: 0.05, look: [0, 0], shL: [5, 0, 6] });
      cam.position.copy(lerpV(V3(0.0, 1.62, 0.95), V3(0.05, 1.63, 0.6), eio(lt / d))); cam.lookAt(0.1, 1.55, -0.6); kitchenRender(cam.position.distanceTo(FACE)); blit();
      pill('WORST BRAIN FREEZE?', 540, 330, eob(seg(lt, 0.2, 0.45)), '#FFD43B');
      if (lt > tell) pill('COMMENT 👇', 540, 1200, eob(seg(lt, tell, tell + 0.25)), '#FFFFFF');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + tell, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
