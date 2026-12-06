// Cast for "Joseon gache wigs" (Korea, 1700s). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars, fxBurst };

const HAIR = '#1e1a24';
export const OUTFITS = {
  lady: { jacket: '#f2c84a', pants: '#3a3040', boots: '#f4efe4', hat: 'hair', hair: HAIR, dress: '#d8384a', skin: SKINS[0], hanbok: '#5a3a8a' },
  rival: { jacket: '#8ad0b0', pants: '#3a3040', boots: '#f4efe4', hat: 'hair', hair: HAIR, dress: '#3a5ab0', skin: SKINS[2], hanbok: '#c8282e' },
  plain: { jacket: '#f4ecd8', pants: '#3a3040', boots: '#f4efe4', hat: 'hair', hair: HAIR, dress: '#9ab0c8', skin: SKINS[1], hanbok: '#4a6a8a' },
  maid1: { jacket: '#f4ecd8', pants: '#3a3040', boots: '#e8e0d0', hat: 'hair', hair: HAIR, dress: '#7a8a5a', skin: SKINS[1], hanbok: '#5a6a3a' },
  maid2: { jacket: '#e8dcc0', pants: '#3a3040', boots: '#e8e0d0', hat: 'hair', hair: HAIR, dress: '#a8784a', skin: SKINS[2], hanbok: '#6a4a2a' },
  husband: { jacket: '#f4f0e6', pants: '#e8e2d4', boots: '#f4efe4', hat: 'hair', hair: HAIR, dress: '#eae4d6', skin: SKINS[1], gat: true, moustache: '#2a2024', hanbok: '#4a6a9a' },
  merchant: { jacket: '#a8845a', pants: '#8a6a44', boots: '#5a3a24', hat: 'hair', hair: HAIR, buttons: '#5a3a24', skin: SKINS[3], build: 'stout', band: '#f4efe4' },
  yeongjo: { jacket: '#c8282e', pants: '#3a2024', boots: INK, hat: 'hair', hair: '#e8e4dc', dress: '#c8282e', skin: SKINS[1], build: 'stout', king: true, beard: '#ece8e0', moustache: '#ece8e0' },
  jeongjo: { jacket: '#c8282e', pants: '#3a2024', boots: INK, hat: 'hair', hair: HAIR, dress: '#c8282e', skin: SKINS[0], king: true, beard: '#2a2024', moustache: '#2a2024' },
};

const geo = (o, seed) => headGeom(seed, o.build ?? 'adult', 'stand');

/** gache: a tower of braided rolls on the crown. k = 0 (none) .. 1 (full, 185 px tall). bun drawn when k ~ 0 */
const drawWig = (p, G, k, pinOpt) => {
  const u = G.u, cx = 300, crown = G.hc - G.b;
  if (k > 0.02) {
    const n = Math.max(1, Math.round(2 + 4 * k)), H = 185 * k, w0 = 1.32 * G.a;
    for (let i = n - 1; i >= 0; i--) {
      const t = i / Math.max(1, n - 1), y = crown + 0.02 * G.HH - t * H, w = w0 * (1 - 0.35 * t), h = Math.max(14 * u, H / n * 0.75 + 8 * u);
      p.ell(cx, y, w, h, i % 2 ? '#2a2432' : HAIR, 3.2 * u);
      for (let j = -3; j <= 3; j++) { const x = cx + j * w * 0.26; p.stroke([[x - 6 * u, y - h * 0.35], [x, y], [x - 6 * u, y + h * 0.35]], 1.6 * u, '#4a4458'); }
      p.arc(cx - w * 0.2, y - h * 0.25, w * 0.5, h * 0.4, 200, 300, 2 * u, '#6a6478');
    }
    p.poly([[cx - w0 * 0.95, crown + 0.0 * G.HH], [cx + w0 * 0.95, crown + 0.0 * G.HH], [cx + w0 * 0.9, crown + 0.05 * G.HH], [cx - w0 * 0.9, crown + 0.05 * G.HH]], '#d8384a', 2 * u);
    p.stroke([[cx - w0 * 1.1, crown - 0.06 * G.HH - H * 0.2], [cx + w0 * 1.08, crown - 0.06 * G.HH - H * 0.2]], 5 * u, '#e8c040');
  } else {
    p.ell(cx, crown - 0.02 * G.HH, 0.62 * G.a, 0.2 * G.HH, HAIR, 3 * u);
  }
  if (pinOpt) drawPin(p, cx, crown - 0.04 * G.HH, u, pinOpt, G.a);
};
/** binyeo hairpin through the bun; o.size 0..1, o.gems 0..3 (gold, jade, coral) */
const drawPin = (p, cx, y, u, o, a) => {
  const s = o.size ?? 0.4, L = a * (0.7 + 0.5 * s), th = (4 + 6 * s) * u * 0.6;
  p.poly([[cx - L, y - th], [cx + L, y - th * 0.6], [cx + L + 10 * u, y], [cx + L, y + th * 0.6], [cx - L, y + th]], '#f0c63a', 2.5 * u);
  p.stroke([[cx - L * 0.8, y - th * 0.3], [cx + L * 0.7, y - th * 0.2]], 1.6 * u, '#fff2a8');
  const g = o.gems ?? 0, hx = cx - L, R = (10 + 14 * s) * u * 0.6;
  p.ell(hx, y, R * 1.1, R * 1.1, '#f0c63a', 3 * u);
  if (g >= 1) p.ell(hx - R * 0.1, y, R * 0.7, R * 0.7, '#f4d860', 2 * u);
  if (g >= 2) { p.ell(hx + R * 1.6, y - R * 0.9, R * 0.6, R * 0.6, '#3aa86a', 2.5 * u); p.dot(hx + R * 1.4, y - R * 1.1, R * 0.18, '#b8f0c8'); }
  if (g >= 3) { p.ell(hx + R * 1.6, y + R * 0.9, R * 0.6, R * 0.6, '#f0605a', 2.5 * u); p.dot(hx + R * 1.4, y + R * 0.7, R * 0.18, '#ffd0c8'); }
};
/** gat: black horsehair hat, wide brim low on the forehead */
const drawGat = (p, G) => {
  const u = G.u, cx = 300, crown = G.hc - G.b, yb = crown + 0.22 * G.HH;
  p.poly([[cx - 0.33 * G.a, yb], [cx + 0.33 * G.a, yb], [cx + 0.3 * G.a, yb - 0.5 * G.HH], [cx - 0.3 * G.a, yb - 0.5 * G.HH]], '#2a2432', 3 * u);
  p.ell(cx, yb - 0.5 * G.HH, 0.3 * G.a, 0.05 * G.HH, '#3a3444', 2.5 * u);
  p.ell(cx, yb + 2 * u, 1.35 * G.a, 0.08 * G.HH, '#2a2432', 3 * u);
  p.stroke([[cx - 1.2 * G.a, yb + 2 * u], [cx + 1.2 * G.a, yb + 2 * u]], 1.4 * u, '#6a6478');
  p.stroke([[cx - 0.75 * G.a, yb + 6 * u], [cx - 0.6 * G.a, G.chin - 0.05 * G.HH]], 1.6 * u, '#2a2432');
  p.stroke([[cx + 0.75 * G.a, yb + 6 * u], [cx + 0.6 * G.a, G.chin - 0.05 * G.HH]], 1.6 * u, '#2a2432');
};
/** ikseongwan: royal black cap with two rounded wings standing up at the back */
const drawKingHat = (p, G) => {
  const u = G.u, cx = 300, crown = G.hc - G.b, yb = crown + 0.27 * G.HH;
  for (const s of [-1, 1]) p.ell(cx + s * 0.55 * G.a, yb - 0.42 * G.HH, 0.28 * G.a, 0.13 * G.HH, '#2a2432', 3 * u, 0, 360, s * -20);
  const dome = [[cx - 0.92 * G.a, yb], ...ellPts(cx, yb, 0.92 * G.a, 0.4 * G.HH, 180, 360, 0, 24).slice(1), [cx + 0.92 * G.a, yb]];
  p.poly(dome, '#1e1a24', 3 * u);
  p.poly([[cx - 0.94 * G.a, yb - 0.12 * G.HH], [cx + 0.94 * G.a, yb - 0.12 * G.HH], [cx + 0.94 * G.a, yb], [cx - 0.94 * G.a, yb]], '#2e2838', 2.5 * u);
};

/** opts: bodyFront opts + {point, shrug, cheer, reach, hands, wig, pin, pouch, scroll} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = geo(o, seed);
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsR = [sR, [300 + 1.3 * tw, sy - 0.05 * G.HH], [300 + 1.0 * tw, sy - 0.45 * G.HH - 0.3 * G.HH * k]]; }
  if (opts.hands) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 0.25 * tw, sy + 0.55 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 0.25 * tw, sy + 0.55 * G.HH]]; }
  const kx = 300 + 1.45 * tw, ky = sy + 0.3 * G.HH;
  if (opts.pouch) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.25 * G.HH], [kx, ky]];
  bodyFront(p, o, { ...opts, ...extra });
  const tilt = opts.headTilt ? [rad(opts.headTilt), 300, G.chin, 0, 0] : null;
  if (o.hanbok) {
    p.stroke([[300 - 0.35 * tw, G.chin + 0.06 * G.HH], [300 + 0.05 * tw, G.chin + 0.3 * G.HH], [300 + 0.4 * tw, G.chin + 0.06 * G.HH]], 7 * u, '#f8f4ea');
    const bx = 300 + 0.12 * tw, by = G.chin + 0.34 * G.HH;
    p.poly([[bx, by], [bx - 26 * u, by + 10 * u], [bx - 22 * u, by - 10 * u]], o.hanbok, 1.8 * u);
    p.poly([[bx, by], [bx - 8 * u, by + 60 * u], [bx + 6 * u, by + 58 * u]], o.hanbok, 1.8 * u);
    p.poly([[bx, by], [bx + 10 * u, by + 50 * u], [bx + 22 * u, by + 46 * u]], o.hanbok, 1.8 * u);
  }
  if (o.king) {
    const cy = G.chin + 0.5 * G.HH;
    p.ell(300, cy, 0.42 * tw, 0.42 * tw, '#e8c040', 3 * u);
    p.arc(300, cy, 0.25 * tw, 0.22 * tw, 30, 330, 3 * u, '#b8902a'); p.dot(300 + 0.1 * tw, cy - 0.05 * tw, 3 * u, '#b8902a');
  }
  p.rot = tilt;
  if (o.beard) { const by = G.hc + 0.78 * G.b; p.poly([[300 - 22 * u, by], [300 + 22 * u, by], [300 + 6 * u, by + 44 * u], [300 - 6 * u, by + 44 * u]], o.beard, 2 * u); }
  if (opts.wig !== undefined || opts.pin) drawWig(p, G, opts.wig ?? 0, opts.pin);
  if (o.gat) drawGat(p, G);
  if (o.king) drawKingHat(p, G);
  if (o.band) p.poly([[300 - 1.0 * G.a, G.hc - 0.55 * G.b], [300 + 1.0 * G.a, G.hc - 0.55 * G.b], [300 + 0.98 * G.a, G.hc - 0.4 * G.b], [300 - 0.98 * G.a, G.hc - 0.4 * G.b]], o.band, 2.5 * u);
  p.rot = null;
  if (opts.pouch) {
    p.poly([[kx - 6 * u, ky + 2 * u], [kx + 6 * u, ky + 2 * u], [kx + 9 * u, ky + 12 * u], [kx + 20 * u, ky + 30 * u], [kx + 16 * u, ky + 46 * u], [kx, ky + 50 * u], [kx - 16 * u, ky + 46 * u], [kx - 20 * u, ky + 30 * u], [kx - 9 * u, ky + 12 * u]], '#a8784a', 2.5 * u);
    p.stroke([[kx - 10 * u, ky + 11 * u], [kx + 10 * u, ky + 11 * u]], 2.2 * u, '#c8282e');
  }
  if (opts.scroll) {
    const hx = 300 - 1.0 * tw, hy = sy + 0.75 * G.HH;
    p.poly([[hx - 16 * u, hy - 30 * u], [hx + 16 * u, hy - 28 * u], [hx + 14 * u, hy + 26 * u], [hx - 17 * u, hy + 24 * u]], '#f4efe0', 2 * u);
    for (let i = 0; i < 5; i++) p.stroke([[hx - 4 * u + (i % 2) * 6 * u, hy - 20 * u + i * 9 * u], [hx + 4 * u + (i % 2) * 6 * u, hy - 18 * u + i * 9 * u]], 2 * u);
    p.ell(hx + 6 * u, hy + 14 * u, 6 * u, 6 * u, '#c8282e', 1.5 * u);
  }
};

/** comic speech bubble with text, 600 x 400; t = pop 0..1 */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HELLO!'];
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 270, 130, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = lines.length > 1 ? 66 : 92;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1));
  g.restore();
};
/** printed decree sheet, 400 x 300 */
export const drawDecree = (p, t, a = {}) => {
  const g = p.g;
  p.poly([[20, 20], [380, 30], [372, 280], [26, 270]], '#f4efe0', 7);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 30px Georgia, serif'; g.fillText('ROYAL ORDER', 200, 58);
  p.stroke([[40, 80], [360, 84]], 3);
  g.font = '900 54px "Arial Black", Arial, sans-serif'; g.fillText((a.o && a.o.text) || 'NO WIGS!', 200, 134);
  for (let i = 0; i < 4; i++) p.stroke([[44, 180 + i * 18], [i % 2 ? 260 : 280, 182 + i * 18]], 4, '#8a8a96');
  p.ell(318, 232, 32, 32, '#c8282e', 4);
};
/** coin with a square hole, 160 x 160 (a.rot = spin 0..1) */
export const drawCoin = (p, t, a = {}) => { const g = p.g, w = 60 * Math.max(0.15, Math.abs(Math.cos((a.rot || 0) * Math.PI * 2))); g.beginPath(); g.ellipse(80, 80, w, 60, 0, 0, 6.3); g.fillStyle = '#e8c040'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); const s = 18 * w / 60; g.fillStyle = '#5a4020'; g.fillRect(80 - s, 62, 2 * s, 36); g.lineWidth = 4; g.strokeRect(80 - s, 62, 2 * s, 36); };
/** a single braid roll flying in (300 x 160) */
export const drawBraid = (p) => { p.ell(150, 80, 120, 50, HAIR, 7); for (let j = -3; j <= 3; j++) { const x = 150 + j * 30; p.stroke([[x - 8, 60], [x, 80], [x - 8, 100]], 3, '#4a4458'); } };
/** sparkle (200 x 200) */
export const drawSpark = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.01) return; const r = 90 * k; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], '#fff6c0', 5); };
export const newPen = (g) => new Pen(g);
