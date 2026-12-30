// "The Ginger Trick" (18th-century English horse dealers 'feaguing' a tired horse; Grose: a servant who showed a horse without it paid a forfeit) — pure functions of the frame (30 fps).
export const FPS = 30, N = 777;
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

// ---------- layout (world from the drovers set: road along x at z 0, stalls behind the hedge, farm yard at x -40) ----------
export const ROAD = [0, 0, 0], FARM = [-40, 0, 0], TAR = [30, 0, 0], TREE = [60, 0, -3], LON = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 140, light: 'day' },
  { id: 'ginger', a: 140, b: 176, light: 'day' },
  { id: 'nag', a: 176, b: 298, light: 'day' },
  { id: 'sneak', a: 298, b: 425, light: 'day' },
  { id: 'prance', a: 425, b: 537, light: 'day' },
  { id: 'paid', a: 537, b: 584, light: 'day' },
  { id: 'evening', a: 584, b: 649, light: 'golden' },
  { id: 'fine', a: 649, b: 777, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[296, 6], [584, 6], [647, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const WINK_F = 66, GING_F = 146, DOUBT_F = 250, TUCK_F = 398, BOING_F = 432, PAY_F = 546, SOLD_F = 556, DROOP_F = 606, PALM_F = 628, ANGRY_F = 676, COIN_F = 716, BUTTON_F = 744;
export const KICKS = [[GING_F, 0.3], [TUCK_F + 4, 0.6], [BOING_F, 0.5], [SOLD_F, 0.3], [PALM_F, 0.3], [BUTTON_F, 0.8]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id, gate: 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const D_ = at(ROAD), F_ = at(FARM), V_ = at([20, 0, 0]);
const nagX = (f) => -2.4 + 0.01 * (f - 176);
const prX = (f) => -1.4 + 0.01 * (f - 425);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(D_(-0.4, 1.9, 8.6), D_(-0.15, 1.2, -0.3), 44, -1), C(D_(0.1, 1.6, 6.8), D_(-0.1, 1.3, -0.3), 44, 1), sstep(t)); break;
    case 'ginger': c = glide(C(D_(1.2, 1.75, 3.3), D_(1.15, 1.75, -0.6), 40, 1), C(D_(1.15, 1.8, 2.7), D_(1.15, 1.8, -0.6), 40, -1), easeOut(t)); break;
    case 'nag': { const x = nagX(f); c = C(D_(x + 1.2 + 0.3 * t, 1.6, 7.8 - 0.6 * t), D_(x + 1.3, 1.1, -0.2), 44, -1 + 2 * t); break; }
    case 'sneak': c = glide(C(F_(1.0, 1.8, 1.4), F_(0.45, 1.2, -5.6), 44, 1), C(F_(0.2, 1.6, 0.6), F_(0.05, 1.2, -5.6), 44, -1), sstep((f - 298) / 110)); break;
    case 'prance': { const x = prX(f); c = glide(C(D_(x + 1.0, 1.4, 7.6), D_(x + 0.6, 1.4, -0.2), 44, -2), C(D_(x + 0.4, 1.5, 7.0), D_(x + 0.55, 1.45, -0.2), 44, 2), sstep(t)); break; }
    case 'paid': c = glide(C(D_(2.0, 1.6, 4.9), D_(2.4, 1.45, -0.5), 42, 1), C(D_(2.3, 1.6, 4.3), D_(2.4, 1.5, -0.5), 42, -1), sstep(t)); break;
    case 'evening': c = glide(C(V_(-1.2, 1.6, 6.0), V_(0.2, 1.2, -0.2), 44, 0), C(V_(0.2, 1.5, 5.2), V_(0.5, 1.25, -0.2), 44, 1.5), sstep(t)); break;
    case 'fine': {
      c = glide(C(F_(0.9, 1.9, 1.0), F_(0.6, 1.4, -5.6), 44, -1), C(F_(0.75, 1.75, -0.2), F_(0.65, 1.5, -5.6), 44, 1), sstep((f - 649) / 90));
      if (f >= BUTTON_F) { c = creep(c, 0.1 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 4 * easeOut((f - BUTTON_F) / 8) }; }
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
    case 'ginger': return [8, dist(D_(1.15, 1.8, -0.6))];
    case 'paid': return [6, dist(D_(2.4, 1.5, -0.4))];
    case 'sneak': return [5, dist(F_(-0.3, 1.2, -5.6))];
    case 'fine': return [5, dist(F_(0.2, 1.4, -5.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: ROAD, ginger: ROAD, nag: D_(nagX(f), 0, 0), sneak: F_(0, 0, -8), prance: D_(prX(f), 0, 0), paid: D_(2, 0, 0), evening: V_(0, 0, 0), fine: F_(0, 0, -8) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 8) / 8 % 1;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: q1(3 * idle(FF, seed)), ...o }, x);
/** horse card standing on the ground at pos (x, z) */
const horse = (id, pos, size, o) => FX(id, 'horse', [pos[0], 0.4 * size + (o.hop || 0), pos[2]], 0, size, { o: { ...o, hop: undefined }, cast: true });
const OLD = { old: 1, tail: 0, head: 0.05, eye: 'sleepy' };
const flies = (pre, f, c, A) => { for (let i = 0; i < 3; i++) { const a = f * 0.25 + i * 2.1; A.push(FX(pre + i, 'fly', [c[0] + 0.45 * Math.cos(a), c[1] + 0.25 * Math.sin(a * 1.3), c[2] + 0.2 + 0.1 * Math.sin(a)], 0, 0.14, { k: f % 2 })); } };
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      A.push(horse('nag', D_(-0.5, 0, 0.0), 2.5, { ...OLD, gait: 0, swish: q1(Math.sin(f * 0.1)) }));
      A.push(per('dealer', 'dealer', D_(1.05, 0, -0.6), 11, { expr: f >= WINK_F && f < WINK_F + 26 ? 'wink' : 'sly', point: f >= WINK_F + 26 ? undefined : undefined, headTilt: f >= WINK_F && f < WINK_F + 26 ? 6 : q1(3 * idle(f, 1)) }));
      flies('fl', f, D_(-1.6, 1.3, 0.0), A);
      break; }
    case 'ginger': {
      const k = q1(f < GING_F ? 0 : back((f - GING_F) / 8));
      A.push(per('dealer', 'dealer', D_(1.05, 0, -0.6), 11, { expr: f >= GING_F + 4 ? 'grin' : 'sly', ginger: k, headTilt: q1(-4 + 2 * idle(f, 1)) }));
      if (f >= GING_F + 2) { A.push(FX('gin', 'ginger', D_(1.4, 2.05, -0.35), q1(pop(f, GING_F + 2)), 0.55, { o: { shine: 1 }, glow: true })); A.push(FX('sp', 'spark', D_(1.65, 2.3, -0.3), q1(((f - GING_F) % 18) / 18), 0.3, { glow: true })); }
      break; }
    case 'nag': {
      const x = nagX(f);
      A.push(horse('nag', D_(x, 0, 0.0), 2.5, { ...OLD, gait: ph4(f / 40), swish: q1(Math.sin(f * 0.1)) }));
      flies('fl', f, D_(x - 1.0, 1.3, 0.0), A);
      A.push(per('buyer', 'buyer', D_(1.0, 0, -0.9), 21, { expr: f >= DOUBT_F ? 'stern' : 'neutral', stick: 1, headTilt: f >= DOUBT_F ? q1(7 * Math.sin((f - DOUBT_F) * 0.35)) : q1(2 * idle(f, 2)) }));
      break; }
    case 'sneak': {
      // dealer tiptoes from the right to the horse's rump (left end of the card), hidden behind the horse at TUCK_F
      const w = sstep((f - 300) / 85), x = lerp(1.9, -0.4, w);
      A.push(horse('nag', F_(0.1, 0, -5.6), 2.5, f < TUCK_F + 3 ? { ...OLD, gait: 0, swish: q1(Math.sin(f * 0.1)) } : { old: 0.5, tail: q1(back((f - TUCK_F - 3) / 8)), head: q1(lerp(0.05, 0.9, easeOut((f - TUCK_F - 3) / 8))), eye: 'wide', gait: 0 }));
      A.push(per('dealer', 'dealer', F_(x, 0, -6.15), 11, { mode: f < 380 ? 'stroll' : 'stand', phase: ph4(f / 22), expr: f < 360 ? 'sly' : f < TUCK_F ? 'nervous' : 'grin', ginger: f < TUCK_F ? 0.3 : undefined, headTilt: f < 360 ? q1(8 * Math.sin(f * 0.12)) : q1(2 * idle(f, 1)) }));
      if (f >= TUCK_F && f < TUCK_F + 16) A.push(FX('puff', 'smoke', F_(-0.75, 1.25, -5.5), q1((f - TUCK_F) / 16), 0.9, { seed: 4 }));
      if (f >= TUCK_F + 4) A.push(FX('mk', 'mark', F_(0.85, 2.25, -5.4), q1(pop(f, TUCK_F + 4)), 0.5, { glow: true }));
      if (f < TUCK_F) flies('fl', f, F_(-1.0, 1.3, -5.6), A);
      break; }
    case 'prance': {
      const x = prX(f), hop = Math.abs(Math.sin((f - 425) * 0.28)) * 0.22;
      A.push(horse('nag', D_(x, 0, 0.1), 2.5, { old: 0, tail: 1, head: 1, eye: 'open', gait: ph4(f / 12), prance: q1(0.5 + 0.5 * Math.sin((f - 425) * 0.28)), hop }));
      for (let i = 0; i < 3; i++) A.push(FX('sp' + i, 'spark', D_(x - 0.9 + 0.9 * i, 0.4 + 1.6 * R(i), 0.3), q1(((f - 425) / 18 + i / 3) % 1), 0.35, { glow: true }));
      const bx = 0.95;
      A.push(per('buyer', 'buyer', D_(bx, 0, -1.2), 21, { expr: f < 455 ? 'shock' : 'grin', stick: 1, headTilt: q1(3 * idle(f, 2)) }, { flip: true }));
      A.push(per('dealer', 'dealer', D_(-1.9, 0, -1.6), 11, { expr: 'grin', headTilt: q1(4 * Math.sin(f * 0.15)) }));
      break; }
    case 'paid': {
      const k = q1(f < PAY_F ? 0.2 : back((f - PAY_F) / 8));
      A.push(per('buyer', 'buyer', D_(1.75, 0, -0.5), 21, { expr: 'grin', coins: k, headTilt: q1(2 * idle(f, 2)) }));
      A.push(per('dealer', 'dealer', D_(3.0, 0, -0.7), 11, { expr: f >= SOLD_F ? 'laugh' : 'grin', headTilt: q1(4 * idle(f, 1)) }));
      A.push(horse('nag', D_(0.6, 0, -2.0), 2.3, { old: 0, tail: 1, head: 1, eye: 'open', gait: ph4(f / 12), prance: q1(0.3 + 0.3 * Math.sin(f * 0.3)) }));
      for (let i = 0; i < 3; i++) { const t = clamp((f - PAY_F - 4 - i * 4) / 14); if (t > 0 && t < 1) A.push(FX('c' + i, 'coin', D_(lerp(2.05, 2.75, t), 1.55 + 0.35 * Math.sin(t * Math.PI), -0.4), 0, 0.14, { k: q1((f * 0.15) % 1) })); }
      if (f >= SOLD_F) A.push(FX('sold', 'hic', D_(3.15, 2.75, -0.5), q1(pop(f, SOLD_F)), 0.95, { k: 'SOLD!' }));
      break; }
    case 'evening': {
      const dx = 0.008 * (f - 584), dr = sstep((f - DROOP_F) / 14);
      A.push(horse('nag', V_(-0.6 + dx, 0, 0.0), 2.5, { old: q1(dr), tail: q1(1 - dr), head: q1(lerp(1, 0.05, dr)), eye: dr > 0.5 ? 'sleepy' : 'open', gait: 0 }));
      A.push(per('buyer', 'buyer', V_(0.95 + dx, 0, -0.5), 21, { expr: f >= PALM_F ? 'pained' : f >= DROOP_F + 6 ? 'shock' : 'smile', facepalm: f >= PALM_F ? 1 : undefined, stick: f < PALM_F ? 1 : undefined, headTilt: q1(2 * idle(f, 2)) }));
      if (f >= DROOP_F + 8) for (let i = 0; i < 3; i++) { const t = ((f - DROOP_F) / 30 + i / 3) % 1; A.push(FX('z' + i, 'zz', V_(0.2 + dx + 0.2 * t, 1.7 + 0.5 * t, 0.2), q1(t), 0.3)); }
      break; }
    case 'fine': {
      A.push(horse('nag2', F_(-0.9, 0, -5.9), 2.4, { ...OLD, gait: 0, swish: q1(Math.sin(f * 0.1)) }));
      A.push(per('servant', 'servant', F_(0.35, 0, -5.2), 31, { expr: f >= ANGRY_F ? 'nervous' : 'smile', coins: f >= COIN_F ? q1(back((f - COIN_F) / 8)) : undefined, headTilt: q1(3 * idle(f, 3)) }));
      const w = sstep((f - 655) / 22);
      A.push(per('dealer', 'dealer', F_(lerp(2.4, 1.3, w), 0, -5.4), 11, { expr: f >= ANGRY_F ? 'stern' : 'neutral', point: f >= ANGRY_F && f < COIN_F ? q1(0.6 + 0.2 * Math.sin(f * 0.3)) : undefined, headTilt: f >= ANGRY_F ? q1(5 * Math.sin(f * 0.4)) : 0 }, { flip: true }));
      flies('fl', f, F_(-2.0, 1.2, -5.8), A);
      if (f >= ANGRY_F + 4) A.push(FX('nog', 'hic', F_(0.95, 2.6, -5.1), q1(pop(f, ANGRY_F + 4)), 0.95, { k: 'GINGER?' }));
      if (f >= BUTTON_F - 4) A.push(FX('stamp', 'stamp', F_(0.7, 0.95, -3.6), q1(clamp((f - BUTTON_F + 4) / 6)), 1.25, { glow: true }));
      if (f >= COIN_F + 6) { const t = clamp((f - COIN_F - 6) / 14); if (t < 1) A.push(FX('cf', 'coin', F_(lerp(0.75, 1.15, t), 1.55 + 0.3 * Math.sin(t * Math.PI), -5.0), 0, 0.14, { k: q1((f * 0.15) % 1) })); }
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 12, sun: [1.0, 0.72, 0.48], sunI: 2.2, sky: '#c88060', hor: '#f4c898', hemiSky: '#f0c0a0', hemiGnd: '#7a5a40', hemiI: 1.1, fog: [60, 500], card: [1, 0.9, 0.8], sat: 1.06, gain: 0.98, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
