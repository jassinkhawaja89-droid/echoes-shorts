// "Project Pigeon" (B. F. Skinner, 1943-44) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 880;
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
// sea + sky around the origin (missile flies along +x at altitude), target raft at TGT; rooms on land: LAB, NOSE (cutaway cockpit), OFFICE
export const LAB = [100, 0, 0], NOSE = [200, 0, 0], OFFICE = [300, 0, 0], TGT = [26, 0, 0];
export const BAYX = [-1.15, 0, 1.15];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 131, light: 'day' },
  { id: 'grant', a: 131, b: 259, light: 'room' },
  { id: 'nose', a: 259, b: 383, light: 'cock' },
  { id: 'peck', a: 383, b: 472, light: 'cock' },
  { id: 'fins', a: 472, b: 537, light: 'day' },
  { id: 'vote', a: 537, b: 624, light: 'cock' },
  { id: 'test', a: 624, b: 710, light: 'day' },
  { id: 'why', a: 710, b: 772, light: 'room' },
  { id: 'twist', a: 772, b: 880, light: 'room' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const PEEK = 96, HAND = 214, PECK0 = 397, V1 = 546, V2 = 558, V3 = 572, SWAP = 600, HIT = 690, SLAM = 750, BUTTON_F = 850;
export const FLASH = [[131, 6], [259, 5], [472, 5], [537, 5], [624, 5], [710, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[PEEK, 0.4], [HAND, 0.4], [PECK0, 0.3], [V3, 0.35], [SWAP, 0.3], [HIT, 0.9], [SLAM, 0.8], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// pecking rhythm: 0..1 pulse every `per` frames starting at f0
const peckAt = (f, f0, per = 12, ph = 0) => { if (f < f0) return 0; const p = ((f - f0 + ph) % per) / per; return p < 0.35 ? Math.sin(Math.PI * p / 0.35) : 0; };

// missile state per shot: centre position, heading along +x, pitch (nose down +), roll, fin deflection
const missileAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') { const k = (f - 0) / 131; return { on: 1, x: lerp(-30, -12, k), y: 14 + 0.25 * Math.sin(f * 0.07), z: 0, pitch: 0.02 * Math.sin(f * 0.05), roll: 0.05 * Math.sin(f * 0.06), fin: 0.1 * Math.sin(f * 0.1) }; }
  if (s === 'fins') { const k = (f - 472) / 65, pk = Math.sin((f - 472) * 0.32); return { on: 1, x: lerp(-60, -46, k), y: 15 + 0.4 * Math.sin(f * 0.2), z: 0.5 * Math.sin((f - 472) * 0.16), pitch: 0.03 * pk, roll: 0.22 * pk, fin: 0.45 * pk }; }
  if (s === 'test') { const k = clamp((f - 626) / (HIT - 626)), e = k * k;
    if (f >= HIT) return { on: 0, x: TGT[0] - 2.2, y: 1.4, z: 0, pitch: 0.35, roll: 0, fin: 0 };
    return { on: 1, x: lerp(-2, TGT[0] - 2.2, k), y: lerp(10, 1.4, e), z: 0, pitch: lerp(0.05, 0.35, k), roll: 0.08 * Math.sin(f * 0.3), fin: 0.25 * Math.sin(f * 0.4) }; }
  return { on: 0, x: 0, y: -50, z: 0, pitch: 0, roll: 0, fin: 0 };
};
export const worldAt = (f) => ({ shot: shotAt(f).id, m: missileAt(f), board: f >= HIT ? easeOut(clamp((f - HIT) / 12)) : 0 });
// a point on the missile in its local frame (x forward, y up) -> world
export const onMissile = (m, lx, ly) => { const c = Math.cos(-m.pitch), s = Math.sin(-m.pitch); return [m.x + lx * c - ly * s, m.y + lx * s + ly * c, m.z]; };

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, y, B[2] + z];
const LB = A0(LAB), NO = A0(NOSE), OF = A0(OFFICE);
const rel = (m, x, y, z) => [m.x + x, m.y + y, m.z + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), m = missileAt(f);
  let c;
  switch (s.id) {
    case 'hook': { // alongside the missile, sliding from the tail to the nose, then push in on the pigeon
      const k = sstep(f / 110);
      c = C(rel(m, lerp(-1.6, 3.0, k), lerp(0.4, 1.0, k), lerp(8.5, 4.2, k)), rel(m, lerp(0.2, 1.6, k), lerp(0.3, 0.85, k), 0), 42, lerp(-3, 1, k));
      if (f > PEEK) c = creep(c, 0.12 * easeOut((f - PEEK) / 20)); break; }
    case 'grant': c = glide(C(LB(0.3, 1.55, 6.2), LB(0.5, 1.25, 0.3), 42, -1), C(LB(0.6, 1.45, 4.9), LB(0.7, 1.2, 0.3), 40, 1), sstep(t)); break;
    case 'nose': c = glide(C(NO(-1.6, 0.85, 2.5), NO(-1.1, 0.5, 0), 42, -1), C(NO(1.4, 0.95, 2.9), NO(0.9, 0.5, 0), 42, 1), sstep(t)); break;
    case 'peck': c = glide(C(NO(-0.1, 0.75, 1.8), NO(-0.18, 0.45, 0), 40, 1), C(NO(-0.15, 0.62, 1.4), NO(-0.12, 0.45, 0), 38, -1), sstep(t)); break;
    case 'fins': { const k = sstep(t); c = C(rel(m, lerp(-6.2, -5.4, k), lerp(1.5, 1.2, k), lerp(2.4, 1.9, k)), rel(m, lerp(0.6, 1.3, k), 0.45, 0), 44, lerp(-2, 3, k)); break; }
    case 'vote': { const k = sstep((f - 538) / 46); c = C(NO(lerp(-1.25, 1.05, k), 1.05, lerp(3.1, 2.9, k)), NO(lerp(-1.25, 1.05, k), 0.85, 0), 42, lerp(1, -1, k)); if (f > SWAP) c = creep(c, 0.1 * easeOut((f - SWAP) / 20)); break; }
    case 'test': { const k = sstep(t); c = C([lerp(3, 19, k), lerp(7.5, 3.2, k), lerp(14, 9.5, k)], [lerp(6, TGT[0] - 2, k), lerp(7, 1.6, k), 0], 46, lerp(-1, 1, k)); break; }
    case 'why': { c = glide(C(OF(0.1, 2.0, 2.4), OF(0, 0.85, 0.1), 42, -1), C(OF(0.05, 1.75, 1.9), OF(0, 0.85, 0.1), 40, 1), sstep(t)); break; }
    case 'twist': {
      c = glide(C(OF(0.4, 1.7, 6.4), OF(0.4, 1.35, 0), 44, -1), C(OF(1.0, 1.65, 4.4), OF(1.0, 1.4, 0.8), 40, 1), sstep((f - 774) / 70));
      if (f >= BUTTON_F) c = creep(c, 0.1 * easeOut((f - BUTTON_F) / 10));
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
    case 'grant': return [5, dist(LB(0.5, 1.4, 0.4))];
    case 'peck': return [7, dist(NO(0.0, 0.5, 0.05))];
    case 'why': return [5, dist(OF(0, 0.85, 0.3))];
    case 'twist': return [4, dist(OF(1.15, 1.5, 1.2))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, m = missileAt(f); return s === 'hook' || s === 'fins' ? [m.x, m.y, m.z] : s === 'test' ? [TGT[0] - 4, 2, 0] : { grant: LAB, nose: NOSE, peck: NOSE, vote: NOSE, why: OFFICE, twist: OFFICE }[s]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const skinner = (f, pos, o = {}, x = {}) => P('skin', 'skinner', pos, { mode: 'stand', expr: 'smile', seed: 7, blink: blinkAt(f, 7), headTilt: 3 * idle(f, 2), ...o }, x);
const gen = (f, pos, o = {}, x = {}) => P('gen', 'gen', pos, { mode: 'stand', expr: 'stern', seed: 13, blink: blinkAt(f, 13), headTilt: 3 * idle(f, 3), ...o }, x);
const gen2 = (f, pos, o = {}, x = {}) => P('gen2', 'gen2', pos, { mode: 'stand', expr: 'stern', seed: 23, blink: blinkAt(f, 23), headTilt: 3 * idle(f, 5), ...o }, x);
// pigeon card: centre sits 0.43*size above its feet
const PG = 0.6;
const pigeon = (id, f, feet, o = {}, s = PG, flip = false) => FX(id, 'pigeon', [feet[0], feet[1] + s * 0.43 + 0.02 * Math.abs(Math.sin(f * 0.2 + id.length)), feet[2]], 0, s, { o: { mood: 'neutral', ...o }, flip });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], m = missileAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': { // pigeon in goggles pokes out of the hatch on the nose
      const up = f >= PEEK ? back(clamp((f - PEEK) / 9)) : 0.35;
      const base = onMissile(m, 1.55, 0.34 + 0.32 * up - 0.32);
      push(pigeon('pg1', f, base, { gog: 1, mood: f >= PEEK ? 'happy' : 'neutral', peck: 0, shake: q1(0.4 * Math.sin(f * 0.3) * (f >= PEEK ? 1 : 0)), flap: f >= PEEK && f < PEEK + 20 ? q1(Math.abs(Math.sin(f * 0.8))) : 0 }, 1.05));
      if (f >= PEEK && f < PEEK + 14) push(FX('pf0', 'puff', onMissile(m, 1.55, 0.9), q1((f - PEEK) / 14), 0.7));
      break; }
    case 'grant': {
      const w = sstep((f - 136) / 50), gx = lerp(3.4, 1.35, w), handed = f >= HAND;
      A.push(skinner(f, LB(-0.15, 0, 0.6), { expr: handed ? 'grin' : 'smile', sack: handed ? 1 : undefined, headTilt: handed ? 5 * Math.sin(f * 0.25) : 3 * idle(f, 2) }));
      A.push(gen(f, LB(gx, 0, 0.4), { mode: f > 136 && f < 186 ? 'stroll' : 'stand', phase: q2(((f - 136) / 16) % 1), sack: handed ? undefined : 1, point: handed ? q1(0.6 + 0.2 * Math.sin(f * 0.2)) : undefined, expr: handed ? 'smile' : 'stern' }));
      push(pigeon('pg1', f, LB(-1.7, 0.82, -0.6), { mood: handed ? 'happy' : 'neutral', flap: handed && f < HAND + 24 ? q1(Math.abs(Math.sin(f * 0.7))) : 0, peck: q1(peckAt(f, 150, 26)) }, 0.5));
      if (handed && f < HAND + 16) { push(FX('cn', 'stars', LB(0.4, 2.35, 0.7), q1((f - HAND) / 16), 0.5)); push(FX('pf0', 'puff', LB(0.5, 0.9, 0.9), q1((f - HAND) / 14), 0.6)); }
      break; }
    case 'nose': case 'peck': case 'vote': {
      BAYX.forEach((bx, i) => {
        let pk = 0, mood = 'neutral', sh = 0;
        if (s === 'nose') pk = peckAt(f, 300 + i * 9, 22, 0);
        if (s === 'peck') pk = peckAt(f, PECK0 - (i === 1 ? 0 : 5 + i * 3), 12, i * 4);
        if (s === 'vote') { if (i === 2 && f >= V3 && f < SWAP) { mood = 'angry'; sh = Math.sin(f * 0.6); } else pk = peckAt(f, 540, 14, i * 5); if (i === 2 && f >= SWAP) { mood = 'sad'; pk = peckAt(f, SWAP + 6, 14); } }
        push(pigeon('pb' + i, f, NO(bx - 0.28, 0.22, 0.15), { peck: q1(pk), mood, shake: q1(sh) }));
        if (pk > 0.9) push(FX('tk' + i, 'puff', NO(bx + 0.12, 0.62, 0.12), 0.3, 0.16));
      });
      if (s === 'vote') {
        const tx = [['LEFT!', V1], ['LEFT!', V2], ['RIGHT!', V3]];
        tx.forEach(([txt, f0], i) => { if (f >= f0) { const swap = i === 2 && f >= SWAP; push(FX('vb' + i + (swap ? 's' : ''), 'vote', NO(BAYX[i] - 0.15, 1.42, 0.2), q1(easeOut((f - (swap ? SWAP : f0)) / 6)), 0.75, { o: { text: swap ? 'left...' : txt, col: i === 2 && !swap ? '#c8282e' : undefined } })); } });
        if (f >= SWAP && f < SWAP + 14) push(FX('pf0', 'puff', NO(BAYX[2], 1.4, 0.25), q1((f - SWAP) / 14), 0.5));
      }
      break; }
    case 'fins': {
      const pk = peckAt(f, 474, 10);
      push(pigeon('pg1', f, onMissile(m, 1.55, 0.34), { gog: 1, peck: q1(pk), mood: 'neutral' }, 1.05));
      break; }
    case 'test': {
      if (f < HIT) push(pigeon('pg1', f, onMissile(m, 1.55, 0.34), { gog: 1, mood: f > HIT - 30 ? 'shock' : 'happy', flap: f > HIT - 30 ? q1(Math.abs(Math.sin(f * 0.9))) : 0 }, 1.05));
      if (f >= HIT && f < HIT + 18) { push(FX('pf0', 'puff', [TGT[0] - 1.2, 2.0, 0.6], q1((f - HIT) / 18), 3.2)); push(FX('st', 'stars', [TGT[0] - 1.0, 3.6, 0.6], q1((f - HIT) / 18), 1.6)); }
      if (f >= HIT + 6 && f < HIT + 26) push(FX('sp', 'splash', [TGT[0] - 1.5, 0.8, 0.5], q1((f - HIT - 6) / 20), 2.6));
      if (f >= HIT + 14) { const k = back(clamp((f - HIT - 14) / 10)); push(pigeon('pg2', f, [TGT[0] - 1.6, 0.25, 1.0], { gog: 1, mood: 'happy', flap: q1(Math.abs(Math.sin(f * 0.6))) }, q1(0.75 * Math.max(0.05, k) * 10) / 10)); }
      break; }
    case 'why': {
      A.push(gen(f, OF(-0.55, 0, -1.25), { expr: f >= SLAM ? 'stern' : 'neutral', point: f >= SLAM ? q1(0.5 + 0.2 * Math.sin(f * 0.2)) : undefined }));
      A.push(gen2(f, OF(0.65, 0, -1.3), { expr: 'sly', headTilt: 4 * Math.sin(f * 0.12) }));
      if (f >= SLAM) push(FX('cx', 'cancel', OF(0, 0.98, 0.28), q1(easeOut((f - SLAM) / 5)), 0.62));
      if (f >= SLAM && f < SLAM + 14) push(FX('pf0', 'puff', OF(0, 0.95, 0.3), q1((f - SLAM) / 14), 0.7));
      break; }
    case 'twist': {
      const lol = q1(Math.abs(Math.sin(f * 0.35)));
      A.push(gen(f, OF(-0.75, 0, -1.25), { expr: 'laugh', shrug: q1(0.6 + 0.4 * lol), headTilt: 8 * Math.sin(f * 0.35) }));
      A.push(gen2(f, OF(0.45, 0, -1.3), { expr: 'laugh', cheer: q1(0.4 + 0.5 * lol), headTilt: -7 * Math.sin(f * 0.33 + 1) }));
      A.push(skinner(f, OF(1.15, 0, 1.2), { expr: f >= BUTTON_F ? 'pained' : 'nervous', headTilt: -4 + 2 * Math.sin(f * 0.1) }));
      const fl = f >= BUTTON_F && f < BUTTON_F + 22;
      push(pigeon('pg1', f, OF(1.42, 1.63, 1.32), { mood: f >= BUTTON_F ? 'shock' : 'sad', flap: fl ? q1(Math.abs(Math.sin(f * 0.9))) : 0 }, 0.42, true));
      if (f >= BUTTON_F) for (let i = 0; i < 3; i++) { const k = (f - BUTTON_F) / 30; if (k < 1) push(FX('fe' + i, 'feather', OF(1.42 + (i - 1) * 0.5 * k, 2.0 + 0.3 * k - 0.6 * k * k, 1.35), 0, 0.18, { rot: q1(Math.sin(f * 0.2 + i) * 40) })); }
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 42, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#4a96d8', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#7a98a8', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  room: { az: -30, el: 55, sun: [1.0, 0.92, 0.8], sunI: 1.6, sky: '#6aa8d8', hor: '#f0e0c8', hemiSky: '#f0e4d0', hemiGnd: '#8a6a4a', hemiI: 1.5, fog: [90, 700], card: [1, 0.98, 0.95], sat: 1.08, gain: 1.0, sunDisc: 0 },
  cock: { az: 20, el: 60, sun: [0.9, 0.95, 1.0], sunI: 1.3, sky: '#2a3a4a', hor: '#3a4a5a', hemiSky: '#c8d8e8', hemiGnd: '#4a4a52', hemiI: 1.6, fog: [90, 700], card: [1, 1, 1], sat: 1.05, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
