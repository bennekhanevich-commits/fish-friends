// The endless part of the fish book: every fish known to iNaturalist, looked up while the player types.
// Names, photos and Wikipedia text all come from iNaturalist's public service.
const API = 'https://api.inaturalist.org/v1/', ALL = '47178,196614,797045,85497', PER = 24; // bony fish, sharks and rays, jawless fish, lungfish and coelacanths
// Everyday Hebrew names the database does not know: one kind of fish, or a whole group.
const ONE = { 'כריש לבן': 50873, 'כריש נמר': 52299, 'כריש טיגריס': 52299, 'כריש לוויתן': 52188, 'לוויתן': 52188, 'מגלודון': 1493507, 'חרב': 115167, 'דניס': 1494783, 'ציפורה': 1494783, 'לברק': 99269, 'אלתית': 48648, 'טרוטה': 47518, 'פורל': 47516, 'סרדין': 118600, 'מליח': 97990, 'בקלה': 63740, 'נסיכת הנילוס': 104102, 'דרקון ים': 54536, 'זהב': 58612, 'קוי': 187316, 'קרפיון': 53911, 'נמו': 132688, 'דורי': 130879, 'גופי': 173412, 'בטא': 95748, 'קרב': 95748, 'ניאון': 172378, 'נקאי קטן': 103901, 'זברה': 49977, 'דנה': 49977 };
const GROUP = { 'לוקוס': 1363728, 'דקר': 1363728, 'תוכינון': 516508, 'תוכי': 516508, 'ריאות': 85509, 'כריש': 551307, 'כריש פטיש': 48068, 'פטישן': 48068, 'סלמון': 342904, 'אמנון': 90511, 'מושט': 90511, 'טילפיה': 90511, 'בורי': 54661, 'מוסר': 86627, 'ברבוניה': 118621, 'מולית': 118620, 'הרינג': 87532, 'אנשובי': 51911, 'עפיין': 51911, 'מקרל': 69842, 'קוד': 63743, 'הליבוט': 53703, 'סול': 55397, 'משה רבנו': 55397, 'צלופח': 47314, 'צלופח חשמלי': 88125, 'מורנה': 47313, 'טריגון': 196615, 'חתול ים': 47271, 'מנטה': 49697, 'פיראניה': 513675, 'פירנה': 513675, 'שפמנון': 49175, 'סוס ים': 54541, 'סוסון ים': 54541, 'ליצן': 57742, 'שושנון': 57742, 'נתחן': 47619, 'פרפרון': 47318, 'זהרון': 47284, 'אבן': 64495, 'אבנון': 64495, 'אבו נפחא': 49266, 'נפוחית': 49266, 'קיפוד': 49270, 'קופסה': 47529, 'ירח': 49604, 'שמש': 49604, 'מעופף': 85777, 'חדף': 47308, 'בוץ': 125852, 'סקלר': 91558, 'דיסקוס': 92333, 'ציקליד': 54196, 'חכאי': 61542, 'פנס': 85582, 'ברקודה': 47263, 'מרלין': 47542, 'חדקן': 49825, 'קולקנת': 89359, 'צפרדע': 63279, 'נקאי': 89292, 'דבקן': 48842, 'מסור': 67646, 'בלוב': 86030, 'תרנגול': 92628, 'מלאך': 47237, 'מלאכון': 47237, 'חשמלי': 51325, 'אלמוגית': 91403 };

const cache = new Map();
function get(path, params = {}) {
  const u = API + path + '?' + new URLSearchParams(params);
  if (!cache.has(u)) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    const p = fetch(u, { signal: c.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(() => clearTimeout(t));
    p.catch(() => cache.delete(u)); cache.set(u, p); if (cache.size > 150) cache.delete(cache.keys().next().value);
  }
  return cache.get(u);
}
const clean = s => s.toLowerCase().replace(/[\u0591-\u05c7]/g, '').replace(/[-־–_]/g, ' ').replace(/["'׳״’.,!?]/g, '').replace(/\s+/g, ' ').trim();
// The words as typed, then without "fish" in front, then in the singular: "דגי כרישים" also tries "כריש".
function forms(q) {
  const a = [q.trim(), clean(q)], b = clean(q).replace(/^(דגי|דג|הדג)( |$)/, ''), c = b.replace(/^ה(?=.{3})/, ''); a.push(b, c);
  for (const w of [b, c]) if (/^[א-ת ]{4,}(ים|ות)$/.test(w)) a.push(w.slice(0, -2), w.slice(0, -2) + 'ה');
  return [...new Set(a)].filter(Boolean);
}
const free = p => p && p.license_code && !p.flags?.length && p.url ? { url: p.url, by: p.attribution_name || p.attribution || '', lic: p.license_code, link: `https://www.inaturalist.org/photos/${p.id}` } : undefined;
export const size = (photo, s) => photo.url.replace(/\/square\./, `/${s}.`);
function fish(r, he) {
  const en = r.english_common_name || (he ? '' : r.preferred_common_name) || '', own = he ? r.preferred_common_name : en;
  return { id: r.id, sci: r.name, name: own || en || r.name, en, seen: r.observations_count, extinct: r.extinct, photo: free(r.default_photo) };
}

import { menuFor } from './food.js';
// Gives the fish for a search, one batch at a time, as { list, more }.
export async function* find(q, he) {
  const locale = he ? 'he' : 'en', seen = new Set(), tries = forms(q), key = tries.map(clean);
  const species = async (o, page) => { const d = await get('taxa', { taxon_id: ALL, ...o, rank: 'species', is_active: 'true', locale, order_by: 'observations_count', order: 'desc', per_page: PER, page }); return { total: d.total_results, list: d.results.map(r => fish(r, he)) }; };
  const fresh = l => l.filter(f => !seen.has(f.id) && seen.add(f.id));
  const one = key.map(k => ONE[k]).find(Boolean), any = clean(q) === 'fish' || !clean(q).replace(/^(דגים|דגי|דג|הדג)$/, '');
  let group = any ? ALL : key.map(k => GROUP[k]).find(Boolean), word = tries[0], p = { total: 0, list: [] };
  const first = one ? (await species({ taxon_id: one }, 1)).list : [];
  for (const f of first) if (he && f.id === one && !/[א-ת]/.test(f.name)) f.name = q.trim(); // the player's own name for it
  if (!any) for (word of tries) { p = await species({ q: word }, 1); if (p.total) break; }
  if (!group && p.total) { // a whole family with this name, such as "Sharks" for "shark"
    const w = clean(word), fit = r => Math.max(...[r.matched_term, r.preferred_common_name, r.english_common_name].filter(Boolean).map(clean).map(n => n === w || n === w + 's' || n === w + 'es' ? 2 : n.startsWith(w + ' ') || n.startsWith(w + 's ') ? 1 : 0), 0);
    const a = (await get('taxa/autocomplete', { q: word, taxon_id: ALL, is_active: 'true', locale, per_page: 30 })).results.filter(r => r.rank_level > 10 && fit(r)).sort((x, y) => fit(y) - fit(x) || y.observations_count - x.observations_count);
    group = a[0]?.id;
  }
  const w = clean(word), good = f => [f.name, f.en, f.sci].some(n => { const k = clean(n); return ` ${k} `.includes(` ${w} `) || k.startsWith(w) || k.endsWith(w); });
  const list = [...first, ...p.list.filter(good)]; let gp = 1, gTotal = group ? Infinity : 0;
  const more = async () => { const g = await species({ taxon_id: group }, gp++); gTotal = g.total; return g.list; };
  if (group && list.length < 8) list.push(...await more());
  list.push(...p.list.filter(f => !good(f)));
  const left = n => n * PER < p.total || (gp - 1) * PER < gTotal;
  yield { list: fresh(list), more: left(1) };
  let n = 1;
  while (left(n)) { let l = []; while (!l.length && left(n)) l = fresh(n * PER < p.total ? (await species({ q: word }, ++n)).list : await more()); yield { list: l, more: left(n) }; }
}

// Some main photos may not be reused. For those fish, look for another real photo that may. No photo at all becomes null.
export async function photos(list) {
  const need = () => list.filter(f => !f.photo), all = need(); if (!all.length) return;
  try {
    const d = await get('taxa/' + all.map(f => f.id).join(','));
    for (const r of d.results) { const f = all.find(f => f.id === r.id); if (f) f.photo = (r.taxon_photos || []).map(x => free(x.photo)).find(Boolean); }
    if (need().length) { const o = await get('observations', { taxon_id: need().map(f => f.id).join(','), photo_licensed: 'true', quality_grade: 'research', order_by: 'votes', per_page: 60 }); for (const f of need()) for (const x of o.results) if (x.taxon?.ancestor_ids?.includes(f.id)) { const ph = x.photos.map(free).find(Boolean); if (ph) { f.photo = ph; break; } } }
  } catch { /* the fish still has its name and its page */ }
  for (const f of need()) f.photo = null;
}

const SKIP = /\/(28759840|28759828)\//; // photos with a knife beside the fish
// Every photo of a fish that may be changed and reused: first the chosen ones, then (far) the best sightings.
export async function pool(f, far) {
  const ok = p => { const x = free(p); return x && !/nd/.test(x.lic) ? x : null; }; let l;
  if (far) l = (await get('observations', { taxon_id: f.id, photo_licensed: 'true', quality_grade: 'research', order_by: 'votes', per_page: 40 })).results.flatMap(o => o.photos.slice(0, 2).map(ok)).slice(0, 18);
  else l = [f.photo && !/nd/.test(f.photo.lic) ? f.photo : null, ...((await get('taxa/' + f.id)).results[0].taxon_photos || []).map(x => ok(x.photo)).slice(0, 12)];
  const seen = new Set(); return l.filter(p => p && !SKIP.test(p.url) && !seen.has(p.url) && seen.add(p.url));
}
const text = h => new DOMParser().parseFromString(h || '', 'text/html').body.textContent.replace(/\s+([,.])/g, '$1').replace(/\(\s*[;,]?\s*\)/g, '').replace(/\s+/g, ' ').trim();
// The start of the Hebrew Wikipedia article, which can usually be found by the scientific name. Nothing if there is none.
async function hebrew(sci) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
  try {
    const r = await fetch('https://he.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, redirects: 1, prop: 'extracts', exintro: 1, explaintext: 1, origin: '*', titles: sci }), { signal: c.signal });
    const p = (await r.json()).query.pages[0], x = (p.extract || '').replace(/\s+/g, ' ').trim(); if (/[א-ת]{2}/.test(x)) return [x, 'https://he.wikipedia.org/wiki/' + encodeURIComponent(p.title)];
  } catch { /* English will do */ } finally { clearTimeout(t); }
}
// Everything for one fish's page.
export async function about(f, he) {
  const ask = async l => (await get('taxa/' + f.id, { locale: l })).results[0];
  let r = await ask(he ? 'he' : 'en'), words = text(r.wikipedia_summary), url = r.wikipedia_url, lang = /[א-ת]{2}/.test(words) ? 'he' : 'en';
  if (he && lang === 'en') {
    const w = await hebrew(f.sci); if (w) { [words, url] = w; lang = 'he'; } else { const e = await ask('en'); words = text(e.wikipedia_summary); url = e.wikipedia_url; }
  }
  const fam = (r.ancestors || []).find(a => a.rank === 'family'), iucn = (r.conservation_statuses || []).find(c => /iucn/i.test(c.authority || '') && !c.place);
  const d = { words, lang, url: /^https?:\/\/[a-z]+\.wikipedia\.org\//.test(url || '') ? url : '', family: fam && (fam.preferred_common_name || fam.english_common_name || fam.name), status: iucn?.iucn, groups: [...(r.ancestors || []).map(a => a.name), r.name], big: (r.ancestor_ids || []).includes(47273) };
  d.menu = menuFor(f.id, d.groups);
  const n = fish(r, he); if (!he || /[א-ת]/.test(n.name)) d.name = n.name;
  if (!f.photo) await photos([f]);
  return d;
}
