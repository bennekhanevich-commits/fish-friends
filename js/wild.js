// Fish found in the search that now live in the tank. Their cut-out pictures are kept on this device.
import { FISH } from './data.js';
import { setPicture } from './art.js';
import { pool } from './search.js';
import { open, judge, cut, inBubble, flip } from './cutout.js';
export const WILD = []; // newest first
export const key = id => 'w' + id;
const NAMES = [['Bubbles', 'בועות'], ['Finn', 'פין'], ['Splash', 'שפריץ'], ['Coral', 'אלמוג'], ['Ziggy', 'זיגי'], ['Pearl', 'פנינה'], ['Marlow', 'מרלו'], ['Skipper', 'קברניט'], ['Ripple', 'אדווה'], ['Nori', 'נורי'], ['Tango', 'טנגו'], ['Waves', 'גלי']], TRICKS = ['spin', 'flip', 'dash', 'dead'];

let db;
const base = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('fish-friends', 1); r.onupgradeneeded = () => r.result.createObjectStore('fish', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, f) => { const s = (await base()).transaction('fish', mode).objectStore('fish'), r = f(s); return new Promise((ok, no) => { s.transaction.oncomplete = () => ok(r.result); s.transaction.onerror = s.transaction.onabort = () => no(s.transaction.error); }); };

function join(r, pic) {
  const k = key(r.id); FISH[k] = { s: r.s, v: r.v, trick: r.trick, upright: r.upright, sci: r.sci, name: [r.en || r.name, r.name], names: [0, 5, 7].map(i => NAMES[(r.id + i) % NAMES.length]), menu: r.menu, wild: { id: r.id, sci: r.sci, name: r.name, en: r.en, seen: r.seen, extinct: r.extinct, photo: r.photo } };
  setPicture(k, pic); if (!WILD.includes(k)) WILD.unshift(k); return k;
}
export async function loadWild() {
  try { const all = (await run('readonly', s => s.getAll())).sort((a, b) => a.at - b.at); await Promise.all(all.map(async r => { r.pic = await createImageBitmap(r.blob).catch(() => null); })); for (const r of all) if (r.pic) join(r, r.pic); } catch { /* private window: the fish last until the page closes */ }
}
// Puts a fish in the collection with the chosen picture. used: the kinds in the tank now, which are never dropped.
export async function adopt(f, info, pic, used) {
  const puffer = /^(Diodon|Tetraodon)tidae$/, odd = pic.bubble || pic.upright;
  const r = { id: f.id, sci: f.sci, name: f.name, en: f.en, seen: f.seen, extinct: f.extinct, photo: pic.photo, menu: info.menu, upright: odd ? 1 : 0, s: Math.round(100 * (pic.bubble ? 1.1 : Math.min(1.5, Math.max(.62, pic.wide) ** -.75) * (info.big ? 1.2 : 1))) / 100, v: .8 + f.id % 5 * .1, trick: info.groups.some(g => puffer.test(g)) ? 'puff' : pic.bubble ? 'spin' : TRICKS[f.id % 4], at: Date.now() };
  const k = join(r, pic.canvas);
  try {
    r.blob = await new Promise(ok => pic.canvas.toBlob(ok, 'image/webp', .88)); await run('readwrite', s => s.put(r));
    for (const old of WILD.slice(60)) if (!used.includes(old)) { await run('readwrite', s => s.delete(+old.slice(1))); WILD.splice(WILD.indexOf(old), 1); }
  } catch { return [k, false]; } return [k, true];
}

// Works through the real photos of a fish and offers swimming pictures, best first. Only whole fish count:
// one that runs off the photo's edge is never used. If there is no whole one, the photo goes in a bubble.
// Photos chosen by eye, for kinds where the automatic choice goes wrong (by species number).
const PICK = { 115167: { url: 'https://inaturalist-open-data.s3.amazonaws.com/photos/181410788/square.jpg', by: "Ken Graham", lic: 'cc-by-nc', link: 'https://www.inaturalist.org/photos/181410788' } }; // swordfish
export class Pictures {
  constructor(f) { this.f = f; this.seen = []; this.todo = null; this.more = true; this.used = new Set(); this.min = 1; this.tries = 12; this.upright = /^Hippocampus /.test(f.sci); }
  // Long fish have to look long: an eel that shows only its head is not a whole eel.
  expect(groups) { const is = (...g) => g.some(x => groups.includes(x)); this.min = is('Anguilliformes', 'Gymnotiformes', 'Synbranchiformes', 'Petromyzontiformes', 'Myxiniformes', 'Belonidae') ? 4 : is('Sphyrnidae') ? 1.5 : is('Selachii', 'Scombridae', 'Sphyraenidae', 'Xiphiidae', 'Istiophoridae', 'Esocidae', 'Acipenseridae', 'Lepisosteidae') ? 1.9 : 1; }
  async judgeNext(tell) {
    if (!this.todo) { this.todo = await pool(this.f, false); if (PICK[this.f.id]) this.todo.unshift(PICK[this.f.id]); }
    // Other people's sightings can show dead fish or even driftwood, so they are a last resort.
    if (!this.todo.length && this.more && !this.best() && this.min < 3) { this.more = false; const have = new Set(this.seen.map(s => s.photo.url)); this.todo = (await pool(this.f, true)).filter(p => !have.has(p.url)); }
    const photo = this.todo.shift(); if (!photo) return false;
    try { const img = await open(photo.url.replace(/\/square\./, '/medium.')), j = await judge(img); if (j.long < this.min) j.whole = false; this.seen.push({ photo, ...j, w: img.width, n: this.seen.length }); img.close(); } catch (e) { if (/worker|wasm|onnx|model/i.test(e.message)) throw e; }
    tell?.(this.seen.length); return true;
  }
  // The species' main photo is the surest one to show the fish itself; later ones may show a catch, or even a knife.
  main(s) { return s.photo === PICK[this.f.id] || s.photo.url === this.f.photo?.url; }
  good(s) { return s.whole && s.score > (this.main(s) ? .42 : .52); }
  best() { const rank = s => s.score + (this.main(s) ? .35 : 0) - s.n * .015; return this.seen.filter(s => this.good(s) && !this.used.has(s.photo.url)).sort((a, b) => rank(b) - rank(a))[0]; }
  async next(tell) {
    let tried = 0; while (tried < this.tries && !(this.best()?.score > (tried < 3 ? .86 : .7) && (tried > 2 || this.used.size))) { if (!await this.judgeNext(tell)) break; tried++; }
    let s = this.best(); const bubble = !s;
    if (bubble) { if (this.used.size) { this.used.clear(); s = this.best(); } if (!s) { const rank = s => Math.min(.3, s.score || 0) + (this.main(s) ? .35 : 0) - s.n * .03; s = this.seen.slice().sort((a, b) => rank(b) - rank(a))[0]; } if (!s) return null; }
    this.used.add(s.photo.url); const img = await open(s.photo.url.replace(/\/square\./, '/large.')), k = img.width / s.w, box = s.box?.map(v => v * k), asBubble = !this.good(s);
    const p = asBubble ? inBubble(img, box) : await cut(img, box, { upright: this.upright }); img.close(); return { ...p, photo: s.photo, upright: this.upright };
  }
}
export const turned = p => ({ ...p, canvas: flip(p.canvas) });
