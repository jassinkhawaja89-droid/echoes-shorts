// Cast for "The Nobel medals dissolved in acid" (Copenhagen 1940-1952). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars, fxBurst };

export const OUTFITS = {
  hev: { jacket: '#f2f2ec', pants: '#3a3a44', boots: INK, hat: 'hair', hair: '#2a2420', buttons: '#b8bcc8', skin: SKINS[0], moustache: '#2a2420' },
  laue: { jacket: '#5a5a66', pants: '#3a3a44', boots: INK, hat: 'hair', hair: '#d8d4cc', buttons: '#c8c0b0', skin: SKINS[1], moustache: '#c8c4bc' },
  franck: { jacket: '#3a4a6a', pants: '#2a2e3a', boots: INK, hat: 'hair', hair: '#5a4a3a', buttons: '#c8a040', skin: SKINS[2], build: 'stout' },
  sold1: { jacket: '#6a6e62', pants: '#4a4e44', boots: INK, hat: 'cap', cap: '#5a5e54', buttons: '#9a9a8a', skin: SKINS[0] },
  sold2: { jacket: '#6a6e62', pants: '#4a4e44', boots: INK, hat: 'cap', cap: '#5a5e54', buttons: '#9a9a8a', skin: SKINS[1] },
  dane1: { jacket: '#b8783a', pants: '#3a4a6a', boots: '#3a2a1e', hat: 'bowler', buttons: '#5a3a1e', skin: SKINS[0], moustache: '#7a5a3a' },
  dane2: { jacket: '#5a8a6a', pants: '#3a3040', boots: '#2a1e1e', hat: 'bonnet', dress: '#5a8a6a', skin: SKINS[2] },
};

/** opts: bodyFront opts + {point, shrug, cheer, carry, medal, dropR, scratch} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // gold medal held up at the chest in the right hand (k 0..1 raise)
  const mx = 300 + 0.9 * tw, my = sy + 0.45 * G.HH - 0.2 * G.HH * (opts.medal ?? 0);
  if (opts.medal !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.4 * G.HH], [mx + 10 * u, my + 16 * u]];
  if (opts.scratch !== undefined) { const k = opts.scratch; extra.armsR = [sR, [300 + 1.5 * tw + 8 * u, sy - 0.05 * G.HH], [300 + 0.95 * tw + 4 * u * k, G.hc - 0.35 * G.b]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.medal !== undefined) medalAt(p, mx, my, 24 * u);
};

/** gold medal disc with a generic embossed profile, centred at (x, y), radius r */
export const medalAt = (p, x, y, r, shine = 0) => {
  const g = p.g;
  p.ell(x, y, r, r, '#e8b830', r * 0.12);
  p.ell(x, y, r * 0.78, r * 0.78, '#f4cc48', r * 0.05);
  // profile silhouette facing left
  g.beginPath(); g.moveTo(x + r * 0.35, y + r * 0.55); g.lineTo(x + r * 0.35, y + r * 0.2); g.quadraticCurveTo(x + r * 0.5, y - r * 0.15, x + r * 0.2, y - r * 0.45);
  g.quadraticCurveTo(x - r * 0.15, y - r * 0.6, x - r * 0.3, y - r * 0.3); g.lineTo(x - r * 0.42, y - r * 0.08); g.lineTo(x - r * 0.3, y); g.lineTo(x - r * 0.32, y + r * 0.15);
  g.quadraticCurveTo(x - r * 0.15, y + r * 0.3, x - r * 0.12, y + r * 0.55); g.closePath(); g.fillStyle = '#c8962a'; g.fill();
  g.lineWidth = r * 0.06; g.strokeStyle = '#9a6e1a'; g.stroke();
  p.ell(x - r * 0.4, y - r * 0.45, r * 0.16, r * 0.1, '#fff4c0', 0);
  if (shine) { g.save(); g.globalAlpha = shine; p.ell(x + r * 0.3, y - r * 0.5, r * 0.22, r * 0.12, '#ffffff', 0); g.restore(); }
};
/** medal fx card 300 x 300: pops in with t (scale), a.o.wob = tilt in degrees, a.o.shine */
export const drawMedal = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const o = a.o || {};
  const s = k < 1 ? 0.2 + 0.8 * (1 - (1 - k) ** 3) * (1 + 0.15 * Math.sin(k * Math.PI)) : 1, sq = o.sq ?? 1;
  g.save(); g.translate(150, 150); g.rotate((o.wob || 0) * Math.PI / 180); g.scale(s * sq, s); g.translate(-150, -150);
  medalAt(p, 150, 150, 120, o.shine || 0); g.restore();
};
/** gold lump in a small dish, 400 x 300 */
export const drawGold = (p, t) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const s = 0.3 + 0.7 * (1 - (1 - k) ** 3);
  g.save(); g.translate(200, 230); g.scale(s, s); g.translate(-200, -230);
  p.ell(200, 240, 160, 40, '#e8ecf0', 7); p.ell(200, 228, 130, 26, '#c8ccd4', 4);
  p.poly([[110, 225], [140, 160], [200, 140], [260, 158], [292, 222]], '#f0c040', 7);
  p.poly([[150, 190], [185, 160], [205, 175], [175, 205]], '#fff0a0', 0); g.restore(); };
/** tear-off calendar sheet with a year, 360 x 330 */
export const drawYear = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const s = 0.3 + 0.7 * (1 - (1 - k) ** 3); g.save(); g.translate(180, 165); g.scale(s, s); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1940), 180, 198); g.restore(); };
/** red rubber stamp with text, 500 x 320 (never mirrored) */
export const drawStamp = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const s = 1.6 - 0.6 * Math.min(1, k * 3);
  g.save(); g.translate(250, 160); g.rotate(-10 * Math.PI / 180); g.scale(s, s);
  g.lineWidth = 16; g.strokeStyle = '#d42a36'; g.strokeRect(-210, -85, 420, 170); g.lineWidth = 6; g.strokeRect(-190, -66, 380, 132);
  g.fillStyle = '#d42a36'; g.font = '900 84px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((a.o && a.o.text) || 'BANNED', 0, 6);
  g.restore(); };
/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 18 * (1 - k) + 5;
    p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], i % 2 ? '#fff4a0' : '#ffffff', 3); } };
/** warm light rays, 500 x 500 */
export const drawGlow = (p, t) => { const g = p.g;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (i % 2) * 0.08, r1 = i % 2 ? 190 : 240, w = 0.11;
    g.beginPath(); g.moveTo(250, 250); g.lineTo(250 + r1 * Math.cos(a - w), 250 + r1 * Math.sin(a - w)); g.lineTo(250 + r1 * Math.cos(a + w), 250 + r1 * Math.sin(a + w)); g.closePath();
    g.fillStyle = i % 2 ? '#ffe680' : '#fff4b8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#f0c040'; g.stroke(); }
  g.beginPath(); g.arc(250, 250, 80, 0, 6.3); g.fillStyle = '#fff8d0'; g.fill(); };
/** rising bubbles, 200 x 400; t = phase 0..1 */
export const drawBubbles = (p, t, a = {}) => { const s = (a.o && a.o.seed) || 0;
  for (let i = 0; i < 7; i++) { const ph = (t + i / 7) % 1, x = 100 + 55 * Math.sin(i * 2.3 + s + ph * 3), y = 380 - 360 * ph, r = 8 + 10 * ((i * 37) % 5) / 5;
    p.ell(x, y, r, r, (a.o && a.o.col) || '#ffd8a0', 3); } };

export const newPen = (g) => new Pen(g);
