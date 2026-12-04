// Cast for "The Mountain Man" (Dashrath Manjhi, Gehlaur, India 1960-1982). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

const DARK = '#b07a52';
export const OUTFITS = {
  manjhi: { jacket: '#efe6d2', pants: '#f8f4ea', boots: '#8a5a3a', hat: 'turban', cap: '#f4efe4', buttons: '#d8cfc0', skin: DARK, moustache: '#2a1e18' },
  manjhiOld: { jacket: '#e2d6bc', pants: '#efe8d8', boots: '#8a5a3a', hat: 'turban', cap: '#ece4d2', buttons: '#c8bca4', skin: DARK, moustache: '#e4e0d8' },
  wife: { jacket: '#d8502a', pants: '#c8402a', dress: '#d8502a', boots: '#8a5a3a', hat: 'hair', hair: '#1e1614', buttons: '#e8c040', skin: DARK, sash: '#e8c040' },
  v1: { jacket: '#3a7aa8', pants: '#f0ebe0', boots: '#7a5034', hat: 'turban', cap: '#e8b830', buttons: '#f4f0e8', skin: '#c08a60', moustache: '#2a1e18' },
  v2: { jacket: '#8a4a8a', pants: '#e8e2d4', boots: '#7a5034', hat: 'hair', hair: '#1e1614', buttons: '#f4f0e8', skin: DARK },
  v3: { jacket: '#5a8a3a', pants: '#f0ebe0', boots: '#7a5034', hat: 'turban', cap: '#d84a3a', buttons: '#f4f0e8', skin: '#a8724c', moustache: '#3a2a20', build: 'stout' },
};

/** opts: bodyFront opts + {point, cheer, chisel, temple, worry, ankle, pot} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // finger circling at the temple ("he's mad"): right hand by the head, k = circle phase
  if (opts.temple !== undefined) { const a = opts.temple * Math.PI * 2; extra.armsR = [sR, [300 + 1.5 * tw + 8 * u, sy - 0.02 * G.HH], [300 + 0.98 * tw + 5 * u * Math.cos(a), G.hc - 0.2 * G.b + 5 * u * Math.sin(a)]]; }
  // both hands clasped at the chest (worried)
  if (opts.worry) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.15 * tw, sy + 0.45 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.1 * tw, sy + 0.47 * G.HH]]; }
  // chisel held in the left hand, reaching across to screen-right at chest height (stays inside the card)
  const cx = 300 + 1.15 * tw, cy = sy + 0.32 * G.HH;
  if (opts.chisel) extra.armsL = [sL, [300 + 0.1 * tw, sy + 0.5 * G.HH], [cx, cy]];
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.chisel) {
    p.band([[cx - 8 * u, cy + 1 * u], [cx + 14 * u, cy + 3 * u]], '#7a4b2a', 7 * u, 1.5 * u, 'round');
    p.band([[cx + 14 * u, cy + 3 * u], [cx + 44 * u, cy + 7 * u]], '#a8b0b8', 3.6 * u, 1.2 * u, 'round');
    p.dot(cx, cy, 5.5 * u);
  }
  // sitting wife: bandaged right ankle + brass water pot at her side
  if (opts.ankle) {
    const fx = 300 + 44 * u, fy = 975 - 14 * u;
    p.ell(fx, fy, 12 * u, 9 * u, '#f8f6f0', 2.5 * u);
    p.stroke([[fx - 9 * u, fy - 3 * u], [fx + 9 * u, fy + 3 * u]], 1.5 * u, '#c8c0b0');
  }
  if (opts.pot) {
    const px = 300 - 1.75 * tw, py = 975 - 28 * u;
    p.ell(px, py, 26 * u, 24 * u, '#d8a040', 4 * u);
    p.poly([[px - 12 * u, py - 30 * u], [px + 12 * u, py - 30 * u], [px + 9 * u, py - 20 * u], [px - 9 * u, py - 20 * u]], '#c8902e', 3 * u);
    p.ell(px, py - 31 * u, 15 * u, 4 * u, '#e8b850', 3 * u);
    p.stroke([[px - 14 * u, py - 8 * u], [px - 4 * u, py - 16 * u]], 3 * u, '#f4d88a');
  }
};

/** flying rock chips + dust (t 0..1), 400 x 400 */
export const drawChips = (p, t, a = {}) => {
  const g = p.g, tt = Math.min(1, Math.max(0, t)), seed = a.seed || 1;
  const R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < 4; i++) { const ang = Math.PI * (0.9 + 0.8 * R(i + 20)), d = 40 + 110 * tt, r = (26 + 18 * R(i)) * (1 - 0.5 * tt);
    g.fillStyle = `rgba(214,190,150,${(0.9 * (1 - tt)).toFixed(3)})`; g.beginPath(); g.arc(200 + d * Math.cos(ang), 220 + d * 0.6 * Math.sin(ang), r, 0, 6.3); g.fill(); }
  if (tt > 0.85) return;
  for (let i = 0; i < 7; i++) {
    const ang = Math.PI * (0.75 + 1.1 * R(i)), d = 30 + 150 * tt * (0.6 + 0.6 * R(i + 5)), x = 200 + d * Math.cos(ang), y = 210 + d * Math.sin(ang) + 120 * tt * tt, s = 10 + 9 * R(i + 9), rot = R(i + 3) * 6 + tt * 8;
    const pts = []; for (let k = 0; k < 5; k++) { const b = rot + k * 1.256, rr = s * (0.7 + 0.5 * R(i * 7 + k)); pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
    p.poly(pts, ['#9a7a5a', '#b8956a', '#7a5e44'][i % 3], 4);
  }
};

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.o.lines, a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HA HA!'];
  const s = 0.3 + 0.7 * (1 - (1 - k) ** 3);
  g.save(); g.translate(300, 200); g.scale(s, s); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 270, 130, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = lines.length > 1 ? 62 : 88;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1));
  g.restore();
};

/** calendar page with a year, 360 x 300; a.o.year */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1960), 180, 198); };

/** wooden road sign, 420 x 760: "DOCTOR" + arrow, "55 KM" (crossed out by a.o.cross 0..1), "15 KM" board popping in with a.o.pop 0..1; a.o.dir 'right' | 'up' */
export const drawSign = (p, t, a = {}) => {
  const g = p.g, o = a.o || {};
  p.poly([[192, 200], [228, 200], [232, 755], [188, 755]], '#7a5232', 6);
  const board = (y, h, col) => p.poly([[34, y], [386, y + 4], [382, y + h], [38, y + h - 2]], col, 7);
  const txt = (s, y, fs, col = INK) => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; g.fillText(s, 210, y); };
  board(40, 130, '#f2e6c4'); txt('DOCTOR', 92, 62);
  const ax = 210, ay = 146;
  if (o.dir === 'up') p.poly([[ax - 50, ay + 10], [ax + 50, ay + 10], [ax, ay - 20]], '#2a6a3a', 4);
  else p.poly([[ax - 70, ay - 6], [ax + 30, ay - 6], [ax + 30, ay - 18], [ax + 70, ay + 2], [ax + 30, ay + 22], [ax + 30, ay + 10], [ax - 70, ay + 10]], '#2a6a3a', 4);
  board(200, 120, '#f2e6c4'); txt('55 KM', 262, 76);
  const c = Math.min(1, Math.max(0, o.cross || 0));
  if (c > 0) { const L = (x0, y0, x1, y1, k) => { if (k <= 0) return; const kk = Math.min(1, k); g.strokeStyle = '#d81e1e'; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * kk, y0 + (y1 - y0) * kk); g.stroke(); };
    L(60, 220, 360, 305, c * 2); L(360, 220, 60, 305, c * 2 - 1); }
  const k = Math.min(1, Math.max(0, o.pop || 0));
  if (k > 0) {
    const s = 0.2 + 0.8 * (1 - (1 - k) ** 3) * (1 + 0.18 * Math.sin(k * Math.PI));
    g.save(); g.translate(210, 410); g.scale(s, s); g.translate(-210, -410);
    p.poly([[30, 345], [390, 350], [386, 478], [34, 474]], '#2e8a46', 8);
    txt('15 KM', 412, 84, '#ffffff');
    g.restore();
  }
};

export const newPen = (g) => new Pen(g);
