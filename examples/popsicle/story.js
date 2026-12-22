// "The Boy Who Invented the Popsicle" (Frank Epperson, Oakland 1905 -> sold the rights 1925) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 861;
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
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;

// ---------- layout ----------
export const HOUSE = [0, 0, 0];             // weatherboard house, front wall at z = 3.0, door at x = 0
export const DECK = 0.35;                    // porch deck top
export const TABLE = [1.75, 0, 3.7];         // little porch table (top at DECK + 0.75)
export const GLASS = [1.75, DECK + 0.97, 3.7];
export const FRANK = [1.2, DECK, 4.5];      // Frank's porch spot (>0.5 m in front of the table)
export const YARD = [0, 0, 8.2];             // yard in front of the steps
export const ROOM = [60, 0, 0];              // living room set (open to +z)

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 162, light: 'dusk' },
  { id: 'mix', a: 162, b: 283, light: 'dusk' },
  { id: 'forgot', a: 283, b: 377, light: 'dusk' },
  { id: 'night', a: 377, b: 463, light: 'night' },
  { id: 'morning', a: 463, b: 545, light: 'morning' },
  { id: 'kids', a: 545, b: 651, light: 'day' },
  { id: 'broke', a: 651, b: 753, light: 'room' },
  { id: 'sold', a: 753, b: 861, light: 'room' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[374, 6], [460, 6], [542, 7], [648, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const POUR_F = 180, STIR_F = 215, DOOR_F = 318, IN_F = 340, CLOSE_F = 352, FREEZE_F = 395, GRAB_F = 470, LICK_F = 490, EPS_F = 516,
  AGE_F = 552, POPS_F = 598, POPSIGN_F = 622, Y25_F = 660, POCKET_F = 700, MOTH_F = 722, HAND_F = 772, COIN_F = 800, DROP_F = 826, BUTTON_F = 830;
export const KICKS = [[EPS_F, 0.35], [POPSIGN_F, 0.35], [Y25_F, 0.3], [MOTH_F, 0.3], [COIN_F, 0.3], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// front door: opens inward when Frank goes in (evening) and at the start of the morning shot
const doorAt = (f) => {
  if (f >= 283 && f < 377) return sstep((f - DOOR_F + 8) / 12) * (1 - sstep((f - CLOSE_F) / 12));
  if (f >= 463 && f < 545) return 1 - sstep((f - 520) / 14);
  return 0;
};
export const worldAt = (f) => ({ shot: shotAt(f).id, door: doorAt(f), windowLit: shotAt(f).light === 'night' || shotAt(f).light === 'dusk' ? 1 : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const Y_ = at(YARD), M_ = at(ROOM);

// Frank's walk to the door in the evening shot (x, z)
export const frankWalk = (f) => {
  const t = clamp((f - 300) / (IN_F - 300));
  if (t < 0.45) { const k = t / 0.45; return [lerp(FRANK[0], 0.1, sstep(k)), lerp(FRANK[2], 3.9, sstep(k))]; }
  const k = (t - 0.45) / 0.55; return [lerp(0.1, 0.0, k), lerp(3.9, 2.45, sstep(k))];
};
// businessman walks off to the right in the last shot
const bizX = (f) => (f < COIN_F + 6 ? 0.55 : 0.55 + 2.6 * easeIn((f - COIN_F - 6) / 26));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C([5.5, 3.2, 15.5], [0.6, 2.4, 3], 44, -1), C([2.2, 1.75, 8.6], [0.95, 1.25, 4.6], 40, 1), sstep(t)); break;
    case 'mix': c = glide(C([1.9, 1.55, 7.9], [1.45, 1.15, 4.2], 40, 0), C([1.75, 1.5, 7.2], [1.5, 1.2, 4.2], 40, -1), sstep(t)); break;
    case 'forgot': c = glide(C([2.6, 1.7, 8.4], [0.9, 1.25, 4.2], 42, 0), C([1.6, 1.6, 7.8], [0.2, 1.3, 3.4], 42, 1), sstep(t)); break;
    case 'night': c = glide(C([3.0, 1.6, 12.5], [-0.6, 7.2, -6], 46, -1), C([2.25, 1.6, 6.3], [1.45, 1.3, 3.6], 40, 1), sstep(clamp((f - 385) / 55))); break;
    case 'morning': c = glide(C([FRANK[0] + 1.0, 1.6, FRANK[2] + 3.4], [FRANK[0] + 0.35, 1.4, FRANK[2] - 0.2], 42, 0), C([FRANK[0] + 0.75, 1.6, FRANK[2] + 2.8], [FRANK[0] + 0.3, 1.5, FRANK[2] - 0.2], 42, -1), sstep(t)); break;
    case 'kids': c = glide(C(Y_(0.4, 1.5, 5.8), Y_(0, 1.25, 0), 44, 0), C(Y_(-0.2, 1.4, 4.9), Y_(0, 1.3, 0), 44, 1.5), sstep(t)); break;
    case 'broke': c = glide(C(M_(0.6, 1.55, 4.6), M_(0, 1.25, 0), 42, 0), C(M_(0.1, 1.45, 3.6), M_(0, 1.3, 0), 42, -1.5), sstep(t)); break;
    case 'sold': {
      c = glide(C(M_(0.3, 1.5, 5.2), M_(0.1, 1.25, 0), 44, 0), C(M_(0.1, 1.5, 4.8), M_(0.1, 1.3, 0), 44, 0.5), sstep(clamp((f - 753) / 50)));
      if (f >= COIN_F + 4) c = glide(c, C(M_(-0.5, 1.5, 3.9), M_(-0.5, 1.35, 0), 42, 1), sstep((f - COIN_F - 4) / 22));
      if (f >= BUTTON_F) { c = creep(c, 0.16 * easeOut((f - BUTTON_F) / 10)); c = { ...c, roll: c.roll - 3 * easeOut((f - BUTTON_F) / 10) }; }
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
    case 'mix': return [9, dist([FRANK[0], 1.6, FRANK[2]])];
    case 'night': return f > 420 ? [9, dist(GLASS)] : [0, 10];
    case 'morning': return [8, dist([FRANK[0] + 0.2, 1.6, FRANK[2]])];
    case 'kids': return [7, dist(Y_(0, 1.6, 0))];
    case 'broke': return [8, dist(M_(0, 1.6, 0))];
    case 'sold': return [7, dist(M_(-0.45, 1.6, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: [0, 0, 4], mix: FRANK, forgot: FRANK, night: GLASS, morning: FRANK, kids: YARD, broke: ROOM, sold: ROOM }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const breath = (f, pos, every = 50, off = 0) => { const t = ((f + off) % every) / 26; return t <= 1 ? [FX('breath', 'smoke', [pos[0] + 0.25 + 0.2 * t, pos[1] + 0.05 * t, pos[2] + 0.05], q1(t), 0.45, { seed: 4, col: '#eef4fa' })] : []; };
// glass state string: stir angle | frozen 0..1 | fizz | liquid level | pop pulled out
const glass = (id, pos, size, st) => FX(id, 'glass', pos, 0, size, { k: [q2(st.stir || 0), q1(st.frozen || 0), st.fizz ? 1 : 0, q1(st.level ?? 1), st.out ? 1 : 0].join('|') });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      A.push(P('frank', 'frank', FRANK, { mode: 'stand', expr: f > 110 ? 'grin' : 'smile', seed: 5, blink: blinkAt(f, 5), headTilt: 4 * idle(f, 2), hug: 1 }, { roll: 0.02 * Math.sin(f * 0.9) }));
      A.push(glass('glass', GLASS, 0.36, { fizz: 1, stir: 0.2 * Math.sin(f * 0.2) }));
      A.push(...breath(f, [FRANK[0], DECK + 1.35, FRANK[2]], 48));
      if (f >= 26) A.push(FX('year', 'year', [0.65, 2.42, 4.9], back((f - 26) / 12), 0.9, { k: '1905' }));
      break;
    }
    case 'mix': {
      const pour = f >= POUR_F && f < STIR_F, stir = f >= STIR_F;
      A.push(P('frank', 'frank', FRANK, { mode: 'stand', expr: stir ? 'whistle' : 'smile', seed: 5, blink: blinkAt(f, 5), headTilt: 6 * idle(f, 2) + 6, packet: pour ? q1(0.5 + 0.5 * Math.sin((f - POUR_F) * 0.5)) : undefined, stir: stir ? q1(Math.sin((f - STIR_F) * 0.45)) : undefined }, { roll: 0.015 * Math.sin(f * 0.3) }));
      A.push(glass('glass', GLASS, 0.36, { fizz: f >= POUR_F + 8, stir: stir ? Math.sin((f - STIR_F) * 0.45) : 0, level: f < POUR_F ? 0.75 : 1 }));
      if (pour) A.push(FX('powder', 'smoke', [GLASS[0] - 0.05, GLASS[1] + 0.3, GLASS[2] + 0.1], q1(((f - POUR_F) % 18) / 18), 0.3, { seed: 7, col: '#f07a8a' }));
      if (f >= POUR_F + 8) for (let i = 0; i < 3; i++) { const t = ((f - POUR_F) / 22 + i / 3) % 1; A.push(FX('fizz' + i, 'bub', [GLASS[0] + (R(i) - 0.5) * 0.12, GLASS[1] + 0.25 + 0.3 * t, GLASS[2] + 0.12], q1(t), 0.12)); }
      A.push(...breath(f, [FRANK[0], DECK + 1.35, FRANK[2]], 60, 20));
      break;
    }
    case 'forgot': {
      const w = frankWalk(f), walking = f >= 300 && f < IN_F + 6;
      if (f < IN_F + 10) A.push(P('frank', 'frank', [w[0], DECK, w[1]], { mode: walking ? 'stroll' : 'stand', phase: q2((f * 0.05) % 1), expr: f < 300 ? 'smile' : 'whistle', seed: 5, blink: blinkAt(f, 5), headTilt: 3 * idle(f, 2), hug: walking ? 1 : undefined }));
      A.push(glass('glass', GLASS, 0.36, { fizz: 1 }));
      if (f >= 292) A.push(FX('mom', 'bubble', [0.15, 2.85, 3.3], back((f - 292) / 7) * (1 - clamp((f - 330) / 6)), 0.8, { k: 'FRANK!' }));
      break;
    }
    case 'night': {
      const fr = clamp((f - FREEZE_F) / 50);
      A.push(glass('glass', GLASS, 0.36, { frozen: fr }));
      A.push(FX('moon', 'moon', [-2.5, 12.5, -9], 0, 3.2, { glow: true }));
      A.push(FX('thermo', 'thermo', [1.05, DECK + 1.3, 3.12], q1(1 - clamp((f - 384) / 55)), 0.55));
      for (let i = 0; i < 5; i++) { const t = ((f / 34) + i / 5) % 1; if (f > 400) A.push(FX('frost' + i, 'spark', [GLASS[0] + (R(i * 3) - 0.5) * 0.4, GLASS[1] + 0.05 + 0.4 * R(i + 7), GLASS[2] + 0.15], q1(t), 0.14, { glow: true })); }
      if (f >= 440) A.push(FX('ice', 'burst', [GLASS[0], GLASS[1] + 0.25, GLASS[2] + 0.12], clamp((f - 440) / 10), 0.5, { glow: true }));
      break;
    }
    case 'morning': {
      const grabbed = f >= GRAB_F, lick = f >= LICK_F && f < EPS_F + 4;
      A.push(P('frank', 'frank', FRANK, { mode: 'stand', expr: !grabbed ? 'shock' : lick ? 'lick' : f >= EPS_F ? 'grin' : 'relief_open', seed: 5, blink: blinkAt(f, 5), headTilt: (lick ? 8 : 0) + 4 * idle(f, 2),
        reach: !grabbed ? q1(back((f - 463) / 8)) : undefined, pop: grabbed ? (lick ? 'lick' : f >= EPS_F ? 'up' : 'hold') : undefined }, { roll: lick ? 0.03 * Math.sin(f * 0.5) : 0 }));
      A.push(glass('glass', GLASS, 0.36, { frozen: 1, out: grabbed }));
      if (f >= GRAB_F && f < GRAB_F + 8) A.push(FX('pluck', 'burst', [FRANK[0] + 0.4, DECK + 1.2, FRANK[2] + 0.1], (f - GRAB_F) / 8, 0.6, { glow: true }));
      if (f >= EPS_F) A.push(FX('eps', 'count', [FRANK[0] + 0.35, DECK + 2.05, FRANK[2] - 0.3], back((f - EPS_F) / 10), 1.25, { k: 'EPSICLE|ICICLE + EPPERSON' }));
      break;
    }
    case 'kids': {
      const adult = f >= AGE_F;
      if (!adult) A.push(P('frank_kid', 'frank', Y_(0, 0, 0), { mode: 'stand', expr: 'grin', seed: 5, blink: blinkAt(f, 5), pop: 'hold' }));
      else A.push(P('frank_man', 'frankMan', Y_(0, 0, 0), { mode: 'stand', expr: f >= POPS_F ? 'laugh' : 'smile', seed: 9, blink: blinkAt(f, 9), headTilt: 4 * idle(f, 3) + (f >= POPS_F ? 5 * Math.sin(f * 0.6) : 0), pop: 'up' }));
      if (f >= 545 && f < AGE_F + 14) A.push(FX('agepuff', 'smoke', Y_(0, 0.9, 0.3), (f - 545) / 21, 2.0, { seed: 11 }));
      const hop = (o) => Math.abs(Math.sin((f + o) * 0.32)) * (f >= POPS_F - 4 ? 0.16 : 0.04);
      A.push(P('kidA', 'kidA', Y_(-0.95, hop(0), -0.45), { mode: 'stand', expr: f >= POPS_F ? 'laugh' : 'grin', seed: 21, blink: blinkAt(f, 21), point: f >= POPS_F - 6 ? q1(back((f - POPS_F + 6) / 8)) : undefined, headTilt: 4 * idle(f, 6) }));
      A.push(P('kidB', 'kidB', Y_(0.95, hop(5), -0.5), { mode: 'stand', expr: f >= POPS_F ? 'laugh' : 'smile', seed: 33, blink: blinkAt(f, 33), cheer: f >= POPS_F ? q1(0.6 + 0.4 * Math.sin(f * 0.4)) : undefined, headTilt: 4 * idle(f, 8) }));
      if (f >= POPS_F) A.push(FX('popsb', 'bubble', Y_(-0.55, 2.7, -0.3), back((f - POPS_F) / 6), 0.95, { k: "POP'S 'SICLE!" }));
      if (f >= POPSIGN_F) A.push(FX('popsign', 'count', Y_(0.55, 3.05, -0.6), back((f - POPSIGN_F) / 10), 1.3, { k: 'POPSICLE|' }));
      break;
    }
    case 'broke': {
      const pk = f >= POCKET_F;
      A.push(P('frank_man', 'frankMan', M_(0, 0, 0), { mode: 'stand', expr: pk ? 'nervous' : 'neutral', seed: 9, blink: blinkAt(f, 9), headTilt: 3 * idle(f, 3) - (pk ? 7 : 0), pockets: pk ? q1(back((f - POCKET_F) / 8)) : undefined }, { roll: pk ? 0.02 * Math.sin(f * 0.25) : 0 }));
      if (f >= Y25_F) A.push(FX('year25', 'year', M_(-0.5, 2.35, -0.6), back((f - Y25_F) / 12), 0.95, { k: '1925' }));
      if (f >= MOTH_F) { const d = f - MOTH_F; A.push(FX('moth', 'moth', M_(0.55 + 0.012 * d + 0.1 * Math.sin(d * 0.25), 0.95 + 0.03 * d, 0.3), 0, 0.4, { k: (Math.floor(d / 3) % 2) })); }
      if (f >= POCKET_F && f < POCKET_F + 9) A.push(FX('dustp', 'smoke', M_(0, 0.95, 0.25), (f - POCKET_F) / 9, 0.6, { seed: 5 }));
      break;
    }
    case 'sold': {
      const handed = f >= HAND_F + 8, gone = f >= COIN_F + 6;
      A.push(P('frank_man', 'frankMan', M_(-0.55, 0, 0.05), { mode: 'stand', expr: f >= DROP_F ? 'shock' : f >= COIN_F ? 'smile' : 'nervous', seed: 9, blink: blinkAt(f, 9), headTilt: 3 * idle(f, 3), give: !handed ? q1(back((f - 753) / 10)) : undefined, coin: f >= COIN_F + 6 ? 1 : undefined }));
      A.push(P('biz', 'biz', M_(bizX(f), 0, -0.25), { mode: gone ? 'stroll' : 'stand', phase: q2((f * 0.06) % 1), expr: handed ? 'sly' : 'smile', seed: 41, blink: blinkAt(f, 41), headTilt: 3 * idle(f, 4), crate: handed ? 1 : undefined, take: !handed && f >= HAND_F - 6 ? 1 : undefined }));
      if (f >= HAND_F + 8) A.push(FX('soldsign', 'stamp', M_(-0.35, 2.3, -0.5), back((f - HAND_F - 8) / 7), 1.0, { k: 'SOLD' }));
      if (f >= COIN_F && f < COIN_F + 7) { const t = (f - COIN_F) / 7; A.push(FX('coinfly', 'coin', M_(lerp(0.35, -0.3, t), 1.4 + 0.5 * Math.sin(Math.PI * t), 0.1), 0, 0.2, { k: f % 2 })); }
      if (f >= BUTTON_F) A.push(FX('drop', 'burst', M_(-0.55, 2.0, 0.2), clamp((f - BUTTON_F) / 9), 0.9, { glow: true }));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  dusk: { az: -60, el: 14, sun: [1.0, 0.72, 0.5], sunI: 1.9, sky: '#5a6aa8', hor: '#f0b890', hemiSky: '#a8b4e0', hemiGnd: '#7a6a5a', hemiI: 1.05, fog: [60, 500], card: [1, 0.93, 0.88], sat: 1.08, gain: 1.0, sunDisc: 0 },
  night: { az: -40, el: 40, sun: [0.55, 0.65, 1.0], sunI: 1.1, sky: '#0e1840', hor: '#2a3a6a', hemiSky: '#5a70b0', hemiGnd: '#2a2a40', hemiI: 0.9, fog: [60, 500], card: [0.72, 0.8, 1.0], sat: 1.0, gain: 1.0, sunDisc: 0 },
  morning: { az: 70, el: 24, sun: [1.0, 0.9, 0.76], sunI: 2.3, sky: '#7ab4ec', hor: '#f4e6d0', hemiSky: '#d8e4f0', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 0.98, 0.95], sat: 1.08, gain: 1.0, sunDisc: 0 },
  day: { az: 30, el: 48, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  room: { az: 25, el: 55, sun: [1.0, 0.88, 0.72], sunI: 1.8, sky: '#4a9ae0', hor: '#e8dcc8', hemiSky: '#f4e4cc', hemiGnd: '#8a7a60', hemiI: 1.3, fog: [80, 700], card: [1, 0.97, 0.92], sat: 1.04, gain: 0.98, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
