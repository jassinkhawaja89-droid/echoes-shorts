// Cast for "The Man Who Hiccuped for 68 Years" (Nebraska, 1922-1990). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  charles: { jacket: '#3a5a8a', pants: '#34507e', boots: '#4a3020', hat: 'cap', cap: '#8a6a3a', buttons: '#d8c890', skin: SKINS[1], belt: '#5a3a20' },
  charlesNight: { jacket: '#3a5a8a', pants: '#34507e', boots: '#4a3020', hat: 'cap', cap: '#8a6a3a', buttons: '#d8c890', skin: SKINS[1], belt: '#5a3a20' },
  charlesOld: { jacket: '#5a7aa8', pants: '#3a4a6a', boots: '#4a3020', hat: 'hair', hair: '#d8d4cc', buttons: '#d8c890', skin: SKINS[1], moustache: '#e0dcd4' },
  doctor: { jacket: '#2a2430', pants: '#2a2430', boots: INK, hat: 'tophat', buttons: '#c8a040', skin: SKINS[0], moustache: '#8a8078', build: 'stout' },
  friend: { jacket: '#5a7a3a', pants: '#5a4a3a', boots: '#3a2a1e', hat: 'slouch', cap: '#7a5a3a', buttons: '#3a2a1e', skin: SKINS[0], moustache: '#6a4428' },
  wife: { jacket: '#c25a7a', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#7a4a2a', dress: '#c25a7a', skin: SKINS[0] },
  kid0: { jacket: '#f08a2c', pants: '#3b5b9a', boots: '#5a3a24', hat: 'cap', cap: '#e2453c', build: 'kid', skin: SKINS[1] },
  kid1: { jacket: '#5a8fc2', pants: '#3a3040', boots: '#3a2a1e', hat: 'bonnet', dress: '#5a8fc2', build: 'kid', skin: SKINS[0] },
  kid2: { jacket: '#7a9a4a', pants: '#5a4a3a', boots: '#3a2a1e', hat: 'hair', hair: '#c89a4a', build: 'kid', skin: SKINS[2] },
  kid3: { jacket: '#d9a441', pants: '#3a3040', boots: '#3a2a1e', hat: 'hair', hair: '#5a3a1e', dress: '#d9a441', build: 'kid', skin: SKINS[1] },
};

/** opts: bodyFront opts + {point, aim (rifle levelled to screen-right), shrug} */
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
  bodyFront(p, oo, { ...opts, ...extra });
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

export const newPen = (g) => new Pen(g);
