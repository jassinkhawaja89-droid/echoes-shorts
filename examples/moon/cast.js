// Cast for "The Night the Moon Split" (Canterbury, 1178). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  monk0: { jacket: '#6a4a32', pants: '#4a3424', boots: '#3a2a1e', hat: 'hair', hair: '#8a6a4a', dress: '#6a4a32', belt: '#e8dcc0', skin: SKINS[0], tonsure: true },
  monk1: { jacket: '#3a3434', pants: '#2a2424', boots: '#2a1e16', hat: 'hair', hair: '#5a3a24', dress: '#3a3434', belt: '#e8dcc0', skin: SKINS[1], tonsure: true },
  monk2: { jacket: '#7a5a3a', pants: '#4a3424', boots: '#3a2a1e', hat: 'hair', hair: '#c8c0b0', dress: '#7a5a3a', belt: '#e8dcc0', skin: SKINS[2], tonsure: true },
  scientist: { jacket: '#9a6a34', pants: '#4a3a2e', boots: '#3a2418', hat: 'hair', hair: '#4a2e1a', buttons: '#5a3a1e', skin: SKINS[0], moustache: '#4a2e1a' },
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


/** the crescent moon, 600 x 600. a.m = {split, fire, writhe, black}, a.ph = flicker phase */
export const drawMoon = (p, t, a = {}) => {
  const g = p.g, m = a.m || {}, ph = a.ph || 0, R = 118, cx = 215, cy = 330;
  const split = m.split || 0, fire = m.fire || 0, wr = m.writhe || 0, bk = m.black || 0;
  const mixc = (c1, c2, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(c1), B = h(c2); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  // dark disc (earthshine)
  p.ell(cx, cy, R, R, mixc('#323a5e', '#1c2036', bk), 6);
  // crescent polygon from two circles: lit side lower-right, shadow circle offset up-left
  const k = 0.42 * R, c = [-k, -k], cl = Math.hypot(c[0], c[1]), h = Math.sqrt(R * R - cl * cl / 4);
  const n = [1 / Math.SQRT2, -1 / Math.SQRT2], m2 = [c[0] / 2, c[1] / 2];
  const P1 = [m2[0] + n[0] * h, m2[1] + n[1] * h], P2 = [m2[0] - n[0] * h, m2[1] - n[1] * h]; // P1 = upper horn
  let a1 = Math.atan2(P1[1], P1[0]), a2 = Math.atan2(P2[1], P2[0]); while (a2 < a1) a2 += Math.PI * 2;
  let b1 = Math.atan2(P1[1] - c[1], P1[0] - c[0]), b2 = Math.atan2(P2[1] - c[1], P2[0] - c[0]); while (b2 < b1) b2 += Math.PI * 2;
  const wob = (ang, r) => r * (1 + wr * 0.07 * Math.sin(5 * ang + ph * 3));
  const pts = [];
  for (let i = 0; i <= 48; i++) { const an = a1 + (a2 - a1) * i / 48, r = wob(an, R); pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]); }
  // inner arc of the shadow circle that lies inside the disc: go back from P2 to P1 the short way (through lower-right side of the shadow circle)
  const mid = (b1 + b2) / 2, midPt = [c[0] + Math.cos(mid) * R, c[1] + Math.sin(mid) * R];
  const useMain = Math.hypot(midPt[0], midPt[1]) < R;
  for (let i = 0; i <= 48; i++) { const an = useMain ? b2 - (b2 - b1) * i / 48 : b2 + (Math.PI * 2 - (b2 - b1)) * i / 48, r = wob(an + 1, R); pts.push([cx + c[0] + Math.cos(an) * r, cy + c[1] + Math.sin(an) * r]); }
  const lit = mixc('#fff4c4', '#262a44', bk);
  const aCut = a1 + 0.28 * (a2 - a1), dirC = [Math.cos(aCut), Math.sin(aCut)];
  const wedge = (from, to) => { g.beginPath(); g.moveTo(cx, cy); for (let i = 0; i <= 24; i++) { const an = from + (to - from) * i / 24; g.lineTo(cx + Math.cos(an) * 600, cy + Math.sin(an) * 600); } g.closePath(); };
  const crescent = () => p.poly(pts, lit, 7);
  // lower piece (stays)
  g.save(); wedge(aCut, a1 + Math.PI * 1.9); g.clip(); crescent(); g.restore();
  // upper horn piece (breaks away)
  const off = 60 * split, rotA = -0.45 * split, pc = [cx + dirC[0] * 0.86 * R, cy + dirC[1] * 0.86 * R];
  g.save(); g.translate(pc[0] + (dirC[0] * 0.5 - dirC[1]) * off, pc[1] + (dirC[1] * 0.5 + dirC[0]) * off); g.rotate(rotA); g.translate(-pc[0], -pc[1]);
  wedge(a1 - Math.PI * 0.4, aCut); g.clip(); crescent(); g.restore();
  // flaming torch from the break
  if (fire > 0.02) {
    const ang = aCut - 0.25, d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]], base = [pc[0] + d[0] * 6, pc[1] + d[1] * 6];
    const flame = (L, W, col, ow, ph0) => { const L2 = L * fire * (0.85 + 0.15 * Math.sin(ph * 7 + ph0)), sh = [];
      for (let i = 0; i <= 16; i++) { const s = i / 16, w = W * Math.sin(Math.PI * Math.min(1, s * 1.15)) * (1 - 0.6 * s), tw = 22 * fire * Math.sin(s * 5 - ph * 4 + ph0) * s; sh.push([base[0] + d[0] * L2 * s + nn[0] * (w + tw), base[1] + d[1] * L2 * s + nn[1] * (w + tw)]); }
      for (let i = 16; i >= 0; i--) { const s = i / 16, w = W * Math.sin(Math.PI * Math.min(1, s * 1.15)) * (1 - 0.6 * s), tw = 22 * fire * Math.sin(s * 5 - ph * 4 + ph0) * s; sh.push([base[0] + d[0] * L2 * s - nn[0] * (w - tw), base[1] + d[1] * L2 * s - nn[1] * (w - tw)]); }
      p.poly(sh, col, ow); };
    flame(175, 46, '#ff6a1a', 7, 0); flame(135, 30, '#ffb02a', 0, 1.3); flame(85, 15, '#fff2a0', 0, 2.1);
    for (let i = 0; i < 14; i++) { const r0 = (i * 0.137 + ph * 0.21) % 1, sp = (i % 2 ? 1 : -1) * (0.2 + 0.6 * ((i * 0.37) % 1)), L = 40 + 150 * r0 * fire;
      const x = base[0] + d[0] * L + nn[0] * sp * L * 0.6, y = base[1] + d[1] * L + nn[1] * sp * L * 0.6, rr = (9 - 6 * r0) * fire;
      if (rr > 1.5 && x > 8 && x < 592 && y > 8 && y < 592) p.ell(x, y, rr, rr, i % 3 ? '#ffd84a' : '#ff8a2a', 3); }
  }
};
/** meteor streak, 600 x 200: head at the right, tail to the left. a.burn 0..1 */
export const drawMeteor = (p, t, a = {}) => {
  const b = a.burn ?? 1; if (b <= 0.02) return;
  const hx = 520, hy = 100, L = 460 * b;
  p.poly([[hx - L, hy - 4], [hx - 10, hy - 24 * b - 6], [hx + 26 * b, hy], [hx - 10, hy + 24 * b + 6], [hx - L, hy + 4]], '#ff9a3a', 6);
  p.poly([[hx - L * 0.7, hy - 2], [hx - 8, hy - 14 * b - 3], [hx + 16 * b, hy], [hx - 8, hy + 14 * b + 3], [hx - L * 0.7, hy + 2]], '#ffe27a', 0);
  p.ell(hx, hy, 20 * b + 4, 20 * b + 4, '#fffbe6', 5);
};
/** 1970s lunar photo pinned to the wall, 600 x 600; t draws the red circle around the bright young crater */
export const drawChart = (p, t) => {
  const g = p.g;
  p.poly([[30, 30], [570, 30], [570, 570], [30, 570]], '#f2ecdc', 8);
  p.poly([[60, 60], [540, 60], [540, 500], [60, 500]], '#141826', 5);
  p.ell(300, 280, 200, 200, '#c8c4b8', 6);
  for (const [x, y, rx, ry] of [[240, 220, 60, 44], [330, 300, 70, 50], [250, 340, 46, 34], [360, 200, 36, 28]]) p.ell(x, y, rx, ry, '#9a968e', 0);
  for (const [x, y, r] of [[200, 400, 14], [380, 380, 18], [300, 150, 10], [420, 290, 12]]) p.ell(x, y, r, r, '#b0aca2', 3);
  // bright rayed crater near the upper-right limb
  const X = 420, Y = 170; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const an = i * 0.52 + 0.2, L = 50 + 24 * ((i * 0.37) % 1); g.beginPath(); g.moveTo(X + Math.cos(an) * 14, Y + Math.sin(an) * 14); g.lineTo(X + Math.cos(an) * L, Y + Math.sin(an) * L); g.stroke(); }
  p.ell(X, Y, 14, 14, '#ffffff', 4);
  if (t > 0) { g.strokeStyle = '#d42a2a'; g.lineWidth = 12; g.beginPath(); g.ellipse(X, Y, 70, 62, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, t)); g.stroke(); }
  g.fillStyle = '#241726'; g.font = 'bold 40px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LUNAR FARSIDE', 300, 538);
};
/** red stamp label "1,000,000+ YEARS OLD", 600 x 260; t = stamp-in scale */
export const drawLabel = (p, t) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(300, 130); g.rotate(-0.1); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -130);
  p.poly([[40, 40], [560, 40], [560, 220], [40, 220]], '#fff6e8', 8);
  g.strokeStyle = '#c8202a'; g.lineWidth = 10; g.strokeRect(62, 60, 476, 140);
  g.fillStyle = '#c8202a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('1,000,000+', 300, 108);
  g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillText('YEARS OLD', 300, 168);
  g.restore();
};
/** calendar year card, 360 x 300; a.k = year text, t = pop scale */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String(a.k || ''), 180, 198);
  g.restore();
};
/** sweat drop, 200 x 200 */
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#8ad0f0', 6); };

export const newPen = (g) => new Pen(g);
