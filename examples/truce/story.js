// "The Christmas Truce" (Western Front, 1914) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 882;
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
// British trench floor at z = +BT, German at z = -BT, parapets at +-PARA (top 0.86 m), no man's land between; tent at TENT
export const BT = 8.2, PARA = 6.6, TENT = [60, 0, 0];
export const TREES_X = [-5.6, -3.6, -1.7, 0, 1.7, 3.6, 5.6];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 137, light: 'night' },
  { id: 'trenchB', a: 137, b: 205, light: 'night' },
  { id: 'trenchG', a: 205, b: 268, light: 'night' },
  { id: 'candles', a: 268, b: 395, light: 'night' },
  { id: 'singG', a: 395, b: 442, light: 'night' },
  { id: 'singB', a: 442, b: 489, light: 'night' },
  { id: 'climb', a: 489, b: 599, light: 'dawn' },
  { id: 'swap', a: 599, b: 693, light: 'morning' },
  { id: 'ball', a: 693, b: 749, light: 'morning' },
  { id: 'gens', a: 749, b: 811, light: 'tent' },
  { id: 'forbid', a: 811, b: 882, light: 'tentnight' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const STOP = 112, KICK1 = 706, KICK2 = 730, SLAM = 778, STAMP = 850;
export const FLASH = [[489, 6], [749, 6], [811, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[KICK1, 0.25], [KICK2, 0.25], [SLAM, 0.6], [STAMP, 0.9]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

export const worldAt = (f) => {
  const s = shotAt(f).id;
  const lit = s === 'candles' ? 7 * clamp((f - 284) / 80) : 7;
  return { shot: s, trees: !['hook', 'trenchB', 'trenchG'].includes(s) || false, lit };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T_ = (x, y, z) => [TENT[0] + x, y, TENT[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C([2.4, 4.2, 0.2], [0.2, 1.5, 8.2], 46, -2), C([0.5, 1.62, 4.5], [0.25, 1.62, 8.2], 42, 1), sstep(f / 118)); break;
    case 'trenchB': c = glide(C([-1.2, 2.2, 13.6], [-0.2, 1.25, 7.8], 44, -1), C([0.9, 2.1, 13.2], [0.3, 1.25, 7.8], 42, 1), sstep(t)); break;
    case 'trenchG': c = glide(C([1.2, 2.2, -13.6], [0.2, 1.25, -7.8], 44, 1), C([-0.9, 2.1, -13.2], [-0.3, 1.25, -7.8], 42, -1), sstep(t)); break;
    case 'candles': {
      const a = C([-0.5, 1.8, -10.9], [0.8, 1.3, -7.2], 42, 0), b = C([4.6, 2.9, -12.6], [-1.6, 1.05, -6.6], 44, 2);
      c = glide(creep(a, 0.002 * (f - 268)), b, sstep((f - 336) / 56)); break;
    }
    case 'singG': c = orbit(creep(C([0.15, 1.55, -3.3], [0, 1.6, -7.8], 42, 0), 0.003 * (f - 395)), -5 + 8 * sstep(t)); break;
    case 'singB': c = orbit(creep(C([-0.15, 1.55, 3.5], [0, 1.6, 8.0], 42, 0), 0.003 * (f - 442)), 5 - 8 * sstep(t)); break;
    case 'climb': c = glide(C([0.6, 1.45, -0.6], [0.05, 1.45, -6.6], 44, -1), C([0.25, 1.5, 0.3], [0.05, 1.4, -4.8], 42, 1), sstep(t)); break;
    case 'swap': c = orbit(creep(C([0, 1.5, 3.1], [0, 1.45, 0], 40, 0), 0.0015 * (f - 599)), -7 + 12 * sstep(t)); break;
    case 'ball': c = glide(C([0.6, 1.8, 6.6], [0, 1.1, -0.2], 44, -1), C([-0.4, 1.6, 6.0], [0, 1.1, -0.2], 44, 1), sstep(t)); break;
    case 'gens': c = creep(C(T_(0.1, 1.6, 2.6), T_(0, 1.75, -2.1), 42, 0), 0.002 * (f - 749) + (f >= SLAM ? 0.03 * easeOut((f - SLAM) / 8) : 0)); break;
    case 'forbid': {
      c = glide(C(T_(-0.3, 1.6, 2.5), T_(0, 1.7, -2.0), 42, -1), C(T_(0.1, 1.55, 2.4), T_(0, 1.55, -1), 42, 1), sstep((f - 811) / 50));
      if (f >= STAMP) { c = creep(c, 0.06 * easeOut((f - STAMP) / 8)); c.roll += 3 * easeOut((f - STAMP) / 10); }
      break;
    }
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
    case 'hook': return [f > 60 ? 6 : 0, dist([0.2, 1.6, 8.2])];
    case 'singG': return [6, dist([0, 1.6, -7.8])];
    case 'singB': return [6, dist([0, 1.6, 8.0])];
    case 'swap': return [6, dist([0, 1.5, 0])];
    case 'gens': return [5, dist(T_(0, 1.6, -2.1))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 7], trenchB: [0, 0, 8], trenchG: [0, 0, -8], candles: [0, 0, -7], singG: [0, 0, -7], singB: [0, 0, 7], climb: [0, 0, -5], swap: [0, 0, 0], ball: [0, 0, 0], gens: TENT, forbid: TENT }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const man = (id, who, f, seed, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
// gentle snow in front of the camera
const snow = (A, f, cam, n, dir, fall, size = 1.6, seed = 0) => {
  const fw = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], L = Math.hypot(...fw);
  const F = fw.map((v) => v / L), H = Math.hypot(F[0], F[2]), Rt = [-F[2] / H, 0, F[0] / H];
  for (let i = 0; i < n; i++) {
    const d = 2.6 + i * 1.4, w = 2.0 + d * 0.5, ph = (((R(i + seed) * w * 2 + f * dir) % (w * 2)) + w * 2) % (w * 2), lat = ph - w, h = ((R(i * 3 + seed) * 6 - f * fall) % 6 + 6) % 6 - 3;
    A.push(FX('sn' + i, 'snow', [cam.pos[0] + F[0] * d + Rt[0] * lat, cam.pos[1] + F[1] * d + h * 0.6, cam.pos[2] + F[2] * d + Rt[2] * lat], 0, size, { seed: i + seed }));
  }
};
const breath = (A, f, id, x, z, side, off) => { const t = ((f + off) % 44) / 44; if (t < 0.8) A.push(FX('br' + id, 'breath', [x + side * (0.3 + 0.15 * t), 1.82 + 0.1 * t, z + 0.15], q2(t / 0.8), 0.45, { flip: side < 0 })); };
const notes = (A, f, id, x, z, a) => { for (let i = 0; i < 3; i++) { const t = (((f - a) / 36 + i / 3) % 1 + 1) % 1; A.push(FX('nt' + id + i, 'note', [x + 0.35 * Math.sin(t * 5 + i) + 0.15, 2.15 + 0.9 * t, z + 0.2], 0, 0.24 * Math.max(0.12, Math.sin(Math.PI * Math.min(1, t * 1.3))), { seed: i + 3, col: '#ffe8a0' })); } };
const sing = (f, k) => (Math.sin(f * 0.32 + k) > -0.2 ? 'laugh' : 'smile');

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], cam = camAt(f);
  switch (s) {
    case 'hook': {
      for (let i = 0; i < 4; i++) { const a = 4 + i * 26; if (f >= a && f < a + 14) A.push(FX('bang' + i, 'bang', [(R(i + 5) - 0.5) * 18, 5 + R(i + 7) * 6, 60 + R(i + 9) * 25], (f - a) / 14, 9)); }
      const quiet = f >= STOP;
      A.push(man('t1', 'tommyR', f, 11, [0.2, 0, 8.2], { expr: f < 60 ? 'nervous' : quiet ? 'shock' : 'stern', look: quiet ? 0 : 0.5, facing: 0, headTilt: quiet ? -6 + 3 * Math.sin(f * 0.2) : 3 * idle(f, 1) }));
      A.push(man('t2', 'tommy2', f, 12, [-1.25, 0, 8.6], { expr: quiet ? 'shock' : 'stern', facing: 1, look: 1 }));
      snow(A, f, cam, 7, 0.004, 0.018, 1.4, 3);
      break;
    }
    case 'trenchB': {
      A.push(man('t1', 'tommy1', f, 11, [-0.55, 0, 8.2], { expr: 'nervous', shiver: q1((f * 0.25) % 1), headTilt: 4 * Math.sin(f * 0.9) }));
      A.push(man('t2', 'tommy2', f, 12, [0.6, 0, 8.5], { expr: 'pained', shiver: q1((f * 0.25 + 0.5) % 1), headTilt: 4 * Math.sin(f * 0.8 + 1) }));
      breath(A, f, 'a', -0.55, 8.2, 1, 0); breath(A, f, 'b', 0.6, 8.5, -1, 20);
      snow(A, f, cam, 7, 0.004, 0.018, 1.4, 5);
      break;
    }
    case 'trenchG': {
      A.push(man('g1', 'fritz1', f, 21, [-0.55, 0, -8.2], { expr: 'pained', shiver: q1((f * 0.25) % 1), headTilt: 4 * Math.sin(f * 0.9) }));
      A.push(man('g2', 'fritz2', f, 22, [0.6, 0, -8.5], { expr: 'nervous', shiver: q1((f * 0.25 + 0.5) % 1), headTilt: 4 * Math.sin(f * 0.8 + 1) }));
      breath(A, f, 'c', -0.55, -8.2, 1, 10); breath(A, f, 'd', 0.6, -8.5, -1, 30);
      snow(A, f, cam, 7, 0.004, 0.018, 1.4, 7);
      break;
    }
    case 'candles': {
      A.push(man('g1', 'fritz1', f, 21, [0.45, 0, -7.9], { expr: f < 300 ? 'neutral' : 'smile', hold: true, facing: 1, look: 1, headTilt: 4 * idle(f, 2) }));
      A.push(man('g2', 'fritz2', f, 22, [-2.3, 0, -8.0], { expr: 'smile', hold: true, facing: -1, look: -1 }));
      snow(A, f, cam, 6, 0.004, 0.018, 1.4, 9);
      break;
    }
    case 'singG': {
      A.push(man('g1', 'fritz1', f, 21, [-0.6, 0, -7.8], { expr: sing(f, 0), facing: 1, headTilt: 7 * Math.sin(f * 0.12) }));
      A.push(man('g2', 'fritz2', f, 22, [0.62, 0, -7.95], { expr: sing(f, 2), facing: -1, headTilt: -7 * Math.sin(f * 0.12) }));
      notes(A, f, 'g', -0.1, -7.8, 395);
      break;
    }
    case 'singB': {
      A.push(man('t1', 'tommy1', f, 11, [-0.6, 0, 8.0], { expr: sing(f, 1), facing: 1, headTilt: 7 * Math.sin(f * 0.12 + 1) }));
      A.push(man('t2', 'tommy2', f, 12, [0.62, 0, 8.1], { expr: sing(f, 3), facing: -1, headTilt: -7 * Math.sin(f * 0.12 + 1) }));
      notes(A, f, 'b', -0.1, 8.0, 442);
      break;
    }
    case 'climb': {
      const walker = (id, who, seed, x, d, wv) => {
        const p = clamp((f - 496 - d) / 80), z = lerp(-8.4, -3.6, p);
        const y = 0.86 * clamp(1 - Math.abs((z + 6.6) / 0.95), 0, 1) ** 0.6;
        const moving = p > 0 && p < 1;
        A.push(man(id, who, f, seed, [x, y, z], { mode: moving ? 'march' : 'stand', phase: q1((f * 0.045) % 1), expr: p > 0.6 ? 'smile' : 'nervous', cheer: q1(wv * (0.55 + 0.25 * Math.sin(f * 0.3))) }));
      };
      walker('g1', 'fritz1', 21, -0.65, 0, 1); walker('g2', 'fritz2', 22, 0.75, 14, 1);
      break;
    }
    case 'swap': {
      const shake = f < 641, choc = f >= 641 && f < 668, btn = f >= 668;
      const hb = shake ? 0.04 * Math.sin(f * 0.9) : 0;
      const tO = { expr: shake ? 'grin' : 'smile', facing: 1, look: 1 }, gO = { expr: shake ? 'grin' : 'smile', facing: -1, look: -1 };
      if (shake) { tO.reachR = q1(back((f - 600) / 10)); gO.reachL = q1(back((f - 602) / 10)); }
      if (choc) { if (f < 657) { tO.reachR = 1; tO.held = 'choc'; gO.reachL = q1(back((f - 650) / 6)); } else { gO.reachL = 1; gO.held = 'choc'; gO.expr = 'laugh'; } }
      if (btn) { gO.reachL = q1(back((f - 668) / 8)); gO.held = 'button'; tO.expr = 'laugh'; tO.cheer = q1(0.4 + 0.3 * Math.sin(f * 0.3)); }
      A.push(man('t1', 'tommy1', f, 11, [-0.5, hb, 0], tO, { roll: -hb }));
      A.push(man('g2', 'fritz2', f, 22, [0.5, -hb, 0.05], gO, { roll: hb }));
      A.push(man('t2', 'tommy2', f, 12, [-1.15, 0, -3.2], { expr: 'smile', wave: q1(0.5 + 0.5 * Math.sin(f * 0.25)), facing: 1 }));
      A.push(man('g1', 'fritz1', f, 21, [1.2, 0, -3.4], { expr: 'grin', facing: -1, look: -1 }));
      break;
    }
    case 'ball': {
      // ball: tommy kicks at KICK1 to fritz, fritz kicks back at KICK2
      const TP = [-1.25, 0, 0], GP = [1.25, 0, -0.4];
      let bp;
      if (f < KICK1) bp = [TP[0] + 0.45, 0.16, TP[2] + 0.2];
      else if (f < KICK1 + 16) { const u = (f - KICK1) / 16; bp = [lerp(TP[0] + 0.45, GP[0] - 0.45, u), 0.16 + 1.3 * Math.sin(Math.PI * u), lerp(TP[2] + 0.2, GP[2] + 0.2, u)]; }
      else if (f < KICK2) bp = [GP[0] - 0.45, 0.16, GP[2] + 0.2];
      else { const u = clamp((f - KICK2) / 16); bp = [lerp(GP[0] - 0.45, TP[0] + 0.6, u), 0.16 + 1.5 * Math.sin(Math.PI * u), lerp(GP[2] + 0.2, TP[2] + 0.4, u)]; }
      const kT = f >= KICK1 - 3 && f < KICK1 + 6, kG = f >= KICK2 - 3 && f < KICK2 + 6;
      A.push(man('t1', 'tommy1', f, 11, TP, { expr: kT ? 'grin' : 'laugh', facing: 1, look: 1, cheer: f > KICK2 + 10 ? q1(0.6 + 0.3 * Math.sin(f * 0.4)) : undefined }, { roll: kT ? -0.12 : 0.02 * Math.sin(f * 0.2) }));
      A.push(man('g2', 'fritz2', f, 22, GP, { expr: kG ? 'grin' : 'laugh', facing: -1, look: -1 }, { roll: kG ? 0.12 : 0.02 * Math.sin(f * 0.2 + 1) }));
      A.push(man('t2', 'tommy2', f, 12, [-0.45, 0, -3.4], { expr: 'laugh', cheer: q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.2))) }));
      A.push(man('g1', 'fritz1', f, 21, [0.55, 0, -3.6], { expr: 'laugh', cheer: q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.2 + 1))) }));
      A.push(FX('ball', 'ball', bp, 0, 0.3, { rot: Math.round(f * 14) % 360 }));
      if ((f >= KICK1 && f < KICK1 + 8) || (f >= KICK2 && f < KICK2 + 8)) { const a = f >= KICK2 ? KICK2 : KICK1, p0 = a === KICK1 ? TP[0] + 0.45 : GP[0] - 0.45; A.push(FX('kpuff', 'puff', [p0, 0.15, (a === KICK1 ? TP : GP)[2] + 0.25], (f - a) / 8, 0.7)); }
      break;
    }
    case 'gens': {
      const mad = f >= 768;
      const fist = f < SLAM - 8 ? undefined : f < SLAM ? q1(0.0) : q1(clamp((f - SLAM + 3) / 3));
      A.push(man('gb', 'genB', f, 31, T_(-0.43, 0, -2.1), { expr: mad ? 'stern' : 'shock', facing: 1, look: 1, fist, headTilt: mad ? 5 * Math.sin(f * 0.5) : 2 }, { roll: mad ? 0.03 * Math.sin(f * 0.5) : 0 }));
      A.push(man('gg', 'genG', f, 32, T_(0.5, 0, -2.15), { expr: mad ? 'stern' : 'shock', facing: -1, look: -1, fist: mad ? q1(0.2 + 0.2 * Math.sin(f * 0.6)) : undefined, headTilt: mad ? -5 * Math.sin(f * 0.5) : -2 }, { roll: mad ? -0.03 * Math.sin(f * 0.5) : 0, flip: true }));
      if (f >= SLAM && f < SLAM + 14) A.push(FX('slam', 'puff', T_(-0.1, 0.85, -1.6), (f - SLAM) / 14, 0.8));
      if (f >= 784) for (let i = 0; i < 2; i++) { const t = ((f - 784) / 18 + i * 0.5) % 1; A.push(FX('steam' + i, 'puff', T_(i ? 0.5 : -0.43, 2.35 + 0.4 * t, -2.0), q2(t), 0.6)); }
      break;
    }
    case 'forbid': {
      const fist = f < STAMP - 10 ? 0 : f < STAMP ? 0 : q1(clamp((f - STAMP + 3) / 3));
      A.push(man('gb', 'genB', f, 31, T_(-0.4, 0, -2.1), { expr: 'stern', facing: 1, look: 1, fist, held: 'stamp' }));
      A.push(man('gg', 'genG', f, 32, T_(0.65, 0, -2.15), { expr: 'sly', facing: -1, look: -1 }));
      if (f < 842) { const k = back((f - 813) / 10); A.push(FX('year', 'year', T_(0.05, 1.65, 0.2), 0, Math.max(0.05, 0.7 * k), { o: { year: 1915 } })); }
      if (f >= 838) { const k = f < STAMP ? sstep((f - 838) / 8) : 1, sz = f < STAMP ? Math.max(0.05, 0.6 * k) : 0.6 * (1 + 0.12 * Math.exp(-(f - STAMP) * 0.35)); A.push(FX('order', 'order', T_(0.05, 1.2, 0.3), f >= STAMP ? q1(clamp((f - STAMP) / 3)) : 0, sz, { rotZ: -0.03 })); }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  night: { az: 200, el: 40, sun: [0.62, 0.72, 1.0], sunI: 1.5, sky: '#0e1a3a', hor: '#33466e', hemiSky: '#6a7aa8', hemiGnd: '#34323a', hemiI: 1.0, fog: [40, 320], card: [0.84, 0.88, 1.0], sat: 0.95, gain: 1.05, sunDisc: 0 },
  dawn: { az: 110, el: 14, sun: [1.0, 0.8, 0.62], sunI: 2.1, sky: '#7a8ac4', hor: '#f2bc94', hemiSky: '#e4c8b8', hemiGnd: '#6a5a4a', hemiI: 1.1, fog: [50, 420], card: [1, 0.94, 0.88], sat: 1.05, gain: 1.0, sunDisc: 0 },
  morning: { az: 140, el: 26, sun: [1.0, 0.95, 0.86], sunI: 2.2, sky: '#86acd6', hor: '#e2eaf0', hemiSky: '#c8d8e8', hemiGnd: '#7a6a58', hemiI: 1.15, fog: [60, 460], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  tent: { az: 30, el: 60, sun: [1.0, 0.86, 0.62], sunI: 1.6, sky: '#3a2a20', hor: '#5a4030', hemiSky: '#f0d2a4', hemiGnd: '#6a4a30', hemiI: 1.3, fog: [80, 600], card: [1, 0.94, 0.84], sat: 1.05, gain: 1.0, sunDisc: 0 },
  tentnight: { az: 30, el: 60, sun: [0.9, 0.74, 0.52], sunI: 1.3, sky: '#1a1410', hor: '#3a2a20', hemiSky: '#d8b888', hemiGnd: '#4a3424', hemiI: 1.2, fog: [80, 600], card: [0.98, 0.9, 0.78], sat: 1.05, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
