// "The Potsdam Giants" (Prussia, 1713-1740) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 835;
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
export const STREET = [0, 0, 0], MEASURE = [-0.9, 0, -4], PALACE = [-10, 0, -150];
export const PARADE = [60, 0, 0], BOARD = [0.9, 0, -0.9], WED = [75, 0, -10];
export const ROOM = [-60, 0, 0], BED = [-1.6, 0, -3.6];
export const GS = 1.22; // giants' card scale

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 122, light: 'day' },
  { id: 'prussia', a: 122, b: 198, light: 'day' },
  { id: 'king', a: 198, b: 320, light: 'day' },
  { id: 'buy', a: 320, b: 390, light: 'day' },
  { id: 'grab', a: 390, b: 458, light: 'day' },
  { id: 'wed', a: 458, b: 585, light: 'day' },
  { id: 'bed', a: 585, b: 686, light: 'golden' },
  { id: 'pay', a: 686, b: 742, light: 'day' },
  { id: 'never', a: 742, b: 835, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[119, 6], [582, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const CLAMP_F = 84, POOF_F = 100, HAND_F = 356, KID_F = 532, STAMP_F = 797;
export const KICKS = [[POOF_F, 0.7], [CLAMP_F, 0.3], [KID_F, 0.4], [STAMP_F, 0.9]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const St = at(STREET), Ms = at(MEASURE), Pa = at(PARADE), We = at(WED), Ro = at(ROOM);
const kingZ = (f) => lerp(1.2, -2.4, sstep((f - 204) / 104));
const grabX = (f) => lerp(-2.4, 2.4, (f - 390) / 68);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = orbit(creep(C(Ms(0.35, 1.7, 5.4), Ms(0.3, 1.6, 0), 46, 0), 0.0015 * f), -8 + 12 * sstep(f / 122)); break;
    case 'prussia': c = glide(C(St(3, 3.6, 9), St(-4, 7, -150), 44, -1), C(St(1.5, 16, 5), St(-9, 24, -150), 40, 1), sstep(t)); break;
    case 'king': { const kz = kingZ(f); c = C(Pa(-1.7, 1.25, kz + 4.2), Pa(0.15, 1.75, kz - 1.2), 48, -2 + 3 * sstep(t)); break; }
    case 'buy': c = orbit(creep(C(St(0.1, 1.7, -14.6), St(0.05, 1.6, -20.2), 44, 0), 0.0015 * (f - 320)), -7 + 13 * sstep(t)); break;
    case 'grab': { const gx = grabX(f); c = C(St(gx * 0.75, 1.7, -20 + 6.6), St(gx * 0.85, 1.45, -20), 46, 1.5 * Math.sin(f * 0.1)); break; }
    case 'wed': {
      const a = C(We(0, 1.9, 4.4), We(0, 1.9, -0.6), 44, 0), b = C(We(0.1, 1.5, 5.4), We(0, 1.2, -0.2), 46, 1);
      c = glide(a, b, sstep((f - 520) / 30)); c = creep(c, 0.001 * (f - 458)); break;
    }
    case 'bed': c = creep(C(Ro(-0.2, 1.8, 3.0), Ro(-0.7, 1.3, -2.8), 50, 0), 0.0016 * (f - 585)); c = orbit(c, -5 + 8 * sstep(t)); break;
    case 'pay': c = creep(C(Pa(-0.4, 1.6, 5.2), Pa(-0.3, 1.9, 0), 46, 0), 0.003 * (f - 686)); c = orbit(c, 6 - 10 * sstep(t)); break;
    case 'never': {
      c = glide(C(Pa(-0.6, 1.7, 4.8), Pa(0.2, 1.9, -1.6), 46, 0), C(Pa(0.1, 2.0, 4.2), Pa(0.55, 2.0, -1.6), 44, 0), sstep((f - 742) / 50));
      if (f >= STAMP_F) c = creep(c, 0.1 * easeOut((f - STAMP_F) / 9));
      c.roll += f >= STAMP_F ? 2.5 * easeOut((f - STAMP_F) / 10) : 0; break;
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
    case 'hook': return [7, dist(Ms(0.45, 1.9, 0.1))];
    case 'buy': return [7, dist(St(0, 1.8, -20.1))];
    case 'wed': return [7, dist(We(0, 1.9, -0.6))];
    case 'bed': return [6, dist(Ro(BED[0], 1.4, BED[2]))];
    case 'pay': return [7, dist(Pa(0.2, 1.9, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const id = shotAt(f).id; return id === 'hook' ? MEASURE : ['buy', 'grab'].includes(id) ? St(0, 0, -20) : id === 'prussia' ? St(0, 0, -10) : id === 'wed' ? WED : id === 'bed' ? ROOM : PARADE; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const GI = ['giant1', 'giant2', 'giant3', 'giant4'];
const marcher = (f, id, who, pos, seed, expr = 'stern', opts = {}, extra = {}) => P(id, who, pos, { mode: 'march', phase: q1((f / 22 + (seed % 2) * 0.5) % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 2 * idle(f, seed), ...opts }, { scale: GS, ...extra });
const stander = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const gone = f >= POOF_F + 4;
      if (!gone) {
        const caught = f >= CLAMP_F;
        push(stander(f, 'tall', 'civg', Ms(0.5, 0, 0.1), 5, caught ? 'shock' : 'grin', { headTilt: caught ? 6 * Math.sin(f * 0.9) : 2 * idle(f, 1) }, { scale: GS, roll: caught ? 0.03 * Math.sin(f * 1.3) : 0 }));
        const k = easeOut((f - 70) / 14);
        if (f >= 70) {
          push(stander(f, 'ra', 'rec1', Ms(lerp(-1.2, -0.05, k), 0, 0.45), 11, 'sly', { point: caught ? 0.9 : undefined }));
          push(stander(f, 'rb', 'rec2', Ms(lerp(2.2, 1.05, k), 0, 0.5), 13, 'sly', { point: caught ? 0.9 : undefined }, { flip: true }));
        }
      }
      push(stander(f, 'kg', 'king', Ms(-1.25, 0, -2.6), 3, 'grin', { point: q1(0.7 + 0.2 * Math.sin(f * 0.2)) }, { scale: 0.95 }));
      if (f >= POOF_F && f < POOF_F + 20) [[0.5, 0.1], [-0.05, 0.45], [1.05, 0.5]].forEach(([x, z], i) => push(FX('pf' + i, 'smoke', Ms(x, 1.3, z + 0.2), q1((f - POOF_F) / 20), 2.0, { seed: i + 2 })));
      if (gone) push(FX('qm', 'question', Ms(-1.05, 2.7 + 0.05 * Math.sin(f * 0.2), -2.4), q1(((f - POOF_F) / 30) % 1), 0.6 * Math.min(1, back((f - POOF_F - 4) / 8))));
      break;
    }
    case 'prussia': {
      for (let i = 0; i < 8; i++) { const r = Math.floor(i / 2), sd = i % 2 ? 1 : -1; push(marcher(f, 'pm' + i, GI[i % 4], St(sd * 0.8, 0, -4 - r * 1.8 - 0.035 * (f - 122)), 20 + i)); }
      push(FX('wd', 'wind', St(2, 8, -20), q1(((f - 122) / 40) % 1), 3.0));
      break;
    }
    case 'king': {
      for (let i = 0; i < 4; i++) push(stander(f, 'kg' + i, GI[i], Pa(0.75, 0, -i * 1.6), 30 + i, 'stern', { headTilt: 1.5 * idle(f, i) }, { scale: GS }));
      const kz = kingZ(f), walking = f > 204 && f < 308;
      push(P('king', 'king', Pa(-0.25, 0, kz), { mode: walking ? 'stroll' : 'stand', phase: q1((f / 18) % 1), expr: f < 240 ? 'smile' : 'grin', seed: 3, blink: blinkAt(f, 3), headTilt: -7 + 2 * Math.sin(f * 0.15), point: f > 260 ? q1(0.6 + 0.3 * Math.sin(f * 0.25)) : undefined }, { scale: 0.95 }));
      break;
    }
    case 'buy': {
      const given = f >= HAND_F;
      push(stander(f, 'rc', 'rec1', St(-0.6, 0, -20), 11, given ? 'grin' : 'sly', { point: given ? undefined : 0.5, bag: !given }));
      push(stander(f, 'gb', 'civg2', St(0.65, 0, -20.3), 7, given ? 'grin' : 'nervous', { point: given ? 0.5 : undefined, bag: given, headTilt: given ? 5 * Math.sin((f - HAND_F) * 0.3) : 3 * idle(f, 2) }, { scale: GS, flip: true }));
      if (f >= HAND_F && f < HAND_F + 16) push(FX('st', 'stars', St(0.05, 1.7, -19.9), q1((f - HAND_F) / 16), 0.9));
      break;
    }
    case 'grab': {
      const gx = grabX(f), ph = q1((f / 9) % 1);
      push(P('ra', 'rec1', St(gx - 0.95, 0, -20), { mode: 'march', phase: ph, expr: 'grin', seed: 11, blink: blinkAt(f, 11), headTilt: 3 * Math.sin(f * 0.4), cheer: 0.3 }));
      push(P('rb', 'rec2', St(gx + 0.95, 0, -20.05), { mode: 'march', phase: q1((ph + 0.5) % 1), expr: 'grin', seed: 13, blink: blinkAt(f, 13), headTilt: 3 * Math.sin(f * 0.4 + 1), cheer: 0.3 }));
      push(P('cg', 'civg', St(gx - 1.45, 1.45 + 0.04 * Math.sin(f * 0.8), -20.25), { mode: 'fall', expr: 'shock', seed: 5, blink: 0, headTilt: 5 * Math.sin(f * 0.7) }, { scale: GS, roll: -Math.PI / 2, noBlob: true }));
      break;
    }
    case 'wed': {
      push(stander(f, 'gr', 'groom', We(-0.6, 0, -0.6), 41, f < 500 ? 'nervous' : 'smile', {}, { scale: 1.2 }));
      push(stander(f, 'br', 'bride', We(0.6, 0, -0.7), 43, 'smile_closed', {}, { scale: 1.15, flip: true }));
      push(stander(f, 'kw', 'king', We(-1.55, 0, 0.5), 3, f < KID_F ? 'laugh' : 'grin', { cheer: q1(0.5 + 0.5 * Math.sin(f * 0.3)) }, { scale: 0.95 }));
      for (let i = 0; i < 4; i++) { const ph = ((f - 466) / 50 + i * 0.25) % 1; if (f > 466) push(FX('ht' + i, 'heart', We(-0.1 + 0.3 * Math.sin(f * 0.07 + i * 2), 2.4 + 1.3 * ph, -0.5), 0, 0.35 * Math.min(1, back((f - 466 - i * 6) / 10)) * (1 - ph * 0.5))); }
      if (f >= KID_F) push(stander(f, 'kid', 'kidg', We(0.05, 0, 0.35), 45, 'grin', { headTilt: 4 * Math.sin(f * 0.3), salute: q1(Math.min(1, back((f - KID_F - 6) / 10))) }, { scale: 1.05 }));
      if (f >= KID_F - 2 && f < KID_F + 16) push(FX('kp', 'smoke', We(0.05, 0.8, 0.5), q1((f - KID_F + 2) / 18), 1.6, { seed: 7 }));
      break;
    }
    case 'bed': {
      const happy = f >= 618;
      push(P('kb', 'kingbed', Ro(BED[0], 0.63, BED[2] - 0.55), { mode: 'sit', expr: happy ? 'grin' : 'pained', seed: 3, blink: blinkAt(f, 3), headTilt: happy ? 4 * Math.sin(f * 0.25) : -4, cheer: happy ? q1(0.4 + 0.3 * Math.sin(f * 0.3)) : undefined }, { scale: 0.95, noBlob: true }));
      for (let i = 0; i < 3; i++) push(marcher(f, 'bm' + i, GI[i], Ro(0.35, 0, -4.4 + 0.03 * (f - 585) - i * 1.7), 50 + i, 'stern', {}, { scale: 1.12 }));
      break;
    }
    case 'pay': {
      push(stander(f, 'pg', 'groom', Pa(0.25, 0, -0.2), 41, f < 700 ? 'smile' : 'laugh', { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.35)) }, { scale: GS }));
      push(stander(f, 'pk', 'king', Pa(-0.95, 0, 0.3), 3, 'smile', { point: q1(0.7 + 0.2 * Math.sin(f * 0.4)) }, { scale: 0.95 }));
      for (let i = 0; i < 12; i++) { const ph = ((f - 686) / 26 + R(i)) % 1; push(FX('cn' + i, 'coin', Pa(-0.5 + 1.4 * R(i * 3), 3.4 - 3.2 * ph, -0.1 + 0.4 * R(i * 5)), 0, 0.22, { rot: q1((f / 12 + R(i)) % 1) })); }
      break;
    }
    case 'never': {
      const ex = ['whistle', 'neutral', 'whistle', 'dazed'];
      for (let i = 0; i < 4; i++) push(stander(f, 'ng' + i, GI[i], Pa(-0.35 + i * 0.05, 0, -0.2 - i * 1.4), 60 + i, f < 770 ? 'stern' : ex[i], { headTilt: f < 770 ? 1.5 * idle(f, i) : 6 * Math.sin(f * 0.05 + i) }, { scale: GS }));
      push(FX('bd', 'count', Pa(BOARD[0], 1.95, BOARD[2]), 0, 1.4, { k: f >= STAMP_F ? q1(clamp((f - STAMP_F) / 6)) : 0 }));
      if (f >= STAMP_F && f < STAMP_F + 14) push(FX('ss', 'stars', Pa(BOARD[0], 3.0, BOARD[2] + 0.2), q1((f - STAMP_F) / 14), 1.1));

      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 32, sun: [1.0, 0.82, 0.58], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.2, fog: [60, 500], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
