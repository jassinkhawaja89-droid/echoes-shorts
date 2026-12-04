// Cast for "The Christmas Truce" (Western Front, 1914). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars, fxNote } from './toonbase.js';
export { fxPuff, fxStars, fxNote };

const KH = '#8a7a4c', KHC = '#76683e', FG = '#6f7a70', FGC = '#5a6459';
export const OUTFITS = {
  tommy1: { jacket: KH, pants: '#6e6240', boots: '#3a2a1e', hat: 'cap', cap: KHC, buttons: '#c8a040', skin: SKINS[0] },
  tommy2: { jacket: KH, pants: '#6e6240', boots: '#3a2a1e', hat: 'cap', cap: KHC, buttons: '#c8a040', skin: SKINS[1], moustache: '#6a3e22' },
  tommyR: { jacket: KH, pants: '#6e6240', boots: '#3a2a1e', hat: 'cap', cap: KHC, buttons: '#c8a040', skin: SKINS[0], rifle: true },
  fritz1: { jacket: FG, pants: '#4a504a', boots: INK, hat: 'cap', cap: FGC, buttons: '#d8d8d0', skin: SKINS[2] },
  fritz2: { jacket: FG, pants: '#4a504a', boots: INK, hat: 'cap', cap: FGC, buttons: '#d8d8d0', skin: SKINS[0], moustache: '#7a4a2a' },
  fritzR: { jacket: FG, pants: '#4a504a', boots: INK, hat: 'cap', cap: FGC, buttons: '#d8d8d0', skin: SKINS[2], rifle: true },
  genB: { jacket: '#7a6a40', pants: '#5a4e30', boots: '#2a1e16', hat: 'cap', cap: '#b8282e', buttons: '#e8c45a', skin: SKINS[1], moustache: '#e8e2d8', build: 'stout' },
  genG: { jacket: '#5a6458', pants: '#3a403a', boots: INK, hat: 'cap', cap: '#8a2a2e', buttons: '#e8c45a', skin: SKINS[0], moustache: '#4a3020', build: 'stout' },
};

/** opts: bodyFront opts + {shiver, cheer, reachR (0..1 toward screen-right), reachL, held: 'choc'|'button'|'stamp' (in the reaching hand), hold, fist} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let oo = o, hand = null;
  if (opts.shiver !== undefined) { // arms hugging the chest
    const j = 4 * u * Math.sin(opts.shiver * 6.28);
    extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.42 * G.HH], [300 - 0.55 * tw + j, sy + 0.28 * G.HH]];
    extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.42 * G.HH], [300 + 0.55 * tw - j, sy + 0.3 * G.HH]];
  }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.reachR !== undefined) { // right arm out toward screen-right, hand at most x = 530
    const k = opts.reachR, hx = 300 + 0.9 * tw + (230 - 0.9 * tw) * k, hy = sy + 0.5 * G.HH - 0.12 * G.HH * k;
    extra.armsR = [sR, [(sR[0] + hx) / 2, sy + 0.42 * G.HH], [hx, hy]]; hand = [hx, hy];
  }
  if (opts.reachL !== undefined) {
    const k = opts.reachL, hx = 300 - 0.9 * tw - (230 - 0.9 * tw) * k, hy = sy + 0.5 * G.HH - 0.12 * G.HH * k;
    extra.armsL = [sL, [(sL[0] + hx) / 2, sy + 0.42 * G.HH], [hx, hy]]; hand = [hx, hy];
  }
  if (opts.fist !== undefined) { // right fist raised (0) -> slammed down (1)
    const k = opts.fist, hy = sy - 0.3 * G.HH + 0.85 * G.HH * k;
    extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH + 0.2 * G.HH * k], [300 + 1.2 * tw, hy]]; hand = [300 + 1.2 * tw, hy];
  }
  if (opts.hold) { // both hands forward at the chest
    extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.45 * tw, sy + 0.55 * G.HH]];
    extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.45 * tw, sy + 0.55 * G.HH]];
  }
  if (extra.armsR && oo.rifle) oo = { ...oo, rifle: false };
  bodyFront(p, oo, { ...opts, ...extra });
  if (hand && opts.held === 'choc') { // chocolate bar in a paper wrapper, held at one end
    const [x, y] = hand, d = opts.reachL !== undefined ? -1 : 1, x0 = x - d * 8 * u, x1 = x + d * 26 * u;
    p.poly([[x0, y - 9 * u], [x1, y - 11 * u], [x1, y + 9 * u], [x0, y + 11 * u]], '#6a3a22', 3 * u);
    p.poly([[x0 + d * 4 * u, y - 9.5 * u], [x0 + d * 16 * u, y - 10 * u], [x0 + d * 16 * u, y + 10 * u], [x0 + d * 4 * u, y + 10.5 * u]], '#c8b47a', 2.5 * u);
    p.dot(x, y, 5.5 * u);
  }
  if (hand && opts.held === 'button') { const [x, y] = hand; p.ell(x, y - 9 * u, 8 * u, 8 * u, '#e8c45a', 3 * u); p.dot(x - 2 * u, y - 10 * u, 1.4 * u); p.dot(x + 2 * u, y - 8 * u, 1.4 * u); p.dot(x, y, 5.5 * u); }
  if (hand && opts.held === 'stamp') { const [x, y] = hand; p.poly([[x - 4 * u, y - 22 * u], [x + 4 * u, y - 22 * u], [x + 4 * u, y], [x - 4 * u, y]], '#7a4a2a', 3 * u); p.ell(x, y - 24 * u, 7 * u, 6 * u, '#7a4a2a', 3 * u);
    p.poly([[x - 12 * u, y + 2 * u], [x + 12 * u, y + 2 * u], [x + 12 * u, y + 9 * u], [x - 12 * u, y + 9 * u]], '#c8282e', 3 * u); }
};

/** cluster of snowflakes, 600 x 600 */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) {
    const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 4;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke();
  }
};
/** calendar sheet "DEC 25 / 1915", 360 x 300 */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillText('DEC 25', 180, 74);
  g.fillStyle = INK; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1915), 180, 198); };
/** distant artillery flash on the horizon, 500 x 500 */
export const drawBang = (p, t) => {
  const g = p.g, c = 250, e = 1 - (1 - Math.min(1, t)) ** 2, n = 12;
  if (t > 0.75) return;
  const star = (r0, r1, col) => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 2.7)); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fillStyle = col; g.fill(); };
  star(80 * e + 30, 220 * e + 40, '#ff8a2a'); star(50 * e + 20, 140 * e + 25, '#ffd84a'); star(20 * e + 10, 60 * e + 12, '#fff8d8');
};
/** leather football, 240 x 240 */
export const drawBall = (p, t, a = {}) => {
  const g = p.g, r = (a.rot || 0) * Math.PI / 180;
  p.ell(120, 120, 92, 92, '#a8683a', 9);
  g.save(); g.translate(120, 120); g.rotate(r);
  g.strokeStyle = '#5a3018'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-88, 0); g.quadraticCurveTo(0, -30, 88, 0); g.stroke();
  g.beginPath(); g.moveTo(-60, -66); g.quadraticCurveTo(-20, 0, -60, 66); g.stroke();
  g.beginPath(); g.moveTo(60, -66); g.quadraticCurveTo(20, 0, 60, 66); g.stroke();
  g.strokeStyle = '#f0e0c0'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 9 - 5, -12); g.lineTo(i * 9 + 5, -6); g.stroke(); }
  g.restore();
  p.ell(92, 88, 22, 14, 'rgba(255,230,200,.45)', 0, 0, 360, -30);
};
/** breath cloud, 300 x 300 */
export const drawBreath = (p, t) => { const s = Math.sin(Math.PI * Math.min(1, t)); for (let i = 0; i < 4; i++) p.ell(110 + i * 32 * (0.5 + t), 160 - i * 12 * t, (24 + i * 8) * s + 1, (18 + i * 6) * s + 1, `rgba(240,246,255,${(0.85 * (1 - t)).toFixed(3)})`, 0); };
/** army order sheet with the red FORBIDDEN stamp (t = stamp amount 0..1), 600 x 760 */
export const drawOrder = (p, t) => {
  const g = p.g;
  p.poly([[40, 30], [560, 20], [570, 740], [30, 730]], '#f2ead2', 9);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('ORDER', 300, 110);
  g.font = 'bold 36px Georgia, serif'; g.fillText('No truce. No carols.', 300, 195); g.fillText('No football.', 300, 245);
  for (let i = 0; i < 5; i++) p.stroke([[100, 320 + i * 70], [500 - (i % 2) * 60, 320 + i * 70]], 6, '#9a917a');
  if (t > 0) {
    g.save(); g.translate(300, 480); g.rotate(-0.22); g.globalAlpha = Math.min(1, t * 1.4);
    g.lineWidth = 14; g.strokeStyle = '#c8202a'; g.strokeRect(-250, -70, 500, 140);
    g.fillStyle = '#c8202a'; g.font = '900 78px "Arial Black", Arial, sans-serif'; g.fillText('FORBIDDEN', 0, 6);
    g.restore();
  }
};

export const newPen = (g) => new Pen(g);
