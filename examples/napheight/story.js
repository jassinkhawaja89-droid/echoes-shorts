// "Napoleon wasn't short" (French inches vs English inches, Gillray's Little Boney, 1803) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 865;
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
// camp meadow at the origin (tent behind, measuring post at POST), London studio at LON, London street at STR
export const POST = [0, 0, 0.55], LON = [60, 0, 0], STR = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 130, light: 'day' },
  { id: 'measure', a: 130, b: 215, light: 'day' },
  { id: 'inches', a: 215, b: 297, light: 'day' },
  { id: 'english', a: 297, b: 400, light: 'day' },
  { id: 'normal', a: 400, b: 468, light: 'day' },
  { id: 'gillray', a: 468, b: 612, light: 'room' },
  { id: 'boney', a: 612, b: 675, light: 'room' },
  { id: 'stuck', a: 675, b: 724, light: 'street' },
  { id: 'twist', a: 724, b: 865, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SHRINK = 98, SIGN1 = 150, RA = 226, RB = 252, SIGN2 = 345, CHEER = 420, DRAW0 = 480, DRAW1 = 590, CAP = 624, LAUGH = 686, PENCIL = 736, BONK = 812, BUTTON_F = 838;
export const FLASH = [[130, 6], [215, 5], [297, 6], [400, 5], [468, 6], [612, 5], [675, 6], [724, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[SHRINK, 0.6], [SIGN1, 0.3], [SIGN2, 0.35], [CHEER, 0.3], [CAP, 0.45], [LAUGH, 0.3], [BONK, 0.7], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [x, y, z];
const L0 = (x, y, z) => [LON[0] + x, y, LON[2] + z];
const S0 = (x, y, z) => [STR[0] + x, y, STR[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(T0(0.3, 0.9, 6.6), T0(0, 1.45, 1.8), 46, -1), C(T0(0.1, 1.0, 5.2), T0(0, 1.3, 1.8), 44, 1), sstep(t)); if (f > SHRINK) c = glide(c, C(T0(0.05, 1.0, 4.2), T0(0, 0.75, 1.8), 44, 0), sstep((f - SHRINK) / 22)); break;
    case 'measure': c = glide(C(T0(1.6, 1.6, 6.2), T0(0.5, 1.35, 1.2), 46, -1), C(T0(0.9, 1.5, 5.2), T0(0.5, 1.35, 1.2), 44, 1), sstep(t)); break;
    case 'inches': c = glide(C(T0(-0.5, 1.6, 4.6), T0(0.2, 1.6, 1.6), 42, -1), C(T0(-0.2, 1.65, 3.9), T0(0.25, 1.62, 1.6), 40, 1), sstep(t)); break;
    case 'english': c = glide(C(T0(-1.2, 1.5, 5.6), T0(0.1, 1.35, 1.2), 44, 1), C(T0(-0.4, 1.45, 4.6), T0(0.2, 1.4, 1.2), 42, -1), sstep(t)); break;
    case 'normal': c = glide(C(T0(-1.2, 1.3, 7.8), T0(-0.3, 1.2, 2.0), 52, -1), C(T0(0.8, 1.35, 7.4), T0(0.2, 1.2, 2.0), 52, 1), sstep(t)); break;
    case 'gillray': c = glide(C(L0(0.3, 1.7, 4.4), L0(0.5, 1.3, -0.5), 48, -1), C(L0(0.6, 1.6, 3.5), L0(0.55, 1.35, -0.6), 46, 1), sstep(t)); break;
    case 'boney': c = glide(C(L0(0.9, 1.55, 1.9), L0(1.05, 1.55, -1.1), 44, -1), C(L0(1.0, 1.55, 1.3), L0(1.05, 1.5, -1.1), 42, 1), sstep(t)); break;
    case 'stuck': c = glide(C(S0(-1.0, 1.5, 6.2), S0(0, 1.3, 0.6), 46, -1), C(S0(0.6, 1.5, 5.4), S0(0.2, 1.3, 0.6), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(T0(0.6, 1.4, 6.0), T0(0.2, 1.4, 1.9), 44, -1), C(T0(0.3, 1.3, 4.8), T0(0.2, 1.3, 1.9), 42, 1), sstep((f - 726) / 80));
      if (f >= BONK) c = glide(c, C(T0(0.25, 1.0, 4.0), T0(0.2, 0.9, 1.9), 42, 0), sstep((f - BONK) / 18));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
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
    case 'hook': return [5, dist(T0(0, 1.0, 1.8))];
    case 'inches': return [4, dist(T0(0.25, 1.6, 1.6))];
    case 'boney': return [4, dist(L0(1.05, 1.5, -1.1))];
    case 'twist': return [4, dist(T0(0.1, 1.2, 1.9))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 2], measure: [0, 0, 1], inches: [0, 0, 1], english: [0, 0, 1], normal: [0, 0, 2], gillray: LON, boney: LON, stuck: STR, twist: [0, 0, 2] }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const nap = (f, pos, o = {}, x = {}) => P('nap', 'nap', pos, { mode: 'stand', expr: 'stern', seed: 5, blink: blinkAt(f, 5), headTilt: 3 * idle(f, 1), ...o }, x);
const doc = (f, pos, o = {}, x = {}) => P('doc', 'doc', pos, { mode: 'stand', expr: 'neutral', seed: 23, blink: blinkAt(f, 23), headTilt: 3 * idle(f, 4), ...o }, x);
const pp = (id, who, seed, f, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const sh = f >= SHRINK, k = sh ? back(clamp((f - SHRINK) / 10)) : 0;
      A.push(nap(f, T0(0, 0, 1.8), { expr: sh ? 'shock' : 'stern', point: sh ? undefined : q1(0.7 + 0.25 * Math.sin(f * 0.08)), shrug: sh ? q1(0.7 + 0.3 * Math.sin(f * 0.5)) : undefined, headTilt: sh ? 6 * Math.sin(f * 0.4) : 3 * idle(f, 1) }, { scale: lerp(1, 0.48, k) }));
      if (sh && f < SHRINK + 14) push(FX('pf0', 'puff', T0(0, 0.4, 1.9), q1((f - SHRINK) / 14), 0.9));
      if (sh && f < SHRINK + 20) push(FX('st', 'stars', T0(0, 1.15, 1.9), q1((f - SHRINK) / 20), 0.45));
      break;
    }
    case 'measure': {
      A.push(nap(f, T0(0, 0, 1.2), { expr: 'stern', headTilt: 2 * idle(f, 1) }));
      A.push(doc(f, T0(1.05, 0, 1.55), { paper: 1, point: q1(0.5 + 0.3 * Math.sin(f * 0.1)), expr: f >= SIGN1 ? 'smile' : 'neutral' }, { flip: true }));
      if (f >= SIGN1) push(FX('sg1', 'sign', T0(0.45, 2.45, 1.0), q1((f - SIGN1) / 8), 0.95, { o: { text: '5\' 2"', sub: 'FRENCH INCHES' } }));
      break;
    }
    case 'inches': {
      push(FX('rul', 'rulers', T0(0.25, 1.62, 1.6), 1, 1.0, { o: { a: q1(easeOut((f - RA) / 12)), b: q1(easeOut((f - RB) / 12)) } }));
      A.push(doc(f, T0(1.25, 0, 1.75), { point: q1(0.8 + 0.15 * Math.sin(f * 0.15)), expr: 'smile' }, { flip: true }));
      break;
    }
    case 'english': {
      const up = f >= SIGN2;
      A.push(nap(f, T0(0, 0, 1.2), { expr: up ? 'grin' : 'neutral', cheer: up ? q1(0.6 + 0.4 * Math.sin(f * 0.25)) : undefined, headTilt: up ? 4 * Math.sin(f * 0.2) : 2 * idle(f, 1) }));
      A.push(doc(f, T0(1.05, 0, 1.55), { paper: 1, expr: up ? 'grin' : 'neutral' }, { flip: true }));
      push(FX('sg1', 'sign', T0(0.45, 2.45, 1.0), up ? q1((f - SIGN2) / 8) : 1, 0.95, up ? { o: { text: '5\' 6"', sub: 'ENGLISH INCHES', subc: '#2a7a3a' } } : { o: { text: '5\' 2"', sub: 'FRENCH INCHES' } }));
      if (up && f < SIGN2 + 14) push(FX('pf0', 'puff', T0(0.45, 2.3, 1.05), q1((f - SIGN2) / 14), 0.8));
      break;
    }
    case 'normal': {
      const ch = f >= CHEER;
      const X = [-1.5, -0.5, 0.5, 1.5], W = ['gren1', 'nap', 'gren2', 'gren3'], SD = [31, 5, 37, 41];
      X.forEach((x, i) => { const o = { expr: ch ? 'grin' : 'neutral', cheer: ch ? q1(0.6 + 0.4 * Math.sin(f * 0.3 + i)) : undefined, headTilt: ch ? 5 * Math.sin(f * 0.2 + i) : 3 * idle(f, SD[i]) };
        A.push(W[i] === 'nap' ? nap(f, T0(x, 0, 2), o) : pp('g' + i, W[i], SD[i], f, T0(x, 0, 2 + 0.1 * (i % 2)), o)); });
      break;
    }
    case 'gillray': {
      const laugh = f >= 560;
      A.push(pp('gill', 'gill', 13, f, L0(0.0, 0, 0.0), { quill: q1(((f - 470) / 18) % 1), expr: laugh ? 'laugh' : 'sly', headTilt: laugh ? 5 * Math.sin(f * 0.35) : 3 * idle(f, 13) }));
      push(FX('cart', 'cartoon', L0(1.05, 1.55, -1.1), q1(sstep((f - DRAW0) / (DRAW1 - DRAW0))), 0.95, { o: { expr: 'shock', arms: q1(0.6 + 0.4 * Math.sin(f * 0.6)), tilt: Math.round(8 * Math.sin(f * 0.5)) } }));
      break;
    }
    case 'boney': {
      push(FX('cart', 'cartoon', L0(1.05, 1.55, -1.1), 1, 0.95, { o: { expr: f % 16 < 8 ? 'shock' : 'pained', arms: q1(0.6 + 0.4 * Math.sin(f * 0.6)), tilt: Math.round(8 * Math.sin(f * 0.5)), cap: f >= CAP ? q1(back((f - CAP) / 8)) : 0 } }));
      break;
    }
    case 'stuck': {
      const la = f >= LAUGH;
      [['l1', 'lon1', 51, -1.3, 0.6], ['l2', 'lon2', 52, -0.4, 0.2], ['l3', 'lon3', 53, 0.6, 0.5], ['l4', 'lon4', 54, 1.5, 0.9]].forEach(([id, w, sd, x, z], i) => {
        A.push(pp(id, w, sd, f, S0(x, 0, z), { news: i % 2 === 0 ? 1 : undefined, expr: la ? 'laugh' : 'grin', headTilt: la ? 6 * Math.sin(f * 0.4 + i) : 3 * idle(f, sd), shrug: i % 2 && la ? q1(0.6 + 0.3 * Math.sin(f * 0.4)) : undefined })); });
      break;
    }
    case 'twist': {
      const b = f >= BONK, k = b ? back(clamp((f - BONK) / 10)) : 0;
      A.push(nap(f, T0(0.0, 0, 1.9), { expr: b ? (f >= BUTTON_F ? 'pained' : 'shock') : 'stern', point: b ? undefined : q1(0.6 + 0.3 * Math.sin(f * 0.12)), shrug: b ? q1(0.7 + 0.3 * Math.sin(f * 0.5)) : undefined, headTilt: b ? 7 * Math.sin(f * 0.45) : 3 * idle(f, 1) }, { scale: lerp(1, 0.48, k) }));
      if (f >= PENCIL) {
        const app = easeOut((f - PENCIL) / 14);
        let px = 0.55, py = 1.8 + 0.08 * Math.sin(f * 0.12), rz = -0.3 + 0.06 * Math.sin(f * 0.1);
        if (f >= BONK - 8 && f < BONK + 6) { const w = Math.sin(Math.PI * clamp((f - BONK + 8) / 14)); px = lerp(0.55, 0.12, w); py = lerp(py, 2.3, w); rz = lerp(rz, 0.15, w); }
        push(FX('pen', 'pencil', T0(px, py + (1 - app) * 1.5, 2.1), 1, 0.22, { rotZ: rz }));
      }
      if (b && f < BONK + 14) push(FX('pf0', 'puff', T0(0.0, 0.4, 2.0), q1((f - BONK) / 14), 0.9));
      if (b && f < BONK + 22) push(FX('st', 'stars', T0(0.0, 1.15 + 0.85 * (1 - k), 2.0), q1((f - BONK) / 22), 0.45));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  room: { az: -50, el: 40, sun: [1.0, 0.86, 0.66], sunI: 1.7, sky: '#8aa0b8', hor: '#c8c0b0', hemiSky: '#f0dcc0', hemiGnd: '#8a6a4a', hemiI: 1.35, fog: [90, 700], card: [1, 0.97, 0.92], sat: 1.06, gain: 1.0, sunDisc: 0 },
  street: { az: 60, el: 42, sun: [1.0, 0.94, 0.84], sunI: 2.1, sky: '#7aa4cc', hor: '#dce4ea', hemiSky: '#c8d4e4', hemiGnd: '#9a8a74', hemiI: 1.2, fog: [90, 700], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
