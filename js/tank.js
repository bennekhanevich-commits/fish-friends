// The living tank: swimming, feeding, tricks, group modes. Games borrow the same canvas.
import { FISH } from './data.js';
import { st, save } from './state.js';
import { backdrop, drawFish, DECOR, THEMES } from './art.js';
import { sfx } from './sound.js';
const cv = document.getElementById('tank'), ctx = cv.getContext('2d');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const W = { w: 0, h: 0, dpr: 1, top: 70, floor: 0, x0: 0, x1: 0, time: 0 };
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let bg, weeds = [], S = 1, game = null, selected = null, onPick = () => {}, pointer = { x: 0, y: 0, at: -99 };
const live = new Map(), food = [], bubbles = [], parts = [];

export const lenOf = (sp, z = .6) => clamp(Math.min(W.w, W.h * .95) * .31, 96, 190) * FISH[sp].s * (.82 + .3 * z) * (st.fish.length > 12 ? .84 : 1);
export const setPick = fn => { onPick = fn; };
export const select = id => { selected = id; };
export const setGame = g => { game = g; food.length = 0; };
export const inGame = () => !!game;
export const bodyOf = id => live.get(id);

export function resize() {
  const r = cv.getBoundingClientRect(); W.w = r.width; W.h = r.height; W.dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W.w * W.dpr); cv.height = Math.round(W.h * W.dpr);
  W.floor = W.h - clamp(W.h * .17, 84, 150); W.top = W.h < 480 ? 56 : 84; swimArea(); repaint();
  for (const f of live.values()) { f.x = clamp(f.x, 20, W.w - 20); f.y = clamp(f.y, W.top, W.floor); f.wait = 0; }
}
// On a computer the open panel covers one side, so the fish keep to the rest.
export function swimArea() {
  const p = document.querySelector('.sheet.open'); W.x0 = 0; W.x1 = W.w;
  if (p && matchMedia('(min-width: 760px)').matches) { const r = p.getBoundingClientRect(), w = r.width + 20; if (document.documentElement.dir === 'rtl') W.x0 = w; else W.x1 = W.w - w; }
  for (const f of live.values()) f.wait = 0;
}
export function repaint() {
  bg = backdrop(W.w, W.h, W.dpr, st.theme, st.decor, W.floor); S = bg.S; weeds = [];
  const n = Math.round(clamp(W.w / 75, 6, 20));
  for (let i = 0; i < n; i++) weeds.push({ x: ((i * .618) % 1) * W.w, h: rand(.1, .24) * W.h, y: W.floor + rand(12, 34), p: rand(0, 6), w: rand(7, 13) * S, c: i % 2 });
}
export const gameBackdrop = () => backdrop(W.w, W.h, W.dpr, st.theme, { coral: 1, anemone: 1 }, W.floor);
// Endless scenery: the same picture, mirrored every other time, so the seams meet.
export function scroll(img, cam) {
  const o = ((cam % (2 * W.w)) + 2 * W.w) % (2 * W.w);
  for (let i = 0; i < 3; i++) { const x = i * W.w - o; if (x > W.w || x < -W.w) continue; ctx.save(); ctx.translate(x, 0); if (i % 2) { ctx.translate(W.w, 0); ctx.scale(-1, 1); } ctx.drawImage(img, 0, 0, W.w, W.h); ctx.restore(); }
}

export function sync() {
  for (const id of live.keys()) if (!st.fish.some(f => f.id === id)) live.delete(id);
  for (const f of st.fish) if (!live.has(f.id)) live.set(f.id, { x: rand(W.x0 + 60, Math.max(W.x0 + 61, W.x1 - 60)), y: rand(W.top + 30, W.floor - 40), vx: rand(-30, 30), vy: 0, tx: 0, ty: 0, wait: 0, t: rand(0, 9), face: 1, tilt: 0, z: rand(0, 1), puff: 0, roll: 0, tr: null, boost: 0 });
}
export function trick(id, kind) { const f = live.get(id), d = st.fish.find(a => a.id === id); if (!f || !d) return; f.tr = { k: kind || FISH[d.sp].trick, t: 0 }; d.joy = Math.min(100, d.joy + 6); hearts(f.x, f.y - 20, 4); if (f.tr.k === 'puff') sfx.puff(); else sfx.bub(); save(); }
export function hearts(x, y, n = 3) { for (let i = 0; i < n; i++) parts.push({ k: 'heart', x: x + rand(-18, 18), y, vx: rand(-14, 14), vy: rand(-60, -30), t: 0, d: rand(.8, 1.3), s: rand(6, 11) }); }
export function bubble(x, y, r = rand(2, 7)) { if (bubbles.length < 90) bubbles.push({ x, y, r, p: rand(0, 6) }); }
export function dropFood(x, y = W.top - 20) { if (food.length > 60) return; food.push({ x, y: Math.max(y, 20), vx: rand(-8, 8), t: 0 }); }
export function feedAll() { const n = Math.min(40, st.fish.length * 2 + 2); for (let i = 0; i < n; i++) setTimeout(() => !game && dropFood(rand(W.x0 + 30, W.x1 - 30)), i * 70); sfx.drop(); }
export function feedOne(id) { const f = live.get(id); if (f) for (let i = 0; i < 3; i++) dropFood(f.x + rand(-26, 26), f.y - 70 - i * 18); sfx.drop(); }

function think(d, f, i, dt) {
  const sp = FISH[d.sp], n = st.fish.length, len = lenOf(d.sp, f.z); let sx = 1, tx, ty, near = null, best = 1e9;
  if (d.food < 97) for (const p of food) { const q = Math.hypot(p.x - f.x, p.y - f.y); if (q < best) { best = q; near = p; } }
  if (near) {
    const dir = near.x > f.x ? 1 : -1; tx = near.x - dir * len * (sp.upright ? .22 : .36); ty = near.y; sx = 2.3;
    if (Math.abs(near.x - f.x) < len * .5 && Math.abs(near.y - f.y) < len * .24) { food.splice(food.indexOf(near), 1); d.food = Math.min(100, d.food + 14); d.joy = Math.min(100, d.joy + 4); hearts(f.x + dir * len * .3, f.y - len * .2, 2); sfx.eat(); save(); }
  } else if (st.mode === 'circle' && n > 1) {
    const a = W.time * .55 + i / n * 6.283, cx = (W.x0 + W.x1) / 2, cy = (W.top + W.floor) / 2, R = 1 - (i % 2) * .28 * (n > 7);
    tx = cx + Math.cos(a) * (W.x1 - W.x0) * .34 * R; ty = cy + Math.sin(a) * (W.floor - W.top) * .3 * R; sx = 2.6;
  } else if (st.mode === 'follow' && W.time - pointer.at < 8) {
    const a = i * 2.4, r = i ? 26 + 17 * Math.sqrt(i) * 1.6 : 0; tx = pointer.x + Math.cos(a) * r; ty = pointer.y + Math.sin(a) * r * .7; sx = 2.4;
  } else if (st.mode === 'school' && i > 0) {
    const L = live.get(st.fish[0].id), dir = L.vx < 0 ? -1 : 1, row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, gap = clamp((W.x1 - W.x0) / (n + 3), 26, 80);
    tx = L.x - dir * row * gap; ty = L.y + side * row * clamp((W.floor - W.top) / (n + 3), 15, 40); sx = 1.9;
  } else {
    f.wait -= dt;
    if (f.wait <= 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 26) { f.tx = rand(W.x0 + len * .45, W.x1 - len * .45); f.ty = clamp(f.y + rand(-.3, .3) * W.h, W.top + len * .2, W.floor - len * .12); f.wait = rand(4, 10); }
    tx = f.tx; ty = f.ty; if (st.night && d.sp !== 'angler') sx = .4;
  }
  if (f.tr?.k === 'dash' && f.tr.t < .9) sx = 5; if (f.tr?.k === 'dead') { tx = f.x; ty = W.floor - 10; sx = .5; }
  const max = clamp(W.w * .09, 46, 95) * sp.v * sx, dx = tx - f.x, dy = ty - f.y, q = Math.hypot(dx, dy) || 1, go = Math.min(max, q * 1.8), k = Math.min(1, dt * (sx > 1.5 ? 4 : 1.6));
  f.vx += (dx / q * go - f.vx) * k; f.vy += (dy / q * go * .8 - f.vy) * k; f.x += f.vx * dt; f.y = clamp(f.y + f.vy * dt, W.top - 10, W.floor + 6); f.x = clamp(f.x, 0, W.w);
  const want = Math.abs(f.vx) > 3 ? Math.sign(f.vx) : Math.sign(f.face) || 1; f.face = clamp(f.face + (want - f.face) * Math.min(1, dt * 7), -1, 1);
  f.tilt += (Math.atan2(f.vy, Math.abs(f.vx) + 26) * (sp.upright ? .15 : .55) - f.tilt) * Math.min(1, dt * 5);
  f.t += dt * (3.2 + Math.hypot(f.vx, f.vy) * .07);
  f.puff = 0; f.roll = 0; f.flash = 0;
  if (f.tr) {
    const r = f.tr; r.t += dt; const u = r.t;
    if (r.k === 'spin') f.roll = (1 - Math.cos(Math.min(1, u / 1.1) * Math.PI)) * Math.PI;
    if (r.k === 'flip') f.roll = Math.PI * clamp(Math.min(u * 2.5, (3 - u) * 2.5), 0, 1);
    if (r.k === 'dead') f.roll = -1.45 * clamp(Math.min(u * 2, (3.4 - u) * 2), 0, 1);
    if (r.k === 'puff') f.puff = clamp(Math.min(u * 3, (3.4 - u) * 1.4), 0, 1) * (1 + .03 * Math.sin(u * 20));
    if (r.k === 'flash') f.flash = Math.abs(Math.sin(u * 5)) * (u < 2.5);
    if (u > { spin: 1.1, flip: 3, dead: 3.4, puff: 3.4, flash: 2.5, dash: 1.2 }[r.k]) f.tr = null;
  }
  d.food = Math.max(12, d.food - dt * .035); d.joy = Math.max(20, d.joy - dt * .02);
  if (Math.random() < dt * .05) bubble(f.x + f.face * len * .4, f.y, rand(1.5, 4));
}

function rays() {
  if (st.night) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const s = calm.matches ? 0 : Math.sin(W.time * .2 + i * 1.7) * 34, x = W.w * (.08 + i * .22) + s, w = W.w * (.05 + (i % 2) * .05), g = ctx.createLinearGradient(0, 0, 0, W.h * .85); g.addColorStop(0, `rgba(255,255,255,${st.theme === 'deep' ? .07 : .15})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.6 + W.w * .1, W.h * .85); ctx.lineTo(x + W.w * .06, W.h * .85); ctx.fill(); }
  ctx.restore();
}
function drawWeeds() {
  const c = THEMES[st.theme].weed; ctx.lineCap = 'round';
  for (const w of weeds) { const a = calm.matches ? 0 : Math.sin(W.time * .9 + w.p) * .16; for (const k of [-1, 0, 1]) { const h = w.h * (k ? .68 : 1), x = w.x + k * w.w * .9; ctx.strokeStyle = c[(w.c + (k ? 1 : 0)) % 2]; ctx.lineWidth = w.w; ctx.beginPath(); ctx.moveTo(x, w.y); ctx.bezierCurveTo(x - h * .16, w.y - h * .35, x + h * (.18 + a), w.y - h * .65, x + h * (a * 1.7 + k * .12), w.y - h); ctx.stroke(); } }
}
export function drawBubble(x, y, r, a = .6) { ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.fillStyle = `rgba(255,255,255,${a * .18})`; ctx.lineWidth = Math.max(1, r * .09); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .42, r * .2, r * .12, -.7, 0, 7); ctx.fill(); }
export function floaties(dt) {
  for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.y -= (28 + b.r * 7) * dt; b.x += Math.sin(W.time * 3 + b.p) * 12 * dt; if (b.y < -10) bubbles.splice(i, 1); else drawBubble(b.x, b.y, b.r); }
  for (let i = parts.length; i--;) {
    const p = parts[i]; p.t += dt; if (p.t > p.d) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = 1 - p.t / p.d;
    if (p.k === 'heart') { const s = p.s; ctx.fillStyle = '#ff6b81'; ctx.beginPath(); ctx.moveTo(p.x, p.y + s); ctx.bezierCurveTo(p.x - s * 1.7, p.y - s * .2, p.x - s * .8, p.y - s * 1.3, p.x, p.y - s * .35); ctx.bezierCurveTo(p.x + s * .8, p.y - s * 1.3, p.x + s * 1.7, p.y - s * .2, p.x, p.y + s); ctx.fill(); }
    else { ctx.fillStyle = p.c || '#fff'; ctx.font = '600 22px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.s, p.x, p.y); }
    ctx.globalAlpha = 1;
  }
}
export const pop = (s, x, y, c) => parts.push({ k: 'text', s, x, y, vx: 0, vy: -50, t: 0, d: .9, c });
export function shrimp(x, y, s, a = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.strokeStyle = '#ff7f6e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 3, 9, Math.PI * .95, Math.PI * 2.25); ctx.stroke();
  ctx.strokeStyle = '#ffc0b0'; ctx.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const b = Math.PI * (1.15 + i * .25); ctx.beginPath(); ctx.moveTo(Math.cos(b) * 5, 3 + Math.sin(b) * 5); ctx.lineTo(Math.cos(b) * 13, 3 + Math.sin(b) * 13); ctx.stroke(); }
  ctx.fillStyle = '#ff5f4d'; ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(1, 17); ctx.lineTo(11, 16); ctx.fill(); ctx.fillStyle = '#1b1720'; ctx.beginPath(); ctx.arc(-10, 0, 1.7, 0, 7); ctx.fill(); ctx.restore();
}

function tank(dt) {
  ctx.drawImage(bg, 0, 0, W.w, W.h); if (st.night) { ctx.fillStyle = 'rgba(3,8,44,.56)'; ctx.fillRect(0, 0, W.w, W.h); }
  rays(); drawWeeds();
  for (const k in DECOR) if (DECOR[k].bub && st.decor[k] && Math.random() < dt * 2.4) bubble(W.w * DECOR[k].x + rand(-8, 8), W.floor + 18 + DECOR[k].bub[1] * S * DECOR[k].s);
  for (let i = food.length; i--;) { const p = food[i]; p.t += dt; if (p.y < W.floor + 14) { p.y += 46 * dt; p.x += (p.vx + Math.sin(p.t * 3) * 12) * dt; } if (p.t > 26) food.splice(i, 1); else { ctx.fillStyle = '#7a3d17'; ctx.beginPath(); ctx.arc(p.x, p.y + 1, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb25b'; ctx.beginPath(); ctx.arc(p.x - .6, p.y, 4.200, 0, 7); ctx.fill(); } }
  st.fish.forEach((d, i) => think(d, live.get(d.id), i, dt));
  const order = [...st.fish].sort((a, b) => live.get(a.id).z - live.get(b.id).z);
  for (const d of order) { const f = live.get(d.id), bob = Math.sin(W.time * 1.4 + f.z * 9) * 2.500; drawFish(ctx, d.sp, f.x, f.y + bob, lenOf(d.sp, f.z), { face: f.face, tilt: f.tilt, t: f.t, puff: f.puff, roll: f.roll, upright: FISH[d.sp].upright }); if (f.flash) { const r = 190 * f.flash + 10, x = f.x + f.face * lenOf(d.sp, f.z) * .45, g = ctx.createRadialGradient(x, f.y - 20, 0, x, f.y - 20, r); g.addColorStop(0, 'rgba(200,255,240,.85)'); g.addColorStop(1, 'rgba(120,255,225,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, f.y - 20 - r, 2 * r, 2 * r); } }
  if (st.night) { ctx.fillStyle = 'rgba(3,8,50,.2)'; ctx.fillRect(0, 0, W.w, W.h); }
  for (const d of order) {
    const f = live.get(d.id), up = lenOf(d.sp, f.z) * .4 + 12;
    if (d.id === selected) { ctx.font = '600 16px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'inherit'; const w = ctx.measureText(d.name).width + 22, y = Math.max(W.top - 14, f.y - up - 12), x = clamp(f.x, w / 2 + 6, W.w - w / 2 - 6); ctx.fillStyle = '#ff6b4a'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 15, w, 28, 14) : ctx.rect(x - w / 2, y - 15, w, 28); ctx.fill(); ctx.fillStyle = '#23100a'; ctx.fillText(d.name, x, y + 5); }
    else if (d.food < 35) { const x = f.x + 14, y = f.y - up - 8; ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - 12, y + 18, 4, 0, 7); ctx.fill(); shrimp(x, y - 1, .78); }
  }
  floaties(dt);
}

let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; W.time += dt;
  ctx.setTransform(W.dpr, 0, 0, W.dpr, 0, 0);
  if (game) game.frame(dt, ctx); else tank(dt);
  requestAnimationFrame(frame);
}
const at = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, touch: e.pointerType !== 'mouse', id: e.pointerId }; };
cv.addEventListener('pointerdown', e => {
  const p = at(e); try { cv.setPointerCapture(e.pointerId); } catch {}
  if (game) return game.down?.(p);
  pointer = { x: p.x, y: p.y, at: W.time };
  let hit = null, best = 1e9;
  for (const d of st.fish) { const f = live.get(d.id), L = lenOf(d.sp, f.z), q = Math.hypot((p.x - f.x) / (L * .5 + 8), (p.y - f.y) / (L * .36 + 10)); if (q < 1 && q < best) { best = q; hit = d; } }
  if (hit) { const f = live.get(hit.id); hearts(f.x, f.y - 16, 3); hit.joy = Math.min(100, hit.joy + 2); sfx.bub(); onPick(hit.id); }
  else { onPick(null); if (st.mode !== 'follow') { for (let i = 0; i < 3; i++) dropFood(p.x + rand(-16, 16), p.y - i * 14); sfx.drop(); } else bubble(p.x, p.y); }
});
cv.addEventListener('pointermove', e => { const p = at(e); if (game) return game.move?.(p); if (st.mode === 'follow' || e.buttons) pointer = { x: p.x, y: p.y, at: W.time }; });
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => game?.up?.(at(e)));
addEventListener('keydown', e => { if (game?.key && !e.target.closest?.('input')) game.key(e, true); });
addEventListener('keyup', e => game?.key?.(e, false));
export function begin() { addEventListener('resize', resize); resize(); sync(); requestAnimationFrame(frame); }
