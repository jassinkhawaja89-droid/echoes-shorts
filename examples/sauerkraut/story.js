// "Captain Cook's sauerkraut trick" (HMS Endeavour 1768-1769) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 888;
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
export const DECK = [0, 0, 0], HOLD = [100, 0, 0], CABIN = [200, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 182, light: 'sea' },
  { id: 'hold', a: 182, b: 287, light: 'hold' },
  { id: 'refuse', a: 287, b: 391, light: 'sea' },
  { id: 'cabin', a: 391, b: 513, light: 'cabin' },
  { id: 'demand', a: 513, b: 630, light: 'sea' },
  { id: 'ration', a: 630, b: 690, light: 'sea' },
  { id: 'journal', a: 690, b: 795, light: 'cabin' },
  { id: 'finest', a: 795, b: 888, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const CAB = 128, SNIFF = 322, REFUSE = 356, TABLE = 466, WEEK = 522, DEMAND = 580, RATION = 664, VALUE = 750, FINEST = 826, BUTTON_F = 858;
export const FLASH = [[182, 5], [287, 5], [391, 5], [513, 5], [690, 5], [795, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[CAB, 0.3], [REFUSE, 0.4], [DEMAND, 0.4], [RATION, 0.5], [FINEST, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const D = A0(DECK), HO = A0(HOLD), CA = A0(CABIN);
// gentle ship roll on deck shots
const sway = (f) => 1.2 * Math.sin(f * 0.035);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(D(0.4, 1.2, 7.0), D(0.1, 1.8, 0), 44, -1), C(D(0.0, 1.5, 4.3), D(-0.2, 1.9, 0.3), 40, 1), sstep(t)); break;
    case 'hold': c = glide(C(HO(-1.3, 1.35, 4.0), HO(-0.6, 1.2, -2.0), 44, 1), C(HO(0.9, 1.35, 3.4), HO(0.3, 1.25, -2.0), 44, -1), sstep(t)); break;
    case 'refuse': c = glide(C(D(0.0, 1.6, 6.6), D(0, 1.5, -0.4), 44, 1), C(D(0.1, 1.55, 5.3), D(0, 1.6, -0.2), 44, -1), sstep(t)); break;
    case 'cabin': c = glide(C(CA(0.2, 1.7, 5.8), CA(0, 1.45, -1.2), 42, -1), C(CA(0.0, 1.65, 4.6), CA(0, 1.55, -1.2), 42, 1), sstep(t)); break;
    case 'demand': c = glide(C(D(0.0, 1.7, 7.6), D(0, 1.5, -0.5), 44, -1), C(D(0.2, 1.6, 6.3), D(0.1, 1.6, -0.4), 44, 1), sstep(t)); break;
    case 'ration': c = glide(C(D(0.4, 1.6, 5.0), D(0.1, 1.7, -0.4), 42, 1), C(D(0.2, 1.6, 4.4), D(-0.1, 1.75, -0.4), 42, -1), sstep(t)); break;
    case 'journal': c = glide(C(CA(2.0, 1.65, 4.8), CA(2.3, 1.6, -1.8), 42, 1), C(CA(2.2, 1.6, 3.7), CA(2.35, 1.65, -1.8), 40, -1), sstep(t)); break;
    case 'finest': c = glide(C(D(0.0, 1.5, 6.2), D(0.0, 1.5, -1.0), 44, -1), C(D(0.0, 1.5, 5.1), D(0.0, 1.55, -1.0), 44, 1), sstep(t));
      if (f >= BUTTON_F) c.roll += 2.5 * easeOut((f - BUTTON_F) / 10); break;
  }
  if (s.light === 'sea' || s.light === 'gold') c.roll += sway(f);
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [4, dist(D(-0.3, 1.8, 0.3))];
    case 'hold': return [4, dist(HO(0, 1.2, -2.6))];
    case 'cabin': return [3, dist(CA(0, 1.6, -1.8))];
    case 'journal': return [4, dist(CA(1.9, 1.7, -1.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: DECK, hold: HOLD, refuse: DECK, cabin: CABIN, demand: DECK, ration: DECK, journal: CABIN, finest: DECK }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.5, tail = 'left') => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail } }) : null);
const cheerK = (f, s) => q1(0.5 + 0.4 * Math.sin(f * 0.3 + s));

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(per('cook', 'cook', D(-0.3, 0, 0.3), 11, { expr: f >= CAB ? 'grin' : 'smile', cabbage: q1(f >= CAB - 10 ? clamp((f - CAB + 10) / 10) : 0.1), headTilt: f >= CAB ? 5 : 3 * idle(f, 1) }));
      A.push(per('s2', 'sail2', D(1.35, 0, -0.7), 23, { expr: f >= CAB + 6 ? 'nervous' : 'neutral', look: -0.5 }, { flip: true }));
      push(FX('yr', 'year', D(0.85, 2.95, -1.0), q1(pop(f, 10)), 0.62 * pop(f, 10, 10) + 0.01, { o: { year: 1768 } }));
      if (f >= CAB && f < CAB + 24) push(FX('spk', 'spark', D(0.35, 2.4, 0.35), q1((f - CAB) / 24), 1.0));
      break; }
    case 'hold': {
      A.push(per('s1', 'sail1', HO(-0.35, 0, -0.6), 21, { expr: 'grin', point: q1(0.6 + 0.2 * Math.sin(f * 0.15)) }));
      break; }
    case 'refuse': {
      const pre = f < REFUSE;
      [['a', 'sail1', -1.15, -0.2, 21], ['b', 'sail3', 0, 0.15, 33], ['c', 'sail5', 1.15, -0.2, 45]].forEach(([id, who, x, z, sd], i) => {
        A.push(per(id, who, D(x, 0, z), sd, { expr: f >= SNIFF + i * 3 ? (pre ? 'pained' : 'stern') : 'neutral', bowl: pre ? 1 : undefined, shrug: pre ? undefined : q1(0.6 + 0.3 * Math.sin(f * 0.25 + i)), headTilt: f >= SNIFF && pre ? -8 : 3 * idle(f, sd) }, { flip: i === 2 }));
        if (f >= SNIFF && pre) push(FX('st' + id, 'stink', D(x + (i === 2 ? -0.05 : 0.05), 1.3, z + 0.05), q1((f * 0.03) % 1), 0.4 * pop(f, SNIFF, 8) + 0.01));
      });
      push(bubble('sp', f, REFUSE + 4, D(0.1, 2.75, 0.2), ['BLEH!'], 0.9, 'left'));
      break; }
    case 'cabin': {
      A.push(per('o1', 'off1', CA(-0.95, 0, -1.8), 31, { expr: f >= TABLE ? 'smile_closed' : 'smile', bowl: 1, headTilt: 4 * idle(f, 3) }));
      A.push(per('cook', 'cook', CA(0, 0, -1.85), 11, { expr: f >= TABLE ? 'grin' : 'sly', bowl: 1, headTilt: 4 * idle(f, 1) }));
      A.push(per('o2', 'off2', CA(0.95, 0, -1.8), 41, { expr: f >= TABLE ? 'smile_closed' : 'smile', bowl: 1, headTilt: 4 * idle(f, 4) }, { flip: true }));
      if (f >= TABLE) push(FX('ht', 'hearts', CA(0.0, 2.6, -1.7), q1(clamp((f - TABLE) / 40)), 0.6));
      break; }
    case 'demand': {
      [['a', 'sail1', -1.5, 0.0, 21], ['b', 'sail2', -0.55, 0.5, 23], ['c', 'sail4', 0.55, 0.5, 47], ['d', 'sail3', 1.5, 0.0, 33]].forEach(([id, who, x, z, sd], i) => {
        const on = f >= DEMAND - 30 + i * 4;
        A.push(per(id, who, D(x, 0, z), sd, { expr: on ? 'grin' : 'smile', cheer: on ? cheerK(f, i) : undefined, headTilt: on ? 6 * Math.sin(f * 0.3 + i) : 3 * idle(f, sd) }, { flip: i >= 2 }));
      });
      push(FX('cal', 'cal', D(1.1, 3.0, -1.4), q1(pop(f, WEEK)), 0.62 * pop(f, WEEK, 10) + 0.01, { o: { text: 'DAY 7' } }));
      push(bubble('sp', f, DEMAND, D(-0.4, 2.85, 0.6), ['MORE', 'KRAUT!'], 1.05, 'left'));
      break; }
    case 'ration': {
      A.push(per('cook', 'cook', D(-0.6, 0, -0.4), 11, { expr: 'stern', ladle: f >= RATION - 8 ? 1 : 0.4, headTilt: 3 * idle(f, 1) }));
      A.push(per('a', 'sail1', D(0.85, 0, 0.1), 21, { expr: 'nervous', bowl: 1 }, { flip: true }));
      A.push(per('b', 'sail4', D(1.65, 0, 0.4), 47, { expr: 'nervous', bowl: 1 }, { flip: true }));
      if (f >= RATION) push(FX('pl', 'plaque', D(0.1, 2.85, -0.9), q1(pop(f, RATION)), 1.05 * pop(f, RATION, 8) + 0.01, { o: { lines: ['RATIONED!'] } }));
      if (f >= RATION && f < RATION + 12) push(FX('st', 'stars', D(0.1, 2.5, -0.8), q1((f - RATION) / 12), 0.9));
      break; }
    case 'journal': {
      A.push(per('cook', 'cookBare', CA(1.8, 0, -1.55), 11, { expr: f >= VALUE ? 'wink' : 'sly', quill: q1((f / 20) % 1), headTilt: f >= VALUE ? 6 : 3 * idle(f, 1) }));
      push(FX('jr', 'journal', CA(3.0, 1.95, -2.0), q1(clamp((f - 692) / 90)), 1.05));
      break; }
    case 'finest': {
      A.push(per('cook', 'cook', D(-0.75, 0, 0.45), 11, { expr: f >= FINEST ? 'wink' : 'sly', point: f >= FINEST - 6 ? q1(0.7 + 0.15 * Math.sin(f * 0.2)) : undefined, headTilt: 4 * idle(f, 1) }));
      A.push(per('a', 'sail2', D(0.8, 0, 0.0), 23, { expr: 'smile_closed', cheer: cheerK(f, 1) }, { flip: true }));
      if (f >= FINEST) push(FX('spk', 'spark', D(0, 1.3, -1.3), q1(clamp((f - FINEST) / 26)), 1.6));
      if (f >= FINEST) push(FX('ht', 'hearts', D(0.2, 2.3, -1.2), q1(clamp((f - FINEST) / 40)), 0.55));
      if (f >= BUTTON_F) push(FX('spk2', 'spark', D(-0.75, 2.2, 0.5), q1((f - BUTTON_F) / 24), 1.1));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  sea: { az: -30, el: 45, sun: [1.0, 0.96, 0.88], sunI: 2.2, sky: '#4a8ad0', hor: '#d8e8f0', hemiSky: '#d8e8f6', hemiGnd: '#a08a6a', hemiI: 1.3, fog: [200, 1400], card: [1, 0.98, 0.95], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 22, sun: [1.0, 0.84, 0.62], sunI: 2.3, sky: '#5a86c8', hor: '#f4d4a8', hemiSky: '#ecd8c4', hemiGnd: '#8a6a4a', hemiI: 1.25, fog: [200, 1400], card: [1, 0.95, 0.88], sat: 1.12, gain: 1.0, sunDisc: 0 },
  hold: { az: 30, el: 50, sun: [1.0, 0.82, 0.6], sunI: 1.2, sky: '#3a3028', hor: '#5a4a3a', hemiSky: '#c8a884', hemiGnd: '#5a4030', hemiI: 1.05, fog: [60, 400], card: [0.98, 0.9, 0.8], sat: 1.0, gain: 1.0, sunDisc: 0 },
  cabin: { az: -35, el: 40, sun: [1.0, 0.9, 0.76], sunI: 1.9, sky: '#7aa0c8', hor: '#f0e0c4', hemiSky: '#f0e4d0', hemiGnd: '#a08060', hemiI: 1.25, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
