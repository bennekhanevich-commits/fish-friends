// Three games on the tank canvas. Each calls done(score, pearls) once when it ends.
import { FISH } from './data.js';
import { st } from './state.js';
import { drawFish, picture, meal } from './art.js';
import { W, gameBackdrop, scroll, drawBubble, floaties, bubble, shrimp, pop, hearts } from './tank.js';
import { sfx } from './sound.js';
import { OWN, FOODS } from './food.js';
import { t } from './strings.js';
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sizeNow = make => { let w = W.w, h = W.h, bg = make(); return () => { if (w !== W.w || h !== W.h) { w = W.w; h = W.h; bg = make(); } return bg; }; };

export const menuOf = sp => OWN[sp] || FISH[sp].menu;
// The player hunts what this kind of fish really eats. Its special food shines brighter and counts 3.
export function dash(me, hud, done) {
  const menu = menuOf(me.sp), danger = menu.includes('jelly') ? ['bag'] : ['jelly', 'jelly', 'bag'], bg = sizeNow(gameBackdrop), things = [], keys = {}; let x = W.w * .25, y = W.h * .5, px = x, py = y, cam = 0, T = 0, next = .5, score = 0, lives = 3, safe = 2, over = false, drag = null, tilt = 0, face = 1;
  const base = clamp(Math.min(W.w, W.h) * .22, 74, 130) * clamp(FISH[me.sp].s, .75, 1.15); hud(score, lives);
  return {
    down(p) { drag = p; if (!p.touch) { px = p.x; py = p.y; } },
    // A finger pushes the fish from anywhere, so it never hides it. A mouse is followed directly.
    move(p) { if (p.touch) { if (drag && drag.id === p.id) { px += (p.x - drag.x) * 1.35; py += (p.y - drag.y) * 1.35; drag = p; } } else { px = p.x; py = p.y; } },
    up() { drag = null; },
    key(e, on) { const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' }[e.key]; if (k) { keys[k] = on; e.preventDefault(); } },
    frame(dt, ctx) {
      T += dt; safe -= dt; const speed = Math.min(W.w * .9 + 120, 190 + T * 4.5) * (W.w < 600 ? .85 : 1.2), len = base * (1 + Math.min(.5, score * .008)); cam += speed * .35 * dt;
      const kv = 420 * dt; px += ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * kv; py += ((keys.d ? 1 : 0) - (keys.u ? 1 : 0)) * kv;
      px = clamp(px, len * .5, W.w - len * .4); py = clamp(py, 76, W.floor + 10);
      const oy = y; x += (px - x) * Math.min(1, dt * 9); y += (py - y) * Math.min(1, dt * 9); tilt += (clamp((y - oy) / Math.max(dt, .001) * .0016, -.5, .5) - tilt) * Math.min(1, dt * 8);
      if ((next -= dt) < 0 && !over) {
        next = rand(.34, .62) * clamp(1.15 - T * .006, .62, 1.15) * (W.w < 600 ? 1.15 : .85); const r = Math.random(), yy = rand(90, W.floor - 10), X = W.w + 50, bad = Math.min(.46, .2 + T * .005);
        if (r < bad) things.push({ bad: 1, k: danger[Math.random() * danger.length | 0], x: X, y: yy, r: 27, p: rand(0, 6), s: rand(.85, 1.1) }); else if (r > .955) things.push({ k: 'pearl', x: X, y: yy, r: 15, p: 0, s: 1 }); else {
          const k = Math.random() < .42 ? menu[0] : menu[Math.random() * menu.length | 0], [w, most, how] = FOODS[k], n = Math.max(1, Math.ceil(Math.random() * most)), lo = 90, hi = W.floor - 10, fy = how === 'low' ? rand(lo + (hi - lo) * .4, hi) : how === 'high' ? rand(lo, lo + (hi - lo) * .6) : yy;
          for (let i = 0; i < n; i++) things.push({ k, x: X + i * w * (w < 50 ? .95 : 1.15), y: clamp(fy + (i % 2 ? 1 : -1) * (n > 2 ? w * .3 : 0), 84, hi), r: Math.max(13, w * .24), p: rand(0, 6), s: how === 'swim' ? 1.12 : 1, how });
        }
      }
      scroll(bg(), cam);
      for (let i = things.length; i--;) {
        const o = things[i]; o.x -= speed * o.s * dt; if (o.k === 'jelly') o.y += Math.sin(T * 2 + o.p) * 32 * dt; if (o.x < -60) { things.splice(i, 1); continue; }
        if (!o.bad) glow(ctx, o.x, o.y, o.k === menu[0]);
        if (o.k === 'jelly') jelly(ctx, o.x, o.y, T * 3 + o.p); else if (o.k === 'bag') bag(ctx, o.x, o.y, Math.sin(T * 1.5 + o.p) * .3); else if (FOODS[o.k]) meal(ctx, o.k, o.x, o.y + Math.sin(T * (o.how === 'swim' ? 6 : 3) + o.p) * (o.how === 'low' ? 1.5 : 4), Math.sin(T * (o.how === 'swim' ? 7 : 2) + o.p) * (o.how === 'low' ? .05 : .12));
        else { const g = ctx.createRadialGradient(o.x - 5, o.y - 5, 1, o.x, o.y, 15); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e9b8d8'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, 15, 0, 7); ctx.fill(); }
        const bad = o.bad, mx = x + (bad ? 0 : len * .14), rx = len * (bad ? .36 : .42) + o.r * .6, ry = len * (bad ? .15 : .26) + o.r * .7;
        if (!over && ((o.x - mx) / rx) ** 2 + ((o.y - y) / ry) ** 2 < 1) {
          if (bad) { if (safe > 0) continue; things.splice(i, 1); lives--; safe = 1.8; sfx.ow(); navigator.vibrate?.(60); hud(score, lives); if (!lives) { over = true; setTimeout(() => done(score, Math.min(30, Math.ceil(score / 4))), 900); } }
          else { things.splice(i, 1); const v = o.k === 'pearl' ? 5 : o.k === menu[0] ? 3 : 1; score += v; pop('+' + v, o.x, o.y - 14); sfx.eat(); hud(score, lives); }
        }
      }
      if (Math.random() < dt * 4) bubble(x + len * .4, y, rand(2, 5));
      if (over) y = py = y - 60 * dt; ctx.globalAlpha = safe > 0 && !over && Math.sin(T * 24) > .2 ? .45 : 1;
      drawFish(ctx, me.sp, x, y, len, { face, tilt, t: T * 13, upright: FISH[me.sp].upright, roll: over ? Math.PI : 0 }); ctx.globalAlpha = 1; floaties(dt);
    },
  };
}
function jelly(ctx, x, y, t) { const s = Math.sin(t) * .08; picture(ctx, 'jelly', x, y + 8, 62, Math.sin(t * .4) * .15, 1 + s, 1 - s); }
// A soft light behind everything that is good to eat.
function glow(ctx, x, y, best) { const R = best ? 52 : 38, g = ctx.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, best ? 'rgba(255,214,90,.95)' : 'rgba(255,240,190,.6)'); g.addColorStop(1, 'rgba(255,225,130,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); }
function bag(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.strokeStyle = '#8fa6b5'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-20, -10); ctx.lineTo(-17, -28); ctx.lineTo(-10, -28); ctx.lineTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(10, -28); ctx.lineTo(17, -28); ctx.lineTo(20, -10); ctx.quadraticCurveTo(26, 12, 19, 25); ctx.lineTo(-19, 25); ctx.quadraticCurveTo(-26, 12, -20, -10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-7, 18); ctx.moveTo(6, 0); ctx.lineTo(3, 19); ctx.stroke(); ctx.restore(); }

// players: 1 or 2 fish steered by people; the rest of the lanes are other fish from the tank.
export function race(players, others, hud, done) {
  const bg = sizeNow(gameBackdrop), LEN = 1900, all = [...players, ...others].map((d, i) => ({ d, x: 0, v: 0, human: i < players.length ? i : -1, pace: rand(150, 212), p: rand(0, 6), tap: 0, end: 0, t: 0 })); let cam = -W.w * .2, T = -3, beep = 4, over = false, place = 0;
  const api = {
    tap(i) { const r = all.find(a => a.human === i); if (!r || T < 0 || r.end) return; const now = performance.now(); if (now - r.tap < 65) return; r.tap = now; r.v += 46; sfx.tap(); },
    down(p) { api.tap(players.length > 1 ? (p.x < W.w / 2 ? 0 : 1) : 0); },
    key(e, on) { if (!on || e.repeat) return; const k = e.code; if (players.length < 2 && (k === 'Space' || k === 'ArrowRight' || k === 'KeyA')) { e.preventDefault(); api.tap(0); } else if (k === 'KeyA') api.tap(0); else if (k === 'KeyL') api.tap(1); },
    frame(dt, ctx) {
      T += dt; const c = Math.ceil(-T); if (c !== beep && c >= 0 && c < 4) { beep = c; c ? sfx.beep() : sfx.go(); hud(c || ''); }
      for (const r of all) {
        if (T > 0) { if (r.human >= 0 && !r.end) r.v *= Math.exp(-1.35 * dt); else if (!r.end) r.v += (r.pace * (1 + .22 * Math.sin(T * 1.3 + r.p)) - r.v) * Math.min(1, dt * 1.2); else r.v *= Math.exp(-2 * dt); r.x += r.v * dt; }
        if (!r.end && r.x >= LEN) { r.end = ++place; if (r.end === 1) { sfx.win(); over = true; setTimeout(() => done(r), 1700); } }
        r.t += dt * (3 + r.v * .09);
      }
      const hum = all.filter(r => r.human >= 0), f = Math.max(...hum.map(r => r.x)), want = clamp(f - W.w * .42, -W.w * .2, LEN - W.w * .6); cam += (want - cam) * Math.min(1, dt * 4);
      scroll(bg(), cam * .6 + W.w * 2);
      const top = 92, bot = W.h - (W.h < 480 ? 96 : 190), step = (bot - top) / all.length, rtl = document.documentElement.dir === 'rtl';
      for (let y = 0; y < all.length - 1; y++) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([12, 14]); ctx.lineDashOffset = cam; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, top + step * (y + 1)); ctx.lineTo(W.w, top + step * (y + 1)); ctx.stroke(); } ctx.setLineDash([]);
      const fx = LEN - cam, sx = -cam; for (let y = top; y < bot; y += 14) for (let i = 0; i < 2; i++) { ctx.fillStyle = ((y - top) / 14 + i) % 2 < 1 ? '#fff' : '#12212c'; ctx.fillRect(fx + i * 14, y, 14, Math.min(14, bot - y)); } ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(sx, top, 5, bot - top);
      all.forEach((r, i) => { const L = Math.min(step * 1.25, W.w * .34, 190) * Math.min(1, .72 + FISH[r.d.sp].s * .3), y = top + step * (i + .5), x = r.x - cam - L * .42; drawFish(ctx, r.d.sp, x, y + Math.sin(T * 3 + r.p) * 3, L, { t: r.t, upright: FISH[r.d.sp].upright, roll: r.end === 1 && over ? Math.sin(T * 9) * .25 : 0 }); ctx.font = `600 ${step < 60 ? 13 : 15}px Fredoka, sans-serif`; ctx.textAlign = 'start'; ctx.direction = rtl ? 'rtl' : 'ltr'; const n = r.d.name + (r.human >= 0 ? ` (${t(r.human ? 'p2' : 'p1')})` : ''), w = ctx.measureText(n).width, lx = 10; ctx.fillStyle = r.human === 0 ? '#ff6b4a' : r.human === 1 ? '#ffd257' : 'rgba(3,40,60,.72)'; ctx.fillRect(lx, y - step / 2 + 5, w + 14, 22); ctx.fillStyle = r.human >= 0 ? '#23100a' : '#fff'; ctx.fillText(n, rtl ? lx + w + 7 : lx + 7, y - step / 2 + 21); });
      floaties(dt);
    },
  };
  hud(3); return api;
}

// The cup trick with bubbles.
export function hide(me, hud, done) {
  const bg = sizeNow(gameBackdrop); let round = 1, n, slots, at, phase, T, swaps, cur, over = false, picked = -1;
  const X = i => W.w * (i + .5) / n, Y = () => W.h * .5, R = () => Math.min(W.w / n * .42, W.h * .2, 110);
  const setup = () => { n = Math.min(5, 3 + ((round - 1) / 3 | 0)); slots = Array.from({ length: n }, (_, i) => i); at = Math.random() * n | 0; phase = 'show'; T = 0; swaps = 2 + round; cur = null; picked = -1; hud(t('watch', me.name), round); };
  setup();
  return {
    down(p) { if (phase !== 'pick') return; const k = slots.findIndex(s => Math.hypot(p.x - X(s), p.y - Y()) < R() * 1.15); if (k >= 0) choose(k); },
    key(e, on) { if (on && phase === 'pick' && +e.key >= 1 && +e.key <= n) choose(slots.indexOf(+e.key - 1)); },
    frame(dt, ctx) {
      T += dt; scroll(bg(), 0); const r = R(), dur = clamp(.62 - round * .04, .24, .6);
      if (phase === 'show' && T > 1.7) { phase = 'swap'; T = 0; }
      if (phase === 'swap') { if (!cur) { const a = Math.random() * n | 0, b = (a + 1 + (Math.random() * (n - 1) | 0)) % n; cur = { a, b }; T = 0; sfx.bub(); } else if (T > dur) { [slots[cur.a], slots[cur.b]] = [slots[cur.b], slots[cur.a]]; cur = null; if (!--swaps) { phase = 'pick'; hud(t('find', me.name), round); } } }
      for (let k = 0; k < n; k++) {
        let x = X(slots[k]), y = Y() + Math.sin(W.time * 2 + k) * 4; if (phase === 'swap' && cur && (k === cur.a || k === cur.b)) { const o = k === cur.a ? cur.b : cur.a, u = clamp(T / dur, 0, 1), e = u * u * (3 - 2 * u); x += (X(slots[o]) - x) * e; y += Math.sin(u * Math.PI) * r * .9 * (k === cur.a ? 1 : -1); }
        const open = k === at && (phase === 'show' || phase === 'reveal');
        if (open) drawFish(ctx, me.sp, x, y, r * 1.6, { t: W.time * 6, upright: FISH[me.sp].upright }); drawBubble(x, y, r, .9);
        if (!open) { const g = ctx.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, k === picked ? 'rgba(255,107,74,.95)' : 'rgba(126,214,233,.96)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * .97, 0, 7); ctx.fill(); }
      }
      floaties(dt);
    },
  };
  function choose(k) { picked = k; phase = 'reveal'; const x = X(slots[at]); if (k === at) { sfx.win(); hearts(x, Y() - 20, 8); setTimeout(() => { if (!over) { round++; setup(); } }, 1300); } else { sfx.no(); over = true; setTimeout(() => done(round - 1, Math.min(30, (round - 1) * 2)), 1500); } }
}
