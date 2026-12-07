// Cast for "The Tallest Man Ever" (Robert Wadlow, Alton, Illinois, 1918-1940). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  // Robert at five: a kid's face in a grown-up suit
  bob5: { tie: '#c8343a', jacket: '#3e5a8a', pants: '#3a3e4e', boots: '#2a1e18', hat: 'hair', hair: '#5a3a22', buttons: '#e8c45a', skin: SKINS[0], build: 'kid' },
  bob8: { tie: '#2a6a4a', jacket: '#c8a46a', pants: '#5a4a3a', boots: '#2a1e18', hat: 'hair', hair: '#5a3a22', buttons: '#6a4a2a', skin: SKINS[0], build: 'kid' },
  scout: { jacket: '#b8a26a', pants: '#8a7a4e', boots: '#3a2a1e', hat: 'slouch', cap: '#a8865a', buttons: '#6a5a3a', skin: SKINS[0], scarf: '#d8a020' },
  bob: { tie: '#7a2a3a', jacket: '#3a4256', pants: '#30343e', boots: '#1e1a1e', hat: 'hair', hair: '#4a3020', buttons: '#c8c8c8', skin: SKINS[0] },
  kid1: { jacket: '#e07a3a', pants: '#3b5b9a', boots: '#4a3020', hat: 'cap', cap: '#c83a3a', skin: SKINS[1], build: 'kid' },
  kid2: { jacket: '#f4f0e8', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#c88a3a', dress: '#e8a0b8', skin: SKINS[0], build: 'kid' },
  kid3: { jacket: '#5a9a5a', pants: '#4a4a5a', boots: '#3a2a1e', hat: 'hair', hair: '#2a1e16', skin: SKINS[3], build: 'kid' },
  sk1: { jacket: '#b8a26a', pants: '#8a7a4e', boots: '#3a2a1e', hat: 'slouch', cap: '#a8865a', buttons: '#6a5a3a', skin: SKINS[1], scarf: '#d8a020', build: 'kid' },
  sk2: { jacket: '#b8a26a', pants: '#8a7a4e', boots: '#3a2a1e', hat: 'slouch', cap: '#a8865a', buttons: '#6a5a3a', skin: SKINS[3], scarf: '#d8a020', build: 'kid' },
  dad: { tie: '#2a3a6a', jacket: '#6a5a4a', pants: '#4a4048', boots: '#2a2228', hat: 'hair', hair: '#3a2a1e', buttons: '#c8a050', skin: SKINS[0], moustache: '#3a2a1e' },
  mom: { jacket: '#f4ece0', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#7a4a2a', dress: '#7a9ac8', skin: SKINS[0] },
  man: { tie: '#3a3a3a', jacket: '#8a6a4a', pants: '#4a4a52', boots: '#2a2020', hat: 'bowler', cap: '#3a3030', buttons: '#c8a050', skin: SKINS[1], moustache: '#5a3a24' },
};

/** opts: bodyFront opts + {point, salute, present, carry, rub, glasses, shrug} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.salute !== undefined) { const k = opts.salute; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.25 * G.HH * k], [300 + 1.25 * tw - 0.65 * tw * k, sy + 0.5 * G.HH - 1.15 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.carry) { extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH], [300 + 0.5 * tw, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.3 * G.HH], [300 - 0.5 * tw, sy + 0.58 * G.HH]]; }
  if (opts.hold) { extra.armsR = [sR, [300 + 1.45 * tw, sy + 0.05 * G.HH], [300 + 1.0 * tw, sy - 0.32 * G.HH]]; extra.armsL = [sL, [300 - 1.45 * tw, sy + 0.05 * G.HH], [300 - 1.0 * tw, sy - 0.32 * G.HH]]; }
  if (opts.rub) extra.armsR = [sR, [300 + 1.25 * tw, sy - 0.05 * G.HH], [300 + 0.55 * G.a, G.hc - 0.75 * G.b]];
  if (opts.present !== undefined) extra.wave = opts.present;
  bodyFront(p, o, { ...opts, ...extra });
  const front = opts.mode !== 'side';
  if (o.tie && front && !o.dress) {
    const c = G.chin + 1 * u, hh = (opts.mode === 'sit' ? 0.3 : 0.34) * G.HH;
    p.poly([[300 - 20 * u, c], [300 + 20 * u, c], [300, c + hh]], '#f4f0e6', 2.4 * u);
    p.poly([[300 - 6 * u, c + 2 * u], [300 + 6 * u, c + 2 * u], [300 + 8 * u, c + hh * 0.8], [300, c + hh], [300 - 8 * u, c + hh * 0.8]], o.tie, 2.2 * u);
  }
  if (o.scarf && front) { // scout neckerchief
    const c = G.chin + 2 * u;
    p.poly([[300 - 30 * u, c], [300 + 30 * u, c], [300, c + 0.3 * G.HH]], o.scarf, 2.6 * u);
    p.ell(300, c + 0.08 * G.HH, 8 * u, 7 * u, '#7a5a30', 2 * u);
  }
  if (opts.glasses) {
    const gy = G.hc - 0.02 * G.b;
    for (const s of [-1, 1]) p.ell(300 + s * 0.36 * G.a, gy, 0.24 * G.a, 0.22 * G.a, null, 3.2 * u);
    p.stroke([[300 - 0.12 * G.a, gy], [300 + 0.12 * G.a, gy]], 3 * u);
  }
};

/** swaddled baby in a 300 x 260 canvas; t = wiggle phase, a.awake */
export const drawBaby = (p, t, a = {}) => {
  const w = 6 * Math.sin(t * Math.PI * 2);
  p.poly(ellPts(150, 175, 105, 62), '#f4f0e8', 6);
  p.stroke([[80, 155], [220, 195]], 4, '#d8d0c4'); p.stroke([[90, 205], [210, 165]], 4, '#d8d0c4');
  p.ell(150 + w, 100, 62, 58, SKINS[0], 6);
  p.ell(150 + w, 82, 70, 46, '#a8c8e8', 6, 180, 360); // bonnet
  p.ell(122 + w, 122, 12, 7, '#ffb0b8', 0); p.ell(178 + w, 122, 12, 7, '#ffb0b8', 0);
  if (a.awake) { p.ell(132 + w, 104, 6, 8, INK, 0); p.ell(168 + w, 104, 6, 8, INK, 0); }
  else { p.stroke([[124 + w, 104], [132 + w, 109], [140 + w, 104]], 4); p.stroke([[160 + w, 104], [168 + w, 109], [176 + w, 104]], 4); }
  p.stroke([[140 + w, 130], [150 + w, 136], [160 + w, 130]], 4);
};
/** pencil height mark 220 x 60: a.col, grows with t */
export const drawMark = (p, t, a = {}) => { const k = Math.min(1, Math.max(0.02, t * 3)); p.band([[24, 30], [24 + 172 * k, 30]], a.col || '#c8282e', 16, 4, 'round'); };
/** gland explanation 600 x 600: head with a glowing gland, rising arrows, crossed-out STOP sign (a.k) */
export const drawGland = (p, t, a = {}) => {
  const g = p.g, pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 6), k = Math.min(1, Math.max(0, a.k || 0));
  p.poly(ellPts(300, 340, 185, 215), '#3a4a7a', 9);
  p.poly(ellPts(300, 280, 135, 115), '#e8a0b0', 6);
  for (const [x0, y0, x1, y1] of [[200, 260, 260, 240], [250, 310, 320, 300], [330, 240, 390, 260], [220, 210, 290, 200]]) p.stroke([[x0, y0], [(x0 + x1) / 2, y0 - 14], [x1, y1]], 5, '#b86a80');
  g.save(); g.globalAlpha = 0.45 + 0.35 * pulse; p.ell(300, 390, 50 + 18 * pulse, 50 + 18 * pulse, '#ffe27a', 0); g.restore();
  p.ell(300, 390, 22, 20, '#ffd84a', 6);
  const arr = (x, y) => p.poly([[x - 26, y], [x - 12, y], [x - 12, y + 60], [x + 12, y + 60], [x + 12, y], [x + 26, y], [x, y - 34]], '#5ad06a', 6);
  const rise = (t * 3) % 1;
  arr(70, 500 - 240 * rise); arr(530, 520 - 240 * ((rise + 0.5) % 1));
  const cx = 480, cy = 100, R0 = 68, oct = []; for (let i = 0; i < 8; i++) { const an = rad(22.5 + i * 45); oct.push([cx + R0 * Math.cos(an), cy + R0 * Math.sin(an)]); }
  p.poly(oct, '#d8303a', 7);
  g.fillStyle = '#ffffff'; g.font = 'bold 38px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', cx, cy + 2);
  if (k > 0) { g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 22; const e = 80 * k; g.beginPath(); g.moveTo(cx - e, cy - e); g.lineTo(cx + e, cy + e); g.moveTo(cx + e, cy - e); g.lineTo(cx - e, cy + e); g.stroke();
    g.strokeStyle = '#f4f0e8'; g.lineWidth = 11; g.stroke(); g.restore(); }
};
/** red pointer arrow 300 x 140, pointing left */
export const drawPin = (p) => { p.poly([[20, 70], [110, 15], [110, 45], [280, 45], [280, 95], [110, 95], [110, 125]], '#e83a3a', 7); };
/** green "+" badge 200 x 200 */
export const drawPlus = (p) => { p.ell(100, 100, 80, 80, '#5ad06a', 7); p.band([[100, 55], [100, 145]], '#ffffff', 22, 0, 'round'); p.band([[55, 100], [145, 100]], '#ffffff', 22, 0, 'round'); };
/** campfire flames 300 x 400; t = flicker phase */
export const drawFire = (p, t) => {
  const f = (i) => Math.sin(t * Math.PI * 2 * (1 + i * 0.3) + i * 1.7);
  p.poly([[80 - 8 * f(1), 340], [110, 180 + 20 * f(2)], [140 + 10 * f(3), 60 + 25 * f(1)], [180, 170 + 15 * f(4)], [220 + 8 * f(2), 340]], '#f08a2a', 6);
  p.poly([[110, 340], [135, 220 + 15 * f(3)], [150 + 5 * f(4), 150 + 20 * f(2)], [180, 240 + 10 * f(1)], [192, 340]], '#ffd84a', 0);
  p.band([[60, 360], [240, 330]], '#7a4a2a', 22, 5, 'round'); p.band([[60, 330], [240, 360]], '#6a3e22', 22, 5, 'round');
};
export const newPen = (g) => new Pen(g);
