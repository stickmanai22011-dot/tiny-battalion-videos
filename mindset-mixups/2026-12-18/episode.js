// MindsetMixups #1: The Bus. Same bus, same puddle. One spirals, one shrugs.
import { keys, clamp, lerp, ease, hash, rr } from '../src/rig.js';
import { view, pop, fade } from '../src/film.js';
import { W, H, subscribe } from '../src/util.js';
import { actor, bubble, SPIRAL, SHRUG } from '../src/toon.js';
import { street, stop, bus, puddle, splash, dog, shop, bun, cell, sock, rainfx } from '../src/street.js';
export const FORMAT = 'split', MOVES = [[25.6, 26.12]], SIGNS = ['BUS', 'BUNS', '8:15', 'SORRY'], DUR = 38.4, SONG = { file: 'funk', drop: 3.05, songDrop: 23.25 };
export const SHOTS = [['run', 0, 'both run for the bus'], ['splash', 3.05, 'the puddle'], ['react', 4.2, 'spiral / shrug'], ['second', 9.2, 'the next bus comes, only one misses it'], ['irony', 15.4, 'the missed bus broke down'], ['dusk', 20.6, 'two very different evenings'], ['merge', 25.6, 'the split breaks'], ['line', 33.4, 'lesson + question']];
export const CUES = [{ t: .1, type: 'bus', dur: 2.8 }, { t: 3.05, type: 'splash' }, { t: 3.05, type: 'boom', gain: .6 }, { t: 4.7, type: 'pop' }, { t: 5.5, type: 'pop' }, { t: 9.3, type: 'bus', dur: 4.6, gain: .8 }, { t: 11.2, type: 'ding' }, { t: 13.9, type: 'record' }, { t: 14, type: 'pop' }, { t: 12.2, type: 'bark' }, { t: 15.4, type: 'whoosh' }, { t: 15.5, type: 'rain', dur: 9.6 }, { t: 17.3, type: 'pop' }, { t: 17.4, type: 'thunder', gain: .5 }, { t: 22.4, type: 'bark', gain: .7 }, { t: 25.6, type: 'whoosh' }, { t: 25.7, type: 'boom', gain: .6 }, { t: 28.2, type: 'bark' }, { t: 29.8, type: 'pop' }, { t: 33.5, type: 'boom', gain: .6 }, { t: 34.8, type: 'boom', gain: .8 }];
const A = { x: [[0, -172], [2.75, 250], [5.9, 250], [7.2, 165], [8.6, 262], [13.6, 262]], acts: [[0, 'sprint'], [2.7, 'ready'], [3.1, 'headhold', { blend: .12 }], [5.9, 'walk', { dir: -1 }], [7.2, 'walk'], [8.6, 'rant', { dir: -1 }], [13.85, 'coyote', { blend: .08 }], [14.5, 'headhold']] };
const B = { x: [[0, -172], [2.75, 250], [6.7, 250], [11.0, 900], [12.1, 900], [15.6, 1370], [20.6, 2080]], acts: [[0, 'sprint'], [2.7, 'ready'], [3.1, 'look', { blend: .12 }], [4.5, 'shrug'], [6.6, 'walk'], [11.0, 'hold'], [17.0, 'hold']] };
const second = (t) => keys([[9.3, -900], [11.0, 420], [12.3, 420], [14.3, 1500]], t, (k) => k * k * (3 - 2 * k)), first = (t) => 420 + (t < 1.5 ? 0 : 520 * (t - 1.5) ** 2);
function top(g, t) {                                                  // Spiral never leaves the stop
  const mood = t < 2.6 ? 'shock' : t < 8.4 ? 'panic' : t < 13.8 ? 'rage' : t < 15.4 ? 'shock' : 'sad', rainy = clamp((t - 15.4) / .8), cx = keys([[0, 185], [2.7, 230]], t, ease), zoom = t < 2.8 ? keys([[0, 1.1], [1.5, 1.14], [2.8, 1.46]], t, ease) : t > 4.4 && t < 5.9 ? 1.95 : t > 13.8 && t < 15.4 ? 1.95 : 1.46;
  view(g, { x: t > 4.4 ? 270 : cx, y: zoom > 1.8 ? -168 : -140, z: zoom, sh: t > 3.05 && t < 3.6 ? 14 * (3.6 - t) : 0 }, t, () => {
    street(g, t, { mood: 'cool', day: clamp((t - 18) / 7), camx: 200 }); stop(g, 70); puddle(g, 330, 120, t > 3.1 ? .55 : 1);
    const sit = { x: [[0, 70]], acts: [[0, 'curb']] }, c = t > 15.4 ? sit : A, f = actor(g, c, SPIRAL, t, { mood, wet: t > 3.1 ? 1 : 0, look: t > 8.6 && t < 13.8 ? .3 : 0, near: t > 8.5 && t < 13.8 ? cell : null });
    if (t < 3.6) bus(g, first(t), t); if (t > 9.2 && t < 14.4) { bus(g, second(t), t, { col: '#f2b632', moving: t < 11 || t > 12.3 }); }
    splash(g, 330, t - 3.05); rainfx(g, t, 200, rainy);
    bubble(g, f, 'WAIT!', t, .4, 2.5, { s: 30, dx: 10, loud: true }); bubble(g, f, 'MY DAY|IS OVER!', t, 4.5, 5.9, { dx: 92, dy: -62, s: 27, loud: true }); bubble(g, f, 'WHY IS IT|ALWAYS ME?!', t, 7, 9, { dx: 0, s: 25, loud: true }); bubble(g, f, 'AND ANOTHER|THING...', t, 9.6, 12.8, { dx: -30, s: 25 }); bubble(g, f, '...no.', t, 13.95, 15.3, { dx: 80, dy: -60, s: 30 }); bubble(g, f, 'Everyone|hates me.', t, 17.3, 20, { dx: 96, dy: -60, s: 25 }); bubble(g, f, 'Even the rain.', t, 21, 23.8, { dx: 108, dy: -60, s: 25 });
  });
}
function bottom(g, t) {                                               // Shrug keeps moving
  const bx = keys(B.x, t), cx = t < 2.7 ? keys([[0, 185], [2.7, 230]], t, ease) : lerp(230, bx + 60, ease((t - 6.6) / 1.2)), zoom = t < 2.8 ? keys([[0, 1.1], [1.5, 1.14], [2.8, 1.46]], t, ease) : t > 4.4 && t < 6.4 ? 1.95 : 1.46;
  if (t > 20.6) { view(g, { x: 2300, y: -136, z: 1.55 }, t, () => { street(g, t, { mood: 'warm', day: 1, camx: 2200 }); bench(g, 2300); const f = actor(g, { x: [[0, 2300]], acts: [[0, 'bench']] }, SHRUG, t, { mood: 'happy', look: .4 }); dog(g, 2412, t, { run: 0 }); bubble(g, f, 'Good day,|honestly.', t, 22.2, 24.9, { s: 27, dx: -40 }); }); return; }
  view(g, { x: t > 4.4 && t < 6.6 ? 270 : cx, y: zoom > 1.8 ? -168 : -140, z: zoom, sh: t > 3.05 && t < 3.6 ? 14 * (3.6 - t) : 0 }, t, () => {
    street(g, t, { mood: 'warm', day: clamp((t - 14) / 9), camx: cx }); stop(g, 70); puddle(g, 330, 120, t > 3.1 ? .55 : 1); shop(g, 960, 'BUNS'); const brk = 1830; bus(g, t < 3.6 ? first(t) : brk, t, t < 3.6 ? {} : { smoke: 1, moving: 0, flat: 1 });
    if (t > 11.8) dog(g, keys([[11.8, 1330], [12.6, 1010], [13.0, 985], [15.6, 1255], [20.6, 1965]], t), t, { dir: t < 12.8 ? -1 : 1 });
    const f = actor(g, B, SHRUG, t, { mood: t < 2.6 ? 'shock' : t < 3.9 ? 'shock' : t > 16.6 && t < 18.4 ? 'shock' : t > 11 ? 'happy' : 'calm', wet: t > 3.1 ? clamp((12 - t) / 5) : 0, near: t > 11.1 ? bun : null, look: t > 16 ? .5 : 0 });
    splash(g, 330, t - 3.05);
    bubble(g, f, 'WAIT!', t, .4, 2.5, { s: 30, dx: 10, loud: true }); bubble(g, f, 'Free shower.', t, 4.6, 6.4, { dx: 92, dy: -70, s: 28 }); bubble(g, f, "I'll walk.", t, 7, 8.8, { s: 28, dx: 20 }); bubble(g, f, 'You want some?', t, 12.8, 14.8, { s: 26, dx: 60 }); bubble(g, f, "Wait. That's|MY bus.", t, 17.2, 20, { s: 27, dx: -20 });
  });
}
const bench = (g, x) => { g.fillStyle = '#1b1630'; rr(g, x - 96, -56, 250, 22, 6); g.fill(); g.fillStyle = '#b9824a'; rr(g, x - 91, -51, 240, 12, 4); g.fill(); g.fillStyle = '#1b1630'; for (const d of [-80, 126]) g.fillRect(x + d, -36, 14, 36); };
function merged(g, t) {                                               // one picture again
  const C = { x: [[25.6, 330], [27.6, 182]], acts: [[0, 'walk', { dir: -1 }], [27.6, 'idle', { dir: -1 }], [28.4, 'bench', { dir: -1 }], [29.7, 'offer', { dir: -1 }], [31.6, 'bench', { dir: -1 }]] }, D = { x: [[0, 20]], acts: [[0, 'curb'], [29.4, 'bench']] };
  view(g, { x: 172, y: -190, z: keys([[25.6, 1.6], [28.6, 1.95], [33.4, 2]], t, ease) }, t, () => {
    street(g, t, { mood: 'night', camx: 60 }); stop(g, 100, 1); const s = actor(g, D, SPIRAL, t, { mood: t < 28 ? 'sad' : t < 30.6 ? 'flat' : 'happy', look: t > 27.6 ? .8 : 0 }); dog(g, keys([[25.6, 390], [27.8, 290]], t), t, { dir: -1, run: t < 27.8 });
    const k = actor(g, C, SHRUG, t, { mood: 'happy', look: .4, near: t > 29.7 && t < 31.6 ? (q) => { q.save(); q.scale(1.15, 1.15); sock(q, '#16b8a6', '#fff6e5'); q.restore(); } : null });
    bubble(g, k, 'Dry sock?', t, 29.8, 31.5, { s: 27, dx: 10 }); bubble(g, s, "...it doesn't|match.", t, 31.1, 32.2, { s: 23, dx: 34 }); bubble(g, k, 'They never do.', t, 32.1, 33.5, { s: 25, dx: 14 });
  }, 540, 1060);
}
const panel = (g, y, h, P, fn, t) => { g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); if (globalThis.AUDIT) AUDIT.clip = t < 25.6 ? [0, y, W, h] : null; g.translate(0, y + h * .5 - 960 + 14); fn(g, t); g.restore(); if (globalThis.AUDIT) AUDIT.clip = null; g.font = '38px Bowl'; g.textBaseline = 'middle'; g.textAlign = 'left'; const w = g.measureText(P.name).width + 44; g.fillStyle = '#1b1630'; rr(g, 130, y + 16, w, 58, 14); g.fill(); g.fillStyle = P.chip; g.fillText(P.name, 152, y + 47); };
export function draw(g, t) {
  g.fillStyle = '#1b1630'; g.fillRect(0, 0, W, H); const m = ease((t - 25.6) / .5), Y = 296, HH = 642;
  if (t < 26.1) { panel(g, Y - 400 * m, HH, SPIRAL, top, t); panel(g, Y + HH + 12 + 900 * m, HH, SHRUG, bottom, t); }
  if (t >= 25.6) { g.save(); const gap = 1920 * m; g.beginPath(); g.rect(0, 1072 * (1 - m), W, gap); g.clip(); merged(g, t); g.restore(); }
  if (t < 26.1) { g.fillStyle = '#1b1630'; g.fillRect(0, 0, W, 292 * (1 - m)); g.save(); g.globalAlpha = 1 - m; g.font = '74px Bowl'; g.textBaseline = 'middle'; const a = 'SAME BUS.', b = ' SAME PUDDLE.', s = Math.min(1, 772 / (g.measureText(a + b).width)); g.translate(540, 252); g.scale(s, s); const wa = g.measureText(a).width, wb = g.measureText(b).width; g.textAlign = 'left'; g.fillStyle = '#fff6e5'; g.fillText(a, -(wa + wb) / 2, 0); g.fillStyle = '#ffc22e'; g.fillText(b, -(wa + wb) / 2 + wa, 0); g.restore(); }
  if (t > 33.4) { fade(g, .72 * ease((t - 33.4) / .4), '20,16,44'); const L = [["YOU MISSED", 560, 112, '#fff6e5', 33.6], ['THE BUS.', 700, 150, '#8f9cff', 33.9], ["NOT THE", 930, 112, '#fff6e5', 34.8], ['DAY.', 1090, 210, '#ffb03c', 35.1]]; for (const [x, y, s, col, at] of L) pop(g, x, t, at, 99, { y, s, col, font: 'Bowl', ink: '#1b1630' }); if (t > 36) { g.globalAlpha = clamp((t - 36) / .2); g.font = '800 60px BC'; g.textAlign = 'center'; g.fillStyle = '#e8e2ff'; g.fillText('Do you spiral or shrug?', 540, 1330); g.globalAlpha = 1; subscribe(g, t, 36.35, 1450); } }
}
