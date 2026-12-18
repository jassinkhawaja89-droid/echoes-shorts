// "The Woman Hit by a Rock from Space" (Ann Hodges, Sylacauga, Alabama, 30 Nov 1954) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 845;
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
export const HOUSE = [0, 0, 0];            // small wooden house, door on +z side at z = 3.0
export const YARD = [0, 0, 5.2];           // in front of the door
export const ROOM = [60, 0, 0];            // living room set (open to +z)
export const COUCH = [60.5, 0, -1.65];     // couch centre (seat front face at z = -1.2)
export const RADIO = [58.4, 0, -1.75];     // console radio (top at y = 1.0)
export const HOLE = [58.4, 3.0, -1.75];    // hole in the ceiling right above the radio
export const ROAD = [0, 0, 40];            // dirt road along x
export const ANN_SIT = [60.25, 0.32, -1.08];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 136, light: 'day' },
  { id: 'couch', a: 136, b: 243, light: 'room' },
  { id: 'roof', a: 243, b: 345, light: 'day' },
  { id: 'radio', a: 345, b: 450, light: 'room' },
  { id: 'airforce', a: 450, b: 517, light: 'day' },
  { id: 'landlady', a: 517, b: 578, light: 'day' },
  { id: 'bruise', a: 578, b: 680, light: 'room' },
  { id: 'farmer', a: 680, b: 770, light: 'morning' },
  { id: 'car', a: 770, b: 845, light: 'morning' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[133, 6], [342, 5], [676, 7]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const ROOF_F = 326, RADIO_F = 372, HIP_F = 434, MINE_F = 530, BRUISE_F = 597, MOTH_F = 644, PICK_F = 738, STOP_F = 812, BUTTON_F = 818;
export const KICKS = [[ROOF_F, 0.9], [RADIO_F, 0.5], [HIP_F, 0.8], [MINE_F, 0.3], [BRUISE_F, 0.3], [PICK_F, 0.3], [BUTTON_F, 0.45]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// car along the road: arrives from the left and stops in front of the camera
const carAt = (f) => {
  if (f < 770) return { on: f >= 680, x: -30, z: ROAD[2] - 2.2, bounce: 0, pitch: 0, wheel: 0 };
  const t = clamp((f - 770) / (STOP_F - 770)), x = lerp(-16, 0.6, easeOut(t));
  const after = f - STOP_F, bob = after >= 0 ? 0.05 * Math.exp(-after * 0.2) * Math.sin(after * 0.9) : 0.015 * Math.sin(f * 1.3);
  return { on: true, x, z: ROAD[2] - 2.2, bounce: bob, pitch: after >= 0 ? -0.6 * bob : 0, wheel: x / 0.4 };
};
export const worldAt = (f) => ({ shot: shotAt(f).id, roofHole: f >= ROOF_F ? 1 : 0, ceilHole: shotAt(f).id === 'radio' ? (f >= 352 ? 1 : 0) : 1, radioJolt: f >= RADIO_F && f < RADIO_F + 10 ? Math.sin((f - RADIO_F) * 1.2) * (1 - (f - RADIO_F) / 10) : 0, car: carAt(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const Y_ = at(YARD), M_ = at(ROOM), D_ = at(ROAD), H_ = at(HOUSE);

// rock path in the living room: ceiling hole -> radio top -> Ann's hip
export const rockRoom = (f) => {
  if (f < 352) return null;
  if (f < RADIO_F) { const t = (f - 352) / (RADIO_F - 352); return [HOLE[0], lerp(2.9, 1.14, easeIn(t)), HOLE[2] + 0.2]; }
  if (f < HIP_F) { const t = (f - RADIO_F) / (HIP_F - RADIO_F); return [lerp(HOLE[0], ANN_SIT[0] + 0.12, t), 1.14 + 1.1 * Math.sin(Math.PI * t) * (1 - t * 0.3) - 0.55 * t, lerp(HOLE[2] + 0.2, ANN_SIT[2] + 0.25, t)]; }
  const d = f - HIP_F; return [ANN_SIT[0] + 0.55 + 0.4 * easeOut(d / 10), Math.max(0.12, 0.6 - 0.05 * d * d), ANN_SIT[2] + 0.35];
};

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(H_(9, 2.2, 22), H_(-2, 9, -10), 48, -2), C(H_(6, 2.0, 16), H_(-1, 4.5, 0), 46, 1), sstep(t)); break;
    case 'couch': c = glide(C(M_(0.3, 1.55, 4.6), M_(0.25, 1.15, -1.2), 42, 0), C(M_(0.2, 1.35, 3.4), M_(0.25, 1.25, -1.1), 42, 1), sstep(t)); break;
    case 'roof': { c = glide(C(H_(8.5, 8.2, 10.5), H_(0.6, 4.6, 0.8), 44, -2), C(H_(6.8, 7.4, 8.6), H_(0.8, 4.7, 1.0), 44, 2), sstep(t)); break; }
    case 'radio': c = glide(C(M_(-1.0, 1.8, 4.2), M_(-1.35, 1.6, -1.3), 46, 0), C(M_(-0.35, 1.4, 4.0), M_(-0.4, 1.1, -1.2), 46, -1), sstep((f - 352) / 80)); break;
    case 'airforce': c = glide(C(Y_(-0.2, 1.6, 7.6), Y_(0.1, 1.3, 0), 44, 0), C(Y_(0.5, 1.6, 7.2), Y_(0.7, 1.3, 0), 44, 1), sstep(t)); break;
    case 'landlady': c = glide(C(Y_(0.3, 1.6, 5.4), Y_(0.2, 1.35, 0), 44, 1), C(Y_(-0.1, 1.6, 4.8), Y_(0.15, 1.45, 0), 44, -1), sstep(t)); break;
    case 'bruise': c = glide(C(M_(0.2, 1.4, 3.6), M_(0.1, 1.1, 0), 44, 0), C(M_(0.0, 1.3, 3.0), M_(0.05, 1.05, 0), 44, 1.5), sstep(t)); break;
    case 'farmer': c = glide(C(D_(-1.2, 1.6, 5.4), D_(0, 1.0, 0), 44, 0), C(D_(0.4, 1.5, 4.6), D_(0.1, 1.3, 0), 44, -1), sstep(t)); break;
    case 'car': {
      const K = carAt(f);
      c = glide(C(D_(-3.6, 2.2, 8.6), [K.x + 0.2, 1.4, ROAD[2] - 2.2], 46, 0), C(D_(1.0, 2.0, 7.6), [K.x + 0.3, 1.5, ROAD[2] - 2.2], 46, 2), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.05 * easeOut((f - BUTTON_F) / 8));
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
    case 'couch': return [8, dist([ANN_SIT[0], 1.6, ANN_SIT[2]])];
    case 'bruise': return [8, dist(M_(0, 1.6, 0))];
    case 'landlady': return [7, dist(Y_(0.2, 1.6, 0))];
    case 'farmer': return [7, dist(D_(0, 1.6, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: HOUSE, couch: ROOM, roof: HOUSE, radio: ROOM, airforce: YARD, landlady: YARD, bruise: ROOM, farmer: ROAD, car: ROAD }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const zzz = (f, pos) => { const A = []; for (let i = 0; i < 3; i++) { const t = ((f / 40) + i / 3) % 1; A.push(FX('z' + i, 'zz', [pos[0] + 0.25 * t + 0.08 * Math.sin(f * 0.1 + i), pos[1] + 0.7 * t, pos[2]], q1(t), 0.38)); } return A; };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      // fireball streaks down across the sky towards the little house
      const t = clamp(f / 136), mx = lerp(-12, -1, t), my = lerp(22, 7.5, easeIn(t)), mz = lerp(-8, -1, t);
      A.push(FX('meteor', 'meteor', [mx, my, mz], 0, lerp(5, 3, t), { k: 'm', glow: true, rotZ: -0.75 }));
      if (f >= 16) A.push(FX('year', 'year', H_(3.4, 4.6, 9.5), back((f - 16) / 12), 1.1, { k: '1954' }));
      break;
    }
    case 'couch': {
      A.push(P('ann', 'ann', ANN_SIT, { mode: 'sit', expr: 'smile_closed', seed: 4, blink: 1, headTilt: -10 + 3 * idle(f, 2) }));
      A.push(...zzz(f, [ANN_SIT[0] + 0.45, 2.05, ANN_SIT[2] + 0.1]));
      if (f >= 160) A.push(FX('sign', 'count', M_(-0.4, 2.7, -1.95), back((f - 160) / 12), 0.9, { k: 'ALABAMA|NOV 30, 1954' }));
      break;
    }
    case 'roof': {
      if (f >= 290 && f < ROOF_F) { const t = (f - 290) / (ROOF_F - 290); A.push(FX('rockfall', 'rock', [lerp(-4, 0.9, t), lerp(15, 4.85, easeIn(t)), lerp(-3, 1.2, t)], 0, 0.6, { k: 'fire', glow: true })); }
      if (f >= ROOF_F && f < ROOF_F + 22) A.push(FX('dust', 'smoke', [0.9, 5.0, 1.4], (f - ROOF_F) / 22, 2.4, { seed: 3, col: '#a89a88' }));
      if (f >= ROOF_F && f < ROOF_F + 9) A.push(FX('boom', 'burst', [0.9, 5.0, 1.3], (f - ROOF_F) / 9, 2.6, { glow: true }));
      for (let i = 0; i < 5; i++) if (f >= ROOF_F && f < ROOF_F + 18) { const d = f - ROOF_F; A.push(FX('chip' + i, 'chip', [0.9 + (R(i) - 0.5) * 0.25 * d, 4.9 + 0.12 * d - 0.012 * d * d, 1.6 + 0.1 * R(i + 3) * d], 0, 0.3, { k: i % 2 })); }
      break;
    }
    case 'radio': {
      const hit = f >= HIP_F, d = f - HIP_F, jump = hit ? Math.sin(Math.PI * clamp(d / 12)) : 0;
      A.push(P('ann', 'ann', [ANN_SIT[0], ANN_SIT[1] + 0.35 * jump, ANN_SIT[2]], hit ? { mode: 'sit', expr: d < 3 ? 'pained' : 'shock', seed: 4, blink: 0, headTilt: 6 * Math.sin(d * 0.6) * (d < 14 ? 1 : 0.3) } : { mode: 'sit', expr: f >= RADIO_F + 4 ? 'shock' : 'smile_closed', seed: 4, blink: f >= RADIO_F + 4 ? blinkAt(f, 4) : 1, headTilt: f >= RADIO_F + 4 ? 3 * idle(f, 2) : -10 }, { roll: hit ? -0.12 * jump : 0 }));
      if (f < RADIO_F + 4) A.push(...zzz(f, [ANN_SIT[0] + 0.45, 2.05, ANN_SIT[2] + 0.1]));
      const rp = rockRoom(f);
      if (rp) A.push(FX('rock', 'rock', rp, 0, 0.32, { k: 'plain', rotZ: f >= RADIO_F ? -(f - RADIO_F) * 0.35 : 0 }));
      if (f >= 352 && f < 372) A.push(FX('plaster', 'smoke', [HOLE[0], 2.85, HOLE[2] + 0.4], (f - 352) / 20, 1.1, { seed: 6, col: '#e8e0d0' }));
      if (f >= RADIO_F && f < RADIO_F + 8) A.push(FX('ting', 'burst', [RADIO[0], 1.15, RADIO[2] + 0.35], (f - RADIO_F) / 8, 0.9, { glow: true }));
      if (f >= HIP_F && f < HIP_F + 9) A.push(FX('bonk', 'burst', [ANN_SIT[0] + 0.25, 0.6, ANN_SIT[2] + 0.3], (f - HIP_F) / 9, 1.0, { glow: true }));
      if (f >= HIP_F + 4) A.push(FX('ouch', 'bubble', [ANN_SIT[0] - 0.55, 2.35, ANN_SIT[2] + 0.2], back((f - HIP_F - 4) / 6), 0.95, { k: 'OUCH!' }));
      break;
    }
    case 'airforce': {
      const t = clamp((f - 456) / 58);
      A.push(P('officer', 'officer', Y_(-0.1 + 2.0 * t, 0, 0.2), { mode: f >= 456 && f < 514 ? 'stroll' : 'stand', phase: Math.round(((f * 0.06) % 1) * 20) / 20, expr: 'stern', seed: 12, blink: blinkAt(f, 12), hold: 'rock', headTilt: 2 * Math.sin(f * 0.5) }, { flip: false, roll: 0.03 * Math.sin(f * 0.55) }));
      A.push(P('ann', 'ann', Y_(-0.95, 0, -0.5), { mode: 'stand', expr: 'shock', seed: 4, blink: blinkAt(f, 4), point: Math.min(1, back((f - 462) / 10)), headTilt: 2 * idle(f, 3) }));
      break;
    }
    case 'landlady': {
      const shake = Math.sin(f * 0.6);
      A.push(P('landlady', 'landlady', Y_(0.55, 0, 0.1), { mode: 'stand', expr: f >= MINE_F ? 'stern' : 'sly', seed: 17, blink: blinkAt(f, 17), wavePaper: q1(shake), headTilt: 4 * shake }, { flip: false }));
      A.push(P('ann', 'ann', Y_(-0.75, 0, -0.45), { mode: 'stand', expr: f >= MINE_F + 4 ? 'shock' : 'nervous', seed: 4, blink: blinkAt(f, 4), headTilt: 2 * idle(f, 3) }));
      if (f >= MINE_F) A.push(FX('mine', 'bubble', Y_(0.7, 2.6, 0.15), back((f - MINE_F) / 6), 0.85, { k: 'MINE!' }));
      break;
    }
    case 'bruise': {
      const k = clamp((f - BRUISE_F) / 8);
      A.push(P('ann', 'ann', M_(0, 0, 0.1), { mode: 'stand', expr: f >= MOTH_F ? 'nervous' : f >= BRUISE_F ? 'pained' : 'neutral', seed: 4, blink: blinkAt(f, 4), bruise: q1(back(k)), purse: f >= MOTH_F ? 1 : 0, headTilt: 3 * idle(f, 2) - (f >= MOTH_F ? 6 : 0) }));
      if (f >= BRUISE_F && f < MOTH_F) A.push(FX('throb', 'burst', M_(0.42, 0.95, 0.25), ((f - BRUISE_F) % 14) / 14, 0.55, { glow: true }));
      if (f >= MOTH_F) { const d = f - MOTH_F; A.push(FX('moth', 'moth', M_(-0.45 + 0.012 * d + 0.12 * Math.sin(d * 0.25), 0.95 + 0.028 * d, 0.35), 0, 0.42, { k: (Math.floor(d / 3) % 2) })); }
      break;
    }
    case 'farmer': {
      const walk = clamp((f - 680) / 40), bend = f >= 722 && f < PICK_F ? Math.sin(Math.PI * clamp((f - 722) / 16)) : 0;
      A.push(P('farmer', 'farmer', D_(-1.3 + 1.1 * easeOut(walk), 0, 0), { mode: 'stand', expr: f >= PICK_F ? 'grin' : f >= 712 ? 'shock' : 'smile', seed: 23, blink: blinkAt(f, 23), cheer: f >= PICK_F ? q1(back((f - PICK_F) / 8)) : undefined, holdUp: f >= PICK_F ? 1 : 0, headTilt: 3 * idle(f, 5) + 10 * bend }, { roll: -0.08 * bend }));
      if (f < PICK_F) A.push(FX('rock2', 'rock', D_(0.25, 0.1, 0.3), 0, 0.3, { k: 'plain' }));
      if (f >= 712 && f < 726) A.push(FX('ex', 'bubble', D_(-0.55, 2.6, 0.1), back((f - 712) / 5), 0.7, { k: '!' }));
      if (f >= PICK_F && f < PICK_F + 10) A.push(FX('ting2', 'burst', D_(0.55, 2.25, 0.2), (f - PICK_F) / 10, 0.9, { glow: true }));
      break;
    }
    case 'car': {
      const K = carAt(f);
      A.push(P('farmer', 'farmer', [K.x - 0.45, 1.06 + K.bounce, K.z - 0.3], { mode: 'sit', expr: 'grin', seed: 23, blink: blinkAt(f, 23), headTilt: 3 * idle(f, 5) }, { noBlob: true }));
      if (f >= BUTTON_F) A.push(FX('honk', 'bubble', [K.x + 1.1, 2.55, K.z + 0.4], back((f - BUTTON_F) / 6), 1.0, { k: 'HONK!' }));
      for (let i = 0; i < 4; i++) { const t = ((f - 770) / 18 + i / 4) % 1; if (f < STOP_F + 6) A.push(FX('dust' + i, 'smoke', [K.x - 2.6 - 1.2 * t, 0.35, K.z + 0.2], q1(t), 0.9, { seed: 10 + i, col: '#c8a070' })); }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 48, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  morning: { az: 70, el: 26, sun: [1.0, 0.9, 0.74], sunI: 2.3, sky: '#6aaee8', hor: '#f4e4c8', hemiSky: '#d8e4f0', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 0.98, 0.94], sat: 1.08, gain: 1.0, sunDisc: 0 },
  room: { az: 25, el: 55, sun: [1.0, 0.94, 0.84], sunI: 1.9, sky: '#4a9ae0', hor: '#e8e0d4', hemiSky: '#f4ece0', hemiGnd: '#9a8a70', hemiI: 1.35, fog: [80, 700], card: [1, 0.99, 0.96], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
