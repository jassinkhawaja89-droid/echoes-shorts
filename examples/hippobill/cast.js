// Cast for "American Hippo Bill" (1910). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  broussard: { jacket: '#3a3a4a', pants: '#3a3a4a', boots: '#1e1a1a', hat: 'hair', hair: '#2a2020', buttons: '#c8b080', skin: SKINS[0], moustache: '#2a2020', belt: '#2a2a30' },
  chair: { jacket: '#2a2a30', pants: '#2a2a30', boots: '#1e1a1a', hat: 'hair', hair: '#d8d4cc', buttons: '#c8b080', skin: SKINS[0], moustache: '#e8e4dc' },
  rep2: { jacket: '#4a3a2e', pants: '#4a3a2e', boots: '#1e1a1a', hat: 'hair', hair: '#7a5a3a', buttons: '#c8b080', skin: SKINS[1] },
  rep3: { jacket: '#2e3e4e', pants: '#2e3e4e', boots: '#1e1a1a', hat: 'hair', hair: '#9a9490', buttons: '#c8b080', skin: SKINS[2], moustache: '#6a6460' },
  dad: { jacket: '#6a4a3a', pants: '#4a4a52', boots: '#3a2a1e', hat: 'hair', hair: '#5a3a24', buttons: '#c8b080', skin: SKINS[1], moustache: '#5a3a24' },
  mom: { dress: '#5a7aa8', jacket: '#5a7aa8', pants: '#5a7aa8', boots: '#3a2a1e', hat: 'hair', hair: '#8a4a2a', buttons: '#f4f0e6', skin: SKINS[0] },
  boatman: { jacket: '#c8b890', pants: '#5a4a3a', boots: '#3a2a1e', hat: 'boater', cap: '#e8d498', band: '#7a2a2a', buttons: '#6a5a3a', skin: SKINS[2], moustache: '#3a2a1e' },
  drover: { jacket: '#a8a47a', pants: '#5a4a3a', boots: '#4a3020', hat: 'slouch', cap: '#5a4430', buttons: '#6a5a3a', skin: SKINS[0], moustache: '#7a5030', belt: '#4a3020' },
  drover2: { jacket: '#7a5a3a', pants: '#4a4a52', boots: '#3a2a1e', hat: 'cap', cap: '#4a5a3a', buttons: '#c8b080', skin: SKINS[1] },
  dealer: { jacket: '#5a2a4a', pants: '#e0d4b4', boots: '#2a1a14', hat: 'tophat', cap: '#2a2228', band: '#c8a040', buttons: '#e8c45a', skin: SKINS[0], moustache: '#3a2418', belt: '#c8a040' },
  buyer: { jacket: '#4a6a3a', pants: '#6a5a44', boots: '#3a2a1e', hat: 'slouch', cap: '#6a5236', buttons: '#c8b080', skin: SKINS[1], moustache: '#9a7a5a' },
  servant: { jacket: '#9a6a3a', pants: '#4a4a52', boots: '#3a2a1e', hat: 'cap', cap: '#6a3a2a', buttons: '#c8b080', skin: SKINS[2] },
};

const rockAt = (p, x, y, r) => { p.poly([[x - r, y - 0.2 * r], [x - 0.5 * r, y - 0.9 * r], [x + 0.4 * r, y - r], [x + r, y - 0.3 * r], [x + 0.8 * r, y + 0.6 * r], [x - 0.1 * r, y + 0.9 * r], [x - 0.85 * r, y + 0.6 * r]], '#4a4448', 0.18 * r); p.ell(x - 0.3 * r, y - 0.35 * r, 0.25 * r, 0.16 * r, '#7a7478', 0); p.ell(x + 0.35 * r, y + 0.25 * r, 0.12 * r, 0.1 * r, '#2e2a2e', 0); };
/** opts: bodyFront opts + {point, aim (rifle levelled to screen-right), shrug, hold:'rock', holdUp, wavePaper, bruise, purse} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let oo = o;
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.aim !== undefined) {
    oo = { ...o, rifle: false };
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0);
    extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.3 * G.HH], [300 + 1.25 * tw + 20 * u, y]];
    extra.armsL = [sL, [300 - 0.2 * tw, sy + 0.4 * G.HH], [300 + 1.6 * tw + 50 * u, y - 4 * u]];
  }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.present !== undefined) extra.wave = opts.present;
  if (opts.salute !== undefined) { const k = opts.salute; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.25 * G.HH * k], [300 + 1.25 * tw - 0.65 * tw * k, sy + 0.5 * G.HH - 1.15 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.aim !== undefined) { // rifle behind the arms, pointing screen-right
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0), x0 = 300 - 0.3 * tw, x1 = 300 + 1.6 * tw + 150 * u;
    p.band([[x0, y + 10 * u], [300 + 1.3 * tw, y]], '#7a4b2a', 6 * u, 1.5 * u, 'round');
    p.band([[300 + 1.3 * tw, y], [x1, y - 6 * u]], '#8d949c', 2.6 * u, 1.2 * u, 'round');
  }
  if (opts.hold === 'rock') { extra.armsR = [sR, [300 + 1.15 * tw, sy + 0.38 * G.HH], [300 + 0.25 * tw, sy + 0.42 * G.HH]]; extra.armsL = [sL, [300 - 1.15 * tw, sy + 0.38 * G.HH], [300 - 0.25 * tw, sy + 0.42 * G.HH]]; }
  if (opts.wavePaper !== undefined) { const k = opts.wavePaper; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.1 * G.HH], [300 + 1.35 * tw + 12 * u * k, sy - 0.3 * G.HH]]; }
  if (opts.purse) { extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.35 * G.HH], [300 - 0.9 * tw, sy + 0.55 * G.HH]]; }
  if (opts.ginger !== undefined || opts.coins !== undefined) { const k = opts.ginger ?? opts.coins; extra.armsR = [sR, [300 + 1.25 * tw + 20 * u * k, sy + 0.25 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 40 * u * k, sy + 0.35 * G.HH - 0.65 * G.HH * k]]; }
  if (opts.facepalm) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.1 * G.HH], [300 + 0.3 * tw, G.chin - 0.35 * G.HH]]; }
  bodyFront(p, oo, { ...opts, ...extra });
  if (opts.ginger !== undefined) { const k = opts.ginger, hx = 300 + 1.3 * tw + 40 * u * k, hy = sy + 0.35 * G.HH - 0.65 * G.HH * k - 14 * u; gingerAt(p, hx, hy, 22 * u); }
  if (opts.coins !== undefined) { const k = opts.coins, hx = 300 + 1.3 * tw + 40 * u * k, hy = sy + 0.35 * G.HH - 0.65 * G.HH * k - 8 * u; for (let i = 0; i < 3; i++) p.ell(hx - 6 * u + 6 * u * i, hy - 6 * u * i, 9 * u, 4.5 * u, '#e8c040', 1.6 * u); }
  if (opts.facepalm) { p.ell(300 + 0.3 * tw, G.chin - 0.35 * G.HH, 9 * u, 11 * u, o.skin, 2 * u); }
  if (opts.hold === 'rock') rockAt(p, 300, sy + 0.4 * G.HH, 36 * u);
  if (opts.stick) { const hx = 300 + 1.3 * tw + 6 * u, hy = sy + 0.72 * G.HH; p.stroke([[hx - 4 * u, 970], [hx + 2 * u, hy - 0.9 * G.HH]], 4 * u, '#6a4a2a'); p.g.lineWidth = 4 * u; p.g.strokeStyle = '#6a4a2a'; p.g.beginPath(); p.g.arc(hx + 12 * u, hy - 0.9 * G.HH, 10 * u, Math.PI, 2 * Math.PI); p.g.stroke(); }
  if (opts.holdUp) { const k = opts.cheer ?? 1; rockAt(p, 300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k - 22 * u, 22 * u); }
  if (opts.wavePaper !== undefined) { const k = opts.wavePaper, hx = 300 + 1.35 * tw + 12 * u * k, hy = sy - 0.3 * G.HH; p.poly([[hx - 20 * u, hy - 52 * u], [hx + 22 * u, hy - 50 * u], [hx + 20 * u, hy + 6 * u], [hx - 22 * u, hy + 4 * u]], '#f4efe0', 2 * u); p.g.fillStyle = INK; for (let i = 0; i < 4; i++) p.stroke([[hx - 14 * u, hy - 38 * u + i * 10 * u], [hx + 14 * u, hy - 37 * u + i * 10 * u]], 1.5 * u); }
  if (opts.bruise) { const k = opts.bruise, hx = 300 + 0.75 * tw, hy = G.torsoBot - 0.05 * G.HH; p.ell(hx, hy, 30 * u * k, 24 * u * k, '#7a3a9a', 2 * u); p.ell(hx - 4 * u * k, hy - 3 * u * k, 18 * u * k, 13 * u * k, '#a85ab8', 0); p.ell(hx + 6 * u * k, hy + 5 * u * k, 8 * u * k, 6 * u * k, '#5a2a7a', 0); }
  if (opts.purse) { const hx = 300 - 0.9 * tw, hy = sy + 0.62 * G.HH; p.poly([[hx - 26 * u, hy - 6 * u], [hx + 26 * u, hy - 6 * u], [hx + 30 * u, hy + 34 * u], [hx - 30 * u, hy + 34 * u]], '#a8642a', 2 * u); p.poly([[hx - 24 * u, hy - 6 * u], [hx + 24 * u, hy - 6 * u], [hx + 18 * u, hy - 22 * u], [hx - 18 * u, hy - 22 * u]], '#5a2e14', 2 * u); p.ell(hx, hy - 6 * u, 5 * u, 5 * u, '#e0c060', 1.5 * u); }
  if (o.tonsure) { // shaved crown with a ring of hair
    const ht = opts.headTilt || 0; p.rot = ht ? [rad(ht), 300, G.chin, 0, 0] : null;
    p.ell(300, G.hc - 0.74 * G.b, 0.5 * G.a, 0.2 * G.b, o.skin, 2.5 * u);
    p.rot = null;
  }
  if (opts.cheer !== undefined && opts.mug) { const k = opts.cheer, hx = 300 + 1.4 * tw + 10 * u, hy = sy - 0.35 * G.HH - 0.35 * G.HH * k; p.poly([[hx - 9 * u, hy - 22 * u], [hx + 9 * u, hy - 22 * u], [hx + 8 * u, hy + 4 * u], [hx - 8 * u, hy + 4 * u]], '#e8b030', 2 * u); p.ell(hx, hy - 22 * u, 10 * u, 5 * u, '#fbf6e8', 2 * u); }
  if (opts.instr === 'drum') { const hx = 300, hy = sy + 0.95 * G.HH; p.ell(hx, hy + 22 * u, 30 * u, 10 * u, '#c8282e', 2 * u); p.poly([[hx - 30 * u, hy], [hx + 30 * u, hy], [hx + 30 * u, hy + 22 * u], [hx - 30 * u, hy + 22 * u]], '#c8282e', 2 * u); p.ell(hx, hy, 30 * u, 10 * u, '#f4ead0', 2 * u); const k = opts.beat || 0; p.stroke([[hx + 30 * u, hy - 30 * u + 20 * u * k], [hx + 8 * u, hy - 4 * u]], 2.5 * u, '#7a5232'); }
  if (opts.instr === 'fiddle') { const hx = 300 + 0.6 * tw, hy = sy + 0.1 * G.HH; p.ell(hx, hy, 12 * u, 18 * u, '#a8642a', 2 * u, 0, 360, -40); p.stroke([[hx + 8 * u, hy - 12 * u], [hx + 26 * u, hy - 32 * u]], 3 * u, '#5a3a1e'); const k = opts.beat || 0; p.stroke([[hx - 26 * u + 10 * u * k, hy + 22 * u], [hx + 22 * u + 10 * u * k, hy - 8 * u]], 1.6 * u, '#e8d8b0'); }
  if (opts.instr === 'horn') { const hx = 300 + 0.3 * tw, hy = G.chin - 0.28 * G.HH; p.poly([[hx, hy - 3 * u], [hx + 40 * u, hy - 8 * u], [hx + 52 * u, hy - 18 * u], [hx + 52 * u, hy + 14 * u], [hx + 40 * u, hy + 6 * u], [hx, hy + 3 * u]], '#e8b830', 2 * u); }
  if (opts.paper) { const hx = 300 - 1.0 * tw, hy = sy + 0.75 * G.HH; p.poly([[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 20 * u], [hx + 14 * u, hy + 20 * u], [hx - 17 * u, hy + 18 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 10 * u, hy - 12 * u + i * 8 * u], [hx + 9 * u, hy - 11 * u + i * 8 * u]], 1.5 * u); }
};


/** cartoon pig, side view, on the 600 x 1000 canvas (feet at y 975). opts: expr (happy/eat/dazed/shock), chew, upside, angel, legs (walk phase) */
export const drawPig = (p, opts = {}) => {
  const g = p.g, pink = '#f4a6b4', dk = '#d47a8e', W = 1;
  g.save();
  if (opts.upside) { g.translate(300, 900); g.rotate(Math.PI); g.translate(-300, -900); }
  const by = 820, bx = 290;
  const leg = (x, ph) => { const s = Math.sin(ph) * 14; p.poly([[x - 16 + s, by + 40], [x + 16 + s, by + 40], [x + 14 + s, 975], [x - 14 + s, 975]], pink, 7); p.poly([[x - 14 + s, 958], [x + 14 + s, 958], [x + 14 + s, 975], [x - 14 + s, 975]], '#6a3a3a', 5); };
  const ph = (opts.legs || 0) * Math.PI * 2;
  if (opts.angel) { // wings behind
    for (const s of [-1, 1]) { g.save(); g.translate(bx - 10, by - 70); g.rotate(s * 0.25 + 0.15 * Math.sin(opts.flap || 0)); p.ell(s * 70, -60, 70, 110, '#ffffff', 7, 0, 360, s * 25); g.restore(); }
  }
  leg(bx - 95, ph + Math.PI); leg(bx + 75, ph);
  // tail
  g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - 175, by - 20); g.bezierCurveTo(bx - 230, by - 60, bx - 200, by - 110, bx - 225, by - 95); g.stroke();
  g.strokeStyle = pink; g.lineWidth = 6; g.stroke();
  p.ell(bx, by, 185, 115, pink, 8);
  p.ell(bx - 30, by + 40, 120, 50, '#f8bcc8', 0);
  leg(bx - 60, ph); leg(bx + 110, ph + Math.PI);
  // head
  const hx = bx + 175, hy = by - 60 + (opts.chew ? 8 * Math.sin(opts.chew) : 0);
  p.poly([[hx - 30, hy - 70], [hx - 5, hy - 140], [hx + 25, hy - 60]], dk, 7);
  p.ell(hx, hy, 95, 88, pink, 8);
  p.poly([[hx + 10, hy - 75], [hx + 60, hy - 135], [hx + 70, hy - 55]], dk, 7);
  p.ell(hx + 78, hy + 22, 40, 34, '#f28aa0', 7);
  p.dot(hx + 66, hy + 18, 6); p.dot(hx + 90, hy + 18, 6);
  const e = opts.expr || 'happy';
  if (e === 'dazed') { for (const dx of [-12, 30]) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(hx + dx + Math.cos(a) * a * 1.3, hy - 28 + Math.sin(a) * a * 1.3); g.stroke(); } }
  else if (e === 'shock') { for (const dx of [-12, 30]) { p.ell(hx + dx, hy - 28, 16, 18, '#ffffff', 5); p.dot(hx + dx + 3, hy - 26, 6); } }
  else if (e === 'eat') { for (const dx of [-12, 30]) p.arc(hx + dx, hy - 24, 10, 6, 200, 340, 5); }
  else { for (const dx of [-12, 30]) p.arc(hx + dx, hy - 30, 11, 9, 200, 340, 5); }
  if (e === 'happy' || e === 'eat') p.arc(hx + 30, hy + 48, 26, 16, 20, 160, 5);
  if (e === 'shock') p.ell(hx + 34, hy + 56, 12, 14, '#5a1e2a', 4);
  if (opts.angel) { p.ell(hx - 10, hy - 140, 60, 16, null, 0); g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(hx - 10, hy - 150, 58, 15, 0, 0, 6.3); g.stroke(); g.strokeStyle = '#ffd84a'; g.lineWidth = 8; g.stroke(); }
  if (opts.potato) { p.ell(hx + 110, hy + 40, 30, 22, '#b88a50', 5); }
  g.restore();
};

/** cartoon smoke cloud (t 0..1), 400 x 400 */
export const drawSmoke = (p, t, a = {}) => {
  const g = p.g, tt = Math.min(1, Math.max(0, t)), s = Math.sin(Math.PI * tt) ** 0.6, seed = a.seed || 1, col = a.col || '#d8d2c8';
  const R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  const bl = [];
  for (let i = 0; i < 7; i++) bl.push([200 + (R(i) - 0.5) * 180 * (0.6 + 0.6 * tt), 250 - (R(i + 9) * 110) * (0.4 + 0.6 * tt), (48 + 36 * R(i + 4)) * s]);
  g.fillStyle = '#241726';
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.3); g.fill(); }
  g.fillStyle = col;
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#f4f0ea';
  for (const [x, y, r] of bl) if (r > 10) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.38, 0, 6.3); g.fill(); }
};
/** orange flash (t 0..1), 500 x 500 */
export const drawBang = (p, t) => {
  const g = p.g, c = 250, e = 1 - (1 - Math.min(1, t)) ** 2, n = 12;
  if (t > 0.75) return;
  const star = (r0, r1, col, w) => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 2.7)); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fillStyle = col; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = '#241726'; g.stroke(); } };
  star(80 * e + 30, 220 * e + 40, '#ff8a2a', 12); star(50 * e + 20, 140 * e + 25, '#ffd84a'); star(20 * e + 10, 60 * e + 12, '#fff8d8');
};
/** falling autumn leaf, 200 x 200 */
export const drawLeaf = (p, t, a = {}) => { p.ell(100, 100, 60, 30, a.col || '#d8742a', 6, 0, 360, (a.rot || 0)); p.stroke([[50, 100], [150, 100]], 4); };
/** sweat drop, 200 x 200 */
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#8ad0f0', 6); };

/** calendar year card, 360 x 300; a.k = year text, t = pop scale */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String(a.k || ''), 180, 198);
  g.restore();
};

/** speech bubble with big text (a.k), 400 x 300; t = pop scale */
export const drawHic = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(200, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.rotate(-0.08); g.translate(-200, -150);
  const pts = []; for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2, r = 1 + 0.08 * (i % 2); pts.push([200 + Math.cos(an) * 160 * r, 130 + Math.sin(an) * 95 * r]); }
  p.poly(pts, '#ffffff', 8);
  p.poly([[110, 200], [70, 285], [160, 215]], '#ffffff', 8); p.ell(200, 130, 150, 85, '#ffffff', 0);
  g.fillStyle = '#d43a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${String(a.k || 'HIC!').length > 5 ? 66 : 92}px "Arial Black", Arial, sans-serif`; g.fillText(String(a.k || 'HIC!'), 200, 135);
  g.restore();
};
/** sign with two lines of text (a.k = "line1|line2"), 600 x 320 */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.k || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#d43a2a', 6);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${l1.length > 8 ? 76 : 96}px "Arial Black", Arial, sans-serif`; g.fillText(l1, 300, 150);
  g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillStyle = '#d43a2a'; g.fillText(l2 || '', 300, 236);
  g.restore();
};
/** medicine bottle held up by the doctor, 200 x 300 */
export const drawBottle = (p) => { p.poly([[60, 110], [140, 110], [150, 280], [50, 280]], '#7a4a2a', 7); p.poly([[80, 60], [120, 60], [122, 112], [78, 112]], '#7a4a2a', 6); p.poly([[74, 30], [126, 30], [126, 62], [74, 62]], '#d8c8a0', 6); p.poly([[62, 160], [138, 160], [142, 230], [58, 230]], '#f4efe0', 4); };
/** small crescent moon, 300 x 300 */
export const drawMoon = (p) => { const g = p.g; g.save(); p.ell(150, 150, 110, 110, '#fff4c4', 7); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(105, 115, 100, 0, 6.3); g.fill(); g.restore(); };

/** grey space rock, 200 x 200; a.k 'fire' adds a flame trail */
export const drawRock = (p, t, a = {}) => { if (a.k === 'fire') { p.poly([[100, 100], [20, 10], [60, 60], [10, 70], [70, 110]], '#ff8a2a', 5); p.poly([[100, 100], [40, 30], [70, 70], [35, 80], [80, 108]], '#ffd84a', 0); } rockAt(p, 110, 112, 60); };
/** Z letter for snoring, 200 x 200 */
export const drawZ = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, Math.min(1, 1.6 - 1.6 * t)); g.font = '900 120px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('Z', 100, 100); g.fillStyle = '#ffffff'; g.fillText('Z', 100, 100); g.restore(); };
/** roof shingle chip, 200 x 200 */
export const drawChip = (p, t, a = {}) => { p.poly([[40, 70], [160, 50], [150, 130], [55, 150]], a.k ? '#6a4a3a' : '#8a6a52', 7); };
/** moth fluttering out of an empty purse, 200 x 200; a.k = wing phase */
export const drawMoth = (p, t, a = {}) => { const w = a.k ? 0.45 : 1; for (const s of [-1, 1]) p.ell(100 + s * 42 * w, 90, 46 * w, 34, '#c8b8a0', 5, 0, 360, s * 20); p.ell(100, 100, 14, 40, '#8a7a64', 5); p.stroke([[94, 62], [80, 36]], 3); p.stroke([[106, 62], [120, 36]], 3); };
/** meteor streak, 600 x 200: head at the right, tail to the left */
export const drawMeteor = (p) => { const hx = 520, hy = 100, L = 460; p.poly([[hx - L, hy - 4], [hx - 10, hy - 30], [hx + 26, hy], [hx - 10, hy + 30], [hx - L, hy + 4]], '#ff9a3a', 6); p.poly([[hx - L * 0.7, hy - 2], [hx - 8, hy - 17], [hx + 16, hy], [hx - 8, hy + 17], [hx - L * 0.7, hy + 2]], '#ffe27a', 0); p.ell(hx, hy, 24, 24, '#fffbe6', 5); };
/** goose, side view facing right, 300 x 300 (feet at y 290). a.o: { honk, flap, sleep, wide, walk (phase), feet: 'tar'|'sand' } */
export const drawGoose = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, W = '#fbfaf4', S2 = '#d8d6cc', OR = '#f08a2a', FT = o.feet === 'tar' || o.feet === 'sand' ? '#1e1a1e' : OR;
  const hk = o.honk || 0, fl = o.flap || 0, ph = (o.walk || 0) * 6.283;
  for (const [x, s2] of [[140, 1], [168, -1]]) { const dx = o.walk !== undefined ? 12 * Math.sin(ph) * s2 : 0;
    p.stroke([[x, 220], [x + dx, 286]], 7, OR); p.poly([[x + dx - 8, 290], [x + dx + 28, 290], [x + dx + 8, 276]], FT, 3);
    if (o.feet === 'sand') for (let i = 0; i < 6; i++) p.ell(x + dx - 4 + i * 5, 284 + (i % 2) * 3, 2.5, 2.5, '#e8cf8c', 0); }
  p.poly([[46, 168], [18, 140], [30, 186]], W, 5);
  p.ell(130, 180, 92, 54, W, 6);
  if (o.sleep) { p.ell(176, 140, 36, 30, W, 6); p.arc(184, 136, 9, 5, 20, 160, 4); p.poly([[204, 150], [232, 156], [204, 162]], OR, 4); }
  else {
    const hx = 214 + 10 * hk, hy = 62 - 26 * hk;
    p.stroke([[184, 160], [204, 120], [hx - 4, hy + 30]], 34, INK); p.stroke([[184, 160], [204, 120], [hx - 4, hy + 30]], 24, W);
    p.ell(hx, hy, 30, 26, W, 6);
    const op = 4 + 16 * hk;
    p.poly([[hx + 22, hy - 4], [hx + 66, hy - 2 - op * 0.6], [hx + 26, hy + 8]], OR, 4);
    p.poly([[hx + 22, hy + 8], [hx + 60, hy + 6 + op], [hx + 24, hy + 16]], '#d8701e', 4);
    if (o.wide) { p.ell(hx + 6, hy - 8, 11, 13, '#ffffff', 3); p.dot(hx + 9, hy - 8, 5); }
    else { p.ell(hx + 6, hy - 6, 7, 8, '#ffffff', 2.5); p.dot(hx + 8, hy - 6, 4); }
  }
  g.save(); g.translate(170, 158); g.rotate((4 + 70 * fl) * Math.PI / 180);
  p.poly([[0, 0], [-30, -16], [-80, -14], [-118, 4], [-96, 16], [-110, 26], [-80, 30], [-86, 40], [-40, 32], [-8, 22]], S2, 5);
  for (const d of [0, 1, 2]) p.stroke([[-30 - d * 22, 6 + d * 4], [-6 - d * 10, 12 + d * 2]], 2.5, '#b8b6aa');
  g.restore();
};
/** turkey, side view facing right, 300 x 300 (feet at y 290). a.o: { walk, boots, wide, sleep, gobble, proud } */
export const drawTurkey = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, ph = (o.walk || 0) * 6.283, BR = '#7a4a2a', BD = '#5a341e';
  // tail fan behind
  const fan = ['#8a5a30', '#c89048', '#6a3e20', '#d8a858', '#8a5a30', '#b87a3a', '#6a3e20'];
  for (let i = 0; i < 7; i++) { const an = Math.PI * (0.55 + i * 0.13) + (o.proud ? -0.12 : 0); p.ell(110 + Math.cos(an) * 62, 150 - Math.sin(an) * 70, 26, 58, fan[i], 5, 0, 360, -an * 57.3 + 90); p.ell(110 + Math.cos(an) * 100, 150 - Math.sin(an) * 108, 9, 9, '#f4e8c8', 3); }
  for (const [x, s2] of [[140, 1], [168, -1]]) { const dx = o.walk !== undefined ? 12 * Math.sin(ph) * s2 : 0;
    p.stroke([[x, 214], [x + dx, 280]], 7, '#c8783a');
    if (o.boots) { p.poly([[x + dx - 12, 256], [x + dx + 10, 256], [x + dx + 12, 276], [x + dx + 28, 278], [x + dx + 28, 291], [x + dx - 12, 291]], '#5a2e14', 4); p.stroke([[x + dx - 12, 262], [x + dx + 10, 262]], 3, '#c8a060'); }
    else p.poly([[x + dx - 8, 290], [x + dx + 26, 290], [x + dx + 8, 276]], '#c8783a', 3); }
  p.ell(150, 180, 78, 60, BR, 6);
  p.ell(165, 192, 50, 32, BD, 0);
  for (let i = 0; i < 3; i++) p.arc(130 + i * 26, 200, 14, 8, 20, 160, 2.5);
  const hx = 222 + (o.gobble ? 8 : 0), hy = 82 - (o.gobble ? 10 : 0);
  p.stroke([[196, 150], [212, 118], [hx - 2, hy + 22]], 26, INK); p.stroke([[196, 150], [212, 118], [hx - 2, hy + 22]], 18, '#b8a8c8');
  p.ell(hx, hy, 22, 20, '#c8b8d8', 5);
  p.poly([[hx + 16, hy - 2], [hx + 38, hy + 4], [hx + 16, hy + 10]], '#f0b830', 3);
  p.poly([[hx + 14, hy - 10], [hx + 26, hy + 12], [hx + 22, hy + 34], [hx + 12, hy + 14]], '#d8302a', 3);
  p.ell(hx + 2, hy + 24, 10, 14, '#d8302a', 3);
  if (o.sleep) p.arc(hx + 4, hy - 4, 7, 4, 20, 160, 3.5);
  else if (o.wide) { p.ell(hx + 4, hy - 6, 10, 12, '#ffffff', 3); p.dot(hx + 7, hy - 6, 4.5); }
  else { p.ell(hx + 4, hy - 4, 6, 7, '#ffffff', 2.5); p.dot(hx + 6, hy - 4, 3.5); }
  if (o.proud) p.arc(hx + 2, hy - 18, 12, 6, 200, 340, 3);
};
/** thought bubble with a roast bird on a platter, 500 x 400 */
export const drawThoughtRoast = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(60, 370, 16, 14, '#ffffff', 5); p.ell(100, 330, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 220, 150, '#ffffff', 8);
  p.ell(270, 240, 150, 34, '#d8dce4', 6);
  p.ell(270, 190, 100, 60, '#b8662a', 6);
  p.ell(240, 176, 40, 18, '#d8904a', 0);
  for (const s2 of [-1, 1]) { p.stroke([[270 + s2 * 80, 200], [270 + s2 * 120, 150]], 18, '#b8662a'); p.ell(270 + s2 * 126, 142, 14, 12, '#f4f0e6', 4); }
  for (const [x, y] of [[170, 230], [370, 232], [200, 250], [340, 252]]) p.ell(x, y, 12, 9, '#3a8a3a', 3);
  p.ell(320, 236, 8, 8, '#d82a2a', 2.5);
  for (const x of [200, 270, 340]) p.stroke([[x, 110], [x - 8, 80], [x + 4, 56]], 5, '#c8c8d0');
  g.restore();
};
/** sparkle star, 200 x 200 */
export const drawSpark = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.01) return; const r = 90 * k; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], '#fff6c0', 5); };
/** round moon, 240 x 240 */
export const drawMoon2 = (p) => { p.ell(120, 120, 80, 80, '#f8f0c8', 7); p.ell(96, 104, 14, 12, '#e8dca8', 0); p.ell(140, 144, 10, 9, '#e8dca8', 0); };
export const newPen = (g) => new Pen(g);

/** knobbly ginger root centred at x,y with radius r */
export const gingerAt = (p, x, y, r) => {
  const C = '#e8c078', D = '#a8783a', lw = 0.1 * r;
  const fing = [[-0.9, -0.55, 0.32, 0.5, -30], [-0.2, -0.75, 0.3, 0.55, 10], [0.55, -0.6, 0.28, 0.5, 35], [1.05, -0.05, 0.27, 0.42, 70]];
  for (const [a, b, rx, ry, rot] of fing) p.ell(x + a * r, y + b * r, rx * r, ry * r, C, lw, 0, 360, rot);
  p.ell(x, y + 0.15 * r, 1.05 * r, 0.42 * r, C, lw, 0, 360, -5);
  for (const a of [-0.6, -0.2, 0.25, 0.65]) p.stroke([[x + a * r, y - 0.1 * r], [x + (a + 0.06) * r, y + 0.42 * r]], 0.05 * r, D);
  for (const [a, b] of fing) p.stroke([[x + (a - 0.15) * r, y + (b - 0.05) * r], [x + (a + 0.15) * r, y + (b - 0.1) * r]], 0.04 * r, D);
};
/** big ginger root, 300 x 220 (glow ring behind when a.o.shine) */
export const drawGinger = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(150, 110); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.rotate(-0.12); g.translate(-150, -110);
  if (a.o && a.o.shine) { p.ell(150, 110, 135, 95, '#fff3b0', 0); }
  gingerAt(p, 140, 120, 80); g.restore();
};
/** gold coin, 200 x 200 */
export const drawCoin = (p, t, a = {}) => { const w = Math.abs(Math.cos((a.k || 0) * Math.PI)) * 0.85 + 0.15; p.ell(100, 100, 70 * w, 70, '#f0c840', 7); if (w > 0.5) p.ell(100, 100, 46 * w, 46, null, 4); };
/** buzzing fly, 200 x 200; a.k wing phase */
export const drawFly = (p, t, a = {}) => { const w = a.k ? 0.5 : 1; for (const s of [-1, 1]) p.ell(100 + s * 30, 70 - 6 * w, 30, 22 * w, '#e8f4ff', 4, 0, 360, s * 30); p.ell(100, 105, 26, 34, '#2a2a30', 5); p.dot(92, 86, 5, '#e02a2a'); p.dot(108, 86, 5, '#e02a2a'); };
/** exclamation mark, 200 x 300 */
export const drawMark = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(100, 150); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-100, -150);
  g.font = '900 240px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText(a.k || '!', 100, 160); g.fillStyle = a.col || '#ffd23a'; g.fillText(a.k || '!', 100, 160); g.restore(); };
/** red rubber stamp text, 600 x 320; a.k text, t 0..1 slams in */
export const drawStampT = (p, t, a = {}) => { const g = p.g, v = Math.max(0, Math.min(1, t)); if (v <= 0) return; g.save(); g.translate(300, 160); g.rotate(-0.18); g.scale(1.8 - 0.8 * v, 1.8 - 0.8 * v); g.globalAlpha = Math.min(1, v * 1.5);
  g.fillStyle = 'rgba(255,250,240,0.85)'; g.fillRect(-250, -95, 500, 190); g.strokeStyle = '#d02a2a'; g.lineWidth = 16; g.strokeRect(-250, -95, 500, 190); g.fillStyle = '#d02a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${String(a.k).length > 6 ? 104 : 128}px "Arial Black", Arial, sans-serif`; g.fillText(a.k || 'FINED!', 0, 8); g.restore(); };
/** horse, side view facing right, 900 x 800 (hooves at y 760). a.o: { old 0..1, tail 0..1 (drag..high), head 0..1 (low..high), gait phase, prance 0..1 (front legs up), eye 'sleepy'|'open'|'wide', swish } */
export const drawHorse = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, ph = (o.gait || 0) * Math.PI * 2, B = '#9a6a40', D = '#7a4e2c', M = '#3a2418';
  const old = o.old ?? 0, tl = o.tail ?? 0.5, hd = o.head ?? 0.6, pr = o.prance ?? 0;
  const sag = 22 * old, bx = 430, by = 420 + 0.5 * sag - 30 * pr;
  g.save(); if (pr) { g.translate(250, 740); g.rotate(-0.18 * pr); g.translate(-250, -740); }
  const leg = (x, sw, col, front) => { const up = front ? pr : 0; const kx = x + 26 * Math.sin(sw) + 60 * up, ky = 600 - 60 * up, fx = x + 40 * Math.sin(sw + 0.6) + 20 * up, fy = 740 - 150 * up;
    p.stroke([[x, by + 40], [kx, ky], [fx, fy]], 50, INK); p.stroke([[x, by + 40], [kx, ky], [fx, fy]], 38, col); p.poly([[fx - 24, fy - 6], [fx + 26, fy - 6], [fx + 28, fy + 20], [fx - 26, fy + 20]], '#2a1e18', 5); };
  leg(310, ph + Math.PI, D, false); leg(590, ph, D, true);
  // tail: root at the rump, tip from dragging (down) to held high
  const rx = bx - 215, ry = by - 50, tip = [rx - 40 - 60 * tl, ry + 330 - 470 * tl], mid = [rx - 70 - 10 * tl, ry + 150 - 180 * tl + 40 * tl];
  const sw = (o.swish || 0) * 18;
  p.stroke([[rx, ry], [mid[0] + sw, mid[1]], [tip[0] + 2 * sw, tip[1]]], 62, INK); p.stroke([[rx, ry], [mid[0] + sw, mid[1]], [tip[0] + 2 * sw, tip[1]]], 48, M);
  p.stroke([[rx - 6, ry + 10], [mid[0] + sw + 6, mid[1] + 6], [tip[0] + 2 * sw + 10, tip[1] + 10]], 8, '#5a3a24');
  // body with a sagging back when old
  const top = by - 105 + sag, bot = by + 100;
  p.poly([[bx - 230, by - 30], [bx - 200, by - 95], [bx - 90, top - 5], [bx + 10, top + sag * 0.4], [bx + 120, top - 5], [bx + 210, by - 100], [bx + 240, by - 20], [bx + 220, by + 60], [bx + 100, bot], [bx - 100, bot], [bx - 210, by + 60]], B, 8);
  if (old > 0.3) for (let i = 0; i < 3; i++) p.stroke([[bx - 20 + i * 40, by - 20], [bx - 30 + i * 40, by + 50]], 4, D);
  // neck + head: head high (young) or hanging low (old)
  const nx = bx + 170, ny = by - 60, hx = lerp(810, 760, hd), hy = lerp(500, 175, hd), hr = lerp(55, -20, hd);
  const nm = [lerp(nx + 120, nx + 80, hd), lerp(ny + 10, ny - 120, hd)];
  p.stroke([[nx, ny], nm, [hx - 30, hy - 10]], 118, INK); p.stroke([[nx, ny], nm, [hx - 30, hy - 10]], 102, B);
  // mane
  p.stroke([[nx - 30, ny - 50], [nm[0] - 30, nm[1] - 40], [hx - 60, hy - 50]], 28, INK); p.stroke([[nx - 30, ny - 50], [nm[0] - 30, nm[1] - 40], [hx - 60, hy - 50]], 18, M);
  g.save(); g.translate(hx, hy); g.rotate(rad(hr));
  const earDrop = 0.9 * old;
  for (const ex of [-30, -10]) { g.save(); g.translate(ex, -40); g.rotate(earDrop * (ex < -20 ? -1.2 : -0.8)); p.poly([[-12, 0], [0, -52], [14, 0]], B, 5); g.restore(); }
  p.ell(10, 0, 92, 54, B, 8, 0, 360, 22); p.ell(72, 28, 36, 30, '#b88a5a', 5);
  p.dot(84, 26, 5);
  if (old > 0.5) p.stroke([[60, 56], [80, 66], [96, 58]], 7, '#b88a5a'); // droopy lip
  const ey = -14, exx = -8, e = o.eye || 'open';
  if (e === 'wide') { p.ell(exx, ey, 20, 24, '#ffffff', 4); p.dot(exx + 6, ey, 8); }
  else if (e === 'sleepy') { p.ell(exx, ey, 13, 12, '#ffffff', 4); p.poly([[exx - 15, ey - 13], [exx + 15, ey - 13], [exx + 15, ey + 1], [exx - 15, ey + 1]], B, 0); p.stroke([[exx - 14, ey + 1], [exx + 14, ey + 1]], 4); p.dot(exx + 3, ey + 5, 4); }
  else { p.ell(exx, ey, 13, 15, '#ffffff', 4); p.dot(exx + 4, ey + 1, 6); }
  g.restore();
  leg(340, ph, B, false); leg(620, ph + Math.PI, B, true);
  g.restore();
};
const lerp = (a, b, t) => a + (b - a) * t;

/** hippo, side view facing right, 900 x 600 (feet at y 570). a.o: { chomp 0..1 (mouth open), gait phase, eye 'open'|'happy'|'sad', weed (green in mouth) } */
export const drawHippo = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, ph = (o.gait || 0) * Math.PI * 2, B = '#8a7c92', D = '#6a5c74', P = '#d8a0a8';
  const leg = (x, sw, col) => { const lift = Math.max(0, Math.sin(sw)) * 18; p.poly([[x - 46, 380], [x + 46, 380], [x + 42 + 10 * Math.cos(sw), 560 - lift], [x - 42 + 10 * Math.cos(sw), 560 - lift]], col, 8); p.stroke([[x - 30 + 10 * Math.cos(sw), 556 - lift], [x - 30 + 10 * Math.cos(sw), 540 - lift]], 4); p.stroke([[x + 6 + 10 * Math.cos(sw), 556 - lift], [x + 6 + 10 * Math.cos(sw), 540 - lift]], 4); };
  leg(250, ph + Math.PI, D); leg(560, ph, D);
  // tail
  p.stroke([[110, 300], [80, 330], [86, 360]], 18, INK); p.stroke([[110, 300], [80, 330], [86, 360]], 10, B);
  // body
  p.ell(390, 330, 300, 170, B, 9); p.ell(400, 420, 230, 60, P, 0); p.ell(330, 250, 120, 40, '#a698ae', 0);
  // head: big snout, jaw opens by chomp
  const k = o.chomp || 0, hx = 690, hy = 270;
  g.save(); g.translate(hx, hy + 40); g.rotate(0.5 * k); g.translate(-hx, -hy - 40);
  p.poly([[640, 300], [840, 300], [860, 330], [840, 360], [650, 360]], P, 7);
  for (const x of [700, 800]) p.poly([[x - 10, 300], [x + 10, 300], [x, 330]], '#ffffff', 4);
  g.restore();
  if (k > 0.15) p.poly([[650, 300], [840, 290], [840, 300], [650, 310]], '#7a2a3a', 0);
  g.save(); g.translate(hx, hy + 30); g.rotate(-0.35 * k); g.translate(-hx, -hy - 30);
  p.ell(650, 230, 110, 100, B, 8);
  p.poly([[640, 190], [820, 210], [870, 250], [870, 300], [820, 310], [650, 300]], B, 8);
  if (k > 0.15) for (const x of [720, 820]) p.poly([[x - 10, 304], [x + 10, 304], [x, 280]], '#ffffff', 4);
  p.ell(840, 225, 14, 10, D, 4); p.ell(800, 218, 12, 9, D, 4);
  for (const ex of [600, 640]) p.ell(ex, 140, 20, 26, B, 6, 0, 360, -15);
  p.ell(610, 146, 9, 13, P, 0, 0, 360, -15);
  const e = o.eye || 'open';
  if (e === 'happy') { p.stroke([[680, 190], [700, 176], [720, 190]], 7); }
  else if (e === 'sad') { p.ell(700, 190, 17, 15, '#ffffff', 5); p.dot(704, 196, 7); p.stroke([[682, 170], [718, 162]], 6); p.ell(712, 222, 6, 10, '#9fd4ff', 3); }
  else { p.ell(700, 188, 19, 21, '#ffffff', 5); p.dot(706, 190, 8); }
  if (o.weed) { for (let i = 0; i < 4; i++) p.stroke([[850, 290], [880 + 22 * i, 250 + 30 * (i % 2)]], 10, '#3a8a3a'); p.ell(905, 262, 22, 16, '#b88ad8', 4); }
  g.restore();
  leg(290, ph, B); leg(600, ph + Math.PI, B);
};
/** newspaper sheet with headline, 400 x 300 (a.k = 'L1|L2') */
export const drawPaper = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return;
  g.save(); g.translate(200, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.rotate(-0.06 * (1 - k)); g.translate(-200, -150);
  p.poly([[20, 20], [380, 30], [372, 280], [26, 270]], '#f4efe0', 7);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 26px Georgia, serif'; g.fillText('THE DAILY NEWS  1910', 200, 54);
  p.stroke([[40, 74], [360, 78]], 3);
  const [l1, l2] = String(a.k || '').split('|');
  g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillText(l1 || '', 200, 120); g.fillStyle = '#b82a2a'; g.fillText(l2 || '', 200, 170);
  for (let i = 0; i < 4; i++) p.stroke([[44, 206 + i * 18], [i % 2 ? 300 : 350, 208 + i * 18]], 4, '#8a8a96');
  g.restore();
};
/** idea light bulb, 300 x 300 */
export const drawBulb = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-150, -150);
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; p.stroke([[150 + Math.cos(an) * 95, 130 + Math.sin(an) * 95], [150 + Math.cos(an) * 130, 130 + Math.sin(an) * 130]], 9, '#f6d84a'); }
  p.ell(150, 125, 62, 64, '#fff2a0', 8); p.poly([[122, 185], [178, 185], [172, 228], [128, 228]], '#a8b0b8', 6); g.restore(); };
/** thought bubble with a roast on a plate, 500 x 400 */
export const drawSplash = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0 || k >= 1) return; const g = p.g; g.save(); g.globalAlpha = 1 - k * k;
  for (let i = 0; i < 9; i++) { const an = Math.PI * (0.1 + 0.8 * i / 8), r = 60 + 120 * k; p.ell(200 + Math.cos(an) * r * 1.3, 220 - Math.sin(an) * r, 22 - 8 * k, 26 - 8 * k, '#cfeaff', 4); }
  g.restore(); };
