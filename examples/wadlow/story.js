// "The Tallest Man Ever" (Robert Wadlow, Alton, Illinois, 1918-1940) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 850;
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
export const YARD = [0, 0, 0], ROOM = [-60, 0, 0], HALL = [-120, 0, 0], CAMP = [120, 0, 0], STREET = [60, 0, 0];
// card scales: adult figure is 1.77 m at scale 1, kid figure 1.36 m
export const S5 = 1.24, S8 = 1.35, S13 = 1.27, S17 = 1.42, S22 = 1.54;
const stairY = (x) => Math.max(0, Math.min(12, Math.floor((x - 0.6) / 0.32) + 1)) * 0.22;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 116, light: 'day' },
  { id: 'born', a: 116, b: 237, light: 'indoor' },
  { id: 'eight', a: 237, b: 317, light: 'indoor' },
  { id: 'nine', a: 317, b: 400, light: 'indoor' },
  { id: 'scout', a: 400, b: 498, light: 'golden' },
  { id: 'gland', a: 498, b: 598, light: 'night' },
  { id: 'reached', a: 598, b: 662, light: 'day' },
  { id: 'door', a: 662, b: 750, light: 'day' },
  { id: 'twist', a: 750, b: 850, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const MARK_D = 258, MARK_B = 280, SALUTE = 452, STOP_X = 566, PIN_F = 636, BONK = 712, TICK = 806;
export const FLASH = [[116, 6], [237, 5], [400, 6], [498, 6], [598, 6], [750, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[MARK_B, 0.4], [SALUTE, 0.3], [STOP_X, 0.5], [PIN_F, 0.4], [BONK, 0.8], [TICK, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id, night: shotAt(f).id === 'gland' });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const Yd = at(YARD), Rm = at(ROOM), Hl = at(HALL), Cp = at(CAMP), St = at(STREET);
// stair climb: Robert x along the stairs
const climbX = (f) => lerp(-0.2, 2.9, sstep((f - 330) / 62));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = orbit(glide(C(Yd(0.4, 1.9, 8.6), Yd(0.0, 1.2, 0), 44, -1), C(Yd(0.2, 1.6, 6.0), Yd(0.1, 1.15, 0), 42, 1), sstep(f / 100)), -7 + 12 * sstep(f / 116)); break;
    case 'born': c = orbit(glide(C(Rm(0.2, 2.5, 4.2), Rm(-0.1, 1.4, -1.6), 46, 0), C(Rm(0.1, 2.1, 3.1), Rm(0.0, 1.15, -1.4), 44, 1), sstep((f - 116) / 110)), 6 - 10 * sstep(t)); break;
    case 'eight': c = orbit(creep(C(Hl(-1.9, 1.8, 3.6), Hl(-2.25, 1.55, -2.0), 44, 0), 0.0018 * (f - 237)), -6 + 10 * sstep(t)); break;
    case 'nine': { const x = climbX(f), y = stairY(x + 0.3); c = C(Hl(x + 0.25, 2.1 + y * 0.8, 4.6), Hl(x + 0.3, 2.05 + y, -1.4), 46, -1 + 2 * sstep(t)); break; }
    case 'scout': c = orbit(glide(C(Cp(0.3, 1.5, 6.6), Cp(0.0, 1.8, 0), 46, 0), C(Cp(0.0, 1.8, 5.8), Cp(0.0, 1.8, -0.4), 44, 1), sstep((f - 400) / 90)), 8 - 14 * sstep(t)); break;
    case 'gland': c = orbit(glide(C(St(-4.6, 2.2, 5.6), St(-4.6, 2.6, -0.6), 46, 0), C(St(-4.3, 2.8, 4.6), St(-4.6, 3.0, -0.6), 44, 1.5), sstep((f - 498) / 90)), -5 + 8 * sstep(t)); break;
    case 'reached': c = glide(C(St(-0.7, 1.0, 4.6), St(-0.75, 1.0, -1.5), 48, 0), C(St(-0.3, 2.0, 5.6), St(-0.4, 1.95, -1.5), 48, 1), sstep((f - 600) / 44)); break;
    case 'door': { const rx = lerp(-1.2, 1.4, sstep((f - 664) / 44)); c = glide(C(St(rx + 0.2, 1.8, 6.2), St(rx + 0.05, 1.75, -1.5), 46, 0), C(St(rx + 0.1, 2.1, 5.0), St(rx, 2.0, -1.5), 44, -1), sstep((f - 662) / 60));
      if (f >= BONK) c = creep(c, 0.05 * easeOut((f - BONK) / 8)); break; }
    case 'twist': { c = glide(C(St(0.2, 1.8, 5.4), St(-0.4, 1.95, -1.5), 46, 0), C(St(0.0, 2.4, 4.4), St(-0.2, 2.45, -1.5), 42, 1), sstep((f - 752) / 54));
      if (f >= TICK) c = creep(c, 0.08 * easeOut((f - TICK) / 9));
      c.roll += f >= TICK ? 2.5 * easeOut((f - TICK) / 10) : 0; break; }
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
    case 'hook': return [f > 60 ? 6 : 0, dist(Yd(0, 1.5, 0))];
    case 'born': return [6, dist(Rm(0, 1.0, -1.2))];
    case 'eight': return [6, dist(Hl(-2.0, 1.6, -1.6))];
    case 'scout': return [6, dist(Cp(0, 2.0, -0.6))];
    case 'twist': return [6, dist(St(-0.3, 2.5, -1.4))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: YARD, born: Rm(0, 0, -1), eight: Hl(-2, 0, -1.5), nine: Hl(2, 0, -1.5), scout: CAMP, gland: St(-4.6, 0, -0.5), reached: St(0, 0, -1), door: St(1, 0, -1), twist: St(0, 0, -1) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const st = (f, id, who, pos, seed, expr = 'smile', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const hop = f > 30 ? 0.04 * Math.abs(Math.sin((f - 30) * 0.3)) : 0;
      push(st(f, 'k1', 'kid1', Yd(-0.85, hop, 0.45), 11, f > 40 ? 'shock' : 'smile', { headTilt: -8 }, { scale: 0.8 }));
      push(st(f, 'k2', 'kid2', Yd(0.9, 0, 0.55), 12, f > 50 ? 'grin' : 'smile', { headTilt: -6 + 3 * idle(f, 4) }, { scale: 0.78, flip: true }));
      push(st(f, 'k3', 'kid3', Yd(1.25, 0, -0.7), 13, 'whistle', { headTilt: -10 }, { scale: 0.82, flip: true }));
      push(st(f, 'bob', 'bob5', Yd(0.1, 0, 0), 3, f < 60 ? 'smile' : 'grin', { present: f > 62 ? q1(0.5 + 0.5 * Math.sin(f * 0.35)) : undefined, headTilt: 4 * idle(f, 1) }, { scale: S5, roll: 0.03 * Math.sin(f * 0.12) }));
      break;
    }
    case 'born': {
      push(st(f, 'mom', 'mom', Rm(-0.55, 0, -2.2), 21, 'relief', { headTilt: 8 + 3 * idle(f, 2) }, { roll: 0.03 * Math.sin(f * 0.1) }));
      push(st(f, 'dad', 'dad', Rm(0.55, 0, -2.2), 22, f > 190 ? 'grin' : 'smile', { headTilt: -6 + 3 * idle(f, 3), point: f > 190 ? q1(0.4 + 0.2 * Math.sin(f * 0.2)) : undefined }, { flip: true, roll: 0.02 * Math.sin(f * 0.13) }));
      const rock = 0.04 * Math.sin(f * 0.15);
      push(FX('baby', 'baby', Rm(rock, 0.93, -1.2), q1((f * 0.03) % 1), 0.62, { awake: f > 170 ? 1 : 0, rotZ: 0.06 * Math.sin(f * 0.15) }));
      break;
    }
    case 'eight': {
      const pop = f >= MARK_B;
      push(st(f, 'dad8', 'dad', Hl(-3.0, 0, -1.65), 22, pop ? 'shock' : 'smile', { headTilt: pop ? 8 * Math.sin(f * 0.3) : 3 * idle(f, 3), look: pop ? 1 : 0 }, { roll: pop ? 0.03 * Math.sin((f - MARK_B) * 0.5) : 0 }));
      push(st(f, 'bob8', 'bob8', Hl(-2.2, 0, -1.6), 3, pop ? 'grin' : 'smile', { headTilt: 4 * idle(f, 1), point: pop ? q1(0.5 + 0.3 * Math.sin(f * 0.3)) : undefined }, { scale: S8, flip: true }));
      // pencil marks on the right door post (dad's blue, Robert's red above it)
      if (f >= MARK_D) push(FX('mkd', 'mark', Hl(-1.62, 1.74, -2.56), q1((f - MARK_D) / 14), 0.42, { col: '#2a5ab8' }));
      if (f >= MARK_B) push(FX('mkb', 'mark', Hl(-1.62, 1.85, -2.56), q1((f - MARK_B) / 14), 0.42, { col: '#d8303a' }));
      if (f >= MARK_B && f < MARK_B + 16) push(FX('st8', 'stars', Hl(-1.62, 2.15, -2.4), q1((f - MARK_B) / 16), 0.5));
      break;
    }
    case 'nine': {
      const x = climbX(f), y = stairY(x + 0.15), walking = f > 330 && f < 392, ph = q2(((f - 330) / 14) % 1);
      const bob = walking ? 0.03 * Math.abs(Math.sin((f - 330) * 0.45)) : 0;
      push(st(f, 'bob9', 'bob8', Hl(x, y + bob, -1.22), 3, f > 352 ? 'grin' : 'stern', { hold: 1, mode: walking ? 'stroll' : 'stand', phase: ph, headTilt: 2 * idle(f, 1) }, { scale: 1.38 }));
      push(P('dadc', 'dad', Hl(x + 0.02, y + bob + 1.55, -1.42), { mode: 'sit', expr: f > 350 ? 'laugh' : 'nervous', seed: 22, blink: blinkAt(f, 22), headTilt: 6 * Math.sin(f * 0.2), present: q1(0.5 + 0.5 * Math.sin(f * 0.4)) }, { noBlob: true, roll: 0.05 * Math.sin(f * 0.3) }));
      break;
    }
    case 'scout': {
      const sal = f >= SALUTE ? q1(back(clamp((f - SALUTE) / 10))) : undefined;
      push(st(f, 'bob13', 'scout', Cp(0, 0, -0.6), 3, f >= SALUTE ? 'grin' : 'smile', { salute: sal, headTilt: 3 * idle(f, 1) }, { scale: S13 }));
      push(st(f, 's1', 'sk1', Cp(-1.0, 0, -0.1), 31, f > 430 ? 'shock' : 'smile', { headTilt: -10, salute: f >= SALUTE + 6 ? 1 : undefined }, { scale: 1.08 }));
      push(st(f, 's2', 'sk2', Cp(1.0, 0, -0.15), 32, f > 440 ? 'grin' : 'smile', { headTilt: -9, salute: f >= SALUTE + 10 ? 1 : undefined }, { scale: 1.05, flip: true }));
      push(FX('fire', 'fire', Cp(0, 0.3, 0.95), q1((f * 0.07) % 1), 0.5));
      break;
    }
    case 'gland': {
      push(st(f, 'bob17', 'bob', St(-4.6, 0, -0.3), 3, f > STOP_X ? 'grin' : 'nervous', { headTilt: 5 * Math.sin(f * 0.12), shrug: f > STOP_X ? q1(0.7 + 0.3 * Math.sin(f * 0.3)) : undefined }, { scale: S17 }));
      const pop = back(clamp((f - 506) / 12));
      push(FX('gl', 'gland', St(-4.55, 3.95 + 0.05 * Math.sin(f * 0.1), 0.1), q1((f * 0.02) % 1), 1.6 * pop, { k: q1(clamp((f - STOP_X) / 8)) }));
      break;
    }
    case 'reached': {
      push(st(f, 'man', 'man', St(-1.45, 0, -1.1), 41, f > 615 ? 'shock' : 'neutral', { headTilt: -12 + 3 * idle(f, 4), look: 1 }));
      push(st(f, 'bob22', 'bob', St(-0.35, 0, -1.25), 3, 'smile', { headTilt: 3 * idle(f, 1) }, { scale: S22, flip: true }));
      if (f >= PIN_F) push(FX('pin1', 'pin', St(0.25, 2.72, -1.6), 0, 0.42 * back(clamp((f - PIN_F) / 8))));
      break;
    }
    case 'door': {
      const w = sstep((f - 664) / 44), x = lerp(-1.2, 1.4, w), walking = f > 664 && f < 706;
      const recoil = f >= BONK ? 0.12 * Math.exp(-(f - BONK) * 0.15) : 0;
      push(st(f, 'bobd', 'bob', St(x, 0, -1.25 + recoil), 3, f >= BONK ? (f < BONK + 20 ? 'pained' : 'grin') : 'smile', { mode: walking ? 'stroll' : 'stand', phase: q2(((f - 664) / 16) % 1), rub: f >= BONK + 6 ? 1 : undefined }, { scale: S22, roll: f >= BONK ? -0.08 * Math.exp(-(f - BONK) * 0.12) : 0 }));
      if (f >= BONK && f < BONK + 30) push(FX('stars', 'stars', St(1.4, 2.6, -0.9), q1(((f - BONK) / 18) % 1), 0.8));
      if (f >= BONK && f < BONK + 12) push(FX('bonk', 'puff', St(1.45, 2.3, -1.1), q1((f - BONK) / 12), 0.7));
      break;
    }
    case 'twist': {
      const tk = f >= TICK ? back(clamp((f - TICK) / 8)) : 0;
      push(st(f, 'bobt', 'bob', St(-0.35, tk * 0.0, -1.25), 3, f >= TICK ? 'grin' : 'smile', { glasses: 1, headTilt: 3 * idle(f, 1), present: f > TICK + 4 ? q1(0.5 + 0.4 * Math.sin(f * 0.35)) : undefined }, { scale: S22 * (1 + 0.012 * tk), flip: true }));
      push(FX('pin2', 'pin', St(0.25, 2.72 + 0.08 * tk, -1.6), 0, 0.42));
      if (f >= TICK) push(FX('plus', 'plus', St(0.55, 3.08 + 0.08 * tk, -1.5), 0, 0.32 * back(clamp((f - TICK) / 8))));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.94, 0.84], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.7, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.06, gain: 1.02, sunDisc: 0 },
  golden: { az: 60, el: 32, sun: [1.0, 0.82, 0.58], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.2, fog: [60, 500], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
  night: { az: 200, el: 40, sun: [0.6, 0.7, 1.0], sunI: 1.1, sky: '#14204a', hor: '#2a3a6a', hemiSky: '#5a70b0', hemiGnd: '#2a2a3a', hemiI: 1.1, fog: [60, 400], card: [0.8, 0.85, 1.0], sat: 0.95, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
