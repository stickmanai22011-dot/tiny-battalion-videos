// MindsetAfterHours #1: The Rope. Talent rings the bell once. Discipline comes back every night.
import { keys, clamp, lerp, ease, hash, pt, ACT } from '../src/rig.js';
import { view, person, pop, speak, fade, vignette, endcard } from '../src/film.js';
import { gym, rope, markY } from '../src/gym.js';
export const FORMAT = 'film', DUR = 37.2, SONG = { file: 'aura', drop: 20.6, songDrop: 48.15 };
const BELL = -1500, RX = -23;                                         // rope x = 0, the body hangs just left of it
const climb = (h0, h1, a, b, rest = []) => ({ x: [[0, RX]], y: [[a, h0], [b, h1], ...rest], d: [[a, h0], [b, h1], ...rest], acts: [[0, 'rope']] });
const SILS = [-190, -135, 60, 195];
const crowd = (g, t, jump, col = '#8a5634') => { g.save(); g.scale(.82, .82); SILS.forEach((x, i) => person(g, { x: [[0, x]], acts: [[0, i % 2 ? 'cheer' : 'idle']] }, t + i, { col, dark: '#75472a', outline: '#5c3620', extra: true })); g.restore(); };
// nights: [start, end, number, marks before, height reached]
const N = [[9.5, 12.4, 1, 0], [12.4, 14.5, 9, 1], [14.5, 16.5, 23, 3], [16.5, 18.5, 38, 5], [18.5, 20.6, 52, 6]];
export const SHOTS = [['talent', 0, 'Talent rings the bell in one go'], ['fail', 3.7, 'Discipline gets nowhere'], ['lamp', 7.2, 'everyone leaves, one lamp comes back on'], ['nights', 9.5, 'the marks climb'], ['final', 20.6, 'night 61, the whole rope'], ['morning', 28.4, 'Talent sees the marks'], ['line', 32.6, 'lesson + question']];
export const SAY = [['', .5, 1.6, 'Watch this.'], ['', 2.7, 3.6, 'Easy.'], ['', 5.6, 7, 'Give up, man.'], ['', 29.4, 31, '...who did that?']].map((s) => s[3].startsWith('...') ? [s[0], 29.4, 30.7, s[3]] : s);
export const CUES = [{ t: .2, type: 'whoosh' }, { t: 2.62, type: 'bell' }, { t: 5.05, type: 'slide', dur: .55 }, { t: 5.55, type: 'thud' }, { t: 5.9, type: 'laugh' }, { t: 7.2, type: 'click' }, { t: 7.55, type: 'click' }, { t: 7.9, type: 'click' }, { t: 8.75, type: 'click', gain: 1.5 }, { t: 8.78, type: 'boom', gain: .5 },
  ...N.flatMap(([a, b]) => [{ t: a, type: 'whoosh', gain: .6 }, { t: b - .95, type: 'slide', dur: .4 }, { t: b - .5, type: 'thud', gain: .8 }]),
  { t: 20.6, type: 'boom' }, { t: 24.5, type: 'crack', gain: .8 }, { t: 24.55, type: 'heart' }, { t: 25.1, type: 'heart' }, { t: 25.65, type: 'whoosh' }, { t: 27.6, type: 'bell' }, { t: 27.6, type: 'boom' }, { t: 28.4, type: 'whoosh', gain: .5 }, { t: 32.7, type: 'boom', gain: .6 }, { t: 34.1, type: 'boom', gain: .8 }];

export function draw(g, t) {
  g.fillStyle = '#08080d'; g.fillRect(0, 0, 1080, 1920);
  if (t < 3.7) {                                                      // Talent: up and done
    const c = climb(-150, -1250, .15, 2.6), y = keys(c.y, t), cy = lerp(-330, y + 40, ease(t / .7)), b = t > 2.6 ? Math.exp(-(t - 2.6) * .9) : 0;
    view(g, { x: 0, y: cy, z: 2.35, sh: 9 * b }, t, () => { gym(g, t, { night: 0, lamp: 0, top: -2400 }); crowd(g, t); rope(g, t, { night: 0, bell: b, sway: 0 }); const f = person(g, c, t, { tag: 'TALENT' }); speak(g, f, 'Watch this.', t, .5, 1.6, { dx: 52 }); speak(g, f, 'Easy.', t, 2.7, 3.6, { dx: 52 }); });
    fade(g, t > 2.6 ? .55 * Math.exp(-(t - 2.6) * 7) : 0, '255,240,200');
  } else if (t < 7.2) {                                               // Discipline: slides straight back down
    const u = 5.55, c = t < u ? { x: [[0, RX]], y: [[3.7, -60], [4.9, -205], [5.05, -205], [u, -8]], d: [[3.7, -60], [4.9, -205], [5.05, -205], [u, -205]], acts: [[0, 'rope'], [5.0, 'slide']] } : { x: [[0, -34]], acts: [[0, 'floor']] };
    view(g, { x: 0, y: -190, z: 2.5 + .12 * ease((t - 3.7) / 3), sh: t > u ? 12 * Math.exp(-(t - u) * 6) : 0 }, t, () => { gym(g, t, { night: 0, lamp: 0 }); crowd(g, t); rope(g, t, { night: 0, sway: 10 }); const tal = person(g, { x: [[0, 112]], acts: [[0, 'crossed', { dir: -1 }]] }, t, { tag: 'TALENT' }); person(g, c, t, { tag: 'DISCIPLINE' }); speak(g, tal, 'Give up, man.', t, 5.6, 7, { dx: -16, dy: -78, s: 23 }); });
    pop(g, 'HA HA HA', t, 5.75, 6.9, { y: 470, s: 92, col: '#ffcf4d', font: 'BC', rot: -.06 });
  } else if (t < 9.5) {                                               // lights out, then one lamp
    const off = (t > 7.2) + (t > 7.55) + (t > 7.9), on = t > 8.75 ? 1 : 0;
    view(g, { x: 0, y: -190, z: 2.62 }, t, () => { gym(g, t, { night: [0, .5, .8, 1][off], lamp: on }); rope(g, t, { sway: 4 }); if (t > 8.3) person(g, { x: [[0, -62]], acts: [[0, 'up']] }, t, on ? { tag: 'DISCIPLINE' } : { col: '#1d1d29', dark: '#171722' }); });
    fade(g, off === 3 && !on ? .55 : 0);
  } else if (t < 20.6) {                                              // the nights
    const n = N.find((q) => t < q[1]), [a, b, num, m] = n, reach = markY(num === 1 ? 0 : num === 9 ? 2 : num === 23 ? 4 : 5) + 64 - (num === 52 ? 30 : 0), slip = b - .95, land = b - .5, done = num === 1 ? 1 : num === 9 ? 3 : num === 23 ? 5 : num === 38 ? 6 : 7;
    const from = num === 1 ? -30 : reach + 270, down = t > slip, c = !down ? climb(from, reach, a, slip - .12) : { x: [[slip, RX], [land, -42]], y: [[slip, reach], [land, reach + 300]], acts: [[0, 'fall']] };
    if (down) c.y = [[slip, 0], [b, 0]].map(([s], i) => [s, i ? reach + 190 : reach]);
    const yy = keys(c.y, t), cam = lerp(yy + 10, reach + 30, down ? .5 : .35);
    view(g, { x: (hash(num) - .5) * 24, y: cam, z: 2.45 + .25 * ((t - a) / (b - a)), sh: down && t > land ? 10 * Math.exp(-(t - land) * 7) : 0 }, t, () => {
      gym(g, t, { lamp: 1, lampX: -120 }); rope(g, t, { marks: down || t > slip - .3 ? done : m, sway: down ? 16 : 3 }); const f = person(g, c, t, { tag: 'DISCIPLINE', sweat: num > 9 ? 1 : 0, glow: .25 + num / 130 });
      if (!down && t > slip - .3) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 10; k++) { const q = (t - slip + .3) * 3; g.beginPath(); g.arc((hash(k) - .5) * 70 * q, markY(done - 1) + (hash(k + 5) - .5) * 60 * q, 4 * (1 - q * .7), 0, 7); g.fill(); } }
    }, 540, 1080);
    pop(g, 'NIGHT ' + num, t, a + .05, b - .08, { y: 330, s: 138, col: num > 30 ? '#ffb65c' : '#f6f3ea' }); fade(g, clamp(1 - (t - a) / .16) * .9);
  } else if (t < 28.4) {                                              // night 61
    const c = { x: [[0, RX]], y: [[20.6, -60], [24.4, -1000], [24.5, -975], [25.7, -975], [27.55, -1250]], acts: [[0, 'rope'], [24.45, 'hang1', { blend: .02 }], [25.65, 'rope', { blend: .16 }]] }; c.d = c.y;
    if (t >= 24.45 && t < 25.65) { c.x = [[0, 0]]; c.y = [[0, -1150]]; }
    const y = t >= 24.4 && t < 25.7 ? -1035 : keys(c.y, t), hangs = t > 24.45 && t < 25.65, hit = t > 27.55 ? Math.exp(-(t - 27.55) * 1.1) : 0;
    view(g, { x: hangs ? 8 : 0, y: y + (hangs ? -20 : -50), z: hangs ? 3.5 : keys([[20.6, 2.9], [24.4, 2.25], [25.7, 2.6], [27.5, 2.2], [28.4, 2.35]], t, ease), sh: hangs ? 5 : 16 * hit + 2 }, t, () => {
      gym(g, t, { lamp: 1, lampX: -120, top: -2400 }); rope(g, t, { marks: 7, sway: hangs ? 8 : 2, bell: hit });
      if (hit) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(0, BELL); for (let k = 0; k < 14; k++) { g.rotate(Math.PI / 7); g.fillStyle = `rgba(255,205,110,${.2 * hit})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -50); g.lineTo(900, 50); g.fill(); } g.restore(); }
      if (!hangs && (t < 24 || t > 26)) for (let k = 4; k > 0; k--) person(g, c, Math.max(20.6, t - k * .05), { ghost: true, alpha: .1, col: '#ffb65c' });
      const f = person(g, c, t, { tag: hangs ? null : 'DISCIPLINE', glow: hangs ? .25 : 1, sweat: hangs ? 1 : 0 });
      for (let k = 0; k < 22; k++) { const q = (t * .8 + hash(k)) % 1; g.fillStyle = `rgba(255,190,100,${.8 * (1 - q)})`; g.beginPath(); g.arc((hash(k + 3) - .5) * 190, y + 190 * q + (hash(k + 8) - .5) * 160, 2.6, 0, 7); g.fill(); }
    }, 540, 1060);
    pop(g, 'NIGHT 61', t, 20.65, 23.4, { y: 330, s: 168, col: '#ff9d3c' }); if (hangs) { const v = g.createRadialGradient(540, 900, 200, 540, 900, 1100); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); }
    fade(g, t > 27.55 ? .9 * Math.exp(-(t - 27.55) * 5) : clamp(1 - (t - 20.6) / .12), '255,236,200');
  } else if (t < 32.6) {                                              // morning after
    const look = ease((t - 30.2) / 1.2), T = { x: [[28.4, 128], [29.3, 88]], acts: [[0, 'walk', { dir: -1 }], [29.3, 'up', { dir: -1 }]] }, D = { x: [[28.4, -60], [30.5, -104], [32.6, -390]], acts: [[0, 'walk', { dir: -1 }]] };
    view(g, { x: 0, y: lerp(-190, -745, look), z: lerp(2.4, .86, look) }, t, () => { gym(g, t, { night: 0, lamp: .25, lampX: -120, top: -2400, x0: -900, x1: 900 }); rope(g, t, { night: 0, marks: 7, bell: .35 * Math.exp(-(t - 28.4) * .5), sway: 5 }); person(g, D, t, { tag: 'DISCIPLINE', gear: 'pack' }); const f = person(g, T, t, { tag: 'TALENT' }); speak(g, f, '...who did that?', t, 29.4, 30.7, { dx: -30, s: 25 }); });
    fade(g, clamp(1 - (t - 28.4) / .3), '255,240,210');
  } else {
    view(g, { x: 0, y: -240, z: 2.2 }, t, () => { gym(g, t, { lamp: 1 }); rope(g, t, { marks: 7, sway: 3 }); }); fade(g, .62);
    endcard(g, t, [['TALENT', 560, 190, '#ffc44d', 32.75], ['RANG IT ONCE.', 740, 112, '#f6f3ea', 33.1], ['DISCIPLINE', 1000, 190, '#ffffff', 34.1], ['KEPT THE LAMP ON.', 1180, 112, '#ff9d3c', 34.5]], ['What night are you on?', 35.5], DUR);
  }
  vignette(g, .55);
}
