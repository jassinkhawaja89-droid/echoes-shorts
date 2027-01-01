// Cast for "The geese that saved Rome" (Capitol, c. 390 BC). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, shade, fxPuff, fxStars } from './toonbase.js';
const shadeC = (c) => shade(c, 0.7);
export { fxPuff, fxStars };

export const OUTFITS = {
  marc: { jacket: '#f4f0e6', pants: '#f4f0e6', boots: '#8a5a30', hat: 'hair', hair: '#7a5232', skin: SKINS[1], sash: '#6a2a8a', wreath: true, beard: '#7a5232' },
  faus: { jacket: '#9a4ab0', pants: '#9a4ab0', boots: '#6a3a2a', hat: 'hair', hair: '#2a1a14', dress: '#9a4ab0', skin: SKINS[0], wreath: true, buttons: '#e8c040' },
  glad: { jacket: '#8a5a30', pants: '#c8a060', boots: '#5a3a20', hat: 'hair', hair: '#2a1e18', skin: SKINS[3], helmet: true, build: 'stout' },
  adv1: { jacket: '#e8dcc0', pants: '#e8dcc0', boots: '#8a5a30', hat: 'hair', hair: '#9a9a9a', skin: SKINS[1], beard: '#9a9a9a', sash: '#2a5a8a' },
  adv2: { jacket: '#d8c8a0', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#4a3020', skin: SKINS[2], sash: '#8a2a2a', build: 'stout' },
  adv3: { jacket: '#c8d0d8', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#1e1a1e', skin: SKINS[3], beard: '#1e1a1e', sash: '#3a6a3a' },
  aug: { jacket: '#f4f0e6', pants: '#f4f0e6', boots: '#8a5a30', hat: 'hair', hair: '#c89a5a', skin: SKINS[1], sash: '#7a2a8a', wreath: true },
  pol: { jacket: '#b8322e', pants: '#f0e2c0', boots: '#6a4424', hat: 'hair', hair: '#2a1e18', skin: SKINS[2], sash: '#e8c040', buttons: '#e8c040', build: 'stout', rings: true },
  slave: { jacket: '#c8a878', pants: '#c8a878', boots: '#7a5a3a', hat: 'hair', hair: '#3a2416', skin: SKINS[3] },
  slave2: { jacket: '#a8b49a', pants: '#a8b49a', boots: '#7a5a3a', hat: 'hair', hair: '#5a3a22', skin: SKINS[1] },
  guest: { jacket: '#5a7aa8', pants: '#f0e2c0', boots: '#6a4424', hat: 'hair', hair: '#6a6a6a', skin: SKINS[0], beard: '#8a8a8a' },
  man: { jacket: '#b8322e', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#2a1e18', skin: SKINS[1], helmet: true },
  sol1: { jacket: '#a82a28', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#5a3a22', skin: SKINS[2], helmet: true, build: 'stout' },
  sol2: { jacket: '#c03a30', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#1e1a1e', skin: SKINS[3], helmet: true },
  rom1: { jacket: '#e8dcc0', pants: '#e8dcc0', boots: '#8a5a30', hat: 'hair', hair: '#3a2a1e', skin: SKINS[1], beard: '#3a2a1e', sash: '#8a2a2a' },
  rom2: { jacket: '#c8a060', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#6a4428', skin: SKINS[2], build: 'stout' },
  rom3: { jacket: '#5a7a9a', pants: '#e8dcc0', boots: '#6a4424', hat: 'hair', hair: '#1e1a1e', skin: SKINS[3], beard: '#1e1a1e' },
  gaul1: { jacket: '#3a7a3a', pants: '#a8642a', boots: '#5a3a20', hat: 'hair', hair: '#e8a030', skin: SKINS[0], moustache: '#e8a030', wild: '#e8a030', torque: true },
  gaul2: { jacket: '#2a5a8a', pants: '#8a3a2a', boots: '#5a3a20', hat: 'hair', hair: '#c8642a', skin: SKINS[1], moustache: '#c8642a', wild: '#c8642a', torque: true, build: 'stout' },
  gaul3: { jacket: '#8a6a2a', pants: '#3a6a3a', boots: '#5a3a20', hat: 'hair', hair: '#f0d070', skin: SKINS[0], moustache: '#f0d070', wild: '#f0d070', torque: true },
};
const KIDNAP = { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#f0ece0', skin: SKINS[0], build: 'kid' };

const BLD = { adult: { a: 118, torso: 1.1, legs: 1.4 }, stout: { a: 118, torso: 1.15, legs: 1.32 }, kid: { a: 112, torso: 0.85, legs: 1.0 } };
/** small gold crown sitting low on the head (the king's head is never tilted) */
const drawCrown = (p, o, opts) => {
  const { seed = 1, facing = 0 } = opts;
  const Bd = BLD[o.build ?? 'adult'], H = headBlob(seed, Bd.a, facing), HH = 2 * H.b, u = 2 * H.a / 100;
  const torsoBot = 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b;
  const cx = 300, yb = crown + 0.16 * HH, w = 34 * u, h = 0.42 * HH;
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - h * 0.7], [cx + w * 0.55, yb - h * 0.35], [cx + w * 0.3, yb - h], [cx, yb - h * 0.45], [cx - w * 0.3, yb - h], [cx - w * 0.55, yb - h * 0.35], [cx - w, yb - h * 0.7]], '#e8c040', 4 * u);
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - 9 * u], [cx - w, yb - 9 * u]], '#c8282e', 2.5 * u);
  for (const dx of [-0.3, 0.3]) p.ell(cx + w * dx, yb - h - 3 * u, 5 * u, 5 * u, '#f4f0e8', 2 * u);
};

/** opts: bodyFront opts + {point, shrug, cheer, carry, paper, glass, sack, bun} */
const R1 = (s) => { const x = Math.sin(s * 91.7 + 2.3) * 43758.5453; return x - Math.floor(x); };
const o2hair = (o) => o.hair || '#2a1e18';
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // bow in the right hand: k 1 raised and drawn, 0 lowered at the side; stays inside the card
  const bk = opts.bow, bwx = 300 + 1.25 * tw + 14 * u, bwy = sy + 0.55 * G.HH - (bk ?? 0) * 0.75 * G.HH;
  if (bk !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH - 0.4 * G.HH * bk], [bwx, bwy]];
  if (opts.cat) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.3 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.3 * tw, sy + 0.62 * G.HH]]; }
  if (opts.news) { const ny = sy + 0.42 * G.HH; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 60 * u, ny + 6 * u]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 60 * u, ny + 6 * u]]; }
  if (opts.carry) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.2 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  // magnifying glass raised in the right hand (k 0..1), lens stays inside the card
  const gx = 300 + 1.25 * tw + 22 * u, gy = sy + 0.25 * G.HH - 0.55 * G.HH * (opts.glass ?? 0);
  if (opts.glass !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.glass], [gx, gy]];
  // sack held low at the right side
  const kx = 300 + 1.25 * tw, ky = sy + 0.75 * G.HH;
  if (opts.sack) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.4 * G.HH], [kx, ky - 8 * u]];
  if (opts.sack) {
    p.poly([[kx - 34 * u, ky], [kx + 34 * u, ky], [kx + 42 * u, ky + 70 * u], [kx + 24 * u, ky + 96 * u], [kx - 24 * u, ky + 96 * u], [kx - 42 * u, ky + 70 * u]], '#c8a46a', 4 * u);
    for (const d of [-14, 6]) p.stroke([[kx + d * u, ky + 30 * u], [kx + (d + 8) * u, ky + 50 * u]], 2 * u, '#9a7a44');
    const b = opts.bun || 0;
    if (b > 0.02) { // rabbit head popping out of the sack opening
      const hy = ky - 30 * u * b;
      p.ell(kx - 10 * u, hy - 34 * u, 7 * u, 22 * u, '#e8e2d8', 3 * u); p.ell(kx + 10 * u, hy - 34 * u, 7 * u, 22 * u, '#e8e2d8', 3 * u);
      p.ell(kx, hy - 6 * u, 22 * u, 18 * u, '#f0ece4', 3.5 * u); p.dot(kx - 8 * u, hy - 9 * u, 3.5 * u); p.dot(kx + 8 * u, hy - 9 * u, 3.5 * u); p.ell(kx, hy - 1 * u, 4 * u, 3 * u, '#e88a9a', 0);
    }
    p.poly([[kx - 36 * u, ky - 4 * u], [kx + 36 * u, ky - 4 * u], [kx + 30 * u, ky + 8 * u], [kx - 30 * u, ky + 8 * u]], '#b8945a', 3 * u);
  }
  const qx = 300 + 1.2 * tw, qy = sy + 0.35 * G.HH;
  if (opts.quill !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.35 * G.HH], [qx, qy + 6 * u * Math.sin(opts.quill * 6.28)]];
  const cx = 300 + 1.25 * tw + 18 * u, cy = sy + 0.3 * G.HH - 0.45 * G.HH * (opts.carrot ?? 0);
  if (opts.carrot !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.15 * G.HH * opts.carrot], [cx, cy]];
  const zx = 300 + 1.25 * tw + 16 * u, zy = sy + 0.2 * G.HH - 0.5 * G.HH * (opts.razor ?? 0);
  if (opts.razor !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.razor], [zx, zy]];
  const sc = opts.scalp; // { hair 0..1, tat 0..1 }
  if (sc) o = { ...o, hat: sc.hair >= 0.9 ? 'hair' : undefined };
  if (opts.shield) extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.4 * G.HH], [300 - 0.6 * tw, sy + 0.55 * G.HH]];
  const spx = 300 + 1.3 * tw + 6 * u, spy = sy + 0.42 * G.HH;
  if (opts.spear) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.4 * G.HH], [spx, spy]];
  const scy = sy + 0.4 * G.HH;
  if (opts.scroll) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 62 * u, scy + 4 * u]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 62 * u, scy + 4 * u]]; }
  if (opts.lip !== undefined) { const k2 = opts.lip; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * k2], [300 + 0.5 * tw - 0.4 * tw * k2, sy + 0.2 * G.HH - 0.62 * G.HH * k2]]; }
  if (opts.tap !== undefined) { const k2 = opts.tap; extra.armsR = [sR, [300 + 1.4 * tw, sy - 0.05 * G.HH], [300 + 0.9 * tw, G.hc - 0.55 * G.b - 6 * u * k2]]; }
  const bowlY = sy + 0.5 * G.HH;
  if (opts.bowl) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 0.45 * tw, bowlY]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 0.45 * tw, bowlY]]; }
  if (opts.climb !== undefined) { const c = Math.sin(opts.climb * 6.283);
    extra.armsR = [sR, [300 + 1.3 * tw, sy - 0.2 * G.HH], [300 + 1.2 * tw, sy - (0.55 + 0.2 * c) * G.HH]];
    extra.armsL = [sL, [300 - 1.3 * tw, sy - 0.2 * G.HH], [300 - 1.2 * tw, sy - (0.55 - 0.2 * c) * G.HH]]; }
  const bash = opts.bash ?? 0;
  if (opts.shield) extra.armsL = [sL, [300 - 1.1 * tw - 30 * u * bash, sy + 0.4 * G.HH - 0.1 * G.HH * bash], [300 - 0.6 * tw - 70 * u * bash, sy + 0.55 * G.HH - 0.15 * G.HH * bash]];
  // crystal goblet raised in the right hand (k 0..1); stays inside the card
  const wx = 300 + 1.25 * tw + 14 * u, wy = sy + 0.3 * G.HH - 0.5 * G.HH * (opts.goblet ?? 0);
  if (opts.goblet !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.goblet], [wx, wy]];
  // tray held in front of the chest with both hands
  const ty0 = sy + 0.48 * G.HH;
  if (opts.tray) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.42 * G.HH], [300 + 58 * u, ty0]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.42 * G.HH], [300 - 58 * u, ty0]]; }
  // pleading: both hands raised in front
  if (opts.plead !== undefined) { const k = opts.plead; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.2 * G.HH], [300 + 0.55 * tw, sy - 0.05 * G.HH - 0.15 * G.HH * k]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.2 * G.HH], [300 - 0.55 * tw, sy - 0.05 * G.HH - 0.15 * G.HH * k]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.torque) { const ty = G.chin + 0.06 * G.HH; 
    p.stroke(Array.from({ length: 13 }, (_, i) => { const a = (20 + i * 140 / 12) * Math.PI / 180; return [300 + Math.cos(a) * 26 * u, ty - 6 * u + Math.sin(a) * 16 * u]; }), 5 * u, '#e8c040'); }
  if (opts.bowl) { const bx = 300, by = bowlY;
    p.poly([[bx - 50 * u, by - 10 * u], [bx + 50 * u, by - 10 * u], [bx + 38 * u, by + 22 * u], [bx - 38 * u, by + 22 * u]], '#9a6434', 4 * u);
    p.ell(bx, by - 10 * u, 50 * u, 10 * u, '#6a4424', 3.5 * u);
    for (const s2 of [-1, 1]) p.ell(bx + s2 * 46 * u, by + 2 * u, 9 * u, 9 * u, o.skin, 3 * u); }
  if (sc && sc.hair < 0.9) {
    const hc = G.hc, cy = hc - 0.5 * G.b, rx = 0.6 * G.a, ry = 0.3 * G.b;
    const tk = Math.max(0, Math.min(1, sc.tat || 0)) * (1 - Math.min(1, sc.hair / 0.6));
    if (tk > 0) { // tattooed marks, written row by row
      const g = p.g; g.save(); g.globalAlpha = 0.85;
      const rows = [[-0.62, 5], [0.62, 4]]; let n = 0, tot = 9, show = Math.round(tot * Math.min(1, (sc.tat || 0)));
      for (const [ry0, cnt] of rows) for (let i = 0; i < cnt; i++) {
        if (n++ >= show) continue;
        const x = 300 + (i - (cnt - 1) / 2) * rx * 0.36, y = cy + ry0 * ry;
        const v = (i * 7 + ry0 * 10 + 13) % 4;
        const c2 = '#2a3a6a', w = 2.8 * u, h = 7 * u;
        if (v < 1) p.stroke([[x - h * 0.5, y + h * 0.6], [x, y - h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
        else if (v < 2) { p.stroke([[x - h * 0.5, y - h * 0.6], [x + h * 0.5, y - h * 0.6]], w, c2); p.stroke([[x, y - h * 0.6], [x, y + h * 0.6]], w, c2); }
        else if (v < 3) p.stroke([[x + h * 0.5, y - h * 0.6], [x - h * 0.4, y - h * 0.6], [x + h * 0.2, y], [x - h * 0.4, y + h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
        else p.stroke([[x - h * 0.5, y + h * 0.6], [x - h * 0.5, y - h * 0.6], [x + h * 0.5, y - h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
      }
      g.restore();
    }
    const nd = Math.round(90 * Math.min(1, sc.hair / 0.9));
    for (let i = 0; i < nd; i++) { const a = R1(i * 3.1) * 6.283, r = Math.sqrt(R1(i * 7.7)); const x = 300 + Math.cos(a) * r * 0.95 * G.a, y = hc - 0.42 * G.b + Math.sin(a) * r * 0.5 * G.b;
      if (y < hc - 0.05 * G.b) p.ell(x, y, (1.6 + 2.6 * sc.hair) * u, (1.6 + 2.6 * sc.hair) * u, o2hair(o), 0); }
  }
  // head extras drawn in the head's own frame (stand mode: rotation about the chin by headTilt)
  p.rot = opts.headTilt ? [opts.headTilt * Math.PI / 180, 300, G.chin, 0, 0] : null;
  if (o.beard) { const hc = G.hc, U = u;
    const pts = [[300 - 47 * U, hc + 6 * U], [300 - 44 * U, hc + 34 * U], [300 - 26 * U, hc + 56 * U], [300, hc + 66 * U], [300 + 26 * U, hc + 56 * U], [300 + 44 * U, hc + 34 * U], [300 + 47 * U, hc + 6 * U],
      [300 + 36 * U, hc + 20 * U], [300 + 20 * U, hc + 31 * U], [300, hc + 35 * U], [300 - 20 * U, hc + 31 * U], [300 - 36 * U, hc + 20 * U]];
    p.poly(pts, o.beard, 4 * U);
    for (const d of [-24, 0, 24]) p.stroke([[300 + d * U, hc + 41 * U], [300 + d * 1.1 * U, hc + 54 * U]], 1.6 * U, shadeC(o.beard)); }
  if (o.moustache && o.beard) for (const sd of [-1, 1]) p.poly([[300 + sd * 2 * u, G.hc + 11 * u], [300 + sd * 14 * u, G.hc + 9 * u], [300 + sd * 24 * u, G.hc + 15 * u], [300 + sd * 22 * u, G.hc + 19 * u], [300 + sd * 12 * u, G.hc + 16 * u], [300 + sd * 2 * u, G.hc + 17 * u]], o.moustache, 3 * u);
  if (o.wild) { const hc = G.hc, b = G.b, a = G.a;
    const pts = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1.05 + 0.9 * i / 14), r = i % 2 ? 1.0 : 1.32; pts.push([300 + Math.cos(t) * a * r, hc - 0.12 * b + Math.sin(t) * b * r]); }
    p.poly([[300 - 1.0 * a, hc - 0.05 * b], ...pts, [300 + 1.0 * a, hc - 0.05 * b]], o.wild, 4 * u); }
  if (o.helmet) { const hc = G.hc, b = G.b, a = G.a, yb = hc - 0.22 * b, col = '#c8963a';
    p.poly([...Array.from({ length: 21 }, (_, i) => { const t = Math.PI + (i / 20) * Math.PI; return [300 + Math.cos(t) * 1.06 * a, yb + Math.sin(t) * 0.98 * b]; }), [300 + 1.06 * a, yb + 0.12 * b], [300 - 1.06 * a, yb + 0.12 * b]], col, 4.5 * u);
    p.stroke([[300 - 0.95 * a, yb - 0.02 * b], [300 + 0.95 * a, yb - 0.02 * b]], 2 * u, '#8a6424');
    const cy = yb - 0.98 * b; p.poly([[300 - 0.78 * a, cy + 0.12 * b], ...Array.from({ length: 13 }, (_, i) => { const t = Math.PI + (i / 12) * Math.PI; return [300 + Math.cos(t) * 0.86 * a, cy + Math.sin(t) * 0.95 * b]; }), [300 + 0.78 * a, cy + 0.12 * b]], '#c8282e', 4 * u);
    for (let i = -2; i <= 2; i++) p.stroke([[300 + i * 0.22 * a, cy + 0.05 * b], [300 + i * 0.28 * a, cy - 0.7 * b]], 1.5 * u, '#8a1a1e'); }
  p.rot = null;
  if (opts.shield) { const cx = 300 - 0.55 * tw - 70 * u * bash, cy = sy + 0.62 * G.HH - 0.15 * G.HH * bash, r = 1.15 * tw;
    p.ell(cx, cy, r, r, '#c8963a', 5 * u); p.ell(cx, cy, r * 0.82, r * 0.82, '#b8322e', 3 * u);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.stroke([[cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3], [cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72]], 4 * u, '#e8c060'); }
    p.ell(cx, cy, r * 0.24, r * 0.24, '#e8c060', 4 * u); }
  if (opts.spear) { p.stroke([[spx + 4 * u, 975 - 10 * u], [spx - 6 * u, 40]], 4.5 * u, '#7a5232'); p.poly([[spx - 6 * u, 40], [spx - 16 * u, 70], [spx - 7 * u, 100], [spx + 2 * u, 70]], '#d8dce4', 2.5 * u); p.dot(spx, spy, 5.5 * u); }
  if (opts.scroll) { const w = 62 * u, h = 46 * u; p.poly([[300 - w, scy - h], [300 + w, scy - h], [300 + w, scy + h], [300 - w, scy + h]], '#f0e2b8', 3 * u);
    for (const s2 of [-1, 1]) p.ell(300 + s2 * w, scy, 7 * u, h + 6 * u, '#d8c08a', 3 * u);
    for (let i = 0; i < 4; i++) p.stroke([[300 - w + 14 * u, scy - 26 * u + i * 16 * u], [300 + w - 14 * u, scy - 26 * u + i * 16 * u]], 3 * u, '#6a4a2a');
    for (const s2 of [-1, 1]) p.ell(300 + s2 * w, scy + 4 * u, 9 * u, 9 * u, o.skin, 3 * u); }
  if (opts.carrot !== undefined) { p.poly([[cx - 9 * u, cy - 4 * u], [cx + 9 * u, cy - 4 * u], [cx + 2 * u, cy + 46 * u], [cx - 2 * u, cy + 46 * u]], '#f08a2a', 3 * u);
    for (const d of [-8, 0, 8]) p.stroke([[cx, cy - 4 * u], [cx + d * u, cy - 26 * u]], 4 * u, '#3a8a3a'); }
  if (o.crown) drawCrown(p, o, opts);
  if (o.wreath) { p.rot = opts.headTilt ? [opts.headTilt * Math.PI / 180, 300, G.chin, 0, 0] : null;
    const hc = G.hc, b = G.b, a = G.a, yb = hc - 0.5 * b;
    for (let i = 0; i < 9; i++) { const t = Math.PI * (1.0 + i / 8), x = 300 + Math.cos(t) * 1.02 * a, y = yb + Math.sin(t) * 0.42 * b + 0.12 * b;
      const ang = t + Math.PI / 2; const dx = Math.cos(ang) * 13 * u, dy = Math.sin(ang) * 13 * u;
      p.poly([[x - dx, y - dy], [x - 5 * u, y - 7 * u], [x + dx, y + dy], [x + 5 * u, y + 7 * u]], i % 2 ? '#4a8a3a' : '#5aa046', 2.5 * u); }
    p.rot = null; }
  if (opts.goblet !== undefined) drawGobletAt(p, wx + 2 * u, wy - 4 * u, 0.42 * u);
  if (opts.tray) { const w = 70 * u; p.poly([[300 - w, ty0 - 4 * u], [300 + w, ty0 - 4 * u], [300 + w - 8 * u, ty0 + 8 * u], [300 - w + 8 * u, ty0 + 8 * u]], '#d8b04a', 3.5 * u);
    const n = opts.tray === 'empty' ? 0 : typeof opts.tray === 'number' ? opts.tray : 1; for (let i = 0; i < n; i++) drawGobletAt(p, 300 + (i - (n - 1) / 2) * 42 * u, ty0 - 6 * u, 0.36 * u);
    for (const s2 of [-1, 1]) p.ell(300 + s2 * 58 * u, ty0 + 2 * u, 9 * u, 9 * u, o.skin, 3 * u); }
  if (o.rings && opts.point !== undefined) { const k = opts.point; p.ell(300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k, 6 * u, 6 * u, '#e8c040', 2.5 * u); }
  if (bk !== undefined) { const L = 0.62 * G.HH, ang = -0.35 + 0.35 * bk, cxb = bwx, cyb = bwy;
    const dx = Math.sin(ang) * L, dy = Math.cos(ang) * L, top = [cxb + dx * 0.5, cyb - dy], bot = [cxb - dx * 0.5, cyb + dy * 0.6];
    p.stroke([top, [cxb + 26 * u, cyb - dy * 0.2], [cxb + 26 * u, cyb + dy * 0.1], bot], 9 * u, '#8a5a2a');
    p.stroke([top, [cxb - 6 * u * bk, cyb - dy * 0.05], bot], 1.5 * u, '#f4f0e6'); }
  if (opts.razor !== undefined) { p.stroke([[zx, zy + 4 * u], [zx + 4 * u, zy - 20 * u]], 5 * u, '#6a4424');
    p.poly([[zx + 2 * u, zy - 20 * u], [zx + 26 * u, zy - 30 * u], [zx + 30 * u, zy - 20 * u], [zx + 6 * u, zy - 12 * u]], '#d8dce4', 2.5 * u); }
  if (opts.cat) { const k2 = typeof opts.cat === 'object' ? opts.cat : {}; catFace(p, 300, sy + 0.5 * G.HH, 1.05 * u, k2.col || '#e8a050', k2.meow); }
  if (opts.quill !== undefined) { p.stroke([[qx, qy], [qx + 30 * u, qy - 60 * u]], 3 * u, '#f4f0e6'); p.poly([[qx + 14 * u, qy - 30 * u], [qx + 40 * u, qy - 72 * u], [qx + 22 * u, qy - 26 * u]], '#f8f8f4', 1.5 * u); }
  if (opts.news) { // newspaper held in front of the chest with both hands, text reads correctly (never flip)
    const ny = sy + 0.42 * G.HH, w = 60 * u, h = 44 * u, g = p.g;
    p.poly([[300 - w, ny - h], [300 + w, ny - h], [300 + w - 2 * u, ny + h], [300 - w + 2 * u, ny + h]], '#f4efe0', 3 * u);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(17 * u)}px "Arial Black", Arial, sans-serif`;
    g.fillText('LITTLE', 300, ny - 22 * u); g.fillText('BONEY!', 300, ny - 2 * u);
    for (let i = 0; i < 3; i++) p.stroke([[300 - w + 10 * u, ny + 16 * u + i * 8 * u], [300 + w - 10 * u, ny + 16 * u + i * 8 * u]], 2 * u, '#8a8a96');
    for (const s2 of [-1, 1]) p.ell(300 + s2 * w, ny + 6 * u, 9 * u, 9 * u, o.skin, 3 * u);
  }
  if (opts.paper) { const hx = 300 - 1.0 * tw, hy = sy + 0.75 * G.HH; p.poly([[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 20 * u], [hx + 14 * u, hy + 20 * u], [hx - 17 * u, hy + 18 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 10 * u, hy - 12 * u + i * 8 * u], [hx + 9 * u, hy - 11 * u + i * 8 * u]], 1.5 * u); }
  if (opts.glass !== undefined) { p.stroke([[gx, gy], [gx + 6 * u, gy - 22 * u]], 4 * u, '#5a3a22'); p.ell(gx + 9 * u, gy - 38 * u, 17 * u, 17 * u, '#cfeaff', 4 * u); p.ell(gx + 4 * u, gy - 44 * u, 5 * u, 4 * u, '#ffffff', 0); }
};

/** rabbit, side view facing right, 300 x 240. a.o: { hop 0..1 (stretched), ears 0..1 (perk) } */
export const drawRabbit = (p, t, a = {}) => {
  const o = a.o || {}, hop = o.hop || 0, col = o.col || '#e8e2d8', dk = '#c8c0b4';
  const e = 8 + 10 * (o.ears ?? 1), ey = -8 * hop - e * 0.3;
  p.ell(196, 66 + ey, 14, 46, col, 5, 0, 360, -14); p.ell(222, 62 + ey, 14, 46, col, 5, 0, 360, 10);
  p.ell(222, 66 + ey, 6, 30, '#f0b0c0', 0, 0, 360, 10);
  p.ell(70, 160, 22, 20, '#ffffff', 5);
  p.ell(140, 150 - 10 * hop, 78 - 6 * hop, 52 + 4 * hop, col, 6);
  p.ell(110 - 14 * hop, 196 - 4 * hop, 38 + 16 * hop, 16, dk, 5);
  p.ell(196, 196 - 8 * hop, 18, 12, dk, 4);
  p.ell(214, 120 - 8 * hop, 50, 44, col, 6);
  p.dot(234, 110 - 8 * hop, 7); p.ell(260, 128 - 8 * hop, 7, 5, '#e88a9a', 3);
  p.stroke([[258, 138 - 8 * hop], [284, 132 - 8 * hop]], 2.5); p.stroke([[258, 142 - 8 * hop], [286, 146 - 8 * hop]], 2.5);
};

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.o.lines, a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HELLO!'];
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 270, 130, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = lines.length > 1 ? 62 : 92;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1));
  g.restore();
};

/** newspaper sheet with headline, 400 x 300 */
export const drawPaper = (p, t, a = {}) => {
  const g = p.g;
  p.poly([[20, 20], [380, 30], [372, 280], [26, 270]], '#f4efe0', 7);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 30px Georgia, serif'; g.fillText('LONDON NEWS', 200, 56);
  p.stroke([[40, 78], [360, 82]], 3);
  g.font = '900 70px "Arial Black", Arial, sans-serif'; g.fillText((a.o && a.o.text) || 'RABBITS!', 200, 132);
  for (let i = 0; i < 5; i++) p.stroke([[44, 180 + i * 18], [i % 2 ? 300 : 350, 182 + i * 18]], 4, '#8a8a96');
};
/** sealed letter, 300 x 220 */
export const drawLetter = (p) => { p.poly([[20, 30], [280, 30], [280, 190], [20, 190]], '#f4ecd4', 7); p.stroke([[20, 30], [150, 120], [280, 30]], 6); p.ell(150, 118, 26, 26, '#b82a2a', 5); };
/** gold coin, 160 x 160 (a.rot = spin 0..1) */
export const drawCoin = (p, t, a = {}) => { const g = p.g, w = 60 * Math.max(0.15, Math.abs(Math.cos((a.rot || 0) * Math.PI * 2))); g.beginPath(); g.ellipse(80, 80, w, 60, 0, 0, 6.3); g.fillStyle = '#e8c040'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(80, 80, w * 0.6, 36, 0, 0, 6.3); g.lineWidth = 5; g.strokeStyle = '#b8902a'; g.stroke(); };
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#8ad0f0', 6); };

/** big question mark, 240 x 300, t = pop */
export const drawQ = (p, t) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(120, 150); g.scale(k, k); g.translate(-120, -150);
  g.font = '900 250px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('?', 120, 160); g.fillStyle = '#f8d040'; g.fillText('?', 120, 160); g.restore(); };
/** two-line sign, 600 x 320; a.txt = 'BIG|small' */
export const drawSign2 = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; const [l1, l2] = String(a.txt || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#f6ecd0', 8); p.poly([[30, 30], [570, 30], [570, 72], [30, 72]], '#b8322e', 6);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${l1.length > 9 ? 78 : 96}px "Arial Black", Arial, sans-serif`; g.fillText(l1, 300, 152);
  g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillStyle = '#8a2a1e'; g.fillText(l2 || '', 300, 238); g.restore(); };
/** proclamation scroll, 600 x 440; a.txt lines split by '|', t = how many lines are written (0..n) */
export const drawScroll = (p, t0, a = {}) => { const t = a.k || 0, g = p.g, lines = String(a.txt || '').split('|');
  p.poly([[70, 50], [530, 50], [530, 390], [70, 390]], '#f2e4bc', 8); for (const x of [70, 530]) p.ell(x, 220, 22, 186, '#d8c08a', 7);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { const k = Math.max(0, Math.min(1, t - i)); if (k <= 0) return; g.save(); g.beginPath(); g.rect(90, 0, 420 * k, 440); g.clip();
    g.font = `900 ${l.length > 12 ? 40 : l.length > 10 ? 48 : 58}px "Arial Black", Arial, sans-serif`; g.fillStyle = i >= 2 ? '#8a2a1e' : INK; g.fillText(l, 300, 120 + i * 70); g.restore(); }); };
/** luggage tag on a string, 360 x 560; a.rot = swing degrees */
export const drawTag = (p, t, a = {}) => { const g = p.g; g.save(); g.translate(180, 10); g.rotate((a.rot || 0) * Math.PI / 180); g.translate(-180, -10);
  p.stroke([[180, 0], [180, 210]], 5, '#8a6a4a');
  p.poly([[80, 250], [130, 205], [230, 205], [280, 250], [280, 540], [80, 540]], '#f4e8c8', 8); p.ell(180, 240, 14, 14, '#c8b890', 5);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillText('PROPERTY', 180, 320); g.fillText('OF', 180, 375);
  g.fillStyle = '#b8322e'; g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillText('SPARTA', 180, 440);
  p.stroke([[110, 490], [250, 490]], 5, '#b8322e'); g.restore(); };
export const newPen = (g) => new Pen(g);

/** text board, 500 x 260: a.o.text big, a.o.sub small; t = pop */
export const drawSignT = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const o = a.o || {};
  g.save(); g.translate(250, 130); const s = 0.4 + 0.6 * k; g.scale(s, s); g.translate(-250, -130);
  p.poly([[20, 20], [480, 14], [486, 246], [14, 240]], o.bg || '#f4ecd4', 8);
  g.fillStyle = o.fg || INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${o.fs || 120}px "Arial Black", Arial, sans-serif`; g.fillText(o.text || '', 250, o.sub ? 112 : 132);
  if (o.sub) { g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillStyle = o.subc || '#b8282e'; g.fillText(o.sub, 250, 206); }
  g.restore();
};
/** two inch rulers compared, 600 x 420: French 2.71 cm vs English 2.54 cm (true ratio); t reveals */
export const drawRulers = (p, t, a = {}) => {
  const g = p.g, o = a.o || {};
  p.poly([[14, 14], [586, 14], [586, 406], [14, 406]], '#f4ecd4', 8);
  const px = 140; // px per cm
  const bar = (y, cm, col, lab, sub, k) => {
    if (k <= 0) return; const w = cm * px * Math.min(1, k);
    g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '900 38px "Arial Black", Arial, sans-serif'; g.fillText(lab, 50, y - 50);
    p.poly([[60, y - 22], [60 + w, y - 22], [60 + w, y + 22], [60, y + 22]], col, 6);
    for (let i = 0; i <= 8; i++) { const x = 60 + w * i / 8; p.stroke([[x, y - 22], [x, y - (i % 4 ? 8 : 0)]], 3); }
    if (k >= 1) { g.font = '900 30px Arial, sans-serif'; g.fillStyle = '#5a4a3a'; g.fillText(sub, 70 + w, y + 2); }
  };
  bar(140, 2.71, '#3a5ab8', 'FRENCH INCH', '2.71 cm', o.a ?? 1);
  bar(320, 2.54, '#c8282e', 'ENGLISH INCH', '2.54 cm', o.b ?? 1);
};
/** caricature sheet, 600 x 800: tiny screaming kid-Napoleon; t = drawn part (top-down reveal); a.o.cap shows LITTLE BONEY */
export const drawCartoon = (p, t, a = {}) => {
  const g = p.g, o = a.o || {};
  p.poly([[10, 10], [590, 10], [590, 790], [10, 790]], '#fbf6e8', 8);
  p.poly([[30, 30], [570, 30], [570, 770], [30, 770]], null, 3);
  const k = Math.min(1, Math.max(0, t));
  if (k > 0) {
    g.save(); g.beginPath(); g.rect(30, 30, 540, 740 * k); g.clip();
    g.save(); g.translate(300, 130); g.scale(0.62, 0.62); g.translate(-300, 0);
    drawPerson(p, KIDNAP, { mode: 'stand', expr: o.expr || 'shock', seed: 5, cheer: o.arms ?? 1, headTilt: o.tilt || 0 });
    g.restore();
    // tantrum scribbles
    for (let i = 0; i < 3; i++) p.stroke([[110 + i * 12, 200 + i * 20], [70 + i * 8, 180 + i * 24]], 5);
    for (let i = 0; i < 3; i++) p.stroke([[490 - i * 12, 200 + i * 20], [530 - i * 8, 180 + i * 24]], 5);
    g.restore();
  }
  if (o.cap) { const c = Math.min(1, o.cap);
    g.save(); g.translate(300, 700); g.scale(0.5 + 0.5 * c, 0.5 + 0.5 * c);
    p.poly([[-250, -50], [250, -50], [250, 50], [-250, 50]], '#c8282e', 6);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('LITTLE BONEY', 0, 4);
    g.restore(); }
};
/** giant pencil, 160 x 760, tip at the bottom */
export const drawPencil = (p) => {
  p.poly([[40, 40], [120, 40], [120, 110], [40, 110]], '#f08aa0', 6);
  p.poly([[36, 110], [124, 110], [124, 150], [36, 150]], '#b8bcc4', 6);
  p.poly([[40, 150], [120, 150], [120, 600], [40, 600]], '#f2c230', 6);
  p.stroke([[80, 150], [80, 600]], 3, '#c8981e');
  p.poly([[40, 600], [120, 600], [80, 730]], '#f0d0a0', 6);
  p.poly([[66, 686], [94, 686], [80, 730]], '#3a3440', 3);
};

/** cat seen from the front, held in arms: head + body, centre (x, y), scale u */
export const catFace = (p, x, y, u, col, meow) => {
  p.ell(x, y + 34 * u, 40 * u, 30 * u, col, 4 * u);
  p.poly([[x - 34 * u, y - 18 * u], [x - 28 * u, y - 54 * u], [x - 8 * u, y - 30 * u]], col, 4 * u);
  p.poly([[x + 34 * u, y - 18 * u], [x + 28 * u, y - 54 * u], [x + 8 * u, y - 30 * u]], col, 4 * u);
  p.ell(x, y - 6 * u, 36 * u, 30 * u, col, 4 * u);
  p.ell(x - 13 * u, y - 10 * u, 6 * u, 8 * u, '#ffffff', 2.5 * u); p.ell(x + 13 * u, y - 10 * u, 6 * u, 8 * u, '#ffffff', 2.5 * u);
  p.dot(x - 12 * u, y - 9 * u, 3.5 * u); p.dot(x + 14 * u, y - 9 * u, 3.5 * u);
  p.poly([[x - 4 * u, y + 2 * u], [x + 4 * u, y + 2 * u], [x, y + 7 * u]], '#e88a9a', 1.5 * u);
  if (meow) p.ell(x, y + 14 * u, 5 * u, 6 * u, '#6a2a3a', 2 * u);
  for (const s2 of [-1, 1]) for (const d of [-3, 3]) p.stroke([[x + s2 * 12 * u, y + 6 * u + d * u], [x + s2 * 36 * u, y + 4 * u + d * 2 * u]], 1.5 * u);
};
/** sitting / walking cat, side view facing right, 320 x 300 (feet at y 285). a.o: { col, sleep, yawn, walk (phase), tail (phase), gold } */
export const drawCat = (p, t, a = {}) => {
  const o = a.o || {}, col = o.col || '#e8a050', dk = o.dk || '#c07a34', g = p.g;
  const tl = Math.sin((o.tail || 0) * 6.28);
  if (o.walk !== undefined) { // walking: long body, alternating legs
    const ph = o.walk * 6.28;
    p.stroke([[70, 170], [40, 120 + 20 * tl], [50, 80 + 25 * tl]], 14, col);
    for (const [x, s2] of [[100, 1], [130, -1], [200, -1], [230, 1]]) p.stroke([[x, 180], [x + 18 * Math.sin(ph) * s2, 282]], 16, s2 > 0 ? col : dk);
    p.ell(160, 175, 95, 45, col, 5);
    p.ell(250, 125, 48, 42, col, 5);
    p.poly([[222, 98], [226, 58], [248, 88]], col, 5); p.poly([[256, 88], [276, 56], [282, 96]], col, 5);
    p.dot(268, 120, 6); p.ell(296, 136, 6, 4, '#e88a9a', 2);
    for (const d of [-4, 4]) p.stroke([[288, 140 + d], [316, 136 + d * 2]], 2);
    return;
  }
  // sitting
  p.stroke([[130, 278], [60, 282], [36, 250 + 10 * tl], [44, 220 + 20 * tl]], 14, dk);
  p.ell(150, 220, 72, 66, col, 5);
  p.ell(185, 270, 30, 14, col, 4); p.ell(130, 272, 30, 14, dk, 4);
  p.stroke([[190, 200], [196, 276]], 16, col);
  const hy = o.sleep ? 140 : 120;
  p.ell(200, hy, 58, 50, col, 5);
  p.poly([[160, hy - 30], [156, hy - 80], [190, hy - 46]], col, 5); p.poly([[214, hy - 46], [244, hy - 84], [246, hy - 30]], col, 5);
  p.poly([[166, hy - 36], [164, hy - 66], [182, hy - 46]], '#f0b0b8', 0);
  if (o.gold) { p.ell(158, hy + 10, 7, 9, null, 4); g.strokeStyle = '#e8c040'; p.ell(158, hy + 10, 7, 9, null, 0); p.poly([[150, 196], [250, 186], [246, 200], [152, 210]], '#e8c040', 4); }
  if (o.sleep) { for (const x of [190, 228]) p.arc(x, hy - 4, 10, 6, 20, 160, 4); }
  else { for (const x of [190, 228]) { p.ell(x, hy - 6, 9, 12, '#d8f0a0', 3); p.ell(x + 1, hy - 6, 3, 10, '#241726', 0); } }
  p.poly([[203, hy + 10], [213, hy + 10], [208, hy + 17]], '#e88a9a', 2);
  if (o.yawn) p.ell(208, hy + 28, 10 * o.yawn + 3, 14 * o.yawn + 2, '#7a2a3a', 3);
  else p.arc(208, hy + 20, 8, 5, 20, 160, 3);
  for (const s2 of [-1, 1]) for (const d of [-4, 4]) p.stroke([[208 + s2 * 18, hy + 16 + d], [208 + s2 * 50, hy + 12 + d * 2]], 2);
};
/** banner on a pole (300 x 600): a.o.kind 'egy' (blue/gold stripes, eye) or 'per' (red with gold winged disc); a.o.ph wave phase */
export const drawBanner = (p, t, a = {}) => {
  const kind = (a.o && a.o.style) || 'egy', ph = (a.o && a.o.ph) || 0;
  p.stroke([[60, 590], [60, 20]], 14, '#5a3a20'); p.stroke([[60, 590], [60, 20]], 8, '#8a5a30');
  const pts = []; for (let i = 0; i <= 10; i++) pts.push([66 + i * 22, 40 + 10 * Math.sin(ph * 6.28 + i * 0.6) * (i / 10)]);
  const bot = pts.map(([x, y]) => [x, y + 220]).reverse();
  const shape = [...pts, ...bot];
  p.poly(shape, kind === 'per' ? '#b8282e' : kind === 'gre' ? '#f4efe4' : '#2a5aa8', 6);
  p.clip(shape, () => {
    if (kind === 'gre') { for (const y of [70, 130, 190]) p.poly([[60, y], [300, y], [300, y + 26], [60, y + 26]], '#2a5aa8', 0); }
    else if (kind === 'egy') { for (const y of [80, 150, 220]) p.poly([[60, y], [300, y], [300, y + 22], [60, y + 22]], '#e8c040', 0); }
    else { p.ell(176, 150, 34, 34, '#e8c040', 4); p.poly([[60, 140], [140, 128], [144, 156], [60, 166]], '#e8c040', 3); p.poly([[300, 140], [212, 128], [208, 156], [300, 166]], '#e8c040', 3); }
  });
  p.poly(shape, null, 6);
  p.ell(60, 20, 14, 14, '#e8c040', 4);
};
/** heart (200 x 200), t = pop */
export const drawHeart = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(100, 100); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-100, -100);
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; pts.push([100 + 70 * Math.pow(Math.sin(a), 3), 96 - (56 * Math.cos(a) - 22 * Math.cos(2 * a) - 10 * Math.cos(3 * a) - 4 * Math.cos(4 * a))]); }
  p.poly(pts, '#e8404a', 6); g.restore(); };
/** Zzz (300 x 300), t = drift 0..1 */
export const drawZzz = (p, t) => { const g = p.g; g.fillStyle = '#ffffff'; g.strokeStyle = '#241726'; g.lineWidth = 8; g.textAlign = 'center'; g.font = '900 70px "Arial Black", Arial, sans-serif';
  [[80, 250, 0.7], [150, 170, 0.85], [220, 90, 1]].forEach(([x, y, s2], i) => { const k = ((t + i / 3) % 1); g.globalAlpha = Math.sin(k * Math.PI); g.save(); g.translate(x, y - 30 * k); g.scale(s2, s2); g.strokeText('Z', 0, 0); g.fillText('Z', 0, 0); g.restore(); }); g.globalAlpha = 1; };

/** sun with rays (240 x 240) */
export const drawSun = (p) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; p.stroke([[120 + Math.cos(a) * 70, 120 + Math.sin(a) * 70], [120 + Math.cos(a) * 108, 120 + Math.sin(a) * 108]], 10, '#f8c030'); }
  p.ell(120, 120, 58, 58, '#ffd84a', 7); p.arc(120, 128, 24, 14, 20, 160, 5); p.dot(102, 108, 6); p.dot(138, 108, 6); };
/** moon (240 x 240) */
export const drawMoon = (p) => { p.ell(120, 120, 70, 70, '#f4efd0', 7); p.ell(150, 104, 56, 60, '#3a4a8a', 0); p.ell(96, 150, 10, 8, '#d8d0b0', 0); };

/** goose, side view facing right, 300 x 300 (feet at y 290). a.o: { honk 0..1, flap 0..1, sleep, wide, walk (phase), wreath } */
export const drawGoose = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, W = '#fbfaf4', S2 = '#d8d6cc', OR = '#f08a2a';
  const hk = o.honk || 0, fl = o.flap || 0, ph = (o.walk || 0) * 6.283;
  // legs
  for (const [x, s2] of [[140, 1], [168, -1]]) { const dx = o.walk !== undefined ? 12 * Math.sin(ph) * s2 : 0;
    p.stroke([[x, 220], [x + dx, 286]], 7, OR); p.poly([[x + dx - 6, 288], [x + dx + 26, 288], [x + dx + 8, 278]], OR, 3); }
  // tail + body
  p.poly([[46, 168], [18, 140], [30, 186]], W, 5);
  p.ell(130, 180, 92, 54, W, 6);
  // neck + head
  if (o.sleep) { p.ell(176, 140, 36, 30, W, 6); p.arc(184, 136, 9, 5, 20, 160, 4); p.poly([[204, 150], [232, 156], [204, 162]], OR, 4); }
  else {
    const hx = 214 + 10 * hk, hy = 62 - 26 * hk;
    p.stroke([[184, 160], [204, 120], [hx - 4, hy + 30]], 34, INK); p.stroke([[184, 160], [204, 120], [hx - 4, hy + 30]], 24, W);
    p.ell(hx, hy, 30, 26, W, 6);
    const op = 4 + 16 * hk;
    p.poly([[hx + 22, hy - 4], [hx + 66, hy - 2 - op * 0.6], [hx + 26, hy + 8]], OR, 4);
    p.poly([[hx + 22, hy + 8], [hx + 60, hy + 6 + op], [hx + 24, hy + 16]], '#d8701e', 4);
    if (o.wide) { p.ell(hx + 6, hy - 8, 11, 13, '#ffffff', 3); p.dot(hx + 9, hy - 8, 5); }
    else { p.ell(hx + 6, hy - 6, 7, 8, '#ffffff', 2.5); p.dot(hx + 8, hy - 6, 4); }
    if (o.wink) { p.ell(hx + 6, hy - 6, 9, 9, W, 0); p.arc(hx + 6, hy - 4, 8, 5, 200, 340, 4); }
    if (o.wreath) for (let i = 0; i < 9; i++) { const an = Math.PI * (1.1 + 0.8 * i / 8); p.ell(hx + Math.cos(an) * 30, hy - 4 + Math.sin(an) * 24, 9, 5, '#e8c040', 2.5, 0, 360, an * 57.3 + 90); }
  }
  // wing: rounded, pivots at the shoulder; folded (0) to raised (1)
  g.save(); g.translate(170, 158); g.rotate((4 + 70 * fl) * Math.PI / 180);
  p.poly([[0, 0], [-30, -16], [-80, -14], [-118, 4], [-96, 16], [-110, 26], [-80, 30], [-86, 40], [-40, 32], [-8, 22]], S2, 5);
  for (const d of [0, 1, 2]) p.stroke([[-30 - d * 22, 6 + d * 4], [-6 - d * 10, 12 + d * 2]], 2.5, '#b8b6aa');
  g.restore();
};
/** dog lying asleep (or waking), side view facing right, 340 x 220 (belly at y 200). a.o: { col, sleep, breathe } */
export const drawDog = (p, t, a = {}) => {
  const o = a.o || {}, col = o.col || '#a8743a', dk = o.dk || '#7a5228', br = o.breathe || 0;
  p.stroke([[70, 190], [36, 196], [20, 186]], 14, col);
  p.ell(150, 172 - 3 * br, 94, 40 + 4 * br, col, 5);
  p.ell(220, 205, 40, 12, dk, 4); p.ell(120, 205, 36, 12, dk, 4);
  p.ell(262, 170, 46, 36, col, 5);
  p.ell(300, 184, 28, 18, col, 5); p.dot(324, 178, 6);
  p.ell(240, 166, 18, 34, dk, 4, 0, 360, 20);
  if (o.sleep !== false) p.arc(274, 160, 10, 5, 20, 160, 4); else { p.ell(274, 158, 7, 9, '#ffffff', 3); p.dot(276, 158, 4); }
};
/** stomach-growl squiggles, 300 x 200 */
export const drawGrowl = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.02) return;
  for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 12; i++) pts.push([40 + i * 18, 50 + j * 50 + 10 * Math.sin(i * 1.6 + t * 12 + j)]); p.stroke(pts, 7 * k, '#5a3a22'); } };
/** thought bubble with a roast goose on a platter, 500 x 400 */
export const drawThoughtRoast = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(60, 370, 16, 14, '#ffffff', 5); p.ell(100, 330, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 220, 150, '#ffffff', 8);
  p.ell(270, 240, 150, 34, '#d8dce4', 6);
  p.ell(270, 190, 100, 60, '#b8662a', 6);
  p.ell(240, 176, 40, 18, '#d8904a', 0);
  for (const s2 of [-1, 1]) { p.stroke([[270 + s2 * 80, 200], [270 + s2 * 120, 150]], 18, '#b8662a'); p.ell(270 + s2 * 126, 142, 14, 12, '#f4f0e6', 4); }
  for (const x of [200, 270, 340]) p.stroke([[x, 110], [x - 8, 80], [x + 4, 56]], 5, '#c8c8d0');
  g.restore();
};
/** big red stamp X (300 x 300) */
export const drawStampX = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.translate(-150, -150); p.stroke([[50, 50], [250, 250]], 44, '#c8282e'); p.stroke([[250, 50], [50, 250]], 44, '#c8282e'); g.restore(); };
/** sparkle (200 x 200) */
export const drawSpark = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.01) return; const r = 90 * k; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], '#fff6c0', 5); };
/** Gaul war banner (boar on green), 300 x 600; a.o.ph wave phase */
export const drawBoarBanner = (p, t, a = {}) => {
  const ph = (a.o && a.o.ph) || 0;
  p.stroke([[60, 590], [60, 20]], 14, '#5a3a20'); p.stroke([[60, 590], [60, 20]], 8, '#8a5a30');
  const pts = []; for (let i = 0; i <= 10; i++) pts.push([66 + i * 22, 40 + 10 * Math.sin(ph * 6.28 + i * 0.6) * (i / 10)]);
  const shape = [...pts, ...pts.map(([x, y]) => [x, y + 220]).reverse()];
  p.poly(shape, '#3a7a3a', 6);
  p.clip(shape, () => { p.ell(176, 150, 56, 30, '#e8c040', 4); p.ell(226, 146, 22, 18, '#e8c040', 4); p.poly([[150, 124], [166, 96], [182, 124]], '#e8c040', 3); for (const x of [140, 200]) p.stroke([[x, 172], [x, 196]], 7, '#e8c040'); });
  p.poly(shape, null, 6);
  p.ell(60, 20, 14, 14, '#e8c040', 4);
};

/** crystal goblet, base centre at (x, y), scale s (design units per goblet unit ~100 tall) */
export const drawGobletAt = (p, x, y, s, wine = true) => {
  const S = (dx, dy) => [x + dx * s, y + dy * s];
  p.poly([S(-34, 0), S(34, 0), S(26, -10), S(-26, -10)], '#cfeefc', 4 * s);
  p.poly([S(-6, -10), S(6, -10), S(6, -58), S(-6, -58)], '#cfeefc', 4 * s);
  p.poly([S(-44, -150), S(44, -150), S(36, -96), S(18, -64), S(0, -58), S(-18, -64), S(-36, -96)], '#dff4ff', 5 * s);
  if (wine) p.poly([S(-39, -118), S(39, -118), S(34, -96), S(17, -68), S(0, -63), S(-17, -68), S(-34, -96)], '#b8283a', 0);
  p.stroke([S(-28, -140), S(-32, -104)], 6 * s, '#ffffff'); p.stroke([S(-12, -136), S(-14, -124)], 5 * s, '#ffffff');
  p.ell(x + 26 * s, y - 132 * s, 6 * s, 6 * s, '#ffffff', 0);
};
/** single goblet card 240 x 300; a.o: { spin (radians), wine } */
export const drawCup = (p, t, a = {}) => { const o = a.o || {}, g = p.g; g.save(); g.translate(120, 170); g.rotate(o.spin || 0); g.translate(-120, -170); drawGobletAt(p, 120, 270, 1.5, o.wine !== false); g.restore(); };
/** glass shards burst, 400 x 300; t 0..1 */
export const drawShards = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0 || k >= 1) return; const g = p.g; g.save(); g.globalAlpha = 1 - 0.6 * k;
  for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.08 + 0.84 * ((i * 0.37) % 1)), r = 30 + 150 * k * (0.6 + 0.4 * ((i * 0.61) % 1)); const x = 200 + Math.cos(a) * r, y = 250 + Math.sin(a) * r * 1.1 + 260 * k * k; const sz = 10 + (i % 3) * 6, rt = i + k * 9;
    p.poly([[x + Math.cos(rt) * sz, y + Math.sin(rt) * sz], [x + Math.cos(rt + 2.2) * sz * 0.7, y + Math.sin(rt + 2.2) * sz * 0.7], [x + Math.cos(rt + 4.1) * sz, y + Math.sin(rt + 4.1) * sz]], i % 3 ? '#dff4ff' : '#b8e4f8', 3); }
  g.restore(); };
/** eel rising from the water, 300 x 500 (water line near the bottom). a.o: { up 0..1, snap 0..1, sad, wig phase } */
export const drawEel = (p, t, a = {}) => { const o = a.o || {}, up = o.up ?? 1, w = o.wig ?? 0; if (up <= 0.02) return;
  const base = 470, top = base - 380 * up, pts = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14, y = base - (base - top) * k; pts.push([150 + 26 * Math.sin(k * 5 + w * 6.283) * (1 - 0.5 * k), y]); }
  p.stroke(pts, 64, '#241726'); p.stroke(pts, 54, '#6a7a3a');
  p.stroke(pts.map(([x, y]) => [x + 12, y]), 18, '#b8c070');
  for (let i = 2; i < 12; i += 2) p.ell(pts[i][0] - 10, pts[i][1], 4, 4, '#3a4a20', 0);
  const [hx, hy] = pts[14], sad = !!o.sad, sn = o.snap ?? 0;
  p.ell(hx, hy - 10, 46, 40, '#6a7a3a', 6);
  for (const s2 of [-1, 1]) { p.ell(hx + s2 * 20, hy - 28, 15, 16, '#ffffff', 4); p.dot(hx + s2 * 20 + (sad ? 0 : 3), hy - 24 + (sad ? 4 : 0), 6);
    if (sad) p.stroke([[hx + s2 * 34, hy - 50], [hx + s2 * 8, hy - 44]], 5); else p.stroke([[hx + s2 * 34, hy - 46], [hx + s2 * 8, hy - 52]], 5); }
  if (sad) p.arc(hx, hy + 18, 16, 8, 200, 340, 5);
  else { const m = 6 + 22 * sn; p.ell(hx, hy + 10, 24, m, '#8a2a3a', 5); for (const d of [-12, 0, 12]) p.poly([[hx + d - 4, hy + 10 - m + 2], [hx + d + 4, hy + 10 - m + 2], [hx + d, hy + 10 - m + 10]], '#ffffff', 2); }
};
/** "?!" exclamation, 200 x 200 */
export const drawBang = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(100, 110); g.scale(k, k); g.translate(-100, -110);
  g.fillStyle = '#ffd030'; g.strokeStyle = '#241726'; g.lineWidth = 10; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px "Arial Black", Arial, sans-serif'; g.strokeText('!', 100, 110); g.fillText('!', 100, 110); g.restore(); };
