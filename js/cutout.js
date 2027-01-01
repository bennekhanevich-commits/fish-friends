// Turns an ordinary photo of a fish into one that can swim: finds the fish, removes the background,
// turns it level with its head to the right, and evens out the light. All of it happens on the player's device.
const N = 320; let worker, jobs = new Map(), n = 0, rest;
function mask(x) {
  clearTimeout(rest);
  if (!worker) { worker = new Worker(new URL('./cut-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }) => { const j = jobs.get(data.id); jobs.delete(data.id); data.err ? j?.no(new Error(data.err)) : j?.ok(data.y); if (!jobs.size) rest = setTimeout(stop, 45000); }; worker.onerror = e => { for (const j of jobs.values()) j.no(new Error(e.message || 'worker')); jobs.clear(); stop(); }; }
  return new Promise((ok, no) => { const id = ++n; jobs.set(id, { ok, no }); worker.postMessage({ id, x }, [x.buffer]); });
}
function stop() { worker?.terminate(); worker = null; } // gives the memory back
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = c => { const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x; };
function look(img, x, y, w, h) {
  const c = canvas(N, N), p = pen(c); p.drawImage(img, x, y, w, h, 0, 0, N, N); const d = p.getImageData(0, 0, N, N).data, o = new Float32Array(3 * N * N); let top = 1;
  for (let i = 0; i < d.length; i++) if (i % 4 < 3 && d[i] > top) top = d[i];
  for (let i = 0; i < N * N; i++) for (let k = 0; k < 3; k++) o[k * N * N + i] = (d[i * 4 + k] / top - [.485, .456, .406][k]) / [.229, .224, .225][k];
  return mask(o);
}
// Keeps only the largest connected piece. Returns its size and the size of everything.
function largest(m, w, h, at = .5) {
  const seen = new Int32Array(w * h), q = new Int32Array(w * h); let best = 0, id = 0, size = 0, all = 0;
  for (let s = 0; s < w * h; s++) if (!seen[s] && m[s] > at) {
    let a = 0, b = 1; q[0] = s; seen[s] = ++id;
    while (a < b) { const i = q[a++], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !seen[j] && m[j] > at) { seen[j] = id; q[b++] = j; } }
    all += b; if (b > size) { size = b; best = id; }
  }
  return { seen, best, size, all };
}
export async function open(url) { const r = await fetch(url, { mode: 'cors' }); if (!r.ok) throw new Error(r.status); return createImageBitmap(await r.blob()); }

// How well would this photo work? One whole, clear fish scores near 1; a cut-off or blurry one near 0.
export async function judge(img) {
  const W = img.width, H = img.height, m = await look(img, 0, 0, W, H), { seen, best, size, all } = largest(m, N, N); if (size < 250) return { score: 0 };
  let x0 = N, x1 = 0, y0 = N, y1 = 0, edge = 0, vague = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < m.length; i++) { if (m[i] > .1 && m[i] < .9) vague++; if (seen[i] !== best) continue; const x = i % N, y = i / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (x < 2 || y < 2 || x > N - 3 || y > N - 3) edge += .5; sx += x; sy += y; }
  const cx = sx / size, cy = sy / size; for (let i = 0; i < m.length; i++) if (seen[i] === best) { const x = (i % N - cx) * W / N, y = ((i / N | 0) - cy) * H / N; xx += x * x; yy += y * y; xy += x * y; }
  const t = (xx + yy) / 2, d = Math.hypot((xx - yy) / 2, xy), long = Math.sqrt((t + d) / Math.max(t - d, 1e-6)), r = Math.sqrt(size);
  const score = (size / all) ** 2 * (1 - Math.min(.9, vague / size / .9)) * (1 - .9 * Math.min(1, edge / (.3 * r))) * Math.min(1, size / 5000) * (long < 1.35 ? .6 : long < 1.7 ? .85 : 1);
  // Cut off? Look at how much of the fish's outline stops in a straight line, and how close to the photo's edge that is.
  const line = (side, d) => { let c = 0; for (let k = 0; k < N; k++) { const x = side === 0 ? x0 + d : side === 1 ? x1 - d : k, y = side === 2 ? y0 + d : side === 3 ? y1 - d : k; if (m[y * N + x] > .35) c++; } return c / (side < 2 ? y1 - y0 + 1 : x1 - x0 + 1); };
  let faint = 0; for (let k = 0; k < N; k++) for (const i of [k * N + 1, k * N + N - 2, N + k, (N - 2) * N + k]) if (m[i] > .22) faint++;
  const gap = [x0, N - 1 - x1, y0, N - 1 - y1], blunt = gap.map((g, i) => line(i, 3)), whole = edge < 2 && faint < 5 && !gap.some((g, i) => g < 20 && blunt[i] > .3);
  // A fish coming out of a hole, or held in a hand, ends bluntly: full thickness right to the end, with no tail fin.
  const ang = .5 * Math.atan2(2 * xy, xx - yy), ca = Math.cos(ang), sa = Math.sin(ang), K = 40, bins = new Float32Array(K); let p0 = Infinity, p1 = -Infinity; const along = i => (i % N - cx) * W / N * ca + ((i / N | 0) - cy) * H / N * sa;
  for (let i = 0; i < m.length; i++) if (seen[i] === best) { const p = along(i); if (p < p0) p0 = p; if (p > p1) p1 = p; } for (let i = 0; i < m.length; i++) if (seen[i] === best) bins[Math.min(K - 1, (along(i) - p0) / (p1 - p0 + 1e-6) * K | 0)]++;
  const most = Math.max(...bins), end = b => { const t = Array.from(b, v => v / most); let k = 3; for (let q = 3; q < 15; q++) if (t[q] < t[k]) k = q; return { thick: (t[1] + t[2]) / 2, flare: Math.max(...t.slice(0, k)) - t[k] }; }, ends = [end(bins), end(bins.slice().reverse())];
  const stump = long > 2 && ends.some(e => e.thick > .57 && e.flare < .12) ? .5 : 1;
  const sc = canvas(80, 80), sp = pen(sc); sp.drawImage(img, 0, 0, 80, 80); const sd = sp.getImageData(0, 0, 80, 80).data; let R = 0, B = 0, c80 = 0; for (let i = 0; i < 6400; i++) if (m[((i / 80 | 0) * 4 + 2) * N + i % 80 * 4 + 2] > .6) { c80++; R += sd[i * 4]; B += Math.max(sd[i * 4 + 1], sd[i * 4 + 2]); }
  const water = 1 - .18 * Math.min(1, Math.max(0, 1 - R / Math.max(1, B) - .2) / .5); // tinted by deep water
  const lit = Math.min(1, .55 + .45 * (R + B) / 2 / Math.max(1, c80) / 55); // almost black
  return { score: score * stump * water * lit, whole, long, box: [x0 / N * W, y0 / N * H, (x1 + 1) / N * W, (y1 + 1) / N * H] };
}
// Average over a square around each point.
function blur(a, w, h, r) {
  const o = new Float32Array(a.length), t = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0, c = 0; for (let x = -r; x < w; x++) { if (x + r < w) { s += a[y * w + x + r]; c++; } if (x - r - 1 >= 0) { s -= a[y * w + x - r - 1]; c--; } if (x >= 0) t[y * w + x] = s / c; } }
  for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; c++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; c--; } if (y >= 0) o[y * w + x] = s / c; } }
  return o;
}
// Is the head on the right? A fish narrows and then widens again at its tail, is thicker toward its head, and has an eye.
// The weights were fitted on 63 real fish photos and get about nine in ten right; the player can turn the rest.
function headRight(R, x0, y0, L, T) {
  const w = Math.max(40, Math.round(182 * Math.min(1, L / T / 1.3))), h = Math.max(20, Math.round(w * T / L)), c = canvas(w + 12, h + 12), x = pen(c); x.drawImage(R, x0, y0, L, T, 6, 6, w, h);
  const W = w + 12, H = h + 12, d = x.getImageData(0, 0, W, H).data, g = new Float32Array(W * H), m = new Float32Array(W * H); for (let i = 0; i < g.length; i++) { const a = d[i * 4 + 3] / 255; m[i] = a > .4 ? 1 : 0; g[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) * a / 255; }
  const b1 = blur(g, W, H, 1), b4 = blur(g, W, H, 4), inn = blur(m, W, H, 4), t = new Float32Array(100), e = new Float32Array(100);
  for (let k = 0; k < 100; k++) { const u = 6 + (k * w / 100 | 0); for (let v = 0; v < H; v++) { const i = v * W + u; t[k] += m[i]; if (inn[i] > .98) e[k] = Math.max(e[k], Math.abs(b1[i] - b4[i])); } }
  const top = Math.max(...t) || 1, big = Math.max(...e) + 1e-6, n = Array.from(t, v => v / top), mean = (a, b) => n.slice(a, b).reduce((s, v) => s + v, 0) / (b - a), low = (a, b) => Math.min(...n.slice(a, b));
  const flare = n => { let i = 6; for (let j = 6; j < 38; j++) if (n[j] < n[i]) i = j; return Math.max(...n.slice(0, i)) - n[i]; };
  return -.84 * (mean(12, 40) - mean(60, 88)) + 2.9 * (flare(n) - flare([...n].reverse())) - (low(6, 30) - low(70, 94)) - 3.66 * (Math.max(...e.slice(3, 35)) - Math.max(...e.slice(65, 97))) / big > 0;
}
const mul = (a, b) => a.map((v, i) => v * b[i]);
export async function cut(img, box, { upright } = {}) {
  const W = img.width, H = img.height, p = .1 * Math.max(box[2] - box[0], box[3] - box[1]), bx = Math.max(0, box[0] - p), by = Math.max(0, box[1] - p), bw = Math.min(W, box[2] + p) - bx, bh = Math.min(H, box[3] + p) - by;
  const k = Math.min(1.6, 860 / Math.max(bw, bh)), c = canvas(bw * k, bh * k), w = c.width, h = c.height, x = pen(c); x.drawImage(img, bx, by, bw, bh, 0, 0, w, h);
  const small = await look(img, bx, by, bw, bh), mc = canvas(N, N), mx = pen(mc), md = mx.createImageData(N, N); for (let i = 0; i < N * N; i++) { md.data[i * 4] = small[i] * 255; md.data[i * 4 + 3] = 255; } mx.putImageData(md, 0, 0);
  const bc = canvas(w, h), b = pen(bc); b.drawImage(mc, 0, 0, w, h); const up = b.getImageData(0, 0, w, h).data, im = x.getImageData(0, 0, w, h), d = im.data, A = new Float32Array(w * h), I = new Float32Array(w * h);
  for (let i = 0; i < A.length; i++) { A[i] = up[i * 4] / 255; I[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; }
  // Pull the soft outline onto the real edge in the photo (a guided filter).
  const r = Math.max(3, Math.round(Math.max(w, h) / N * 1.6)), mI = blur(I, w, h, r), mA = blur(A, w, h, r), cov = blur(mul(I, A), w, h, r), vr = blur(mul(I, I), w, h, r), a = new Float32Array(A.length), e = new Float32Array(A.length);
  for (let i = 0; i < A.length; i++) { a[i] = (cov[i] - mI[i] * mA[i]) / (vr[i] - mI[i] * mI[i] + 8e-4); e[i] = mA[i] - a[i] * mI[i]; }
  const ma = blur(a, w, h, r), me = blur(e, w, h, r); for (let i = 0; i < A.length; i++) { const g = Math.min(1, Math.max(0, ma[i] * I[i] + me[i])), v = Math.min(1, Math.max(0, (Math.min(g, A[i] * 1.6) * .75 + A[i] * .25 - .28) / .5)); A[i] = v * v * (3 - 2 * v); }
  const { seen, best } = largest(A, w, h, .25); const keep = blur(Float32Array.from(seen, v => v === best ? 1 : 0), w, h, 2); for (let i = 0; i < A.length; i++) if (!keep[i]) A[i] = 0;
  // Take the colour of half-transparent edges from inside the fish, so no water clings to it.
  const solid = A.map(v => v > .97 ? 1 : 0), ws = blur(blur(solid, w, h, 3), w, h, 3), hist = new Uint32Array(256), sum = [0, 0, 0]; let count = 0;
  for (let q = 0; q < 3; q++) { const ch = new Float32Array(A.length); for (let i = 0; i < A.length; i++) ch[i] = d[i * 4 + q] * solid[i]; const bl = blur(blur(ch, w, h, 3), w, h, 3); for (let i = 0; i < A.length; i++) if (!solid[i] && ws[i] > .01) d[i * 4 + q] = bl[i] / ws[i]; }
  // Even out dark and very blue photos, gently.
  for (let i = 0; i < A.length; i++) if (solid[i]) { hist[I[i] * 255 | 0]++; count++; for (let q = 0; q < 3; q++) sum[q] += d[i * 4 + q]; }
  const at = s => { let c = 0; for (let i = 0; i < 256; i++) if ((c += hist[i]) >= count * s) return i; return 255; }, lo = Math.min(at(.01), 50) * .8, gain = Math.min(1.7, Math.max(1, 235 / Math.max(1, at(.985) - lo))), avg = (sum[0] + sum[1] + sum[2]) / 3, cast = sum.map(v => Math.min(1.45, Math.max(.8, 1 + (avg / Math.max(1, v) - 1) * .4)));
  for (let i = 0; i < A.length; i++) { for (let q = 0; q < 3; q++) d[i * 4 + q] = (d[i * 4 + q] - lo) * gain * cast[q]; d[i * 4 + 3] = A[i] * 255; }
  x.putImageData(im, 0, 0);
  // Which way does it lie? Lay long fish level; leave round ones and seahorses as they are.
  let s = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; for (let i = 0; i < A.length; i += 3) if (A[i] > .5) { s++; sx += i % w; sy += i / w | 0; } sx /= s; sy /= s;
  for (let i = 0; i < A.length; i += 3) if (A[i] > .5) { const u = i % w - sx, v = (i / w | 0) - sy; xx += u * u; yy += v * v; xy += u * v; }
  const long = Math.sqrt(((xx + yy) / 2 + Math.hypot((xx - yy) / 2, xy)) / Math.max(1, (xx + yy) / 2 - Math.hypot((xx - yy) / 2, xy))); let turn = upright || long < 1.5 ? 0 : -.5 * Math.atan2(2 * xy, xx - yy);
  const R = canvas(Math.hypot(w, h), Math.hypot(w, h)), rx = pen(R); rx.translate(R.width / 2, R.height / 2); rx.rotate(turn); rx.drawImage(c, -w / 2, -h / 2);
  const f = rx.getImageData(0, 0, R.width, R.height).data; let x0 = R.width, x1 = 0, y0 = R.height, y1 = 0;
  for (let i = 3; i < f.length; i += 4) if (f[i] > 30) { const j = i >> 2, u = j % R.width, v = j / R.width | 0; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
  const L = x1 - x0 + 1, T = y1 - y0 + 1, back = !upright && !headRight(R, x0, y0, L, T);
  const out = canvas(800, 600), o = pen(out), z = Math.min(725 / L, 560 / T); o.translate(400, 300); if (back) o.scale(-1, 1); o.drawImage(R, x0, y0, L, T, -L * z / 2, -T * z / 2, L * z, T * z);
  return { canvas: out, wide: L * z / 725 };
}
// When no photo can be cut out well: the whole scene, inside a bubble.
export function inBubble(img, box) {
  const W = img.width, H = img.height, d = Math.min(W, H), cx = box ? (box[0] + box[2]) / 2 : W / 2, cy = box ? (box[1] + box[3]) / 2 : H / 2, c = canvas(800, 600), x = pen(c);
  x.save(); x.beginPath(); x.arc(400, 300, 272, 0, 7); x.clip(); x.drawImage(img, Math.min(W - d, Math.max(0, cx - d / 2)), Math.min(H - d, Math.max(0, cy - d / 2)), d, d, 128, 28, 544, 544); x.restore();
  const g = x.createRadialGradient(400, 300, 190, 400, 300, 278); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(225,250,255,.75)'); x.fillStyle = g; x.beginPath(); x.arc(400, 300, 276, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(290, 130, 52, 20, -.7, 0, 7); x.fill(); return { canvas: c, wide: .75, bubble: true };
}
export function flip(c) { const o = canvas(c.width, c.height), x = pen(o); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; }
