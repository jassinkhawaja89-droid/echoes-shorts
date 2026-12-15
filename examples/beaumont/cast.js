// Cast for "The Man with a Hole in His Stomach" (Beaumont & St. Martin, Mackinac 1822). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  alexis: { jacket: '#4a74a8', pants: '#5a4a3a', boots: '#8a6a44', hat: 'cap', cap: '#c8282e', buttons: '#e8dcc0', sash: '#d8402e', skin: SKINS[1] },
  alexisOld: { jacket: '#6a7a9a', pants: '#4a3e34', boots: '#6a4a30', hat: 'hair', hair: '#dcd8d0', buttons: '#e8dcc0', sash: '#d8402e', skin: SKINS[1], moustache: '#e8e4dc' },
  beaumont: { jacket: '#24345e', pants: '#2a3048', boots: INK, hat: 'hair', hair: '#6a4426', buttons: '#e8c45a', skin: SKINS[0] },
  friend: { jacket: '#5a7a3a', pants: '#4a3e30', boots: '#7a5a3a', hat: 'cap', cap: '#2a4a8a', buttons: '#3a2a1e', skin: SKINS[2], moustache: '#4a3020' },
  clerk: { jacket: '#7a5a3a', pants: '#3a3040', boots: '#3a2a1e', hat: 'slouch', cap: '#3a2e24', buttons: '#e8dcc0', skin: SKINS[0] },
};

/** where the patch (the healed "window") sits on a standing adult with this seed, in card units */
export const patchAt = (seed = 1) => { const G = headGeom(seed, 'adult', 'stand'), tw = (G.tw / 2) * 2 * G.a / 1.06; return [300 + 0.36 * tw, G.chin + 0.66 * (G.torsoBot - G.chin), G.u]; };

const drawPatch = (p, seed, k = 0, wrap = false) => {
  const [x, y, u] = patchAt(seed);
  if (wrap) { // white bandage wrapped round the belly
    const G = headGeom(seed, 'adult', 'stand'), tw = (G.tw / 2) * 2 * G.a / 1.06;
    p.poly([[300 - 1.02 * tw, y - 13 * u], [300 + 1.02 * tw, y - 15 * u], [300 + 1.0 * tw, y + 13 * u], [300 - 1.0 * tw, y + 15 * u]], '#f6f4ee', 3 * u);
    p.stroke([[300 - 0.6 * tw, y - 4 * u], [300 - 0.2 * tw, y + 4 * u]], 1.5 * u, '#c8c4bc');
    return;
  }
  p.ell(x, y, 15 * u, 15 * u, '#e8c8a0', 3 * u);        // round skin-coloured patch
  p.ell(x, y, 9 * u, 9 * u, '#5a3a38', 2.5 * u);         // the little dark window
  if (k < 0.98) { // hinged flap closing over the window (hinge at the top)
    const h = 10 * u * (1 - k);
    p.poly(ellPts(x, y - 9 * u + h, 10 * u, h, 0, 180), '#f0d8b8', 2.5 * u);
  }
  if (k > 0.3) p.ell(x - 3 * u, y - 3 * u, 2 * u, 2 * u, '#f4e8e0', 0);
};

/** opts: bodyFront opts + {patch, flap, wrap, point, shrug, cheer, glass, string, book, pat, paper, quill, aim, kick} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let oo = o;
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.pointL !== undefined) { const k = opts.pointL; extra.armsL = [sL, [300 - 1.25 * tw - 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 - 1.3 * tw - 60 * u * k, sy + 0.35 * G.HH - 0.5 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.aim !== undefined) {
    oo = { ...o, rifle: false };
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0);
    extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.3 * G.HH], [300 + 0.9 * tw, y + 2 * u]];
    extra.armsL = [sL, [300 - 0.2 * tw, sy + 0.4 * G.HH], [300 + 1.5 * tw + 10 * u, y - 3 * u]];
  }
  const gx = 300 + 1.25 * tw + 22 * u, gy = sy + 0.25 * G.HH - 0.55 * G.HH * (opts.glass ?? 0);
  if (opts.glass !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.glass], [gx, gy]];
  const lx = 300 - 1.25 * tw - 22 * u, ly = sy + 0.25 * G.HH - 0.5 * G.HH * (opts.glassL ?? 0);
  if (opts.glassL !== undefined) extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.glassL], [lx, ly]];
  // string with a bite of food, held in the left (screen-left) hand, hanging to target point opts.tx/ty
  const hx = 300 - 1.3 * tw - 24 * u, hy = sy + 0.28 * G.HH;
  if (opts.string) extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.4 * G.HH], [hx, hy]];
  if (opts.book !== undefined) { const by = sy + 0.55 * G.HH - 0.35 * G.HH * opts.book; extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.4 * G.HH], [300 + 0.75 * tw, by]]; extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.4 * G.HH], [300 - 0.75 * tw, by]]; }
  if (opts.pat !== undefined) { const [px, py] = patchAt(seed), k = opts.pat; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH], [px + 4 * u, py - 6 * u - 10 * u * k]]; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.35 * G.HH], [300 - 0.3 * tw, py + 2 * u]]; }
  if (opts.paper) extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.35 * G.HH], [300 - 0.9 * tw, sy + 0.55 * G.HH]];
  if (opts.quill !== undefined) { const k = opts.quill; extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.45 * G.HH], [300 - 0.55 * tw + 8 * u * Math.sin(k * 6.3), sy + 0.5 * G.HH + 4 * u * Math.cos(k * 9)]]; }
  if (opts.aim !== undefined) { // musket behind the arms, pointing screen-right
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0), x0 = 300 - 0.3 * tw, x1 = 300 + 1.6 * tw + 50 * u;
    p.band([[x0, y + 10 * u], [300 + 1.3 * tw, y]], '#7a4b2a', 6 * u, 1.5 * u, 'round');
    p.band([[300 + 1.3 * tw, y], [x1, y - 6 * u]], '#8d949c', 2.6 * u, 1.2 * u, 'round');
  }
  // axe swing: k 0 = raised high, 1 = struck down to the screen-right
  let axe = null;
  if (opts.axe !== undefined) { const k = opts.axe, hx = 300 + 1.05 * tw + 0.15 * tw * k, hy = sy - 0.85 * G.HH + 1.3 * G.HH * k;
    extra.armsR = [sR, [300 + 1.45 * tw, sy + 0.05 * G.HH - 0.3 * G.HH * (1 - k)], [hx, hy]]; axe = [hx, hy, (-75 + 100 * k) * Math.PI / 180]; }
  bodyFront(p, oo, { ...opts, ...extra });
  if (axe) { const [hx, hy, an] = axe, L = 34 * u, ex = hx + Math.cos(an) * L, ey = hy + Math.sin(an) * L, nx = -Math.sin(an), ny = Math.cos(an);
    p.band([[hx - Math.cos(an) * 6 * u, hy - Math.sin(an) * 6 * u], [ex, ey]], '#9a6a3a', 4.5 * u, 1.5 * u, 'round');
    p.poly([[ex - nx * 3 * u, ey - ny * 3 * u], [ex + Math.cos(an) * 4 * u + nx * 14 * u, ey + Math.sin(an) * 4 * u + ny * 14 * u], [ex - Math.cos(an) * 10 * u + nx * 16 * u, ey - Math.sin(an) * 10 * u + ny * 16 * u], [ex - Math.cos(an) * 8 * u - nx * 3 * u, ey - Math.sin(an) * 8 * u - ny * 3 * u]], '#b8c0c8', 2.5 * u);
    p.dot(hx, hy, 5.5 * u); }
  if (opts.patch !== undefined) drawPatch(p, seed, opts.flap || 0, !!opts.wrap);
  if (opts.glass !== undefined) { p.stroke([[gx, gy], [gx + 6 * u, gy - 22 * u]], 4 * u, '#5a3a22'); p.ell(gx + 9 * u, gy - 38 * u, 17 * u, 17 * u, '#cfeaff', 4 * u); p.ell(gx + 4 * u, gy - 44 * u, 5 * u, 4 * u, '#ffffff', 0); }
  if (opts.glassL !== undefined) { p.stroke([[lx, ly], [lx - 6 * u, ly - 22 * u]], 4 * u, '#5a3a22'); p.ell(lx - 9 * u, ly - 38 * u, 17 * u, 17 * u, '#cfeaff', 4 * u); p.ell(lx - 14 * u, ly - 44 * u, 5 * u, 4 * u, '#ffffff', 0); }
  if (opts.string) {
    const s = opts.string, tx = s.tx, ty = s.ty, L = s.len ?? 1;
    const ex = hx + (tx - hx) * L, ey = hy + (ty - hy) * L + 18 * u * Math.sin(Math.PI * L);
    p.g.strokeStyle = INK; p.g.lineWidth = 3.2 * u; p.g.beginPath(); p.g.moveTo(hx, hy); p.g.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + 14 * u, ex, ey); p.g.stroke();
    p.g.strokeStyle = '#f4efe0'; p.g.lineWidth = 1.5 * u; p.g.stroke();
    const fs = s.food ?? 1;
    if (fs > 0.05) { // a cube of beef with a fat stripe
      const r = 14 * u * fs;
      p.poly([[ex - r, ey], [ex + r, ey], [ex + r * 0.9, ey + 1.7 * r], [ex - r * 0.9, ey + 1.6 * r]], s.cooked ? '#8a4a2a' : '#b8503a', 2.4 * u);
      p.stroke([[ex - r * 0.7, ey + 0.6 * r], [ex + r * 0.6, ey + 0.8 * r]], 1.6 * u, '#f0d8c0');
    }
    p.dot(hx, hy, 5.5 * u);
  }
  if (opts.book !== undefined) {
    const by = sy + 0.55 * G.HH - 0.35 * G.HH * opts.book, bw = 0.95 * tw, bh = 1.25 * tw;
    const g = p.g;
    p.poly([[300 - bw, by - bh * 0.62], [300 + bw, by - bh * 0.62], [300 + bw, by + bh * 0.38], [300 - bw, by + bh * 0.38]], '#7a2a24', 4 * u);
    p.poly([[300 - bw * 0.82, by - bh * 0.5], [300 + bw * 0.82, by - bh * 0.5], [300 + bw * 0.82, by + bh * 0.26], [300 - bw * 0.82, by + bh * 0.26]], null, 1.5 * u);
    g.fillStyle = '#f0d070'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${Math.round(13 * u)}px "Arial Black", Arial, sans-serif`;
    g.fillText('GASTRIC', 300, by - bh * 0.38); g.fillText('JUICE', 300, by - bh * 0.18);
    g.font = `900 ${Math.round(12 * u)}px "Arial Black", Arial, sans-serif`; g.fillText('1833', 300, by + bh * 0.08);
    p.dot(300 - 0.75 * tw, by, 5.5 * u); p.dot(300 + 0.75 * tw, by, 5.5 * u);
  }
  if (opts.paper) { const px = 300 - 0.6 * tw, py = sy + 0.5 * G.HH; p.poly([[px - 22 * u, py - 26 * u], [px + 22 * u, py - 24 * u], [px + 20 * u, py + 24 * u], [px - 23 * u, py + 22 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[px - 14 * u, py - 14 * u + i * 9 * u], [px + 13 * u, py - 13 * u + i * 9 * u]], 1.3 * u, '#6a6070'); }
  if (opts.quill !== undefined) { const k = opts.quill, qx = 300 - 0.55 * tw + 8 * u * Math.sin(k * 6.3), qy = sy + 0.5 * G.HH + 4 * u * Math.cos(k * 9);
    p.poly([[qx, qy], [qx + 8 * u, qy - 30 * u], [qx + 16 * u, qy - 44 * u], [qx + 6 * u, qy - 26 * u]], '#f8f6f0', 1.8 * u); p.dot(qx, qy, 5 * u); }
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
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], a.col || '#c8282e', 7);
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
/** small crescent moon, 300 x 300 */
export const drawMoon = (p) => { const g = p.g; g.save(); p.ell(150, 150, 110, 110, '#fff4c4', 7); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(105, 115, 100, 0, 6.3); g.fill(); g.restore(); };

export const newPen = (g) => new Pen(g);

/** wall clock face with hands, 300 x 300; a.k = hours advanced (float) */
export const drawClock = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(150, 150); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-150, -150);
  p.ell(150, 150, 130, 130, '#7a4a2a', 8); p.ell(150, 150, 108, 108, '#fbf6e8', 6);
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; p.stroke([[150 + Math.sin(an) * 88, 150 - Math.cos(an) * 88], [150 + Math.sin(an) * 100, 150 - Math.cos(an) * 100]], 6); }
  const h = a.k || 0, ah = (h / 12) * Math.PI * 2, am = h * Math.PI * 2;
  g.lineCap = 'round'; g.strokeStyle = INK;
  g.lineWidth = 12; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + Math.sin(ah) * 55, 150 - Math.cos(ah) * 55); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + Math.sin(am) * 85, 150 - Math.cos(am) * 85); g.stroke();
  p.dot(150, 150, 12);
  g.restore();
};
/** wood chip, 200 x 200 */
export const drawChip = (p, t, a = {}) => { p.poly([[60, 80], [150, 70], [140, 120], [50, 130]], '#e0b878', 6); p.stroke([[70, 100], [130, 95]], 3, '#a87a44'); };
