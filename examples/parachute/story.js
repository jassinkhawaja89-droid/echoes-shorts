// "The actor who invented the backpack parachute" (Gleb Kotelnikov, St Petersburg 1910-1912) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 808;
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
export const STAGE = [-120, 0, 0], SHOP = [120, 0, 0], SKY = [-240, 60, 0], ROADZ = 0;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 95, light: 'stage' },
  { id: 'tease', a: 95, b: 160, light: 'day' },
  { id: 'air', a: 160, b: 313, light: 'day' },
  { id: 'noway', a: 313, b: 373, light: 'day' },
  { id: 'fold', a: 373, b: 456, light: 'night' },
  { id: 'tie', a: 456, b: 565, light: 'day' },
  { id: 'pull', a: 565, b: 616, light: 'day' },
  { id: 'burst', a: 616, b: 713, light: 'day' },
  { id: 'twist', a: 713, b: 808, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const DIVE = 262, CRASH = 286, PULL = 592, OPEN = 624, STOP = 690, BUTTON_F = 778;
export const FLASH = [[95, 6], [160, 6], [313, 5], [373, 6], [456, 6], [713, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[CRASH, 0.7], [PULL, 0.4], [OPEN, 0.6], [STOP, 0.9], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- car (drives along +x on the road) ----------
const V = 0.55, X0 = 200, T0F = 456, DEC = STOP - OPEN;
const X1 = X0 + V * (OPEN - T0F), XSTOP = X1 + V * DEC / 2;
export const carAt = (f) => {
  const s = shotAt(f).id;
  if (!['tease', 'tie', 'pull', 'burst', 'twist'].includes(s)) return { on: 0 };
  let x, v;
  if (s === 'tease' || f >= STOP) { x = XSTOP; v = 0; }
  else if (f < OPEN) { x = X0 + V * (f - T0F); v = V; }
  else { const tt = f - OPEN; x = X1 + V * tt - V * tt * tt / (2 * DEC); v = V * (1 - tt / DEC); }
  const jolt = f >= STOP && f < STOP + 14 ? Math.sin(Math.PI * (f - STOP) / 14) : 0;
  return { on: 1, x, z: ROADZ, v, wheel: x / 0.42, bounce: v > 0.05 ? 0.025 * Math.abs(Math.sin(f * 1.3)) : 0, pitch: f >= OPEN && f < STOP ? -0.035 : 0.05 * jolt, jolt };
};
// biplane: air show fly-by and dive, then the hovering close-up in the sky
export const planeAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'air') { const k = (f - 160) / (DIVE - 160), x = lerp(-26, -2, clamp(k)), d = clamp((f - DIVE) / (CRASH - DIVE));
    return { on: f < CRASH + 2 ? 1 : 0, x: x + 8 * d, y: 13 - 13.5 * easeIn(d) + 0.6 * Math.sin(f * 0.15), z: -24, roll: 0.12 * Math.sin(f * 0.21) + 0.5 * d, pitch: -0.7 * d, prop: f * 1.7 }; }
  if (s === 'noway') return { on: 1, x: SKY[0], y: SKY[1] + 0.25 * Math.sin(f * 0.12), z: SKY[2], roll: 0.08 * Math.sin(f * 0.1), pitch: 0.03 * Math.sin(f * 0.17), prop: f * 1.7 };
  return { on: 0 };
};
export const worldAt = (f) => ({ shot: shotAt(f).id, car: carAt(f), plane: planeAt(f), curtain: shotAt(f).id === 'hook' ? easeOut(f / 30) : 1 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const S0 = (x, y, z) => [STAGE[0] + x, y, STAGE[2] + z];
const H0 = (x, y, z) => [SHOP[0] + x, y, SHOP[2] + z];
const K0 = (x, y, z) => [SKY[0] + x, SKY[1] + y, SKY[2] + z];
const T0 = (x, y, z) => [x, y, z];
const shift = (c, dx, dy = 0) => ({ ...c, pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]], look: [c.look[0] + dx, c.look[1] + dy, c.look[2]] });

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), K = carAt(f);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(S0(0, 1.9, 7.0), S0(0, 1.7, -1), 46, -1), C(S0(0.1, 1.6, 4.4), S0(0.05, 1.35, -0.5), 44, 1), sstep(f / 90)); break;
    case 'tease': c = shift(glide(C(T0(-1.6, 1.8, 10.5), T0(-2.6, 1.6, 0), 50, -1), C(T0(-1.9, 1.7, 9.4), T0(-2.5, 1.6, 0), 50, 1), sstep(t)), K.x); break;
    case 'air': {
      const P = planeAt(f), A = C(T0(0.6, 1.3, 7.2), T0(-4, 6, -20), 52, -1), B = C(T0(0.4, 1.4, 6.8), T0(2, 4, -20), 52, 1);
      c = glide(A, B, sstep((f - 165) / 100));
      if (f > DIVE) c = { ...c, look: L3(c.look, [1.5, 2.8, -22], sstep((f - DIVE) / 20)) };
      if (P.on && f < DIVE) c = { ...c, look: L3(c.look, [P.x, P.y - 3, P.z], 0.25) };
      break; }
    case 'noway': c = glide(C(K0(-1.3, 1.6, 8.0), K0(-0.75, 1.0, 0), 30, -2), C(K0(-1.0, 1.35, 7.0), K0(-0.75, 1.0, 0), 30, 2), sstep(t)); break;
    case 'fold': c = glide(C(H0(0.3, 1.7, 4.2), H0(0, 1.25, -0.5), 44, -1), C(H0(0, 1.5, 3.2), H0(0, 1.15, -0.3), 44, 1), sstep(t)); break;
    case 'tie': c = shift(glide(C(T0(1.0, 1.6, 7.4), T0(-0.5, 1.35, 0), 44, -1), C(T0(-0.4, 1.5, 6.0), T0(-0.6, 1.4, 0), 44, 1), sstep(t)), K.x); break;
    case 'pull': c = shift(glide(C(T0(-0.75, 1.75, 4.2), T0(-0.9, 1.6, 0), 42, -1), C(T0(-0.85, 1.75, 3.6), T0(-0.9, 1.65, 0), 42, 1), sstep(t)), K.x); break;
    case 'burst': {
      c = shift(glide(C(T0(-1.2, 1.9, 10.2), T0(-2.6, 1.7, 0), 50, -1), C(T0(-1.9, 1.8, 9.4), T0(-2.7, 1.7, 0), 50, 1), sstep(t)), K.x);
      if (f >= STOP) c = creep(c, 0.05 * easeOut((f - STOP) / 10));
      break; }
    case 'twist': {
      c = shift(glide(C(T0(-1.4, 1.8, 8.6), T0(-1.9, 1.3, 0.4), 46, -1), C(T0(-1.6, 1.7, 7.4), T0(-1.8, 1.3, 0.5), 46, 1), sstep((f - 715) / 60)), K.x);
      if (f >= BUTTON_F) c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  // road shake while driving
  if (K.on && K.v > 0.05) c = { ...c, pos: [c.pos[0], c.pos[1] + 0.012 * Math.sin(f * 2.1), c.pos[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f), K = carAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [f > 50 ? 5 : 0, dist(S0(0, 1.5, -0.4))];
    case 'noway': return [4, dist(K0(-0.75, 1.2, 0))];
    case 'fold': return [6, dist(H0(0, 1.3, -0.3))];
    case 'pull': return [6, dist([K.x - 0.95, 1.65, 0])];
    case 'twist': return [3, dist([K.x - 1.3, 1.4, 1.6])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, K = carAt(f);
  if (K.on) return [K.x - 1, 0, 0];
  return { hook: S0(0, 0, -0.5), air: [0, 0, -4], noway: K0(0, -2, 0), fold: H0(0, 0, -0.4) }[s]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const gleb = (f, pos, o = {}, x = {}) => P('gleb', 'gleb', pos, { mode: 'stand', expr: 'smile', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
// chute card: 600 x 500, lines meet at (300, 480); size = card width in metres. Card turned 90deg so the canopy trails behind (-x).
const CHUTE_S = 3.4, CH = CHUTE_S * 500 / 600;
const chuteFx = (f, K, k) => { const flutter = 0.06 * Math.sin(f * 0.9) * k;
  return FX('chute', 'chute', [K.x - 2.1 - 0.46 * CH, 1.45 + 0.25 * k, K.z], q1(k), CHUTE_S, { rotZ: Math.PI / 2 - 0.12 * k + flutter }); };
const inCar = (f, K, who, o) => {
  const gx = K.x - 0.95, dx = K.x + 0.35, y = 0.62 + K.bounce, lean = 0.18 * K.jolt;
  if (who === 'gleb') return gleb(f, [gx, y, K.z + 0.05], { mode: 'sit', straps: 1, ...o }, { roll: -lean });
  return P('driver', 'driver', [dx, y, K.z + 0.05], { mode: 'sit', expr: 'stern', seed: 33, blink: blinkAt(f, 33), headTilt: 3 * idle(f, 4), ...o }, { roll: -lean, flip: true });
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], K = carAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(P('gleb', 'actor', S0(0, 0.6, -0.4), { mode: 'stand', expr: f < 40 ? 'smile' : 'grin', seed: 7, blink: blinkAt(f, 7), headTilt: 6 * Math.sin(f * 0.2), cheer: f > 40 ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined, wave: f <= 40 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      if (f >= 40) push(FX('silk', 'silk', S0(-0.05, 1.75, -0.25), 1, 0.6));
      if (f >= 40 && f < 56) push(FX('st', 'stars', S0(0.4, 2.85, -0.3), q1((f - 40) / 16), 0.5));
      break;
    }
    case 'tease': {
      push(chuteFx(f, K, 1));
      A.push(inCar(f, K, 'gleb', { expr: 'grin', cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3)) }));
      A.push(inCar(f, K, 'driver', { expr: 'dazed' }));
      break;
    }
    case 'air': {
      const cr = f >= CRASH - 4;
      A.push(gleb(f, T0(0.0, 0, 3.4), { expr: cr ? 'shock' : 'smile', look: -0.6, headTilt: cr ? 8 * Math.sin(f * 0.5) : 4 * idle(f, 1), shrug: cr ? q1(0.8 + 0.2 * Math.sin(f * 0.6)) : undefined }));
      [['man1', -1.2, 1.4, 11], ['lady1', -0.5, 0.8, 12], ['man2', 1.4, 1.0, 13], ['lady2', 2.1, 0.4, 14]].forEach(([w, x, z, sd], i) =>
        A.push(P(w, w, T0(x, 0, z), { mode: 'stand', expr: cr ? 'shock' : i % 2 ? 'smile' : 'grin', seed: sd, blink: blinkAt(f, sd), headTilt: 5 * Math.sin(f * 0.2 + i), cheer: !cr && i % 2 === 0 ? q1(0.5 + 0.5 * Math.sin(f * 0.25 + i)) : undefined, shrug: cr && i % 2 ? 1 : undefined }, { flip: i > 1 })));
      if (f >= CRASH && f < CRASH + 27) push(FX('boom', 'puff', T0(4.5, 6.5, -24), q1((f - CRASH) / 27), 13));
      if (f >= CRASH && f < CRASH + 16) push(FX('st', 'stars', T0(0.25, 2.55, 3.5), q1((f - CRASH) / 16), 0.45));
      break;
    }
    case 'noway': {
      A.push(P('pilot', 'pilot', K0(-0.75, 0.05, 0.0), { mode: 'sit', expr: f < 330 ? 'nervous' : 'pained', seed: 21, blink: blinkAt(f, 21), headTilt: 8 * Math.sin(f * 0.3), look: q1(Math.sin(f * 0.15)), shrug: q1(0.7 + 0.3 * Math.sin(f * 0.4)) }));
      for (let i = 0; i < 2; i++) push(FX('sl' + i, 'speed', K0(-2.4 - i * 0.6, 0.4 + i * 1.6, -0.6), ((f * 0.05) + i * 0.5) % 1, 2.2));
      break;
    }
    case 'fold': {
      const k = sstep((f - 382) / 50);
      A.push(gleb(f, H0(0, 0, -0.5), { expr: k < 1 ? 'stern' : 'grin', carry: 1, headTilt: 4 * Math.sin(f * 0.25), look: -0.3 }));
      push(FX('silk', 'silk', H0(0, 0.92, -0.25), q1(k), 0.9));
      if (f >= 434 && f < 450) push(FX('st', 'stars', H0(0.4, 2.1, -0.3), q1((f - 434) / 16), 0.45));
      break;
    }
    case 'tie': case 'pull': case 'burst': case 'twist': {
      const pl = s === 'pull' ? (f < PULL - 10 ? 0 : f < PULL ? sstep((f - PULL + 10) / 10) : 1) : s === 'burst' ? 1 : 0;
      if (s !== 'twist') {
        const go = f >= OPEN, stopd = f >= STOP;
        A.push(inCar(f, K, 'gleb', { expr: s === 'tie' ? 'grin' : s === 'pull' ? (pl < 1 ? 'stern' : 'grin') : stopd ? 'dazed' : 'shock', pull: s === 'pull' || (s === 'burst' && !go) ? q1(pl) : undefined, shrug: s === 'burst' && go && !stopd ? 1 : undefined }));
        A.push(inCar(f, K, 'driver', { expr: s === 'burst' ? (stopd ? 'dazed' : 'shock') : 'stern' }));
        const kc = s === 'burst' ? back(clamp((f - OPEN) / 12), 1.3) : 0;
        if (s === 'burst' || s === 'pull') push(chuteFx(f, K, s === 'burst' ? clamp(kc, 0, 1.15) : 0));
        if (K.v > 0.05) for (let i = 0; i < 3; i++) { const ph = ((f * 0.08) + i / 3) % 1; push(FX('du' + i, 'puff', [K.x - 1.8 - 2.5 * ph, 0.35, K.z + 0.6], q1(0.3 + 0.6 * ph), 0.9)); }
        if (s === 'burst' && f >= OPEN && f < OPEN + 12) push(FX('pf', 'puff', [K.x - 2.3, 1.4, K.z], q1((f - OPEN) / 12), 1.2));
        if (s === 'burst' && stopd && f < STOP + 16) push(FX('st', 'stars', [K.x - 0.6, 2.45, K.z + 0.2], q1((f - STOP) / 16), 0.5));
      } else {
        A.push(gleb(f, [K.x - 1.3, 0, K.z + 1.6], { expr: f >= BUTTON_F ? 'laugh' : 'grin', straps: 1, cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3)), headTilt: 6 * Math.sin(f * 0.25) }));
        A.push(inCar(f, K, 'driver', { expr: 'dazed', headTilt: 10 * Math.sin(f * 0.2) }));
        push(FX('chute', 'chute', [K.x - 3.3, 0.46 * CH - 0.05, K.z - 0.3], 1, CHUTE_S, { o: { flat: 1 } }));
        if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('st', 'stars', [K.x - 0.9, 2.6, K.z + 1.7], q1((f - BUTTON_F) / 16), 0.5));
      }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  stage: { az: 10, el: 70, sun: [1.0, 0.9, 0.75], sunI: 1.8, sky: '#2a1e2a', hor: '#3a2a30', hemiSky: '#f0d8c0', hemiGnd: '#7a4a3a', hemiI: 1.4, fog: [40, 300], card: [1, 0.96, 0.9], sat: 1.1, gain: 1.02, sunDisc: 0 },
  night: { az: 40, el: 62, sun: [1.0, 0.8, 0.55], sunI: 1.3, sky: '#1a2440', hor: '#2a3456', hemiSky: '#a0aee0', hemiGnd: '#7a6050', hemiI: 1.65, fog: [40, 300], card: [0.97, 0.94, 0.93], sat: 1.02, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
