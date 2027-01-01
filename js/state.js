// Everything the player owns, kept in this browser.
import { FISH } from './data.js';
import { DECOR, THEMES } from './art.js';
export const MAX = 24, KEY = 'fish-friends-1';
const fresh = () => ({ fish: [], pearls: 5, own: { coral: 1, anemone: 1 }, decor: { coral: 1, anemone: 1 }, theme: 'reef', night: false, sound: true, lang: (navigator.language || '').startsWith('he') ? 'he' : 'en', read: {}, found: {}, best: {}, mode: 'free', next: 1 });
export const st = fresh();
let t0, ready = false;
export const save = () => { clearTimeout(t0); t0 = setTimeout(saveNow, 250); };
export const saveNow = () => { if (ready) try { localStorage.setItem(KEY, JSON.stringify({ ...st, at: Date.now() })); } catch {} };
const num = (v, d, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
export function newFish(sp) {
  const used = st.fish.map(f => f.name), L = st.lang === 'he' ? 1 : 0, opts = FISH[sp].names.map(n => n[L]), base = opts.find(n => !used.includes(n));
  let name = base, i = 2; while (!name) { const n = `${opts[0]} ${i++}`; if (!used.includes(n)) name = n; }
  return { id: st.next++, sp, name, food: 70, joy: 70 };
}
export function load() {
  ready = true; let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (d && Array.isArray(d.fish)) {
    for (const k of Object.keys(st)) if (k !== 'fish' && typeof d[k] === typeof st[k] && d[k] !== null) st[k] = d[k];
    const gone = Math.max(0, (Date.now() - num(d.at, Date.now(), 0, Infinity)) / 6e4); // minutes away
    st.fish = d.fish.filter(f => f && FISH[f.sp]).slice(0, MAX).map((f, i) => ({ id: i + 1, sp: f.sp, name: String(f.name || '').slice(0, 14) || newFish(f.sp).name, food: Math.max(15, num(f.food, 70, 0, 100) - gone * .2), joy: Math.max(25, num(f.joy, 70, 0, 100) - gone * .1) }));
    st.next = st.fish.length + 1; st.pearls = Math.floor(num(st.pearls, 5, 0, 1e6));
    if (!THEMES[st.theme]) st.theme = 'reef';
    if (!['free', 'school', 'follow', 'circle'].includes(st.mode)) st.mode = 'free';
    for (const k of Object.keys(st.decor)) if (!DECOR[k]) delete st.decor[k];
  } else for (const s of ['clown', 'tang', 'puffer']) st.fish.push(newFish(s));
}
