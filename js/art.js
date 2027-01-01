// Pictures. The fish, corals and backgrounds are real photos (see photos.js); each fish photo faces right.
import { IDS } from './data.js';
import { FOODS, NEWFOOD, foodSrc } from './food.js';
const SW = 320, SH = 240;
const IMG = {};
const load = (k, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(new Error(src)); i.src = src; });

export const THEMES = { reef: { y: .62 }, river: { y: .7 }, deep: { y: .5 } };
export const DECOR = {
  coral: { x: .14, s: 1.15, cost: 0, photo: 1 }, anemone: { x: .86, s: 1, cost: 0, photo: 1 }, fan: { x: .3, s: 1.35, cost: 10, photo: 1 },
  chest: { x: .42, s: .8, cost: 15, bub: [0, -70] }, castle: { x: .7, s: 1.25, cost: 25 }, ship: { x: .55, s: 1.5, cost: 35 },
};
const LIST = [...IDS.map(k => [k, `img/fish/${k}.webp`]), ...Object.keys(THEMES).map(k => [`bg-${k}`, `img/bg/${k}.webp`]), ...['coral', 'anemone', 'fan', 'jelly', 'shrimp'].map(k => [k, `img/decor/${k}.webp`]), ...NEWFOOD.map(k => [k, foodSrc(k)])];
// Loads every picture, trying each one again if the connection drops. tell(share) reports progress from 0 to 1.
export async function loadPictures(tell) {
  let n = 0;
  await Promise.all(LIST.map(async ([k, src]) => { for (let i = 0; ; i++) { try { await load(k, src); break; } catch (e) { if (i > 2) throw e; await new Promise(r => setTimeout(r, 800 * (i + 1))); } } tell(++n / LIST.length); }));
}

// Two sizes of each fish, so small fish stay sharp instead of shimmering.
const cache = {};
function sprite(id) {
  return cache[id] ||= [800, 400, 200].map((w, i, a) => { const c = document.createElement('canvas'); c.width = w; c.height = w * .75; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(IMG[id], 0, 0, w, w * .75); return c; });
}

export function setPicture(id, img) { IMG[id] = img; delete cache[id]; }
// A real piece of food, sized by its longer side.
export function meal(ctx, k, x, y, a = 0, z = 1) { const i = IMG[k]; picture(ctx, k, x, y, FOODS[k][0] * z * Math.min(1, i.width / i.height), a); }

// A still picture of a fish as a canvas element, for the sheets.
export function still(id, w = 200, shadow) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = w * 1.5;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(IMG[id], 0, 0, c.width, c.height);
  if (shadow) { x.globalCompositeOperation = 'source-in'; x.fillStyle = shadow; x.fillRect(0, 0, c.width, c.height); }
  return c;
}

// Draw a swimming fish. len is its length on screen, face runs from -1 (left) to 1 (right).
// The head stays firm; each strip nearer the tail squashes and sways more, as if the tail swings toward you.
export function drawFish(ctx, id, x, y, len, { face = 1, tilt = 0, t = 0, beat = 1, puff = 0, roll = 0, upright } = {}) {
  const k = len / 290, h = SH * k, N = 40, px = len * (ctx.getTransform().a || 1), all = sprite(id), s = all[px > 430 ? 0 : px > 200 ? 1 : 2];
  ctx.save(); ctx.translate(x, y);
  ctx.scale(Math.abs(face) < .12 ? (face < 0 ? -.12 : .12) : face, 1); ctx.rotate(tilt + roll);
  if (puff) ctx.scale(1 + puff * .15, 1 + puff * .55);
  const sw = s.width / N, w = SW * k / N; let X = SW * k / 2;
  for (let i = N - 1; i >= 0; i--) {
    const u = 1 - i / (N - 1), m = upright ? 0 : u * u, q = Math.sin(t - u * 2.4), ww = w * (1 - m * .36 * (.5 + .5 * q) * beat);
    X -= ww; ctx.drawImage(s, i * sw, 0, sw, s.height, X - .35, -h / 2 + m * q * 4 * k * beat, ww + .7, h);
  }
  ctx.restore();
}
export function picture(ctx, k, x, y, w, a = 0, sx = 1, sy = 1) { const i = IMG[k], h = w * i.height / i.width; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sx, sy); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore(); }

// ---- Ornaments, drawn in code and then weathered with coral texture from the reef photo ----
function pen(ctx) {
  const P = d => (d instanceof Path2D ? d : new Path2D(d));
  const lin = (x1, y1, x2, y2, cols) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    return g;
  };
  const g = {
    ctx, P, lin,
    fill(d, f) { ctx.fillStyle = f; ctx.fill(P(d)); },
    line(d, c, w = 2) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(P(d)); },
    dot(x, y, r, c, ry = r, rot = 0) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, r, ry, rot, 0, 7); ctx.fill(); },
    clip(d, fn) { ctx.save(); ctx.clip(P(d)); fn(); ctx.restore(); },
  };
  return g;
}

const D = {
  chest(g) {
    g.fill('M-46 -52 C-46 -84 46 -84 46 -52 L40 -44 L-40 -44Z', '#8a4b1f'); g.fill('M-40 -50 L40 -50 L40 -36 L-40 -36Z', '#3a1c0a');
    for (let i = 0; i < 9; i++) g.dot(-32 + i * 8, -38 - (i % 3) * 5, 7, i % 4 ? '#ffc933' : '#ff5470');
    g.fill('M-46 -36 h92 v42 h-92z', g.lin(0, -36, 0, 6, ['#b5682e', '#7c431b'])); for (const x of [-38, 30]) g.fill(`M${x} -36 h9 v42 h-9z`, '#f0b429'); g.fill('M-9 -40 h18 v20 h-18z', '#f0b429'); g.dot(0, -31, 3.5, '#3a1c0a');
  },
  castle(g) {
    const wall = (x, y, w, h, c = ['#f7c9a8', '#c9876a']) => g.fill(`M${x} ${y} h${w} v${h} h${-w}z`, g.lin(x, 0, x + w, 0, c));
    wall(-46, -62, 92, 70); for (let x = -46; x < 46; x += 20) wall(x, -72, 12, 12);
    for (const [x, h] of [[-64, 92], [38, 110]]) { wall(x, -h, 28, h + 8); g.fill(`M${x - 6} ${-h} L${x + 14} ${-h - 42} L${x + 34} ${-h}Z`, '#e5486b'); g.fill(`M${x + 14} ${-h - 42} L${x + 34} ${-h} L${x + 18} ${-h}Z`, '#b92c50'); g.dot(x + 14, -h + 24, 6, '#5a2f3e', 9); }
    g.fill('M-20 8 V-20 C-20 -46 16 -46 16 -20 V8Z', '#4a2436'); g.dot(-26, -44, 5, '#5a2f3e', 7); g.dot(24, -44, 5, '#5a2f3e', 7);
  },
  ship(g) {
    g.ctx.rotate(-.1); g.line('M-22 -50 L-34 -148', '#6d3f20', 7); g.line('M38 -46 L34 -122', '#6d3f20', 6); g.fill('M-31 -138 C6 -130 10 -96 -2 -76 L-24 -78Z', 'rgba(255,246,222,.9)'); g.fill('M35 -116 C62 -108 64 -84 56 -68 L37 -70Z', 'rgba(255,246,222,.8)');
    g.fill('M-96 -66 C-60 -44 50 -40 104 -76 C98 -28 70 10 40 14 L-52 14 C-80 4 -94 -30 -96 -66Z', g.lin(0, -70, 0, 14, ['#a9662f', '#5c3216'])); for (const y of [-40, -22, -5]) g.line(`M${-88 - y * .3} ${y} C-40 ${y + 10} 40 ${y + 10} ${92 + y * .2} ${y - 4}`, 'rgba(50,22,6,.5)', 2.5);
    for (const x of [-46, -8, 32]) { g.dot(x, -26, 9, '#f0b429'); g.dot(x, -26, 6, '#1f2c3a'); } g.fill('M58 -20 l22 -6 l-4 24 l-18 4z', '#27150a');
  },
};
const worn = {};
function ornament(id) {
  if (worn[id]) return worn[id];
  const mk = () => { const c = document.createElement('canvas'); c.width = 600; c.height = 540; return c; }, base = mk(), b = base.getContext('2d'), c = mk(), x = c.getContext('2d'), bg = IMG['bg-reef'];
  b.translate(300, 480); b.scale(2.6, 2.6); D[id](pen(b)); x.drawImage(base, 0, 0);
  x.globalCompositeOperation = 'saturation'; x.globalAlpha = .5; x.fillStyle = '#777'; x.fillRect(0, 0, 600, 540);
  x.globalCompositeOperation = 'overlay'; x.globalAlpha = .95; x.drawImage(bg, bg.width * .1, bg.height * .5, bg.width * .6, bg.height * .48, 0, 0, 600, 540);
  x.globalCompositeOperation = 'multiply'; x.globalAlpha = 1; const g = x.createLinearGradient(0, 60, 0, 500); g.addColorStop(0, '#cfe3dc'); g.addColorStop(1, '#5d7d78'); x.fillStyle = g; x.fillRect(0, 0, 600, 540);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(base, 0, 0); return worn[id] = c;
}
export function drawDecor(ctx, id, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 90); g.addColorStop(0, 'rgba(0,12,22,.55)'); g.addColorStop(1, 'rgba(0,12,22,0)'); ctx.save(); ctx.scale(1, .22); ctx.fillStyle = g; ctx.fillRect(-90, -90, 180, 180); ctx.restore();
  if (DECOR[id].photo) { const i = IMG[id], w = 150, h = w * i.height / i.width; ctx.drawImage(i, -w / 2, 10 - h, w, h); } else ctx.drawImage(ornament(id), -300 / 2.6, -480 / 2.6, 600 / 2.6, 540 / 2.6);
  ctx.restore();
}
export function decorStill(id, w = 110) { const c = document.createElement('canvas'); c.width = w * 2; c.height = w * 2; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; drawDecor(x, id, w, w * 1.78, w / 108); return c; }

// The part of the tank that never moves, painted once per size.
export function backdrop(W, H, dpr, theme, decor, floor) {
  const c = document.createElement('canvas'); c.width = Math.max(1, W * dpr); c.height = Math.max(1, H * dpr);
  const x = c.getContext('2d'), i = IMG[`bg-${theme}`], k = Math.max(W / i.width, H / i.height), S = Math.max(.62, Math.min(1.3, Math.min(W, H * 1.2) / 620)); x.scale(dpr, dpr); x.imageSmoothingQuality = 'high';
  x.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) * THEMES[theme].y, i.width * k, i.height * k);
  Object.keys(DECOR).filter(d => decor[d]).sort((a, b) => DECOR[b].s - DECOR[a].s).forEach(d => drawDecor(x, d, W * DECOR[d].x, floor + 18, S * DECOR[d].s));
  c.S = S; return c;
}
