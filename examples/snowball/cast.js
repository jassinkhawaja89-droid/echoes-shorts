// Cast for "The Great Snowball Battle" (Dalton, Georgia, 1864). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, rad, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

const OD = '#5e6a3e', ODP = '#6e6650', GREY = '#7a8476';
export const OUTFITS = {
  tenn: { jacket: '#a8885a', pants: '#7a6a5a', boots: '#3a2a1e', hat: 'cap', cap: '#6a6a72', skin: SKINS[0], buttons: '#d8c890', belt: '#4a3020' },
  tenn2: { jacket: '#9a7e52', pants: '#6a6a72', boots: '#3a2a1e', hat: 'cap', cap: '#7a6a52', skin: SKINS[1], buttons: '#d8c890', moustache: '#6a4a2a' },
  tenn3: { jacket: '#b09060', pants: '#7a6a5a', boots: '#3a2a1e', hat: 'slouch', cap: '#5a4a3a', skin: SKINS[2], buttons: '#d8c890' },
  ga: { jacket: '#8a8e98', pants: '#6a6e78', boots: '#2a2228', hat: 'cap', cap: '#5a5e6a', skin: SKINS[0], buttons: '#e8c45a', belt: '#2a2228' },
  ga2: { jacket: '#7e828c', pants: '#7a6a5a', boots: '#2a2228', hat: 'cap', cap: '#6a6e7a', skin: SKINS[1], buttons: '#e8c45a', moustache: '#3a2418' },
  ga3: { jacket: '#9498a0', pants: '#6a6e78', boots: '#2a2228', hat: 'slouch', cap: '#4a4a52', skin: SKINS[2], buttons: '#e8c45a' },
  colonel: { jacket: '#8a8e98', pants: '#6a6e78', boots: '#1e1a1a', hat: 'slouch', cap: '#2a2a30', band: '#c8a040', skin: SKINS[0], buttons: '#e8c45a', moustache: '#3a2418', sash: '#c83a3a' },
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
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  let hand = null;
  if (opts.throwR !== undefined) { const k = opts.throwR; // 0: wound up (hand high behind the head), 1: thrown forward
    const hx = 300 + lerp(0.9, 1.7, k) * tw + lerp(-10, 40, k) * u, hy = lerp(G.chin - 0.55 * G.HH, sy + 0.15 * G.HH, k);
    extra.armsR = [sR, [300 + 1.45 * tw, lerp(sy - 0.15 * G.HH, sy + 0.05 * G.HH, k)], [hx, hy]]; hand = [hx, hy]; }
  if (opts.pack) { extra.armsR = [sR, [300 + 1.1 * tw, sy + 0.4 * G.HH], [300 + 0.25 * tw, sy + 0.45 * G.HH]]; extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.4 * G.HH], [300 - 0.25 * tw, sy + 0.45 * G.HH]]; }
  if (opts.bandana !== undefined) { const hx = 300 + 1.4 * tw + 10 * u, hy = sy - 0.55 * G.HH; extra.armsR = [sR, [300 + 1.4 * tw, sy - 0.1 * G.HH], [hx, hy]]; hand = [hx, hy]; }
  if (opts.bacon !== undefined) { const k = opts.bacon, hx = 300 + 1.4 * tw + 10 * u, hy = sy - 0.35 * G.HH - 0.35 * G.HH * k; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [hx, hy]]; hand = [hx, hy]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.throwR !== undefined && opts.ball) { p.ell(hand[0], hand[1] - 10 * u, 15 * u, 15 * u, '#ffffff', 3 * u); }
  if (opts.pack) { p.ell(300, sy + 0.42 * G.HH, 20 * u, 18 * u, '#ffffff', 3 * u); }
  if (opts.bandana !== undefined) { const [hx, hy] = hand, w = opts.bandana || 0; p.stroke([[hx, hy + 20 * u], [hx + 4 * u, hy - 90 * u]], 4 * u, '#6a4a2a');
    const fl = []; for (let i = 0; i <= 6; i++) fl.push([hx + 4 * u + i * 9 * u, hy - 90 * u + 8 * u * Math.sin(w * 6.28 + i * 0.9)]); for (let i = 6; i >= 0; i--) fl.push([hx + 4 * u + i * 9 * u, hy - 50 * u + 8 * u * Math.sin(w * 6.28 + i * 0.9) + i * 1.5 * u]);
    p.poly(fl, '#c8282e', 2.5 * u); p.ell(hx + 30 * u, hy - 70 * u, 4 * u, 4 * u, '#f4f0e6', 0); p.ell(hx + 54 * u, hy - 64 * u, 4 * u, 4 * u, '#f4f0e6', 0); }
  if (opts.bacon !== undefined) { const [hx, hy] = hand; baconAt(p, hx - 10 * u, hy - 22 * u, 0.42 * u); }
  if (opts.snowy) { const k = opts.snowy; for (const [dx, dy, r] of [[-0.5, -0.9, 30], [0.6, -0.7, 24], [0, 0.2, 34], [-0.9, 0.6, 22], [0.8, 0.5, 26]]) p.ell(300 + dx * G.a, G.hc + dy * G.b + (dy > 0 ? 0.5 * G.HH : 0), r * u * k, r * 0.8 * u * k, '#ffffff', 2.5 * u); }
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

const lerp = (a, b, t) => a + (b - a) * t;
const baconAt = (p, x, y, s) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(-0.25); g.scale(s, s);
  const pts = []; for (let i = 0; i <= 10; i++) pts.push([-60 + i * 12, -14 + 8 * Math.sin(i * 1.3)]); for (let i = 10; i >= 0; i--) pts.push([-60 + i * 12, 18 + 8 * Math.sin(i * 1.3)]);
  p.poly(pts, '#c8504a', 5); for (const dy of [-4, 8]) { const st = []; for (let i = 0; i <= 10; i++) st.push([-56 + i * 11.2, dy + 8 * Math.sin(i * 1.3)]); p.stroke(st, 5, '#f4d8c8'); }
  g.restore(); };
/** snowball, 120 x 120 */
export const drawBall = (p) => { p.ell(60, 60, 44, 42, '#ffffff', 6); p.ell(48, 48, 14, 10, '#e8f0fa', 0); };
/** snow splat puff, 300 x 300, t 0..1 */
export const drawSplat = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0 || k >= 1) return; const g = p.g; g.save(); g.globalAlpha = 1 - k * k;
  for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2, r = 20 + 100 * k; p.ell(150 + Math.cos(an) * r, 150 + Math.sin(an) * r, 26 - 12 * k, 24 - 12 * k, '#ffffff', 4); } p.ell(150, 150, 50 * (1 - k), 44 * (1 - k), '#ffffff', 5); g.restore(); };
/** big bacon slab with sparkle, 500 x 300 */
export const drawBacon = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(250, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -150);
  for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5; p.stroke([[250 + Math.cos(an) * 160, 150 + Math.sin(an) * 110], [250 + Math.cos(an) * 220, 150 + Math.sin(an) * 140]], 10, '#f6d84a'); }
  baconAt(p, 250, 150, 2.6); g.restore(); };
/** horse, side view facing right, 900 x 800 (hooves at y 760). a.o: { gait phase, head 0..1, tail 0..1, col } */
export const drawHorse = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, ph = (o.gait || 0) * Math.PI * 2, B = o.col || '#a8a8b0', D = o.dk || '#8a8a94', M = '#4a4a52';
  const tl = o.tail ?? 0.6, hd = o.head ?? 0.8;
  const bx = 430, by = 420;
  const leg = (x, sw, col) => { const kx = x + 26 * Math.sin(sw), ky = 600, fx = x + 40 * Math.sin(sw + 0.6), fy = 740 - 30 * Math.max(0, Math.sin(sw + 1.2));
    p.stroke([[x, by + 40], [kx, ky], [fx, fy]], 50, INK); p.stroke([[x, by + 40], [kx, ky], [fx, fy]], 38, col); p.poly([[fx - 24, fy - 6], [fx + 26, fy - 6], [fx + 28, fy + 20], [fx - 26, fy + 20]], '#2a1e18', 5); };
  leg(310, ph + Math.PI, D); leg(590, ph, D);
  const rx = bx - 215, ry = by - 50, tip = [rx - 40 - 60 * tl, ry + 330 - 470 * tl], mid = [rx - 70 - 10 * tl, ry + 150 - 140 * tl];
  p.stroke([[rx, ry], mid, tip], 62, INK); p.stroke([[rx, ry], mid, tip], 48, M);
  const top = by - 105, bot = by + 100;
  p.poly([[bx - 230, by - 30], [bx - 200, by - 95], [bx - 90, top - 5], [bx + 10, top], [bx + 120, top - 5], [bx + 210, by - 100], [bx + 240, by - 20], [bx + 220, by + 60], [bx + 100, bot], [bx - 100, bot], [bx - 210, by + 60]], B, 8);
  for (let i = 0; i < 6; i++) p.ell(bx - 150 + i * 55, by - 10 + 30 * (i % 2), 14, 10, D, 0);
  // saddle blanket
  p.poly([[bx - 110, top + 4], [bx + 60, top + 4], [bx + 70, by + 40], [bx - 120, by + 40]], '#3a4a7a', 6);
  const nx = bx + 170, ny = by - 60, hx = lerp(810, 760, hd), hy = lerp(500, 175, hd), nm = [lerp(nx + 120, nx + 80, hd), lerp(ny + 10, ny - 120, hd)];
  p.stroke([[nx, ny], nm, [hx - 30, hy - 10]], 118, INK); p.stroke([[nx, ny], nm, [hx - 30, hy - 10]], 102, B);
  p.stroke([[nx - 30, ny - 50], [nm[0] - 30, nm[1] - 40], [hx - 60, hy - 50]], 28, INK); p.stroke([[nx - 30, ny - 50], [nm[0] - 30, nm[1] - 40], [hx - 60, hy - 50]], 18, M);
  g.save(); g.translate(hx, hy); g.rotate(rad(lerp(55, -20, hd)));
  for (const ex of [-30, -10]) { g.save(); g.translate(ex, -40); p.poly([[-12, 0], [0, -52], [14, 0]], B, 5); g.restore(); }
  p.ell(10, 0, 92, 54, B, 8, 0, 360, 22); p.ell(72, 28, 36, 30, '#c8c8d0', 5); p.dot(84, 26, 5);
  p.ell(-8, -14, 13, 15, '#ffffff', 4); p.dot(-4, -13, 6);
  p.stroke([[60, 30], [-40, 60], [-120, 40]], 5, '#3a2a1e');
  g.restore();
  leg(340, ph, B); leg(620, ph + Math.PI, B);
};

/** sign with two lines of text (a.k = "line1|line2"), 600 x 320 */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.k || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#d43a2a', 6);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${l1.length > 8 ? 76 : 96}px "Arial Black", Arial, sans-serif`; g.fillText(l1, 300, 150, 520);
  g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillStyle = '#d43a2a'; g.fillText(l2 || '', 300, 236, 520);
  g.restore();
};
