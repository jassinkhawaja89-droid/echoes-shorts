// "Santino, the chimp who planned ahead" (Furuvik Zoo, Sweden; Osvath 2009) - pure functions of the frame number (30 fps).
export const FPS = 30, N = 879;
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
export const TOP = 0.5;
export const CH = [0, TOP, 4.0];          // chimp's favourite spot facing the visitors (+z)
export const PILES = [[-0.85, TOP, 4.15], [0.9, TOP, 3.9]];
export const CONC = [2.4, TOP, 2.0];      // concrete rock
export const EDGE = [-2.6, TOP, 5.0];     // where he gathers stones at the moat
export const VZ = 12.4;                   // visitors' row on the far bank
const V = (x, z = VZ) => [x, TOP, z];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 131, light: 'day' },
  { id: 'zoo', a: 131, b: 276, light: 'day' },
  { id: 'morning', a: 276, b: 401, light: 'morning' },
  { id: 'concrete', a: 401, b: 524, light: 'morning' },
  { id: 'visitors', a: 524, b: 606, light: 'gold' },
  { id: 'throw', a: 606, b: 674, light: 'gold' },
  { id: 'science', a: 674, b: 797, light: 'day' },
  { id: 'twist', a: 797, b: 879, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[274, 6], [522, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const PLAN = 46, SIGN = 142, PICK = [300, 334, 366], BANG = [420, 440, 460], STACK = 478, ARRIVE = 532, T1 = 616, T2 = 640, HIT = 662, PROOF = 712, STUDY = 690, TW = 812, T3 = 836, BUTTON_F = 850;
export const KICKS = [[BANG[0], 0.35], [BANG[1], 0.35], [BANG[2], 0.5], [T1 + 10, 0.3], [HIT, 0.8], [PROOF, 0.4], [BUTTON_F, 0.8]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => {
  const s = shotAt(f).id;
  let pile = 1, pileB = 1;
  if (s === 'morning') { pile = 0.15 + 0.12 * PICK.filter((x) => f >= x + 14).length; pileB = 0; }
  if (s === 'concrete') { pile = 0.55; pileB = f < STACK ? 0 : clamp((f - STACK) / 34); }
  return { shot: s, pile, pileB };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// chimp walk in the zoo shot: from the climbing frame side to his spot
const walkX = (f) => lerp(-2.2, 0.2, sstep((f - 170) / 90)), walkZ = (f) => lerp(1.4, 3.6, sstep((f - 170) / 90));
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C(add3(CH, [0.9, 0.85, 2.7]), add3(CH, [0.15, 0.8, 0]), 40, -1.5), C(add3(CH, [-0.4, 0.95, 2.3]), add3(CH, [-0.05, 0.85, 0]), 40, 1), sstep(t));
    case 'zoo': return glide(C([-2.9, 2.5, 17.2], [-3.6, 2.2, 13.2], 42, 0), C([1.6, 2.4, 9.6], [walkX(260) * 0.5, 1.0, 3.2], 42, -1), sstep((f - 168) / 90));
    case 'morning': return glide(C(add3(EDGE, [-0.9, 1.05, -2.6]), add3(EDGE, [0.2, 0.55, 2.0]), 42, 1), C(add3(EDGE, [-0.5, 0.95, -2.2]), add3(EDGE, [0.1, 0.6, 2.0]), 42, -1), sstep(t));
    case 'concrete': { const c = glide(C([1.0, 1.5, 6.4], [1.4, 0.8, 2.6], 42, -1), C([0.6, 1.35, 5.6], [0.9, 0.75, 3.0], 42, 1), sstep(t)); return c; }
    case 'visitors': return glide(C([0.2, 1.7, 7.8], [0.0, 1.5, VZ], 42, 0), C([-0.5, 1.75, 8.4], [0.0, 1.55, VZ], 42, -1), sstep(t));
    case 'throw': return glide(C([0.95, 1.4, 1.2], [-0.6, 1.3, 10], 44, -2), C([0.9, 1.38, 1.5], [-0.6, 1.3, 10], 44, 2), sstep(t));
    case 'science': return glide(C([1.6, 1.95, 16.4], [0.7, 1.75, 11.8], 42, -1), C([1.3, 1.95, 16.0], [0.65, 1.75, 11.8], 42, 1), sstep(t));
    case 'twist': { let c = glide(C([1.35, 1.4, 2.0], [0.2, 1.3, 10], 42, 0), C([1.3, 1.38, 2.4], [0.2, 1.32, 10], 42, 0), sstep(t)); if (f >= BUTTON_F) c = { ...c, roll: 2.5 * easeOut((f - BUTTON_F) / 10) }; return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [8, dist(add3(CH, [0, 0.7, 0]))];
    case 'morning': return [7, dist(add3(EDGE, [0, 0.5, 0]))];
    case 'concrete': return [6, dist([1.2, 1.0, 3.2])];
    case 'science': return [8, dist([0.9, 1.6, 12.2])];
    case 'twist': return [6, dist([0.35, 1.0, 5.2])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ zoo: [0, 0, 3], visitors: [0, 0, VZ], science: [0, 0, 10], twist: [0, 0, VZ], throw: [0, 0, 6] }[shotAt(f).id] || CH);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const splash = (f, id, pos, t0, size = 1.0) => (f >= t0 && f < t0 + 18 ? FX(id, 'splash', [pos[0], pos[1] + size * 0.3, pos[2]], q2((f - t0) / 18), size) : null);
// chimp card: 0.95 m wide (1.19 m tall), feet at y; o = drawChimp options
const CW = 0.95, CHH = CW * 500 / 400;
const chimp = (f, id, x, y, z, o = {}, extra = {}) => FX(id, 'chimp', [x, y + CHH * (0.49 - 0.5) + CHH * 0.5 - CHH * 0.02 + 0.012 * Math.abs(Math.sin(f * 0.15)), z], 0, CW, { o: { blink: blinkAt(f, 7) ? 1 : 0, ...o }, cast: true, blob: [x, y, z], blobS: 0.75, ...extra });
// thrown stone along a parabola from a to b between frames f0 and f1
const thrown = (f, id, a, b, f0, f1, h = 1.6) => { if (f < f0 || f > f1) return null; const u = (f - f0) / (f1 - f0); return FX(id, 'stone', [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * 4 * u * (1 - u), lerp(a[2], b[2], u)], 0, 0.16, { rotZ: u * 9 }); };
// throw pose: wind-up (armR 1, behind) -> release (armR 0.55) -> follow-through
const throwArm = (f, t0) => f < t0 - 10 ? 0.2 : f < t0 ? q1(lerp(0.2, 1, back((f - t0 + 10) / 10))) : q1(lerp(1, 0.45, easeOut((f - t0) / 5)));

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  const visitors = (mood, extra = {}) => {
    const row = [['v1', 'tour1', -1.5, 0.0], ['v2', 'tour2', -0.5, 0.35], ['v3', 'tour3', 0.55, 0.1], ['v4', 'tour4', 1.6, 0.4]];
    for (const [id, who, x, dz] of row) push(mood(id, who, V(x, VZ + dz)));
  };
  switch (s) {
    case 'hook': {
      const lift = f > 20 ? q1(0.35 + 0.15 * Math.sin(f * 0.12)) : 0.2;
      push(chimp(f, 'ch', CH[0], TOP, CH[2], { pose: 'sit', expr: f < PLAN ? 'focus' : 'grin', armR: lift, stoneR: 1, look: f < PLAN ? 1 : 0 }));
      const pk = pop(f, PLAN, 999); if (pk > 0) push(FX('plan', 'plan', add3(CH, [0.2, 1.38, -0.1]), q1(pk), 0.72, { o: { arc: q1(clamp((f - PLAN - 6) / 30)) } }));
      push(spark(f, 'sp', add3(CH, [0.2, 1.1, 0.2]), PLAN + 34, 0.3));
      break;
    }
    case 'zoo': {
      const walking = f >= 170 && f < 262;
      push(chimp(f, 'ch', walkX(f), TOP, walkZ(f), walking ? { walk: q1((f / 16) % 1), expr: 'calm', armR: 0.05, armL: 0.05 } : { expr: 'calm', look: 1 }));
      const sk = pop(f, SIGN, 999); if (sk > 0) push(FX('sg', 'sign', [-3.6, 2.35, 13.2], q1(sk), 1.6, { o: { text: 'FURUVIK ZOO', fs: 54, sub: 'SWEDEN' } }));
      break;
    }
    case 'morning': {
      const n = PICK.filter((x) => f >= x).length, near = PICK.find((x) => f >= x - 10 && f < x + 18);
      const reaching = near !== undefined;
      push(chimp(f, 'ch', EDGE[0], TOP, EDGE[2], reaching ? { pose: 'bend', reach: q1(Math.sin(clamp((f - near + 10) / 28) * Math.PI)), expr: 'calm', look: 0 } : { expr: 'calm', armL: 0.1, armR: 0.25, stoneR: n > 0 ? 1 : 0 }, { flip: false }));
      for (const x of PICK) push(splash(f, 'sp' + x, add3(EDGE, [0.25, -0.75, 0.85]), x + 4, 0.55));
      if (n > 0) push(FX('dr', 'drip', add3(EDGE, [0.35, 0.55, 0.25]), q1((f / 20) % 1), 0.3));
      const cl = pop(f, 286, 999); if (cl > 0) push(FX('cl', 'sign', [-3.0, 1.75, 11.45], q1(cl), 1.2, { o: { text: 'CLOSED', fs: 88, bg: '#f4ecd4', fg: '#b8282e' } }));
      push(FX('sun', 'sun', [-24, 5 + 4 * (f - 276) / 125, 60], 0, 6, { glow: true }));
      break;
    }
    case 'concrete': {
      const hitting = f < STACK, bi = BANG.findIndex((x) => f >= x - 8 && f < x + 6);
      const arm = hitting ? (bi >= 0 ? q1(f < BANG[bi] ? lerp(0.5, 0.95, (f - BANG[bi] + 8) / 8) : lerp(0.95, 0.4, (f - BANG[bi]) / 6)) : 0.5) : 0.15;
      push(chimp(f, 'ch', 1.15, TOP, 3.0, hitting ? { expr: 'focus', armR: arm, stoneR: 1, armL: 0.25, look: 1 } : { pose: 'bend', reach: q1(0.6 + 0.4 * Math.sin((f - STACK) * 0.25)), expr: 'grin' }));
      for (const x of BANG) { push(puff(f, 'pf' + x, [CONC[0] - 0.55, TOP + 0.55, CONC[2] + 0.55], x, 0.55), spark(f, 'sk' + x, [CONC[0] - 0.6, TOP + 0.9, CONC[2] + 0.6], x, 0.25)); }
      // chunk falls off on the last hit
      if (f >= BANG[2] && f < STACK + 6) { const u = clamp((f - BANG[2]) / 14); push(FX('chunk', 'stone', [CONC[0] - 0.7 - 0.3 * u, TOP + 0.75 - 0.6 * easeIn(u) + 0.25 * Math.sin(u * Math.PI), CONC[2] + 0.75], 0, 0.22, { o: { chunk: 1 }, rotZ: u * 4 })); }
      break;
    }
    case 'visitors': {
      visitors((id, who, pos) => {
        const i = +id[1], arr = f >= ARRIVE + i * 8, wz = arr ? 0 : 1;
        const p = [pos[0] + 1.6 * (1 - sstep((f - ARRIVE - i * 8 + 30) / 30)) * (i % 2 ? 1 : -1), pos[1], pos[2]];
        if (f < ARRIVE + i * 8) return walker(f, id, who, p, 20 + i, 'smile');
        return stand(f, id, who, pos, 20 + i, i === 3 ? 'grin' : 'smile', i === 1 ? { cam: 1, flash: f % 24 < 3 ? 1 : 0 } : i === 3 ? { point: q1(0.6 + 0.3 * Math.sin(f * 0.2)) } : i === 2 ? { cheer: q1(0.3 + 0.3 * Math.sin(f * 0.3)) } : {});
      });
      push(chimp(f, 'ch', CH[0], TOP, CH[2], { expr: 'focus', armR: 0.2, look: 0 }));
      break;
    }
    case 'throw': {
      const ang = f >= T1 - 12;
      push(chimp(f, 'ch', CH[0], TOP, CH[2], { expr: ang ? 'angry' : 'focus', bristle: ang ? q1(clamp((f - T1 + 12) / 8)) : 0, armR: f < T2 - 10 ? throwArm(f, T1) : throwArm(f, T2), stoneR: (f < T1 || (f >= T2 - 10 && f < T2)) ? 1 : 0, armL: 0.3 }));
      push(thrown(f, 's1', add3(CH, [0.3, 1.3, 0.2]), [-0.6, -0.2, 8.6], T1, T1 + 18, 1.4));
      push(splash(f, 'spl', [-0.6, -0.3, 8.6], T1 + 18, 1.0));
      push(thrown(f, 's2', add3(CH, [0.3, 1.3, 0.2]), [0.55, 2.55, VZ + 0.1], T2, HIT, 1.6));
      visitors((id, who, pos) => { const i = +id[1], hitV = i === 3 && f >= HIT;
        return stand(f, id, who, pos, 20 + i, f < T1 + 6 ? 'smile' : hitV ? 'dazed' : 'shock', f >= T1 + 6 && !hitV ? { duck: q1(easeOut((f - T1 - 6) / 8)) } : {}, { roll: hitV ? 0.08 * Math.sin(f * 0.5) : 0 }); });
      push(stars(f, 'st', [0.55, 2.6, VZ + 0.1], HIT, 0.6, 12), puff(f, 'ph', [0.55, 2.4, VZ + 0.15], HIT, 0.5));
      break;
    }
    case 'science': {
      const sk = pop(f, PROOF, 999);
      push(stand(f, 'sc', 'sci', V(0.95, 12.1), 31, f < PROOF ? 'neutral' : 'grin', f < PROOF ? { glasses: 1, paper: 1 } : { glasses: 1, paper: 1, point: q1(back((f - PROOF) / 8)) }, { flip: true }));
      if (sk > 0) push(FX('pr', 'sign', [0.75, 2.9, 11.7], q1(sk), 1.15, { o: { text: 'APES PLAN', fs: 70, sub: 'FOR THE FUTURE!' } }));
      push(chimp(f, 'ch', CH[0] - 0.3, TOP, CH[2], { expr: 'grin', armR: q1(0.3 + 0.1 * Math.sin(f * 0.1)), stoneR: 1 }));
      break;
    }
    case 'twist': {
      const row = [['v1', 'tour1b', -0.9, 0.0], ['v2', 'tour2', 0.0, 0.25], ['v3', 'tour3', 0.95, 0.05]];
      for (const [id, who, x, dz] of row) { const i = +id[1], hitV = i === 3 && f >= BUTTON_F;
        push(stand(f, id, who, V(x, VZ + dz), 40 + i, hitV ? 'dazed' : f < TW ? 'nervous' : 'shock', hitV ? {} : { duck: q1(f < TW ? 0.4 : 1) }, { roll: hitV ? 0.08 * Math.sin(f * 0.5) : 0 })); }
      push(chimp(f, 'ch', 0.35, TOP, 5.2, { expr: f < T3 ? 'wink' : 'grin', armR: throwArm(f, T3), stoneR: f < T3 ? 1 : 0, bristle: 0.4 }));
      push(thrown(f, 's3', [0.6, 1.5, 5.3], [0.95, 2.6, VZ + 0.05], T3, BUTTON_F, 1.0));
      push(stars(f, 'st3', [0.95, 2.6, VZ + 0.05], BUTTON_F, 0.6, 16), puff(f, 'pt', [0.95, 2.45, VZ + 0.1], BUTTON_F, 0.5));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  morning: { az: -60, el: 18, sun: [1.0, 0.82, 0.66], sunI: 2.2, sky: '#8ab4dc', hor: '#f8d4b8', hemiSky: '#e8d8d0', hemiGnd: '#8a8a60', hemiI: 1.2, fog: [90, 700], card: [1, 0.96, 0.92], sat: 1.06, gain: 1.02, sunDisc: 0 },
  gold: { az: 70, el: 26, sun: [1.0, 0.86, 0.64], sunI: 2.3, sky: '#6aa0d8', hor: '#f0d8b0', hemiSky: '#e8d8c0', hemiGnd: '#9a8a60', hemiI: 1.15, fog: [100, 800], card: [1, 0.97, 0.9], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
