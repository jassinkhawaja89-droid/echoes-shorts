// Cast for "The Blue Fugates" (Troublesome Creek, Kentucky, 1820 / 1960s). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const BLUE = '#8eaee6', PINK = '#f6cbb8';
// skin between blue (k = 0) and pink (k = 1)
export const skinMix = (k) => {
  const a = [0x8e, 0xae, 0xe6], b = [0xf6, 0xcb, 0xb8];
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

export const OUTFITS = {
  dad: { jacket: '#b8743a', pants: '#3a4660', boots: '#4a3222', hat: 'slouch', cap: '#7a6040', buttons: '#5a3a24', skin: BLUE, moustache: '#4a3222' },
  mom: { jacket: '#c25a7a', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#5a3a24', dress: '#c25a7a', skin: BLUE },
  kidA: { jacket: '#e8b040', pants: '#5a4a3a', boots: '#3a2a1e', hat: 'hair', hair: '#6a4a2a', skin: BLUE, build: 'kid' },
  kidB: { jacket: '#5a9a5a', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#8a5a2a', dress: '#5a9a5a', skin: BLUE, build: 'kid' },
  kidC: { jacket: '#d86a3a', pants: '#3a4660', boots: '#3a2a1e', hat: 'hair', hair: '#3a2a1e', skin: BLUE, build: 'kid' },
  kidD: { jacket: '#a85ab8', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#7a4a2a', dress: '#a85ab8', skin: BLUE, build: 'kid' },
  kidN: { jacket: '#c8a050', pants: '#4a5a6a', boots: '#3a2a1e', hat: 'hair', hair: '#7a5030', skin: SKINS[1], build: 'kid' },
  martin: { jacket: '#7a5a3a', pants: '#4a4038', boots: '#3a2a1e', hat: 'slouch', cap: '#5a4630', buttons: '#c8a050', skin: SKINS[1], moustache: '#6a4024' },
  liz: { jacket: '#5a8fc2', pants: '#3a3040', boots: '#3a2a1e', hat: 'bonnet', dress: '#5a8fc2', skin: SKINS[0] },
  doctor: { tie: '#8a2a2a', jacket: '#4a5260', pants: '#3a3e48', boots: '#1e1e22', hat: 'hair', hair: '#8a8a8a', buttons: '#c8c8c8', skin: SKINS[0] },
  nurse: { jacket: '#f4f4f0', pants: '#e8e8e4', boots: '#f0f0ec', hat: 'hair', hair: '#7a4a2a', dress: '#f4f4f0', skin: SKINS[2] },
};

/** opts: bodyFront opts + {point, shrug, present, skin (override), bag (doctor's black bag, left hand), bundle (left hand), give (0..1 hand with bottle forward), sip (0..1 bottle at mouth), glasses, cap (nurse cap)} */
export const drawPerson = (p, o, opts = {}) => {
  if (opts.skin) o = { ...o, skin: opts.skin };
  const seed = opts.seed ?? 1, G0 = headGeom(seed, o.build ?? 'adult', 'stand');
  const B = { adult: [1.1, 1.4], stout: [1.15, 1.32], kid: [0.85, 1.0] }[o.build ?? 'adult'], tall = (1 + B[0] + B[1]) * G0.HH, ph = opts.phase || 0;
  const bob = opts.mode === 'march' ? 0.02 * tall * Math.cos(4 * Math.PI * ph) : 0;
  const G = { ...G0, hc: G0.hc + bob, chin: G0.chin + bob };
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.present !== undefined) extra.wave = opts.present;
  let hand = null;
  if (opts.give !== undefined) { const k = opts.give; hand = [300 + 1.25 * tw + 25 * u * k, sy + 0.45 * G.HH - 0.25 * G.HH * k]; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH], hand]; }
  if (opts.sip !== undefined) { const k = opts.sip; hand = [300 + 0.5 * tw + 0.4 * tw * (1 - k), G.hc + 0.55 * G.b + 0.4 * G.HH * (1 - k)]; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH], hand]; }
  if (opts.bag || opts.bundle) extra.armsL = [sL, [300 - 1.12 * tw, sy + 0.45 * G.HH], [300 - 1.05 * tw, sy + 0.9 * G.HH]];
  bodyFront(p, o, { ...opts, ...extra });
  if (o.tie) {
    const c = G.chin + 1 * u, hh = 0.34 * G.HH;
    p.poly([[300 - 20 * u, c], [300 + 20 * u, c], [300, c + hh]], '#f4f0e6', 2.4 * u);
    p.poly([[300 - 6 * u, c + 2 * u], [300 + 6 * u, c + 2 * u], [300 + 8 * u, c + hh * 0.8], [300, c + hh], [300 - 8 * u, c + hh * 0.8]], o.tie, 2.2 * u);
  }
  if (opts.glasses) {
    const gy = G.hc - 0.02 * G.b;
    for (const s of [-1, 1]) p.ell(300 + s * 0.36 * G.a, gy, 0.26 * G.a, 0.24 * G.a, null, 3.2 * u);
    p.stroke([[300 - 0.1 * G.a, gy], [300 + 0.1 * G.a, gy]], 3 * u);
  }
  if (opts.cap) { // white nurse cap on top of the hair, low on the head
    const cy = G.hc - G.b + 0.06 * G.HH;
    p.poly([[300 - 0.62 * G.a, cy + 0.02 * G.HH], [300 + 0.62 * G.a, cy + 0.02 * G.HH], [300 + 0.48 * G.a, cy - 0.17 * G.HH], [300 - 0.48 * G.a, cy - 0.17 * G.HH]], '#ffffff', 3 * u);
    p.poly([[300 - 0.1 * G.a, cy - 0.12 * G.HH], [300 + 0.1 * G.a, cy - 0.12 * G.HH], [300 + 0.1 * G.a, cy - 0.04 * G.HH], [300 - 0.1 * G.a, cy - 0.04 * G.HH]], '#d8343a', 0);
    p.poly([[300 - 0.03 * G.a, cy - 0.155 * G.HH], [300 + 0.03 * G.a, cy - 0.155 * G.HH], [300 + 0.03 * G.a, cy - 0.005 * G.HH], [300 - 0.03 * G.a, cy - 0.005 * G.HH]], '#d8343a', 0);
  }
  if (opts.bag) { // doctor's black bag in the left hand
    const x = 300 - 1.05 * tw, y = sy + 0.93 * G.HH;
    p.poly([[x - 44 * u, y + 10 * u], [x + 44 * u, y + 10 * u], [x + 50 * u, y + 66 * u], [x - 50 * u, y + 66 * u]], '#1e1c22', 3 * u);
    p.poly([[x - 44 * u, y + 10 * u], [x + 44 * u, y + 10 * u], [x + 36 * u, y], [x - 36 * u, y]], '#2e2c34', 2.5 * u);
    p.stroke([[x - 16 * u, y], [x - 12 * u, y - 12 * u], [x + 12 * u, y - 12 * u], [x + 16 * u, y]], 3.5 * u);
    p.poly([[x - 5 * u, y + 4 * u], [x + 5 * u, y + 4 * u], [x + 5 * u, y + 12 * u], [x - 5 * u, y + 12 * u]], '#d8b44a', 1.5 * u);
  }
  if (opts.bundle) { // cloth bundle
    const x = 300 - 1.05 * tw, y = sy + 0.93 * G.HH;
    p.poly(ellPts(x, y + 36 * u, 46 * u, 40 * u), '#c8a874', 3 * u);
    p.poly([[x - 12 * u, y - 6 * u], [x + 12 * u, y - 6 * u], [x + 8 * u, y + 2 * u], [x - 8 * u, y + 2 * u]], '#a8885a', 2.5 * u);
  }
  if (hand) drawSmallBottle(p, hand[0], hand[1] - 14 * u, u);
};
/** small medicine bottle (no text) held in a hand at (x, y) */
const drawSmallBottle = (p, x, y, u) => {
  p.poly([[x - 9 * u, y - 18 * u], [x + 9 * u, y - 18 * u], [x + 9 * u, y + 16 * u], [x - 9 * u, y + 16 * u]], '#2a6ad8', 2.5 * u);
  p.poly([[x - 4 * u, y - 26 * u], [x + 4 * u, y - 26 * u], [x + 4 * u, y - 18 * u], [x - 4 * u, y - 18 * u]], '#e8e4dc', 2 * u);
  p.ell(x - 4 * u, y - 8 * u, 2 * u, 6 * u, '#bcd8ff', 0);
};

/** thought bubble with a glowing gene helix, 300 x 300; t = pop 0..1, a.k = glow 0..1, a.ph = twist */
export const drawBubble = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(150, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-150, -150);
  p.ell(60, 270, 14, 12, '#ffffff', 5); p.ell(90, 238, 22, 18, '#ffffff', 5);
  p.ell(170, 120, 118, 100, '#ffffff', 7);
  const glow = a.k || 0;
  if (glow > 0) { g.globalAlpha = 0.45 * glow; p.ell(170, 120, 72, 84, '#7ab0ff', 0); g.globalAlpha = 1; }
  const s1 = [], s2 = [];
  for (let i = 0; i <= 20; i++) { const y = 50 + i * 7, x = 24 * Math.sin(i * 0.55 + (a.ph || 0) * 6.28); s1.push([170 + x, y]); s2.push([170 - x, y]); }
  for (let i = 0; i <= 20; i += 2) p.stroke([s1[i], s2[i]], 5, i % 4 ? '#e85a6a' : '#3a7ad8');
  p.stroke(s1, 9); p.stroke(s1, 5, '#4a8ae8'); p.stroke(s2, 9); p.stroke(s2, 5, '#4a8ae8');
  g.restore();
};
/** blood drop with a missing puzzle piece; t 0..1 the piece pops out and away, 400 x 400 */
export const drawBloodDrop = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t));
  const pts = [[200, 40]]; for (let i = 0; i <= 30; i++) { const a = -Math.PI * 0.2 + (Math.PI * 1.4) * i / 30; pts.push([200 + 125 * Math.cos(a), 245 + 125 * Math.sin(a)]); }
  p.poly(pts, '#c8283a', 9);
  p.ell(150, 210, 22, 40, '#ff8a96', 0, 0, 360, 20);
  const piece = (cx, cy, col, ol) => { p.poly([[cx - 34, cy - 30], [cx - 10, cy - 30], [cx - 10, cy - 44], [cx + 10, cy - 44], [cx + 10, cy - 30], [cx + 34, cy - 30], [cx + 34, cy + 30], [cx - 34, cy + 30]], col, ol); };
  piece(230, 280, '#5a1420', 4);
  if (k < 1) { const off = [70 * k, -150 * Math.sin(Math.PI * Math.min(1, k * 1.2)) - 60 * k]; g.save(); g.globalAlpha = 1 - Math.max(0, (k - 0.8) / 0.2); piece(230 + off[0], 280 + off[1], '#ffd84a', 6); g.restore(); }
  if (k > 0.6) { g.save(); g.font = 'bold 110px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('?', 320, 130); g.fillStyle = '#ffd84a'; g.fillText('?', 320, 130); g.restore(); }
};
/** big medicine bottle, 300 x 500: bright blue liquid, label METHYLENE BLUE; a.ph slosh phase */
export const drawBottle = (p, t, a = {}) => {
  const g = p.g, sl = 10 * Math.sin((a.ph || 0) * 6.28);
  p.poly([[110, 40], [190, 40], [190, 110], [110, 110]], '#e8e4dc', 8);
  p.poly([[125, 110], [175, 110], [175, 150], [125, 150]], '#bcd8e8', 7);
  const body = [[175, 150], [240, 200], [245, 470], [55, 470], [60, 200], [125, 150]];
  p.poly(body, '#d8ecf4', 9);
  g.save(); g.beginPath(); body.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
  g.fillStyle = '#1e5ae8'; g.beginPath(); g.moveTo(40, 230 + sl); g.quadraticCurveTo(150, 230 - sl * 1.5, 260, 230 - sl); g.lineTo(260, 480); g.lineTo(40, 480); g.closePath(); g.fill();
  g.restore();
  p.poly(body, null, 9);
  p.ell(88, 300, 10, 50, '#9ac0ff', 0);
  p.poly([[75, 320], [225, 320], [225, 420], [75, 420]], '#fbf6e8', 6);
  g.save(); g.fillStyle = '#1a2a5a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 21px Georgia, serif'; g.fillText('METHYLENE', 150, 352); g.font = 'bold 34px Georgia, serif'; g.fillText('BLUE', 150, 392); g.restore();
};
/** year sign, 400 x 200: a.icon = text, t = pop */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, s = 0.3 + 0.7 * Math.min(1, Math.max(0, t));
  g.save(); g.translate(200, 100); g.scale(s, s); g.rotate(-0.05);
  p.poly([[-170, -70], [170, -70], [170, 70], [-170, 70]], '#f4e8c8', 8);
  p.poly([[-150, -50], [150, -50], [150, 50], [-150, 50]], null, 3);
  g.fillStyle = '#3a2418'; g.font = 'bold 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.icon || '', 0, 6);
  g.restore();
};
/** cartoon smoke puff (t 0..1), 400 x 400 */
export const drawSmoke = (p, t, a = {}) => {
  const g = p.g, tt = Math.min(1, Math.max(0, t)), s = Math.sin(Math.PI * tt) ** 0.6, seed = a.seed || 1, col = '#d8d2c8';
  const R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  const bl = [];
  for (let i = 0; i < 5; i++) bl.push([200 + (R(i) - 0.5) * 140 * (0.6 + 0.6 * tt), 250 - (R(i + 9) * 90) * (0.4 + 0.6 * tt), (44 + 30 * R(i + 4)) * s]);
  g.fillStyle = '#241726';
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.3); g.fill(); }
  g.fillStyle = col;
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#f4f0ea';
  for (const [x, y, r] of bl) if (r > 10) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.38, 0, 6.3); g.fill(); }
};
/** sparkle, 200 x 200 */
export const drawSpark = (p, t) => {
  const g = p.g, k = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  if (k <= 0.01) return;
  g.save(); g.translate(100, 100); g.scale(k, k);
  p.poly([[0, -90], [18, -18], [90, 0], [18, 18], [0, 90], [-18, 18], [-90, 0], [-18, -18]], '#fff4a0', 6);
  g.restore();
};

export const newPen = (g) => new Pen(g);
