// "The Man Who Hiccuped for 68 Years" (Charles Osborne, 1922-1990) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 890;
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
export const CH = [-0.3, 0, 0.6], HOG = [1.0, 0, 0.2], CABIN = [-7.5, 0, -10], FAM = [-6.5, 0, -3.2], CLINIC = [60, 0, 0];
export const PORCH = [-6.7, 0.4, -6.95]; // deck top centre in front of the cabin door

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 112, light: 'day' },
  { id: 'nebraska', a: 112, b: 196, light: 'day' },
  { id: 'hog', a: 196, b: 292, light: 'day' },
  { id: 'hic', a: 292, b: 370, light: 'day' },
  { id: 'forty', a: 370, b: 412, light: 'day' },
  { id: 'night', a: 412, b: 452, light: 'night' },
  { id: 'doctors', a: 452, b: 530, light: 'clinic' },
  { id: 'shotgun', a: 530, b: 597, light: 'day' },
  { id: 'kids', a: 597, b: 708, light: 'day' },
  { id: 'stopped', a: 708, b: 802, light: 'morning' },
  { id: 'quiet', a: 802, b: 890, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[110, 6], [410, 5], [450, 5], [706, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const FALL_F = 272, HIC1 = 318, HIC2 = 350, BANG_F = 552, STOP_F = 778, BUTTON_F = 862;
// hiccup moments (frames): each one jolts the body and pops a HIC! bubble
const range = (a, b, p) => { const r = []; for (let f = a; f < b; f += p) r.push(f); return r; };
export const HICS = [...range(14, 108, 22), HIC1, HIC2, ...range(374, 412, 9), ...range(414, 452, 9), ...range(462, 530, 17), 588, ...range(604, 706, 20), 724, 748];
export const hicAt = (f) => { let best = null; for (const h of HICS) { const d = f - h; if (d >= 0 && d < 12) best = d; } return best; };
const jolt = (f) => { const d = hicAt(f); return d === null || d > 6 ? 0 : Math.sin((d / 6) * Math.PI); };
export const KICKS = [[FALL_F, 0.8], [HIC1, 0.35], [HIC2, 0.35], [BANG_F, 0.9], [STOP_F, 0.3], [BUTTON_F, 0.4], ...range(604, 706, 20).map((h) => [h, 0.2])];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id, lamp: shotAt(f).light === 'night' ? 1 : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const H_ = at(CH), F_ = at(FAM), K_ = at(CLINIC), P_ = at(PORCH);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = orbit(creep(C(H_(0.1, 1.5, 3.8), H_(0, 1.3, 0), 44, 0), 0.0014 * f), -8 + 14 * sstep(t)); break;
    case 'nebraska': c = glide(C([22, 20, 32], [-3, 1, -6], 44, 0), C([3.2, 3.8, 10.5], [-1, 2.4, -2], 44, -1), sstep((f - 112) / 78)); break;
    case 'hog': { c = orbit(creep(C([0.1, 1.8, 6.2], [-0.2, 1.95, 0.3], 44, 0), 0.0012 * (f - 196)), 6 - 10 * sstep(t)); const k = sstep((f - FALL_F) / 10); c = { ...c, look: [c.look[0] + 0.75 * k, c.look[1] - 1.0 * k, c.look[2]], pos: [c.pos[0] + 0.5 * k, c.pos[1] - 0.4 * k, c.pos[2] + 1.6 * k], fov: 44 + 6 * k }; break; }
    case 'hic': c = orbit(creep(C(H_(0.3, 1.0, 2.9), H_(0.1, 0.75, 0), 42, 0), 0.0016 * (f - 292)), -6 + 10 * sstep(t)); break;
    case 'forty': c = glide(C(H_(0.2, 1.6, 3.6), H_(0.1, 1.55, 0), 44, 0), C(H_(-0.1, 1.6, 3.3), H_(0.1, 1.6, 0), 44, 1.5), sstep(t)); break;
    case 'night': c = glide(C(P_(0.3, 1.6, 3.8), P_(0.1, 1.5, 0.3), 44, 0), C(P_(0.0, 1.6, 3.4), P_(0.1, 1.55, 0.3), 44, -1), sstep(t)); break;
    case 'doctors': c = glide(C(K_(-0.3, 1.6, 4.4), K_(0, 1.35, 0), 44, 0), C(K_(0.3, 1.6, 3.8), K_(0.05, 1.35, 0), 44, 1), sstep(t)); break;
    case 'shotgun': c = glide(C(H_(0.9, 1.6, 4.4), H_(0.6, 1.4, -0.6), 46, 0), C(H_(0.6, 1.6, 4.0), H_(0.6, 1.5, -0.6), 46, -1), sstep(t)); break;
    case 'kids': c = glide(C(F_(0, 1.5, 7.2), F_(0, 1.35, 0), 46, 0), C(F_(0.2, 1.7, 6.4), F_(0, 1.55, 0), 46, 1), sstep(t)); break;
    case 'stopped': c = creep(orbit(C(H_(0.2, 1.75, 3.8), H_(0.15, 1.75, 0), 44, 0), 6 - 10 * sstep(t)), 0.0015 * (f - 708)); break;
    case 'quiet': {
      c = glide(C(P_(0.9, 1.1, 4.6), P_(0.1, 0.85, 0.9), 44, 0), C(P_(0.5, 1.0, 3.6), P_(0.1, 0.85, 0.9), 44, 0), sstep((f - 802) / 80));
      if (f >= BUTTON_F) c = creep(c, 0.04 * easeOut((f - BUTTON_F) / 8));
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
    case 'hook': case 'forty': case 'stopped': return [8, dist(H_(0, 1.6, 0))];
    case 'hic': return [9, dist(H_(0, 0.8, 0))];
    case 'doctors': return [8, dist(K_(0, 1.5, 0))];
    case 'quiet': return [8, dist(P_(0.1, 0.8, 1.0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: CH, nebraska: [-2, 0, -4], hog: CH, hic: CH, forty: CH, night: PORCH, doctors: CLINIC, shotgun: CH, kids: FAM, stopped: CH, quiet: PORCH }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const PG = (id, pos, opts = {}, extra = {}) => ({ id, kind: 'pig', pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
/** the HIC! bubble next to a head */
const hicFx = (f, id, pos, size = 0.8) => { const d = hicAt(f); return d === null ? [] : [FX(id, 'hic', pos, back(d / 5), size, { k: 'HIC!' })]; };
/** Charles with a hiccup jolt on every HIC */
const charles = (f, who, pos, opts = {}, extra = {}) => {
  const j = jolt(f), d = hicAt(f);
  return P('charles', who, [pos[0], pos[1] + 0.07 * j, pos[2]], { mode: 'stand', seed: 3, blink: blinkAt(f, 3), headTilt: 3 * idle(f, 1) - 6 * j, ...opts, expr: d !== null && d < 8 ? 'shock' : opts.expr || 'nervous' }, { roll: 0.03 * j, ...extra });
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      A.push(charles(f, 'charlesOld', CH, { expr: 'nervous' }));
      A.push(...hicFx(f, 'hic', H_(0.6, 2.15, 0.1)));
      A.push(PG('pig', [HOG[0] + 0.4, 0, HOG[2] - 1.4], { expr: 'happy', chew: 0 }, { scale: 0.7, flip: true }));
      break;
    }
    case 'nebraska': {
      A.push(P('charles', 'charles', CH, { mode: 'stand', expr: 'smile', seed: 3, blink: blinkAt(f, 3) }));
      A.push(PG('pig', [HOG[0] - 1.6 + 1.6 * sstep((f - 120) / 60), 0, HOG[2]], { expr: 'happy', legs: q1(((f - 120) / 12) % 1) }, { scale: 0.9 }));
      if (f >= 124) A.push(FX('year', 'year', [2.6, 4.0, 6.5], back((f - 124) / 12), 0.9, { k: '1922' }));
      break;
    }
    case 'hog': {
      const up = back((f - 204) / 26), fell = f >= FALL_F, ft = clamp((f - FALL_F) / 10);
      if (!fell) {
        A.push(P('charles', 'charles', CH, { mode: 'stand', expr: f < 236 ? 'pained' : 'nervous', cheer: q1(clamp(up)), seed: 3, blink: 0, headTilt: 4 * Math.sin(f * 0.4) }, { roll: f >= 240 ? 0.06 * Math.sin((f - 240) * 0.45) : 0 }));
        const wob = f >= 240 ? 0.12 * Math.sin((f - 240) * 0.45) : 0;
        A.push(PG('pig', [CH[0] + 0.05 + wob, 1.7 * clamp(up), CH[2] + 0.05], { expr: f >= 240 ? 'shock' : 'happy' }, { scale: 0.95, roll: -wob * 1.5, noBlob: true }));
      } else {
        A.push(P('charles', 'charles', [CH[0] + 1.1 * easeOut(ft), 0.25 * Math.sin(Math.PI * ft), CH[2]], { mode: 'fall', expr: 'dazed', seed: 3, blink: 0 }, { roll: 1.15 * easeOut(ft) }));
        A.push(PG('pig', [CH[0] + 1.55 * ft + 0.05, 1.7 * (1 - easeIn(ft)), CH[2] + 0.3], { expr: ft < 1 ? 'shock' : 'dazed' }, { scale: 0.95, roll: ft < 1 ? -ft * 0.8 : 0 }));
        if (f < FALL_F + 16) A.push(FX('dust', 'smoke', [CH[0] + 0.3, 0.3, CH[2] + 0.4], (f - FALL_F) / 16, 1.0, { seed: 4, col: '#c8a878' }));
        if (ft >= 1) A.push(FX('stars', 'stars', [CH[0] - 0.1, 0.75, CH[2] + 0.3], q1(((f - FALL_F) / 20) % 1), 0.8));
      }
      break;
    }
    case 'hic': {
      A.push(charles(f, 'charles', [CH[0], 0, CH[2]], { mode: 'sit', expr: f < HIC1 ? 'dazed' : 'nervous' }));
      A.push(...hicFx(f, 'hic', H_(0.5, 1.45, 0.1), 0.7));
      A.push(PG('pig', [HOG[0] + 0.4, 0, HOG[2] - 0.8], { expr: f < HIC1 ? 'dazed' : 'shock' }, { scale: 0.75, flip: true }));
      break;
    }
    case 'forty': {
      A.push(charles(f, 'charles', CH, { expr: 'nervous' }));
      A.push(...hicFx(f, 'hic', H_(0.6, 2.15, 0.1)));
      A.push(FX('count40', 'count', H_(0.05, 2.75, -0.6), back((f - 372) / 10), 1.3, { k: '40 HICS|A MINUTE' }));
      break;
    }
    case 'night': {
      A.push(charles(f, 'charlesNight', P_(-0.1, 0, 0.35), { expr: 'nervous' }));
      A.push(...hicFx(f, 'hic', P_(0.38, 2.15, 0.45), 0.7));
      A.push(FX('moon', 'moon', P_(1.4, 3.4, -1.0), 0, 0.7, { glow: true }));
      break;
    }
    case 'doctors': {
      A.push(charles(f, 'charles', K_(-0.55, 0, 0.3), { expr: 'nervous' }));
      A.push(...hicFx(f, 'hic', K_(-0.05, 2.1, 0.35), 0.7));
      const shake = f >= 500;
      A.push(P('doctor', 'doctor', K_(0.6, 0, 0), { mode: 'stand', expr: shake ? 'stern' : 'smile', seed: 9, blink: blinkAt(f, 9), point: !shake && f >= 470 ? Math.min(1, back((f - 470) / 10)) : undefined, shrug: shake ? Math.abs(Math.sin((f - 500) * 0.2)) : undefined, headTilt: shake ? 7 * Math.sin((f - 500) * 0.4) : 2 }, { flip: true }));
      if (!shake) A.push(FX('bottle', 'bottle', K_(0.05, 1.45, 0.2), 0, 0.5, { k: 'b' }));
      break;
    }
    case 'shotgun': {
      const kick = f >= BANG_F ? Math.exp(-(f - BANG_F) * 0.3) : 0, jump = f >= BANG_F + 1 ? Math.sin(Math.PI * clamp((f - BANG_F - 1) / 12)) : 0;
      A.push(P('friend', 'friend', H_(0.95, 0, -1.3), { mode: 'stand', expr: f < BANG_F ? 'sly' : 'grin', aim: 1, kick: q1(kick), seed: 21, blink: blinkAt(f, 21) }, { roll: -0.05 * kick }));
      if (f >= BANG_F && f < BANG_F + 8) A.push(FX('bang', 'bang', H_(2.2, 1.5, -1.2), (f - BANG_F) / 8, 0.9));
      if (f >= BANG_F + 2 && f < BANG_F + 28) A.push(FX('smk', 'smoke', H_(2.25, 1.6, -1.3), (f - BANG_F - 2) / 26, 0.9, { seed: 4 }));
      const j = jolt(f);
      A.push(P('charles', 'charles', [CH[0], 0.45 * jump + 0.07 * j, CH[2]], { mode: 'stand', expr: f >= BANG_F && f < 584 ? 'shock' : hicAt(f) !== null ? 'shock' : 'nervous', seed: 3, blink: blinkAt(f, 3), headTilt: -6 * j }, { roll: 0.08 * jump }));
      A.push(...hicFx(f, 'hic', H_(0.6, 2.15, 0.1)));
      break;
    }
    case 'kids': {
      const j = jolt(f);
      A.push(charles(f, 'charles', F_(-0.45, 0, 0), { expr: 'nervous' }));
      A.push(P('wife', 'wife', F_(0.45, 0.06 * j, 0), { mode: 'stand', expr: j > 0.3 ? 'shock' : 'smile', seed: 5, blink: blinkAt(f, 5), headTilt: 2 * idle(f, 4) }));
      const KX = [[-1.2, 0.5], [-0.6, 0.5], [0.6, 0.5], [1.2, 0.5], [-0.9, 1.0], [-0.3, 1.0], [0.3, 1.0], [0.9, 1.0]];
      KX.forEach(([x, z], i) => A.push(P('kid' + i, 'kid' + (i % 4), F_(x, 0.06 * j, z), { mode: 'stand', expr: j > 0.3 ? 'shock' : ['grin', 'smile', 'laugh', 'smile_closed'][i % 4], seed: 30 + i, blink: blinkAt(f, 30 + i), headTilt: 3 * idle(f, i + 5) })));
      A.push(...hicFx(f, 'hic', F_(-0.15, 2.2, 0.1)));
      if (f >= 640) A.push(FX('count', 'count', F_(0.1, 2.85, -0.4), back((f - 640) / 10), 1.8, { k: '400,000,000|HICCUPS' }));
      break;
    }
    case 'stopped': {
      const after = f >= STOP_F;
      A.push(charles(f, 'charlesOld', CH, { expr: after ? (f >= STOP_F + 10 ? 'relief_open' : 'shock') : 'nervous' }));
      A.push(...hicFx(f, 'hic', H_(0.6, 2.15, 0.1)));
      if (f >= 762 && f < STOP_F + 6) A.push(FX('dots', 'hic', H_(0.6, 2.15, 0.1), back((f - 762) / 6), 0.8, { k: '...' }));
      if (f >= 714) A.push(FX('year90', 'year', H_(0.05, 2.85, -0.7), back((f - 714) / 12), 0.65, { k: '1990' }));
      break;
    }
    case 'quiet': {
      A.push(P('charles', 'charlesOld', P_(0.1, -0.1, 0.98), { mode: 'sit', expr: f >= BUTTON_F ? 'relief' : 'smile_closed', seed: 3, blink: 0, headTilt: 3 * idle(f, 1) + (f >= BUTTON_F ? -4 * easeOut((f - BUTTON_F) / 8) : 0) }));
      for (let i = 0; i < 6; i++) {
        const t = ((f - 802) / 80 + R(i)) % 1;
        A.push(FX('leaf' + i, 'leaf', P_(-1.2 + 2.6 * R(i * 3) + 0.3 * Math.sin(f * 0.08 + i), 3.2 - 3.0 * t, 0.2 + 1.2 * R(i * 7)), 0, 0.2, { rot: Math.round(f * 3 + i * 40) % 360, col: ['#d8742a', '#c8a030', '#b8481e'][i % 3], k: Math.round(f * 3 + i * 40) % 360 }));
      }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  morning: { az: 70, el: 28, sun: [1.0, 0.9, 0.74], sunI: 2.3, sky: '#6aaee8', hor: '#f4e4c8', hemiSky: '#d8e4f0', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 0.98, 0.94], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 18, sun: [1.0, 0.78, 0.52], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.93, 0.82], sat: 1.06, gain: 1.0, sunDisc: 0 },
  night: { az: -40, el: 40, sun: [0.55, 0.65, 1.0], sunI: 1.0, sky: '#141c3c', hor: '#2e3a6a', hemiSky: '#4a5a9a', hemiGnd: '#2a2a3a', hemiI: 0.95, fog: [40, 400], card: [0.78, 0.8, 0.98], sat: 0.95, gain: 1.05, sunDisc: 0 },
  clinic: { az: 20, el: 45, sun: [1.0, 0.95, 0.88], sunI: 2.0, sky: '#4a9ae0', hor: '#e8ecf0', hemiSky: '#f0f0f4', hemiGnd: '#9a9a90', hemiI: 1.3, fog: [80, 700], card: [1, 1, 1], sat: 1.04, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
