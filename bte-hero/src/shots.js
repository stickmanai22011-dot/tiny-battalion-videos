// BORN TOO EARLY · The steam engine built 2,000 years too early (Hero of Alexandria). Paper Atlas.
// Safe area for anything readable: x 130-950, y 220-1580. Caption strip sits at y 1480, so keep pictures above ~1390.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;
const BRONZE = '#B98A43', BRONZE_D = '#8C6239', POT = '#7A5230', BRICK = '#8A4B35';

// ── set pieces (cut paper) ──
function flame(x, y, s, t, seed = 0) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + 0.08 * Math.sin(t * 9 + seed)));
  const f = (w, h, c) => cut(() => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 1.1, -h * 0.5, -w * 0.2 + Math.sin(t * 6 + seed) * 8, -h); ctx.quadraticCurveTo(w * 0.2, -h * 0.55, w * 0.5, -h * 0.75 + Math.sin(t * 7 + seed) * 6); ctx.quadraticCurveTo(w * 1.1, -h * 0.4, w, 0); ctx.closePath(); }, c, { shadow: 0.4, edge: 3 });
  f(70, 190, P.crimson); f(50, 140, '#E0782E'); f(28, 90, '#F2C14E'); ctx.restore();
}
function puff(x, y, r, a) { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha = a; cut(() => { ctx.beginPath(); for (const [dx, dy, k] of [[-0.5, 0, 0.7], [0, -0.3, 0.9], [0.5, 0, 0.7], [0, 0.25, 0.7]]) { ctx.moveTo(x + dx * r + k * r, y + dy * r); ctx.arc(x + dx * r, y + dy * r, k * r, 0, TAU); } }, P.edge, { shadow: 0.3, edge: 0 }); ctx.restore(); }
/** Hero's aeolipile: cauldron, fire, feed tube, bronze ball with two bent jets (spins in the picture plane) */
function aeolipile(x, y, s, t, ang = 0, steam = 0, fire = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [fx, sd] of [[-70, 1], [0, 2], [70, 3]]) flame(fx, 330, fire * 0.75, t, sd);
  cut(P_rr(-210, 300, 420, 40, 10), P.ink, { shadow: 0.6, edge: 4 });
  for (const lx of [-170, 170]) cut(P_rr(lx - 14, 210, 28, 100, 6), P.ink, { shadow: 0.4, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.moveTo(-190, 110); ctx.quadraticCurveTo(-200, 260, 0, 270); ctx.quadraticCurveTo(200, 260, 190, 110); ctx.closePath(); }, POT);
  cut(P_rr(-205, 92, 410, 36, 14), BRONZE_D, { shadow: 0.4, edge: 4 });
  cut(P_rr(-20, -60, 40, 160, 10), BRONZE_D, { shadow: 0.4, edge: 4 });
  ctx.save(); ctx.translate(0, -90); ctx.rotate(ang);
  for (const sd of [-1, 1]) cut(() => { ctx.beginPath(); ctx.moveTo(sd * 100, -16); ctx.lineTo(sd * 200, -16); ctx.lineTo(sd * 200, sd * -90); ctx.lineTo(sd * 168, sd * -90); ctx.lineTo(sd * 168, 16); ctx.lineTo(sd * 100, 16); ctx.closePath(); }, BRONZE_D, { shadow: 0.4, edge: 4 });
  cut(P_circ(0, 0, 125), BRONZE);
  ctx.beginPath(); ctx.arc(0, 0, 125, -0.2, Math.PI + 0.2); ctx.strokeStyle = BRONZE_D; ctx.lineWidth = 10; ctx.stroke();
  ell(-42, -46, 34, 20, '#D9AE66', -0.6); circle(0, 0, 18, BRONZE_D);
  ctx.restore();
  // steam jets leave the nozzle tips tangentially and drift away (drawn in screen space)
  if (steam > 0) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) {
    const ph = (t * 1.6 + i / 6) % 1, a = ang, tip = [sd * 184 * Math.cos(a) - sd * -100 * Math.sin(a), sd * 184 * Math.sin(a) + sd * -100 * Math.cos(a)];
    const dir = [-Math.sin(a) * -sd, Math.cos(a) * -sd];
    puff(tip[0] + dir[0] * ph * 260 + (rnd(i) - 0.5) * 30 * ph, -90 + tip[1] + dir[1] * ph * 260 - ph * 60, 26 + ph * 50, steam * (1 - ph) * 0.9);
  }
  ctx.restore();
}
/** simplified Mediterranean edge of Egypt: sea above, Nile delta, Alexandria dot */
function egyptMap(lbl = 0, lbl2 = 0) {
  K.parchment(5);
  cut(P_rr(-300, -300, W + 600, 1060, 0), P.sea, { shadow: 0, edge: 0 });
  ctx.strokeStyle = 'rgba(62,44,30,0.16)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 1380); ctx.stroke(); }
  cut(() => { ctx.beginPath(); ctx.moveTo(-300, 2200); ctx.lineTo(-300, 780); ctx.bezierCurveTo(100, 760, 250, 790, 360, 750); ctx.bezierCurveTo(470, 700, 620, 690, 720, 740); ctx.bezierCurveTo(860, 800, 1000, 760, 1400, 790); ctx.lineTo(1400, 2200); ctx.closePath(); }, P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.seaDark; ctx.lineCap = 'round';
  ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(560, 1400); ctx.bezierCurveTo(560, 1100, 550, 950, 540, 880); ctx.stroke();
  ctx.lineWidth = 10; for (const ex of [380, 700]) { ctx.beginPath(); ctx.moveTo(540, 880); ctx.quadraticCurveTo((540 + ex) / 2, 800, ex, 745); ctx.stroke(); }
  K.compass(860, 420, 0.5);
  K.label('MEDITERRANEAN SEA', 540, 520, 40);
  circle(330, 770, 18, P.crimson); circle(330, 770, 8, P.edge);
  K.slip('ALEXANDRIA', 330, 650, lbl, -0.03, 46);
  K.slip('ROMAN EGYPT', 600, 1180, lbl2, 0.02, 48);
}
/** coin-operated holy-water dispenser (a cut-paper box with a slot and a spout) */
function vending(x, y, s, coinP, water, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-170, -360, 340, 560, 14), P.stone);
  cut(P_poly([[-200, -360], [0, -470], [200, -360]]), P.stoneDark);
  cut(P_rr(-60, -330, 120, 18, 9), P.ink, { shadow: 0, edge: 2 });
  cut(P_rr(130, 40, 120, 34, 10), BRONZE_D, { shadow: 0.4, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.moveTo(140, 330); ctx.lineTo(340, 330); ctx.lineTo(310, 400); ctx.lineTo(170, 400); ctx.closePath(); }, BRONZE);
  if (coinP > 0 && coinP < 1) cut(P_circ(0, lerp(-620, -322, eio(coinP)), 34), P.gold, { shadow: 0.5, edge: 4 });
  if (water > 0) { ctx.save(); ctx.globalAlpha = 0.9; rr(232, 57, 22, 275 * water, 11); ctx.fillStyle = P.seaDark; ctx.fill(); ctx.restore(); for (let i = 0; i < 4; i++) circle(243 + Math.sin(t * 9 + i) * 6, 57 + ((t * 300 + i * 70) % 270) * water, 7, P.sea); }
  ctx.restore();
}
/** paper rocket (flying up), with a flame */
function rocket(x, y, s, t, fl = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flame(0, 260, fl * 0.9, t, 4); flame(0, 230, fl * 0.6, t, 7);
  for (const sd of [-1, 1]) cut(P_poly([[sd * 60, 120], [sd * 130, 250], [sd * 60, 230]]), P.crimson, { shadow: 0.5, edge: 4 });
  cut(() => { ctx.beginPath(); ctx.moveTo(-60, 240); ctx.lineTo(-60, -80); ctx.quadraticCurveTo(-60, -230, 0, -300); ctx.quadraticCurveTo(60, -230, 60, -80); ctx.lineTo(60, 240); ctx.closePath(); }, P.edge);
  cut(P_circ(0, -60, 32), P.royal, { shadow: 0.2, edge: 6 });
  ctx.restore();
}
/** brick works with tall chimneys pouring smoke; optional beam engine rocking */
function factory(t, beam = 0) {
  K.parchment(9); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1500);
  for (const [cx, h] of [[250, 820], [820, 900]]) { cut(P_rr(cx - 45, 1200 - h, 90, h, 4), BRICK); for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1; puff(cx + ph * 160 + Math.sin(t + i) * 20, 1170 - h - ph * 340, 50 + ph * 90, (1 - ph) * 0.85); } }
  cut(P_rr(80, 900, 920, 420, 6), BRICK); cut(P_poly([[60, 905], [540, 760], [1020, 905]]), '#6E3A2A');
  for (let i = 0; i < 5; i++) { rr(150 + i * 170, 1000, 80, 110, 6); ctx.fillStyle = 'rgba(242,190,90,0.8)'; ctx.fill(); }
  cut(P_rr(-300, 1310, W + 600, 700, 0), P.sepia, { shadow: 0, edge: 0 });
  if (beam) { ctx.save(); ctx.translate(540, 820); ctx.rotate(Math.sin(t * 3) * 0.16 * beam); cut(P_rr(-300, -22, 600, 44, 12), P.ink, { shadow: 0.6, edge: 4 }); ctx.restore(); cut(P_rr(520, 820, 40, 90, 6), P.ink, { shadow: 0.4, edge: 3 }); }
}
function shelf(y) { cut(P_rr(110, y, 860, 40, 6), P.sepia); for (const sx of [180, 900]) cut(P_poly([[sx - 20, y + 40], [sx + 20, y + 40], [sx, y + 120]]), P.sepia, { shadow: 0.4, edge: 3 }); }
function spinTop(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 5) * 0.12); ctx.scale(s, s); cut(P_poly([[-90, -120], [90, -120], [0, 0]]), P.crimson); cut(P_rr(-12, -180, 24, 64, 8), P.ink, { shadow: 0.3, edge: 3 }); ctx.restore(); }
function ball(x, y, r) { cut(P_circ(x, y - r, r), P.royal); ctx.beginPath(); ctx.arc(x, y - r, r, -1.2, 1.2); ctx.strokeStyle = P.gold; ctx.lineWidth = 12; ctx.stroke(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const spinAt = (lt, start, w0 = 0, w1 = 9) => { const u = Math.max(0, lt - start); return w0 * lt + (w1 - w0) * (u * u / 2) / (1 + u * 0.6); };

  // 1 · "You think the steam engine was invented in the 1700s" — brick works, ribbon 1700s
  { const st = 0, yr = Wd('seventeen', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.1, note: 'factory chimneys smoking, gold ribbon 1700s on "seventeen"', draw(lt, d, t) {
      factory(t, 1);
      K.ribbon('1700s', 540, 420, lt > yr ? eob(seg(lt, yr, yr + 0.35)) : 0);
    } });
    cue(0.1, 'whoosh'); cue(yr, 'pop', { gain: 0.7 }); }

  // 2 · "but someone built one in Roman Egypt, 2,000 years earlier" — the aeolipile appears, ribbon 60 AD
  { const st = cutAt(1), eg = Wd('egypt', 1) - st, two = Wd('two', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 860], zoom: 0.14, note: 'aeolipile pops in spinning, ROMAN EGYPT slip, 60 AD ribbon', draw(lt, d, t) {
      K.parchment(2);
      const p = eob(seg(lt, 0.05, 0.45));
      if (p > 0) aeolipile(540, 940, 1.05 * p, t, lt * 5, 1, 1);
      K.slip('ROMAN EGYPT', 540, 330, lt > eg ? eob(seg(lt, eg, eg + 0.3)) : 0, -0.03, 54);
      K.ribbon('60 AD', 540, 500, lt > two ? eob(seg(lt, two, two + 0.35)) : 0, 90);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sizzle', { dur: 3.5, gain: 0.35 }); cue(st + eg, 'pop', { gain: 0.6 }); cue(st + two, 'pop'); }

  // 3 · "His name was Hero, and he lived in Alexandria." — map + Hero
  { const st = cutAt(2), hero = Wd('hero', 2) - st, al = Wd('alexandria', 2) - st;
    add({ id: 'S03', at: st, cam: [420, 900], zoom: 0.16, note: 'map of the Egyptian coast, Hero cut-out slides in, ALEXANDRIA slip', draw(lt, d, t) {
      egyptMap(lt > al ? eob(seg(lt, al, al + 0.3)) : 0, 0);
      const hx = lerp(-220, 250, eo(seg(lt, hero - 0.3, hero + 0.4)));
      K.figure({ x: hx, y: 1360, h: 520, role: 'scholar', dir: 1 });
      K.slip('HERO', 250, 1060 - 520 * 0.6, lt > hero ? eob(seg(lt, hero + 0.2, hero + 0.45)) : 0, 0.04, 52);
    } });
    cue(st, 'whoosh'); cue(st + hero - 0.3, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + al, 'pop'); }

  // 4 · "He put water in a bronze ball and lit a fire underneath it."
  { const st = cutAt(3), wa = Wd('water', 3) - st, br = Wd('bronze', 3) - st, fi = Wd('fire', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 980], zoom: 0.12, note: 'water drops fall into the ball, BRONZE slip, fire lights on "fire"', draw(lt, d, t) {
      K.parchment(6);
      aeolipile(540, 980, 1.15, t, 0, 0, lt > fi ? eob(seg(lt, fi, fi + 0.4)) : 0);
      if (lt > wa && lt < fi) for (let i = 0; i < 5; i++) { const ph = ((lt - wa) * 1.8 + i / 5) % 1; ell(540, lerp(330, 760, ph), 14, 22, P.sea); }
      K.slip('BRONZE', 820, 600, lt > br ? eob(seg(lt, br, br + 0.3)) : 0, 0.05, 50);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'plop', { gain: 0.5 }); cue(st + wa + 0.5, 'plop', { gain: 0.4 }); cue(st + fi, 'sizzle', { dur: 1.5, gain: 0.5 }); }

  // 5 · "Steam shot out of two bent pipes, and the ball spun around."
  { const st = cutAt(4), sp = Wd('spun', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 860], zoom: 0.25, note: 'steam jets from both nozzles, spin speeds up on "spun"', draw(lt, d, t) {
      K.parchment(6);
      aeolipile(540, 980, 1.15, t, spinAt(lt, sp - 0.6, 0.6, 14), clamp(lt * 3), 1);
      if (lt > sp) for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(540, 870); ctx.rotate(lt * 6 + i * 2.1); ctx.beginPath(); ctx.arc(0, 0, 250, 0, 0.7); ctx.strokeStyle = P.crimson; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.globalAlpha = clamp((lt - sp) * 4); ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st, 'sizzle', { dur: 3.6, gain: 0.6 }); cue(st + sp, 'slide', { dur: 1.0, gain: 0.5 }); }

  // 6 · "That's the same push that moves a rocket today."
  { const st = cutAt(5), pu = Wd('push', 5) - st, ro = Wd('rocket', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 860], note: 'aeolipile left, push arrow; rocket lifts off on the right', draw(lt, d, t) {
      K.parchment(8);
      aeolipile(300, 1080, 0.7, t, lt * 9, 1, 1);
      if (lt > pu) { const a = clamp((lt - pu) * 4); ctx.save(); ctx.globalAlpha = a; K.slip('PUSH', 300, 380, 1, -0.04, 56); ctx.restore(); }
      const lift = lt > ro ? eio(seg(lt, ro, ro + 1.6)) * 520 : 0;
      rocket(780, 1060 - lift, 0.85, t, lt > ro - 0.3 ? 1 : 0.2);
    } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.6 }); cue(st + ro, 'whoosh', { gain: 0.9 }); cue(st + ro, 'sizzle', { dur: 1.4, gain: 0.5 }); }

  // 7 · "He even built the first vending machine, selling holy water for a coin."
  { const st = cutAt(6), ve = Wd('vending', 6) - st, wa = Wd('water', 6) - st, co = Wd('coin', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.1, note: 'holy-water dispenser; coin drops in; water flows', draw(lt, d, t) {
      K.parchment(10);
      const cp = seg(lt, co - 0.5, co + 0.05);
      vending(470, 930, 1.0, cp, lt > co + 0.05 ? clamp((lt - co - 0.05) * 3) : 0, t);
      K.slip('FIRST VENDING MACHINE', 540, 330, lt > ve ? eob(seg(lt, ve, ve + 0.3)) : 0, -0.02, 46);
      K.slip('HOLY WATER', 780, 640, lt > wa ? eob(seg(lt, wa, wa + 0.3)) : 0, 0.04, 50);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'pop'); cue(st + wa, 'pop', { gain: 0.5 }); cue(st + co, 'tock', { gain: 0.7 }); cue(st + co + 0.05, 'bubbles', { dur: 1.0, gain: 0.4 }); }

  // 8 · "But many historians think cheap labor meant nobody saw the point."
  { const st = cutAt(7), lab = Wd('labor', 7) - st, pt = Wd('point', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], note: 'workers haul blocks across; CHEAP LABOR slip; the engine sits ignored', draw(lt, d, t) {
      K.parchment(12); cut(P_rr(-300, 1360, W + 600, 700, 0), P.sepia, { shadow: 0, edge: 0 });
      for (let i = 0; i < 3; i++) { const x = ((lt * 140 + i * 330) % 1300) - 200; K.figure({ x, y: 1360, h: 440, role: 'worker', dir: 1, walk: lt * 7 + i }); }
      aeolipile(880, 1150, 0.45, t, lt * 3, 0.6, 0.8);
      K.slip('CHEAP LABOR', 540, 360, lt > lab ? eob(seg(lt, lab, lab + 0.3)) : 0, -0.03, 56);
      if (lt > pt) K.seal(880, 820, eob(seg(lt, pt, pt + 0.3)) * 0.8, '?');
    } });
    cue(st, 'whoosh'); cue(st + lab, 'pop'); cue(st + pt, 'thud', { gain: 0.6 }); }

  // 9 · "So his engine stayed a toy,"
  { const st = cutAt(8), toy = Wd('toy', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.12, note: 'engine shrinks onto a toy shelf next to a spinning top and a ball', draw(lt, d, t) {
      K.parchment(13);
      shelf(1100); ball(270, 1100, 62); cut(P_circ(270, 1038, 62), P.gold); ball(810, 1100, 70);
      const p = eio(seg(lt, 0.1, toy + 0.1));
      aeolipile(540, lerp(900, 1000, p), lerp(1.0, 0.42, p), t, lt * 4, 0.5 * (1 - p), 1 - p);
      K.slip('A TOY', 540, 380, lt > toy ? eob(seg(lt, toy, toy + 0.3)) : 0, 0.03, 70);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: toy, gain: 0.5 }); cue(st + toy, 'boing', { gain: 0.5 }); }

  // 10 · "and the world waited more than 1,600 years"
  { const st = cutAt(9), wt = Wd('waited', 9) - st, six = Wd('sixteen', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 860], note: 'timeline 60 AD to 1712, marker crawls; 1,600+ YEARS slip', draw(lt, d, t) {
      K.parchment(14);
      K.timeline(['60', '500', '1000', '1500', '1712'], 170, 900, 740, eio(seg(lt, wt - 0.2, d)), lt > d - 0.3 ? 4 : 0);
      K.label('AD', 170, 1030, 34);
      K.slip('1,600+ YEARS', 540, 520, lt > six ? eob(seg(lt, six, six + 0.3)) : 0, -0.03, 72);
    } });
    cue(st, 'whoosh'); cue(st + wt, 'slide', { dur: 2.5, gain: 0.5 }); for (let k = wt + 0.3; k < 3.0; k += 0.45) cue(st + k, 'tock', { gain: 0.35 }); cue(st + six, 'pop'); }

  // 11 · "for steam to finally power the Industrial Revolution." — 1712, the beam engine
  { const st = cutAt(10), fi = Wd('finally', 10) - st, ind = Wd('industrial', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 860], zoom: 0.14, note: 'factory with rocking beam engine, ribbon 1712', draw(lt, d, t) {
      factory(t, lt > fi ? clamp((lt - fi) * 2) : 0);
      K.ribbon('1712', 540, 400, eob(seg(lt, 0.05, 0.4)), 100);
      K.slip('INDUSTRIAL REVOLUTION', 540, 620, lt > ind ? eob(seg(lt, ind, ind + 0.3)) : 0, 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + fi, 'thud', { gain: 0.5 }); cue(st + ind, 'pop', { gain: 0.6 }); }

  // 12 · the one ask
  { const st = cutAt(11), tell = Wd('tell', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 820], zoom: 0.08, note: 'Hero raises an arm beside his spinning engine; ? seal on "tell"', draw(lt, d, t) {
      K.parchment(2);
      aeolipile(720, 1080, 0.7, t, lt * 6, 1, 1);
      K.figure({ x: 300, y: 1360, h: 620, role: 'scholar', dir: 1, arm: lerp(0, 120, eio(seg(lt, 0.1, 0.6))) });
      K.slip('TOO EARLY?', 540, 340, eob(seg(lt, 0.2, 0.5)), -0.03, 64);
      if (lt > tell) K.seal(760, 600, eob(seg(lt, tell, tell + 0.3)) * 0.9, '?');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + tell, 'thud', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
