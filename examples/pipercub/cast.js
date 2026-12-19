// Cast for "Piper Cub pistol fight" (April 1945). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  francies: { jacket: '#6a6a3e', pants: '#8a7a56', boots: '#3a2a1e', hat: 'cap', cap: '#5a3a24', buttons: '#c8b070', skin: SKINS[0], goggles: 1 },
  martin: { jacket: '#5e6640', pants: '#8a7a56', boots: '#3a2a1e', hat: 'cap', cap: '#6a6a3e', buttons: '#c8b070', skin: SKINS[1], moustache: '#6a4a30' },
  gpilot: { jacket: '#6a7488', pants: '#5a6274', boots: '#1e1e22', hat: 'cap', cap: '#6a7488', buttons: '#c8ccd4', skin: SKINS[2] },
  gobs: { jacket: '#727c8e', pants: '#5a6274', boots: '#1e1e22', hat: 'cap', cap: '#727c8e', buttons: '#c8ccd4', skin: SKINS[0], moustache: '#8a6a40', bandage: 1 },
};

/** M1911-style pistol, side view, pointing at angle ang (rad, 0 = right), grip at (x,y) */
const pistol = (p, x, y, ang, u, fire = 0) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(ang);
  p.poly([[-6 * u, -10 * u], [44 * u, -10 * u], [44 * u, 2 * u], [-6 * u, 2 * u]], '#3a3c44', 3 * u);
  p.poly([[-6 * u, 0], [8 * u, 0], [4 * u, 26 * u], [-10 * u, 24 * u]], '#5a4030', 3 * u);
  p.stroke([[10 * u, 2 * u], [12 * u, 10 * u], [4 * u, 10 * u]], 2.5 * u, INK);
  if (fire > 0 && fire < 1) { const s = 10 * u + 18 * u * (1 - fire), cx = 56 * u, cy = -4 * u, pts = [];
    for (let k = 0; k < 12; k++) { const r = k % 2 ? s * 0.45 : s, a = (k * Math.PI) / 6; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    p.poly(pts, '#ffd84a', 3 * u); }
  g.restore();
};

/** opts: bodyFront opts + {pistol 0..1 raise, aim (right-down aim), fire 0..1, reload, handsUp 0..1, point, cheerL} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let gun = null;
  if (opts.pistol !== undefined) { const k = opts.pistol; // right hand, from waist (0) to raised high (1), barrel tilts up
    const hx = 300 + 1.3 * tw + 10 * u, hy = sy + 0.55 * G.HH - 0.85 * G.HH * k;
    extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH - 0.25 * G.HH * k], [hx, hy]]; gun = [hx, hy, -0.15 - 0.9 * k]; }
  if (opts.aim !== undefined) { const k = opts.aim; // arm stretched to the right, slightly down
    const hx = 300 + 1.3 * tw + 40 * u, hy = sy + 0.25 * G.HH + 0.1 * G.HH * k;
    extra.armsR = [sR, [300 + 1.2 * tw + 18 * u, sy + 0.12 * G.HH], [hx, hy]]; gun = [hx, hy, 0.25 * k]; }
  if (opts.reload) { const by = sy + 0.5 * G.HH; // pistol held at the chest, left hand slapping in a new magazine
    extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 20 * u, by]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.55 * G.HH], [300 - 10 * u, by + 30 * u - 22 * u * opts.reload]];
    gun = [300 + 20 * u, by, -0.5]; }
  if (opts.handsUp !== undefined) { const k = opts.handsUp; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 6 * u, sy - 0.35 * G.HH - 0.4 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 6 * u, sy - 0.35 * G.HH - 0.4 * G.HH * k]]; }
  if (opts.cheerL !== undefined) { const k = opts.cheerL; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.point !== undefined) { const k = opts.point; extra.armsL = [sL, [300 - 1.25 * tw - 30 * u * k, sy + 0.2 * G.HH + 0.1 * G.HH * k], [300 - 1.3 * tw - 70 * u * k, sy + 0.35 * G.HH + 0.25 * G.HH * k]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.goggles) { // flying goggles pushed up on the leather helmet
    const H = headBlob(seed, 118, 0), crown = G.chin - 2 * H.b, y = crown + 0.3 * G.HH;
    p.stroke([[300 - 52 * u, y + 4 * u], [300 + 52 * u, y + 4 * u]], 6 * u, '#3a2a20');
    for (const s of [-1, 1]) { p.ell(300 + s * 22 * u, y, 17 * u, 13 * u, '#c8a860', 4 * u); p.ell(300 + s * 22 * u, y, 11 * u, 8 * u, '#9ad0f0', 2 * u); p.ell(300 + s * 19 * u, y - 3 * u, 4 * u, 3 * u, '#ffffff', 0); }
  }
  if (o.bandage) { const fx = 300 + 22 * u, fy = 975 - 10 * u; p.poly([[fx - 14 * u, fy - 16 * u], [fx + 24 * u, fy - 14 * u], [fx + 24 * u, fy + 8 * u], [fx - 14 * u, fy + 8 * u]], '#f4f0e8', 3 * u); }
  if (gun) pistol(p, Math.min(gun[0], 520), gun[1], gun[2], u, opts.fire ?? 0);
};

/** cow, side view facing right, 600 x 400; a.o: { look 0..1 (head turned to camera), chew, moo } */
export const drawCow = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, ch = Math.sin((o.chew || 0) * 6.28) * 4;
  for (const x of [170, 220, 390, 440]) p.stroke([[x, 250], [x + 4, 350]], 18, '#f4f0e8');
  for (const x of [170, 220, 390, 440]) p.ell(x + 4, 352, 14, 9, '#3a2a24', 4);
  p.stroke([[110, 200], [80, 270]], 6); p.ell(78, 280, 9, 14, '#3a2a24', 3);
  p.ell(300, 210, 175, 85, '#f4f0e8', 7);
  g.save(); g.beginPath(); g.ellipse(300, 210, 172, 82, 0, 0, 6.3); g.clip();
  for (const [x, y, rx, ry] of [[220, 170, 60, 40], [360, 240, 70, 45], [430, 160, 40, 30], [160, 260, 40, 30]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 6.3); g.fillStyle = '#2e2628'; g.fill(); }
  g.restore();
  p.ell(300, 290, 26, 14, '#f2b0c0', 4);
  const lk = o.look || 0, hx = 490 + 10 * lk, hy = 150;
  p.ell(hx - 30, hy - 48, 22, 10, '#f4f0e8', 5, 0, 360, -20); p.ell(hx + 40 - 30 * lk, hy - 50, 22, 10, '#f4f0e8', 5, 0, 360, 20);
  p.stroke([[hx - 18, hy - 62], [hx - 26, hy - 88]], 8, '#e8dcc0'); p.stroke([[hx + 22, hy - 62], [hx + 30, hy - 88]], 8, '#e8dcc0');
  p.ell(hx, hy, 60, 62, '#f4f0e8', 7);
  p.ell(hx + 10 - 10 * lk, hy + 38 + ch * 0.3, 46, 30, '#f2b8c4', 6);
  p.dot(hx - 6 - 10 * lk, hy + 38 + ch * 0.3, 5); p.dot(hx + 24 - 10 * lk, hy + 38 + ch * 0.3, 5);
  p.dot(hx - 22 + 14 * lk, hy - 10, 8); p.dot(hx + 22, hy - 10, 8);
  if (o.moo) { p.ell(hx + 10 - 10 * lk, hy + 52, 12, 10 * o.moo, INK, 0); }
};

/** calendar card, 360 x 300; a.o = { top, big } */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return; const o = a.o || {};
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 110], [20, 110]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillText(o.top || 'APRIL', 180, 76);
  g.fillStyle = INK; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String(o.big || 1945), 180, 205);
  g.restore();
};

/** cartoon BANG burst with text, 500 x 400 */
export const drawBang = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0 || k >= 1) return;
  const e = 1 - (1 - Math.min(1, k * 2.5)) ** 2, n = 12, cx = 250, cy = 200;
  const star = (r0, r1, col, w) => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const an = (i / (n * 2)) * Math.PI * 2 + (a.seed || 0), r = i % 2 ? r0 : r1 * (0.85 + 0.15 * Math.sin(i * 2.7)); g.lineTo(cx + Math.cos(an) * r * 1.2, cy + Math.sin(an) * r * 0.9); } g.closePath(); g.fillStyle = col; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
  star(70 * e + 20, 150 * e + 20, '#ff8a2a', 9); star(50 * e + 14, 105 * e + 14, '#ffd84a');
  if (a.o && a.o.text && e > 0.5) { g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(66 * e)}px "Arial Black", Arial, sans-serif`; g.fillText(a.o.text, cx, cy + 4); }
};

/** grey smoke puff (t = age 0..1), 300 x 300 */
export const drawSmoke = (p, t) => { const k = Math.max(0, Math.min(1, t)); const a = 0.85 * (1 - k);
  for (let i = 0; i < 4; i++) { const an = i * 1.7, d = 30 + 40 * k, r = (50 + 14 * (i % 2)) * (0.6 + 0.5 * k);
    p.ell(150 + d * Math.cos(an), 150 + d * 0.6 * Math.sin(an), r, r * 0.85, `rgba(110,106,112,${a.toFixed(3)})`, 0); } };

/** empty magazine, 160 x 240 */
export const drawMag = (p) => { p.poly([[50, 20], [110, 20], [118, 220], [58, 220]], '#3a3c44', 6); p.poly([[50, 20], [110, 20], [110, 50], [50, 50]], '#c8a860', 4); };

/** exclamation mark, 200 x 300 */
export const drawMark = (p, t) => { const k = Math.max(0, Math.min(1, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(100, 160); g.scale(k, k); g.translate(-100, -160);
  p.poly([[70, 30], [130, 30], [115, 200], [85, 200]], '#ffd84a', 7); p.ell(100, 250, 24, 24, '#ffd84a', 7); g.restore(); };

/** gold medal with ribbon, a pistol and wings, 400 x 520; t = pop */
export const drawMedal = (p, t) => { const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return;
  g.save(); g.translate(200, 280); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-200, -280);
  p.poly([[130, 20], [190, 20], [215, 230], [160, 230]], '#c8282e', 6); p.poly([[210, 20], [270, 20], [240, 230], [185, 230]], '#2a4a9a', 6);
  for (const s of [-1, 1]) p.poly([[200 + s * 70, 330], [200 + s * 190, 270], [200 + s * 175, 310], [200 + s * 190, 330], [200 + s * 170, 360], [200 + s * 180, 385], [200 + s * 80, 380]], '#f4f0e8', 6);
  p.ell(200, 340, 110, 110, '#f2c230', 8); p.ell(200, 340, 82, 82, '#e0a820', 5);
  pistol(p, 150, 352, -0.15, 2.1, 0);
  g.restore(); };

/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 16 * (1 - k) + 4;
  p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 4); } };

export const newPen = (g) => new Pen(g);
