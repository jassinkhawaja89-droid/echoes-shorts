// "The War of the Bucket" (Zappolino 1325) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 875;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout ----------
export const FIELD = [0, 0, 0], GATE = [120, 0, 0], STUDY = [-120, 0, 0], MUSE = [240, 0, 0];
export const WELL = [GATE[0] + 0.9, 0, GATE[2] - 0.7];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 142, light: 'day' },
  { id: 'armies', a: 142, b: 300, light: 'day' },
  { id: 'chase', a: 300, b: 425, light: 'day' },
  { id: 'well', a: 425, b: 535, light: 'gold' },
  { id: 'not', a: 535, b: 637, light: 'gold' },
  { id: 'poet', a: 637, b: 795, light: 'indoor' },
  { id: 'twist', a: 795, b: 875, light: 'hall' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const BKW = 110, REVEAL = 226, WON = 312, GRAB = 488, NOGOLD = 543, NOFLAG = 576, WOOD = 606, THINK = 662, NOPE = 764, BUTTON_F = 846;
export const FLASH = [[142, 6], [300, 5], [425, 5], [535, 5], [637, 6], [795, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[BKW, 0.4], [REVEAL + 20, 0.3], [WON, 0.4], [GRAB, 0.5], [NOGOLD, 0.35], [NOFLAG, 0.35], [WOOD, 0.5], [NOPE, 0.7], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const F0 = (x, y, z) => [FIELD[0] + x, y, FIELD[2] + z];
const G0 = (x, y, z) => [GATE[0] + x, y, GATE[2] + z];
const S0 = (x, y, z) => [STUDY[0] + x, y, STUDY[2] + z];
const M0 = (x, y, z) => [MUSE[0] + x, y, MUSE[2] + z];
// chase: everyone runs to +x
const chaseX = (f) => lerp(-4.5, 1.5, sstep((f - 318) / 105));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(G0(0.9, 1.35, 3.7), G0(0.9, 1.2, -0.6), 42, -2), C(G0(0.9, 1.55, 4.9), G0(0.9, 1.3, -0.6), 44, 1), sstep((f - 4) / 125)); break;
    case 'armies': c = glide(C(F0(-2.4, 1.6, 4.6), F0(-2.4, 1.4, 0), 44, -1), C(F0(1.5, 2.1, 6.6), F0(1.7, 1.2, -1.2), 48, 1), sstep((f - REVEAL + 30) / 70)); break;
    case 'chase': { const x = chaseX(f); c = glide(C(G0(x + 0.1, 1.5, 6.0), G0(x + 0.5, 1.3, -0.5), 48, -1), C(G0(x + 0.5, 1.5, 5.6), G0(x + 0.8, 1.4, -0.5), 48, 1), sstep(t)); break; }
    case 'well': c = glide(C(G0(0.2, 1.6, 4.8), G0(0.4, 1.2, -0.5), 44, -1), C(G0(0.5, 1.5, 3.6), G0(0.6, 1.4, -0.4), 44, 1), sstep(t)); break;
    case 'not': c = glide(C(G0(0.25, 1.7, 4.0), G0(0.2, 1.6, 0.3), 42, 1), C(G0(0.2, 1.8, 3.5), G0(0.2, 1.85, 0.3), 42, -1), sstep(t)); break;
    case 'poet': c = glide(C(S0(-0.2, 1.7, 4.4), S0(0.0, 1.6, 0), 44, -1), C(S0(0.0, 1.8, 3.7), S0(0.0, 1.85, 0), 44, 1), sstep(t)); if (f >= NOPE) c.roll += 2 * easeOut((f - NOPE) / 8); break;
    case 'twist': {
      c = glide(C(M0(0.6, 1.5, 4.2), M0(0.2, 1.2, -0.6), 44, -2), C(M0(0.3, 1.4, 3.0), M0(0.2, 1.25, -0.5), 42, 1), sstep((f - 797) / 60));
      if (f >= BUTTON_F) c = creep(c, 0.06 * easeOut((f - BUTTON_F) / 10));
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
    case 'hook': return [5, dist(G0(0.9, 1.2, -0.5))];
    case 'well': return [4, dist(G0(0.5, 1.3, -0.4))];
    case 'not': return [6, dist(G0(0.3, 1.6, 0.5))];
    case 'poet': return [5, dist(S0(0, 1.5, 0))];
    case 'twist': return [5, dist(M0(0, 1.1, -0.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: G0(0.9, 0, -0.6), armies: F0(0, 0, 0), chase: G0(chaseX(f), 0, 0), well: G0(0.5, 0, -0.4), not: G0(0, 0, 0), poet: S0(0, 0, 0), twist: M0(0, 0, -0.5) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const sold = (id, who, f, pos, sd, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed: sd, blink: blinkAt(f, sd), headTilt: 3 * idle(f, sd), ...o }, x);
const banner = (id, kind, f, pos, s = 1.3) => FX(id, 'banner', [pos[0], s, pos[2]], 0, s, { o: { kind, ph: q1(((f / 24) + (kind === 'mod' ? 0 : 0.4)) % 1) } });
const spark = (id, f, t0, pos, s = 0.35) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), s) : null);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const tug = Math.sin(f * 0.35) * 0.08, mad = f >= BKW;
      A.push(sold('m1', 'mod1', f, G0(0.2 + tug, 0, 0.1), 11, { expr: mad ? 'stern' : 'sly', reach: 1, headTilt: 4 * Math.sin(f * 0.35) }));
      A.push(sold('b1', 'bol1', f, G0(1.6 + tug, 0, 0.1), 21, { expr: mad ? 'stern' : 'sly', reach: 1, headTilt: -4 * Math.sin(f * 0.35) }, { flip: true }));
      push(FX('bk', 'bucket', G0(0.9 + tug, 0.92, 0.12), 0, 0.42, { rotZ: 0.15 * Math.sin(f * 0.35) }));
      push(spark('sp', f, BKW, G0(1.1 + tug, 1.4, 0.15), 0.35));
      break;
    }
    case 'armies': {
      const scared = f >= REVEAL;
      [['m1', 'mod1', -2.9, 0.3, 11], ['m2', 'mod2', -2.3, -0.2, 12], ['m3', 'mod3', -1.8, 0.4, 13]].forEach(([id, who, x, z, sd], i) =>
        A.push(sold(id, who, f, F0(x, 0, z), sd, { expr: scared ? (i === 1 ? 'nervous' : 'stern') : 'smile' })));
      push(banner('bnm', 'mod', f, F0(-3.3, 0, -0.4)));
      const W = ['bol1', 'bol2', 'bol3'];
      let k = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const id = 'b' + k, who = W[(r + c) % 3], sd = 30 + k;
        A.push(sold(id, who, f, F0(0.2 + c * 0.75 + (r % 2) * 0.35, 0, 0.4 - r * 0.9), sd, { expr: scared ? (k % 2 ? 'grin' : 'sly') : 'neutral', headTilt: 3 * idle(f, sd) }, { flip: true })); k++; }
      push(banner('bnb0', 'bol', f, F0(1.2, 0, -2.4))); push(banner('bnb1', 'bol', f, F0(3.4, 0, -2.6)));
      break;
    }
    case 'chase': {
      const x = chaseX(f), ph = (f - 300) / 9;
      const won = f < 318;
      ['bol1', 'bol2', 'bol3'].forEach((who, i) => {
        const bx = x + 0.9 + i * 0.55 + (won ? 0 : 0.6 * sstep((f - 318) / 30));
        A.push(sold('b' + i, who, f, G0(bx, 0, 0.45 + (i % 2) * 0.4), 21 + i, { mode: won ? 'stand' : 'stroll', phase: q2((ph + i * 0.33) % 1), expr: won ? 'shock' : 'pained', headTilt: 6 * Math.sin(f * 0.5 + i) }));
        if (!won && i === 1) push(FX('pf' + i, 'puff', G0(bx - 0.4, 0.2, 0.9), q1(((f - 318) / 10) % 1), 0.5));
      });
      [['m1', 'mod1', 11], ['m2', 'mod2', 12], ['m3', 'mod3', 13]].forEach(([id, who, sd], i) =>
        A.push(sold(id, who, f, G0(x - 0.2 - i * 0.6, 0, 0.7 - (i % 2) * 0.35), sd, { mode: won ? 'stand' : 'stroll', phase: q2((ph + 0.2 + i * 0.3) % 1), expr: 'grin', cheer: won ? q1(0.7 + 0.3 * Math.sin(f * 0.4 + i)) : undefined, headTilt: 4 * Math.sin(f * 0.3 + i) })));
      push(banner('bnm', 'mod', f, G0(x - 1.9, 0, -0.6)));
      if (f >= WON && f < WON + 16) push(FX('st', 'stars', G0(x - 0.8, 2.3, 0.2), q1((f - WON) / 16), 0.6));
      break;
    }
    case 'well': {
      const g = f >= GRAB, lk = g ? q1(back(clamp((f - GRAB) / 14)) * 0.55) : undefined;
      A.push(sold('m1', 'mod1', f, G0(0.15, 0, -0.35), 11, { expr: g ? 'grin' : 'sly', lift: lk, reach: g ? undefined : q1(0.5 + 0.5 * Math.sin(f * 0.2)) }));
      if (!g) push(FX('bk', 'bucket', [WELL[0], 0.98 + 0.02 * Math.sin(f * 0.2), WELL[2] + 0.1], 0, 0.36));
      A.push(sold('m2', 'mod2', f, G0(-0.9, 0, 0.1), 12, { expr: g ? 'laugh' : 'neutral', cheer: g ? q1(0.6 + 0.4 * Math.sin(f * 0.35)) : undefined }));
      A.push(sold('m3', 'mod3', f, G0(1.9, 0, 0.2), 13, { expr: g ? 'laugh' : 'smile', cheer: g ? q1(0.6 + 0.4 * Math.sin(f * 0.35 + 1)) : undefined }, { flip: true }));
      push(banner('bnm', 'mod', f, G0(-1.7, 0, -0.8)));
      push(spark('sp', f, GRAB + 4, G0(0.65, 1.95, -0.2), 0.3));
      break;
    }
    case 'not': {
      const lk = f >= WOOD ? back(clamp((f - WOOD) / 12)) : 0;
      A.push(sold('m1', 'mod1', f, G0(0.35, 0, 0.5), 11, { expr: f >= WOOD ? 'grin' : 'smile', lift: q1(0.55 + 0.45 * lk), headTilt: f >= WOOD ? 5 * Math.sin(f * 0.3) : 3 * idle(f, 11) }));
      if (f >= NOGOLD) push(FX('ig', 'icon', G0(-0.22, 2.4, 0.5), q1(back(clamp((f - NOGOLD) / 9))), 0.5, { o: { icon: 'gold', no: 1 } }));
      if (f >= NOFLAG) push(FX('if', 'icon', G0(-0.22, 1.8, 0.55), q1(back(clamp((f - NOFLAG) / 9))), 0.5, { o: { icon: 'flag', no: 1 } }));
      push(spark('sp0', f, WOOD + 2, G0(0.72, 2.25, 0.6), 0.4));
      push(spark('sp1', f, WOOD + 8, G0(0.95, 2.0, 0.6), 0.3));
      break;
    }
    case 'poet': {
      const no = f >= NOPE;
      A.push(sold('poet', 'poet', f, S0(0.1, 0, 0), 41, { expr: no ? 'shock' : f >= THINK ? 'sly' : 'smile', quill: no ? undefined : q1(((f - 637) / 20) % 1), headTilt: no ? 6 * Math.sin(f * 0.4) : 3 * idle(f, 41) }));
      if (f >= THINK) push(FX('th', 'thought', S0(-0.15, 2.5, 0.1), q1(back(clamp((f - THINK) / 10))), 1.15, { o: { ph: q1(((f - THINK) / 14) % 1) } }));
      if (no) push(FX('x', 'stampx', S0(-0.1, 2.55, 0.25), q1(clamp((f - NOPE) / 5)), 0.7));
      break;
    }
    case 'twist': {
      const b = f >= BUTTON_F;
      A.push(sold('gd', 'guard', f, M0(0.62, 0, -0.25), 51, { expr: b ? 'grin' : 'smile', point: q1(0.35 + 0.1 * Math.sin(f * 0.2)), headTilt: b ? 5 * Math.sin(f * 0.4) : 3 * idle(f, 51) }, { flip: true }));
      push(FX('bk', 'bucket', M0(-0.05, 1.33, -0.6), 0, 0.42));
      push(spark('sp0', f, 812, M0(-0.25, 1.75, -0.4), 0.25));
      push(spark('sp1', f, BUTTON_F, M0(0.12, 1.85, -0.4), 0.4));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -40, el: 28, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a9ad0', hor: '#f0d4a8', hemiSky: '#e8d4c0', hemiGnd: '#b89060', hemiI: 1.2, fog: [80, 600], card: [1, 0.98, 0.93], sat: 1.1, gain: 1.02, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.9, 0.75], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4e6cc', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.96, 0.9], sat: 1.06, gain: 1.02, sunDisc: 0 },
  hall: { az: -30, el: 60, sun: [1.0, 0.95, 0.85], sunI: 1.5, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f0ecf4', hemiGnd: '#b8a078', hemiI: 1.6, fog: [60, 400], card: [1, 0.99, 0.96], sat: 1.08, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
