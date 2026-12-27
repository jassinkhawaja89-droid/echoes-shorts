// Cast for "Operation Greif checkpoint quiz" (Ardennes, December 1944). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, rad, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

const OD = '#5e6a3e', ODP = '#6e6650', GREY = '#7a8476';
export const OUTFITS = {
  guard: { jacket: OD, pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#5a3a24', skin: SKINS[0], helmet: '#56603a', belt: '#a89a6a', buttons: '#c8b070' },
  gi2: { jacket: '#646e42', pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#2a1e18', skin: SKINS[3], helmet: '#58623c', buttons: '#c8b070' },
  driver: { jacket: '#626c40', pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#8a5a2a', skin: SKINS[1], helmet: '#5a643c', buttons: '#c8b070' },
  brad: { jacket: '#6e6444', pants: '#7a6c52', boots: '#3a2a1e', hat: 'hair', hair: '#9a9088', skin: SKINS[1], helmet: '#5a603e', stars: 3, buttons: '#e0c060' },
  cmdoG: { jacket: GREY, pants: '#6a7268', boots: '#1e1e22', hat: 'cap', cap: '#6e786a', skin: SKINS[0], buttons: '#c8ccd0' },
  cmdoU: { jacket: OD, pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#c8a060', skin: SKINS[0], helmet: '#56603a', buttons: '#c8b070' },
  cmdo2U: { jacket: '#646e42', pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#3a2a1e', skin: SKINS[2], helmet: '#58623c', buttons: '#c8b070', moustache: '#4a3020' },
  cmdo3U: { jacket: '#5a643a', pants: ODP, boots: '#3a2a1e', hat: 'hair', hair: '#6a4a2a', skin: SKINS[1], helmet: '#56603a', buttons: '#c8b070' },
};

const BOBK = { march: 0.025, stroll: 0.015 };
/** M1 helmet sitting low on the head (dome + rim), optional general's stars */
const helmet = (p, G, col, opts, stars, dx = 0, dy = 0) => {
  const u = G.u, ht = opts.headTilt || 0;
  const tall = 975 - (G.chin - 2 * G.b), bk = BOBK[opts.mode] || 0, bob = bk * tall * Math.cos(4 * Math.PI * (opts.phase || 0));
  const cx = 300 + dx, cy = G.hc + bob + dy - 0.18 * G.b;
  p.rot = ht ? [rad(ht), 300, G.chin + bob, 0, 0] : null;
  const rx = 1.12 * G.a, ry = 0.8 * G.b, base = cy - 0.2 * G.b;
  const dome = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (Math.PI * i) / 24; dome.push([cx + rx * Math.cos(a), base + ry * Math.sin(a)]); }
  p.poly(dome, col, 5 * u);
  p.poly([[cx - rx - 10 * u, base - 3 * u], [cx + rx + 10 * u, base - 3 * u], [cx + rx + 6 * u, base + 9 * u], [cx - rx - 6 * u, base + 9 * u]], col, 4.5 * u);
  p.stroke([[cx - 0.5 * rx, base - 0.62 * ry], [cx - 0.1 * rx, base - 0.86 * ry]], 4 * u, 'rgba(255,255,255,.35)');
  if (stars) for (let i = 0; i < stars; i++) { const sx = cx + (i - (stars - 1) / 2) * 30 * u, sy = base - 0.42 * ry, pts = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 5.5 * u : 13 * u, b = rad(k * 36 - 90); pts.push([sx + r * Math.cos(b), sy + r * Math.sin(b)]); }
    p.poly(pts, '#f4f0e0', 2.2 * u); }
  p.rot = null;
};

/** opts: bodyFront opts + {stop 0..1 (right palm up), point 0..1 (right arm), cross, facepalm, shrug, helmetUp 0..1 (helmet held over the head, lowered as k->1), sweat, clip, wheel} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.stop !== undefined) { const k = opts.stop; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.2 * G.HH - 0.2 * G.HH * k], [300 + 1.45 * tw + 8 * u, sy - 0.05 * G.HH - 0.4 * G.HH * k]]; }
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 26 * u * k, sy + 0.2 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 62 * u * k, sy + 0.35 * G.HH - 0.5 * G.HH * k]]; }
  if (opts.cross) { extra.armsR = [sR, [300 + 1.1 * tw, sy + 0.42 * G.HH], [300 - 0.55 * tw, sy + 0.3 * G.HH]]; extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.42 * G.HH], [300 + 0.55 * tw, sy + 0.36 * G.HH]]; }
  if (opts.facepalm !== undefined) { const k = opts.facepalm; extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.25 * G.HH - 0.15 * G.HH * k], [300 - 1.0 * tw + 0.75 * tw * k, sy + 0.2 * G.HH - 0.62 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  let hUp = null;
  if (opts.helmetUp !== undefined) { const k = opts.helmetUp, lift = (1 - k) * 0.75 * G.HH; hUp = lift;
    const hy = G.hc - 0.4 * G.b - lift;
    extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.05 * G.HH], [300 + 1.12 * G.a + 4 * u, hy + 4 * u]];
    extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.05 * G.HH], [300 - 1.12 * G.a - 4 * u, hy + 4 * u]]; }
  if (opts.clip) { extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 0.45 * tw, sy + 0.5 * G.HH]]; }
  if (opts.wheel) { extra.armsR = [sR, [300 + 1.1 * tw, sy + 0.4 * G.HH], [300 + 0.4 * tw, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.4 * G.HH], [300 - 0.4 * tw, sy + 0.5 * G.HH]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.helmet && hUp === null) helmet(p, G, o.helmet, opts, o.stars);
  if (hUp !== null) helmet(p, G, opts.helmetCol || '#56603a', { ...opts, headTilt: 0 }, 0, 0, -hUp);
  if (opts.clip) { const hx = 300 - 0.4 * tw, hy = sy + 0.42 * G.HH; p.poly([[hx - 24 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy + 30 * u], [hx - 24 * u, hy + 30 * u]], '#a8783a', 2.5 * u);
    p.poly([[hx - 19 * u, hy - 24 * u], [hx + 17 * u, hy - 24 * u], [hx + 17 * u, hy + 25 * u], [hx - 19 * u, hy + 25 * u]], '#f4efe0', 1.5 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 14 * u, hy - 14 * u + i * 10 * u], [hx + 12 * u, hy - 14 * u + i * 10 * u]], 2 * u, '#8a8a9a'); }
  if (opts.sweat) { const k = opts.sweat; for (const [dx, dy, s] of [[1.25, -0.3, 1], [-1.2, -0.1, 0.8]]) { const x = 300 + dx * G.a, y = G.hc + dy * G.b + 14 * u * k; p.poly([[x, y - 12 * u * s], [x + 7 * u * s, y + 3 * u * s], [x, y + 9 * u * s], [x - 7 * u * s, y + 3 * u * s]], '#9fd4ff', 2.5 * u); } }
};

/** speech bubble, 600 x 360; a.k text (| = new line); a.tail 'l' | 'r'; a.col text colour */
export const drawBubble = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const lines = String(a.k || '').split('|');
  g.save(); g.translate(300, 170); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -170);
  const tx = a.tail === 'r' ? 420 : 180, dir = a.tail === 'r' ? 1 : -1;
  p.poly([[tx - 30, 270], [tx + 30, 270], [tx + dir * 50, 345]], '#ffffff', 7);
  p.ell(300, 165, 275, 125, '#ffffff', 8);
  p.poly([[tx - 26, 262], [tx + 26, 262], [tx + dir * 40, 330]], '#ffffff', 0);
  g.fillStyle = a.col || INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.min(lines.length > 1 ? 64 : 92, Math.floor(440 / (longest * 0.66)));
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, 300, 168 + (i - (lines.length - 1) / 2) * fs * 1.12));
  g.restore();
};

/** calendar card, 360 x 300; a.o = { top, big } */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return; const o = a.o || {};
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 110], [20, 110]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillText(o.top || 'DECEMBER', 180, 76);
  g.fillStyle = INK; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String(o.big || 1944), 180, 205);
  g.restore();
};

/** question / exclamation mark, 200 x 300; a.k '?' or '!' */
export const drawMark = (p, t, a = {}) => { const k = Math.max(0, Math.min(1, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(100, 160); g.scale(k, k); g.translate(-100, -160);
  g.font = '900 250px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = 'round';
  g.strokeText(a.k || '?', 100, 160); g.fillStyle = a.col || '#ffd84a'; g.fillText(a.k || '?', 100, 160); g.restore(); };

/** quiz icons, 300 x 300: a.k 'baseball' | 'football' | 'star' */
export const drawIcon = (p, t, a = {}) => { const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return;
  g.save(); g.translate(150, 150); g.scale(k, k); g.rotate(((a.rot || 0) * Math.PI) / 180); g.translate(-150, -150);
  if (a.k === 'baseball') { p.ell(150, 150, 110, 110, '#fbf8f0', 9); p.arc(40, 150, 70, 90, -60, 60, 6, '#c8282e'); p.arc(260, 150, 70, 90, 120, 240, 6, '#c8282e');
    for (let i = -3; i <= 3; i++) { const y = 150 + i * 22, c = 70 * Math.cos(Math.asin(Math.min(1, Math.abs(i * 22 / 90)))); for (const x of [40 + c, 260 - c]) p.stroke([[x - 8, y - 5], [x + 8, y + 5]], 4, '#c8282e'); } }
  else if (a.k === 'football') { p.ell(150, 150, 130, 78, '#8a4a24', 9, 0, 360, -25); g.save(); g.translate(150, 150); g.rotate(-25 * Math.PI / 180);
    p.stroke([[-55, 0], [55, 0]], 7, '#ffffff'); for (let i = -2; i <= 2; i++) p.stroke([[i * 20, -14], [i * 20, 14]], 6, '#ffffff'); p.stroke([[-110, -22], [-100, 22]], 8, '#ffffff'); p.stroke([[110, -22], [100, 22]], 8, '#ffffff'); g.restore(); }
  else { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 52 : 125, b = rad(i * 36 - 90); pts.push([150 + r * Math.cos(b), 158 + r * Math.sin(b)]); } p.poly(pts, '#f2c230', 9);
    p.ell(122, 140, 22, 14, INK, 0); p.ell(178, 140, 22, 14, INK, 0); p.stroke([[144, 138], [156, 138]], 5); p.arc(150, 168, 24, 14, 20, 160, 6); p.ell(110, 108, 10, 6, '#fff6c0', 0, 0, 360, -30); }
  g.restore(); };

/** big red X (stamp), 300 x 300 */
export const drawStampX = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.translate(-150, -150); p.stroke([[50, 50], [250, 250]], 54, INK); p.stroke([[250, 50], [50, 250]], 54, INK); p.stroke([[50, 50], [250, 250]], 40, '#d8282e'); p.stroke([[250, 50], [50, 250]], 40, '#d8282e'); g.restore(); };

/** Illinois map card, 400 x 560: state outline, Chicago dot (top right), capital star at Springfield; a.check 0..1 green tick */
const IL = [[150, 70], [262, 70], [270, 92], [276, 170], [292, 230], [300, 300], [296, 360], [282, 400], [270, 440], [250, 470], [228, 500], [214, 525], [196, 520], [186, 492], [168, 470], [150, 440], [128, 410], [118, 380], [98, 350], [86, 312], [72, 280], [80, 250], [92, 220], [110, 200], [122, 168], [140, 140], [146, 110]];
export const drawMap = (p, t, a = {}) => { const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return;
  g.save(); g.translate(200, 300); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.rotate((1 - k) * 0.4); g.translate(-200, -300);
  p.poly([[20, 20], [380, 20], [380, 540], [20, 540]], '#f4ecd4', 8);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillText('ILLINOIS', 200, 52);
  g.save(); g.translate(18, 24); p.poly(IL, '#9ac878', 6);
  p.ell(268, 112, 9, 9, '#5a5a6a', 3); g.font = '700 22px Arial, sans-serif'; g.fillStyle = '#3a3a4a'; g.textAlign = 'right'; g.fillText('Chicago', 254, 112);
  const sx = 172, sy = 300, pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, b = rad(i * 36 - 90); pts.push([sx + r * Math.cos(b), sy + r * Math.sin(b)]); } p.poly(pts, '#d8282e', 3);
  g.restore();
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 30px "Arial Black", Arial, sans-serif'; g.fillText('CAPITAL:', 200, 466); g.fillStyle = '#c8282e'; g.fillText('SPRINGFIELD', 200, 506);
  const c = Math.max(0, Math.min(1, a.check || 0)); if (c > 0) { const P = [[250, 330], [290, 380], [370, 250]]; const n = c < 0.5 ? [P[0], [P[0][0] + (P[1][0] - P[0][0]) * c * 2, P[0][1] + (P[1][1] - P[0][1]) * c * 2]] : [P[0], P[1], [P[1][0] + (P[2][0] - P[1][0]) * (c - 0.5) * 2, P[1][1] + (P[2][1] - P[1][1]) * (c - 0.5) * 2]];
    p.stroke(n, 40, INK); p.stroke(n, 26, '#3aa84a'); }
  g.restore(); };

/** falling snow flakes, 600 x 600 */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 22; i++) { const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 4;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke(); }
};

/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 16 * (1 - k) + 4;
  p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 4); } };

export const newPen = (g) => new Pen(g);
