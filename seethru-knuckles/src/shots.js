// SEETHRU · What really happens when you crack your knuckles. Shot list + sound cues.
// Safe area for anything readable: x 130-950, y 220-1580.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, fillAll, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

// ═════════ new components (flat, palette only) ═════════
/** one finger bone, vertical, from y0 to y1 (y0 < y1), knobbed ends */
function bone(x, y0, y1, w) {
  rr(x - w / 2, y0, w, y1 - y0, w / 2); ctx.fillStyle = C.cyan; ctx.fill();
  ell(x, y0 + w * 0.35, w * 0.62, w * 0.42, C.cyan); ell(x, y1 - w * 0.35, w * 0.62, w * 0.42, C.cyan);
  ctx.save(); ctx.globalAlpha = 0.35; rr(x - w * 0.12, y0 + w * 0.6, w * 0.24, Math.max(0, y1 - y0 - w * 1.2), w * 0.12); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
}
/** knuckle close-up (x-ray): capsule + two bones. gap = joint opening px, bub 0..1 = gas bubble, dx = top bone slide */
function knuckle(x, y, s, gap = 0, bub = 0, dx = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ry = 150 + gap * 0.55;
  ctx.beginPath(); ctx.ellipse(0, 0, 215, ry, 0, 0, TAU); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
  bone(dx, -640, -gap / 2 - 6, 170);
  bone(0, gap / 2 + 6, 640, 180);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd === -1 ? dx : 0, sd * (gap / 2 + 14), 104, 20, 0, 0, TAU); ctx.fillStyle = C.white; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.ellipse(0, 0, 215, ry, 0, 0, TAU); ctx.strokeStyle = C.pink; ctx.lineWidth = 16; ctx.stroke();
  if (bub > 0) {
    const rx = bub * 118, ryb = bub * Math.max(30, gap / 2 + 18);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ryb, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
    ell(-rx * 0.4, -ryb * 0.35, rx * 0.22, ryb * 0.18, C.cyan, -0.3);
  }
  ctx.restore();
}
/** flat hand, fingers up. o = { xr (x-ray), flip (mirror), rot, flex 0..1 (fingers curl down a bit) } */
function hand(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
  const F = [[-84, 170], [-28, 205], [28, 195], [84, 160]], fl = 1 - (o.flex || 0) * 0.25;
  const shapes = () => {
    const out = [];
    out.push(() => rr(-115, -30, 230, 220, 70));
    out.push(() => rr(-78, 150, 156, 160, 30));
    for (const [fx, len] of F) out.push(() => rr(fx - 25, -30 - len * fl, 50, len * fl + 50, 25));
    out.push(() => { ctx.save(); ctx.translate(-104, 110); ctx.rotate(-0.75); rr(-26, -160, 52, 170, 26); ctx.restore(); });
    return out;
  };
  const [edge, body, lw] = o.xr ? [C.cyan, C.xnavy, 12] : [C.skinShade, C.skin, 12];
  for (const f of shapes()) { f(); ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); }
  for (const f of shapes()) { f(); ctx.fillStyle = body; ctx.fill(); }
  if (o.xr) {
    for (const [fx, len] of F) {
      const L0 = len * fl, segs = [0.42, 0.32, 0.26]; let yy = -18;
      for (const k of segs) { const h = L0 * k; bone(fx, yy - h + 6, yy - 6, 26); circle(fx, yy, 7, C.cyan); yy -= h; }
      line([[fx * 0.8, 150], [fx, -10]], C.cyan, 16);
    }
    ctx.save(); ctx.translate(-104, 110); ctx.rotate(-0.75); bone(0, -150, -70, 26); bone(0, -64, 0, 26); ctx.restore();
    for (const bx of [-40, 0, 40]) circle(bx, 175, 18, C.cyan);
  } else {
    ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [fx, len] of F) for (const k of [0.34, 0.68]) { const yy = -30 - len * fl * k + 20; ctx.beginPath(); ctx.moveTo(fx - 12, yy); ctx.lineTo(fx + 12, yy); ctx.stroke(); }
  }
  ctx.restore();
}
/** pressure gauge. val 1 = high (right) .. 0 = low (left) */
function gauge(x, y, s, val) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 300, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineCap = 'butt'; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.arc(0, 0, 245, Math.PI, Math.PI * 1.33); ctx.strokeStyle = C.red; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 245, Math.PI * 1.36, TAU); ctx.strokeStyle = C.cyan; ctx.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; line([[Math.cos(a) * 200, Math.sin(a) * 200], [Math.cos(a) * (i % 5 ? 175 : 150), Math.sin(a) * (i % 5 ? 175 : 150)]], C.ink, i % 5 ? 6 : 10); }
  ctx.save(); ctx.rotate(Math.PI + val * Math.PI); rr(-10, -12, 250, 24, 12); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 34, C.ink);
  ctx.restore();
}
/** MRI scanner ring (front view) */
function mri(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-330, 300, 660, 110, 36); ctx.fillStyle = C.gumEdge; ctx.fill();
  circle(0, 0, 380, C.white); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 380, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.strokeStyle = C.gumEdge; ctx.lineWidth = 10; ctx.stroke();
  circle(0, 0, 220, C.navy); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
  circle(0, -340, 14, (Math.floor(t * 3) % 2) ? C.cyan : C.gumEdge);
  ctx.restore();
}
/** comment bubble with a "?" */
function commentBubble(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-160, -120, 320, 220, 56); ctx.moveTo(-70, 96); ctx.lineTo(-110, 170); ctx.lineTo(-10, 98);
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
  bigText('?', x, y - 8 * s, 150 * s, C.yellow);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · HOOK: he cracks his knuckles, then freezes, worried
  {
    const st = cut(0), crack = Wd('cracking', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'room, hands squeeze, CRACK on "cracking", worried face',
      draw(lt) {
        K.room();
        const sq = lt < crack ? eio(seg(lt, 0.1, crack)) : 1;
        const pose = { e: [lerp(225, 205, sq), -40], h: [lerp(70, 36, sq), -120] };
        const hit = lt > crack, shake = hit ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - crack) * 2) : 0;
        K.man({ x: 540 + shake, y: 1180, s: 1.6, arm: pose, armL: pose, eyes: hit ? 'wide' : 'n', mouth: hit ? 'o' : 'smile', brow: hit ? 1 : 0.2, frown: hit });
        if (hit) { K.burst(540, 990, 1.6, clamp(1 - (lt - crack) * 1.5)); bigText('CRACK!', 760, 470, 110, C.yellow, -0.15, eob(seg(lt, crack, crack + 0.18))); }
        K.shockLines(540, 625, 300, hit ? clamp((lt - crack - 0.3) * 4) : 0);
      } });
    cue(st + crack, 'pop', { gain: 0.9 }); cue(st + crack + 0.05, 'thud', { gain: 0.4 });
  }

  // 2 · MRI: a hand slides into the scanner
  {
    const st = cut(1), tag = Wd('mri', 1) - st, ins = Wd('inside', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.2, note: 'x-ray film, MRI ring, hand slides in, scan pulses',
      draw(lt, d, t) {
        K.xray(t); mri(540, 820, 1, t);
        const hx = lerp(-260, 470, eio(seg(lt, 0.1, 1.2)));
        hand(hx, 820, 0.62, { xr: true, rot: Math.PI / 2 });
        if (lt > 1.1) for (let i = 0; i < 3; i++) { const ph = ((lt - 1.1) * 0.9 + i / 3) % 1; ctx.beginPath(); ctx.arc(540, 820, 40 + ph * 190, 0, TAU); ctx.strokeStyle = C.cyan; ctx.globalAlpha = (1 - ph) * 0.8; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill('MRI SCAN', 540, 330, 72, C.ink, C.white, lt > tag ? eob(seg(lt, tag, tag + 0.22)) : 0);
        if (lt > ins && lt < ins + 0.25) { ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.25 * (1 - (lt - ins) / 0.25); ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1; }
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.0 }); cue(st + tag, 'pop', { gain: 0.6 }); cue(st + 1.2, 'sparkle', { dur: 1.4, gain: 0.5 });
  }

  // 3 · the knuckle: a capsule of fluid
  {
    const st = cut(2), cap = Wd('capsule', 2) - st, fl = Wd('fluid', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.1, note: 'knuckle close-up, CAPSULE + FLUID tags',
      draw(lt, d, t) {
        K.xray(t); knuckle(540, 800, 0.9, 0, 0, 0);
        for (let i = 0; i < 8; i++) { const a = t * 0.8 + i * 0.8; circle(540 + Math.cos(a) * 140, 800 + Math.sin(a * 1.3) * 18, 6, C.cyan); }
        K.tag('CAPSULE', 330, 380, 420, 690, 60, lt > cap ? eob(seg(lt, cap, cap + 0.22)) : 0);
        K.tag('FLUID', 770, 1150, 610, 820, 60, lt > fl ? eob(seg(lt, fl, fl + 0.22)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cap, 'pop', { gain: 0.5 }); cue(st + fl, 'pop', { gain: 0.5 });
  }

  // 4 · pull the bones apart
  {
    const st = cut(3), pull = Wd('pull', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.12, note: 'bones separate, arrows pull up and down',
      draw(lt, d, t) {
        K.xray(t);
        const g = 120 * eio(seg(lt, pull, pull + 0.9));
        knuckle(540, 800, 0.9, g, 0, 0);
        const a = lt > pull ? clamp((lt - pull) * 5) : 0, o = 30 * eio(seg(lt, pull, pull + 0.9));
        K.arrow(860, 520 - o, 240, -Math.PI / 2, a); K.arrow(860, 1080 + o, 240, Math.PI / 2, a);
      } });
    cue(st, 'whoosh'); cue(st + pull, 'slide', { dur: 0.9 });
  }

  // 5 · pressure drops fast
  {
    const st = cut(4), drop = Wd('drops', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 780], note: 'gauge needle falls into the red on "drops"',
      draw(lt, d, t) {
        K.xray(t);
        const v = lt < drop ? 0.82 + Math.sin(lt * 9) * 0.02 : lerp(0.82, 0.08, eo(seg(lt, drop, drop + 0.35)));
        gauge(540, 860, 1.25, v);
        K.pill('PRESSURE', 540, 1020, 70, C.ink, C.white, eob(seg(lt, 0.1, 0.35)));
        if (lt > drop + 0.3) K.arrow(540, 380, 220, Math.PI / 2, clamp((lt - drop - 0.3) * 5));
      } });
    cue(st, 'whoosh'); cue(st + drop, 'zip');
  }

  // 6 · a gas bubble forms → POP
  {
    const st = cut(5), bub = Wd('bubble', 5) - st, pop = Wd('pop', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.18, note: 'bubble inflates in the joint, POP! on "pop"',
      draw(lt, d, t) {
        K.xray(t);
        const b = lt > bub ? eob(seg(lt, bub, bub + 0.45)) : 0;
        const sh = lt > pop ? Math.sin(lt * 80) * 8 * Math.max(0, 1 - (lt - pop) * 3) : 0;
        knuckle(540 + sh, 800, 0.9, 120, b, 0);
        if (lt > pop) { K.burst(540, 800, 3.2, clamp(1 - (lt - pop) * 1.6)); bigText('POP!', 760, 430, 130, C.yellow, -0.15, eob(seg(lt, pop, pop + 0.18))); }
      } });
    cue(st, 'whoosh'); cue(st + bub, 'bubbles', { dur: 0.6, gain: 0.6 }); cue(st + pop, 'pop', { gain: 1 });
  }

  // 7 · not grinding or snapping (myth) → red X
  {
    const st = cut(6), grind = Wd('grinding', 6) - st, snap = Wd('snapping', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'bones grind (the myth), red X on "snapping"',
      draw(lt, d, t) {
        K.xray(t);
        const dx = lt > grind && lt < snap + 0.2 ? Math.sin(lt * 40) * 22 : 0;
        knuckle(540, 800, 0.9, 0, 0, dx);
        if (lt > grind && lt < snap + 0.2) for (let i = 0; i < 5; i++) { const a = rnd(i + Math.floor(lt * 12)) * TAU; line([[540 + Math.cos(a) * 120, 800 + Math.sin(a) * 30], [540 + Math.cos(a) * 200, 800 + Math.sin(a) * 70]], C.yellow, 8); }
        if (lt > snap) K.redX(540, 800, lerp(1.9, 1.05, eo(seg(lt, snap, snap + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + grind, 'sizzle', { dur: snap - grind, gain: 0.4 }); cue(st + snap + 0.1, 'slam');
  }

  // 8 · the bubble stays ~20 minutes
  {
    const st = cut(7), tw = Wd('twenty', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 780], note: 'stopwatch sweeps, "20 MIN" pill on "twenty"',
      draw(lt, d, t) {
        K.xray(t);
        K.stopwatch(540, 720, 1.1, lt * 2.6);
        K.pill('20 MIN', 540, 1120, 76, C.red, C.white, lt > tw ? eob(seg(lt, tw, tw + 0.22)) : 0);
      } });
    cue(st, 'whoosh'); for (let k = 0.3; k < 2.3; k += 0.5) cue(st + k, 'tock', { gain: 0.4 }); cue(st + tw, 'pop', { gain: 0.6 });
  }

  // 9 · can't crack it twice
  {
    const st = cut(8), cr = Wd('crack', 8) - st, tw = Wd('twice', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 900], note: 'he squeezes again: nothing. NO POP pill, frown',
      draw(lt) {
        K.room();
        const sq = eio(seg(lt, cr - 0.3, cr)) - eio(seg(lt, cr + 0.4, cr + 0.7)) * 0.6;
        const pose = { e: [lerp(225, 205, sq), -40], h: [lerp(70, 36, sq), -120] };
        const fail = lt > tw - 0.2;
        K.man({ x: 540, y: 1200, s: 1.6, arm: pose, armL: pose, mouth: fail ? 'flat' : 'smile', frown: fail, brow: fail ? 0 : 0.3, look: fail ? -0.6 : 0 });
        K.pill('NO POP', 540, 330, 80, C.red, C.white, lt > tw ? eob(seg(lt, tw, tw + 0.22)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.5 });
  }

  // 10 · but arthritis?
  {
    const st = cut(9), ar = Wd('arthritis', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], zoom: 0.1, note: 'warning triangle, ARTHRITIS? pill',
      draw(lt) {
        fillAll(C.bg);
        const pu = Math.sin(lt * 7) * 0.5 + 0.5;
        K.warning(540, 640, eob(seg(lt, 0.05, 0.35)) * 1.6 * (1 + pu * 0.04));
        K.pill('ARTHRITIS?', 540, 1030, 82, C.red, C.white, lt > ar ? eob(seg(lt, ar, ar + 0.22)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'alarm', { dur: 1.4, gain: 0.5 }); cue(st + ar, 'pop', { gain: 0.6 });
  }

  // 11 · one doctor cracked only his LEFT hand for 60 years
  {
    const st = cut(10), left = Wd('left', 10) - st, six = Wd('sixty', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 860], note: 'two hands; left one pops again and again; year counter to 60',
      draw(lt) {
        fillAll(C.bg);
        const on = lt > left, beat = on ? (lt * 2.4) % 1 : 1;
        hand(310, 860, 0.85, { flip: true, flex: on ? (beat < 0.25 ? 1 : 0) : 0 });
        hand(770, 860, 0.85, {});
        if (on) K.burst(310, 700, 1.5, clamp(1 - beat * 3));
        K.pill('LEFT', 310, 450, 64, C.red, C.white, on ? eob(seg(lt, left, left + 0.22)) : 0);
        K.pill('NEVER', 770, 450, 64, C.ink, C.white, on ? eob(seg(lt, left + 0.25, left + 0.47)) : 0);
        const n = Math.round(lerp(1, 60, eio(seg(lt, left, six + 0.3))));
        if (lt > left) K.pill(`${n} YEARS`, 540, 1165, 70, C.ink, C.yellow, 1);
      } });
    cue(st, 'whoosh'); for (let k = left; k < cut(11) - st; k += 1 / 2.4) cue(st + k, 'pop', { gain: 0.35 }); cue(st + six + 0.3, 'thud');
  }

  // 12 · compared both hands: neither had arthritis
  {
    const st = cut(11), ne = Wd('neither', 11) - st, ar = Wd('arthritis', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 820], note: 'both hands x-ray, ARTHRITIS pill gets the red X',
      draw(lt, d, t) {
        K.xray(t);
        hand(310, 780, 0.85, { xr: true, flip: true }); hand(770, 780, 0.85, { xr: true });
        const p = lt > ne ? eob(seg(lt, ne, ne + 0.22)) : 0;
        K.pill('ARTHRITIS', 540, 1070, 90, C.ink, C.white, p);
        if (lt > ar) K.redX(540, 1070, lerp(1.2, 0.7, eo(seg(lt, ar, ar + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1.0, gain: 0.4 }); cue(st + ne, 'pop', { gain: 0.5 }); cue(st + ar + 0.1, 'slam');
  }

  // 13 · the one ask: who's the loudest cracker you know?
  {
    const st = cut(12), tell = Wd('tell', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 760], note: 'hero points at camera, comment bubble on "tell"',
      draw(lt) {
        K.room();
        const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1290, s: 2.0, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 9) * 0.25 : 0, mouth: 'grin', brow: 0.4, smirk: true });
        commentBubble(790, 380, lt > tell ? eob(seg(lt, tell, tell + 0.25)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tell, 'pop', { gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
