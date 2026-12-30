// Cast for "The Man Who Bought Stonehenge" (Cecil Chubb, Salisbury 1915 / 1918). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  official: { jacket: '#f2ecdc', pants: '#f2ecdc', boots: '#2a1e16', hat: 'bowler', cap: '#f4eedc', buttons: '#c8a040', skin: SKINS[0], moustache: '#6a3a1e', belt: '#c8a040' },
  inspector: { jacket: '#e8e0c8', pants: '#e8e0c8', boots: '#2a1e16', hat: 'bowler', cap: '#efe6cc', buttons: '#2a2a2a', skin: SKINS[0], moustache: '#b8a890', monocle: true },
  hunter: { jacket: '#3a3a3e', pants: '#3a3a3e', boots: '#5a4030', hat: 'hair', hair: '#1a1416', skin: SKINS[2], nonla: true },
  hunter2: { jacket: '#5a4a3a', pants: '#2a2a2e', boots: '#5a4030', hat: 'hair', hair: '#1a1416', skin: SKINS[1], nonla: true },
  hunter3: { jacket: '#7a5a3a', pants: '#3a3a3e', boots: '#5a4030', hat: 'hair', hair: '#1a1416', skin: SKINS[2], nonla: true },
  gend: { jacket: '#2a3a6a', pants: '#e8e4d8', boots: INK, hat: 'bicorne', buttons: '#e8c45a', skin: SKINS[1], moustache: '#3a2a1e', belt: '#f1efe6' },
  prefect: { jacket: '#2a2a4a', pants: '#2a2a3a', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#c0353a', skin: SKINS[2], moustache: '#5a3a22', build: 'stout' },
  clerk: { jacket: '#4a4a5a', pants: '#2a2a32', boots: INK, hat: 'hair', hair: '#8a8580', skin: SKINS[0], monocle: true, moustache: '#8a8580' },
  marie: { jacket: '#5a7a9a', pants: '#3a4a6a', boots: '#2a1e16', hat: 'hair', hair: '#6a3a1e', skin: SKINS[0] , bun: true },
  lady: { jacket: '#9a5a7a', pants: '#3a3040', boots: '#2a1e16', hat: 'bonnet', dress: '#b87a9a', skin: SKINS[0] },
  cyclist: { jacket: '#f4f0e4', pants: '#2a3a6a', boots: '#2a1e16', hat: 'boater', cap: '#e8d090', band: '#c8323a', skin: SKINS[1] },
  rider: { jacket: '#3a2a2a', pants: '#e8e0cc', boots: INK, hat: 'bowler', cap: '#2a2a2e', skin: SKINS[0] },
  kepi: { jacket: '#2a3a6a', pants: '#8a2a2a', boots: INK, hat: 'cap', cap: '#2a3a6a', buttons: '#e8c45a', skin: SKINS[2], moustache: '#2a1e18' },
  w1: { jacket: '#c8823a', pants: '#3a3a44', boots: '#2a1e16', hat: 'hair', hair: '#2a1e18', skin: SKINS[3] , bun: true },
  w2: { jacket: '#5a8a5a', pants: '#e8dcc0', boots: '#2a1e16', hat: 'boater', cap: '#e8d090', band: '#2a4a6a', skin: SKINS[0] },
  w3: { jacket: '#7a4a8a', pants: '#2a2a32', boots: '#2a1e16', hat: 'hair', hair: '#c8a050', skin: SKINS[1] , bun: true },
  minister: { jacket: '#2a2a3a', pants: '#2a2a32', boots: INK, hat: 'hair', hair: '#3a2418', skin: SKINS[1] , bun: true },
  staff1: { jacket: '#6a8aa0', pants: '#3a3a44', boots: INK, hat: 'hair', hair: '#5a3424', skin: SKINS[2], glasses: true },
  staff2: { jacket: '#c8505a', pants: '#2a2a32', boots: INK, hat: 'hair', hair: '#d8b070', skin: SKINS[0] , bun: true },
};

/** opts: bodyFront opts + {point, cheer, raise (right hand up, bid), shrug, gavel, scroll, catalogue} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 60 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // raised right hand (k 0 hanging .. 1 straight up), the hand stays well inside the card
  const rx = 300 + 1.2 * tw, ry = (k) => sy + 0.55 * G.HH - 1.25 * G.HH * k;
  if (opts.raise !== undefined) { const k = opts.raise; extra.armsR = [sR, [300 + 1.45 * tw, sy + 0.2 * G.HH - 0.5 * G.HH * k], [300 + 1.6 * tw, sy + 0.55 * G.HH - 1.85 * G.HH * k]]; }
  if (opts.catalogue !== undefined) { const k = opts.catalogue; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.55 * G.HH * k], [rx, ry(k)]]; }
  if (opts.gavel !== undefined) { const k = opts.gavel; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 10 * u, sy - 0.15 * G.HH - 0.45 * G.HH * k]]; }
  // rolled deed held in front of the chest with both hands
  if (opts.scroll) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.35 * tw, sy + 0.55 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.35 * tw, sy + 0.55 * G.HH]]; }
  if (opts.skis !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH], [300 + 1.3 * tw, sy + 0.55 * G.HH]];
  if (opts.write !== undefined) { const k = opts.write; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.4 * G.HH], [300 + 0.7 * tw + 14 * u * k, sy + 0.72 * G.HH + 4 * u * k]]; }
  if (opts.book) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.45 * tw, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.45 * tw, sy + 0.5 * G.HH]]; }
  if (opts.shh) extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.35 * G.HH], [300 + 0.22 * G.a, G.hc + 0.5 * G.b]];
  if (opts.mic !== undefined) { const k = opts.mic; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH], [300 + 0.75 * tw + 10 * u * k, sy + 0.05 * G.HH]]; }
  if (opts.case) extra.armsL = [sL, [300 - 1.12 * tw, sy + 0.45 * G.HH], [300 - 1.05 * tw, sy + 0.9 * G.HH]];
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.4 * G.HH], [300 - 0.55 * tw, sy + 0.25 * G.HH - 0.1 * G.HH * k]]; }
  if (opts.stop !== undefined) { const k = opts.stop; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.5 * tw, sy - 0.25 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.whistle) extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.3 * G.HH], [300 - 0.15 * G.a, G.hc + 0.52 * G.b]];
  if (opts.trousers !== undefined) { const k = opts.trousers; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.05 * G.HH - 0.15 * G.HH * k], [300 + 1.25 * tw, sy - 0.2 * G.HH - 0.25 * G.HH * k]]; }
  if (opts.stamp !== undefined) { const k = opts.stamp; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.25 * G.HH], [300 + 1.05 * tw, sy + 0.2 * G.HH + 0.42 * G.HH * k]]; }
  if (opts.ride) { const [hx, hy] = opts.ride; extra.armsR = [sR, [(sR[0] + hx) / 2 + 10 * u, (sR[1] + hy) / 2 - 20 * u], [hx, hy]]; extra.armsL = [sL, [(sL[0] + hx) / 2, (sL[1] + hy) / 2 + 30 * u], [hx - 20 * u, hy + 6 * u]]; }
  if (o.bun) { const ht = opts.headTilt || 0; p.rot = ht ? [ht * Math.PI / 180, 300, G.chin, 0, 0] : null; p.ell(300, G.hc - 0.95 * G.b, 0.32 * G.a, 0.26 * G.a, o.hair, 2.5 * u); p.rot = null; }
  if (opts.scissors !== undefined || opts.coin !== undefined) { const k = opts.scissors ?? opts.coin; extra.armsR = [sR, [300 + 1.25 * tw + 20 * u * k, sy + 0.25 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 40 * u * k, sy + 0.35 * G.HH - 0.65 * G.HH * k]]; }
  if (opts.basket) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.5 * tw, sy + 0.7 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.5 * tw, sy + 0.7 * G.HH]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.nonla) { const ht = opts.headTilt || 0; p.rot = ht ? [ht * Math.PI / 180, 300, G.chin, 0, 0] : null;
    const by = G.hc - 0.45 * G.b, w = 1.55 * G.a; p.poly([[300 - w, by], [300, G.hc - 1.55 * G.b], [300 + w, by], [300, by + 0.12 * G.b]], '#e8d090', 3 * u);
    p.stroke([[300 - 0.5 * w, by - 0.25 * G.b], [300 + 0.5 * w, by - 0.25 * G.b]], 1.5 * u, '#b89a5a'); p.rot = null; }
  if (opts.scissors !== undefined) { const k = opts.scissors, hx = 300 + 1.3 * tw + 40 * u * k, hy = sy + 0.35 * G.HH - 0.65 * G.HH * k, op = opts.snip ? 0.15 : 0.5;
    for (const sg of [-1, 1]) { p.stroke([[hx, hy], [hx + 34 * u * Math.cos(-1.2 + sg * op), hy + 34 * u * Math.sin(-1.2 + sg * op)]], 4 * u, '#9aa0a8'); p.ell(hx - 9 * u * Math.cos(-1.2 + sg * op), hy - 9 * u * Math.sin(-1.2 + sg * op) + 4 * u, 6 * u, 6 * u, null, 2.5 * u); } }
  if (opts.coin !== undefined) { const k = opts.coin, hx = 300 + 1.3 * tw + 40 * u * k, hy = sy + 0.35 * G.HH - 0.65 * G.HH * k - 12 * u; p.ell(hx, hy, 12 * u, 12 * u, '#e8c040', 2 * u); p.ell(hx, hy, 6 * u, 6 * u, null, 1.2 * u); }
  if (opts.basket) { const hx = 300, hy = sy + 0.78 * G.HH; p.poly([[hx - 40 * u, hy - 14 * u], [hx + 40 * u, hy - 14 * u], [hx + 32 * u, hy + 22 * u], [hx - 32 * u, hy + 22 * u]], '#c8a060', 2 * u);
    for (let i = 0; i < 5; i++) p.stroke([[hx - 30 * u + i * 14 * u, hy - 14 * u], [hx - 36 * u + i * 16 * u, hy - 34 * u - 6 * u * (i % 2)], [hx - 26 * u + i * 13 * u, hy - 44 * u]], 2.5 * u, '#e89aa4');
    for (let i = 0; i < 3; i++) p.stroke([[hx - 34 * u, hy - 2 * u + i * 8 * u], [hx + 34 * u, hy - 2 * u + i * 8 * u]], 1.2 * u, '#8a6a3a'); }
  if (o.glasses) { const gy = G.hc - 0.02 * G.b;
    for (const s of [-1, 1]) p.ell(300 + s * 0.36 * G.a, gy, 0.26 * G.a, 0.24 * G.a, null, 3.2 * u);
    p.stroke([[300 - 0.1 * G.a, gy], [300 + 0.1 * G.a, gy]], 3 * u); }
  if (opts.skis !== undefined) { const hx = 300 + 1.3 * tw, hy = sy + 0.55 * G.HH, top = Math.max(60, hy - 1.15 * G.HH), bot = Math.min(965, hy + 0.85 * G.HH);
    for (const dx of [-9, 9]) { const x = hx + dx * u; p.poly([[x - 6 * u, top + 14 * u], [x, top], [x + 6 * u, top + 14 * u], [x + 6 * u, bot], [x - 6 * u, bot]], '#c8323a', 2.5 * u); }
    for (const dx of [-26, 26]) p.stroke([[hx + dx * u * 0.5, top + 30 * u], [hx + dx * u * 0.9, bot - 4 * u]], 2.6 * u, '#5a5a62');
    p.ell(hx, hy, 9 * u, 9 * u, o.skin ?? SKINS[0], 2.5 * u); }
  if (opts.write !== undefined) { const k = opts.write, hx = 300 + 0.7 * tw + 14 * u * k, hy = sy + 0.72 * G.HH + 4 * u * k;
    p.stroke([[hx, hy], [hx + 10 * u, hy - 30 * u]], 3 * u, '#2a2a3a'); }
  if (opts.book) { const hx = 300, hy = sy + 0.5 * G.HH, w = 0.62 * tw, h = 0.4 * G.HH;
    p.poly([[hx - w, hy - h], [hx + w, hy - h], [hx + w, hy + h * 0.6], [hx - w, hy + h * 0.6]], '#7a4a2a', 3 * u);
    p.poly([[hx - w * 0.6, hy - h * 0.6], [hx + w * 0.6, hy - h * 0.6], [hx + w * 0.6, hy - h * 0.1], [hx - w * 0.6, hy - h * 0.1]], '#f4ecd4', 2 * u);
    for (const s of [-1, 1]) p.ell(hx + s * w, hy, 8 * u, 8 * u, o.skin ?? SKINS[0], 2.5 * u); }
  if (opts.shh) { const fx = 300 + 0.22 * G.a, fy = G.hc + 0.5 * G.b; p.stroke([[fx, fy + 6 * u], [fx, fy - 16 * u]], 4.5 * u, o.skin ?? SKINS[0]); p.stroke([[fx, fy + 6 * u], [fx, fy - 16 * u]], 1.4 * u); }
  if (opts.mic !== undefined) { const k = opts.mic, hx = 300 + 0.75 * tw + 10 * u * k, hy = sy + 0.05 * G.HH;
    p.stroke([[hx, hy + 6 * u], [hx - 4 * u, hy - 30 * u]], 5 * u, '#2a2a30'); p.ell(hx - 5 * u, hy - 38 * u, 10 * u, 11 * u, '#5a5a62', 2.5 * u);
    p.stroke([[hx, hy + 8 * u], [hx + 30 * u, hy + 60 * u], [hx + 20 * u, hy + 120 * u]], 1.6 * u, '#2a2a30'); }
  if (opts.case) { const hx = 300 - 1.05 * tw, hy = sy + 0.9 * G.HH;
    p.poly([[hx - 34 * u, hy + 6 * u], [hx + 34 * u, hy + 6 * u], [hx + 34 * u, hy + 56 * u], [hx - 34 * u, hy + 56 * u]], '#8a5a2a', 3 * u);
    p.stroke([[hx - 10 * u, hy + 6 * u], [hx - 8 * u, hy - 4 * u], [hx + 8 * u, hy - 4 * u], [hx + 10 * u, hy + 6 * u]], 2.5 * u);
    p.stroke([[hx - 34 * u, hy + 30 * u], [hx + 34 * u, hy + 30 * u]], 2 * u, '#5a3a1a'); }
  if (opts.tag) { const x = 300 + 0.1 * tw, y = sy + 0.22 * G.HH; p.stroke([[x - 16 * u, y - 16 * u], [x, y + 4 * u], [x + 16 * u, y - 16 * u]], 1.6 * u);
    p.poly([[x - 30 * u, y + 2 * u], [x + 30 * u, y + 2 * u], [x + 30 * u, y + 34 * u], [x - 30 * u, y + 34 * u]], '#f4ecd4', 2.5 * u);
    p.g.fillStyle = INK; p.g.font = `900 ${17 * u}px Arial`; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.fillText(String(opts.tag), x, y + 19 * u); }
    if (opts.whistle) { const wx = 300 - 0.15 * G.a, wy = G.hc + 0.52 * G.b; p.poly([[wx - 4 * u, wy - 5 * u], [wx + 18 * u, wy - 6 * u], [wx + 18 * u, wy + 6 * u], [wx - 4 * u, wy + 5 * u]], '#c8ccd4', 2 * u); }
  if (opts.stop !== undefined) { const k = opts.stop, hx = 300 + 1.5 * tw, hy = sy - 0.25 * G.HH - 0.35 * G.HH * k; p.ell(hx, hy - 6 * u, 10 * u, 13 * u, '#f4f2ec', 2.5 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 7 * u + i * 4.5 * u, hy - 14 * u], [hx - 7 * u + i * 4.5 * u, hy - 24 * u]], 3.4 * u, '#f4f2ec'); }
  if (opts.trousers !== undefined) { const k = opts.trousers, hx = 300 + 1.25 * tw, hy = sy - 0.2 * G.HH - 0.25 * G.HH * k, c = '#3a4a6a';
    p.poly([[hx - 24 * u, hy], [hx + 24 * u, hy], [hx + 26 * u, hy + 90 * u], [hx + 6 * u, hy + 90 * u], [hx, hy + 30 * u], [hx - 6 * u, hy + 90 * u], [hx - 26 * u, hy + 90 * u]], c, 2.5 * u);
    p.stroke([[hx - 24 * u, hy + 6 * u], [hx + 24 * u, hy + 6 * u]], 2 * u, '#2a3048'); p.ell(hx, hy, 8 * u, 8 * u, o.skin ?? SKINS[0], 2.5 * u); }
  if (opts.stamp !== undefined) { const k = opts.stamp, hx = 300 + 1.05 * tw, hy = sy + 0.2 * G.HH + 0.42 * G.HH * k;
    p.poly([[hx - 5 * u, hy - 4 * u], [hx + 5 * u, hy - 4 * u], [hx + 5 * u, hy + 22 * u], [hx - 5 * u, hy + 22 * u]], '#7a4a2a', 2 * u);
    p.poly([[hx - 20 * u, hy + 22 * u], [hx + 20 * u, hy + 22 * u], [hx + 20 * u, hy + 34 * u], [hx - 20 * u, hy + 34 * u]], '#3a3a42', 2 * u);
    p.poly([[hx - 18 * u, hy + 34 * u], [hx + 18 * u, hy + 34 * u], [hx + 18 * u, hy + 38 * u], [hx - 18 * u, hy + 38 * u]], '#c8282e', 1.5 * u);
    p.ell(hx, hy - 6 * u, 10 * u, 9 * u, '#8a5a30', 2 * u); }
  if (o.monocle) { const ex = 300 + 13 * G.u, ey = G.hc; p.ell(ex, ey, 9 * u, 9 * u, null, 2.5 * u); p.stroke([[ex + 6 * u, ey + 7 * u], [ex + 14 * u, ey + 40 * u], [ex + 8 * u, ey + 70 * u]], 1.4 * u, '#c8a040'); }
  if (opts.gavel !== undefined) { const k = opts.gavel, hx = 300 + 1.3 * tw + 10 * u, hy = sy - 0.15 * G.HH - 0.45 * G.HH * k;
    p.stroke([[hx, hy + 6 * u], [hx + 8 * u, hy - 34 * u]], 4 * u, '#7a4b2a');
    p.poly([[hx - 10 * u, hy - 50 * u], [hx + 30 * u, hy - 42 * u], [hx + 27 * u, hy - 24 * u], [hx - 13 * u, hy - 32 * u]], '#8a5a30', 2 * u); }
  if (opts.catalogue !== undefined) { const hx = rx, hy = ry(opts.catalogue);
    p.poly([[hx - 22 * u, hy - 34 * u], [hx + 22 * u, hy - 32 * u], [hx + 20 * u, hy + 6 * u], [hx - 23 * u, hy + 4 * u]], '#f4efe0', 2.5 * u);
    for (let i = 0; i < 3; i++) p.stroke([[hx - 14 * u, hy - 24 * u + i * 9 * u], [hx + 13 * u, hy - 23 * u + i * 9 * u]], 1.5 * u, '#8a8a96'); }
  if (opts.scroll) { const hx = 300, hy = sy + 0.55 * G.HH;
    p.poly([[hx - 0.55 * tw, hy - 14 * u], [hx + 0.55 * tw, hy - 14 * u], [hx + 0.55 * tw, hy + 14 * u], [hx - 0.55 * tw, hy + 14 * u]], '#f4ecd4', 3 * u);
    for (const s of [-1, 1]) p.ell(hx + s * 0.55 * tw, hy, 7 * u, 15 * u, '#e8dcb8', 3 * u);
    p.ell(hx, hy + 14 * u, 9 * u, 9 * u, '#b82a2a', 2 * u); p.stroke([[hx - 4 * u, hy + 22 * u], [hx - 8 * u, hy + 34 * u]], 3 * u, '#b82a2a'); p.stroke([[hx + 4 * u, hy + 22 * u], [hx + 8 * u, hy + 34 * u]], 3 * u, '#b82a2a'); }
};

const T = (g, txt, x, y, px, col = INK, font = '"Arial Black", Arial, sans-serif') => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${px}px ${font}`; g.fillText(txt, x, y); };

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.o.lines, a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HELLO!'];
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 280, 135, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  const fs = o.fs || (lines.length > 1 ? 66 : 110);
  lines.forEach((L, i) => T(g, L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1, fs));
  g.restore();
};
/** thought bubble with a dining chair, 500 x 420 */
export const drawThoughtChair = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(70, 385, 16, 14, '#ffffff', 5); p.ell(110, 345, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 210, 150, '#ffffff', 8);
  const wd = '#8a5a30', dk = '#5a3a1e';
  for (const x of [215, 325]) p.poly([[x - 7, 70], [x + 7, 70], [x + 7, 250], [x - 7, 250]], wd, 4);
  p.poly([[215, 70], [325, 70], [325, 92], [215, 92]], wd, 4); p.poly([[215, 120], [325, 120], [325, 136], [215, 136]], wd, 4);
  p.poly([[195, 168], [345, 168], [355, 190], [185, 190]], '#b84a3a', 5);
  for (const x of [195, 345]) p.poly([[x - 7, 190], [x + 7, 190], [x + 9, 268], [x - 5, 268]], dk, 4);
  g.restore();
};
/** tear-off calendar sheet with a year, 360 x 300 */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  T(g, String((a.o && a.o.year) || 1915), 180, 198, 96); };
/** price sign, 500 x 260: a.o.text */
export const drawPrice = (p, t, a = {}) => { const g = p.g; p.poly([[20, 30], [480, 20], [470, 240], [30, 232]], '#f8e8a0', 8); p.poly([[40, 48], [460, 40], [452, 222], [48, 216]], null, 3);
  T(g, (a.o && a.o.text) || '£6,600', 250, 132, 104, '#2a1e18', 'Georgia, serif'); };
/** hanging SOLD tag, 400 x 300 */
export const drawTag = (p, t, a = {}) => { const g = p.g; g.save(); g.translate(200, 40); g.rotate(((a.rot || 0) * Math.PI) / 180); g.translate(-200, -40);
  p.stroke([[200, 20], [200, 70]], 5); p.ell(200, 20, 10, 10, '#d8c070', 4);
  p.poly([[60, 90], [200, 62], [340, 90], [340, 270], [60, 270]], '#f4ecd4', 8); p.ell(200, 100, 12, 12, '#ffffff', 4);
  T(g, (a.o && a.o.text) || 'SOLD', 200, 190, 92, '#c8282e'); g.restore(); };
/** red ribbon banner with text, 800 x 260 */
export const drawBanner = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(400, 130); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-400, -130);
  for (const s of [-1, 1]) p.poly([[400 + s * 300, 100], [400 + s * 390, 100], [400 + s * 350, 150], [400 + s * 390, 200], [400 + s * 300, 200]], '#9a2228', 7);
  p.poly([[100, 70], [700, 70], [700, 190], [100, 190]], '#c8323a', 8);
  const txt = (a.o && a.o.text) || 'SIR CECIL'; T(g, txt, 400, 132, txt.length > 10 ? 60 : 78, '#fff4d0');
  g.restore(); };
/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 16 * (1 - k) + 4;
  p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 4); } };
/** confetti, 400 x 400 */
export const drawConfetti = (p, t, a = {}) => { const g = p.g, s = a.seed || 0; const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 18; i++) { const x = 30 + R(i) * 340, y = 30 + ((R(i + 50) * 340 + t * 300) % 340), r = 8 + R(i + 9) * 6; g.save(); g.translate(x, y); g.rotate(R(i + 3) * 6 + t * 8);
    g.fillStyle = ['#e8c040', '#c8323a', '#3a8ad8', '#f4f0e8'][i % 4]; g.fillRect(-r, -r * 0.45, 2 * r, 0.9 * r); g.restore(); } };

export const newPen = (g) => new Pen(g);

/** thought bubble with snowy peaks and crossed skis, 500 x 420 */
export const drawThoughtSki = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(70, 385, 16, 14, '#ffffff', 5); p.ell(110, 345, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 210, 150, '#ffffff', 8);
  p.poly([[110, 260], [210, 90], [270, 180], [330, 60], [440, 260]], '#8aa8c8', 5);
  p.poly([[180, 140], [210, 90], [240, 140], [222, 132], [210, 146], [196, 132]], '#ffffff', 3);
  p.poly([[300, 110], [330, 60], [362, 112], [340, 104], [330, 118], [316, 104]], '#ffffff', 3);
  p.stroke([[180, 280], [350, 200]], 13, '#c8323a'); p.stroke([[196, 300], [366, 220]], 13, '#c8323a');
  g.restore();
};
/** big red stamp X (300 x 300) */
export const drawStampX = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.translate(-150, -150); p.stroke([[50, 50], [250, 250]], 44, '#c8282e'); p.stroke([[250, 50], [50, 250]], 44, '#c8282e'); g.restore(); };
/** snow flakes, 600 x 600 */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) { const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 4;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke(); }
};
/** child photo (polaroid), 300 x 360; a.seed picks hair/shirt colours */
export const drawPhoto = (p, t, a = {}) => { const g = p.g, s = a.seed || 0;
  const hair = ['#6a4024', '#c88a3a', '#2a1e18', '#8a5a2a', '#3a2418'][s % 5], shirt = ['#4a6a8a', '#c84a4a', '#5a8a5a', '#8a5a3a', '#7a5a9a'][s % 5];
  p.poly([[20, 20], [280, 20], [280, 340], [20, 340]], '#fbf6ea', 6); p.poly([[45, 45], [255, 45], [255, 270], [45, 270]], '#c8d0d8', 3);
  p.poly([[90, 270], [210, 270], [200, 200], [100, 200]], shirt, 4); p.ell(150, 150, 52, 56, '#ffe2c2', 4);
  p.poly([[96, 140], [110, 96], [150, 86], [192, 98], [206, 142], [184, 118], [150, 112], [118, 120]], hair, 4);
  p.ell(132, 150, 5, 7, INK, 0); p.ell(168, 150, 5, 7, INK, 0); p.arc(150, 172, 14, 8, 20, 160, 4);
  p.ell(150, 30, 10, 10, '#c8323a', 3); T(g, String(100 + s * 37), 150, 308, 36); };
/** count sign, 600 x 320; a.txt "669|CHILDREN" */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.txt || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#2a4a6a', 6);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 120px "Arial Black", Arial, sans-serif'; g.fillText(l1, 300, 160);
  g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillStyle = '#8a3a1a'; g.fillText(l2 || '', 300, 252);
  g.restore();
};
/** open scrapbook with photos and a name list, 600 x 420 */
export const drawScrap = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(300, 210); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -210);
  p.poly([[20, 40], [580, 40], [580, 390], [20, 390]], '#7a4a2a', 7);
  p.poly([[40, 56], [296, 60], [296, 376], [40, 372]], '#f6efdc', 4); p.poly([[304, 60], [560, 56], [560, 372], [304, 376]], '#f6efdc', 4);
  for (let i = 0; i < 4; i++) { const x = 70 + (i % 2) * 112, y = 82 + Math.floor(i / 2) * 140, hair = ['#6a4024', '#c88a3a', '#2a1e18', '#8a5a2a'][i];
    p.poly([[x, y], [x + 96, y], [x + 96, y + 118], [x, y + 118]], '#ffffff', 3); p.poly([[x + 8, y + 8], [x + 88, y + 8], [x + 88, y + 90], [x + 8, y + 90]], '#c8d0d8', 0);
    p.ell(x + 48, y + 52, 20, 22, '#ffe2c2', 3); p.poly([[x + 28, y + 46], [x + 34, y + 28], [x + 62, y + 28], [x + 68, y + 46]], hair, 3); p.poly([[x + 26, y + 90], [x + 70, y + 90], [x + 64, y + 76], [x + 32, y + 76]], '#5a7a9a', 2); }
  for (let i = 0; i < 9; i++) { const y = 92 + i * 30; p.stroke([[330, y], [330 + 150 + 60 * Math.sin(i * 2.3), y]], 5, '#7a7a8a'); p.ell(540, y, 6, 6, '#2a4a6a', 0); }
  T(g, 'LIST', 432, 76, 22, '#8a3a1a');
  g.restore(); };
/** heart, 200 x 200 */
export const drawHeart = (p) => { p.poly([[100, 175], [30, 105], [22, 62], [52, 32], [88, 40], [100, 62], [112, 40], [148, 32], [178, 62], [170, 105]], '#e8404a', 6); p.ell(64, 70, 12, 8, '#ff9aa0', 0); };
/** locomotive steam puff, 300 x 300 */
export const drawSteam = (p, t) => { const k = Math.min(1, Math.max(0, t)); const r = 50 + 70 * k; p.g.globalAlpha = 1; p.ell(150, 150, r, r * 0.8, '#f4f4f0', 5); p.ell(150 - r * 0.5, 160, r * 0.6, r * 0.5, '#e8e8e4', 4); };

/** bicycle (side view, moving right) with a seated rider drawn in, 800 x 800. a.o: { who, seed, expr, blink, spin } */
export const drawBike = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, sp = (o.spin || 0) * Math.PI * 2;
  const wheel = (x, y) => { p.ell(x, y, 130, 130, null, 9); p.ell(x, y, 118, 118, null, 3); for (let i = 0; i < 6; i++) { const an = sp + i * Math.PI / 6; p.stroke([[x - Math.cos(an) * 116, y - Math.sin(an) * 116], [x + Math.cos(an) * 116, y + Math.sin(an) * 116]], 2.5, '#5a5a62'); } p.ell(x, y, 12, 12, '#8a8a92', 4); };
  wheel(220, 650); wheel(590, 650);
  const fr = '#1e3a6a';
  p.stroke([[220, 650], [380, 640], [330, 470], [220, 650]], 12, INK); p.stroke([[220, 650], [380, 640], [330, 470], [220, 650]], 7, fr);
  p.stroke([[330, 470], [560, 480], [590, 650]], 12, INK); p.stroke([[330, 470], [560, 480], [590, 650]], 7, fr); p.stroke([[380, 640], [560, 480]], 12, INK); p.stroke([[380, 640], [560, 480]], 7, fr);
  p.stroke([[560, 480], [560, 420], [600, 410]], 8, '#3a3a42');
  const pa = sp * 1.0; p.ell(380, 640, 24, 24, '#5a5a62', 4); p.stroke([[380 + Math.cos(pa) * 40, 640 + Math.sin(pa) * 40], [380 - Math.cos(pa) * 40, 640 - Math.sin(pa) * 40]], 7, '#3a3a42');
  // rider (front-view card body, seated on the saddle)
  const s = 0.68, tx = 330 - 300 * s, ty = 462 - 906 * s;
  g.save(); g.translate(tx, ty); g.scale(s, s);
  drawPerson(p, OUTFITS[o.who || 'cyclist'], { mode: 'sit', expr: o.expr || 'grin', seed: o.seed || 5, blink: o.blink || 0, ride: [(600 - tx) / s, (412 - ty) / s], headTilt: o.tilt || 0 });
  g.restore();
  p.poly([[300, 462], [360, 458], [362, 474], [298, 476]], '#3a2a22', 4);
};
/** horse (side view, moving right) with a rider, 900 x 800. a.o: { who, seed, expr, blink, gait (0..1) } */
export const drawHorse = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, ph = (o.gait || 0) * Math.PI * 2, B = '#8a5a34', D = '#6a3e22';
  const leg = (x, sw, col) => { const kx = x + 26 * Math.sin(sw), fx = x + 40 * Math.sin(sw + 0.6); p.stroke([[x, 470], [kx, 600], [fx, 740]], 34, INK); p.stroke([[x, 470], [kx, 600], [fx, 740]], 24, col); p.poly([[fx - 18, 735], [fx + 20, 735], [fx + 22, 760], [fx - 20, 760]], '#2a1e18', 4); };
  leg(300, ph + Math.PI, D); leg(600, ph, D);
  p.poly([[180, 380], [120, 470], [100, 560], [150, 520], [190, 420]], '#3a2418', 6);
  p.ell(420, 420, 240, 110, B, 8);
  p.stroke([[600, 380], [680, 260], [720, 200]], 120, INK); p.stroke([[600, 380], [680, 260], [720, 200]], 104, B);
  p.poly([[640, 260], [690, 150], [710, 210]], '#3a2418', 4);
  p.ell(770, 210, 90, 55, B, 8, 0, 360, 25); p.ell(830, 236, 34, 28, '#a87a54', 4);
  p.poly([[700, 140], [716, 92], [736, 150]], B, 5); p.ell(760, 182, 10, 12, '#ffffff', 3); p.dot(764, 184, 6);
  p.dot(842, 232, 5);
  leg(330, ph, B); leg(630, ph + Math.PI, B);
  p.poly([[330, 320], [520, 318], [510, 360], [340, 362]], '#7a2a2a', 6);
  p.stroke([[820, 250], [700, 300], [640, 300]], 4, '#2a1e18');
  const s = 0.6, tx = 420 - 300 * s, ty = 328 - 906 * s;
  g.save(); g.translate(tx, ty); g.scale(s, s);
  drawPerson(p, OUTFITS[o.who || 'rider'], { mode: 'sit', expr: o.expr || 'grin', seed: o.seed || 6, blink: o.blink || 0, ride: [(640 - tx) / s, (300 - ty) / s], headTilt: o.tilt || 0 });
  g.restore();
};
/** the 1800 ordinance on old paper, 420 x 560. a.o: { dust (0..1), void (0..1 stamp), year } */
export const drawOrdo = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)), o = a.o || {}; if (k <= 0) return;
  g.save(); g.translate(210, 280); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-210, -280);
  p.poly([[30, 24], [392, 30], [386, 534], [36, 530]], o.dust ? '#d8ccaa' : '#f2e8cc', 7);
  T(g, 'ORDONNANCE', 211, 90, 40, '#2a1e18', 'Georgia, serif');
  T(g, 'PRÉFECTURE DE POLICE', 211, 132, 22, '#5a3a2a', 'Georgia, serif');
  p.stroke([[70, 156], [350, 156]], 3, '#5a3a2a');
  T(g, 'TROUSERS:', 211, 200, 34, '#2a1e18', 'Georgia, serif');
  T(g, 'PERMIT', 211, 248, 50, '#8a1e1e', 'Georgia, serif');
  T(g, 'REQUIRED', 211, 300, 44, '#8a1e1e', 'Georgia, serif');
  for (let i = 0; i < 5; i++) p.stroke([[70, 345 + i * 26], [350 - (i % 2) * 40, 345 + i * 26]], 4, '#9a8a70');
  T(g, String(o.year || 1800), 211, 490, 46, '#2a1e18', 'Georgia, serif');
  p.ell(330, 480, 34, 34, '#b82a2a', 4);
  if (o.dust) { g.globalAlpha = 0.35 * o.dust; g.fillStyle = '#8a7a5a'; g.fillRect(30, 24, 362, 510); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(250,250,250,.85)'; g.lineWidth = 2; for (let r = 20; r <= 100; r += 20) { g.beginPath(); g.arc(392, 30, r, Math.PI / 2, Math.PI); g.stroke(); } for (let i = 0; i < 5; i++) { const an = Math.PI / 2 + i * Math.PI / 8; g.beginPath(); g.moveTo(392, 30); g.lineTo(392 + Math.cos(an) * 110, 30 + Math.sin(an) * 110); g.stroke(); } }
  if (o.void) { const v = o.void; g.save(); g.translate(211, 300); g.rotate(-0.3); g.scale(1.8 - 0.8 * v, 1.8 - 0.8 * v); g.globalAlpha = Math.min(1, v * 1.5);
    g.strokeStyle = '#d02a2a'; g.lineWidth = 12; g.strokeRect(-170, -62, 340, 124); g.fillStyle = '#d02a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 110px "Arial Black", Arial, sans-serif'; g.fillText('VOID', 0, 6); g.restore(); }
  g.restore();
};
/** Z letter for snoring, 200 x 200 */
export const drawZ = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, Math.min(1, 1.6 - 1.6 * t)); g.font = '900 120px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('Z', 100, 100); g.fillStyle = '#ffffff'; g.fillText('Z', 100, 100); g.restore(); };
/** dust mote, 200 x 200 */
export const drawDust = (p) => { p.ell(100, 100, 30, 30, '#e8dcc0', 4); };

/** rat, side view facing right, 400 x 260 (feet at y 245). a.o: { run phase, tail (bool, default true), stub (bandage), expr 'happy'|'sly'|'scared'|'grin', blink, small } */
export const drawRatS = (p, t, a = {}) => {
  const o = a.o || {}, fur = o.col || '#8a8494', pink = '#f0a0a8', ph = (o.run || 0) * Math.PI * 2, hasTail = o.tail !== false;
  const bx = 200, by = 170 - 8 * Math.abs(Math.sin(ph));
  if (hasTail) { p.stroke([[bx - 80, by + 10], [bx - 140, by + 30 + 15 * Math.sin(ph)], [bx - 185, by - 10 + 20 * Math.sin(ph + 1)]], 14, INK); p.stroke([[bx - 80, by + 10], [bx - 140, by + 30 + 15 * Math.sin(ph)], [bx - 185, by - 10 + 20 * Math.sin(ph + 1)]], 7, pink); }
  for (const [lx, s] of [[-45, 0], [45, Math.PI]]) { const k = Math.sin(ph + s); p.ell(bx + lx + 18 * k, 236, 20, 10, pink, 4); }
  p.ell(bx, by, 95, 62, fur, 6); p.ell(bx + 10, by + 22, 60, 30, '#c8c2cc', 0);
  if (!hasTail && o.stub) { p.ell(bx - 92, by + 4, 16, 14, '#f4f0e4', 4); p.stroke([[bx - 100, by - 6], [bx - 84, by + 14]], 3, '#d02a2a'); p.stroke([[bx - 100, by + 14], [bx - 84, by - 6]], 3, '#d02a2a'); }
  // head with pointy snout to the right
  const hx = bx + 95, hy = by - 22;
  p.ell(hx - 25, hy - 48, 26, 26, fur, 5); p.ell(hx - 25, hy - 48, 14, 14, pink, 0);
  p.poly([[hx - 50, hy - 30], [hx + 10, hy - 42], [hx + 78, hy + 4], [hx + 10, hy + 38], [hx - 50, hy + 30]], fur, 6);
  p.ell(hx + 80, hy + 4, 10, 9, pink, 4);
  for (const k of [-1, 0, 1]) p.stroke([[hx + 62, hy + 10 + k * 5], [hx + 100, hy + 6 + k * 13]], 2.5);
  const e = o.expr || 'happy';
  if (e === 'scared') { p.ell(hx + 8, hy - 10, 13, 16, '#ffffff', 4); p.dot(hx + 12, hy - 7, 6); }
  else if (e === 'sly') { p.dot(hx + 10, hy - 8, 7); p.stroke([[hx - 4, hy - 20], [hx + 22, hy - 16]], 4); }
  else if (o.blink) p.stroke([[hx + 2, hy - 8], [hx + 18, hy - 8]], 4);
  else { p.dot(hx + 10, hy - 9, 8); p.dot(hx + 13, hy - 12, 3, '#ffffff'); }
  if (e === 'grin' || e === 'happy') p.arc(hx + 52, hy + 20, 14, 8, 20, 160, 4);
  p.poly([[hx + 60, hy + 26], [hx + 70, hy + 26], [hx + 69, hy + 36], [hx + 61, hy + 36]], '#ffffff', 2);
};
/** pile of rat tails (pink curls) growing with t, 500 x 320 (bottom at y 300) */
export const drawTails = (p, t, a = {}) => {
  const k = Math.max(0, Math.min(1, t)), n = Math.round(6 + 60 * k), R = (i) => { const x = Math.sin(i * 91.7 + 3) * 43758.5; return x - Math.floor(x); };
  const h = 30 + 130 * k;
  for (let i = 0; i < n; i++) { const fy = R(i), y = 300 - fy * h, wd = (1 - fy * 0.85) * 230, x = 250 + (R(i + 50) - 0.5) * 2 * wd, an = R(i + 99) * 6.3, L = 50;
    const pts = [[x, y], [x + L * 0.5 * Math.cos(an), y + L * 0.5 * Math.sin(an) - 12], [x + L * Math.cos(an + 0.6), y + L * Math.sin(an + 0.6)]];
    p.stroke(pts, 12, INK); p.stroke(pts, 6, i % 3 ? '#f0a0a8' : '#e08a94'); }
};
/** wall poster with lines a.k ("L1|L2|L3"), 420 x 560 */
export const drawPoster = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const L = String(a.k || '').split('|');
  g.save(); g.translate(210, 280); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-210, -280);
  p.poly([[30, 24], [392, 30], [386, 534], [36, 530]], '#f2e8cc', 7);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#2a1e18'; g.font = '900 40px Georgia, serif'; g.fillText(L[0] || '', 211, 88);
  p.stroke([[70, 124], [350, 124]], 3, '#5a3a2a');
  g.fillStyle = '#8a1e1e'; g.font = '900 120px "Arial Black", Arial, sans-serif'; g.fillText(L[1] || '', 211, 230);
  g.fillStyle = '#2a1e18'; g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillText(L[2] || '', 211, 330); g.fillText(L[3] || '', 211, 390);
  g.font = '900 40px Georgia, serif'; g.fillText(L[4] || '', 211, 480);
  g.restore();
};
/** gold coin, 200 x 200 */
export const drawCoin = (p, t, a = {}) => { const w = Math.abs(Math.cos((a.k || 0) * Math.PI)) * 0.85 + 0.15; p.ell(100, 100, 70 * w, 70, '#f0c840', 7); if (w > 0.5) p.ell(100, 100, 46 * w, 46, null, 4); };
/** mark text (! or ?), 200 x 300 */
export const drawMark = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(100, 150); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-100, -150);
  g.font = `900 ${String(a.k || '!').length > 1 ? 150 : 240}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText(a.k || '!', 100, 160); g.fillStyle = a.col || '#ffd23a'; g.fillText(a.k || '!', 100, 160); g.restore(); };
/** red stamp text, 600 x 320 */
export const drawStampT = (p, t, a = {}) => { const g = p.g, v = Math.max(0, Math.min(1, t)); if (v <= 0) return; g.save(); g.translate(300, 160); g.rotate(-0.18); g.scale(1.8 - 0.8 * v, 1.8 - 0.8 * v); g.globalAlpha = Math.min(1, v * 1.5);
  g.fillStyle = 'rgba(255,250,240,0.85)'; g.fillRect(-270, -95, 540, 190); g.strokeStyle = '#d02a2a'; g.lineWidth = 16; g.strokeRect(-270, -95, 540, 190); g.fillStyle = '#d02a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${String(a.k).length > 7 ? 86 : 120}px "Arial Black", Arial, sans-serif`; g.fillText(a.k || '', 0, 8); g.restore(); };
