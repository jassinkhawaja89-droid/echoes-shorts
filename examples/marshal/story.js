// "William Marshal and the pike" (History of William Marshal, c. 1170s) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 837;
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
export const TOURN = [0, 0, 0], TENTS = [60, 0, 0], FORGE = [120, 0, 0];
export const ANVIL = [FORGE[0] + 0.3, 0, FORGE[2] - 0.6];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 125, light: 'forge' },
  { id: 'tourney', a: 125, b: 212, light: 'day' },
  { id: 'bash', a: 212, b: 340, light: 'day' },
  { id: 'prize', a: 340, b: 460, light: 'gold' },
  { id: 'vanish', a: 460, b: 552, light: 'gold' },
  { id: 'found', a: 552, b: 618, light: 'forge' },
  { id: 'anvil', a: 618, b: 670, light: 'forge' },
  { id: 'hammer', a: 670, b: 748, light: 'forge' },
  { id: 'fish', a: 748, b: 837, light: 'forge' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const BASH = [258, 286, 314], PASS = [382, 421], QF = 505, PEEK = 566, POP = 728, BUTTON_F = 808;
export const HITS_HOOK = [30, 52, 74, 96, 118], HITS_ANV = [652], HITS_HAM = [690, 709, 727];
export const FLASH = [[125, 5], [340, 5], [552, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[BASH[0], 0.35], [BASH[1], 0.4], [BASH[2], 0.6], [PEEK, 0.3], [HITS_HAM[0], 0.3], [HITS_HAM[1], 0.3], [POP, 0.7], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
/** hammer height 0 (struck) .. 1 (raised) around a list of hit frames */
export const hamAt = (f, hits) => {
  let v = 0.15;
  for (const h of hits) { const d = h - f;
    if (d >= 3 && d < 13) v = Math.max(v, 0.15 + 0.85 * sstep((13 - d) / 9));
    else if (d >= 0 && d < 3) v = Math.max(v, (d / 3));
    else if (d < 0 && d > -4) v = Math.max(v, 0.0); }
  return v;
};
const dentAt = (f) => (f < BASH[0] ? 0 : f < BASH[1] ? 0.35 : f < BASH[2] ? 0.65 : 1);
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [TOURN[0] + x, y, TOURN[2] + z];
const N0 = (x, y, z) => [TENTS[0] + x, y, TENTS[2] + z];
const F0 = (x, y, z) => [FORGE[0] + x, y, FORGE[2] + z];
const passX = (f) => (f < PASS[0] ? -1.5 : f < PASS[1] ? lerp(-1.5, 0, sstep((f - PASS[0]) / 14)) : lerp(0, 1.5, sstep((f - PASS[1]) / 14)));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(F0(0.1, 1.4, 3.9), F0(0.15, 1.0, -0.8), 48, -2), C(F0(0.1, 1.25, 3.2), F0(0.15, 1.0, -0.8), 46, 1), sstep(t)); break;
    case 'tourney': c = glide(C(T0(-1.5, 2.6, 8.5), T0(0, 1.2, 0), 50, -1), C(T0(1.2, 2.0, 7.2), T0(0.3, 1.3, 0), 48, 1), sstep(t)); break;
    case 'bash': c = glide(C(T0(0.6, 1.5, 4.6), T0(0.0, 1.5, 0), 46, 1), C(T0(0.3, 1.7, 3.6), T0(0.1, 1.8, 0), 42, -1), sstep(t)); break;
    case 'prize': { const x = passX(f); c = glide(C(N0(x + 0.2, 1.6, 4.4), N0(x, 1.55, 0), 44, -1), C(N0(x + 0.3, 1.6, 4.2), N0(x, 1.6, 0), 44, 1), sstep(t)); break; }
    case 'vanish': c = glide(C(N0(-0.8, 1.7, 5.4), N0(-1.6, 1.5, -1.6), 48, 1), C(N0(-1.0, 1.9, 4.6), N0(-1.8, 1.8, -1.6), 46, -1), sstep(t)); break;
    case 'found': c = glide(C(F0(1.2, 1.6, -0.8), F0(1.0, 1.6, 4.6), 46, -1), C(F0(1.1, 1.6, 0.2), F0(1.0, 1.7, 4.6), 44, 1), sstep(t)); break;
    case 'anvil': c = glide(C(F0(0.0, 1.1, 2.6), F0(0.1, 0.95, -0.8), 46, 1), C(F0(0.05, 1.05, 2.2), F0(0.1, 1.0, -0.8), 44, -1), sstep(t)); break;
    case 'hammer': c = glide(C(F0(0.5, 1.2, 2.4), F0(0.1, 1.0, -0.6), 46, -1), C(F0(0.35, 1.3, 2.9), F0(0.1, 1.3, -0.6), 50, 1), sstep(t)); break;
    case 'fish': {
      c = glide(C(F0(-0.6, 1.5, 4.4), F0(-0.7, 1.4, 0.2), 48, -1), C(F0(-0.65, 1.55, 3.8), F0(-0.7, 1.5, 0.2), 46, 1), sstep(t));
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
    case 'bash': return [5, dist(T0(0, 1.6, 0))];
    case 'prize': return [4, dist(N0(passX(f), 1.5, 0))];
    case 'anvil': return [4, dist(F0(0, 0.9, -0.8))];
    case 'fish': return [4, dist(F0(-0.75, 1.5, 0.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; return s === 'tourney' || s === 'bash' ? T0(0, 0, 0) : s === 'prize' || s === 'vanish' ? N0(0, 0, 0) : F0(0, 0, 0); };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
let FF = 0;
const man = (id, who, pos, sd, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed: sd, blink: blinkAt(FF, sd), headTilt: 3 * idle(FF, sd), ...o }, x);
const pop = (f, t0, d = 9) => q1(back(clamp((f - t0) / d)));
const burst = (id, f, t0, pos, s = 0.6) => (f >= t0 && f < t0 + 16 ? FX(id, 'stars', pos, q1((f - t0) / 16), s) : null);
const spark = (id, f, t0, pos, s = 0.35) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), s) : null);
const banner = (id, kind, f, pos, s = 1.3) => FX(id, 'banner', [pos[0], s, pos[2]], 0, s, { o: { kind, ph: q1(((f / 24) + (kind === 'mod' ? 0 : 0.4)) % 1) } });
const lastHit = (f, hits) => { let h = -99; for (const x of hits) if (f >= x) h = x; return h; };
// Marshal leaning with his head on the anvil (card rolled so the head rests on the anvil face)
const LEAN = 0.92;
const leaning = (f, nohelm) => man('wm', 'marshal', F0(0.3 - 1.12, 0, -1.05), 11, { expr: nohelm ? 'dazed' : 'neutral', dent: 1, nohelm: nohelm ? true : undefined, headTilt: 0 }, { roll: -LEAN });
const smith = (f, hits) => man('sm', 'smith', F0(0.82, 0, -1.2), 21, { expr: 'stern', ham: q1(hamAt(f, hits)) }, { flip: true });
const clangs = (f, hits, A, base = F0(0.35, 1.15, -0.4)) => { const h = lastHit(f, hits); if (h > 0 && f < h + 9) A.push(FX('cl', 'word', base, pop(f, h, 5), 0.8, { o: { txt: 'CLANG!' } })); if (h > 0 && f < h + 10) A.push(FX('sk', 'spark', [base[0] - 0.1, 0.75, base[2] + 0.1], q1((f - h) / 10), 0.4)); };

export const actorsAt = (f) => {
  FF = f;
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(leaning(f, false)); A.push(smith(f, HITS_HOOK)); clangs(f, HITS_HOOK, A, F0(0.2, 1.55, -0.3));
      if (f >= 60) A.push(man('du', 'duke', F0(-1.25, 0, -2.0), 31, { expr: 'shock', fish: true, wig: q1((f / 10) % 1) }));
      break;
    }
    case 'tourney': {
      const sides = [['knightR', -1], ['knightB', 1]];
      let k = 0;
      for (const [who, sd] of sides) for (let i = 0; i < 3; i++) { const id = 'k' + k, ph = (f + k * 7) / 14;
        A.push(man(id, who, T0(sd * (0.55 + i * 0.9) + 0.05 * Math.sin(f * 0.2 + k), 0, 0.6 - i * 1.1), 40 + k, { expr: 'neutral', swing: q1(0.5 + 0.5 * Math.sin(ph * 6.28)), shieldL: true }, { flip: sd < 0 }));
        if ((Math.floor(ph) + k) % 3 === 0 && (ph % 1) > 0.5) push(FX('pf' + k, 'puff', T0(sd * (0.3 + i * 0.9), 1.5, 0.8 - i * 1.1), q1(((ph % 1) - 0.5) * 2), 0.6)); k++; }
      push(banner('b1', 'mod', f, T0(-4.2, 0, -2.6))); push(banner('b2', 'bol', f, T0(4.0, 0, -2.8)));
      push(burst('st', f, 170, T0(0, 2.2, 0.8), 0.7));
      break;
    }
    case 'bash': {
      const d = dentAt(f), h = lastHit(f, BASH);
      A.push(man('wm', 'marshal', T0(0.15, 0, 0), 11, { expr: 'neutral', dent: d, swing: q1(0.5 + 0.45 * Math.sin(f * 0.3)), headTilt: h > 0 && f < h + 8 ? -8 * Math.sin((f - h) * 0.8) : 2 * idle(f, 11) }));
      const sw = q1(1 - Math.min(...BASH.map((x) => { const dd = x - f; return dd >= 0 && dd < 10 ? 1 - dd / 10 : 1; })) * 0 + Math.max(0.2, ...BASH.map((x) => { const dd = x - f; return dd >= 3 && dd < 12 ? sstep((12 - dd) / 9) : 0; })));
      A.push(man('kr', 'knightR', T0(-0.75, 0, -0.35), 41, { expr: 'neutral', swing: sw, shieldL: true }, { flip: true }));
      A.push(man('kb', 'knightB', T0(1.3, 0, -1.2), 42, { expr: 'neutral', swing: q1(0.5 + 0.5 * Math.sin(f * 0.25 + 2)), shieldL: true }));
      for (const x of BASH) push(burst('st' + x, f, x, T0(0.15, 2.35, 0.1), 0.6));
      if (f >= BASH[2]) push(FX('cl', 'word', T0(-0.3, 2.5, 0.4), pop(f, BASH[2], 6), 0.9, { o: { txt: 'CLANG!' } }));
      push(banner('b1', 'mod', f, T0(-2.6, 0, -2.6)));
      break;
    }
    case 'prize': {
      const holder = f < PASS[0] ? 0 : f < PASS[1] ? 1 : 2;
      [['du', 'duke', -1.5, 31], ['co', 'count', 0, 32], ['lo', 'lord', 1.5, 33]].forEach(([id, who, x, sd], i) => {
        const has = holder === i;
        A.push(man(id, who, N0(x, 0, -0.3 - (i % 2) * 0.3), sd, { expr: has ? 'grin' : i < holder ? 'smile' : 'sly', fish: has ? true : undefined, wig: q1((f / 9) % 1), point: !has && i < holder ? 0.6 : undefined }, { flip: i > holder }));
        if (i > 0 && f >= PASS[i - 1] && f < PASS[i - 1] + 12) push(FX('pf' + i, 'puff', N0(x - 0.5, 1.3, 0.2), q1((f - PASS[i - 1]) / 12), 0.6));
      });
      push(banner('b1', 'mod', f, N0(-3.6, 0, -1.6)));
      break;
    }
    case 'vanish': {
      [['du', 'duke', -2.4, 31], ['co', 'count', -1.2, 32], ['lo', 'lord', 0.0, 33]].forEach(([id, who, x, sd], i) => {
        A.push(man(id, who, N0(x, 0, -0.2 - i * 0.2), sd, { expr: f >= QF ? 'shock' : 'smile', brow: f >= 470 ? true : undefined, fish: i === 2 ? true : undefined, wig: q1((f / 9) % 1), headTilt: 8 * Math.sin(f * 0.12 + i) }, { flip: i % 2 === 0 }));
      });
      if (f >= QF) push(FX('q1', 'q', N0(-1.9, 2.6, -0.1), pop(f, QF), 0.6));
      if (f >= QF + 8) push(FX('q2', 'q', N0(-0.5, 2.7, -0.2), pop(f, QF + 8), 0.55));
      break;
    }
    case 'found': {
      const k = sstep((f - 556) / 12);
      [['du', 'duke', 0.55, 31], ['co', 'count', 1.0, 32], ['lo', 'lord', 1.5, 33]].forEach(([id, who, x, sd], i) =>
        A.push(man(id, who, F0(x, 0, 4.9 + 0.5 * (1 - k) + i * 0.08), sd, { expr: f >= PEEK ? 'shock' : 'neutral', fish: i === 2 ? true : undefined, headTilt: 6 * Math.sin(f * 0.2 + i) })));
      A.push(leaning(f, false)); A.push(smith(f, []));
      break;
    }
    case 'anvil': {
      A.push(leaning(f, false)); A.push(smith(f, HITS_ANV)); clangs(f, HITS_ANV, A);
      break;
    }
    case 'hammer': {
      const off = f >= POP;
      A.push(leaning(f, off)); A.push(smith(f, HITS_HAM)); if (!off) clangs(f, HITS_HAM, A);
      if (off && f < POP + 20) { const k = (f - POP) / 20; push(FX('hf', 'helm', F0(-0.3 - 1.2 * k, 1.0 + 1.6 * k - 1.8 * k * k, -0.3), 0, 0.55, { rotZ: 5 * k, o: { dent: 1 } })); }
      if (off) push(burst('sb', f, POP, F0(-0.35, 1.2, -0.3), 0.6));
      if (off) push(FX('pf', 'puff', F0(-0.35, 1.0, -0.3), q1(clamp((f - POP) / 10)), 0.5));
      break;
    }
    case 'fish': {
      const b = f >= BUTTON_F;
      A.push(man('wm', 'marshal', F0(-0.75, 0, 0.6), 11, { expr: b ? 'grin' : 'dazed', nohelm: true, bump: true, fish: true, wig: q1((f / 8) % 1), headTilt: 6 * Math.sin(f * 0.15) }));
      A.push(man('du', 'duke', F0(-1.7, 0, -0.3), 31, { expr: 'laugh', cheer: q1(0.6 + 0.4 * Math.sin(f * 0.35)) }, { flip: false }));
      A.push(man('co', 'count', F0(0.35, 0, -0.1), 32, { expr: 'grin', cheer: q1(0.6 + 0.4 * Math.sin(f * 0.35 + 1)) }, { flip: true }));
      push(FX('ds', 'stars', F0(-0.75, 2.35, 0.7), q1(((f - 748) / 20) % 1), 0.55));
      push(spark('sp0', f, BUTTON_F, F0(-1.2, 1.3, 0.8), 0.4)); push(spark('sp1', f, BUTTON_F + 4, F0(-0.25, 1.5, 0.8), 0.3));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -40, el: 28, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a9ad0', hor: '#f0d4a8', hemiSky: '#e8d4c0', hemiGnd: '#b89060', hemiI: 1.2, fog: [80, 600], card: [1, 0.98, 0.93], sat: 1.1, gain: 1.02, sunDisc: 0 },
  forge: { az: -50, el: 40, sun: [1.0, 0.7, 0.45], sunI: 1.2, sky: '#8a7a6a', hor: '#a88a6a', hemiSky: '#f0b888', hemiGnd: '#6a4a3a', hemiI: 1.5, fog: [60, 400], card: [1, 0.9, 0.8], sat: 1.12, gain: 1.04, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
