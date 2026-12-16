// "Augustus and the broken cup" (Vedius Pollio, Seneca De Ira 3.40, Cassius Dio 54.23) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 883;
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
export const POND = [0, 0, -4];          // fishpond centre, water x -3..3, z -5.6..-2.4, y 0.22
export const TABLE = [2.6, 0, 1.4];      // dining table centre (2.4 x 0.8, top 0.78)
export const BENCH = [1.9, 3.3];         // bench x positions, benches at z = TABLE.z - 1.25
const SEAT_Z = 0.5, TOP = 0.78, WATER = 0.22;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 112, light: 'day' },
  { id: 'villa', a: 112, b: 264, light: 'day' },
  { id: 'drop', a: 264, b: 360, light: 'day' },
  { id: 'roar', a: 360, b: 455, light: 'day' },
  { id: 'feet', a: 455, b: 540, light: 'day' },
  { id: 'bring', a: 540, b: 636, light: 'gold' },
  { id: 'smash', a: 636, b: 697, light: 'gold' },
  { id: 'cant', a: 697, b: 770, light: 'gold' },
  { id: 'twist', a: 770, b: 883, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[110, 5], [358, 5], [634, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
// cue frames (also used by audio.py)
export const HOOK_DROP = 40, HOOK_CRASH = 66, SLIP = 308, CRASH = 334, ROAR = 372, EELS = 384, KNEEL = 470, BRING = 552, CUPS0 = 584, SMASH0 = 640, SHRUG = 712, FREE = 776, HUNGRY = 820, BUTTON_F = 858;
export const NCUPS = 7, SMASH_DT = 7;
export const KICKS = [[HOOK_CRASH, 0.5], [CRASH, 0.7], [ROAR, 0.6], ...Array.from({ length: NCUPS }, (_, i) => [SMASH0 + i * SMASH_DT, 0.35]), [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const TX = TABLE[0], TZ = TABLE[2];
const SERV_HOOK = [-1.4, 0, 2.2];
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([-1.1, 1.4, 6.0], [-1.4, 0.85, 2.2], 40, -1), C([-1.25, 1.3, 5.3], [-1.4, 0.8, 2.2], 40, 1), sstep(t));
    case 'villa': return glide(C([-3.5, 6.5, 9.5], [0, 0.6, -3.5], 44, 0), C([1.5, 1.7, 5.4], [TX, 1.05, SEAT_Z], 42, -1), sstep((f - 114) / 130));
    case 'drop': return glide(C([0.3, 1.5, 6.2], [0.6, 0.9, 1.8], 42, 1), C([0.6, 1.35, 5.6], [0.8, 0.8, 1.9], 42, -1), sstep(t));
    case 'roar': return glide(C([1.7, 1.9, 4.8], [0.4, 1.0, -1.2], 44, -1), C([1.5, 1.8, 4.3], [0.4, 1.0, -1.0], 44, 1), sstep(t));
    case 'feet': return glide(C([-0.1, 1.2, 4.2], [0.35, 0.85, 0.6], 40, 1), C([0.2, 1.05, 3.8], [0.35, 0.8, 0.6], 40, -1), sstep(t));
    case 'bring': return glide(C([TX - 0.3, 1.9, 5.8], [TX, 1.05, 0.9], 42, -1), C([TX + 0.2, 1.7, 5.2], [TX, 1.0, 1.0], 42, 1), sstep(t));
    case 'smash': return glide(C([TX + 0.5, 1.5, 4.4], [TX, 0.95, 1.2], 42, 1), C([TX + 0.1, 1.4, 4.0], [TX, 0.95, 1.2], 42, -1), sstep(t));
    case 'cant': return glide(C([3.6, 1.5, 4.4], [3.3, 1.1, SEAT_Z], 40, -1), C([3.45, 1.45, 3.7], [3.3, 1.15, SEAT_Z], 40, 1), sstep(t));
    case 'twist': { const a = C([-0.6, 1.5, 5.4], [-0.6, 1.0, 0.8], 42, 0), b = C([0.2, 1.6, 1.2], [0.3, 0.5, -3.0], 42, 0);
      let c = glide(a, b, sstep((f - HUNGRY + 22) / 26)); if (f >= BUTTON_F) c = { ...c, roll: 2.2 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'hook': return [7, dist([-1.4, 1.0, 2.2])];
    case 'feet': return [6, dist([0.3, 0.9, 0.6])];
    case 'cant': return [6, dist([3.3, 1.2, SEAT_Z])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ villa: [0, 0, -2], roar: [1, 0, -1.5], twist: [0, 0, -1.5] }[shotAt(f).id] || [TX, 0, TZ]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const sitter = (f, id, who, x, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, [x, 0.42, SEAT_Z], { mode: 'sit', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, { noBlob: true, ...extra });
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const shards = (f, id, pos, t0, size = 0.6) => (f >= t0 && f < t0 + 18 ? FX(id, 'shards', pos, q1((f - t0) / 18), size) : null);
// goblet card standing on a surface at y (base), width 0.2 m
const CW = 0.2, CH = CW * 300 / 240;
const cup = (id, x, y, z, spin = 0, extra = {}) => FX(id, 'cup', [x, y + CH * 0.4, z], 0, CW, { o: { spin: q1(spin) }, ...extra });
// eel rising out of the pond (card base at the water line)
const EW = 0.75, EH = EW * 500 / 300;
const eel = (f, id, x, z, up, o = {}) => (up > 0.02 ? FX(id, 'eel', [x, WATER + EH * 0.44, z], 0, EW, { o: { up: q1(up), wig: q1((f / 30 + x) % 1), ...o } }) : null);
const speech = (id, pos, k, lines, tail = 'left', size = 1.0) => (k > 0 ? FX(id, 'speech', pos, q1(k), size, { o: { lines, tail } }) : null);
const CUPX = (i) => TX - 0.95 + i * (1.9 / (NCUPS - 1));

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const sh = f >= HOOK_DROP + 4, ok = f >= 86;
      push(stand(f, 'sv', 'slave', SERV_HOOK, 3, ok ? 'relief' : sh ? 'shock' : 'smile', { tray: f < HOOK_DROP ? 1 : 'empty' }));
      if (f >= HOOK_DROP && f < HOOK_CRASH) { const k = (f - HOOK_DROP) / (HOOK_CRASH - HOOK_DROP); push(cup('hc', SERV_HOOK[0] + 0.25 * k, lerp(1.08, 0.0, easeIn(k)) + 0.12 * Math.sin(k * Math.PI), SERV_HOOK[2] + 0.35, k * 5)); }
      push(shards(f, 'hs', [SERV_HOOK[0] + 0.25, 0.25, SERV_HOOK[2] + 0.4], HOOK_CRASH, 0.8), stars(f, 'hst', [SERV_HOOK[0] + 0.25, 0.3, SERV_HOOK[2] + 0.42], HOOK_CRASH, 0.7));
      push(spark(f, 'sp1', [SERV_HOOK[0] + 0.3, 1.7, SERV_HOOK[2] + 0.1], 90, 0.3), spark(f, 'sp2', [SERV_HOOK[0] - 0.35, 1.5, SERV_HOOK[2] + 0.1], 98, 0.25));
      break;
    }
    case 'villa': {
      push(sitter(f, 'aug', 'aug', BENCH[0], 11, 'smile', { headTilt: 4 * idle(f, 11) }));
      push(sitter(f, 'pol', 'pol', BENCH[1], 12, f % 90 < 45 ? 'laugh' : 'grin', { goblet: q1(0.5 + 0.4 * Math.sin(f * 0.12)) }));
      push(cup('c1', TX - 0.3, TOP, TZ + 0.05), cup('c2', TX + 0.35, TOP, TZ));
      push(walker(f, 'sv2', 'slave2', [lerp(-4.5, -2.2, (f - 112) / 152), 0, -0.9], 21, 'neutral', { tray: 2 }));
      push(stand(f, 'gu', 'guest', [4.6, 0, 0.2], 22, 'grin', { cheer: q1(0.3 + 0.2 * Math.sin(f * 0.2)) }, { flip: true }));
      break;
    }
    case 'drop': {
      const slip = f >= SLIP, x = lerp(-0.5, 0.35, sstep((f - 264) / 50));
      const shock = f >= SLIP + 3;
      push((f < 314 ? walker : stand)(f, 'sv', 'slave', [x, 0, 2.4], 3, shock ? 'shock' : 'neutral', { tray: slip ? 1 : 2, headTilt: shock ? 6 * Math.sin(f * 0.5) : 0 }));
      if (f >= SLIP && f < CRASH) { const k = (f - SLIP) / (CRASH - SLIP); push(cup('dc', x + 0.15 + 0.3 * k, 1.1 + 0.35 * Math.sin(k * Math.PI) - 1.1 * easeIn(k), 2.7, k * 7)); }
      push(shards(f, 'ds', [x + 0.45, 0.22, 2.75], CRASH, 0.9), stars(f, 'dst', [x + 0.45, 0.3, 2.78], CRASH, 0.8), FX('bg', 'bang', [x + 0.2, 1.95, 2.5], q1(clamp((f - CRASH) / 6)), 0.35));
      push(sitter(f, 'aug', 'aug', BENCH[0], 11, f >= CRASH ? 'shock' : 'smile'));
      push(sitter(f, 'pol', 'pol', BENCH[1], 12, f >= CRASH ? 'shock' : 'laugh', { goblet: f >= CRASH ? 0.2 : q1(0.5 + 0.3 * Math.sin(f * 0.12)) }));
      push(cup('c1', TX - 0.3, TOP, TZ + 0.05), cup('c2', TX + 0.35, TOP, TZ));
      break;
    }
    case 'roar': {
      const ang = f >= ROAR;
      push(stand(f, 'pol', 'pol', [0.9, 0, 0.1], 12, ang ? 'stern' : 'shock', ang ? { point: q1(back((f - ROAR) / 8)), headTilt: 5 * Math.sin((f - ROAR) * 0.5) * Math.exp(-(f - ROAR) / 25) } : {}, { flip: true }));
      push(stand(f, 'sv', 'slave', [-0.3, 0, 0.9], 3, 'nervous', { plead: q1(0.5 + 0.3 * Math.sin(f * 0.4)), headTilt: 4 * Math.sin(f * 0.6) }));
      push(speech('sb', [1.05, 2.55, 0.2], pop(f, ROAR, 452), ['TO THE', 'EELS!'], 'left', 1.0));
      for (let i = 0; i < 3; i++) { const up = sstep((f - EELS - i * 6) / 14) * (0.75 + 0.15 * i); push(eel(f, 'e' + i, -0.4 + i * 0.9, -2.75 - (i % 2) * 0.4, up, { snap: q1(Math.abs(Math.sin(f * 0.35 + i))) })); }
      break;
    }
    case 'feet': {
      const k = sstep((f - 455) / 18);
      const kneel = f >= KNEEL;
      push(stand(f, 'aug', 'aug', [0.65, 0, 0.3], 11, f < 500 ? 'neutral' : 'smile', { headTilt: -6 + 2 * idle(f, 11) }));
      push(kneel ? P('sv', 'slave', [lerp(-0.4, 0.0, k), 0, 0.9], { mode: 'sit', expr: 'pained', seed: 3, blink: blinkAt(f, 3), headTilt: 8 + 3 * Math.sin(f * 0.3), plead: q1(0.6 + 0.4 * Math.sin(f * 0.35)) })
        : walker(f, 'sv', 'slave', [lerp(-0.9, -0.4, (f - 455) / 15), 0, 0.9], 3, 'shock', { plead: 0.6 }));
      push(stand(f, 'pol', 'pol', [1.5, 0, -0.2], 12, 'stern', { point: 0.6 }, { flip: true }));
      push(puff(f, 'kp', [0.0, 0.15, 1.0], KNEEL, 0.5));
      break;
    }
    case 'bring': {
      const spk = f >= BRING;
      push(stand(f, 'aug', 'aug', [TX - 0.75, 0, SEAT_Z + 0.05], 11, spk ? 'grin' : 'smile', spk ? { point: q1(back((f - BRING) / 8)) } : {}));
      push(stand(f, 'pol', 'pol', [TX + 0.75, 0, SEAT_Z + 0.05], 12, f < BRING + 10 ? 'neutral' : 'nervous', { headTilt: 4 * idle(f, 12) }, { flip: true }));
      push(speech('sb', [TX - 0.35, 2.35, SEAT_Z + 0.15], pop(f, BRING, 616), ['BRING EVERY', 'CUP!'], 'left', 1.05));
      for (let i = 0; i < NCUPS; i++) { const t0 = CUPS0 + i * 6, k = f < t0 ? 0 : back((f - t0) / 7); if (k > 0) push(cup('k' + i, CUPX(i), TOP + 0.25 * (1 - clamp((f - t0) / 7)), TZ + 0.05 * (i % 2), 0, {})); push(spark(f, 'ks' + i, [CUPX(i), TOP + 0.35, TZ + 0.15], t0, 0.18)); }
      push(walker(f, 'sv2', 'slave2', [lerp(4.4, 3.9, (f - 540) / 96), 0, 2.0], 21, 'nervous', { tray: 3 }, { flip: true }));
      break;
    }
    case 'smash': {
      push(stand(f, 'aug', 'aug', [TX - 0.75, 0, SEAT_Z + 0.05], 11, 'laugh', { point: q1(0.7 + 0.3 * Math.sin(f * 0.5)) }));
      push(stand(f, 'pol', 'pol', [TX + 0.75, 0, SEAT_Z + 0.05], 12, 'shock', { headTilt: 6 * Math.sin(f * 0.6) }, { flip: true }));
      for (let i = 0; i < NCUPS; i++) { const tb = SMASH0 + i * SMASH_DT, z = TZ + 0.05 * (i % 2);
        if (f < tb) { const hop = f > tb - 5 ? (f - tb + 5) / 5 : 0; push(cup('k' + i, CUPX(i), TOP + 0.18 * Math.sin(hop * Math.PI * 0.5), z, hop * 0.6)); }
        push(shards(f, 'ss' + i, [CUPX(i), TOP + 0.2, z + 0.1], tb, 0.55), puff(f, 'sp' + i, [CUPX(i), TOP + 0.15, z + 0.12], tb, 0.35)); }
      break;
    }
    case 'cant': {
      const sh = f >= SHRUG;
      push(stand(f, 'pol', 'pol', [3.3, 0, SEAT_Z + 0.05], 12, sh ? 'pained' : 'nervous', sh ? { shrug: q1(back((f - SHRUG) / 8)), headTilt: -5 } : { headTilt: 4 * idle(f, 12) }));
      push(stand(f, 'aug', 'aug', [TX - 0.75, 0, SEAT_Z + 0.05], 11, 'smile', {}));
      push(stand(f, 'sv', 'slave', [3.95, 0, 1.0], 3, f < 735 ? 'nervous' : 'relief', {}, { flip: true }));
      push(FX('q', 'bang', [3.3, 2.15, SEAT_Z + 0.1], q1(clamp((f - SHRUG - 6) / 6)), 0.28));
      break;
    }
    case 'twist': {
      const x = lerp(-1.6, 1.4, (f - 770) / 70);
      if (f < HUNGRY + 4) push(walker(f, 'sv', 'slave', [x, 0, 0.8], 3, 'laugh', { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.4)) }));
      push(spark(f, 'f1', [x, 1.9, 0.9], 785, 0.3), spark(f, 'f2', [x - 0.3, 1.6, 0.9], 800, 0.25));
      for (let i = 0; i < 3; i++) { const up = f < HUNGRY ? 0.7 : f < BUTTON_F ? 0.7 - 0.05 * i : 0.7 - 0.35 * easeOut((f - BUTTON_F) / 14); push(eel(f, 'e' + i, -0.6 + i * 0.9, -2.8 - (i % 2) * 0.35, up, { sad: 1 })); }
      if (f >= HUNGRY + 8 && f < HUNGRY + 46) push(FX('gr', 'growl', [0.3, 1.35, -2.5], q1((f - HUNGRY - 8) / 38), 0.55));
      push(puff(f, 'bp', [0.3, 0.4, -2.6], BUTTON_F, 0.6));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: 60, el: 34, sun: [1.0, 0.88, 0.7], sunI: 2.3, sky: '#6aa0d8', hor: '#f0dcb4', hemiSky: '#e8d8c0', hemiGnd: '#9a8a60', hemiI: 1.15, fog: [100, 800], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
