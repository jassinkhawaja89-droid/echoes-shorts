// "Paris trousers permit" (police ordinance 1800, eased 1892/1909, declared void 2013) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 829;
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
export const STR = [0, 0, 0], PARK = [200, 0, 0], OFF = [300, 0, 0], ARC = [400, 0, 0], MIN = [500, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 160, light: 'day' },
  { id: 'order', a: 160, b: 238, light: 'indoor' },
  { id: 'ask', a: 238, b: 342, light: 'indoor' },
  { id: 'bike', a: 342, b: 457, light: 'day' },
  { id: 'horse', a: 457, b: 548, light: 'golden' },
  { id: 'forgot', a: 548, b: 620, light: 'day' },
  { id: 'paper', a: 620, b: 702, light: 'archive' },
  { id: 'void', a: 702, b: 829, light: 'modern' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const WHISTLE = 62, HALT = 84, ASKB = 102, STAMP1 = 203, POSTER = 208, TROUS = 250, FORM = 282, BIKE_S = 364, HORSE_S = 472, VOIDF = 745, YEAR = 772, BUTTON_F = 798;
export const FLASH = [[160, 6], [342, 6], [548, 6], [620, 6], [702, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[HALT, 0.4], [STAMP1, 0.6], [FORM, 0.3], [VOIDF, 0.6], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });
const bikeX = (f) => -3.2 + (f - 342) * 0.052;
const horseX = (f) => -3.6 + (f - 457) * 0.07;

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const SR = A0(STR), PK = A0(PARK), OF = A0(OFF), AR = A0(ARC), MI = A0(MIN);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(SR(-1.2, 1.5, 6.0), SR(-0.6, 1.3, 0.2), 44, -1), C(SR(0.2, 1.5, 5.0), SR(0.2, 1.45, 0.2), 44, 1), sstep(t)); break;
    case 'order': c = glide(C(OF(0.2, 2.0, 4.6), OF(-0.05, 1.45, -1.6), 44, 1), C(OF(0.1, 1.9, 3.8), OF(-0.05, 1.5, -1.6), 44, -1), sstep(t)); break;
    case 'ask': c = glide(C(OF(0.9, 1.75, 5.6), OF(0.0, 1.45, -0.9), 44, -1), C(OF(0.6, 1.7, 4.9), OF(0.05, 1.5, -0.9), 44, 1), sstep(t)); break;
    case 'bike': { const x = bikeX(f); c = C(PK(x + 0.1 - 0.4 * t, 1.5, 5.6 - 0.5 * t), PK(x + 0.25, 1.25, 0.3), 44, -1 + 2 * t); break; }
    case 'horse': { const x = horseX(f); c = C(PK(x + 0.1 + 0.3 * t, 1.6, 6.4 - 0.4 * t), PK(x + 0.3, 1.45, 0.3), 44, 1 - 2 * t); break; }
    case 'forgot': c = glide(C(SR(-0.6, 1.7, 6.8), SR(-0.1, 1.4, 0.2), 44, 0), C(SR(0.2, 1.6, 6.2), SR(0.1, 1.4, 0.2), 44, 1), sstep(t)); break;
    case 'paper': c = glide(C(AR(0.3, 1.8, 3.6), AR(0, 1.75, -2.85), 44, 1), C(AR(0.05, 1.75, -0.9), AR(0, 1.72, -2.85), 40, -1), sstep(t)); break;
    case 'void': {
      c = glide(C(MI(0.5, 1.8, 6.0), MI(-0.05, 1.55, -0.8), 44, -1), C(MI(0.3, 1.75, 5.2), MI(-0.05, 1.55, -0.8), 44, 1), sstep((f - 702) / 90));
      if (f >= BUTTON_F) { c = creep(c, 0.1 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 3 * easeOut((f - BUTTON_F) / 8) }; }
      break;
    }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'order': return [5, dist(OF(0.2, 1.5, -1.9))];
    case 'ask': return [4, dist(OF(-0.3, 1.4, -0.6))];
    case 'paper': return [5, dist(AR(0, 1.7, -2.85))];
    case 'void': return [4, dist(MI(-0.2, 1.4, -1.0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: STR, order: OFF, ask: OFF, bike: PK(bikeX(f), 0, 0), horse: PK(horseX(f), 0, 0), forgot: STR, paper: ARC, void: MIN }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 4) / 4 % 1;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.5, tail = 'left', fs) => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail, fs } }) : null);

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const w = sstep((f - 4) / 82), walking = f < 86;
      A.push(per('marie', 'marie', SR(lerp(-2.4, -0.55, w), 0, 0.6), 11, { mode: walking ? 'stroll' : 'stand', phase: q1(((f) / 18) % 1), expr: f >= HALT ? 'shock' : 'smile', look: f >= HALT ? 1 : 0.3, headTilt: f >= HALT ? -5 : 2 * idle(f, 1) }));
      A.push(per('gend', 'gend', SR(0.75, 0, 0.3), 21, { expr: f >= WHISTLE && f < HALT ? 'whistle' : 'stern', whistle: f >= WHISTLE && f < HALT + 6 ? true : undefined, stop: f >= HALT - 6 ? q1(back((f - HALT + 6) / 8)) : undefined, look: -1, headTilt: f >= WHISTLE && f < HALT ? 4 * Math.sin(f * 0.8) : 2 * idle(f, 2) }));
      push(bubble('ask', f, ASKB, SR(0.55, 2.65, 0.5), ['PERMIT,', 'MADAME?'], 1.15, 'right', 84));
      break; }
    case 'order': {
      const k = f < STAMP1 - 10 ? 0 : f < STAMP1 ? easeIn((f - STAMP1 + 10) / 10) : 1 - 0.6 * sstep((f - STAMP1 - 6) / 14);
      A.push(per('pref', 'prefect', OF(0.35, 0, -1.95), 31, { expr: f >= STAMP1 ? 'grin' : 'stern', stamp: q1(k), headTilt: 2 * idle(f, 3) }));
      if (f >= STAMP1 && f < STAMP1 + 14) push(FX('pf', 'puff', OF(0.7, 1.0, -1.2), q1((f - STAMP1) / 14), 0.5));
      if (f >= POSTER) push(FX('ordo', 'ordo', OF(-0.55, 1.85, -1.4), q1(pop(f, POSTER, 10)), 0.75, { o: { year: 1800 } }));
      break; }
    case 'ask': {
      A.push(per('clerk', 'clerk', OF(0.55, 0, -1.95), 41, { expr: f >= FORM ? 'stern' : 'sly', point: f >= FORM ? q1(0.5 + 0.2 * Math.sin(f * 0.2)) : undefined, look: -0.6, headTilt: f >= FORM ? -4 : 3 * idle(f, 4) }));
      A.push(per('lady', 'lady', OF(-0.5, 0, 0.1), 51, { expr: f >= FORM + 10 ? 'nervous' : 'smile', trousers: f >= TROUS - 6 ? q1(back((f - TROUS + 6) / 10)) : undefined, look: 0.7, headTilt: 3 * idle(f, 5) }));
      push(bubble('form', f, FORM, OF(0.5, 2.6, -1.3), ['PERMIT', 'FIRST!'], 1.05, 'right', 90));
      break; }
    case 'bike': {
      const x = bikeX(f);
      A.push(FX('bike', 'bike', PK(x, 1.045, 0.3), 0, 2.2, { o: { who: 'cyclist', seed: 61, expr: 'grin', blink: blinkAt(f, 61), spin: q1(((f * 0.06) % 1)), tilt: q1(3 * Math.sin(f * 0.2)) } }));
      A.push(per('kepi', 'kepi', PK(1.3, 0, -1.4), 71, { expr: f >= BIKE_S + 6 ? 'smile' : 'neutral', look: -0.6, salute: undefined, point: f >= BIKE_S + 10 ? q1(back((f - BIKE_S - 10) / 10)) : undefined }));
      if (f >= BIKE_S) push(FX('c92', 'count', PK(x + 0.35, 2.75, 0.4), q1(pop(f, BIKE_S)), 1.45, { txt: '1892|BICYCLE: OK' }));
      break; }
    case 'horse': {
      const x = horseX(f);
      A.push(FX('horse', 'horse', PK(x, 1.12, 0.3), 0, 2.8, { o: { who: 'rider', seed: 81, expr: 'grin', blink: blinkAt(f, 81), gait: q1((f * 0.07) % 1), tilt: q1(3 * Math.sin(f * 0.3)) } }));
      if (f >= HORSE_S) push(FX('c09', 'count', PK(x + 0.45, 3.1, 0.4), q1(pop(f, HORSE_S)), 1.45, { txt: '1909|HORSE: OK' }));
      for (let i = 0; i < 3; i++) { const t = ((f - 457) / 16 + i / 3) % 1; push(FX('ds' + i, 'puff', PK(x - 1.0 - 0.6 * t, 0.15 + 0.2 * t, 0.4), q1(t), 0.45)); }
      break; }
    case 'forgot': {
      const W = [['w1', 'w1', -1.6, 0.9, 91], ['w2', 'w2', -0.9, 0.4, 92], ['w3', 'w3', -2.5, 0.2, 93]];
      W.forEach(([id, who, x0, z, seed], i) => A.push(per(id, who, SR(x0 + (f - 548) * 0.02, 0, z), seed, { mode: 'stroll', phase: q1(((f + i * 6) / 18) % 1), expr: i === 1 ? 'grin' : 'smile', headTilt: 3 * idle(f, i) })));
      A.push(per('kepi', 'kepi', SR(1.3, 0, -0.5), 71, { expr: 'smile_closed', blink: 1, headTilt: -10 + 3 * Math.sin(f * 0.08) }));
      for (let i = 0; i < 3; i++) { const t = ((f / 30) + i / 3) % 1; push(FX('z' + i, 'zz', SR(1.35 + 0.25 * t, 2.35 + 0.5 * t, -0.3), q1(t), 0.3)); }
      break; }
    case 'paper': {
      push(FX('ordo', 'ordo', AR(0, 1.72, -2.82), 1, 0.9, { o: { year: 1800, dust: 1 } }));
      for (let i = 0; i < 8; i++) { const t = ((f - 620) / 90 + R(i)) % 1; push(FX('d' + i, 'dust', AR(-0.7 + 1.4 * R(i * 3) + 0.1 * Math.sin(f * 0.05 + i), 1.0 + 1.4 * t, -1.6 - 0.8 * R(i * 7)), 0, 0.025)); }
      break; }
    case 'void': {
      const k = f < 722 ? 0.1 : f < VOIDF - 8 ? -0.1 + 0.0 * f : f < VOIDF ? easeIn((f - VOIDF + 8) / 8) : 1 - 0.7 * sstep((f - VOIDF - 6) / 16);
      const k2 = f >= BUTTON_F - 8 && f < BUTTON_F ? easeIn((f - BUTTON_F + 8) / 8) : f >= BUTTON_F ? 1 - 0.7 * sstep((f - BUTTON_F - 6) / 14) : k;
      A.push(per('min', 'minister', MI(0.15, 0, -1.95), 101, { expr: f >= VOIDF ? 'grin' : 'stern', stamp: q1(Math.max(0, k2)), headTilt: 2 * idle(f, 7) }));
      push(FX('ordo', 'ordo', MI(-0.6, 1.6, -0.6), 1, 0.75, { o: { year: 1800, dust: 0.4, void: f >= VOIDF ? q1(clamp((f - VOIDF) / 6)) : 0 } }));
      A.push(per('st1', 'staff1', MI(1.15, 0, -0.2), 111, { expr: f >= VOIDF + 6 ? 'grin' : 'neutral', cheer: f >= VOIDF + 6 ? q1(0.6 + 0.4 * Math.sin(f * 0.25)) : undefined }, { flip: true }));
      A.push(per('st2', 'staff2', MI(-1.3, 0, 0.3), 112, { expr: f >= BUTTON_F ? 'laugh' : 'smile', cheer: f >= BUTTON_F ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }));
      if (f >= YEAR) push(FX('y13', 'count', MI(0.2, 2.75, -0.9), q1(pop(f, YEAR)), 1.2, { txt: '2013|DECLARED VOID' }));
      if (f >= BUTTON_F) push(FX('cf', 'confetti', MI(-0.1, 1.9, -0.2), q1(((f - BUTTON_F) / 30) % 1), 2.2, { seed: 3 }));
      if (f >= VOIDF && f < VOIDF + 12) push(FX('pfv', 'puff', MI(-0.6, 1.4, -0.5), q1((f - VOIDF) / 12), 0.6));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 40, sun: [1.0, 0.96, 0.9], sunI: 2.1, sky: '#6a9ad0', hor: '#dce6f0', hemiSky: '#c6dcf2', hemiGnd: '#a89a80', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 22, sun: [1.0, 0.82, 0.6], sunI: 2.2, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [150, 900], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
  archive: { az: 10, el: 60, sun: [1.0, 0.86, 0.62], sunI: 1.3, sky: '#3a3040', hor: '#6a5040', hemiSky: '#e8d0a8', hemiGnd: '#6a4a2a', hemiI: 1.25, fog: [60, 400], card: [1, 0.93, 0.82], sat: 0.95, gain: 0.98, sunDisc: 0 },
  modern: { az: 0, el: 60, sun: [1.0, 0.98, 0.95], sunI: 1.6, sky: '#cfe0ee', hor: '#eef0f2', hemiSky: '#f4f4f4', hemiGnd: '#b8b0a0', hemiI: 1.6, fog: [60, 400], card: [1, 1, 1], sat: 1.05, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
