// Cast for "Owney the postal dog" (Albany 1888-1895). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxBurst, fxStars, fxSplash } from './toonbase.js';
export { fxPuff, fxBurst, fxStars, fxSplash };

export const OUTFITS = {
  may: { jacket: '#c8404a', pants: '#3a3a44', boots: '#3a2a1e', hat: 'hair', hair: '#8a5a2a', dress: '#c8404a', skin: SKINS[0], build: 'kid' },
  dad: { jacket: '#5a4a3a', pants: '#3a3a44', boots: '#2a2228', hat: 'bowler', cap: '#3a3030', buttons: '#e8c45a', skin: SKINS[1], moustache: '#5a3a24', build: 'stout' },
  mom: { jacket: '#5a7a9a', pants: '#3a3a44', boots: '#2a2228', hat: 'bonnet', dress: '#5a7a9a', skin: SKINS[0] },
  clerk: { jacket: '#2f4a7a', pants: '#2a3040', boots: '#2a2228', hat: 'cap', cap: '#2f4a7a', buttons: '#e8c45a', skin: SKINS[1], moustache: '#3a2a20' },
  mailman: { jacket: '#3a5a8a', pants: '#2a3040', boots: '#2a2228', hat: 'cap', cap: '#2a3a5a', buttons: '#e8c45a', skin: SKINS[2] },
  clerk2: { jacket: '#3a5a7a', pants: '#2a3040', boots: '#2a2228', hat: 'hair', hair: '#5a3a24', buttons: '#e8c45a', skin: SKINS[0] },
  clerk3: { jacket: '#5a4a3a', pants: '#2a3040', boots: '#2a2228', hat: 'cap', cap: '#2a3a5a', buttons: '#e8c45a', skin: SKINS[3], moustache: '#2a1e18' },
  grandma: { jacket: '#8a5a9a', pants: '#3a3a44', boots: '#2a2228', hat: 'hair', hair: '#d8d8d8', dress: '#8a5a9a', skin: SKINS[0] },
};

export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.present !== undefined) extra.wave = opts.present;
  // carry: both forearms forward across the belly (something is held in front)
  if (opts.carry) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.2 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  // toss: right arm swings from low to high (k 0..1)
  if (opts.toss !== undefined) { const k = opts.toss; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.35 * G.HH * k], [300 + 1.5 * tw + 30 * u * k, sy + 0.55 * G.HH - 0.95 * G.HH * k]]; }
  // hands on hips
  if (opts.hips) { extra.armsR = [sR, [300 + 1.55 * tw, sy + 0.35 * G.HH], [300 + 0.95 * tw, sy + 0.7 * G.HH]]; extra.armsL = [sL, [300 - 1.55 * tw, sy + 0.35 * G.HH], [300 - 0.95 * tw, sy + 0.7 * G.HH]]; }
  // broom held diagonally in the right hand (stays inside the card)
  if (opts.broom !== undefined) { const k = opts.broom; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH], [300 + 1.15 * tw + 12 * u * k, sy + 0.6 * G.HH]]; }
  if (opts.broom !== undefined) { const k = opts.broom, hx = 300 + 1.15 * tw + 12 * u * k, hy = sy + 0.6 * G.HH;
    p.band([[hx - 30 * u, hy - 60 * u], [hx + 20 * u, 930]], '#a8783e', 4 * u, 1.4 * u, 'round');
    p.poly([[hx + 4 * u, 915], [hx + 46 * u, 915], [hx + 56 * u, 972], [hx - 8 * u, 972]], '#e0c060', 5); }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.stamps) { const cols = ['#2a8a4a', '#d84a3a', '#3a6ab8', '#e8a030', '#8a4ab0', '#2a8a8a', '#c86a2a'];
    const spots = [[-0.45, 0.35], [0.4, 0.32], [-0.05, 0.55], [-0.5, 0.78], [0.38, 0.72], [0.0, 0.95], [-0.3, 1.1]];
    for (let i = 0; i < Math.min(7, opts.stamps); i++) { const [dx, dy] = spots[i], x = 300 + dx * tw * 1.2, y = sy + dy * G.HH, w = 15 * u, h = 18 * u;
      p.poly([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], '#fff8e8', 2.5 * u);
      p.poly([[x - w * 0.65, y - h * 0.65], [x + w * 0.65, y - h * 0.65], [x + w * 0.65, y + h * 0.65], [x - w * 0.65, y + h * 0.65]], cols[i], 0); } }
  if (opts.tag) { const x = 300 + 0.15 * tw, y = sy + 0.2 * G.HH; p.stroke([[x - 20 * u, y - 14 * u], [x, y + 6 * u]], 2 * u);
    p.poly([[x - 4 * u, y + 4 * u], [x + 70 * u, y + 4 * u], [x + 70 * u, y + 40 * u], [x - 4 * u, y + 40 * u]], '#f4e2b0', 3 * u);
    p.g.fillStyle = INK; p.g.font = `900 ${14 * u}px Arial`; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.fillText('MAIL', x + 33 * u, y + 22 * u); }
  if (opts.coin) { const x = 300 + 1.3 * tw + 40 * u, y = sy + 0.1 * G.HH; p.ell(x, y, 14 * u, 14 * u, '#e8c45a', 3 * u); }
  if (opts.bucket) { const hx = 300 - 1.25 * tw, hy = sy + 0.75 * G.HH; p.poly([[hx - 36, hy], [hx + 36, hy], [hx + 28, hy + 70], [hx - 28, hy + 70]], '#b8c0c8', 6); p.stroke([[hx - 34, hy], [hx, hy - 34], [hx + 34, hy]], 5); }
};

/** scruffy terrier, side view facing right, 320 x 260. a.o: { tags n, jacket 0/1, mouth 0..1, wag phase, sleep, ears 0..1 } */
export const drawDog = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, fur = '#b8986a', dk = '#8a6a48', lt = '#e0cca4';
  const wag = Math.sin((o.wag || 0) * Math.PI * 2);
  // tail
  p.poly([[78, 128], [44 + 6 * wag, 70 - 10 * Math.abs(wag)], [56 + 8 * wag, 64], [92, 120]], dk, 5);
  // legs (back, then front)
  for (const [x, c] of [[96, dk], [196, dk], [112, fur], [212, fur]]) p.poly([[x - 10, 150], [x + 10, 150], [x + 9, 232], [x + 16, 238], [x - 12, 238], [x - 11, 232]], c, 5);
  // scruffy body
  const pts = []; for (let i = 0; i <= 28; i++) { const A = (i / 28) * Math.PI * 2, r = 1 + (i % 2 ? 0.09 : -0.02); pts.push([155 + 86 * r * Math.cos(A), 135 + 46 * r * Math.sin(A)]); }
  p.poly(pts, fur, 6);
  p.ell(130, 120, 30, 18, dk, 0); p.ell(176, 150, 34, 12, lt, 0);
  if (o.jacket) { p.poly([[92, 104], [212, 98], [222, 150], [208, 172], [100, 176], [86, 150]], '#2f4a8a', 5); p.stroke([[96, 116], [214, 110]], 4, '#e8c45a');
    for (let i = 0; i < 18; i++) { const x = 104 + (i % 6) * 20 + (Math.floor(i / 6) % 2) * 10, y = 124 + Math.floor(i / 6) * 16; p.ell(x, y, 7, 7, i % 3 ? '#d8dce0' : '#e8c45a', 2.5); } }
  // head
  const hx = 238, hy = 92;
  p.poly([[hx - 30, hy - 40], [hx - 14, hy - 52], [hx + 4, hy - 46], [hx + 20, hy - 54], [hx + 36, hy - 40], [hx + 48, hy - 20], [hx + 70, hy - 8], [hx + 76, hy + 12], [hx + 58, hy + 26], [hx + 20, hy + 36], [hx - 22, hy + 30], [hx - 36, hy + 6]], fur, 6);
  p.ell(hx + 50, hy + 16, 22, 14, lt, 0);
  const ear = o.ears ?? 0.5;
  p.poly([[hx - 26, hy - 34], [hx - 44, hy - 4 - 30 * ear], [hx - 30, hy + 20 - 30 * ear], [hx - 8, hy - 20]], dk, 5);
  p.ell(hx + 76, hy + 4, 10, 8, INK, 0);
  if (o.sleep) p.arc(hx + 22, hy - 14, 9, 5, 20, 160, 4); else { p.ell(hx + 22, hy - 16, 9, 10, INK, 0); p.ell(hx + 25, hy - 20, 3, 3, '#ffffff', 0); }
  p.stroke([[hx + 6, hy - 32], [hx + 30, hy - 34]], 5, dk);
  const m = o.mouth || 0;
  if (m > 0.05) { p.poly([[hx + 40, hy + 22], [hx + 70, hy + 20], [hx + 56, hy + 26 + 16 * m]], '#5a1e28', 3); p.ell(hx + 58, hy + 30 + 10 * m, 8, 10 * m + 3, '#e86a7a', 3); }
  else p.arc(hx + 54, hy + 22, 12, 6, 20, 160, 3.5);
  // collar + tags
  p.poly([[hx - 24, hy + 26], [hx + 18, hy + 34], [hx + 16, hy + 44], [hx - 26, hy + 38]], '#c8302a', 4);
  const n = Math.min(o.tags || 0, 7);
  for (let i = 0; i < n; i++) { const x = hx - 18 + i * 6, y = hy + 52 + (i % 2) * 10; p.stroke([[x, hy + 40], [x, y - 8]], 2); p.ell(x, y, 8, 8, i % 2 ? '#e8c45a' : '#d8dce0', 2.5); }
};

/** single metal tag flying, 120 x 140 */
export const drawTag = (p, t, a = {}) => { p.stroke([[60, 10], [60, 40]], 4); p.ell(60, 80, 44, 44, (a.seed || 0) % 2 ? '#e8c45a' : '#d8dce0', 6); p.ell(60, 80, 26, 26, null, 3); };

/** globe with a dotted route, 600 x 600; t = route reveal 0..1, a.rot spins the continents */
export const drawGlobe = (p, t, a = {}) => {
  const g = p.g, c = 300, r = 250, sp = a.rot || 0;
  p.ell(c, c, r, r, '#5aa8e0', 10);
  g.save(); g.beginPath(); g.arc(c, c, r - 5, 0, Math.PI * 2); g.clip();
  const lands = [[-0.5, -0.35, 0.32, 0.22], [-0.35, 0.25, 0.16, 0.3], [0.25, -0.3, 0.38, 0.2], [0.35, 0.1, 0.18, 0.22], [0.75, 0.38, 0.14, 0.1]];
  for (const [lx, ly, rx, ry] of lands) for (const off of [-2, 0, 2]) { const x = c + ((lx + sp + off + 1) % 2 - 1) * r * 1.1; p.ell(x, c + ly * r, rx * r, ry * r, '#7ac06a', 5); }
  g.restore();
  p.ell(c - 80, c - 90, 50, 30, null, 0);
  const k = Math.min(1, Math.max(0, t)); g.setLineDash([16, 14]); g.strokeStyle = '#d83a2a'; g.lineWidth = 9; g.beginPath();
  g.ellipse(c, c, r * 0.8, r * 0.28, -0.25, Math.PI, Math.PI + k * Math.PI * 2); g.stroke(); g.setLineDash([]);
};

/** big postage stamp with a dog portrait and the name, 400 x 500 */
export const drawBigStamp = (p, t, a = {}) => {
  const g = p.g;
  g.fillStyle = '#fbf6ea'; g.beginPath(); g.rect(20, 20, 360, 460); g.fill();
  g.fillStyle = 'rgba(0,0,0,0)';
  for (let x = 20; x <= 380; x += 30) for (const y of [20, 480]) p.ell(x, y, 9, 9, '#f0e6cc', 0);
  for (let y = 20; y <= 480; y += 30) for (const x of [20, 380]) p.ell(x, y, 9, 9, '#f0e6cc', 0);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(24, 24, 352, 452);
  p.poly([[52, 52], [348, 52], [348, 380], [52, 380]], '#e8a04a', 5);
  // dog portrait (head, facing right)
  const hx = 190, hy = 220;
  p.poly([[hx - 60, hy - 70], [hx - 30, hy - 96], [hx + 6, hy - 84], [hx + 38, hy - 100], [hx + 66, hy - 74], [hx + 86, hy - 36], [hx + 124, hy - 14], [hx + 130, hy + 22], [hx + 98, hy + 48], [hx + 30, hy + 64], [hx - 44, hy + 54], [hx - 70, hy + 10]], '#b8986a', 7);
  p.poly([[hx - 50, hy - 58], [hx - 84, hy + 2], [hx - 58, hy + 44], [hx - 16, hy - 30]], '#8a6a48', 6);
  p.ell(hx + 88, hy + 28, 38, 24, '#e0cca4', 0); p.ell(hx + 128, hy + 6, 16, 13, INK, 0);
  p.ell(hx + 38, hy - 26, 15, 17, INK, 0); p.ell(hx + 43, hy - 33, 5, 5, '#ffffff', 0);
  p.arc(hx + 96, hy + 38, 20, 10, 20, 160, 5);
  p.poly([[hx - 40, hy + 48], [hx + 30, hy + 60], [hx + 28, hy + 76], [hx - 42, hy + 66]], '#c8302a', 5);
  p.ell(hx - 6, hy + 92, 12, 12, '#e8c45a', 3);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px Georgia, serif'; g.fillText('OWNEY', 200, 430);
};
/** envelope, 600 x 400 */
export const drawEnvelope = (p) => { p.poly([[20, 40], [580, 40], [580, 370], [20, 370]], '#f4ecd4', 8); p.stroke([[20, 40], [300, 200], [580, 40]], 5, '#c8b890');
  for (let i = 0; i < 3; i++) p.stroke([[150, 260 + i * 34], [i === 2 ? 340 : 420, 260 + i * 34]], 7, '#6a6a7a'); };

/** scale dial, 400 x 400: needle angle from weight a.o.w (0..60 lb); red limit mark at 50 */
export const drawDial = (p, t, a = {}) => {
  const g = p.g, w = (a.o && a.o.w) || 0, c = 200, r = 170;
  p.ell(c, c, r, r, '#f8f2e0', 10);
  const ang = (v) => Math.PI * 0.75 + (v / 60) * Math.PI * 1.5;
  g.strokeStyle = INK; g.lineWidth = 5; for (let v = 0; v <= 60; v += 5) { const A = ang(v), l = v % 10 ? 18 : 32; g.beginPath(); g.moveTo(c + Math.cos(A) * (r - 10), c + Math.sin(A) * (r - 10)); g.lineTo(c + Math.cos(A) * (r - 10 - l), c + Math.sin(A) * (r - 10 - l)); g.stroke(); }
  g.strokeStyle = '#d82a2a'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, r - 24, ang(50), ang(60)); g.stroke();
  g.fillStyle = INK; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const v of [0, 20, 40]) { const A = ang(v); g.fillText(String(v), c + Math.cos(A) * (r - 70), c + Math.sin(A) * (r - 70)); }
  g.fillStyle = '#d82a2a'; { const A = ang(50); g.fillText('50', c + Math.cos(A) * (r - 70), c + Math.sin(A) * (r - 70)); }
  g.fillStyle = INK; g.font = '900 30px Arial'; g.fillText('LB', c, c + 90);
  const A = ang(w); p.poly([[c + Math.cos(A + 1.57) * 8, c + Math.sin(A + 1.57) * 8], [c + Math.cos(A) * (r - 30), c + Math.sin(A) * (r - 30)], [c + Math.cos(A - 1.57) * 8, c + Math.sin(A - 1.57) * 8]], '#d82a2a', 4);
  p.ell(c, c, 16, 16, INK, 0);
};
/** postage stamp flying, 200 x 200 */
export const drawStamp = (p, t, a = {}) => { const cols = ['#2a8a4a', '#d84a3a', '#3a6ab8', '#e8a030', '#8a4ab0'];
  p.poly([[50, 30], [150, 30], [150, 170], [50, 170]], '#fff8e8', 6); p.poly([[64, 44], [136, 44], [136, 156], [64, 156]], cols[(a.seed || 0) % 5], 0);
  p.ell(100, 92, 22, 26, '#fff8e8', 0); };
/** price tag 53 cents, 400 x 240 */
export const drawPrice = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(200, 120); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-200, -120);
  p.poly([[40, 40], [330, 40], [370, 120], [330, 200], [40, 200]], '#f4e2b0', 8); p.ell(320, 120, 14, 14, '#8a6a40', 4);
  g.fillStyle = INK; g.font = '900 96px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((a.o && a.o.text) || '53¢', 180, 124); g.restore(); };
/** thought bubble with a train ticket and a crossed coin, 300 x 300 */
export const drawTicket = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(150, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-150, -150);
  p.ell(60, 270, 14, 12, '#ffffff', 5); p.ell(90, 238, 22, 18, '#ffffff', 5); p.ell(170, 120, 118, 100, '#ffffff', 7);
  p.poly([[90, 80], [250, 80], [250, 160], [90, 160]], '#f2d070', 6); p.stroke([[120, 80], [120, 160]], 3);
  g.fillStyle = INK; g.font = '900 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TICKET', 186, 120);
  p.stroke([[100, 60], [240, 180]], 10, '#d82a2a'); p.stroke([[240, 60], [100, 180]], 10, '#d82a2a'); g.restore(); };
/** big rule book with a question mark, 300 x 260 */
export const drawBook = (p, t, a = {}) => { const g = p.g;
  p.poly([[20, 40], [150, 60], [150, 240], [20, 220]], '#f8f2e0', 6); p.poly([[150, 60], [280, 40], [280, 220], [150, 240]], '#f8f2e0', 6);
  for (let i = 0; i < 6; i++) { p.stroke([[40, 80 + i * 22], [130, 96 + i * 22]], 4, '#8a8a96'); }
  g.fillStyle = '#d82a2a'; g.font = '900 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 215, 145); };
/** steam puff, 300 x 300 */
export const drawSteam = (p, t) => { const k = Math.min(1, Math.max(0, t)), r = 40 + 70 * k; if (k >= 1) return;
  for (const [dx, dy, s] of [[0, 0, 1], [-50, 20, 0.7], [50, 15, 0.75]]) p.ell(150 + dx * (0.5 + k), 160 + dy - 40 * k, r * s, r * s * 0.85, '#f4f2ee', 6); };

export const newPen = (g) => new Pen(g);
export const drawSpeed = (p, t) => { for (let i = 0; i < 6; i++) { const y = 40 + i * 44, l = 120 + 80 * ((i * 5) % 3); p.stroke([[380 - l * t, y], [380, y]], 8, '#ffffff'); } };
export const drawHeart = (p) => { p.poly([[100, 170], [30, 100], [30, 55], [60, 35], [100, 60], [140, 35], [170, 55], [170, 100]], '#e84a6a', 6); };
