// "Conquered with cats" (Battle of Pelusium, 525 BC, legend told by Polyaenus) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 874;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 2;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout ----------
// desert at the origin, fortress of Pelusium (wall at z = -3.5, gate pylons at x 0) at FORT, temple court at TEMPLE
export const FORT = [60, 0, 0], TEMPLE = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 98, light: 'desert' },
  { id: 'egypt', a: 98, b: 195, light: 'desert' },
  { id: 'march', a: 195, b: 310, light: 'desert' },
  { id: 'sacred', a: 310, b: 394, light: 'temple' },
  { id: 'cats', a: 394, b: 527, light: 'desert' },
  { id: 'bows', a: 527, b: 622, light: 'desert' },
  { id: 'nobody', a: 622, b: 694, light: 'desert' },
  { id: 'fell', a: 694, b: 767, light: 'desert' },
  { id: 'twist', a: 767, b: 874, light: 'evening' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const MEOW = 40, YEAR = 112, POINT = 262, LOVE = 328, LOWER = 572, SHAKE = 650, FALL = 712, PERS = 726, BUTTON_F = 842;
export const FLASH = [[98, 6], [195, 5], [310, 6], [394, 5], [527, 6], [622, 5], [694, 6], [767, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[MEOW, 0.3], [YEAR, 0.35], [POINT, 0.3], [LOVE, 0.3], [LOWER, 0.45], [PERS, 0.5], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [x, y, z];
const F0 = (x, y, z) => [FORT[0] + x, y, FORT[2] + z];
const E0 = (x, y, z) => [TEMPLE[0] + x, y, TEMPLE[2] + z];
// marching column in the 'cats' shot moves along +x
const colX = (f) => -3.2 + (f - 394) * 0.022;

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(T0(0.4, 0.55, 5.6), T0(0, 0.9, 0.5), 48, -1), C(T0(0.1, 0.6, 4.2), T0(0, 0.85, 0.5), 44, 1), sstep(t)); break;
    case 'egypt': c = glide(C(F0(-1.2, 1.4, 8.2), F0(0, 2.2, -2.0), 52, -1), C(F0(0.4, 1.4, 6.4), F0(0, 1.9, -2.0), 50, 1), sstep(t)); break;
    case 'march': c = glide(C(T0(2.2, 1.3, 6.5), T0(0.6, 1.25, 1.0), 46, 1), C(T0(1.4, 1.35, 5.2), T0(0.9, 1.3, 1.0), 44, -1), sstep(t)); break;
    case 'sacred': c = glide(C(E0(-1.0, 1.5, 6.2), E0(0, 1.4, -0.8), 48, -1), C(E0(0.4, 1.5, 5.0), E0(0, 1.4, -0.8), 46, 1), sstep(t)); break;
    case 'cats': { const x = colX(f); c = C(T0(x + 0.9, 1.15, 5.4), T0(x + 0.3, 1.05, 0.6), 52, 0); c.roll = 1.5 * Math.sin(t * 3); break; }
    case 'bows': c = glide(C(F0(-1.0, 1.0, 6.4), F0(0, 1.4, -0.5), 50, -1), C(F0(0.6, 1.1, 5.2), F0(0, 1.35, -0.5), 48, 1), sstep(t)); break;
    case 'nobody': c = glide(C(F0(0.9, 0.9, 3.8), F0(0.2, 1.0, 0.4), 46, -1), C(F0(0.6, 0.85, 3.0), F0(0.2, 0.95, 0.4), 44, 1), sstep(t)); break;
    case 'fell': c = glide(C(F0(1.6, 1.2, 8.4), F0(0.3, 2.2, -1.5), 52, 1), C(F0(0.6, 1.3, 7.2), F0(0.2, 2.2, -1.5), 50, -1), sstep(t)); break;
    case 'twist': c = glide(C(F0(0.3, 1.25, 3.5), F0(0, 0.35, 0.4), 46, -1), C(F0(0.1, 1.05, 3.1), F0(0, 0.35, 0.4), 44, 1), sstep((f - 769) / 90)); c.roll += f >= BUTTON_F ? 2.5 * easeOut((f - BUTTON_F) / 10) : 0; break;
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [5, dist(T0(0, 0.5, 1.6))];
    case 'nobody': return [4, dist(F0(0.2, 0.9, 0.5))];
    case 'twist': return [5, dist(F0(0, 0.4, 0.8))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 1], egypt: FORT, march: [0, 0, 1], sacred: TEMPLE, cats: [colX(f), 0, 1], bows: FORT, nobody: FORT, fell: FORT, twist: FORT }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const pp = (id, who, seed, f, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
const CATS = ['#e8a050', '#9a9aa4', '#f4efe4', '#3a3440', '#d8b078'];
const CATDK = ['#c07a34', '#74747e', '#c8c0b4', '#1e1a22', '#b08a50'];
// sitting cat whose card bottom rests on the ground at base (size = width in m)
const sitCat = (id, f, base, ci, size = 0.5, o = {}, flip = false) => FX(id, 'cat', [base[0], base[1] + size * 300 / 320 / 2, base[2]], 0, size, { o: { col: CATS[ci], dk: CATDK[ci], tail: q2((f / 40 + ci * 0.3) % 1), ...o }, flip });
const walkCat = (id, f, base, ci, size = 0.5, flip = false) => FX(id, 'cat', [base[0], base[1] + size * 300 / 320 / 2 + 0.02 * Math.abs(Math.sin(f * 0.4 + ci)), base[2]], 0, size, { o: { col: CATS[ci], dk: CATDK[ci], walk: q2((f / 14 + ci * 0.25) % 1), tail: q2((f / 30) % 1) }, flip });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      push(sitCat('c0', f, T0(0, 0, 1.6), 0, 0.62, { yawn: f >= MEOW && f < MEOW + 16 ? q1(Math.sin(Math.PI * (f - MEOW) / 16)) : 0 }));
      [['p1', 'per1', 61, -0.9, -0.3], ['p2', 'per2', 62, 0.9, -0.6]].forEach(([id, w, sd, x, z], i) =>
        A.push(pp(id, w, sd, f, T0(x, 0, z), { mode: 'march', phase: q2(((f / 16) + i * 0.5) % 1), cat: { col: CATS[i + 1] }, expr: 'grin' })));
      break;
    }
    case 'egypt': {
      if (f >= YEAR) push(FX('yr', 'sign', F0(0, 3.6, -1.0), q1(back((f - YEAR) / 8)), 1.6, { o: { text: '525 BC', sub: 'EGYPT', fs: 100 } }));
      [['e1', 'egy1', 71, -1.0], ['e2', 'egy2', 72, 1.0]].forEach(([id, w, sd, x], i) => A.push(pp(id, w, sd, f, F0(x, 0, -1.6), { bow: 0, expr: 'neutral' }, { flip: i === 0 })));
      push(sitCat('c1', f, F0(0.2, 0, -0.9), 0, 0.45));
      break;
    }
    case 'march': {
      const x = lerp(-0.4, 0.9, sstep((f - 195) / 110)), pt = f >= POINT;
      A.push(pp('camb', 'camb', 81, f, T0(x, 0, 1.0), { mode: pt ? 'stand' : 'march', phase: q2(((f - 195) / 16) % 1), point: pt ? q1(0.7 + 0.2 * Math.sin(f * 0.15)) : undefined, expr: pt ? 'sly' : 'stern' }));
      [['p1', 'per1', 61, -1.0, -0.6], ['p2', 'per2', 62, 0.2, -1.2], ['p3', 'per3', 63, 1.4, -0.8]].forEach(([id, w, sd, dx, z], i) =>
        A.push(pp(id, w, sd, f, T0(x - 0.6 + dx, 0, z), { mode: 'march', phase: q2(((f - 195) / 16 + i * 0.33) % 1), expr: 'stern' })));
      push(FX('bn1', 'banner', T0(x - 1.4, 1.5, -1.1), 0, 0.75, { o: { kind: 'per', ph: q2((f / 40) % 1) } }));
      break;
    }
    case 'sacred': {
      push(sitCat('bast', f, E0(0, 1.0, -1.6), 3, 1.15, { gold: 1, tail: 0 }));
      [['ew1', 'egyw', 91, -1.15, -0.3], ['ew2', 'egy3', 92, 1.15, -0.2]].forEach(([id, w, sd, x, z], i) =>
        A.push(pp(id, w, sd, f, E0(x, 0, z), { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.18 + i)), expr: f >= LOVE ? 'grin' : 'smile', headTilt: 4 * Math.sin(f * 0.12 + i) }, { flip: i === 1 })));
      if (f >= LOVE) { push(FX('h1', 'heart', E0(-0.75, 2.4, -0.2), q1(back((f - LOVE) / 8)), 0.35)); push(FX('h2', 'heart', E0(0.8, 2.55, -0.1), q1(back((f - LOVE - 6) / 8)), 0.3)); }
      push(walkCat('c2', f, E0(lerp(-2.4, 2.4, (f - 310) / 84), 0, 0.8), 0, 0.5));
      break;
    }
    case 'cats': {
      const x = colX(f);
      [['p1', 'per1', 61, 0, 0.2], ['p2', 'per2', 62, -1.1, -0.4], ['p3', 'per3', 63, -2.2, 0.0]].forEach(([id, w, sd, dx, z], i) =>
        A.push(pp(id, w, sd, f, T0(x + dx, 0, z), { mode: 'march', phase: q2(((f - 394) / 16 + i * 0.33) % 1), cat: { col: CATS[(i + 1) % 5], meow: (f + i * 9) % 40 < 6 }, expr: 'grin' })));
      [[1.0, 0.9, 0], [1.6, 0.4, 2], [2.1, 1.2, 4], [0.7, 1.5, 1]].forEach(([dx, z, ci], i) => push(walkCat('k' + i, f, T0(x + dx, 0, z), ci, 0.45)));
      push(FX('bn1', 'banner', T0(x - 3.0, 1.5, -0.8), 0, 0.75, { o: { kind: 'per', ph: q2((f / 40) % 1) } }));
      break;
    }
    case 'bows': {
      const lo = f >= LOWER, k = lo ? 1 - easeOut((f - LOWER) / 10) : easeOut((f - 530) / 10);
      [['e1', 'egy1', 71, -1.3, -0.6], ['e2', 'egy2', 72, 0, -0.9], ['e3', 'egy3', 73, 1.3, -0.6]].forEach(([id, w, sd, x, z], i) =>
        A.push(pp(id, w, sd, f, F0(x, 0, z), { bow: q1(k), expr: lo ? 'nervous' : 'stern', headTilt: lo ? 5 * Math.sin(f * 0.3 + i) : 2 * idle(f, sd) }, { flip: i === 2 })));
      [[-1.6, 1.4, 0], [-0.6, 1.8, 2], [0.6, 1.5, 4]].forEach(([x0, z, ci], i) => push(walkCat('k' + i, f, F0(x0 + (f - 527) * 0.008, 0, z), ci, 0.42)));
      break;
    }
    case 'nobody': {
      const sh = f >= SHAKE;
      A.push(pp('e1', 'egy1', 71, f, F0(0, 0, 0), { bow: 0, expr: 'nervous', headTilt: sh ? 9 * Math.sin(f * 0.55) : 3 * idle(f, 71) }));
      push(sitCat('c0', f, F0(0.55, 0, 0.75), 0, 0.5, {}, true));
      if (f >= SHAKE) push(FX('h1', 'heart', F0(0.75, 1.0, 0.8), q1(back((f - SHAKE) / 8)), 0.22));
      break;
    }
    case 'fell': {
      const fl = f >= FALL, pr = f >= PERS;
      [['p1', 'per1', 61, -1.4, 0.2], ['p2', 'per2', 62, -0.2, 0.5], ['camb', 'camb', 81, 1.0, 0.3]].forEach(([id, w, sd, x, z], i) =>
        A.push(pp(id, w, sd, f, F0(x, 0, z), { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3 + i)), expr: 'grin', headTilt: 5 * Math.sin(f * 0.25 + i) })));
      if (!pr) push(FX('bnE', 'banner', F0(-1.7, fl ? 2.6 - 1.4 * easeIn((f - FALL) / 12) : 2.6, -1.3), 0, 1.0, { o: { kind: 'egy', ph: q2((f / 40) % 1) }, rotZ: fl ? 1.3 * easeIn((f - FALL) / 12) : 0 }));
      else { push(FX('bnP', 'banner', F0(-1.7, 2.6, -1.3), 0, 1.0 * Math.max(0.05, back((f - PERS) / 8)), { o: { kind: 'per', ph: q2((f / 40) % 1) } }));
        if (f < PERS + 14) push(FX('pf0', 'puff', F0(-1.5, 2.4, -1.2), q1((f - PERS) / 14), 1.0)); }
      break;
    }
    case 'twist': {
      push(sitCat('c0', f, F0(0.02, 0, 0.65), 0, 0.5, { yawn: f >= BUTTON_F ? q1(Math.sin(Math.PI * clamp((f - BUTTON_F) / 26))) : 0 }));
      push(sitCat('c1', f, F0(-0.45, 0, 0.15), 3, 0.42, { sleep: 1 }, true));
      push(sitCat('c2', f, F0(0.47, 0, 0.2), 2, 0.4, { sleep: f < 805 ? 0 : 1 }));
      push(FX('zz', 'zzz', F0(-0.32, 0.62, 0.2), q2((f / 60) % 1), 0.4));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  desert: { az: 30, el: 55, sun: [1.0, 0.94, 0.8], sunI: 2.4, sky: '#4a96d8', hor: '#f0e0c0', hemiSky: '#c8dcf0', hemiGnd: '#d8b880', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  temple: { az: -40, el: 50, sun: [1.0, 0.9, 0.74], sunI: 2.2, sky: '#5a9ad4', hor: '#f0dcc0', hemiSky: '#e0dcd0', hemiGnd: '#c8a070', hemiI: 1.25, fog: [90, 700], card: [1, 0.98, 0.95], sat: 1.1, gain: 1.0, sunDisc: 0 },
  evening: { az: -60, el: 22, sun: [1.0, 0.78, 0.55], sunI: 2.0, sky: '#6a8ac8', hor: '#f4c890', hemiSky: '#d8c8d8', hemiGnd: '#c89a6a', hemiI: 1.2, fog: [90, 700], card: [1, 0.95, 0.88], sat: 1.12, gain: 1.0, sunDisc: 0.6 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
