// Cast for "The Boy Who Invented the Popsicle" (Frank Epperson, Oakland 1905-1925). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  frank: { jacket: '#3a6aa8', pants: '#6a5040', boots: '#4a3020', hat: 'cap', cap: '#7a5a3a', skin: SKINS[0], build: 'kid' },
  frankMan: { jacket: '#5a6a7a', pants: '#3a3a48', boots: '#3a2a1e', hat: 'cap', cap: '#6a5a4a', skin: SKINS[0], buttons: '#d8c890' },
  kidA: { jacket: '#d84a5a', pants: '#3a3040', boots: '#5a3a2a', hat: 'hair', hair: '#7a4a20', dress: '#d84a5a', skin: SKINS[1], build: 'kid' },
  kidB: { jacket: '#4a9a5a', pants: '#3b5b9a', boots: '#4a3020', hat: 'cap', cap: '#e2a03c', skin: SKINS[0], build: 'kid' },
  biz: { jacket: '#2a2a34', pants: '#3a3a44', boots: INK, hat: 'tophat', skin: SKINS[2], moustache: '#3a2a1e', buttons: '#e0c060', build: 'stout' },
};

/** red ice pop on a wooden stick, centred at (x, y) = middle of the ice; s = scale unit */
const popAt = (p, x, y, s, bite = 0) => {
  p.poly([[x - 3 * s, y + 22 * s], [x + 3 * s, y + 22 * s], [x + 3 * s, y + 46 * s], [x - 3 * s, y + 46 * s]], '#e0b878', 2 * s);
  const top = y - 26 * s;
  const pts = [[x - 14 * s, y + 24 * s], [x + 14 * s, y + 24 * s], [x + 14 * s, top + 8 * s], [x + 10 * s, top], [x - 10 * s, top], [x - 14 * s, top + 8 * s]];
  p.poly(pts, '#e8323c', 2.5 * s);
  p.poly([[x - 9 * s, y + 18 * s], [x - 5 * s, y + 18 * s], [x - 5 * s, top + 8 * s], [x - 9 * s, top + 10 * s]], '#ff8a90', 0);
  for (let i = 0; i < 3; i++) p.ell(x + (i - 1) * 7 * s, top + 3 * s, 2 * s, 2 * s, '#ffe8ea', 0);
};
const crateAt = (p, x, y, s) => {
  for (let i = 0; i < 5; i++) { const px = x - 30 * s + i * 15 * s; p.poly([[px - 5 * s, y - 38 * s], [px + 5 * s, y - 38 * s], [px + 5 * s, y - 10 * s], [px - 5 * s, y - 10 * s]], ['#e8323c', '#f0a030', '#8a4ac8', '#e8323c', '#4ab0e0'][i], 1.8 * s); }
  p.poly([[x - 44 * s, y - 16 * s], [x + 44 * s, y - 16 * s], [x + 44 * s, y + 26 * s], [x - 44 * s, y + 26 * s]], '#c89a5a', 2.5 * s);
  for (const dy of [-2, 12]) p.stroke([[x - 42 * s, y + dy * s], [x + 42 * s, y + dy * s]], 1.6 * s, '#8a6232');
};
const coinAt = (p, x, y, r) => { p.ell(x, y, r, r, '#f0c040', r * 0.18); p.ell(x, y, r * 0.6, r * 0.6, null, r * 0.1); };

/** opts: bodyFront opts + {point, cheer, hug, packet, stir, reach, pop:'hold'|'lick'|'up', pockets, give, take, crate, coin} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsL = [sL, [300 - 1.25 * tw - 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 - 1.3 * tw - 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.hug) { extra.armsR = [sR, [300 + 0.9 * tw, sy + 0.42 * G.HH], [300 - 0.5 * tw, sy + 0.18 * G.HH]]; extra.armsL = [sL, [300 - 0.9 * tw, sy + 0.45 * G.HH], [300 + 0.5 * tw, sy + 0.22 * G.HH]]; }
  let packetH = null, popH = null, coinH = null;
  if (opts.packet !== undefined) { const k = opts.packet; packetH = [300 + 1.45 * tw + 30 * u, sy - 0.2 * G.HH + 6 * u * k]; extra.armsR = [sR, [300 + 1.3 * tw, sy - 0.02 * G.HH], packetH]; }
  if (opts.stir !== undefined) { const k = opts.stir; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.22 * G.HH], [300 + 1.7 * tw + 44 * u + 7 * u * k, sy + 0.12 * G.HH]]; }
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.18 * G.HH], [300 + 1.6 * tw + 46 * u * k, sy + 0.34 * G.HH - 0.08 * G.HH * k]]; }
  if (opts.pop === 'hold') { popH = [300 + 0.95 * tw, sy + 0.22 * G.HH]; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.42 * G.HH], popH]; }
  if (opts.pop === 'lick') { popH = [300 + 0.55 * tw, G.chin + 0.06 * G.HH]; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.3 * G.HH], popH]; }
  if (opts.pop === 'up') { popH = [300 + 1.45 * tw + 10 * u, sy - 0.62 * G.HH]; extra.armsR = [sR, [300 + 1.4 * tw, sy - 0.15 * G.HH], popH]; }
  if (opts.pockets !== undefined) { const k = opts.pockets; extra.armsR = [sR, [300 + 1.35 * tw + 6 * u * k, sy + 0.3 * G.HH], [300 + 1.5 * tw + 18 * u * k, sy + 0.55 * G.HH - 0.15 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw - 6 * u * k, sy + 0.3 * G.HH], [300 - 1.5 * tw - 18 * u * k, sy + 0.55 * G.HH - 0.15 * G.HH * k]]; }
  if (opts.give !== undefined) { const k = opts.give; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH], [300 + 1.4 * tw + 40 * u * k, sy + 0.3 * G.HH]]; }
  if (opts.take) { extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.25 * G.HH], [300 - 1.4 * tw - 34 * u, sy + 0.3 * G.HH]]; }
  if (opts.crate) { extra.armsR = [sR, [300 + 1.15 * tw, sy + 0.38 * G.HH], [300 + 0.55 * tw, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.15 * tw, sy + 0.38 * G.HH], [300 - 0.55 * tw, sy + 0.5 * G.HH]]; }
  if (opts.coin) { coinH = [300 - 0.6 * tw, sy + 0.32 * G.HH]; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.42 * G.HH], coinH]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.pockets !== undefined) { const k = opts.pockets; for (const s of [-1, 1]) p.poly([[300 + s * 0.7 * tw, G.torsoBot - 0.1 * G.HH], [300 + s * (0.7 * tw + 26 * u * k), G.torsoBot - 0.08 * G.HH], [300 + s * (0.72 * tw + 20 * u * k), G.torsoBot + 0.06 * G.HH + 10 * u * k], [300 + s * 0.68 * tw, G.torsoBot + 0.02 * G.HH]], '#f4efe0', 2 * u); }
  if (packetH) { const [hx, hy] = packetH; p.poly([[hx - 12 * u, hy - 22 * u], [hx + 12 * u, hy - 16 * u], [hx + 10 * u, hy + 10 * u], [hx - 14 * u, hy + 4 * u]], '#f4d24a', 2 * u); p.poly([[hx - 8 * u, hy - 10 * u], [hx + 6 * u, hy - 6 * u], [hx + 5 * u, hy + 2 * u], [hx - 9 * u, hy - 2 * u]], '#e8323c', 0); }
  if (popH) popAt(p, popH[0], popH[1] - (opts.pop === 'lick' ? 4 * u : 26 * u), u * 0.95);
  if (opts.give !== undefined) { const k = opts.give, hx = 300 + 1.4 * tw + 40 * u * k, hy = sy + 0.3 * G.HH; p.poly([[hx - 4 * u, hy - 30 * u], [hx + 36 * u, hy - 28 * u], [hx + 34 * u, hy + 22 * u], [hx - 6 * u, hy + 20 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx + 2 * u, hy - 18 * u + i * 9 * u], [hx + 28 * u, hy - 17 * u + i * 9 * u]], 1.5 * u); p.stroke([[hx + 4 * u, hy + 14 * u], [hx + 14 * u, hy + 10 * u], [hx + 24 * u, hy + 15 * u]], 1.8 * u, '#2a4a9a'); }
  if (opts.crate) crateAt(p, 300, sy + 0.5 * G.HH, u);
  if (coinH) coinAt(p, coinH[0], coinH[1] - 6 * u, 9 * u);
};

/** glass of soda, 300 x 400. a.k = "stir|frozen|fizz|level|out" */
export const drawGlass = (p, t, a = {}) => {
  const [stir, frozen, fizz, level, out] = String(a.k || '0|0|0|1|0').split('|').map(Number);
  const g = p.g, top = 110, bot = 370, wT = 70, wB = 54;
  const lx = (y) => 150 - (wB + (wT - wB) * (bot - y) / (bot - top)), rx = (y) => 300 - lx(y);
  const ly = bot - (bot - top - 40) * level;
  // stick behind the front glass wall
  if (!out) { const ang = 0.25 * stir, sx = 150 + 20 * stir; g.save(); g.translate(sx, 300); g.rotate(ang); p.poly([[-7, -230], [7, -230], [7, 60], [-7, 60]], '#e0b878', 4); g.restore(); }
  // liquid
  if (!out) {
    const col = frozen > 0.5 ? '#ff4a5a' : '#e8323c';
    p.poly([[lx(ly), ly], [rx(ly), ly], [rx(bot - 6), bot - 6], [lx(bot - 6), bot - 6]], col, 0);
    if (frozen > 0) { g.save(); g.globalAlpha = Math.min(1, frozen); p.poly([[lx(ly), ly], [rx(ly), ly], [rx(ly + 22), ly + 22], [lx(ly + 22), ly + 22]], '#ffd8dc', 0); for (let i = 0; i < 5; i++) p.poly([[lx(bot) + 14 + i * 22, ly + 30 + (i % 2) * 40], [lx(bot) + 24 + i * 22, ly + 50 + (i % 2) * 40], [lx(bot) + 14 + i * 22, ly + 70 + (i % 2) * 40]], '#ffffff', 0); g.restore(); }
    if (fizz) for (let i = 0; i < 7; i++) p.ell(110 + (i * 37) % 80, ly + 20 + (i * 53) % (bot - ly - 30), 5, 5, '#ffb0b8', 2);
  }
  // glass walls (translucent)
  g.save(); g.globalAlpha = 0.35; p.poly([[lx(top), top], [rx(top), top], [rx(bot), bot], [lx(bot), bot]], '#d8f0ff', 0); g.restore();
  p.poly([[lx(top), top], [rx(top), top], [rx(bot), bot], [lx(bot), bot]], null, 6);
  p.ell(150, top, wT, 10, null, 5);
  p.stroke([[lx(top) + 12, top + 20], [lx(bot) + 12, bot - 30]], 6, '#ffffff');
  if (frozen > 0) { g.save(); g.globalAlpha = Math.min(1, frozen); p.ell(150, top, wT, 10, '#ffffff', 4); for (let i = 0; i < 6; i++) p.poly([[lx(top) + 6 + i * 24, top + 6], [lx(top) + 14 + i * 24, top + 6], [lx(top) + 10 + i * 24, top + 22 + (i % 3) * 8]], '#e8f6ff', 2); g.restore(); }
};
/** fizz bubble, 100 x 100 */
export const drawBub = (p, t) => { const r = 22 * (1 - 0.4 * t); p.ell(50, 50, r, r, '#ffd0d6', 4); p.ell(44, 44, r * 0.3, r * 0.3, '#ffffff', 0); };
/** wall thermometer, 200 x 500; t = mercury level 0..1 */
export const drawThermo = (p, t) => {
  p.poly([[40, 20], [160, 20], [160, 480], [40, 480]], '#f4efe0', 6);
  for (let i = 0; i < 8; i++) p.stroke([[120, 70 + i * 40], [145, 70 + i * 40]], 4);
  p.poly([[85, 60], [115, 60], [115, 400], [85, 400]], '#ffffff', 5);
  const top = 400 - 330 * Math.max(0.03, t); p.poly([[90, top], [110, top], [110, 410], [90, 410]], '#d8282e', 0);
  p.ell(100, 420, 34, 34, '#d8282e', 6);
};
/** frost sparkle, 100 x 100 */
export const drawSpark = (p, t) => { const g = p.g, s = Math.sin(Math.PI * t); if (s <= 0.02) return; g.save(); g.translate(50, 50); g.scale(s, s); p.poly([[0, -45], [8, -8], [45, 0], [8, 8], [0, 45], [-8, 8], [-45, 0], [-8, -8]], '#eaf8ff', 3); g.restore(); };
/** spinning gold coin, 100 x 100; a.k 0/1 = edge-on */
export const drawCoin = (p, t, a = {}) => { if (a.k) p.ell(50, 50, 12, 40, '#f0c040', 5); else coinAt(p, 50, 50, 40); };
/** red rubber stamp word (a.k), 400 x 200 */
export const drawStamp = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(200, 100); g.rotate(-0.12); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.lineWidth = 14; g.strokeStyle = '#c8202a'; g.strokeRect(-170, -70, 340, 140); g.fillStyle = '#c8202a'; g.font = '900 110px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(a.k || ''), 0, 6); g.restore(); };
/** speech bubble with auto-sized text, 500 x 300 */
export const drawSay = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(250, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.rotate(-0.06); g.translate(-250, -150);
  p.ell(250, 130, 225, 100, '#ffffff', 8); p.poly([[150, 205], [110, 290], [210, 222]], '#ffffff', 8); p.ell(250, 130, 215, 92, '#ffffff', 0);
  g.fillStyle = '#d43a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 84; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  const w = g.measureText(String(a.k)).width; if (w > 380) { fs = Math.floor(fs * 380 / w); g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.fillText(String(a.k || ''), 250, 132); g.restore();
};
/** sign with two lines (a.k = "line1|line2"), 600 x 320, auto-shrinks */
export const drawSign = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.k || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#d43a2a', 6);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (s, fs, mw) => { g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; const w = g.measureText(s).width; if (w > mw) g.font = `900 ${Math.floor(fs * mw / w)}px "Arial Black", Arial, sans-serif`; };
  fit(l1, 100, 500); g.fillText(l1, 300, l2 ? 150 : 168);
  if (l2) { fit(l2, 42, 500); g.fillStyle = '#d43a2a'; g.fillText(l2, 300, 236); }
  g.restore();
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
  g.fillStyle = '#d43a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 92px "Arial Black", Arial, sans-serif'; g.fillText(String(a.k || 'HIC!'), 200, 135);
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
export const newPen = (g) => new Pen(g);
