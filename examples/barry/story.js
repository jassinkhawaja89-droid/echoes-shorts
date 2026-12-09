// "Dr James Barry" (Edinburgh 1812, Cape Town 1826, Inspector General 1857, London 1865) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 880;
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
export const WARD = [0, 0, 0], HALL = [100, 0, 0], CAPE = [200, 0, 0], ROOM = [300, 0, 0], NIGHT = [400, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 155, light: 'ward' },
  { id: 'grad', a: 155, b: 312, light: 'warm' },
  { id: 'cape', a: 312, b: 418, light: 'cape' },
  { id: 'baby', a: 418, b: 533, light: 'warm' },
  { id: 'rank', a: 533, b: 655, light: 'ward' },
  { id: 'night', a: 655, b: 765, light: 'night' },
  { id: 'twist', a: 765, b: 880, light: 'night' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SECRET = 118, SCROLL = 196, SHAVE = 262, SALUTE = 372, SAVED = 432, CAES = 500, IG = 584, TRUTH = 730, BORN = 800, BUTTON_F = 846;
export const FLASH = [[155, 5], [312, 5], [418, 5], [533, 5], [655, 6], [765, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[SECRET, 0.3], [SHAVE, 0.35], [IG, 0.4], [TRUTH, 0.6], [BORN, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const W = A0(WARD), H = A0(HALL), CP = A0(CAPE), RM = A0(ROOM), NT = A0(NIGHT);
const capeWalk = (f) => sstep((f - 316) / 60);
const rankWalk = (f) => sstep((f - 536) / 50);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(W(0.4, 1.7, 7.2), W(-0.3, 1.5, -0.5), 42, -1), C(W(-0.2, 1.7, 4.2), W(-0.55, 1.85, 0.5), 38, 1), sstep(t)); break;
    case 'grad': c = glide(C(H(0.2, 1.7, 7.4), H(0, 1.4, -0.5), 44, 1), C(H(0.0, 1.55, 4.6), H(0, 1.55, 0.2), 40, -1), sstep(t)); break;
    case 'cape': { const bx = lerp(-3.2, -0.6, capeWalk(f)); c = glide(C(CP(bx + 0.9, 1.3, 6.8), CP(bx + 0.6, 1.9, 0.4), 46, -1), C(CP(0.2, 1.3, 6.2), CP(0.1, 2.0, 0.3), 46, 1), sstep(t)); break; }
    case 'baby': c = glide(C(RM(0.4, 1.6, 6.8), RM(0.05, 1.5, 0.2), 42, -1), C(RM(0.3, 1.55, 4.8), RM(0.1, 1.6, 0.2), 40, 1), sstep(t)); break;
    case 'rank': c = glide(C(W(0.1, 1.5, 7.6), W(0, 1.6, -0.5), 44, 1), C(W(0.0, 1.45, 5.0), W(0, 1.9, 0.0), 42, -1), sstep(t)); break;
    case 'night': c = glide(C(NT(2.2, 1.7, 4.0), NT(3.2, 1.5, -2.4), 42, 2), C(NT(0.1, 1.6, 4.4), NT(-0.4, 1.6, -0.4), 42, -1), sstep((f - 655) / 50)); break;
    case 'twist': c = glide(C(NT(0.3, 1.6, 4.6), NT(-0.05, 1.7, -0.3), 42, -1), C(NT(0.2, 1.65, 3.3), NT(0.0, 1.75, -0.3), 40, 1), sstep(t));
      if (f >= BUTTON_F) c.roll += 2.5 * easeOut((f - BUTTON_F) / 10); break;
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
    case 'hook': return [4, dist(W(-0.6, 1.8, 0.5))];
    case 'grad': return [4, dist(H(0, 1.5, 0.2))];
    case 'baby': return [4, dist(RM(0.1, 1.6, 0.2))];
    case 'twist': return [5, dist(NT(-0.1, 1.7, -0.3))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: WARD, grad: HALL, cape: CAPE, baby: ROOM, rank: WARD, night: NIGHT, twist: NIGHT }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(per('barry', 'barry', W(-0.6, 0, 0.5), 11, { expr: f >= SECRET ? 'sly' : 'neutral', bag: 1, headTilt: f >= SECRET ? 6 + 2 * Math.sin(f * 0.1) : 3 * idle(f, 1), look: f < 60 ? 0.4 : -0.3 }));
      const nw = clamp(f / 150);
      A.push(per('nurse', 'nurse', W(lerp(2.2, 1.2, nw), 0, -0.9), 23, { mode: 'stroll', phase: q1((f / 18) % 1), expr: 'smile' }, { flip: true }));
      push(FX('yr', 'year', W(0.7, 2.75, -0.6), q1(pop(f, 8)), 0.62 * pop(f, 8, 10) + 0.01, { o: { year: 1865 } }));
      if (f >= SECRET) push(FX('q', 'mark', W(-0.6, 2.65 + 0.04 * Math.sin(f * 0.2), 0.55), q1(pop(f, SECRET)), 0.55 * pop(f, SECRET, 9) + 0.01, { o: { ch: '?' } }));
      break; }
    case 'grad': {
      const sc = f >= SCROLL ? 1 : 0.2;
      A.push(per('barry', 'barryGrad', H(0, 0, 0.2), 11, { expr: f >= SCROLL ? 'grin' : 'smile', scroll: q1(f >= SCROLL ? 0.8 + 0.1 * Math.sin(f * 0.2) : 0.1), headTilt: 3 * idle(f, 2) }, { scale: 0.84 }));
      A.push(per('prof', 'prof', H(-1.15, 0, -0.1), 31, { expr: f >= SHAVE ? 'shock' : 'neutral', glass: f >= SHAVE - 20 ? q1(clamp((f - SHAVE + 20) / 14)) : 0, headTilt: f >= SHAVE ? -6 : 2 * idle(f, 3) }));
      A.push(per('prof2', 'prof2', H(1.15, 0, -0.3), 41, { expr: f >= SHAVE ? 'nervous' : 'smile', shrug: f >= SHAVE + 8 ? q1(0.6 + 0.3 * Math.sin(f * 0.25)) : undefined }, { flip: true }));
      push(FX('yr', 'year', H(1.1, 2.9, -1.2), q1(pop(f, 160)), 0.62 * pop(f, 160, 10) + 0.01, { o: { year: 1812 } }));
      break; }
    case 'cape': {
      const k = capeWalk(f), bx = lerp(-3.2, -0.6, k);
      A.push(per('barry', 'barry', CP(bx, 0, 0.4), 11, { mode: k < 1 ? 'stroll' : 'stand', phase: q1((f / 16) % 1), bag: 1, expr: 'smile' }));
      A.push(per('sol', 'soldier', CP(0.9, 0, 0.0), 51, { expr: 'stern', salute: f >= SALUTE ? 1 : undefined, headTilt: 2 * idle(f, 5) }, { flip: true }));
      push(FX('sign', 'plaque', CP(0.7, 2.95, -1.2), 0, 1.15, { o: { lines: ['CAPE TOWN'] } }));
      break; }
    case 'baby': {
      A.push(per('barry', 'barryHair', RM(-0.55, 0, 0.35), 11, { expr: f >= SAVED ? 'relief' : 'neutral', bag: 1, headTilt: 3 * idle(f, 2) }));
      A.push(per('mom', 'mother', RM(0.75, 0, 0.1), 61, { expr: f >= SAVED ? 'smile_closed' : 'relief', baby: 1, headTilt: -6 + 3 * Math.sin(f * 0.08) }, { flip: true }));
      if (f >= SAVED) push(FX('ht', 'hearts', RM(0.6, 2.55, 0.2), q1(clamp((f - SAVED) / 40)), 0.6));
      if (f >= CAES && f < CAES + 24) push(FX('spk', 'spark', RM(0.1, 2.7, 0.0), q1((f - CAES) / 24), 1.2));
      break; }
    case 'rank': {
      const k = rankWalk(f);
      A.push(per('barry', 'barry', W(0, 0, lerp(-1.6, 0.2, k)), 11, { mode: k < 1 ? 'march' : 'stand', phase: q1((f / 16) % 1), expr: f >= IG ? 'grin' : 'smile', headTilt: f >= IG ? 5 : 2 * idle(f, 1) }));
      A.push(per('s1', 'soldier', W(-1.45, 0, 0.7), 51, { expr: 'stern', salute: f >= 548 ? 1 : undefined }));
      A.push(per('s2', 'soldier2', W(1.45, 0, 0.7), 52, { expr: 'stern', salute: f >= 552 ? 1 : undefined }, { flip: true }));
      if (f >= IG) push(FX('pl', 'plaque', W(0, 3.0 + 0.03 * Math.sin(f * 0.15), -0.2), q1(pop(f, IG)), 1.25 * pop(f, IG, 10) + 0.01, { o: { lines: ['INSPECTOR', 'GENERAL'] } }));
      if (f >= IG && f < IG + 24) push(FX('spk', 'spark', W(0, 2.6, 0.0), q1((f - IG) / 24), 2.2));
      break; }
    case 'night': {
      A.push(per('char', 'char', NT(-0.45, 0, -0.35), 71, { expr: f >= TRUTH ? 'shock' : 'neutral', lantern: f >= TRUTH ? 1 : q1(0.3 + 0.05 * Math.sin(f * 0.1)), headTilt: f >= TRUTH ? -8 : 3 * idle(f, 7), look: f < TRUTH ? -0.6 : 0 }, { flip: false }));
      if (f >= TRUTH) push(FX('ex', 'mark', NT(-0.45, 2.7, -0.3), q1(pop(f, TRUTH)), 0.55 * pop(f, TRUTH, 8) + 0.01, { o: { ch: '!', col: '#ff6a4a' } }));
      break; }
    case 'twist': {
      A.push(per('char', 'char', NT(-0.5, 0, -0.35), 71, { expr: f >= BUTTON_F ? 'shock' : 'shock', hands: f >= BORN ? 1 : undefined, lantern: f < BORN ? 1 : undefined, headTilt: -6 + 3 * Math.sin(f * 0.2) }));
      if (f >= BORN) push(FX('rec', 'record', NT(0.45, 1.75 + 0.03 * Math.sin(f * 0.1), -0.25), q1(clamp((f - BORN) / 40)), 0.95 * pop(f, BORN, 10) + 0.01));
      if (f >= BUTTON_F) push(FX('spk', 'spark', NT(0.45, 1.9, -0.2), q1((f - BUTTON_F) / 24), 2.0));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  ward: { az: 30, el: 40, sun: [0.95, 0.97, 1.0], sunI: 1.8, sky: '#8aa8c8', hor: '#d8e2ea', hemiSky: '#d8e4f0', hemiGnd: '#b8b0a0', hemiI: 1.35, fog: [60, 400], card: [0.98, 0.98, 1.0], sat: 0.98, gain: 1.0, sunDisc: 0 },
  warm: { az: -35, el: 40, sun: [1.0, 0.9, 0.76], sunI: 2.0, sky: '#7aa0c8', hor: '#f0e0c4', hemiSky: '#f0e4d0', hemiGnd: '#a08060', hemiI: 1.25, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  cape: { az: -40, el: 35, sun: [1.0, 0.92, 0.78], sunI: 2.2, sky: '#5a90d0', hor: '#e8e4d8', hemiSky: '#e0eaf4', hemiGnd: '#9a8a6a', hemiI: 1.25, fog: [200, 900], card: [1, 0.97, 0.92], sat: 1.1, gain: 1.0, sunDisc: 0 },
  night: { az: 40, el: 30, sun: [0.55, 0.62, 0.9], sunI: 0.9, sky: '#121a34', hor: '#22304e', hemiSky: '#5a6a9a', hemiGnd: '#4a3a2a', hemiI: 0.95, fog: [60, 400], card: [0.86, 0.84, 0.9], sat: 0.95, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
