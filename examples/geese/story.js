// "The geese that saved Rome" (Capitol, c. 390 BC, Livy 5.47) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 877;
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
export const HT = 12;                 // top of the Capitol mesa; cliff face at z = 0
export const PEN = [3.2, HT, -6];     // geese pen centre (fence at the back z - 1.3)
const P_ = (x, y, z) => [PEN[0] + x, HT + y, PEN[2] + z];
const T_ = (x, y, z) => [x, HT + y, z];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 100, light: 'day' },
  { id: 'rome', a: 100, b: 244, light: 'day' },
  { id: 'starve', a: 244, b: 376, light: 'gold' },
  { id: 'climb', a: 376, b: 478, light: 'night' },
  { id: 'dogs', a: 478, b: 541, light: 'night' },
  { id: 'geese', a: 541, b: 590, light: 'night' },
  { id: 'manlius', a: 590, b: 733, light: 'night' },
  { id: 'survive', a: 733, b: 780, light: 'morning' },
  { id: 'twist', a: 780, b: 877, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[98, 5], [374, 6], [731, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const HONK0 = 62, GROWL = 262, LICK = 296, NO = 322, WAKE = 553, HONK = 594, MWAKE = 606, BASH = 666, CHEER = 740, THINK = 792, STAMP = 832, BUTTON_F = 856;
export const KICKS = [[GROWL, 0.25], [WAKE + 6, 0.4], [HONK, 0.6], [BASH, 1.0], [STAMP, 0.6], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
// manlius shot: Gaul rises at the edge, gets knocked off and falls
const gaulY = (f) => f < BASH ? HT - 1.75 + 1.15 * sstep((f - 596) / 62) : HT - 0.6 + 0.35 * Math.sin(clamp((f - BASH - 3) / 12) * Math.PI) - 0.5 * 5 * ((f - BASH - 3) / 30) ** 2 * (f > BASH + 3 ? 1 : 0);
const gaulZ = (f) => f < BASH + 3 ? 0.5 : 0.5 + 1.1 * easeOut((f - BASH - 3) / 30);
const manZ = (f) => lerp(-1.45, -0.75, sstep((f - 616) / 36));
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C(P_(1.0, 0.75, 3.0), P_(0.1, 0.62, -0.4), 42, -1), C(P_(-0.5, 0.9, 2.6), P_(0.0, 0.72, -0.4), 42, 1), sstep(t));
    case 'rome': return glide(C([16, 9, 34], [0, 8, 0], 44, 0), C([2.4, HT + 2.0, 5.2], [0, HT + 1.1, -1.2], 44, -1), sstep((f - 104) / 118));
    case 'starve': return creep(glide(C(P_(-0.6, 1.6, 6.6), P_(-0.2, 1.05, 0.4), 42, -1), C(P_(-0.1, 1.55, 6.2), P_(0.0, 1.1, 0.4), 42, 1), sstep(t)), 0.05 * sstep(t));
    case 'climb': return glide(C([2.4, 2.2, 9.5], [0, 4.0, 0], 44, -1), C([1.6, 7.6, 8.4], [0, 10.2, 0], 44, 1), sstep((f - 378) / 96));
    case 'dogs': return creep(C(T_(-0.2, 1.3, 3.6), T_(-0.3, 0.55, -1.7), 42, 0), 0.12 * sstep(t));
    case 'geese': return creep(C(P_(0.4, 0.8, 2.7), P_(0.0, 0.55, -0.3), 42, 0), 0.08 + 0.12 * easeOut((f - WAKE) / 20));
    case 'manlius': { let c = glide(C([7.2, HT + 1.6, -0.8], [0, HT + 0.85, -0.65], 44, -1), C([6.6, HT + 1.45, -0.55], [0, HT + 0.7, -0.5], 44, 1), sstep((f - 592) / 130));
      return c; }
    case 'survive': return glide(C(P_(-0.5, 1.5, 7.8), P_(0.0, 1.15, 0.2), 44, 1), C(P_(0.3, 1.55, 7.2), P_(0.0, 1.2, 0.2), 44, -1), sstep(t));
    case 'twist': { let c = creep(C(P_(0.05, 1.55, 4.9), P_(0.05, 1.45, 0.7), 42, 0), 0.03 + 0.05 * sstep((f - 782) / 70)); if (f >= BUTTON_F) c = { ...c, roll: 2.2 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'hook': return [7, dist(P_(0, 0.6, -0.4))];
    case 'starve': return [6, dist(P_(0, 1.1, 0.6))];
    case 'geese': return [7, dist(P_(0, 0.5, -0.3))];
    case 'twist': return [8, dist(P_(-0.1, 1.2, 0.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ rome: [0, 6, 0], climb: [0, 5, 0], manlius: T_(0, 0, -0.6), dogs: T_(0, 0, -1.6) }[shotAt(f).id] || PEN);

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
// goose card (0.75 m wide, feet on the ground at y)
const GS = 0.75;
const goose = (f, id, x, y, z, o = {}, extra = {}) => FX(id, 'goose', [x, y + GS * 0.48 + 0.015 * Math.abs(Math.sin(f * 0.2 + x * 3)), z], 0, GS, { o, ...extra });
const banner = (f, id, pos, s = 1.6, ph0 = 0) => FX(id, 'banner', [pos[0], pos[1] + s, pos[2]], 0, s, { o: { ph: q1(((f / 24) + ph0) % 1) } });
const zzz = (f, id, pos, s = 0.5) => FX(id, 'zzz', pos, q1((f / 40) % 1), s);
const moon = (pos, s = 3) => FX('moonfx', 'moon', pos, 0, s, { glow: true });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const hk = f >= HONK0 ? q1(Math.abs(Math.sin((f - HONK0) * 0.35))) : 0;
      push(goose(f, 'g1', P_(0, 0, 0)[0], HT, P_(0, 0, -0.35)[2], { honk: hk, flap: f >= HONK0 ? q1(0.5 + 0.5 * Math.sin(f * 0.6)) : 0, wide: f >= HONK0 ? 1 : 0 }));
      push(goose(f, 'g2', PEN[0] - 0.65 + 0.15 * Math.sin(f * 0.03), HT, PEN[2] - 0.75, { walk: q1((f / 18) % 1) }, { flip: true }));
      push(goose(f, 'g3', PEN[0] + 0.7, HT, PEN[2] - 0.85, { honk: f >= HONK0 + 8 ? q1(Math.abs(Math.sin((f - HONK0) * 0.3))) : 0 }));
      push(stand(f, 'so', 'sol1', P_(-0.6, 0, -2.3), 3, f < HONK0 ? 'smile' : 'grin', f < HONK0 ? { spear: 1 } : { spear: 1, cheer: undefined }));
      push(spark(f, 'sp1', P_(0.2, 1.2, -0.3), HONK0 + 4, 0.35), spark(f, 'sp2', P_(-0.3, 0.9, -0.3), HONK0 + 14, 0.25));
      break;
    }
    case 'rome': {
      const late = f > 170;
      [['sol1', -1.3], ['rom1', 0.0], ['sol2', 1.3]].forEach(([w, x], i) => push(stand(f, 'r' + i, w, T_(x, 0, -1.1 - (i % 2) * 0.3), 11 + i, late ? ['nervous', 'pained', 'stern'][i] : 'stern', w.startsWith('sol') ? { spear: 1 } : {})));
      for (let i = 0; i < 9; i++) { const x = -5 + i * 1.25 + R(i) * 0.4, z = 6 + (i % 3) * 1.4 + R(i * 3); const who = ['gaul1', 'gaul2', 'gaul3'][i % 3];
        push(i % 2 ? walker(f, 'ga' + i, who, [x + 0.4 * Math.sin(f * 0.02 + i), 0, z], 21 + i, 'sly', {}, { flip: i % 4 === 1 }) : stand(f, 'ga' + i, who, [x, 0, z], 21 + i, 'grin', { cheer: q1(0.5 + 0.5 * Math.sin(f * 0.25 + i)) })); }
      push(banner(f, 'bn1', [-3.4, 0, 8.6]), banner(f, 'bn2', [3.0, 0, 9.4], 1.6, 0.4));
      break;
    }
    case 'starve': {
      const lick = f >= LICK && f < NO + 10, no = f >= NO;
      push(stand(f, 'r2', 'rom2', P_(-0.6, 0, 1.0), 31, f < GROWL ? 'pained' : lick ? 'lick' : no ? 'nervous' : 'pained', { bowl: 1, look: lick ? 1 : 0, headTilt: lick ? 6 : 3 * idle(f, 31) }));
      push(stand(f, 'r1', 'rom1', P_(-1.25, 0, 0.1), 32, 'pained', { bowl: 1 }));
      push(stand(f, 's2', 'sol2', P_(0.7, 0, 1.55), 33, no ? 'stern' : 'neutral', no ? { point: q1(back((f - NO) / 8)), headTilt: 6 * Math.sin((f - NO) * 0.45) * Math.exp(-(f - NO) / 30) } : { spear: 1 }, { flip: true }));
      if (f >= GROWL && f < GROWL + 30) push(FX('gr', 'growl', P_(-0.6, 0.95, 1.25), q1((f - GROWL) / 30), 0.45));
      const nerv = f >= LICK;
      push(goose(f, 'g1', PEN[0] - 0.1, HT, PEN[2] - 0.3, { wide: nerv ? 1 : 0, flap: nerv && !no ? q1(0.3 + 0.3 * Math.sin(f * 0.7)) : 0 }, { flip: true }));
      push(goose(f, 'g2', PEN[0] + 0.3, HT, PEN[2] - 0.75, { wide: nerv ? 1 : 0 }, { flip: true }));
      push(spark(f, 'sp1', P_(0.0, 1.0, -0.2), 340, 0.35), spark(f, 'sp2', P_(0.4, 0.8, -0.5), 350, 0.3));
      break;
    }
    case 'climb': {
      const k = (f - 376) / 102;
      [['c1', 'gaul1', 0.25, 7.6, 'sly'], ['c2', 'gaul2', -1.1, 4.9, 'sly'], ['c3', 'gaul3', 1.05, 2.4, 'grin'], ['c4', 'gaul1', -0.4, 0.2, 'sly']].forEach(([id, who, x, y, ex], i) => {
        const yy = y + 1.1 * k + 0.08 * Math.sin(f * 0.25 + i);
        push(P(id, who, [x, yy, 0.45], { mode: 'stand', expr: ex, seed: 41 + i, blink: blinkAt(f, 41 + i), headTilt: 3 * idle(f, 41 + i), ...(i === 1 && f > 420 ? { lip: 1 } : { climb: q2(((f / 24) + i * 0.3) % 1) }) }, { noBlob: true })); });
      push(moon([-3.5, HT + 6, -14], 3));
      break;
    }
    case 'dogs': {
      const br = q1(0.5 + 0.5 * Math.sin(f * 0.18));
      push(FX('d1', 'dog', T_(-1.0, 0.32, -1.5), 0, 1.0, { o: { breathe: br } }));
      push(FX('d2', 'dog', T_(0.35, 0.32, -2.1), 0, 1.0, { o: { breathe: q1(0.5 + 0.5 * Math.sin(f * 0.18 + 2)), col: '#6a5a4a', dk: '#4a3a2e' }, flip: true }));
      push(zzz(f, 'z1', T_(-0.55, 0.95, -1.4), 0.45), zzz(f + 13, 'z2', T_(0.0, 0.95, -2.0), 0.45));
      push(stand(f, 'sn', 'sol2', T_(0.55, 0, -2.9), 51, 'neutral', { spear: 1, blink: 1, headTilt: 10 + 2 * Math.sin(f * 0.1) }));
      push(zzz(f + 25, 'z3', T_(0.8, 2.25, -2.8), 0.5));
      push(moon([4, HT + 7, -14], 3));
      break;
    }
    case 'geese': {
      const aw = f >= WAKE;
      [[0.3, -0.3, false], [-0.4, -0.55, true], [0.0, -1.0, false]].forEach(([x, z, fl], i) => {
        const w = f >= WAKE + i * 4;
        push(goose(f, 'g' + (i + 1), PEN[0] + x, HT + (w ? 0.06 * Math.abs(Math.sin(f * 0.5 + i)) : 0), PEN[2] + z, w ? { wide: 1, honk: q1(Math.abs(Math.sin((f - WAKE) * 0.4 + i))), flap: q1(0.5 + 0.5 * Math.sin(f * 0.9 + i)) } : { sleep: 1 }, { flip: fl }));
      });
      if (!aw) push(zzz(f, 'zg', P_(0.2, 1.0, -0.3), 0.4));
            push(stars(f, 'sg', P_(0, 1.2, -0.3), WAKE, 0.6, 14));
      break;
    }
    case 'manlius': {
      const awake = f >= MWAKE, walking = f >= 616 && f < 652, b = f < BASH ? 0 : f < BASH + 10 ? q1(back((f - BASH) / 5)) : q1(1 - 0.7 * sstep((f - BASH - 10) / 12));
      const z = manZ(f);
      const ex = !awake ? 'neutral' : f < 616 ? 'shock' : f < BASH ? 'stern' : f < BASH + 14 ? 'grin' : 'laugh';
      const mo = { shield: 1, bash: b, blink: awake ? blinkAt(f, 61) : 1, headTilt: awake ? 3 * idle(f, 61) : 10 };
      push(walking ? walker(f, 'man', 'man', T_(0, 0, z), 61, ex, mo) : stand(f, 'man', 'man', T_(0, 0, z), 61, ex, mo));
      if (!awake) push(zzz(f, 'zm', T_(0.1, 2.3, z + 0.3), 0.45));
      // goose runs in honking
      const gz = lerp(-2.4, -1.7, easeOut((f - 590) / 14));
      push(goose(f, 'gm', 0.9, HT + 0.05 * Math.abs(Math.sin(f * 0.6)), gz, { wide: 1, honk: q1(Math.abs(Math.sin(f * 0.45))), flap: q1(0.5 + 0.5 * Math.sin(f * 0.9)), walk: q1((f / 10) % 1) }, { flip: true }));
      const sb = pop(f, HONK, 628); if (sb > 0) push(FX('hk', 'speech', T_(0.9, 1.2, -1.62), q1(sb), 0.62, { o: { lines: ['HONK!'], tail: 'left' } }));
      // the first Gaul
      const fallen = f >= BASH + 3;
      if (gaulY(f) > HT - 4) push(P('gf', 'gaul1', [0, gaulY(f), gaulZ(f)], { mode: fallen ? 'fall' : 'stand', expr: fallen ? 'dazed' : f > 650 ? 'shock' : 'sly', seed: 71, blink: blinkAt(f, 71), ...(fallen ? {} : { climb: q2((f / 20) % 1) }) }, { noBlob: true, roll: fallen ? -0.06 * (f - BASH - 3) : 0 }));
      push(stars(f, 'sb', T_(0, 0.9, 0.4), BASH + 1, 0.7, 18), puff(f, 'pb', T_(0, 0.6, 0.3), BASH, 0.7));
      push(moon([-4, HT + 7, 4], 2.5));
      break;
    }
    case 'survive': {
      [['rom1', -1.25, 0.9], ['sol1', -0.45, 1.25], ['rom3', 0.45, 1.3], ['man', 1.25, 0.95]].forEach(([w, x, z], i) => push(stand(f, 'v' + i, w, P_(x, 0, z), 81 + i, i % 2 ? 'laugh' : 'grin', w === 'man' ? { shield: 1, cheer: undefined, point: q1(0.6 + 0.3 * Math.sin(f * 0.3)) } : { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.35 + i)) })));
      push(goose(f, 'g1', PEN[0], HT + 0.05 * Math.abs(Math.sin(f * 0.4)), PEN[2] - 0.3, { wreath: 1, honk: q1(Math.abs(Math.sin(f * 0.3))) }));
      push(goose(f, 'g2', PEN[0] - 0.75, HT, PEN[2] - 0.7, { wreath: 1, flap: q1(0.5 + 0.5 * Math.sin(f * 0.5)) }, { flip: true }));
      push(goose(f, 'g3', PEN[0] + 0.75, HT, PEN[2] - 0.75, { wreath: 1 }));
      push(spark(f, 'sp1', P_(0.1, 1.2, -0.2), CHEER, 0.4), spark(f, 'sp2', P_(-1.0, 1.0, -0.5), CHEER + 10, 0.3), spark(f, 'sp3', P_(1.2, 1.1, -0.5), CHEER + 20, 0.3));
      break;
    }
    case 'twist': {
      const st = f >= STAMP, bt = f >= BUTTON_F;
      push(stand(f, 'tr', 'rom2', P_(-0.35, 0, 0.75), 91, f < THINK ? 'pained' : !st ? 'lick' : bt ? 'grin' : 'nervous', { bowl: 1, look: !st && f >= THINK ? 1 : 0, headTilt: st && !bt ? -5 : 3 * idle(f, 91) }));
      push(goose(f, 'gt', PEN[0] + 0.42, HT, PEN[2] + 0.85, bt ? { wreath: 1, wink: 1, honk: q1(Math.abs(Math.sin((f - BUTTON_F) * 0.4))) } : { wreath: 1, wide: f >= THINK ? 1 : 0 }, { flip: true }));
      const th = f >= THINK ? q1(back((f - THINK) / 10)) : 0;
      if (th > 0 && f < BUTTON_F + 4) push(FX('th', 'roast', P_(-0.25, 2.4, 0.8), th, 0.9));
      if (st && f < BUTTON_F + 4) push(FX('sx', 'stampx', P_(-0.2, 2.4, 0.85), q1(clamp((f - STAMP) / 5)), 0.55));
      push(stars(f, 'bs', P_(0.55, 1.05, 0.9), BUTTON_F, 0.5, 18));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: 60, el: 34, sun: [1.0, 0.88, 0.7], sunI: 2.3, sky: '#6aa0d8', hor: '#f0dcb4', hemiSky: '#e8d8c0', hemiGnd: '#9a8a60', hemiI: 1.15, fog: [100, 800], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  night: { az: -30, el: 40, sun: [0.6, 0.68, 1.0], sunI: 1.1, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5060a0', hemiGnd: '#2a2a3a', hemiI: 1.05, fog: [90, 600], card: [0.8, 0.84, 1.0], sat: 0.98, gain: 1.05, sunDisc: 0, stars: 1 },
  morning: { az: -60, el: 26, sun: [1.0, 0.86, 0.7], sunI: 2.3, sky: '#7ab0e0', hor: '#f8dcc0', hemiSky: '#e8dcd0', hemiGnd: '#9a8a60', hemiI: 1.2, fog: [100, 800], card: [1, 0.97, 0.93], sat: 1.08, gain: 1.02, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
